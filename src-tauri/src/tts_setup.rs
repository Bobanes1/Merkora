//! Offline Neural Text-to-Speech (Piper): Merkora downloads the official Piper binary (rhasspy/piper)
//! and individual ONNX neural voice models (rhasspy/piper-voices v1.0.0) into its own data folder on demand.
//! No admin rights, 100 % offline after download, with a local WAV cache for instant flashcard playback.

use serde::Serialize;
use std::path::{Path, PathBuf};

/// Official Piper standalone release (matches rhasspy/piper-voices v1.0.0 models).
pub const PIPER_RELEASE_BASE: &str = "https://github.com/rhasspy/piper/releases/download/2023.11.14-2";
/// GitHub Releases API metadata endpoint for the pinned Piper release (used to read `asset.digest` SHA-256).
#[cfg(desktop)]
const PIPER_RELEASE_META_URL: &str = "https://api.github.com/repos/rhasspy/piper/releases/tags/2023.11.14-2";
/// Official Hugging Face voice repository pinned to v1.0.0 for permanent compatibility with Piper 2023.11.14-2.
pub const VOICES_BASE: &str = "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0";

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TtsVoiceInfo {
    pub id: &'static str,
    pub lang: &'static str,
    pub locale: &'static str,
    pub name: &'static str,
    pub label: &'static str,
    pub quality: &'static str,
    pub size_mb: u32,
    pub recommended: bool,
    #[serde(skip)]
    pub hf_dir: &'static str,
    #[serde(skip)]
    pub speaker_id: Option<u32>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TtsStatus {
    pub supported: bool,
    pub engine_installed: bool,
    pub installed_voices: Vec<String>,
    pub catalog: Vec<TtsVoiceInfo>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TtsProgress {
    pub voice_id: String,
    pub progress: f64,
    pub stage: String,
}

pub const CATALOG: &[TtsVoiceInfo] = &[
    TtsVoiceInfo {
        id: "de_DE-thorsten-medium",
        lang: "de",
        locale: "de-DE",
        name: "Thorsten",
        label: "Deutsch · Thorsten (klar & ausgewogen)",
        quality: "medium",
        size_mb: 63,
        recommended: true,
        hf_dir: "de/de_DE/thorsten/medium",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "de_DE-thorsten-high",
        lang: "de",
        locale: "de-DE",
        name: "Thorsten HD",
        label: "Deutsch · Thorsten HD (Studio-Qualität)",
        quality: "high",
        size_mb: 114,
        recommended: false,
        hf_dir: "de/de_DE/thorsten/high",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "de_DE-kerstin-low",
        lang: "de",
        locale: "de-DE",
        name: "Kerstin",
        label: "Deutsch · Kerstin (weiblich, sanft)",
        quality: "low",
        size_mb: 63,
        recommended: false,
        hf_dir: "de/de_DE/kerstin/low",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "en_US-amy-medium",
        lang: "en",
        locale: "en-US",
        name: "Amy",
        label: "Englisch (US) · Amy",
        quality: "medium",
        size_mb: 63,
        recommended: true,
        hf_dir: "en/en_US/amy/medium",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "en_US-lessac-high",
        lang: "en",
        locale: "en-US",
        name: "Lessac HD",
        label: "Englisch (US) · Lessac HD (Studio-Qualität)",
        quality: "high",
        size_mb: 114,
        recommended: false,
        hf_dir: "en/en_US/lessac/high",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "en_GB-alba-medium",
        lang: "en",
        locale: "en-GB",
        name: "Alba",
        label: "Englisch (UK) · Alba",
        quality: "medium",
        size_mb: 63,
        recommended: false,
        hf_dir: "en/en_GB/alba/medium",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "fr_FR-siwis-medium",
        lang: "fr",
        locale: "fr-FR",
        name: "Siwis",
        label: "Französisch · Siwis",
        quality: "medium",
        size_mb: 63,
        recommended: true,
        hf_dir: "fr/fr_FR/siwis/medium",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "es_ES-sharvard-medium",
        lang: "es",
        locale: "es-ES",
        name: "Sharvard",
        label: "Spanisch (Spanien) · Sharvard (klar & natürlich)",
        quality: "medium",
        size_mb: 77,
        recommended: true,
        hf_dir: "es/es_ES/sharvard/medium",
        speaker_id: Some(1),
    },
    TtsVoiceInfo {
        id: "es_MX-claude-high",
        lang: "es",
        locale: "es-MX",
        name: "Claude HD",
        label: "Spanisch (Mexiko) · Claude HD",
        quality: "high",
        size_mb: 114,
        recommended: false,
        hf_dir: "es/es_MX/claude/high",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "es_ES-davefx-medium",
        lang: "es",
        locale: "es-ES",
        name: "DaveFX",
        label: "Spanisch (Spanien) · DaveFX",
        quality: "medium",
        size_mb: 63,
        recommended: false,
        hf_dir: "es/es_ES/davefx/medium",
        speaker_id: None,
    },
    TtsVoiceInfo {
        id: "it_IT-paola-medium",
        lang: "it",
        locale: "it-IT",
        name: "Paola",
        label: "Italienisch · Paola",
        quality: "medium",
        size_mb: 63,
        recommended: false,
        hf_dir: "it/it_IT/paola/medium",
        speaker_id: None,
    },
];

pub fn tts_root() -> PathBuf {
    crate::storage::data_dir().join("tts")
}

pub fn engine_dir() -> PathBuf {
    tts_root().join("bin")
}

pub fn voices_dir() -> PathBuf {
    tts_root().join("voices")
}

pub fn cache_dir() -> PathBuf {
    tts_root().join("cache")
}

pub fn voice_info(id: &str) -> Option<&'static TtsVoiceInfo> {
    CATALOG.iter().find(|v| v.id == id)
}

pub fn voice_urls(v: &TtsVoiceInfo) -> (String, String) {
    let base = format!("{VOICES_BASE}/{}/{}", v.hf_dir, v.id);
    (format!("{base}.onnx"), format!("{base}.onnx.json"))
}

/// Official Piper standalone archive name and approximate byte size for this OS/CPU.
pub fn platform_asset(os: &str, arch: &str) -> Result<(&'static str, u64), String> {
    match (os, arch) {
        ("windows", "x86_64") => Ok(("piper_windows_amd64.zip", 22_477_236)),
        ("macos", "aarch64") => Ok(("piper_macos_aarch64.tar.gz", 19_146_957)),
        ("macos", "x86_64") => Ok(("piper_macos_x64.tar.gz", 19_146_927)),
        ("linux", "x86_64") => Ok(("piper_linux_x86_64.tar.gz", 26_460_462)),
        ("linux", "aarch64") => Ok(("piper_linux_aarch64.tar.gz", 26_004_717)),
        _ => Err("Für dieses System ist die lokale Neural-Sprachausgabe nicht verfügbar.".into()),
    }
}

/// Finds `piper(.exe)` in an unpacked archive directory.
pub fn find_piper(dir: &Path, depth: u32) -> Option<PathBuf> {
    let exe = if cfg!(windows) { "piper.exe" } else { "piper" };
    let here = dir.join(exe);
    if here.is_file() {
        return Some(here);
    }
    if depth >= 3 {
        return None;
    }
    let mut dirs: Vec<PathBuf> = std::fs::read_dir(dir)
        .ok()?
        .flatten()
        .map(|e| e.path())
        .filter(|p| p.is_dir())
        .collect();
    dirs.sort();
    dirs.iter().find_map(|p| find_piper(p, depth + 1))
}

pub fn bundled_piper() -> Option<PathBuf> {
    find_piper(&engine_dir(), 0)
}

/// Returns `(onnx, config_json)` if the voice is completely installed on disk.
pub fn voice_files(id: &str) -> Option<(PathBuf, PathBuf)> {
    voice_info(id)?;
    let dir = voices_dir();
    let onnx = dir.join(format!("{id}.onnx"));
    let cfg = dir.join(format!("{id}.onnx.json"));
    let ok_onnx = std::fs::metadata(&onnx).map(|m| m.len() > 1_000_000).unwrap_or(false);
    let ok_cfg = std::fs::metadata(&cfg).map(|m| m.len() > 100).unwrap_or(false);
    if ok_onnx && ok_cfg {
        Some((onnx, cfg))
    } else {
        None
    }
}

pub fn installed_voices() -> Vec<String> {
    CATALOG
        .iter()
        .filter(|v| voice_files(v.id).is_some())
        .map(|v| v.id.to_string())
        .collect()
}

pub fn status() -> TtsStatus {
    let supported = cfg!(desktop) && platform_asset(std::env::consts::OS, std::env::consts::ARCH).is_ok();
    TtsStatus {
        supported,
        engine_installed: supported && bundled_piper().is_some(),
        installed_voices: if supported { installed_voices() } else { Vec::new() },
        catalog: CATALOG.to_vec(),
    }
}

#[cfg(test)]
pub fn cache_key(voice_id: &str, text: &str) -> String {
    cache_key_scaled(voice_id, text, 1.0)
}

pub fn cache_key_scaled(voice_id: &str, text: &str, length_scale: f32) -> String {
    use std::fmt::Write;
    let mut h = sha1_smol::Sha1::new();
    h.update(voice_id.as_bytes());
    let pct = (length_scale.clamp(0.55, 1.8) * 100.0).round() as u32;
    if pct != 100 {
        h.update(format!("@{pct}").as_bytes());
    }
    h.update(b"\n");
    h.update(text.as_bytes());
    let mut out = String::with_capacity(40);
    for b in h.digest().bytes() {
        let _ = write!(&mut out, "{b:02x}");
    }
    out
}

#[cfg(desktop)]
static TTS_DOWNLOAD: once_cell::sync::Lazy<reqwest::Client> = once_cell::sync::Lazy::new(|| {
    reqwest::Client::builder()
        .user_agent(concat!("Merkora/", env!("CARGO_PKG_VERSION")))
        .connect_timeout(std::time::Duration::from_secs(20))
        .read_timeout(std::time::Duration::from_secs(60))
        .no_gzip()
        .build()
        .expect("tts http client")
});

/// Fetches optional `(digest, size)` metadata from the pinned GitHub release JSON for SHA-256 verification.
#[cfg(desktop)]
async fn fetch_piper_asset_meta(asset_name: &str) -> Option<(Option<String>, u64)> {
    #[derive(serde::Deserialize)]
    struct GhAssetMeta {
        name: String,
        #[serde(default)]
        size: u64,
        #[serde(default)]
        digest: Option<String>,
    }
    #[derive(serde::Deserialize)]
    struct GhReleaseMeta {
        #[serde(default)]
        assets: Vec<GhAssetMeta>,
    }
    let resp = TTS_DOWNLOAD
        .get(PIPER_RELEASE_META_URL)
        .header(reqwest::header::ACCEPT, "application/vnd.github+json")
        .timeout(std::time::Duration::from_secs(10))
        .send()
        .await
        .ok()?
        .error_for_status()
        .ok()?;
    let text = resp.text().await.ok()?;
    let rel: GhReleaseMeta = serde_json::from_str(&text).ok()?;
    rel.assets
        .into_iter()
        .find(|a| a.name == asset_name)
        .map(|a| (a.digest, a.size))
}

/// Downloads & unpacks the Piper engine into `tts/bin` (if not already present).
/// Verifies the GitHub release asset SHA-256 `digest` (and exact size) whenever provided by the API.
#[cfg(desktop)]
async fn ensure_engine(progress: impl Fn(f64)) -> Result<(), String> {
    if bundled_piper().is_some() {
        return Ok(());
    }
    let (asset_name, approx_size) = platform_asset(std::env::consts::OS, std::env::consts::ARCH)?;
    let url = format!("{PIPER_RELEASE_BASE}/{asset_name}");
    let meta = fetch_piper_asset_meta(asset_name).await;
    let (expected_digest, expected_size) = meta.unwrap_or((None, 0));
    let root = tts_root();
    std::fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    let archive = root.join(format!("download-{asset_name}"));
    let mut file = std::fs::File::create(&archive).map_err(|e| e.to_string())?;
    let mut last = 0u64;
    let res = crate::java_setup::download_resumable(&TTS_DOWNLOAD, &url, &mut file, 4, |got| {
        if approx_size > 0 && got.abs_diff(last) * 80 >= approx_size {
            last = got;
            progress((got.min(approx_size)) as f64 / approx_size as f64 * 0.9);
        }
    })
    .await;
    drop(file);
    if let Err(e) = res {
        let _ = std::fs::remove_file(&archive);
        return Err(format!("Sprach-Engine konnte nicht geladen werden: {e}"));
    }
    progress(0.92);
    let name = asset_name.to_string();
    let dest = engine_dir();
    tauri::async_runtime::spawn_blocking(move || -> Result<(), String> {
        if expected_size > 0 {
            let actual_size = std::fs::metadata(&archive).map_err(|e| e.to_string())?.len();
            if actual_size != expected_size {
                let _ = std::fs::remove_file(&archive);
                return Err(format!(
                    "Piper-Download unvollständig ({actual_size} von {expected_size} Bytes) – bitte erneut versuchen."
                ));
            }
        }
        if let Some(ref digest) = expected_digest {
            if !digest.trim().is_empty() {
                if let Err(e) = crate::java_setup::verify_sha256_digest(&archive, digest) {
                    let _ = std::fs::remove_file(&archive);
                    return Err(format!("Piper-Prüfsumme fehlgeschlagen: {e}"));
                }
            }
        }
        let fresh = root.join("bin-new");
        let _ = std::fs::remove_dir_all(&fresh);
        let r = crate::java_setup::unpack(&archive, &name, &fresh);
        let _ = std::fs::remove_file(&archive);
        r?;
        let Some(exe) = find_piper(&fresh, 0) else {
            let _ = std::fs::remove_dir_all(&fresh);
            return Err("Im Download wurde die Piper-Engine nicht gefunden.".into());
        };
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            if let Ok(meta) = std::fs::metadata(&exe) {
                let mut perms = meta.permissions();
                perms.set_mode(0o755);
                let _ = std::fs::set_permissions(&exe, perms);
            }
        }
        let _ = std::fs::remove_dir_all(&dest);
        std::fs::rename(&fresh, &dest).map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())??;
    progress(1.0);
    Ok(())
}

/// Downloads the Piper engine (if needed) and the requested neural voice model + config.
#[cfg(desktop)]
pub async fn install_voice(voice_id: &str, on_progress: impl Fn(TtsProgress)) -> Result<TtsStatus, String> {
    let voice = voice_info(voice_id).ok_or_else(|| format!("Unbekannte Stimme: {voice_id}"))?;
    let need_engine = bundled_piper().is_none();

    if need_engine {
        on_progress(TtsProgress {
            voice_id: voice_id.into(),
            progress: 0.0,
            stage: "engine".into(),
        });
        ensure_engine(|p| {
            on_progress(TtsProgress {
                voice_id: voice_id.into(),
                progress: p * 0.32,
                stage: if p >= 0.9 { "unpack".into() } else { "engine".into() },
            });
        })
        .await?;
    }

    let base_p = if need_engine { 0.34 } else { 0.0 };
    let span_p = 1.0 - base_p;

    let vdir = voices_dir();
    std::fs::create_dir_all(&vdir).map_err(|e| e.to_string())?;
    let (onnx_url, json_url) = voice_urls(voice);

    // 1. Download small .onnx.json config
    let tmp_cfg = vdir.join(format!("{voice_id}.onnx.json.part"));
    let final_cfg = vdir.join(format!("{voice_id}.onnx.json"));
    {
        let mut f = std::fs::File::create(&tmp_cfg).map_err(|e| e.to_string())?;
        let r = crate::java_setup::download_resumable(&TTS_DOWNLOAD, &json_url, &mut f, 3, |_| {}).await;
        drop(f);
        if let Err(e) = r {
            let _ = std::fs::remove_file(&tmp_cfg);
            return Err(format!("Stimm-Konfiguration konnte nicht geladen werden: {e}"));
        }
    }

    // 2. Download .onnx neural model with progress
    let tmp_onnx = vdir.join(format!("{voice_id}.onnx.part"));
    let final_onnx = vdir.join(format!("{voice_id}.onnx"));
    let approx = (voice.size_mb as u64) * 1_000_000;
    on_progress(TtsProgress {
        voice_id: voice_id.into(),
        progress: base_p + 0.02,
        stage: "voice".into(),
    });
    {
        let mut f = std::fs::File::create(&tmp_onnx).map_err(|e| e.to_string())?;
        let mut last = 0u64;
        let r = crate::java_setup::download_resumable(&TTS_DOWNLOAD, &onnx_url, &mut f, 4, |got| {
            if approx > 0 && got.abs_diff(last) * 80 >= approx {
                last = got;
                let frac = (got.min(approx)) as f64 / approx as f64;
                on_progress(TtsProgress {
                    voice_id: voice_id.into(),
                    progress: base_p + 0.02 + frac * (span_p - 0.04),
                    stage: "voice".into(),
                });
            }
        })
        .await;
        drop(f);
        if let Err(e) = r {
            let _ = std::fs::remove_file(&tmp_onnx);
            let _ = std::fs::remove_file(&tmp_cfg);
            return Err(format!("Stimm-Modell konnte nicht geladen werden: {e}"));
        }
    }

    std::fs::rename(&tmp_cfg, &final_cfg).map_err(|e| e.to_string())?;
    std::fs::rename(&tmp_onnx, &final_onnx).map_err(|e| e.to_string())?;

    on_progress(TtsProgress {
        voice_id: voice_id.into(),
        progress: 1.0,
        stage: "done".into(),
    });
    Ok(status())
}

#[cfg(desktop)]
pub fn remove_voice(voice_id: &str) -> Result<TtsStatus, String> {
    voice_info(voice_id).ok_or_else(|| format!("Unbekannte Stimme: {voice_id}"))?;
    shutdown();
    let vdir = voices_dir();
    let _ = std::fs::remove_file(vdir.join(format!("{voice_id}.onnx")));
    let _ = std::fs::remove_file(vdir.join(format!("{voice_id}.onnx.json")));
    Ok(status())
}

#[cfg(desktop)]
pub fn uninstall_all() -> Result<TtsStatus, String> {
    shutdown();
    let root = tts_root();
    if root.exists() {
        std::fs::remove_dir_all(&root).map_err(|e| format!("Konnte Sprachdaten nicht entfernen: {e}"))?;
    }
    Ok(status())
}

/// Keeps the WAV cache compact (at most ~160 recently spoken clips).
#[cfg(desktop)]
fn prune_cache(dir: &Path) {
    let Ok(entries) = std::fs::read_dir(dir) else {
        return;
    };
    let mut files: Vec<(PathBuf, std::time::SystemTime)> = entries
        .flatten()
        .filter_map(|e| {
            let p = e.path();
            if p.extension().and_then(|s| s.to_str()) != Some("wav") {
                return None;
            }
            let t = e.metadata().ok()?.modified().ok()?;
            Some((p, t))
        })
        .collect();
    if files.len() <= 160 {
        return;
    }
    files.sort_by_key(|(_, t)| *t);
    for (p, _) in files.iter().take(files.len() - 120) {
        let _ = std::fs::remove_file(p);
    }
}

#[cfg(desktop)]
static SYNTH_GEN: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

/// Serializes Piper synthesis so duplicate concurrent cold-spawns for the same text/voice cannot occur.
#[cfg(desktop)]
static SYNTH_LOCK: once_cell::sync::Lazy<std::sync::Mutex<()>> =
    once_cell::sync::Lazy::new(|| std::sync::Mutex::new(()));

/// Small in-memory WAV LRU cache (up to 48 clips) for zero-latency flashcard replay.
#[cfg(desktop)]
static WAV_MEM_CACHE: once_cell::sync::Lazy<std::sync::Mutex<std::collections::VecDeque<(String, Vec<u8>)>>> =
    once_cell::sync::Lazy::new(|| std::sync::Mutex::new(std::collections::VecDeque::new()));

#[cfg(desktop)]
struct WarmPiper {
    voice_id: String,
    scale_pct: u32,
    child: std::process::Child,
    stdin: std::process::ChildStdin,
    stdout_rx: std::sync::mpsc::Receiver<String>,
    last_used: std::time::Instant,
}

#[cfg(desktop)]
impl WarmPiper {
    fn kill(mut self) {
        drop(self.stdin);
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

#[cfg(desktop)]
static WARM_PIPER: once_cell::sync::Lazy<std::sync::Mutex<Option<WarmPiper>>> =
    once_cell::sync::Lazy::new(|| std::sync::Mutex::new(None));

#[cfg(desktop)]
fn mem_cache_get(key: &str) -> Option<Vec<u8>> {
    let guard = WAV_MEM_CACHE.lock().ok()?;
    guard.iter().find(|(k, _)| k == key).map(|(_, v)| v.clone())
}

#[cfg(desktop)]
fn mem_cache_put(key: String, bytes: Vec<u8>) {
    if let Ok(mut guard) = WAV_MEM_CACHE.lock() {
        if let Some(pos) = guard.iter().position(|(k, _)| k == &key) {
            guard.remove(pos);
        }
        if guard.len() >= 48 {
            guard.pop_front();
        }
        guard.push_back((key, bytes));
    }
}

/// Stops any warm Piper daemon cleanly (called on app exit or voice removal).
#[cfg(desktop)]
pub fn shutdown() {
    if let Ok(mut guard) = WARM_PIPER.lock() {
        if let Some(w) = guard.take() {
            w.kill();
        }
    }
}

/// Cancels any currently running Piper synthesis process (called when the user stops or skips speech).
#[cfg(desktop)]
pub fn cancel_pending() {
    SYNTH_GEN.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
}

#[cfg(desktop)]
fn spawn_warm_piper(
    piper: &Path,
    voice_id: &str,
    onnx: &Path,
    cfg: &Path,
    scale: f32,
    cdir: &Path,
) -> Option<WarmPiper> {
    use std::io::{BufRead, BufReader, Read};
    use std::process::{Command, Stdio};

    let bin_dir = piper.parent().unwrap_or_else(|| Path::new("."));
    let mut cmd = Command::new(piper);
    cmd.arg("--model")
        .arg(onnx)
        .arg("--config")
        .arg(cfg)
        .arg("--sentence_silence")
        .arg("0.22")
        .arg("--json-input")
        .arg("--output_dir")
        .arg(cdir);
    if let Some(sid) = voice_info(voice_id).and_then(|v| v.speaker_id) {
        cmd.arg("--speaker").arg(sid.to_string());
    }
    if (scale - 1.0).abs() >= 0.03 {
        cmd.arg("--length_scale").arg(format!("{scale:.2}"));
    }
    let espeak = bin_dir.join("espeak-ng-data");
    if espeak.is_dir() {
        cmd.arg("--espeak_data").arg(&espeak);
    }
    cmd.current_dir(bin_dir)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());

    #[cfg(target_os = "macos")]
    {
        cmd.env("DYLD_LIBRARY_PATH", bin_dir);
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        cmd.env("LD_LIBRARY_PATH", bin_dir);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }

    let mut child = cmd.spawn().ok()?;
    let stdin = child.stdin.take()?;
    let stdout = child.stdout.take()?;
    if let Some(mut se) = child.stderr.take() {
        std::thread::spawn(move || {
            let mut sink = [0u8; 1024];
            while let Ok(n) = se.read(&mut sink) {
                if n == 0 {
                    break;
                }
            }
        });
    }
    let (tx, rx) = std::sync::mpsc::channel::<String>();
    std::thread::spawn(move || {
        let reader = BufReader::new(stdout);
        for line in reader.lines().map_while(Result::ok) {
            if tx.send(line).is_err() {
                break;
            }
        }
    });
    let scale_pct = (scale.clamp(0.55, 1.8) * 100.0).round() as u32;
    Some(WarmPiper {
        voice_id: voice_id.to_string(),
        scale_pct,
        child,
        stdin,
        stdout_rx: rx,
        last_used: std::time::Instant::now(),
    })
}

/// Attempts synthesis using a warm reusable Piper process (`--json-input`).
/// Returns `None` if warm mode is unavailable or fails so caller falls back to one-shot spawn.
#[cfg(desktop)]
fn try_warm_synthesize(
    piper: &Path,
    voice_id: &str,
    onnx: &Path,
    cfg: &Path,
    scale: f32,
    cdir: &Path,
    tmp_wav: &Path,
    clean: &str,
    my_gen: u64,
) -> Option<Result<Vec<u8>, String>> {
    use std::io::Write;
    use std::sync::atomic::Ordering;

    let scale_pct = (scale.clamp(0.55, 1.8) * 100.0).round() as u32;
    let mut guard = WARM_PIPER.lock().ok()?;

    let need_spawn = match guard.as_mut() {
        Some(w) => {
            let alive = matches!(w.child.try_wait(), Ok(None));
            !alive
                || w.voice_id != voice_id
                || w.scale_pct != scale_pct
                || w.last_used.elapsed() > std::time::Duration::from_secs(180)
        }
        None => true,
    };
    if need_spawn {
        if let Some(old) = guard.take() {
            old.kill();
        }
        *guard = spawn_warm_piper(piper, voice_id, onnx, cfg, scale, cdir);
    }

    let worker = guard.as_mut()?;
    let line = serde_json::json!({
        "text": clean,
        "output_file": tmp_wav.to_string_lossy(),
    })
    .to_string();

    if worker.stdin.write_all(line.as_bytes()).is_err()
        || worker.stdin.write_all(b"\n").is_err()
        || worker.stdin.flush().is_err()
    {
        if let Some(bad) = guard.take() {
            bad.kill();
        }
        let _ = std::fs::remove_file(tmp_wav);
        return None;
    }

    let deadline = std::time::Instant::now() + std::time::Duration::from_secs(15);
    loop {
        if SYNTH_GEN.load(Ordering::SeqCst) != my_gen {
            if let Some(w) = guard.take() {
                w.kill();
            }
            let _ = std::fs::remove_file(tmp_wav);
            return Some(Err("Vorlesen abgebrochen.".into()));
        }
        match worker.stdout_rx.recv_timeout(std::time::Duration::from_millis(20)) {
            Ok(_out_line) => {
                worker.last_used = std::time::Instant::now();
                if let Ok(bytes) = std::fs::read(tmp_wav) {
                    if bytes.len() > 44 && &bytes[..4] == b"RIFF" {
                        return Some(Ok(bytes));
                    }
                }
                // Warm worker returned unexpected output — drop and fall back to one-shot.
                if let Some(bad) = guard.take() {
                    bad.kill();
                }
                let _ = std::fs::remove_file(tmp_wav);
                return None;
            }
            Err(std::sync::mpsc::RecvTimeoutError::Timeout) => {
                if std::time::Instant::now() >= deadline {
                    if let Some(bad) = guard.take() {
                        bad.kill();
                    }
                    let _ = std::fs::remove_file(tmp_wav);
                    return None;
                }
            }
            Err(std::sync::mpsc::RecvTimeoutError::Disconnected) => {
                if let Some(bad) = guard.take() {
                    bad.kill();
                }
                let _ = std::fs::remove_file(tmp_wav);
                return None;
            }
        }
    }
}

#[cfg(desktop)]
fn synthesize_oneshot(
    piper: &Path,
    voice_id: &str,
    onnx: &Path,
    cfg: &Path,
    scale: f32,
    tmp_wav: &Path,
    clean: &str,
    my_gen: u64,
) -> Result<Vec<u8>, String> {
    use std::io::{Read, Write};
    use std::process::{Command, Stdio};
    use std::sync::atomic::Ordering;

    let bin_dir = piper.parent().unwrap_or_else(|| Path::new("."));
    let mut cmd = Command::new(piper);
    cmd.arg("--model")
        .arg(onnx)
        .arg("--config")
        .arg(cfg)
        .arg("--sentence_silence")
        .arg("0.22");
    if let Some(sid) = voice_info(voice_id).and_then(|v| v.speaker_id) {
        cmd.arg("--speaker").arg(sid.to_string());
    }
    if (scale - 1.0).abs() >= 0.03 {
        cmd.arg("--length_scale").arg(format!("{scale:.2}"));
    }
    cmd.arg("--output_file")
        .arg(tmp_wav)
        .current_dir(bin_dir)
        .stdin(Stdio::piped())
        .stdout(Stdio::null())
        .stderr(Stdio::piped());

    let espeak = bin_dir.join("espeak-ng-data");
    if espeak.is_dir() {
        cmd.arg("--espeak_data").arg(&espeak);
    }

    #[cfg(target_os = "macos")]
    {
        cmd.env("DYLD_LIBRARY_PATH", bin_dir);
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        cmd.env("LD_LIBRARY_PATH", bin_dir);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }

    let mut child = cmd.spawn().map_err(|e| format!("Piper konnte nicht gestartet werden: {e}"))?;

    // Drain stderr continuously on a background thread so the OS pipe buffer can never fill up and deadlock Piper.
    let mut stderr_handle = child.stderr.take().map(|mut se| {
        std::thread::spawn(move || {
            let mut buf = String::new();
            let _ = se.read_to_string(&mut buf);
            buf
        })
    });

    if let Some(mut stdin) = child.stdin.take() {
        let _ = stdin.write_all(clean.as_bytes());
        let _ = stdin.write_all(b"\n");
        let _ = stdin.flush();
    }

    // Wait up to 20 seconds, aborting immediately if the user stopped or skipped speech.
    let deadline = std::time::Instant::now() + std::time::Duration::from_secs(20);
    let status = loop {
        if SYNTH_GEN.load(Ordering::SeqCst) != my_gen {
            let _ = child.kill();
            let _ = child.wait();
            if let Some(h) = stderr_handle.take() {
                let _ = h.join();
            }
            let _ = std::fs::remove_file(tmp_wav);
            return Err("Vorlesen abgebrochen.".into());
        }
        match child.try_wait() {
            Ok(Some(st)) => break st,
            Ok(None) => {
                if std::time::Instant::now() >= deadline {
                    let _ = child.kill();
                    let _ = child.wait();
                    if let Some(h) = stderr_handle.take() {
                        let _ = h.join();
                    }
                    let _ = std::fs::remove_file(tmp_wav);
                    return Err("Sprachausgabe hat zu lange gedauert.".into());
                }
                std::thread::sleep(std::time::Duration::from_millis(20));
            }
            Err(e) => {
                let _ = child.kill();
                let _ = child.wait();
                if let Some(h) = stderr_handle.take() {
                    let _ = h.join();
                }
                let _ = std::fs::remove_file(tmp_wav);
                return Err(e.to_string());
            }
        }
    };

    let err_out = stderr_handle.take().and_then(|h| h.join().ok()).unwrap_or_default();

    if !status.success() {
        let _ = std::fs::remove_file(tmp_wav);
        return Err(format!("Piper-Fehler: {}", err_out.trim()));
    }

    let bytes = std::fs::read(tmp_wav).map_err(|e| format!("WAV-Datei konnte nicht gelesen werden: {e}"))?;
    if bytes.len() <= 44 {
        let _ = std::fs::remove_file(tmp_wav);
        return Err("Keine Audiodaten erzeugt.".into());
    }
    Ok(bytes)
}

/// Synthesizes `text` using the installed Piper voice and returns raw WAV bytes (cached in RAM & on disk).
/// Uses a warm reusable Piper worker + serialization mutex so concurrent requests for the same text/voice
/// never trigger duplicate cold spawns.
#[cfg(desktop)]
pub fn synthesize(voice_id: &str, raw_text: &str, length_scale: Option<f32>) -> Result<Vec<u8>, String> {
    use std::sync::atomic::Ordering;

    let my_gen = SYNTH_GEN.load(Ordering::SeqCst);
    let clean: String = raw_text.trim().replace('\r', " ").replace('\n', " ").chars().take(4000).collect();
    if clean.is_empty() {
        return Err("Kein Text zum Vorlesen.".into());
    }
    let piper = bundled_piper().ok_or("Neural-TTS-Engine ist nicht installiert.")?;
    let (onnx, cfg) = voice_files(voice_id).ok_or_else(|| format!("Stimme {voice_id} ist nicht installiert."))?;

    let scale = length_scale.unwrap_or(1.0).clamp(0.55, 1.8);
    let cdir = cache_dir();
    std::fs::create_dir_all(&cdir).map_err(|e| e.to_string())?;
    let key = cache_key_scaled(voice_id, &clean, scale);
    let cached = cdir.join(format!("{key}.wav"));

    // Fast path: in-memory or on-disk cache hit without locking.
    if let Some(bytes) = mem_cache_get(&key) {
        return Ok(bytes);
    }
    if let Ok(bytes) = std::fs::read(&cached) {
        if bytes.len() > 44 && &bytes[..4] == b"RIFF" {
            mem_cache_put(key, bytes.clone());
            return Ok(bytes);
        }
    }

    // Serialize synthesis to prevent duplicate concurrent cold-spawns for the same voice/text.
    let _synth_guard = SYNTH_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    if SYNTH_GEN.load(Ordering::SeqCst) != my_gen {
        return Err("Vorlesen abgebrochen.".into());
    }
    // Re-check cache after acquiring lock (another thread may have just synthesized the same clip).
    if let Some(bytes) = mem_cache_get(&key) {
        return Ok(bytes);
    }
    if let Ok(bytes) = std::fs::read(&cached) {
        if bytes.len() > 44 && &bytes[..4] == b"RIFF" {
            mem_cache_put(key, bytes.clone());
            return Ok(bytes);
        }
    }

    let tmp_wav = cdir.join(format!("{key}.{}.tmp.wav", uuid::Uuid::new_v4().simple()));
    let bytes = match try_warm_synthesize(&piper, voice_id, &onnx, &cfg, scale, &cdir, &tmp_wav, &clean, my_gen) {
        Some(res) => res?,
        None => synthesize_oneshot(&piper, voice_id, &onnx, &cfg, scale, &tmp_wav, &clean, my_gen)?,
    };

    let _ = std::fs::rename(&tmp_wav, &cached);
    let _ = std::fs::remove_file(&tmp_wav);
    mem_cache_put(key, bytes.clone());
    prune_cache(&cdir);
    Ok(bytes)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn platform_assets_cover_desktop_and_reject_mobile() {
        assert_eq!(platform_asset("windows", "x86_64").unwrap().0, "piper_windows_amd64.zip");
        assert_eq!(platform_asset("macos", "aarch64").unwrap().0, "piper_macos_aarch64.tar.gz");
        assert_eq!(platform_asset("macos", "x86_64").unwrap().0, "piper_macos_x64.tar.gz");
        assert_eq!(platform_asset("linux", "x86_64").unwrap().0, "piper_linux_x86_64.tar.gz");
        assert_eq!(platform_asset("linux", "aarch64").unwrap().0, "piper_linux_aarch64.tar.gz");
        assert!(platform_asset("android", "aarch64").is_err());
    }

    #[test]
    fn catalog_voices_are_unique_and_pinned_to_v1() {
        let mut ids = std::collections::HashSet::new();
        for v in CATALOG {
            assert!(ids.insert(v.id), "duplicate voice {}", v.id);
            let (onnx, cfg) = voice_urls(v);
            assert!(onnx.starts_with("https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/"));
            assert!(onnx.ends_with(".onnx"));
            assert!(cfg.ends_with(".onnx.json"));
            assert!(["de", "en", "fr", "es", "it"].contains(&v.lang));
        }
        assert!(CATALOG.len() >= 8);
    }

    #[test]
    fn finds_piper_binary_in_nested_folder() {
        let dir = std::env::temp_dir().join(format!("merkora-piper-test-{}", std::process::id()));
        let sub = dir.join("piper");
        std::fs::create_dir_all(&sub).unwrap();
        let exe = sub.join(if cfg!(windows) { "piper.exe" } else { "piper" });
        std::fs::write(&exe, b"").unwrap();
        assert_eq!(find_piper(&dir, 0), Some(exe));
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn cache_key_is_stable_and_distinct() {
        let a = cache_key("de_DE-thorsten-medium", "Hallo Welt");
        let b = cache_key("de_DE-thorsten-medium", "Hallo Welt");
        let c = cache_key("en_US-amy-medium", "Hallo Welt");
        let slow = cache_key_scaled("de_DE-thorsten-medium", "Hallo Welt", 1.38);
        assert_eq!(a, b);
        assert_ne!(a, c);
        assert_ne!(a, slow);
        assert_eq!(a.len(), 40);
    }
}
