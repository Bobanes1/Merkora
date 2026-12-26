//! Merkora app (desktop and Android): Rust core (save file, media, Anki import, AI requests) with the Merkora interface in its window.

mod anki;
mod export;
mod java_setup;
mod lan_sync;
mod local_ai;
mod server;
mod storage;
mod tts_setup;
#[cfg(test)]
mod tests;

use base64::Engine;
use once_cell::sync::Lazy;
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU16, Ordering};
use std::sync::{Arc, Mutex};
use tauri::ipc::{InvokeBody, Request, Response};
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindowBuilder};

// ---------- SEC-04: server-side allowlist of user-approved filesystem paths ----------
#[derive(Default, Serialize, Deserialize)]
struct ApprovedPathsDisk {
    #[serde(default)]
    dirs: Vec<String>,
    #[serde(default)]
    files: Vec<String>,
}

#[derive(Default)]
struct ApprovedPathsInner {
    dirs: HashSet<PathBuf>,
    files: HashSet<PathBuf>,
}

pub(crate) struct ApprovedPaths {
    inner: Mutex<Option<ApprovedPathsInner>>,
    persistent: bool,
}

impl ApprovedPaths {
    pub(crate) fn new_persistent() -> Self {
        Self {
            inner: Mutex::new(None),
            persistent: true,
        }
    }

    #[cfg(test)]
    pub(crate) fn in_memory() -> Self {
        Self {
            inner: Mutex::new(Some(ApprovedPathsInner::default())),
            persistent: false,
        }
    }

    fn store_path() -> PathBuf {
        storage::data_dir().join("approved_paths.json")
    }

    fn with_inner<T>(&self, f: impl FnOnce(&mut ApprovedPathsInner) -> T) -> T {
        let mut guard = self.inner.lock().unwrap_or_else(|e| e.into_inner());
        if guard.is_none() {
            let mut inner = ApprovedPathsInner::default();
            if self.persistent {
                if let Ok(bytes) = std::fs::read(Self::store_path()) {
                    if let Ok(disk) = serde_json::from_slice::<ApprovedPathsDisk>(&bytes) {
                        for d in disk.dirs {
                            if let Ok(c) = std::fs::canonicalize(&d) {
                                if c.is_dir() {
                                    inner.dirs.insert(c);
                                }
                            }
                        }
                        for f in disk.files {
                            if let Ok(c) = std::fs::canonicalize(&f) {
                                if c.is_file() {
                                    inner.files.insert(c);
                                }
                            }
                        }
                    }
                }
                if let Some(backup_dir) = storage::extra_backup_dir() {
                    if let Ok(c) = std::fs::canonicalize(&backup_dir) {
                        if c.is_dir() && !storage::is_forbidden_system_dir(&c) {
                            inner.dirs.insert(c);
                        }
                    }
                }
            }
            *guard = Some(inner);
        }
        f(guard.as_mut().unwrap())
    }

    fn persist_inner(&self, inner: &ApprovedPathsInner) {
        if !self.persistent {
            return;
        }
        let disk = ApprovedPathsDisk {
            dirs: inner.dirs.iter().map(|p| p.to_string_lossy().into_owned()).collect(),
            files: inner.files.iter().map(|p| p.to_string_lossy().into_owned()).collect(),
        };
        if let Ok(bytes) = serde_json::to_vec_pretty(&disk) {
            let _ = storage::write_atomic(&Self::store_path(), &bytes);
        }
    }

    pub(crate) fn approve_dir(&self, path: &Path) -> Result<PathBuf, String> {
        let canon = std::fs::canonicalize(path)
            .map_err(|_| "Der ausgewählte Ordner konnte nicht gefunden werden.".to_string())?;
        if !canon.is_dir() {
            return Err("Der ausgewählte Pfad ist kein Ordner.".into());
        }
        self.with_inner(|inner| {
            inner.dirs.insert(canon.clone());
            self.persist_inner(inner);
        });
        Ok(canon)
    }

    pub(crate) fn approve_file(&self, path: &Path) -> Result<PathBuf, String> {
        let canon = std::fs::canonicalize(path)
            .map_err(|_| "Die ausgewählte Datei konnte nicht gefunden werden.".to_string())?;
        if !canon.is_file() {
            return Err("Der ausgewählte Pfad ist keine Datei.".into());
        }
        self.with_inner(|inner| {
            inner.files.insert(canon.clone());
            self.persist_inner(inner);
        });
        Ok(canon)
    }

    pub(crate) fn check_dir(&self, path: &Path) -> Result<PathBuf, String> {
        let canon = std::fs::canonicalize(path)
            .map_err(|_| "Dieser lokale Ordner existiert nicht mehr oder wurde verschoben.".to_string())?;
        if !canon.is_dir() {
            return Err("Dieser Pfad ist kein Ordner.".into());
        }
        let ok = self.with_inner(|inner| inner.dirs.iter().any(|root| canon.starts_with(root)));
        if !ok {
            return Err(
                "Dieser Ordner wurde nicht über den Auswahldialog freigegeben. Bitte wähle den Ordner erneut aus."
                    .into(),
            );
        }
        Ok(canon)
    }

    pub(crate) fn check_path_within_approved_dir(&self, path: &Path) -> Result<PathBuf, String> {
        let canon = std::fs::canonicalize(path)
            .map_err(|_| "Der Pfad existiert nicht mehr auf diesem Gerät.".to_string())?;
        let ok = self.with_inner(|inner| inner.dirs.iter().any(|root| canon.starts_with(root)));
        if !ok {
            return Err("Zugriff auf Pfade außerhalb freigegebener Ordner ist nicht erlaubt.".into());
        }
        Ok(canon)
    }

    pub(crate) fn check_file(&self, path: &Path) -> Result<PathBuf, String> {
        let canon = std::fs::canonicalize(path)
            .map_err(|_| "Die Datei wurde nicht gefunden.".to_string())?;
        if !canon.is_file() {
            return Err("Der Pfad ist keine Datei.".into());
        }
        let ok = self.with_inner(|inner| {
            inner.files.contains(&canon) || inner.dirs.iter().any(|root| canon.starts_with(root))
        });
        if !ok {
            return Err("Diese Datei wurde nicht über einen Dateidialog oder das System freigegeben.".into());
        }
        Ok(canon)
    }
}

// ---------- SEC-03: strict passive file extension allowlist & safe app launch validation ----------
const SAFE_OPEN_EXTS: &[&str] = &[
    "pdf", "docx", "pptx", "odt", "odp", "png", "jpg", "jpeg", "webp", "gif", "bmp", "txt", "md", "csv", "mp3", "wav",
    "ogg", "m4a", "mp4", "webm",
];

pub(crate) fn is_safe_open_path(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())
        .is_some_and(|ext| SAFE_OPEN_EXTS.contains(&ext.as_str()))
}

const SAFE_APP_URI_SCHEMES: &[&str] = &[
    "calculator",
    "obsidian",
    "onenote",
    "spotify",
    "vscode",
    "ms-settings",
    "mailto",
];

const BLOCKED_SCRIPT_AND_EXEC_EXTS: &[&str] = &[
    "bat", "cmd", "ps1", "psm1", "psd1", "vbs", "vbe", "js", "jse", "wsf", "wsh", "hta", "scr", "pif", "com", "msi",
    "msp", "mst", "reg", "inf", "cpl", "jar", "sh", "bash", "zsh", "command", "py", "rb", "pl", "dll", "sys", "drv",
    "ocx",
];

const ALLOWED_LOCAL_APP_EXTS: &[&str] = &["exe", "lnk", "app", "desktop"];

const SAFE_WINDOWS_SYSTEM_TOOLS: &[&str] = &[
    "calc.exe",
    "notepad.exe",
    "mspaint.exe",
    "charmap.exe",
    "snippingtool.exe",
    "write.exe",
    "wordpad.exe",
];

pub(crate) fn is_untrusted_staging_path(path_str: &str) -> bool {
    let norm = path_str.replace('\\', "/").to_ascii_lowercase();
    const UNTRUSTED_SEGMENTS: &[&str] = &[
        "/downloads/",
        "/download/",
        "/temp/",
        "/tmp/",
        "/appdata/local/temp/",
        "/inetcache/",
        "/content.ie5/",
    ];
    if UNTRUSTED_SEGMENTS.iter().any(|seg| norm.contains(seg)) {
        return true;
    }
    if let Some(dl) = dirs::download_dir() {
        let dl_norm = dl.to_string_lossy().replace('\\', "/").trim_end_matches('/').to_ascii_lowercase();
        if !dl_norm.is_empty() && (norm == dl_norm || norm.starts_with(&format!("{dl_norm}/"))) {
            return true;
        }
    }
    let tmp_norm = std::env::temp_dir()
        .to_string_lossy()
        .replace('\\', "/")
        .trim_end_matches('/')
        .to_ascii_lowercase();
    if !tmp_norm.is_empty() && (norm == tmp_norm || norm.starts_with(&format!("{tmp_norm}/"))) {
        return true;
    }
    false
}

pub(crate) fn is_trusted_installed_app_path(path: &Path) -> bool {
    let raw = path.to_string_lossy();
    let norm = raw
        .strip_prefix(r"\\?\")
        .unwrap_or(&raw)
        .replace('\\', "/")
        .to_ascii_lowercase();

    if is_untrusted_staging_path(&norm) {
        return false;
    }

    let file_name = path
        .file_name()
        .and_then(|s| s.to_str())
        .map(|s| s.to_ascii_lowercase())
        .unwrap_or_default();

    // Known safe Windows study/utility apps in System32
    if norm.contains("/windows/system32/") && SAFE_WINDOWS_SYSTEM_TOOLS.contains(&file_name.as_str()) {
        return true;
    }

    const TRUSTED_PREFIX_MARKERS: &[&str] = &[
        ":/program files/",
        ":/program files (x86)/",
        "/appdata/local/programs/",
        "/microsoft/windows/start menu/programs/",
        "/applications/",
        "/usr/share/applications/",
        "/.local/share/applications/",
        "/usr/bin/",
        "/opt/",
    ];
    TRUSTED_PREFIX_MARKERS.iter().any(|m| norm.contains(m))
}

pub(crate) fn is_dangerous_download_name(name: &str) -> bool {
    let ext = Path::new(name)
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())
        .unwrap_or_default();
    if ext.is_empty() {
        return false;
    }
    ext == "exe" || ext == "lnk" || BLOCKED_SCRIPT_AND_EXEC_EXTS.contains(&ext.as_str())
}

#[derive(Debug, PartialEq, Eq)]
pub(crate) enum LaunchTarget {
    LocalPath(String),
    AllowedUri(String),
}

pub(crate) fn validate_launch_target(raw: &str) -> Result<LaunchTarget, String> {
    let clean = raw.trim().trim_matches(|c| c == '"' || c == '\'').trim();
    if clean.is_empty() || clean.chars().any(|c| c.is_control()) {
        return Err("Bitte einen gültigen App-Pfad oder App-Link angeben.".into());
    }
    // Block UNC / network share paths (e.g. \\server\share\evil.exe or //server/share/evil)
    if clean.starts_with(r"\\") || clean.starts_with("//") {
        return Err("Netzwerkpfade (UNC) sind aus Sicherheitsgründen nicht zulässig.".into());
    }
    // Distinguish URI schemes (scheme length > 1) from Windows drive-letter paths (e.g. C:\...)
    if let Some((scheme, _rest)) = clean.split_once(':') {
        let looks_like_scheme = scheme.len() > 1
            && scheme.len() <= 32
            && scheme.bytes().enumerate().all(|(i, b)| {
                if i == 0 {
                    b.is_ascii_alphabetic()
                } else {
                    b.is_ascii_alphanumeric() || matches!(b, b'+' | b'-' | b'.')
                }
            });
        if looks_like_scheme {
            let lower = scheme.to_ascii_lowercase();
            if SAFE_APP_URI_SCHEMES.contains(&lower.as_str()) {
                return Ok(LaunchTarget::AllowedUri(clean.to_string()));
            }
            return Err("Dieses URI-Schema ist für Laptop-Apps nicht zulässig.".into());
        }
    }
    // Reject path traversal components
    if clean.split(['/', '\\']).any(|seg| seg == "..") {
        return Err("Ungültiger App-Pfad (Pfad-Traversal nicht erlaubt).".into());
    }
    // Reject arbitrary scripts / installers and executables in Downloads/Temp
    let p = Path::new(clean);
    let ext = p
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())
        .unwrap_or_default();
    if BLOCKED_SCRIPT_AND_EXEC_EXTS.contains(&ext.as_str()) || !ALLOWED_LOCAL_APP_EXTS.contains(&ext.as_str()) {
        return Err("Nur installierte Programme (.exe, .lnk, .app, .desktop) dürfen gestartet werden – keine Skripte.".into());
    }
    if is_untrusted_staging_path(clean) {
        return Err("Programme aus Downloads oder Temp-Ordnern sind aus Sicherheitsgründen blockiert.".into());
    }
    Ok(LaunchTarget::LocalPath(clean.to_string()))
}

// ---------- save file ----------
#[tauri::command]
fn load_data() -> Option<String> {
    storage::load()
}

#[tauri::command]
async fn save_data(json: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || storage::save(&json)).await.map_err(|e| e.to_string())?
}

/// Used when the window closes: must finish before the app quits.
#[tauri::command]
fn save_data_now(json: String) -> Result<(), String> {
    storage::save(&json)
}

#[tauri::command]
fn data_folder() -> String {
    storage::data_dir().to_string_lossy().into_owned()
}

#[tauri::command]
fn open_data_folder() {
    let dir = storage::data_dir();
    let _ = std::fs::create_dir_all(&dir);
    let _ = open::that_detached(dir);
}

// ---------- linked local folders (lecture slides & homework sheets) ----------
#[derive(Serialize)]
struct LocalFolderEntry {
    #[serde(rename = "relPath")]
    rel_path: String,
    name: String,
    size: u64,
    #[serde(rename = "mtimeMs")]
    mtime_ms: u64,
}

fn is_supported_local_file(name: &str) -> bool {
    if name.starts_with('.') || name.starts_with("~$") {
        return false;
    }
    let ext = name.rsplit('.').next().unwrap_or("").to_ascii_lowercase();
    matches!(
        ext.as_str(),
        "pdf"
            | "pptx"
            | "docx"
            | "odt"
            | "odp"
            | "png"
            | "jpg"
            | "jpeg"
            | "webp"
            | "bmp"
            | "gif"
            | "md"
            | "markdown"
            | "csv"
            | "html"
            | "htm"
            | "txt"
    )
}

fn should_skip_dir(name: &str) -> bool {
    name.starts_with('.') || matches!(name, "node_modules" | "target" | "__MACOSX" | "$RECYCLE.BIN" | "System Volume Information")
}

fn collect_local_folder_entries(
    root: &std::path::Path,
    cur: &std::path::Path,
    recursive: bool,
    depth: usize,
    out: &mut Vec<LocalFolderEntry>,
) -> Result<(), String> {
    if out.len() >= 1000 || depth > 5 {
        return Ok(());
    }
    let read_dir = std::fs::read_dir(cur).map_err(|e| format!("Ordner konnte nicht gelesen werden: {e}"))?;
    for entry in read_dir.flatten() {
        if out.len() >= 1000 {
            break;
        }
        let path = entry.path();
        let file_name = entry.file_name().to_string_lossy().into_owned();
        let Ok(meta) = entry.metadata() else {
            continue;
        };
        if meta.is_dir() {
            if recursive && !should_skip_dir(&file_name) {
                let _ = collect_local_folder_entries(root, &path, true, depth + 1, out);
            }
            continue;
        }
        if !meta.is_file() || !is_supported_local_file(&file_name) {
            continue;
        }
        let Ok(rel) = path.strip_prefix(root) else {
            continue;
        };
        let rel_path = rel
            .components()
            .map(|c| c.as_os_str().to_string_lossy())
            .collect::<Vec<_>>()
            .join("/");
        let mtime_ms = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);
        out.push(LocalFolderEntry {
            rel_path,
            name: file_name,
            size: meta.len(),
            mtime_ms,
        });
    }
    Ok(())
}

#[tauri::command]
async fn pick_local_folder(
    app: AppHandle,
    state: tauri::State<'_, ApprovedPaths>,
    title: Option<String>,
) -> Result<Option<String>, String> {
    #[cfg(mobile)]
    {
        let _ = (app, state, title);
        Ok(None)
    }
    #[cfg(desktop)]
    {
        use tauri_plugin_dialog::DialogExt;
        let dialog_title = title.unwrap_or_else(|| "Ordner mit Folien oder Aufgaben wählen".into());
        let app_clone = app.clone();
        let picked = tauri::async_runtime::spawn_blocking(move || {
            app_clone
                .dialog()
                .file()
                .set_title(&dialog_title)
                .blocking_pick_folder()
                .and_then(|fp| fp.into_path().ok())
        })
        .await
        .map_err(|e| e.to_string())?;
        if let Some(p) = picked {
            state.approve_dir(&p)?;
            return Ok(Some(p.to_string_lossy().into_owned()));
        }
        Ok(None)
    }
}

#[tauri::command]
async fn pick_sync_folder(
    app: AppHandle,
    state: tauri::State<'_, ApprovedPaths>,
    title: Option<String>,
) -> Result<Option<String>, String> {
    #[cfg(mobile)]
    {
        let _ = (app, state, title);
        Ok(None)
    }
    #[cfg(desktop)]
    {
        use tauri_plugin_dialog::DialogExt;
        let dialog_title = title.unwrap_or_else(|| "Ordner für Sicherungen wählen".into());
        let app_clone = app.clone();
        let picked = tauri::async_runtime::spawn_blocking(move || {
            app_clone
                .dialog()
                .file()
                .set_title(&dialog_title)
                .blocking_pick_folder()
                .and_then(|fp| fp.into_path().ok())
        })
        .await
        .map_err(|e| e.to_string())?;
        if let Some(p) = picked {
            state.approve_dir(&p)?;
            return Ok(Some(p.to_string_lossy().into_owned()));
        }
        Ok(None)
    }
}

#[tauri::command]
async fn pick_apkg(app: AppHandle, state: tauri::State<'_, ApprovedPaths>) -> Result<Option<String>, String> {
    #[cfg(mobile)]
    {
        let _ = (app, state);
        Ok(None)
    }
    #[cfg(desktop)]
    {
        use tauri_plugin_dialog::DialogExt;
        let app_clone = app.clone();
        let picked = tauri::async_runtime::spawn_blocking(move || {
            app_clone
                .dialog()
                .file()
                .set_title("Anki-Paket (.apkg / .colpkg) wählen")
                .add_filter("Anki-Paket", &["apkg", "colpkg"])
                .blocking_pick_file()
                .and_then(|fp| fp.into_path().ok())
        })
        .await
        .map_err(|e| e.to_string())?;
        if let Some(p) = picked {
            state.approve_file(&p)?;
            return Ok(Some(p.to_string_lossy().into_owned()));
        }
        Ok(None)
    }
}

#[tauri::command]
async fn scan_local_folder(
    state: tauri::State<'_, ApprovedPaths>,
    path: String,
    recursive: bool,
) -> Result<Vec<LocalFolderEntry>, String> {
    let root = state.check_dir(Path::new(&path))?;
    tauri::async_runtime::spawn_blocking(move || {
        let mut entries = Vec::new();
        collect_local_folder_entries(&root, &root, recursive, 0, &mut entries)?;
        entries.sort_by(|a, b| a.rel_path.to_lowercase().cmp(&b.rel_path.to_lowercase()));
        Ok(entries)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn read_local_file(
    state: tauri::State<'_, ApprovedPaths>,
    folder_path: String,
    rel_path: String,
) -> Result<Response, String> {
    let root = state.check_dir(Path::new(&folder_path))?;
    tauri::async_runtime::spawn_blocking(move || {
        let candidate = root.join(&rel_path);
        let target = std::fs::canonicalize(&candidate)
            .map_err(|_| "Die Datei wurde im Ordner nicht gefunden.".to_string())?;
        if !target.starts_with(&root) || !target.is_file() {
            return Err("Zugriff auf Dateien außerhalb des verknüpften Ordners ist nicht erlaubt.".into());
        }
        let bytes = std::fs::read(&target).map_err(|e| format!("Datei konnte nicht gelesen werden: {e}"))?;
        Ok(Response::new(bytes))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
fn open_local_path(state: tauri::State<'_, ApprovedPaths>, path: String) -> Result<(), String> {
    let canon = state.check_path_within_approved_dir(Path::new(&path))?;
    if canon.is_dir() {
        // Opening an approved directory in Explorer/Finder is allowed, but never macOS `.app` bundles.
        if canon
            .extension()
            .and_then(|e| e.to_str())
            .is_some_and(|e| e.eq_ignore_ascii_case("app"))
        {
            return Err("Ausführbare App-Pakete können hier nicht geöffnet werden.".into());
        }
    } else if !is_safe_open_path(&canon) {
        return Err("Dieser Dateityp kann aus Sicherheitsgründen nicht extern geöffnet werden.".into());
    }
    #[cfg(desktop)]
    {
        open::that_detached(&canon).map_err(|e| e.to_string())
    }
    #[cfg(mobile)]
    {
        Err("Lokale Computer-Pfade sind nur am PC verfügbar.".into())
    }
}

#[tauri::command]
fn open_external(app: AppHandle, url: String) -> Result<(), String> {
    let lower = url.to_lowercase();
    if !(lower.starts_with("https://") || lower.starts_with("http://") || lower.starts_with("mailto:")) {
        return Err("Nur Web-Adressen können geöffnet werden.".into());
    }
    #[cfg(desktop)]
    {
        let _ = &app;
        open::that_detached(url).map_err(|e| e.to_string())
    }
    // Android: hand the link to the phone's browser
    #[cfg(mobile)]
    {
        use tauri_plugin_opener::OpenerExt;
        app.opener().open_url(url, None::<&str>).map_err(|e| e.to_string())
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct InstalledApp {
    name: String,
    path: String,
}

#[cfg(target_os = "windows")]
fn collect_win_shortcuts(dir: &std::path::Path, depth: u32, seen: &mut std::collections::HashSet<String>, out: &mut Vec<InstalledApp>) {
    if depth > 3 || out.len() >= 300 {
        return;
    }
    let Ok(entries) = std::fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        if out.len() >= 300 {
            break;
        }
        let path = entry.path();
        if path.is_dir() {
            collect_win_shortcuts(&path, depth + 1, seen, out);
            continue;
        }
        let is_lnk = path
            .extension()
            .and_then(|e| e.to_str())
            .is_some_and(|e| e.eq_ignore_ascii_case("lnk"));
        if !is_lnk {
            continue;
        }
        let Some(stem) = path.file_stem().and_then(|s| s.to_str()).map(str::trim) else {
            continue;
        };
        if stem.is_empty() {
            continue;
        }
        let lower = stem.to_lowercase();
        const SKIP_SUBSTR: &[&str] = &[
            "uninstall",
            "deinstall",
            "readme",
            "liesmich",
            "license",
            "lizenz",
            "help",
            "hilfe",
            "manual",
            "website",
            "documentation",
            "changelog",
        ];
        if SKIP_SUBSTR.iter().any(|s| lower.contains(s)) {
            continue;
        }
        if seen.insert(lower) {
            out.push(InstalledApp {
                name: stem.to_string(),
                path: path.to_string_lossy().into_owned(),
            });
        }
    }
}

#[cfg(target_os = "linux")]
fn parse_linux_desktop_name(path: &std::path::Path) -> Option<String> {
    let text = std::fs::read_to_string(path).ok()?;
    let mut in_entry = false;
    let mut name: Option<String> = None;
    for raw_line in text.lines() {
        let line = raw_line.trim();
        if line.starts_with('[') {
            in_entry = line == "[Desktop Entry]";
            continue;
        }
        if !in_entry {
            continue;
        }
        if line.eq_ignore_ascii_case("NoDisplay=true") || line.eq_ignore_ascii_case("Hidden=true") {
            return None;
        }
        if name.is_none() {
            if let Some(rest) = line.strip_prefix("Name=") {
                let clean = rest.trim();
                if !clean.is_empty() {
                    name = Some(clean.to_string());
                }
            }
        }
    }
    name
}

#[tauri::command]
fn list_installed_apps() -> Vec<InstalledApp> {
    #[cfg(mobile)]
    {
        Vec::new()
    }
    #[cfg(target_os = "windows")]
    {
        let mut seen = std::collections::HashSet::new();
        let mut out = Vec::new();
        for env_key in ["ProgramData", "APPDATA"] {
            if let Some(base) = std::env::var_os(env_key) {
                let dir = std::path::PathBuf::from(base)
                    .join("Microsoft")
                    .join("Windows")
                    .join("Start Menu")
                    .join("Programs");
                collect_win_shortcuts(&dir, 0, &mut seen, &mut out);
            }
        }
        out.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
        out
    }
    #[cfg(target_os = "macos")]
    {
        let mut seen = std::collections::HashSet::new();
        let mut out = Vec::new();
        let mut dirs = vec![std::path::PathBuf::from("/Applications")];
        if let Some(home) = dirs::home_dir() {
            dirs.push(home.join("Applications"));
        }
        for dir in dirs {
            if let Ok(entries) = std::fs::read_dir(dir) {
                for entry in entries.flatten() {
                    if out.len() >= 300 {
                        break;
                    }
                    let path = entry.path();
                    let is_app = path.extension().and_then(|e| e.to_str()).is_some_and(|e| e.eq_ignore_ascii_case("app"));
                    if !is_app {
                        continue;
                    }
                    if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
                        let lower = stem.to_lowercase();
                        if seen.insert(lower) {
                            out.push(InstalledApp {
                                name: stem.to_string(),
                                path: path.to_string_lossy().into_owned(),
                            });
                        }
                    }
                }
            }
        }
        out.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
        out
    }
    #[cfg(all(unix, not(target_os = "macos"), not(target_os = "android")))]
    {
        let mut seen = std::collections::HashSet::new();
        let mut out = Vec::new();
        let mut dirs = vec![std::path::PathBuf::from("/usr/share/applications")];
        if let Some(home) = dirs::home_dir() {
            dirs.push(home.join(".local/share/applications"));
        }
        for dir in dirs {
            if let Ok(entries) = std::fs::read_dir(dir) {
                for entry in entries.flatten() {
                    if out.len() >= 300 {
                        break;
                    }
                    let path = entry.path();
                    if path.extension().and_then(|e| e.to_str()) != Some("desktop") {
                        continue;
                    }
                    if let Some(name) = parse_linux_desktop_name(&path) {
                        let lower = name.to_lowercase();
                        if seen.insert(lower) {
                            out.push(InstalledApp {
                                name,
                                path: path.to_string_lossy().into_owned(),
                            });
                        }
                    }
                }
            }
        }
        out.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
        out
    }
}

#[tauri::command]
fn launch_local_app(state: tauri::State<'_, ApprovedPaths>, target: String) -> Result<(), String> {
    let validated = validate_launch_target(&target)?;
    #[cfg(mobile)]
    {
        let _ = (state, validated);
        Err("Laptop-Apps können nur in der Merkora Desktop-App geöffnet werden.".into())
    }
    #[cfg(desktop)]
    {
        match validated {
            LaunchTarget::LocalPath(clean) => {
                let canon = std::fs::canonicalize(&clean)
                    .map_err(|_| "Die App oder der Pfad wurde auf diesem Gerät nicht gefunden.".to_string())?;
                let canon_str = canon.to_string_lossy();
                if is_untrusted_staging_path(&canon_str) {
                    return Err("Programme aus Downloads oder Temp-Ordnern dürfen aus Sicherheitsgründen nicht gestartet werden.".into());
                }
                let ext = canon
                    .extension()
                    .and_then(|e| e.to_str())
                    .map(|e| e.to_ascii_lowercase())
                    .unwrap_or_default();
                if BLOCKED_SCRIPT_AND_EXEC_EXTS.contains(&ext.as_str()) || !ALLOWED_LOCAL_APP_EXTS.contains(&ext.as_str()) {
                    return Err("Dieser Dateityp darf aus Sicherheitsgründen nicht als App gestartet werden.".into());
                }
                if !is_trusted_installed_app_path(&canon) && state.check_file(&canon).is_err() {
                    return Err(
                        "Nur bekannte installierte Programme oder über den Auswahldialog freigegebene Apps dürfen gestartet werden."
                            .into(),
                    );
                }
                open::that_detached(&canon).map_err(|e| format!("App konnte nicht gestartet werden: {e}"))
            }
            LaunchTarget::AllowedUri(uri) => {
                open::that_detached(&uri).map_err(|e| format!("App konnte nicht geöffnet werden: {e}"))
            }
        }
    }
}

// ---------- media ----------
fn header(req: &Request<'_>, name: &str) -> String {
    let raw = req.headers().get(name).and_then(|v| v.to_str().ok()).unwrap_or("");
    percent_encoding::percent_decode_str(raw).decode_utf8_lossy().into_owned()
}

/// The bytes of a file sent from the page. On the PC they arrive raw; on Android Tauri sends every call as JSON,
/// so Merkora sends {"b64": "…"} there (a plain number list is accepted too).
fn body_bytes(body: &InvokeBody) -> Result<Vec<u8>, String> {
    match body {
        InvokeBody::Raw(bytes) => Ok(bytes.clone()),
        InvokeBody::Json(serde_json::Value::Object(o)) => match o.get("b64").and_then(|v| v.as_str()) {
            Some(b) => base64::engine::general_purpose::STANDARD.decode(b).map_err(|_| "Daten beschädigt.".to_string()),
            None => Err("Keine Daten erhalten.".into()),
        },
        InvokeBody::Json(serde_json::Value::Array(a)) => a
            .iter()
            .map(|v| v.as_u64().filter(|n| *n <= 255).map(|n| n as u8))
            .collect::<Option<Vec<u8>>>()
            .ok_or_else(|| "Daten beschädigt.".to_string()),
        _ => Err("Keine Daten erhalten.".into()),
    }
}

#[tauri::command]
async fn media_put(request: Request<'_>) -> Result<(), String> {
    let bytes = body_bytes(request.body())?;
    storage::media_put(&header(&request, "x-id"), &header(&request, "x-name"), &header(&request, "x-type"), &bytes)
}

#[tauri::command]
async fn media_get(id: String) -> Result<Response, String> {
    let (bytes, _) = storage::media_get(&id).ok_or("Datei nicht gefunden")?;
    Ok(Response::new(bytes))
}

/// A stored file as base64 text with its type. Android cannot receive raw bytes from the core
/// (the call fails with "Failed to fetch"), so the phone reads files this way.
#[derive(serde::Serialize)]
struct MediaB64 {
    b64: String,
    #[serde(rename = "type")]
    kind: String,
}

#[tauri::command]
async fn media_get_b64(id: String) -> Result<MediaB64, String> {
    let (bytes, kind) = storage::media_get(&id).ok_or("Datei nicht gefunden")?;
    Ok(MediaB64 { b64: base64::engine::general_purpose::STANDARD.encode(&bytes), kind })
}

#[tauri::command]
fn media_type(id: String) -> Option<String> {
    storage::media_get(&id).map(|(_, t)| t)
}

#[tauri::command]
fn media_keys() -> Vec<String> {
    storage::media_keys()
}

#[tauri::command]
fn media_delete(ids: Vec<String>) {
    storage::media_delete(&ids)
}

// ---------- Anki import ----------
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ImportResult {
    decks: Vec<anki::AnkiDeck>,
    styles: HashMap<String, String>,
    media: usize,
    missing_media: usize,
    skipped: usize,
    /// Creation time of the Anki collection (unix seconds), base of review due days.
    crt: i64,
    /// Cards that already have learning progress in Anki.
    with_progress: usize,
}

fn do_import(bytes: &[u8]) -> Result<ImportResult, String> {
    let mut uid = || uuid::Uuid::new_v4().simple().to_string()[..16].to_string();
    let p = anki::parse_apkg(bytes, &mut uid)?;
    let media = storage::media_put_many(p.media.into_iter().map(|m| (m.id, m.name, m.bytes)).collect())?;
    Ok(ImportResult {
        decks: p.decks,
        styles: p.styles,
        media,
        missing_media: p.missing,
        skipped: p.skipped,
        crt: p.crt,
        with_progress: p.with_progress,
    })
}

#[tauri::command]
async fn import_apkg(request: Request<'_>) -> Result<ImportResult, String> {
    let bytes = body_bytes(request.body()).map_err(|_| "Keine Datei erhalten.".to_string())?;
    tauri::async_runtime::spawn_blocking(move || do_import(&bytes)).await.map_err(|e| e.to_string())?
}

#[tauri::command]
async fn import_apkg_path(
    state: tauri::State<'_, ApprovedPaths>,
    path: String,
) -> Result<ImportResult, String> {
    let canon = state.check_file(Path::new(&path))?;
    let is_anki = canon
        .extension()
        .and_then(|e| e.to_str())
        .is_some_and(|e| e.eq_ignore_ascii_case("apkg") || e.eq_ignore_ascii_case("colpkg"));
    if !is_anki {
        return Err("Nur .apkg- und .colpkg-Dateien können importiert werden.".into());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let bytes = std::fs::read(&canon).map_err(|e| format!("Die Datei konnte nicht gelesen werden: {e}"))?;
        do_import(&bytes)
    })
    .await
    .map_err(|e| e.to_string())?
}

// ---------- export & files for the user ----------
/// Writes a file into the user's Downloads folder (unique name) and shows it in the file manager.
fn save_to_downloads(name: &str, bytes: &[u8]) -> Result<String, String> {
    let dir = dirs::download_dir().or_else(dirs::document_dir).unwrap_or_else(storage::data_dir);
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let clean: String = name
        .chars()
        .map(|c| if r#"<>:"/\|?*"#.contains(c) || c.is_control() { '_' } else { c })
        .collect();
    let clean = clean.trim().trim_matches('.').to_string();
    let clean = if clean.is_empty() { "Merkora-Datei.txt".to_string() } else { clean };
    if is_dangerous_download_name(&clean) {
        return Err("Ausführbare Dateien und Skripte können aus Sicherheitsgründen nicht gespeichert werden.".into());
    }
    let (stem, ext) = match clean.rsplit_once('.') {
        Some((s, e)) => (s.to_string(), format!(".{e}")),
        None => (clean.clone(), String::new()),
    };
    let mut path = dir.join(&clean);
    let mut i = 2;
    while path.exists() {
        path = dir.join(format!("{stem} ({i}){ext}"));
        i += 1;
    }
    storage::write_atomic(&path, bytes).map_err(|e| e.to_string())?;
    reveal(&path);
    Ok(path.to_string_lossy().into_owned())
}

fn reveal(path: &std::path::Path) {
    #[cfg(target_os = "windows")]
    let _ = std::process::Command::new("explorer").arg(format!("/select,{}", path.display())).spawn();
    #[cfg(target_os = "macos")]
    let _ = std::process::Command::new("open").arg("-R").arg(path).spawn();
    #[cfg(all(unix, not(target_os = "macos")))]
    let _ = path.parent().map(open::that_detached);
}

#[tauri::command]
async fn save_download(request: Request<'_>) -> Result<String, String> {
    let bytes = body_bytes(request.body())?;
    save_to_downloads(&header(&request, "x-name"), &bytes)
}

#[tauri::command]
async fn export_apkg(deck: export::ExportDeck) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let bytes = export::build_apkg(&deck, &|id: &str| storage::media_get(id))?;
        save_to_downloads(&format!("{}.apkg", deck.name), &bytes)
    })
    .await
    .map_err(|e| e.to_string())?
}

// ---------- closing, tray ----------
/// Closing is done here, not in the page: the page gets a moment to save, then the app ends
/// (or hides in the tray) – even if the page does not answer.
#[derive(Default)]
struct CloseState {
    /// keep running in the tray when the window is closed
    tray: AtomicBool,
    /// a close is in progress
    closing: AtomicBool,
    /// "Beenden" from the tray menu: always quit
    quit: AtomicBool,
}

#[cfg(desktop)]
fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

fn begin_close(app: &AppHandle) {
    let state = app.state::<CloseState>();
    if state.closing.swap(true, Ordering::SeqCst) {
        return;
    }
    let _ = app.emit_to("main", "app-closing", ());
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_secs(3));
        if app.state::<CloseState>().closing.load(Ordering::SeqCst) {
            finish(&app);
        }
    });
}

fn finish(app: &AppHandle) {
    let state = app.state::<CloseState>();
    state.closing.store(false, Ordering::SeqCst);
    if state.tray.load(Ordering::SeqCst) && !state.quit.load(Ordering::SeqCst) {
        #[cfg(desktop)]
        if let Some(w) = app.get_webview_window("main") {
            let _ = w.hide();
        }
    } else {
        storage::flush_types();
        app.exit(0);
    }
}

/// Called by the page when it has saved.
#[tauri::command]
fn finish_close(app: AppHandle) {
    finish(&app);
}

#[tauri::command]
fn set_tray_mode(state: tauri::State<'_, CloseState>, on: bool) {
    state.tray.store(on, Ordering::SeqCst);
}

// ---------- independent always-on-top floating tool windows (desktop) ----------
static SERVER_PORT: AtomicU16 = AtomicU16::new(0);

#[cfg(desktop)]
fn is_valid_tool_id(tool_id: &str) -> bool {
    matches!(tool_id, "pomodoro" | "todos" | "sounds" | "notes" | "calc" | "companion")
}

#[cfg(desktop)]
fn tool_window_url(tool_id: &str) -> WebviewUrl {
    if cfg!(debug_assertions) {
        WebviewUrl::App(format!("popup/{tool_id}").into())
    } else {
        let port = SERVER_PORT.load(Ordering::SeqCst);
        if port > 0 {
            WebviewUrl::External(format!("http://localhost:{port}/popup/{tool_id}").parse().unwrap())
        } else {
            WebviewUrl::App(format!("popup/{tool_id}").into())
        }
    }
}

#[tauri::command]
async fn open_tool_window(
    app: AppHandle,
    tool_id: String,
    title: String,
    width: f64,
    height: f64,
    dark: Option<bool>,
) -> Result<(), String> {
    #[cfg(mobile)]
    {
        let _ = (app, tool_id, title, width, height, dark);
        Err("Eigene Tool-Fenster sind nur am Computer verfügbar.".into())
    }
    #[cfg(desktop)]
    {
        if !is_valid_tool_id(&tool_id) {
            return Err("Unbekanntes Tool-Fenster.".into());
        }
        let label = format!("tool-{tool_id}");
        if let Some(w) = app.get_webview_window(&label) {
            let _ = w.unminimize();
            let _ = w.show();
            let _ = w.set_focus();
            return Ok(());
        }
        let is_dark = dark.unwrap_or(false);
        let bg = if is_dark {
            tauri::window::Color(13, 21, 20, 255)
        } else {
            tauri::window::Color(255, 255, 255, 255)
        };
        let win_title = if title.contains("Merkora") {
            title.clone()
        } else {
            format!("{title} – Merkora")
        };
        let win_theme = if is_dark {
            tauri::Theme::Dark
        } else {
            tauri::Theme::Light
        };
        let min_w: f64 = if tool_id == "pomodoro" {
            216.0
        } else if tool_id == "companion" {
            300.0
        } else {
            260.0
        };
        let min_h: f64 = if tool_id == "sounds" {
            92.0
        } else if tool_id == "pomodoro" {
            196.0
        } else if tool_id == "companion" {
            360.0
        } else {
            220.0
        };
        let mut builder = WebviewWindowBuilder::new(&app, &label, tool_window_url(&tool_id))
            .title(&win_title)
            .inner_size(width.clamp(min_w, 960.0), height.clamp(min_h, 920.0))
            .min_inner_size(min_w, min_h)
            .decorations(true)
            .always_on_top(false)
            .resizable(true)
            .skip_taskbar(false)
            .theme(Some(win_theme))
            .focused(true)
            .center()
            .background_color(bg)
            .disable_drag_drop_handler()
            .visible(true);
        if std::env::var("MERKORA_SMOKE").is_ok() {
            builder = builder.data_directory(storage::data_dir().join("webview-test"));
        }
        let w = builder.build().map_err(|e| format!("Tool-Fenster konnte nicht geöffnet werden: {e}"))?;
        let _ = w.set_focus();
        Ok(())
    }
}

#[tauri::command]
async fn close_tool_window(app: AppHandle, tool_id: String) -> Result<(), String> {
    #[cfg(mobile)]
    {
        let _ = (app, tool_id);
        Ok(())
    }
    #[cfg(desktop)]
    {
        if !is_valid_tool_id(&tool_id) {
            return Ok(());
        }
        let label = format!("tool-{tool_id}");
        if let Some(w) = app.get_webview_window(&label) {
            let _ = w.close();
        }
        Ok(())
    }
}

#[tauri::command]
async fn set_tool_window_pin(app: AppHandle, tool_id: String, pinned: bool) -> Result<(), String> {
    #[cfg(mobile)]
    {
        let _ = (app, tool_id, pinned);
        Ok(())
    }
    #[cfg(desktop)]
    {
        if !is_valid_tool_id(&tool_id) {
            return Ok(());
        }
        let label = format!("tool-{tool_id}");
        if let Some(w) = app.get_webview_window(&label) {
            let _ = w.set_always_on_top(pinned);
        }
        Ok(())
    }
}

#[tauri::command]
async fn resize_tool_window(app: AppHandle, tool_id: String, width: f64, height: f64) -> Result<(), String> {
    #[cfg(mobile)]
    {
        let _ = (app, tool_id, width, height);
        Ok(())
    }
    #[cfg(desktop)]
    {
        if !is_valid_tool_id(&tool_id) {
            return Ok(());
        }
        let label = format!("tool-{tool_id}");
        let min_w: f64 = if tool_id == "pomodoro" {
            216.0
        } else if tool_id == "companion" {
            300.0
        } else {
            260.0
        };
        let min_h: f64 = if tool_id == "sounds" {
            92.0
        } else if tool_id == "pomodoro" {
            196.0
        } else if tool_id == "companion" {
            360.0
        } else {
            220.0
        };
        if let Some(w) = app.get_webview_window(&label) {
            let _ = w.set_size(tauri::LogicalSize::new(
                width.clamp(min_w, 960.0),
                height.clamp(min_h, 920.0),
            ));
        }
        Ok(())
    }
}

// ---------- backups ----------
#[tauri::command]
fn get_backup_dir() -> Option<String> {
    storage::extra_backup_dir().map(|p| p.to_string_lossy().into_owned())
}
#[tauri::command]
fn set_backup_dir(state: tauri::State<'_, ApprovedPaths>, dir: Option<String>) -> Result<(), String> {
    if let Some(ref d) = dir {
        let p = Path::new(d);
        if storage::is_forbidden_system_dir(p) {
            return Err("Systemordner oder Laufwerkswurzeln können nicht als Sicherungsordner gewählt werden.".into());
        }
        let canon = state.check_dir(p)?;
        if storage::is_forbidden_system_dir(&canon) {
            return Err("Systemordner oder Laufwerkswurzeln können nicht als Sicherungsordner gewählt werden.".into());
        }
        return storage::set_extra_backup_dir(Some(canon.to_string_lossy().into_owned()));
    }
    storage::set_extra_backup_dir(None)
}
#[tauri::command]
fn list_backups() -> Vec<storage::BackupInfo> {
    storage::list_backups()
}
#[tauri::command]
fn read_backup(path: String) -> Result<String, String> {
    storage::read_backup(&path)
}
#[tauri::command]
fn backup_now() -> Result<String, String> {
    storage::backup_now()
}

#[tauri::command]
async fn export_vault(passphrase: String, data_json: Option<String>) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let bytes = storage::build_vault_bytes(&passphrase, data_json.as_deref())?;
        let day = chrono::Local::now().format("%Y-%m-%d").to_string();
        save_to_downloads(&format!("merkora-backup-{day}.merkora-vault"), &bytes)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn import_vault(
    app: AppHandle,
    state: tauri::State<'_, ApprovedPaths>,
    passphrase: String,
    path: Option<String>,
) -> Result<storage::VaultRestoreResult, String> {
    let target: PathBuf = match path {
        Some(p) => state.check_file(Path::new(&p))?,
        None => {
            #[cfg(mobile)]
            {
                let _ = app;
                return Err("Bitte die Vault-Datei direkt auswählen.".into());
            }
            #[cfg(desktop)]
            {
                use tauri_plugin_dialog::DialogExt;
                let app_clone = app.clone();
                let picked = tauri::async_runtime::spawn_blocking(move || {
                    app_clone
                        .dialog()
                        .file()
                        .set_title("Verschlüsseltes Merkora-Backup (.merkora-vault) wählen")
                        .add_filter("Merkora Vault", &["merkora-vault"])
                        .blocking_pick_file()
                        .and_then(|fp| fp.into_path().ok())
                })
                .await
                .map_err(|e| e.to_string())?;
                let Some(p) = picked else {
                    return Err("Auswahl abgebrochen.".into());
                };
                state.approve_file(&p)?
            }
        }
    };
    tauri::async_runtime::spawn_blocking(move || {
        let bytes = std::fs::read(&target).map_err(|e| format!("Vault-Datei konnte nicht gelesen werden: {e}"))?;
        storage::restore_vault_bytes(&passphrase, &bytes)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn import_vault_bytes(passphrase: String, data_b64: String) -> Result<storage::VaultRestoreResult, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let bytes = base64::engine::general_purpose::STANDARD
            .decode(data_b64.trim())
            .map_err(|_| "Ungültige Vault-Daten.".to_string())?;
        storage::restore_vault_bytes(&passphrase, &bytes)
    })
    .await
    .map_err(|e| e.to_string())?
}

// ---------- .apkg files opened with the app ----------
struct OpenFiles(Mutex<Vec<String>>);

fn anki_paths(args: &[String]) -> Vec<String> {
    args.iter()
        .skip(1)
        .filter(|a| {
            let l = a.to_lowercase();
            (l.ends_with(".apkg") || l.ends_with(".colpkg")) && std::path::Path::new(a).is_file()
        })
        .cloned()
        .collect()
}

fn hand_over(app: &AppHandle, files: Vec<String>) {
    if files.is_empty() {
        return;
    }
    if let Some(approved) = app.try_state::<ApprovedPaths>() {
        for f in &files {
            let _ = approved.approve_file(Path::new(f));
        }
    }
    if let Some(state) = app.try_state::<OpenFiles>() {
        state.0.lock().unwrap().extend(files.iter().cloned());
    }
    let _ = app.emit("open-file", ());
}

#[tauri::command]
fn take_open_files(state: tauri::State<'_, OpenFiles>) -> Vec<String> {
    std::mem::take(&mut *state.0.lock().unwrap())
}

// ---------- material files: open with the computer's own program (Acrobat, Word …) ----------
/// A file name that is safe to use in the temporary folder.
fn safe_file_name(name: &str) -> String {
    let clean: String = name.chars().map(|c| if r#"<>:"/\|?*"#.contains(c) || c.is_control() { '_' } else { c }).collect();
    let clean = clean.trim().trim_matches('.').to_string();
    if clean.is_empty() { "Datei".into() } else { clean }
}

#[tauri::command]
fn open_media_file(id: String, name: String) -> Result<(), String> {
    #[cfg(desktop)]
    {
        let clean = safe_file_name(&name);
        if !is_safe_open_path(Path::new(&clean)) {
            return Err("Dieser Dateityp kann aus Sicherheitsgründen nicht extern geöffnet werden.".into());
        }
        let (bytes, _) = storage::media_get(&id).ok_or("Die Datei ist auf diesem Gerät nicht gespeichert.")?;
        let dir = std::env::temp_dir().join("Merkora-Dateien");
        std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
        let path = dir.join(clean);
        std::fs::write(&path, bytes).map_err(|e| e.to_string())?;
        open::that_detached(&path).map_err(|e| e.to_string())
    }
    #[cfg(mobile)]
    {
        let _ = (id, name);
        Err("Auf dem Handy bitte „Herunterladen“ nutzen.".into())
    }
}

// ---------- running Java (programming tasks) ----------
/// Result of running one Java file with the installed Java.
#[derive(Serialize)]
struct JavaRun {
    stdout: String,
    stderr: String,
    code: Option<i32>,
    #[serde(rename = "timedOut")]
    timed_out: bool,
    #[serde(rename = "compileError")]
    compile_error: bool,
}

/// The java program: Merkora's built-in JDK, else JAVA_HOME/bin/java if set, else "java" from PATH.
#[cfg(desktop)]
fn java_exe() -> std::path::PathBuf {
    if let Some(p) = java_setup::bundled_java() {
        return p;
    }
    if let Ok(home) = std::env::var("JAVA_HOME") {
        let p = std::path::Path::new(&home).join("bin").join(if cfg!(windows) { "java.exe" } else { "java" });
        if p.is_file() {
            return p;
        }
    }
    std::path::PathBuf::from("java")
}

#[cfg(desktop)]
fn java_command() -> std::process::Command {
    #[allow(unused_mut)]
    let mut c = std::process::Command::new(java_exe());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000); // no console window
    }
    c
}

/// Installed Java version ("21.0.4"), or nothing when Java is missing (or on the phone).
#[tauri::command]
async fn java_available() -> Option<String> {
    #[cfg(desktop)]
    {
        let out = java_command().arg("-version").output().ok()?;
        let text = String::from_utf8_lossy(&out.stderr).to_string() + &String::from_utf8_lossy(&out.stdout);
        let v = text.split('"').nth(1).map(|s| s.to_string()).or_else(|| text.lines().next().map(|s| s.to_string()))?;
        Some(v)
    }
    #[cfg(mobile)]
    {
        None
    }
}

/// Keeps at most `max` bytes of program output.
fn cap_output(bytes: &[u8], max: usize) -> String {
    let s = String::from_utf8_lossy(&bytes[..bytes.len().min(max)]).to_string();
    if bytes.len() > max { s + "\n… (Ausgabe gekürzt)" } else { s }
}

/// Runs one Java source file (`java File.java`, JDK 11+) in a fresh temp folder: 10 s time limit,
/// 64 KB output at most, no network access needed. The folder is deleted afterwards.
#[tauri::command]
async fn run_java(code: String, stdin: String) -> Result<JavaRun, String> {
    #[cfg(mobile)]
    {
        let _ = (code, stdin);
        Err("Auf dem Handy gibt es kein Java – Merkora führt den Code online aus.".into())
    }
    #[cfg(desktop)]
    {
        tauri::async_runtime::spawn_blocking(move || run_java_blocking(&code, &stdin, std::time::Duration::from_secs(10)))
            .await
            .map_err(|e| e.to_string())?
    }
}

#[cfg(desktop)]
fn run_java_blocking(code: &str, stdin: &str, limit: std::time::Duration) -> Result<JavaRun, String> {
    use std::io::{Read, Write};
    use std::process::Stdio;
    let nanos = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_nanos()).unwrap_or(0);
    let dir = std::env::temp_dir().join(format!("merkora-java-{nanos}"));
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let file = dir.join("MerkoraTest.java");
    std::fs::write(&file, code).map_err(|e| e.to_string())?;
    let spawned = java_command()
        .args(["-Xmx256m", "-Dfile.encoding=UTF-8", "-Dstdout.encoding=UTF-8", "MerkoraTest.java"])
        .current_dir(&dir)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn();
    let mut child = match spawned {
        Ok(c) => c,
        Err(_) => {
            let _ = std::fs::remove_dir_all(&dir);
            return Err("NO_JAVA".into());
        }
    };
    if let Some(mut si) = child.stdin.take() {
        let _ = si.write_all(stdin.as_bytes());
    }
    // read output in the background so a full pipe never blocks the program
    let mut so = child.stdout.take().ok_or("Keine Ausgabe")?;
    let mut se = child.stderr.take().ok_or("Keine Ausgabe")?;
    let t_out = std::thread::spawn(move || {
        let mut b = Vec::new();
        let _ = so.read_to_end(&mut b);
        b
    });
    let t_err = std::thread::spawn(move || {
        let mut b = Vec::new();
        let _ = se.read_to_end(&mut b);
        b
    });
    let start = std::time::Instant::now();
    let mut timed_out = false;
    let status = loop {
        match child.try_wait() {
            Ok(Some(s)) => break Some(s),
            Ok(None) if start.elapsed() > limit => {
                timed_out = true;
                let _ = child.kill();
                break child.wait().ok();
            }
            Ok(None) => std::thread::sleep(std::time::Duration::from_millis(25)),
            Err(_) => break None,
        }
    };
    let out = t_out.join().unwrap_or_default();
    let err = t_err.join().unwrap_or_default();
    let _ = std::fs::remove_dir_all(&dir);
    let stderr = cap_output(&err, 65536);
    Ok(JavaRun {
        stdout: cap_output(&out, 65536),
        compile_error: stderr.contains("error: compilation failed") || (stderr.contains(".java:") && stderr.contains("error:") && !timed_out),
        stderr,
        code: status.and_then(|s| s.code()),
        timed_out,
    })
}

#[cfg(test)]
mod java_tests {
    #[test]
    fn output_is_capped() {
        assert_eq!(super::cap_output(b"hello", 10), "hello");
        assert!(super::cap_output(&[b'a'; 20], 10).ends_with("(Ausgabe gekürzt)"));
    }
    #[cfg(desktop)]
    #[test]
    fn runs_java_or_reports_it_missing() {
        match super::run_java_blocking("class MerkoraTest { public static void main(String[] a) { System.out.println(6 * 7); } }", "", std::time::Duration::from_secs(20)) {
            Ok(r) => assert!(r.stdout.trim() == "42" && !r.timed_out, "{}", r.stderr),
            Err(e) => assert_eq!(e, "NO_JAVA"),
        }
    }
}

#[cfg(test)]
mod body_tests {
    use super::body_bytes;
    use tauri::ipc::InvokeBody;
    #[test]
    fn bytes_from_pc_and_android() {
        assert_eq!(body_bytes(&InvokeBody::Raw(vec![1, 2, 255])).unwrap(), vec![1, 2, 255]);
        assert_eq!(body_bytes(&InvokeBody::Json(serde_json::json!({ "b64": "AQL/" }))).unwrap(), vec![1, 2, 255]);
        assert_eq!(body_bytes(&InvokeBody::Json(serde_json::json!([1, 2, 255]))).unwrap(), vec![1, 2, 255]);
        assert!(body_bytes(&InvokeBody::Json(serde_json::json!([1, 256]))).is_err());
        assert!(body_bytes(&InvokeBody::Json(serde_json::json!({ "b64": "%%" }))).is_err());
        assert!(body_bytes(&InvokeBody::Json(serde_json::json!({}))).is_err());
    }
}

#[cfg(test)]
mod file_name_tests {
    #[test]
    fn safe_names() {
        assert_eq!(super::safe_file_name("Vorlesung 3: Teil/2.pdf"), "Vorlesung 3_ Teil_2.pdf");
        assert_eq!(super::safe_file_name("..."), "Datei");
    }
}

// ---------- Android: in-app update (download the new APK; the phone's installer does the rest) ----------
const APK_BASE: &str = "https://github.com/Bobanes1/Merkora/releases/download/";

/// Only Merkora's own release files may be downloaded as an update.
fn is_allowed_apk_url(url: &str) -> bool {
    url.starts_with(APK_BASE) && url.ends_with(".apk") && !url.contains("..") && !url.contains('?') && !url.contains('#') && !url[APK_BASE.len()..].contains("//")
}

#[tauri::command]
async fn download_apk(app: AppHandle, url: String, expected_sha256: Option<String>) -> Result<String, String> {
    if !is_allowed_apk_url(&url) {
        return Err("Diese Adresse ist kein Merkora-Update.".into());
    }
    let dir = app.path().app_cache_dir().map_err(|e| e.to_string())?.join("updates");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let file = dir.join("merkora-update.apk");
    // a half-finished download must never be taken for the update: written to a side file, checked, then renamed
    let part = dir.join("merkora-update.part");
    let _ = std::fs::remove_file(&file);
    let mut res = APK_CLIENT.get(&url).send().await.map_err(|e| format!("Download fehlgeschlagen: {e}"))?;
    if !res.status().is_success() {
        return Err(format!("Download fehlgeschlagen ({}).", res.status()));
    }
    let total = res.content_length().unwrap_or(0);
    let mut out = std::io::BufWriter::new(std::fs::File::create(&part).map_err(|e| e.to_string())?);
    let (mut got, mut last) = (0u64, 0u64);
    loop {
        let chunk = match res.chunk().await {
            Ok(Some(c)) => c,
            Ok(None) => break,
            Err(e) => {
                drop(out);
                let _ = std::fs::remove_file(&part);
                return Err(format!("Download abgebrochen – bitte nochmal versuchen ({e})."));
            }
        };
        std::io::Write::write_all(&mut out, &chunk).map_err(|e| e.to_string())?;
        got += chunk.len() as u64;
        if total > 0 && (got - last) * 50 >= total {
            last = got;
            let _ = app.emit("apk-progress", got as f64 / total as f64);
        }
    }
    std::io::Write::flush(&mut out).map_err(|e| e.to_string())?;
    drop(out);
    if let Err(e) = check_apk_with_sha256(&part, total, expected_sha256.as_deref()) {
        let _ = std::fs::remove_file(&part);
        return Err(e);
    }
    std::fs::rename(&part, &file).map_err(|e| e.to_string())?;
    let _ = app.emit("apk-progress", 1.0f64);
    Ok(file.to_string_lossy().into_owned())
}

/// For the ≈ 25 MB APK on a phone: no overall time limit (mobile data may be slow), but it gives up when
/// nothing arrives for a minute; no gzip, so the bytes on disk are exactly the file.
static APK_CLIENT: Lazy<reqwest::Client> = Lazy::new(|| {
    reqwest::Client::builder()
        .user_agent(concat!("Merkora/", env!("CARGO_PKG_VERSION")))
        .connect_timeout(std::time::Duration::from_secs(20))
        .read_timeout(std::time::Duration::from_secs(60))
        .no_gzip()
        .build()
        .expect("http client")
});

/// Is the downloaded file a complete APK? As long as announced, and an APK is a ZIP file (starts with "PK").
fn check_apk(path: &std::path::Path, expected: u64) -> Result<(), String> {
    let len = std::fs::metadata(path).map_err(|e| e.to_string())?.len();
    if expected > 0 && len != expected {
        return Err(format!("Download unvollständig ({} von {} MB) – bitte nochmal versuchen.", len / 1_000_000, expected / 1_000_000));
    }
    let mut head = [0u8; 2];
    let ok = std::fs::File::open(path).and_then(|mut f| std::io::Read::read_exact(&mut f, &mut head)).is_ok() && &head == b"PK";
    if !ok || len < 1_000_000 {
        return Err("Die heruntergeladene Datei ist kein gültiges Update – bitte nochmal versuchen.".into());
    }
    Ok(())
}

/// Verifies APK size, PK header, and optional SHA-256 checksum from release metadata.
fn check_apk_with_sha256(path: &std::path::Path, expected: u64, expected_sha256: Option<&str>) -> Result<(), String> {
    check_apk(path, expected)?;
    if let Some(raw) = expected_sha256 {
        if !raw.trim().is_empty() {
            storage::verify_sha256_hex(path, raw)?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod apk_check_tests {
    #[test]
    fn only_complete_apks() {
        let dir = std::env::temp_dir().join(format!("merkora-apk-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let good = dir.join("good.apk");
        let mut data = b"PK".to_vec();
        data.resize(1_200_000, 7);
        std::fs::write(&good, &data).unwrap();
        assert!(super::check_apk(&good, data.len() as u64).is_ok());
        assert!(super::check_apk(&good, 0).is_ok());
        let e = super::check_apk(&good, 2_000_000).unwrap_err();
        assert!(e.contains("unvollständig"), "{e}");
        let bad = dir.join("bad.apk");
        std::fs::write(&bad, vec![b'<'; 1_200_000]).unwrap();
        assert!(super::check_apk(&bad, 0).unwrap_err().contains("kein gültiges Update"));
        let tiny = dir.join("tiny.apk");
        std::fs::write(&tiny, b"PK1234").unwrap();
        assert!(super::check_apk(&tiny, 0).is_err());

        // Optional SHA-256 verification
        let good_hex = crate::storage::sha256_file_hex(&good).unwrap();
        assert!(super::check_apk_with_sha256(&good, data.len() as u64, Some(&good_hex)).is_ok());
        assert!(super::check_apk_with_sha256(&good, data.len() as u64, Some(&format!("sha256:{good_hex}"))).is_ok());
        assert!(super::check_apk_with_sha256(&good, data.len() as u64, Some(&"0".repeat(64))).is_err());

        // Launch & download hardening checks
        assert!(super::validate_launch_target(r"C:\Users\Jan\Downloads\evil.exe").is_err());
        assert!(super::validate_launch_target(r"C:\Temp\script.ps1").is_err());
        assert!(super::validate_launch_target(r"C:\Program Files\App\run.bat").is_err());
        assert!(super::validate_launch_target(r"C:\Program Files\App\macro.vbs").is_err());
        assert!(super::is_dangerous_download_name("setup.exe"));
        assert!(super::is_dangerous_download_name("payload.ps1"));
        assert!(super::is_dangerous_download_name("run.cmd"));
        assert!(!super::is_dangerous_download_name("deck.apkg"));
        assert!(!super::is_dangerous_download_name("merkora-backup.merkora-vault"));

        let _ = std::fs::remove_dir_all(&dir);
    }
}

#[cfg(test)]
mod apk_tests {
    use super::is_allowed_apk_url;
    #[test]
    fn only_merkora_release_apks() {
        assert!(is_allowed_apk_url("https://github.com/Bobanes1/Merkora/releases/download/v0.9.1/Merkora_0.9.1_android.apk"));
        assert!(!is_allowed_apk_url("https://example.com/Merkora.apk"));
        assert!(!is_allowed_apk_url("https://github.com/Bobanes1/Merkora/releases/download/v1/../../../other/x.apk"));
        assert!(!is_allowed_apk_url("https://github.com/Bobanes1/Merkora/releases/download/v1/x.exe"));
        assert!(!is_allowed_apk_url("https://github.com/Bobanes1/Merkora/releases/download/v1/x.apk?y=1"));
        assert!(!is_allowed_apk_url("https://github.com/Bobanes1/Merkoraevil/releases/download/v1/x.apk"));
    }
}

// ---------- AI requests (sent from here, so no browser restrictions apply) ----------
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct FetchReq {
    pub(crate) url: String,
    pub(crate) method: Option<String>,
    #[serde(default)]
    pub(crate) headers: HashMap<String, String>,
    pub(crate) body: Option<String>,
    #[serde(default, alias = "timeout_secs")]
    pub(crate) timeout_secs: Option<u64>,
    #[serde(default, alias = "request_id")]
    pub(crate) request_id: Option<String>,
}

pub(crate) const MAX_HTTP_BYTES: usize = 20 * 1024 * 1024;

pub(crate) fn is_private_or_local_ip(ip: std::net::IpAddr) -> bool {
    match ip {
        std::net::IpAddr::V4(v4) => {
            let o = v4.octets();
            v4.is_loopback()
                || v4.is_private()
                || v4.is_link_local()
                || v4.is_unspecified()
                || v4.is_broadcast()
                || v4.is_documentation()
                || (o[0] == 100 && (o[1] & 0xc0) == 64) // CGNAT 100.64.0.0/10
        }
        std::net::IpAddr::V6(v6) => {
            if let Some(v4) = v6.to_ipv4_mapped() {
                return is_private_or_local_ip(std::net::IpAddr::V4(v4));
            }
            let seg0 = v6.segments()[0];
            v6.is_loopback()
                || v6.is_unspecified()
                || (seg0 & 0xfe00) == 0xfc00 // fc00::/7 unique local
                || (seg0 & 0xffc0) == 0xfe80 // fe80::/10 link-local
        }
    }
}

pub(crate) fn is_private_or_local_host(host: &str) -> bool {
    let h = host.trim().trim_start_matches('[').trim_end_matches(']').to_ascii_lowercase();
    if h.is_empty()
        || h == "localhost"
        || h.ends_with(".localhost")
        || h.ends_with(".local")
        || h.ends_with(".internal")
    {
        return true;
    }
    if let Ok(ip) = h.parse::<std::net::IpAddr>() {
        return is_private_or_local_ip(ip);
    }
    false
}

pub(crate) fn validate_fetch_url(raw: &str) -> Result<reqwest::Url, String> {
    let parsed = reqwest::Url::parse(raw.trim()).map_err(|_| "Ungültige Web-Adresse.".to_string())?;
    if !matches!(parsed.scheme(), "http" | "https") {
        return Err("Nur http://- und https://-Adressen sind zulässig.".into());
    }
    if parsed.host_str().is_none() {
        return Err("Die Web-Adresse enthält keinen gültigen Hostnamen.".into());
    }
    Ok(parsed)
}

pub(crate) fn validate_redirect_url(origin_is_public: bool, next: &reqwest::Url) -> Result<(), String> {
    if !matches!(next.scheme(), "http" | "https") {
        return Err("Weiterleitung zu einem nicht erlaubten Protokoll blockiert.".into());
    }
    if origin_is_public {
        let host = next.host_str().unwrap_or("");
        if is_private_or_local_host(host) {
            return Err("Weiterleitung zu einer lokalen oder privaten Adresse blockiert.".into());
        }
        // Also inspect DNS resolution if host is a domain name to mitigate DNS-rebinding redirects.
        if host.parse::<std::net::IpAddr>().is_err() {
            let port = next.port_or_known_default().unwrap_or(80);
            if let Ok(addrs) = std::net::ToSocketAddrs::to_socket_addrs(&(host, port)) {
                for addr in addrs {
                    if is_private_or_local_ip(addr.ip()) {
                        return Err("Weiterleitung zu einer lokalen oder privaten IP blockiert.".into());
                    }
                }
            }
        }
    }
    Ok(())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct FetchRes {
    status: u16,
    status_text: String,
    content_type: String,
    /// base64
    body: String,
}

static CLIENT: Lazy<reqwest::Client> = Lazy::new(|| {
    reqwest::Client::builder()
        .user_agent(concat!("Merkora/", env!("CARGO_PKG_VERSION")))
        .connect_timeout(std::time::Duration::from_secs(20))
        .read_timeout(std::time::Duration::from_secs(300))
        .timeout(std::time::Duration::from_secs(900))
        .build()
        .expect("http client")
});

/// HTTP client for public internet requests: blocks redirects to loopback/private/link-local hosts (SSRF guard).
static PUBLIC_CLIENT: Lazy<reqwest::Client> = Lazy::new(|| {
    reqwest::Client::builder()
        .user_agent(concat!("Merkora/", env!("CARGO_PKG_VERSION")))
        .connect_timeout(std::time::Duration::from_secs(20))
        .read_timeout(std::time::Duration::from_secs(300))
        .timeout(std::time::Duration::from_secs(900))
        .redirect(reqwest::redirect::Policy::custom(|attempt| {
            if attempt.previous().len() >= 10 {
                return attempt.error("Zu viele Weiterleitungen");
            }
            match validate_redirect_url(true, attempt.url()) {
                Ok(()) => attempt.follow(),
                Err(msg) => attempt.error(msg),
            }
        }))
        .build()
        .expect("public http client")
});

static HTTP_ABORTS: Lazy<Mutex<HashMap<String, Arc<AtomicBool>>>> = Lazy::new(|| Mutex::new(HashMap::new()));

struct AbortGuard(Option<String>);
impl Drop for AbortGuard {
    fn drop(&mut self) {
        if let Some(id) = self.0.take() {
            if let Ok(mut map) = HTTP_ABORTS.lock() {
                map.remove(&id);
            }
        }
    }
}

fn format_reqwest_err(e: &reqwest::Error) -> String {
    if e.is_timeout() {
        return "Zeitüberschreitung (keine Antwort vom Server)".to_string();
    }
    if e.is_connect() {
        return format!(
            "Keine Verbindung zu {}",
            e.url().map(|u| u.host_str().unwrap_or("").to_string()).unwrap_or_default()
        );
    }
    let top = e.to_string();
    let mut deepest: Option<String> = None;
    let mut cur: Option<&(dyn std::error::Error + 'static)> = std::error::Error::source(e);
    while let Some(src) = cur {
        deepest = Some(src.to_string());
        cur = src.source();
    }
    match deepest {
        Some(cause) if cause != top => format!("{} ({})", top, cause),
        _ => top,
    }
}

#[tauri::command]
fn http_abort(request_id: String) {
    if let Ok(map) = HTTP_ABORTS.lock() {
        if let Some(flag) = map.get(&request_id) {
            flag.store(true, Ordering::Relaxed);
        }
    }
}

#[tauri::command]
async fn http_fetch(req: FetchReq) -> Result<FetchRes, String> {
    let parsed_url = validate_fetch_url(&req.url)?;
    #[cfg(desktop)]
    let _local_ai_guard = local_ai::begin_request_for_url(&parsed_url);
    let origin_is_public = !is_private_or_local_host(parsed_url.host_str().unwrap_or(""));
    let cancelled = Arc::new(AtomicBool::new(false));
    let _guard = if let Some(ref id) = req.request_id {
        if let Ok(mut map) = HTTP_ABORTS.lock() {
            map.insert(id.clone(), cancelled.clone());
        }
        AbortGuard(Some(id.clone()))
    } else {
        AbortGuard(None)
    };
    let method = reqwest::Method::from_bytes(req.method.as_deref().unwrap_or("GET").as_bytes()).map_err(|e| e.to_string())?;
    let client = if origin_is_public { &*PUBLIC_CLIENT } else { &*CLIENT };
    let mut rb = client.request(method, parsed_url);
    if let Some(secs) = req.timeout_secs {
        rb = rb.timeout(std::time::Duration::from_secs(secs.clamp(10, 900)));
    }
    for (k, v) in &req.headers {
        if k.eq_ignore_ascii_case("anthropic-dangerous-direct-browser-access") {
            continue;
        }
        rb = rb.header(k, v);
    }
    if let Some(b) = req.body {
        rb = rb.body(b);
    }
    let mut res = rb.send().await.map_err(|e| format_reqwest_err(&e))?;
    if cancelled.load(Ordering::Relaxed) {
        return Err("Abgebrochen".to_string());
    }
    if res.content_length().is_some_and(|n| n > MAX_HTTP_BYTES as u64) {
        return Err("Die Antwort überschreitet das Limit von 20 MB.".to_string());
    }
    let status = res.status();
    let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("").to_string();
    let mut buf = Vec::new();
    while let Some(chunk) = res.chunk().await.map_err(|e| format_reqwest_err(&e))? {
        if cancelled.load(Ordering::Relaxed) {
            return Err("Abgebrochen".to_string());
        }
        if buf.len().saturating_add(chunk.len()) > MAX_HTTP_BYTES {
            return Err("Die Antwort überschreitet das Limit von 20 MB.".to_string());
        }
        buf.extend_from_slice(&chunk);
    }
    Ok(FetchRes {
        status: status.as_u16(),
        status_text: status.canonical_reason().unwrap_or("").to_string(),
        content_type,
        body: base64::engine::general_purpose::STANDARD.encode(&buf),
    })
}

// ---------- self-test (used when building) ----------
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SmokeInfo {
    apkg: Option<String>,
    /// also download an available update (checks its signature, does not install)
    update_download: bool,
}
#[tauri::command]
fn smoke_info(approved: tauri::State<'_, ApprovedPaths>) -> Option<SmokeInfo> {
    std::env::var("MERKORA_SMOKE").ok().map(|_| {
        let apkg = std::env::var("MERKORA_SMOKE_APKG").ok();
        if let Some(ref p) = apkg {
            let _ = approved.approve_file(Path::new(p));
        }
        SmokeInfo { apkg, update_download: std::env::var("MERKORA_SMOKE_UPDATE").is_ok() }
    })
}
#[tauri::command]
fn smoke_done(app: AppHandle, report: serde_json::Value, exit: Option<bool>) {
    if let Ok(file) = std::env::var("MERKORA_SMOKE") {
        let _ = std::fs::write(file, serde_json::to_string_pretty(&report).unwrap_or_default());
    }
    storage::flush_types();
    // exit = false: the self-test then closes the window like a user (tests the normal closing path)
    if exit != Some(false) {
        app.exit(0);
    }
}

// ---------- media protocol: media://localhost/<id> (Windows: http://media.localhost/<id>) ----------
fn media_response(path: &str) -> tauri::http::Response<Vec<u8>> {
    let id = path.trim_start_matches('/').split(['?', '#']).next().unwrap_or("");
    let id = percent_encoding::percent_decode_str(id).decode_utf8_lossy();
    match storage::media_get(&id) {
        Some((bytes, mime)) => tauri::http::Response::builder()
            .status(200)
            .header("Content-Type", mime)
            .header("Access-Control-Allow-Origin", "*")
            .header("Cache-Control", "max-age=31536000, immutable")
            .body(bytes)
            .unwrap(),
        None => tauri::http::Response::builder().status(404).body(Vec::new()).unwrap(),
    }
}

// ---------- global quick-capture shortcut (desktop only) ----------
#[cfg(desktop)]
fn apply_global_shortcut(app: &AppHandle, shortcut: Option<String>) -> Result<String, String> {
    use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
    let gs = app.global_shortcut();
    let _ = gs.unregister_all();
    let trimmed = shortcut.unwrap_or_default().trim().to_string();
    if trimmed.is_empty() {
        return Ok(String::new());
    }
    gs.on_shortcut(trimmed.as_str(), move |app, _shortcut, event| {
        if event.state() == ShortcutState::Pressed {
            show_main(app);
            let _ = app.emit("global-quick-capture", ());
        }
    })
    .map_err(|e| format!("Tastenkürzel „{trimmed}“ konnte nicht registriert werden: {e}"))?;
    Ok(trimmed)
}

#[tauri::command]
fn set_global_shortcut(app: AppHandle, shortcut: Option<String>) -> Result<String, String> {
    #[cfg(mobile)]
    {
        let _ = (app, shortcut);
        Ok(String::new())
    }
    #[cfg(desktop)]
    {
        apply_global_shortcut(&app, shortcut)
    }
}

// ---------- LAN / QR-code sync ----------
#[tauri::command]
fn lan_sync_start(app: AppHandle, snapshot_json: String) -> Result<lan_sync::LanSyncInfo, String> {
    let app_inc = app.clone();
    let app_snap = app;
    lan_sync::start(
        snapshot_json,
        std::sync::Arc::new(move || {
            let _ = app_inc.emit("lan-sync-incoming", ());
        }),
        std::sync::Arc::new(move |snap| {
            let _ = app_snap.emit("merkora:snap-received", snap);
        }),
    )
}

#[tauri::command]
fn lan_sync_update_snapshot(snapshot_json: String) -> Result<(), String> {
    lan_sync::update_snapshot(snapshot_json);
    Ok(())
}

#[tauri::command]
fn update_lan_state(snapshot_json: String) -> Result<(), String> {
    lan_sync::update_snapshot(snapshot_json);
    Ok(())
}

#[tauri::command]
fn poll_lan_snaps() -> Vec<lan_sync::LanSnap> {
    lan_sync::poll_snaps()
}

#[tauri::command]
fn lan_sync_take_incoming() -> Option<String> {
    lan_sync::take_incoming()
}

#[tauri::command]
fn lan_sync_stop() -> Result<(), String> {
    lan_sync::stop();
    Ok(())
}

#[tauri::command]
fn lan_sync_status() -> Option<lan_sync::LanSyncInfo> {
    lan_sync::status()
}

// ---------- Cloud-folder sync (desktop only) ----------
#[cfg(desktop)]
fn sync_folder_safe_id(raw: &str) -> Result<&str, String> {
    if raw.is_empty() || raw.contains("..") || raw.contains('/') || raw.contains('\\') {
        Err("Ungültige Medien-ID.".into())
    } else {
        Ok(raw)
    }
}

#[tauri::command]
fn sync_folder_read(state: tauri::State<'_, ApprovedPaths>, dir: String) -> Result<Option<String>, String> {
    #[cfg(mobile)]
    {
        let _ = (state, dir);
        Err("Ordner-Sync ist nur am Computer verfügbar.".into())
    }
    #[cfg(desktop)]
    {
        let base = state.check_dir(Path::new(&dir))?;
        let path = base.join("merkora-sync.json");
        if !path.exists() {
            return Ok(None);
        }
        std::fs::read_to_string(&path).map(Some).map_err(|e| e.to_string())
    }
}

#[tauri::command]
fn sync_folder_write(state: tauri::State<'_, ApprovedPaths>, dir: String, json: String) -> Result<(), String> {
    #[cfg(mobile)]
    {
        let _ = (state, dir, json);
        Err("Ordner-Sync ist nur am Computer verfügbar.".into())
    }
    #[cfg(desktop)]
    {
        let base = state.check_dir(Path::new(&dir))?;
        let target = base.join("merkora-sync.json");
        storage::write_atomic(&target, json.as_bytes()).map_err(|e| e.to_string())
    }
}

#[tauri::command]
fn sync_folder_media_list(state: tauri::State<'_, ApprovedPaths>, dir: String) -> Result<Vec<String>, String> {
    #[cfg(mobile)]
    {
        let _ = (state, dir);
        Ok(Vec::new())
    }
    #[cfg(desktop)]
    {
        let base = state.check_dir(Path::new(&dir))?;
        let media = base.join("media");
        if !media.exists() {
            return Ok(Vec::new());
        }
        let rd = std::fs::read_dir(&media).map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for entry in rd.flatten() {
            if entry.path().is_file() {
                if let Some(name) = entry.file_name().to_str() {
                    if !name.ends_with(".tmp") && !name.contains(".tmp.") {
                        out.push(name.to_string());
                    }
                }
            }
        }
        Ok(out)
    }
}

#[tauri::command]
fn sync_folder_media_put(
    state: tauri::State<'_, ApprovedPaths>,
    dir: String,
    id: String,
    data_b64: String,
) -> Result<(), String> {
    #[cfg(mobile)]
    {
        let _ = (state, dir, id, data_b64);
        Err("Ordner-Sync ist nur am Computer verfügbar.".into())
    }
    #[cfg(desktop)]
    {
        use base64::{engine::general_purpose::STANDARD, Engine as _};
        let base = state.check_dir(Path::new(&dir))?;
        let safe = sync_folder_safe_id(&id)?;
        let bytes = STANDARD.decode(data_b64.as_bytes()).map_err(|e| e.to_string())?;
        let media = base.join("media");
        std::fs::create_dir_all(&media).map_err(|e| e.to_string())?;
        let target = media.join(safe);
        storage::write_atomic(&target, &bytes).map_err(|e| e.to_string())
    }
}

#[tauri::command]
fn sync_folder_media_get(
    state: tauri::State<'_, ApprovedPaths>,
    dir: String,
    id: String,
) -> Result<Option<String>, String> {
    #[cfg(mobile)]
    {
        let _ = (state, dir, id);
        Ok(None)
    }
    #[cfg(desktop)]
    {
        use base64::{engine::general_purpose::STANDARD, Engine as _};
        let base = state.check_dir(Path::new(&dir))?;
        let safe = sync_folder_safe_id(&id)?;
        let target = base.join("media").join(safe);
        if !target.exists() {
            return Ok(None);
        }
        let bytes = std::fs::read(&target).map_err(|e| e.to_string())?;
        Ok(Some(STANDARD.encode(&bytes)))
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[allow(unused_mut)]
    let mut builder = tauri::Builder::default();
    // The self-test runs next to an open Merkora without handing over to it.
    #[cfg(desktop)]
    if std::env::var("MERKORA_SMOKE").is_err() {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
            hand_over(app, anki_paths(&argv));
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.show();
                let _ = w.set_focus();
            }
        }));
    }
    #[cfg(desktop)]
    {
        builder = builder
            .plugin(
                tauri_plugin_window_state::Builder::default()
                    .with_filter(|label| !label.starts_with("tool-"))
                    .build(),
            )
            .plugin(tauri_plugin_updater::Builder::new().build())
            .plugin(tauri_plugin_autostart::init(tauri_plugin_autostart::MacosLauncher::LaunchAgent, Some(vec!["--minimized"])))
            .plugin(tauri_plugin_global_shortcut::Builder::new().build());
    }
    let app = builder
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(CloseState::default())
        .manage(ApprovedPaths::new_persistent())
        .on_window_event(|window, event| {
            match event {
                tauri::WindowEvent::CloseRequested { api, .. } if window.label() == "main" => {
                    api.prevent_close();
                    begin_close(window.app_handle());
                }
                tauri::WindowEvent::Destroyed => {
                    if let Some(tool_id) = window.label().strip_prefix("tool-") {
                        let _ = window.app_handle().emit("tool-window-closed", tool_id.to_string());
                    }
                }
                _ => {}
            }
        })
        .manage(OpenFiles(Mutex::new(anki_paths(&std::env::args().collect::<Vec<_>>()))))
        .register_asynchronous_uri_scheme_protocol("media", |_ctx, request, responder| {
            let path = request.uri().path().to_string();
            std::thread::spawn(move || responder.respond(media_response(&path)));
        })
        .invoke_handler(tauri::generate_handler![
            load_data,
            save_data,
            save_data_now,
            data_folder,
            open_data_folder,
            open_external,
            media_put,
            media_get,
            media_get_b64,
            media_type,
            media_keys,
            media_delete,
            import_apkg,
            import_apkg_path,
            take_open_files,
            http_fetch,
            http_abort,
            download_apk,
            open_media_file,
            run_java,
            java_available,
            java_offer,
            java_builtin,
            java_install,
            java_uninstall,
            smoke_info,
            smoke_done,
            save_download,
            export_apkg,
            finish_close,
            set_tray_mode,
            get_backup_dir,
            set_backup_dir,
            list_backups,
            read_backup,
            backup_now,
            export_vault,
            import_vault,
            import_vault_bytes,
            tts_status,
            tts_install_voice,
            tts_remove_voice,
            tts_uninstall_all,
            tts_speak,
            tts_cancel,
            local_ai_status,
            local_ai_install,
            local_ai_cancel,
            local_ai_remove,
            local_ai_uninstall_all,
            local_ai_import_gguf,
            local_ai_install_url,
            local_ai_ensure_ready,
            local_ai_stop,
            scan_local_folder,
            read_local_file,
            open_local_path,
            pick_local_folder,
            pick_sync_folder,
            pick_apkg,
            list_installed_apps,
            launch_local_app,
            set_global_shortcut,
            lan_sync_start,
            lan_sync_update_snapshot,
            update_lan_state,
            poll_lan_snaps,
            lan_sync_take_incoming,
            lan_sync_stop,
            lan_sync_status,
            sync_folder_read,
            sync_folder_write,
            sync_folder_media_list,
            sync_folder_media_put,
            sync_folder_media_get,
            open_tool_window,
            close_tool_window,
            set_tool_window_pin,
            resize_tool_window,
        ])
        .setup(|app| {
            // Android: learning data and pictures live in the app's own private folder
            #[cfg(mobile)]
            if std::env::var("MERKORA_DATA_DIR").is_err() {
                if let Ok(dir) = app.path().app_data_dir() {
                    std::env::set_var("MERKORA_DATA_DIR", dir);
                }
            }
            // Approve any `.apkg`/`.colpkg` files passed on the command line at startup.
            if let Some(approved) = app.try_state::<ApprovedPaths>() {
                for f in anki_paths(&std::env::args().collect::<Vec<_>>()) {
                    let _ = approved.approve_file(Path::new(&f));
                }
            }
            let handle = app.handle().clone();
            let url = if cfg!(debug_assertions) {
                WebviewUrl::App("dashboard".into())
            } else {
                match server::start(&handle) {
                    Some(port) => {
                        SERVER_PORT.store(port, Ordering::SeqCst);
                        WebviewUrl::External(format!("http://localhost:{port}/dashboard").parse().unwrap())
                    }
                    None => WebviewUrl::App("dashboard".into()),
                }
            };
            #[allow(unused_mut)]
            let mut win = WebviewWindowBuilder::new(app, "main", url);
            // Android: one full-screen window, nothing more to set up
            #[cfg(mobile)]
            {
                win.build()?;
                Ok(())
            }
            #[cfg(desktop)]
            {
            // The self-test gets its own browser storage, so it never touches the real app's data.
            if std::env::var("MERKORA_SMOKE").is_ok() {
                win = win.data_directory(storage::data_dir().join("webview-test"));
            }
            // Started with the system (autostart): wait in the tray.
            let minimized = std::env::args().any(|a| a == "--minimized");
            if minimized {
                app.state::<CloseState>().tray.store(true, Ordering::SeqCst);
            }
            win.title("Merkora")
                .visible(!minimized)
                .inner_size(1280.0, 840.0)
                .min_inner_size(380.0, 560.0)
                .disable_drag_drop_handler()
                .zoom_hotkeys_enabled(true)
                .build()?;

            // Tray icon: click opens the window, menu "Merkora öffnen" / "Beenden".
            use tauri::menu::{Menu, MenuItem};
            use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
            let open_item = MenuItem::with_id(app, "open", "Merkora öffnen", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Beenden", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open_item, &quit_item])?;
            let mut tray = TrayIconBuilder::with_id("main").tooltip("Merkora").menu(&menu).show_menu_on_left_click(false);
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.on_menu_event(|app, e| match e.id.as_ref() {
                "open" => show_main(app),
                "quit" => {
                    app.state::<CloseState>().quit.store(true, Ordering::SeqCst);
                    begin_close(app);
                }
                _ => {}
            })
            .on_tray_icon_event(|tray, e| {
                if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = e {
                    show_main(tray.app_handle());
                }
            })
            .build(app)?;
            let _ = apply_global_shortcut(app.handle(), Some("Alt+Shift+M".into()));
            Ok(())
            }
        })
        .build(tauri::generate_context!())
        .expect("Merkora konnte nicht gestartet werden");

    app.run(|_handle, _event| {
        #[cfg(any(target_os = "macos", target_os = "ios"))]
        if let tauri::RunEvent::Opened { urls } = &_event {
            let files: Vec<String> = urls
                .iter()
                .filter_map(|u| u.to_file_path().ok())
                .map(|p| p.to_string_lossy().into_owned())
                .filter(|p| p.to_lowercase().ends_with(".apkg") || p.to_lowercase().ends_with(".colpkg"))
                .collect();
            hand_over(_handle, files);
        }
        if let tauri::RunEvent::Exit = _event {
            local_ai::shutdown();
            #[cfg(desktop)]
            tts_setup::shutdown();
            storage::flush_types();
        }
    });
}

// ---------- built-in Java (desktop): install Temurin 21 into Merkora's data folder ----------
static JAVA_INSTALLING: AtomicBool = AtomicBool::new(false);

/// Version and download size of the Java Merkora would install.
#[tauri::command]
async fn java_offer() -> Result<java_setup::JavaOffer, String> {
    #[cfg(mobile)]
    {
        Err("Auf dem Handy gibt es kein eingebautes Java.".into())
    }
    #[cfg(desktop)]
    {
        java_setup::offer(&CLIENT).await
    }
}

/// Is Merkora's own Java installed (and not just a system Java)?
#[tauri::command]
fn java_builtin() -> bool {
    #[cfg(desktop)]
    {
        java_setup::bundled_java().is_some()
    }
    #[cfg(mobile)]
    {
        false
    }
}

/// Downloads, checks (SHA-256) and unpacks Java; reports progress as "java-progress" (0–1). Returns the version.
#[tauri::command]
async fn java_install(app: AppHandle) -> Result<String, String> {
    #[cfg(mobile)]
    {
        let _ = app;
        Err("Auf dem Handy gibt es kein eingebautes Java.".into())
    }
    #[cfg(desktop)]
    {
        if JAVA_INSTALLING.swap(true, Ordering::SeqCst) {
            return Err("Java wird schon installiert.".into());
        }
        let r = java_install_inner(&app).await;
        JAVA_INSTALLING.store(false, Ordering::SeqCst);
        r
    }
}

#[cfg(desktop)]
async fn java_install_inner(app: &AppHandle) -> Result<String, String> {
    java_setup::install(&CLIENT, |p| {
        let _ = app.emit("java-progress", p);
    })
    .await?;
    java_available().await.ok_or_else(|| "Java wurde installiert, startet aber nicht.".to_string())
}

/// Removes Merkora's own Java again (a system Java is not touched).
#[tauri::command]
async fn java_uninstall() -> Result<(), String> {
    #[cfg(desktop)]
    {
        if let Some(root) = java_setup::jdk_root() {
            tauri::async_runtime::spawn_blocking(move || std::fs::remove_dir_all(&root).or_else(|e| if e.kind() == std::io::ErrorKind::NotFound { Ok(()) } else { Err(e) }))
                .await
                .map_err(|e| e.to_string())?
                .map_err(|e| format!("Konnte Java nicht entfernen: {e}"))?;
        }
    }
    Ok(())
}

// ---------- offline Neural-TTS (desktop): Piper engine + ONNX voices ----------
static TTS_INSTALLING: AtomicBool = AtomicBool::new(false);

#[tauri::command]
fn tts_status() -> tts_setup::TtsStatus {
    tts_setup::status()
}

#[tauri::command]
async fn tts_install_voice(app: AppHandle, voice_id: String) -> Result<tts_setup::TtsStatus, String> {
    #[cfg(mobile)]
    {
        let _ = (app, voice_id);
        Err("Auf dem Handy wird die System-Sprachausgabe genutzt.".into())
    }
    #[cfg(desktop)]
    {
        if TTS_INSTALLING.swap(true, Ordering::SeqCst) {
            return Err("Eine Stimme wird bereits heruntergeladen.".into());
        }
        let res = tts_setup::install_voice(&voice_id, |p| {
            let _ = app.emit("tts-progress", p);
        })
        .await;
        TTS_INSTALLING.store(false, Ordering::SeqCst);
        res
    }
}

#[tauri::command]
async fn tts_remove_voice(voice_id: String) -> Result<tts_setup::TtsStatus, String> {
    #[cfg(mobile)]
    {
        let _ = voice_id;
        Ok(tts_setup::status())
    }
    #[cfg(desktop)]
    {
        tauri::async_runtime::spawn_blocking(move || tts_setup::remove_voice(&voice_id))
            .await
            .map_err(|e| e.to_string())?
    }
}

#[tauri::command]
async fn tts_uninstall_all() -> Result<tts_setup::TtsStatus, String> {
    #[cfg(mobile)]
    {
        Ok(tts_setup::status())
    }
    #[cfg(desktop)]
    {
        tauri::async_runtime::spawn_blocking(tts_setup::uninstall_all)
            .await
            .map_err(|e| e.to_string())?
    }
}

/// Synthesizes text with an installed Piper neural voice and returns base64-encoded WAV audio.
#[tauri::command]
async fn tts_speak(voice_id: String, text: String, length_scale: Option<f32>) -> Result<String, String> {
    #[cfg(mobile)]
    {
        let _ = (voice_id, text, length_scale);
        Err("Auf dem Handy nicht verfügbar.".into())
    }
    #[cfg(desktop)]
    {
        let bytes = tauri::async_runtime::spawn_blocking(move || tts_setup::synthesize(&voice_id, &text, length_scale))
            .await
            .map_err(|e| e.to_string())??;
        Ok(base64::engine::general_purpose::STANDARD.encode(bytes))
    }
}

#[tauri::command]
fn tts_cancel() {
    #[cfg(desktop)]
    {
        tts_setup::cancel_pending();
    }
}

// ---------- local AI (desktop): llama.cpp server + GGUF models ----------
static LOCAL_AI_INSTALLING: AtomicBool = AtomicBool::new(false);

#[tauri::command]
fn local_ai_status() -> local_ai::LocalAiStatus {
    local_ai::status()
}

#[tauri::command]
async fn local_ai_install(app: AppHandle, model_id: String) -> Result<local_ai::LocalAiStatus, String> {
    #[cfg(mobile)]
    {
        let _ = (app, model_id);
        Err("Lokale KI benötigt die Merkora Desktop-App (Windows, macOS oder Linux).".into())
    }
    #[cfg(desktop)]
    {
        if LOCAL_AI_INSTALLING.swap(true, Ordering::SeqCst) {
            return Err("Es wird bereits ein lokales KI-Modell heruntergeladen.".into());
        }
        let res = local_ai::install_model(&model_id, |p| {
            let _ = app.emit("local-ai-progress", p);
        })
        .await;
        LOCAL_AI_INSTALLING.store(false, Ordering::SeqCst);
        res
    }
}

#[tauri::command]
fn local_ai_cancel(discard: Option<bool>) {
    local_ai::cancel_download(discard.unwrap_or(false));
}

#[tauri::command]
async fn local_ai_remove(model_id: String) -> Result<local_ai::LocalAiStatus, String> {
    #[cfg(mobile)]
    {
        let _ = model_id;
        Ok(local_ai::status())
    }
    #[cfg(desktop)]
    {
        tauri::async_runtime::spawn_blocking(move || local_ai::remove_model(&model_id))
            .await
            .map_err(|e| e.to_string())?
    }
}

#[tauri::command]
async fn local_ai_uninstall_all() -> Result<local_ai::LocalAiStatus, String> {
    #[cfg(mobile)]
    {
        Ok(local_ai::status())
    }
    #[cfg(desktop)]
    {
        tauri::async_runtime::spawn_blocking(local_ai::uninstall_all)
            .await
            .map_err(|e| e.to_string())?
    }
}

#[tauri::command]
async fn local_ai_import_gguf(path: String) -> Result<local_ai::LocalAiStatus, String> {
    #[cfg(mobile)]
    {
        let _ = path;
        Err("Eigene .gguf-Modelle werden nur auf dem Desktop unterstützt.".into())
    }
    #[cfg(desktop)]
    {
        tauri::async_runtime::spawn_blocking(move || local_ai::import_custom_gguf(&path))
            .await
            .map_err(|e| e.to_string())?
    }
}

#[tauri::command]
async fn local_ai_install_url(
    app: AppHandle,
    url: String,
    label: Option<String>,
) -> Result<local_ai::LocalAiStatus, String> {
    #[cfg(mobile)]
    {
        let _ = (app, url, label);
        Err("Eigene .gguf-Modelle werden nur auf dem Desktop unterstützt.".into())
    }
    #[cfg(desktop)]
    {
        if LOCAL_AI_INSTALLING.swap(true, Ordering::SeqCst) {
            return Err("Es wird bereits ein lokales KI-Modell heruntergeladen.".into());
        }
        let res = local_ai::install_custom_url(&url, label.as_deref(), |p| {
            let _ = app.emit("local-ai-progress", p);
        })
        .await;
        LOCAL_AI_INSTALLING.store(false, Ordering::SeqCst);
        res
    }
}

#[tauri::command]
async fn local_ai_ensure_ready(model_id: String) -> Result<local_ai::LocalAiReady, String> {
    #[cfg(mobile)]
    {
        let _ = model_id;
        Err("Lokale KI benötigt die Merkora Desktop-App.".into())
    }
    #[cfg(desktop)]
    {
        local_ai::ensure_ready(&model_id).await
    }
}

#[tauri::command]
fn local_ai_stop() {
    #[cfg(desktop)]
    {
        local_ai::stop_server();
    }
}

#[cfg(all(test, desktop))]
mod tool_window_tests {
    use super::*;

    #[test]
    fn validates_tool_window_ids() {
        for valid in ["pomodoro", "todos", "sounds", "notes", "calc"] {
            assert!(is_valid_tool_id(valid), "expected {valid} to be valid");
        }
        for invalid in ["", "unknown", "main", "../settings", "pomodoro/extra"] {
            assert!(!is_valid_tool_id(invalid), "expected {invalid} to be invalid");
        }
    }

    #[test]
    fn builds_expected_tool_window_url() {
        match tool_window_url("pomodoro") {
            WebviewUrl::App(p) => assert_eq!(p.to_string_lossy(), "popup/pomodoro"),
            WebviewUrl::External(u) => assert!(u.as_str().ends_with("/popup/pomodoro")),
            _ => panic!("unexpected WebviewUrl variant"),
        }
    }
}

