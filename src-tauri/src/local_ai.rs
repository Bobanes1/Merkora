//! Merkora Local AI (desktop): downloads the official llama.cpp server binary + curated GGUF models
//! on demand into Merkora's data folder, manages a lazy localhost OpenAI-compatible daemon with random
//! session token and auto-sleep, and cleans up cleanly on app exit.

use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct LocalAiModelInfo {
    pub id: String,
    pub label: String,
    pub tier: String,
    pub size_mb: u32,
    pub min_ram_gb: u32,
    pub recommended: bool,
    pub desc: String,
    pub installed: bool,
    pub partial_mb: u32,
    pub custom: bool,
    pub path: Option<String>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct LocalAiHardware {
    pub ram_gb: u32,
    pub cpu_cores: u32,
    pub gpu_backend: String,
    pub gpu_name: Option<String>,
    pub vram_mb: Option<u32>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct LocalAiStatus {
    pub supported: bool,
    pub engine_installed: bool,
    pub running: bool,
    pub active_model_id: Option<String>,
    pub active_backend: Option<String>,
    pub hardware: LocalAiHardware,
    pub catalog: Vec<LocalAiModelInfo>,
    pub disk_used_mb: u32,
    pub downloading_model_id: Option<String>,
    pub download_progress: Option<LocalAiProgress>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct LocalAiProgress {
    pub model_id: String,
    pub stage: String,
    pub progress: f64,
    pub mb_done: u32,
    pub mb_total: u32,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct LocalAiReady {
    pub base_url: String,
    pub token: String,
    pub model_id: String,
    pub backend: String,
    pub ctx_size: u32,
}

struct CuratedModel {
    id: &'static str,
    label: &'static str,
    tier: &'static str,
    size_mb: u32,
    min_ram_gb: u32,
    recommended: bool,
    desc: &'static str,
    url: &'static str,
}

const CURATED_MODELS: &[CuratedModel] = &[
    CuratedModel {
        id: "qwen3.5-2b-q4",
        label: "Qwen 3.5 · 2B Ultra-Leicht",
        tier: "Ultra-Leicht",
        size_mb: 1222,
        min_ram_gb: 6,
        recommended: false,
        desc: "Für ältere oder dünne Laptops (6–8 GB RAM, CPU) – blitzschnell für Karteikarten, Kurz-Quiz & Pip-Chat.",
        url: "https://huggingface.co/unsloth/Qwen3.5-2B-GGUF/resolve/main/Qwen3.5-2B-Q4_K_M.gguf",
    },
    CuratedModel {
        id: "qwen3.5-4b-q4",
        label: "Qwen 3.5 · 4B Kompakt",
        tier: "Empfohlen",
        size_mb: 2614,
        min_ram_gb: 8,
        recommended: true,
        desc: "Bester Allrounder für fast jeden Laptop – starke Balance aus Tempo, Deutsch, Mathe, Code & JSON.",
        url: "https://huggingface.co/unsloth/Qwen3.5-4B-GGUF/resolve/main/Qwen3.5-4B-Q4_K_M.gguf",
    },
    CuratedModel {
        id: "ministral-3-8b-q4",
        label: "Ministral 3 · 8B Schnell",
        tier: "Mittelklasse",
        size_mb: 4958,
        min_ram_gb: 12,
        recommended: false,
        desc: "Mistral AI: sehr flüssiges Deutsch, präzises JSON ohne Thinking-Verzögerung (ideal ab 12–16 GB RAM / 8 GB VRAM).",
        url: "https://huggingface.co/unsloth/Ministral-3-8B-Instruct-2512-GGUF/resolve/main/Ministral-3-8B-Instruct-2512-Q4_K_M.gguf",
    },
    CuratedModel {
        id: "gemma-4-12b-q4",
        label: "Gemma 4 · 12B Wissen",
        tier: "Stark",
        size_mb: 6792,
        min_ram_gb: 16,
        recommended: false,
        desc: "Google DeepMind (Apache 2.0): erstklassige Erklärungen & tiefes Fachwissen für Lernpfade, Bio, Medizin & Jura.",
        url: "https://huggingface.co/unsloth/gemma-4-12b-it-GGUF/resolve/main/gemma-4-12b-it-Q4_K_M.gguf",
    },
    CuratedModel {
        id: "gemma-4-26b-a4b-q4",
        label: "Gemma 4 · 26B MoE Turbo",
        tier: "MoE Turbo",
        size_mb: 16162,
        min_ram_gb: 24,
        recommended: false,
        desc: "Mixture-of-Experts (nur 4B aktiv): Tempo eines kleinen Modells bei Oberklasse-Wissen (top für 24+ GB RAM / Apple Silicon).",
        url: "https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/resolve/main/gemma-4-26B-A4B-it-UD-Q4_K_M.gguf",
    },
    CuratedModel {
        id: "qwen3.8-27b-q4",
        label: "Qwen 3.8 · 27B Profi",
        tier: "Profi",
        size_mb: 15797,
        min_ram_gb: 24,
        recommended: false,
        desc: "Neuestes Qwen-3.8-Open-Weight-Modell: höchste Offline-Qualität für komplexen Code, MINT, Jura & Uni-Analysen.",
        url: "https://huggingface.co/unsloth/Qwen3.8-27B-GGUF/resolve/main/Qwen3.8-27B-UD-Q4_K_M.gguf",
    },
];

/// Already-downloaded older models remain usable and removable, without appearing for fresh installs.
const LEGACY_MODELS: &[(&str, &str, u32, u32)] = &[
    ("qwen2.5-3b-q4", "Qwen 2.5 · 3B (Älter)", 2010, 8),
    ("qwen2.5-7b-q4", "Qwen 2.5 · 7B (Älter)", 4680, 16),
    ("qwen2.5-14b-q4", "Qwen 2.5 · 14B (Älter)", 8990, 24),
    ("qwen3.5-9b-q4", "Qwen 3.5 · 9B (Bestand)", 5417, 16),
    ("qwen3.5-27b-q4", "Qwen 3.5 · 27B (Bestand)", 15965, 24),
];

const ENGINE_GEN: &str = "qwen38-gemma4-v3";

#[derive(Serialize, Deserialize, Clone)]
struct CustomModelEntry {
    id: String,
    label: String,
    path: String,
    size_mb: u32,
}

fn root_dir() -> PathBuf {
    crate::storage::data_dir().join("local_ai")
}

fn engine_dir() -> PathBuf {
    root_dir().join("bin")
}

fn models_dir() -> PathBuf {
    root_dir().join("models")
}

fn custom_registry_path() -> PathBuf {
    root_dir().join("custom_models.json")
}

fn load_custom_models() -> Vec<CustomModelEntry> {
    let Ok(text) = std::fs::read_to_string(custom_registry_path()) else {
        return Vec::new();
    };
    serde_json::from_str(&text).unwrap_or_default()
}

fn save_custom_models(entries: &[CustomModelEntry]) -> Result<(), String> {
    std::fs::create_dir_all(root_dir()).map_err(|e| e.to_string())?;
    let json = serde_json::to_string_pretty(entries).map_err(|e| e.to_string())?;
    std::fs::write(custom_registry_path(), json).map_err(|e| e.to_string())
}

fn find_server_bin(dir: &Path, depth: u32) -> Option<PathBuf> {
    let exe = if cfg!(windows) { "llama-server.exe" } else { "llama-server" };
    let direct = dir.join(exe);
    if direct.is_file() {
        return Some(direct);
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
    dirs.iter().find_map(|p| find_server_bin(p, depth + 1))
}

pub fn server_bin() -> Option<PathBuf> {
    find_server_bin(&engine_dir(), 0)
}

#[cfg(desktop)]
fn find_file_in_dir(dir: &Path, target_lower: &str, depth: u32) -> bool {
    let Ok(entries) = std::fs::read_dir(dir) else {
        return false;
    };
    for entry in entries.flatten() {
        let p = entry.path();
        if p.is_file() {
            if let Some(name) = p.file_name().and_then(|n| n.to_str()) {
                if name.to_ascii_lowercase() == target_lower {
                    return true;
                }
            }
        } else if p.is_dir() && depth < 3 && find_file_in_dir(&p, target_lower, depth + 1) {
            return true;
        }
    }
    false
}

#[cfg(desktop)]
fn engine_ready() -> bool {
    if server_bin().is_none() {
        return false;
    }
    let gen_ok = std::fs::read_to_string(engine_dir().join(".engine-gen"))
        .map(|s| s.trim() == ENGINE_GEN)
        .unwrap_or(false);
    if !gen_ok {
        return false;
    }
    #[cfg(windows)]
    if detect_gpu_backend() == "vulkan" && !find_file_in_dir(&engine_dir(), "ggml-vulkan.dll", 0) {
        return false;
    }
    true
}

/// Strips Windows `\\?\` verbatim prefixes so subprocesses & tools handle imported paths cleanly.
pub fn normalize_model_path(path: &Path) -> PathBuf {
    let s = path.to_string_lossy();
    if let Some(rest) = s.strip_prefix(r"\\?\UNC\") {
        return PathBuf::from(format!(r"\\{rest}"));
    }
    if let Some(rest) = s.strip_prefix(r"\\?\") {
        return PathBuf::from(rest);
    }
    path.to_path_buf()
}

fn verify_gguf_header(path: &Path) -> Result<(), String> {
    use std::io::Read;
    let mut f = std::fs::File::open(path).map_err(|e| format!("Datei konnte nicht geöffnet werden: {e}"))?;
    let mut magic = [0u8; 4];
    if f.read_exact(&mut magic).is_err() || &magic != b"GGUF" {
        return Err(
            "Diese Datei ist keine gültige GGUF-Modelldatei (ggf. wurde statt der .gguf-Datei eine Webseite heruntergeladen)."
                .into(),
        );
    }
    Ok(())
}

fn verify_gguf_file(path: &Path, min_bytes: u64) -> Result<(), String> {
    let size = std::fs::metadata(path)
        .map_err(|e| format!("Modelldatei konnte nicht geprüft werden: {e}"))?
        .len();
    if size < min_bytes {
        return Err(format!(
            "Modelldatei ist unvollständig ({} MB statt mindestens {} MB) – bitte erneut laden.",
            size / (1024 * 1024),
            min_bytes / (1024 * 1024)
        ));
    }
    verify_gguf_header(path)
}

/// Converts a HuggingFace `/blob/` link to `/resolve/` and checks that URL targets a valid HTTPS `.gguf` download.
pub fn normalize_hf_gguf_url(raw: &str) -> Result<String, String> {
    let mut clean = raw.trim().to_string();
    if !clean.starts_with("https://") {
        return Err("Bitte eine gültige https://-Adresse zur .gguf-Datei eingeben.".into());
    }
    if clean.contains("://huggingface.co/") && clean.contains("/blob/") {
        clean = clean.replacen("/blob/", "/resolve/", 1);
    }
    let path_part = clean.split(['?', '#']).next().unwrap_or(&clean).to_ascii_lowercase();
    if !path_part.ends_with(".gguf") {
        return Err("Der Link muss direkt auf eine .gguf-Datei enden (z. B. https://huggingface.co/.../model.gguf).".into());
    }
    Ok(clean)
}

fn detect_ram_gb() -> u32 {
    #[cfg(windows)]
    {
        #[repr(C)]
        struct MemoryStatusEx {
            dw_length: u32,
            dw_memory_load: u32,
            ull_total_phys: u64,
            ull_avail_phys: u64,
            ull_total_page_file: u64,
            ull_avail_page_file: u64,
            ull_total_virtual: u64,
            ull_avail_virtual: u64,
            ull_avail_extended_virtual: u64,
        }
        extern "system" {
            fn GlobalMemoryStatusEx(lp_buffer: *mut MemoryStatusEx) -> i32;
        }
        let mut st = MemoryStatusEx {
            dw_length: std::mem::size_of::<MemoryStatusEx>() as u32,
            dw_memory_load: 0,
            ull_total_phys: 0,
            ull_avail_phys: 0,
            ull_total_page_file: 0,
            ull_avail_page_file: 0,
            ull_total_virtual: 0,
            ull_avail_virtual: 0,
            ull_avail_extended_virtual: 0,
        };
        let ok = unsafe { GlobalMemoryStatusEx(&mut st) };
        if ok != 0 && st.ull_total_phys > 0 {
            return ((st.ull_total_phys as f64) / (1024.0 * 1024.0 * 1024.0)).round() as u32;
        }
    }
    #[cfg(target_os = "linux")]
    {
        if let Ok(info) = std::fs::read_to_string("/proc/meminfo") {
            for line in info.lines() {
                if let Some(rest) = line.strip_prefix("MemTotal:") {
                    let kb: u64 = rest
                        .split_whitespace()
                        .next()
                        .and_then(|v| v.parse().ok())
                        .unwrap_or(0);
                    if kb > 0 {
                        return ((kb as f64) / (1024.0 * 1024.0)).round() as u32;
                    }
                }
            }
        }
    }
    #[cfg(target_os = "macos")]
    {
        if let Ok(out) = std::process::Command::new("sysctl").args(["-n", "hw.memsize"]).output() {
            if let Ok(s) = std::str::from_utf8(&out.stdout) {
                if let Ok(bytes) = s.trim().parse::<u64>() {
                    return ((bytes as f64) / (1024.0 * 1024.0 * 1024.0)).round() as u32;
                }
            }
        }
    }
    16
}

fn detect_gpu_backend() -> String {
    #[cfg(target_os = "macos")]
    {
        if std::env::consts::ARCH == "aarch64" {
            return "metal".into();
        }
    }
    #[cfg(windows)]
    {
        let sys_root = std::env::var("SystemRoot").unwrap_or_else(|_| "C:\\Windows".into());
        if Path::new(&sys_root).join("System32").join("vulkan-1.dll").is_file() {
            return "vulkan".into();
        }
    }
    #[cfg(target_os = "linux")]
    {
        if Path::new("/usr/lib/x86_64-linux-gnu/libvulkan.so.1").is_file()
            || Path::new("/usr/lib/libvulkan.so.1").is_file()
        {
            return "vulkan".into();
        }
    }
    "cpu".into()
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct GpuDevice {
    pub id: String,
    pub name: String,
    pub vram_mb: u32,
    pub discrete: bool,
}

fn is_integrated_or_cpu_name(lower: &str) -> bool {
    lower.contains("llvmpipe")
        || lower.contains("microsoft basic")
        || lower.contains("swiftshader")
        || lower.contains("software")
        || lower.contains("iris")
        || lower.contains("uhd graphics")
        || lower.contains("hd graphics")
        || (lower.contains("intel") && !lower.contains("arc"))
        || lower.contains("radeon(tm) graphics")
        || lower.contains("vega")
}

fn is_discrete_gpu_name(lower: &str) -> bool {
    if is_integrated_or_cpu_name(lower) {
        return false;
    }
    lower.contains("nvidia")
        || lower.contains("geforce")
        || lower.contains("rtx")
        || lower.contains("gtx")
        || lower.contains("quadro")
        || lower.contains("tesla")
        || lower.contains("radeon rx")
        || lower.contains("radeon pro")
        || lower.contains("arc a")
        || lower.contains("arc b")
        || lower.contains("apple m")
}

fn extract_vram_mb(text: &str) -> u32 {
    let lower = text.to_ascii_lowercase();
    let bytes = lower.as_bytes();
    for (idx, _) in lower.match_indices("mib") {
        if let Some(num) = parse_leading_num_before(bytes, idx) {
            return num;
        }
    }
    for (idx, _) in lower.match_indices("mb") {
        if let Some(num) = parse_leading_num_before(bytes, idx) {
            return num;
        }
    }
    for (idx, _) in lower.match_indices("gib") {
        if let Some(num) = parse_leading_num_before(bytes, idx) {
            return num.saturating_mul(1024);
        }
    }
    0
}

fn parse_leading_num_before(bytes: &[u8], end: usize) -> Option<u32> {
    let mut i = end;
    while i > 0 && bytes[i - 1].is_ascii_whitespace() {
        i -= 1;
    }
    let num_end = i;
    while i > 0 && bytes[i - 1].is_ascii_digit() {
        i -= 1;
    }
    if i == num_end {
        return None;
    }
    std::str::from_utf8(&bytes[i..num_end]).ok()?.parse().ok()
}

/// Parses `llama-server --list-devices` output lines into structured compute devices.
pub fn parse_llama_devices(output: &str) -> Vec<GpuDevice> {
    let mut out = Vec::new();
    for raw_line in output.lines() {
        let line = raw_line.trim();
        let Some((id_part, rest)) = line.split_once(':') else {
            continue;
        };
        let id = id_part.trim();
        let id_low = id.to_ascii_lowercase();
        if !(id_low.starts_with("vulkan") || id_low.starts_with("cuda") || id_low.starts_with("metal") || id_low.starts_with("rocm")) {
            continue;
        }
        let name = rest.split('(').next().unwrap_or(rest).trim().to_string();
        if name.is_empty() {
            continue;
        }
        let vram_mb = extract_vram_mb(rest);
        let lower_name = name.to_ascii_lowercase();
        let discrete = if is_discrete_gpu_name(&lower_name) {
            true
        } else if is_integrated_or_cpu_name(&lower_name) {
            false
        } else {
            vram_mb >= 2048
        };
        out.push(GpuDevice {
            id: id.to_string(),
            name,
            vram_mb,
            discrete,
        });
    }
    out
}

/// Picks discrete GPU first (over integrated Intel/AMD), then highest VRAM.
pub fn pick_best_gpu_device(devices: &[GpuDevice]) -> Option<GpuDevice> {
    devices
        .iter()
        .max_by_key(|d| (d.discrete as u8, d.vram_mb))
        .cloned()
}

#[cfg(desktop)]
static GPU_DEVICE_CACHE: once_cell::sync::Lazy<std::sync::Mutex<Option<Option<GpuDevice>>>> =
    once_cell::sync::Lazy::new(|| std::sync::Mutex::new(None));

#[cfg(desktop)]
fn invalidate_gpu_cache() {
    if let Ok(mut g) = GPU_DEVICE_CACHE.lock() {
        *g = None;
    }
}

#[cfg(desktop)]
fn detect_best_gpu_device() -> Option<GpuDevice> {
    if let Ok(g) = GPU_DEVICE_CACHE.lock() {
        if let Some(cached) = &*g {
            return cached.clone();
        }
    }
    let bin = server_bin()?;
    let mut cmd = std::process::Command::new(&bin);
    cmd.arg("--list-devices")
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    let out = cmd.output().ok()?;
    let combined = format!(
        "{}\n{}",
        String::from_utf8_lossy(&out.stdout),
        String::from_utf8_lossy(&out.stderr)
    );
    let best = pick_best_gpu_device(&parse_llama_devices(&combined));
    if let Ok(mut g) = GPU_DEVICE_CACHE.lock() {
        *g = Some(best.clone());
    }
    best
}

pub fn detect_hardware() -> LocalAiHardware {
    let cpu_cores = std::thread::available_parallelism()
        .map(|n| n.get() as u32)
        .unwrap_or(4);
    let gpu_backend = detect_gpu_backend();
    #[cfg(desktop)]
    let (gpu_name, vram_mb) = match detect_best_gpu_device() {
        Some(d) => (Some(d.name), (d.vram_mb > 0).then_some(d.vram_mb)),
        None => (None, None),
    };
    #[cfg(mobile)]
    let (gpu_name, vram_mb) = (None, None);
    LocalAiHardware {
        ram_gb: detect_ram_gb(),
        cpu_cores,
        gpu_backend,
        gpu_name,
        vram_mb,
    }
}

fn model_file_path(id: &str) -> Option<PathBuf> {
    if CURATED_MODELS.iter().any(|m| m.id == id) || LEGACY_MODELS.iter().any(|&(lid, ..)| lid == id) {
        let p = models_dir().join(format!("{id}.gguf"));
        if p.is_file() {
            return Some(p);
        }
        return None;
    }
    load_custom_models()
        .into_iter()
        .find(|c| c.id == id)
        .map(|c| normalize_model_path(Path::new(&c.path)))
        .filter(|p| p.is_file())
}

fn dir_size_mb(dir: &Path) -> u64 {
    let Ok(rd) = std::fs::read_dir(dir) else {
        return 0;
    };
    let mut bytes = 0u64;
    for entry in rd.flatten() {
        let p = entry.path();
        if p.is_dir() {
            bytes = bytes.saturating_add(dir_size_mb(&p) * 1024 * 1024);
        } else if let Ok(m) = entry.metadata() {
            bytes = bytes.saturating_add(m.len());
        }
    }
    bytes / (1024 * 1024)
}

#[cfg(desktop)]
struct DaemonState {
    child: Option<std::process::Child>,
    port: u16,
    token: String,
    model_id: String,
    backend: String,
    ctx_size: u32,
    last_used: std::time::Instant,
}

#[cfg(desktop)]
static DAEMON: once_cell::sync::Lazy<std::sync::Mutex<Option<DaemonState>>> =
    once_cell::sync::Lazy::new(|| std::sync::Mutex::new(None));

#[cfg(desktop)]
static ACTIVE_INFERENCE: AtomicUsize = AtomicUsize::new(0);

#[cfg(desktop)]
pub fn touch_activity() {
    if let Ok(mut guard) = DAEMON.lock() {
        if let Some(st) = guard.as_mut() {
            st.last_used = std::time::Instant::now();
        }
    }
}

/// RAII guard held during any HTTP request targeting the local `llama-server`,
/// guaranteeing the 600s idle watcher never terminates a running generation.
#[cfg(desktop)]
pub struct InferenceGuard;

#[cfg(desktop)]
impl Drop for InferenceGuard {
    fn drop(&mut self) {
        ACTIVE_INFERENCE.fetch_sub(1, Ordering::SeqCst);
        touch_activity();
    }
}

#[cfg(desktop)]
pub fn begin_request_for_url(url: &reqwest::Url) -> Option<InferenceGuard> {
    let host = url.host_str().unwrap_or("").to_ascii_lowercase();
    if host != "127.0.0.1" && host != "localhost" && host != "::1" && host != "[::1]" {
        return None;
    }
    let port = url.port_or_known_default()?;
    let matches_daemon = {
        let mut guard = DAEMON.lock().ok()?;
        match guard.as_mut() {
            Some(st) if st.port == port => {
                st.last_used = std::time::Instant::now();
                true
            }
            _ => false,
        }
    };
    if matches_daemon {
        ACTIVE_INFERENCE.fetch_add(1, Ordering::SeqCst);
        Some(InferenceGuard)
    } else {
        None
    }
}

static DOWNLOAD_CANCEL: AtomicBool = AtomicBool::new(false);
static DOWNLOAD_DISCARD: AtomicBool = AtomicBool::new(false);
static ACTIVE_DOWNLOAD: once_cell::sync::Lazy<std::sync::Mutex<Option<LocalAiProgress>>> =
    once_cell::sync::Lazy::new(|| std::sync::Mutex::new(None));

#[cfg(desktop)]
struct ActiveDownloadGuard;

#[cfg(desktop)]
impl Drop for ActiveDownloadGuard {
    fn drop(&mut self) {
        if let Ok(mut guard) = ACTIVE_DOWNLOAD.lock() {
            *guard = None;
        }
    }
}

#[cfg(desktop)]
async fn sleep_ms(ms: u64) {
    let dur = std::time::Duration::from_millis(ms);
    let _ = tauri::async_runtime::spawn_blocking(move || std::thread::sleep(dur)).await;
}

pub fn cancel_download(discard: bool) {
    if discard {
        DOWNLOAD_DISCARD.store(true, Ordering::SeqCst);
    }
    DOWNLOAD_CANCEL.store(true, Ordering::SeqCst);
}

pub fn status() -> LocalAiStatus {
    let supported = cfg!(not(any(target_os = "android", target_os = "ios")));
    let hardware = detect_hardware();
    let mdir = models_dir();

    let mut catalog: Vec<LocalAiModelInfo> = CURATED_MODELS
        .iter()
        .map(|m| {
            let final_path = mdir.join(format!("{}.gguf", m.id));
            let part_path = mdir.join(format!("{}.gguf.part", m.id));
            let installed = final_path.is_file();
            let partial_mb = part_path
                .metadata()
                .map(|mt| (mt.len().saturating_add(1024 * 1024 - 1) / (1024 * 1024)) as u32)
                .unwrap_or(0);
            LocalAiModelInfo {
                id: m.id.into(),
                label: m.label.into(),
                tier: m.tier.into(),
                size_mb: m.size_mb,
                min_ram_gb: m.min_ram_gb,
                recommended: m.recommended,
                desc: m.desc.into(),
                installed,
                partial_mb: if installed { 0 } else { partial_mb },
                custom: false,
                path: installed.then(|| final_path.to_string_lossy().into_owned()),
            }
        })
        .collect();

    for &(id, label, size_mb, min_ram_gb) in LEGACY_MODELS {
        let final_path = mdir.join(format!("{id}.gguf"));
        if final_path.is_file() {
            catalog.push(LocalAiModelInfo {
                id: id.into(),
                label: label.into(),
                tier: "Bestand".into(),
                size_mb,
                min_ram_gb,
                recommended: false,
                desc: "Bereits lokal heruntergeladenes Qwen-2.5-Modell (kann weiter genutzt oder gelöscht werden).".into(),
                installed: true,
                partial_mb: 0,
                custom: false,
                path: Some(final_path.to_string_lossy().into_owned()),
            });
        }
    }

    for c in load_custom_models() {
        let p = Path::new(&c.path);
        let installed = p.is_file();
        catalog.push(LocalAiModelInfo {
            id: c.id,
            label: c.label,
            tier: "Eigenes GGUF".into(),
            size_mb: c.size_mb,
            min_ram_gb: 8,
            recommended: false,
            desc: format!("Verknüpfte lokale GGUF-Datei: {}", c.path),
            installed,
            partial_mb: 0,
            custom: true,
            path: Some(c.path),
        });
    }

    #[cfg(desktop)]
    let (running, active_model_id, active_backend) = {
        let mut guard = DAEMON.lock().unwrap();
        let mut active: Option<(String, String)> = None;
        if let Some(st) = guard.as_mut() {
            let alive = st
                .child
                .as_mut()
                .map(|ch| matches!(ch.try_wait(), Ok(None)))
                .unwrap_or(false);
            if alive {
                active = Some((st.model_id.clone(), st.backend.clone()));
            } else {
                *guard = None;
            }
        }
        match active {
            Some((mid, bk)) => (true, Some(mid), Some(bk)),
            None => (false, None, None),
        }
    };
    #[cfg(mobile)]
    let (running, active_model_id, active_backend) = (false, None, None);

    let active_dl = ACTIVE_DOWNLOAD.lock().ok().and_then(|g| g.clone());

    LocalAiStatus {
        supported,
        engine_installed: server_bin().is_some(),
        running,
        active_model_id,
        active_backend,
        hardware,
        catalog,
        disk_used_mb: dir_size_mb(&root_dir()) as u32,
        downloading_model_id: active_dl.as_ref().map(|p| p.model_id.clone()),
        download_progress: active_dl,
    }
}

#[cfg(desktop)]
static HTTP_CLIENT: once_cell::sync::Lazy<reqwest::Client> = once_cell::sync::Lazy::new(|| {
    reqwest::Client::builder()
        .user_agent(concat!("Merkora/", env!("CARGO_PKG_VERSION")))
        .connect_timeout(std::time::Duration::from_secs(20))
        .read_timeout(std::time::Duration::from_secs(60))
        .no_gzip()
        .build()
        .expect("local ai http client")
});

#[cfg(desktop)]
async fn download_with_cancel(
    url: &str,
    dest_part: &Path,
    resume_existing: bool,
    fallback_total: u64,
    on_bytes: impl Fn(u64, u64),
) -> Result<u64, String> {
    use std::io::{Seek, SeekFrom, Write};
    if let Some(parent) = dest_part.parent() {
        std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    let mut file = if resume_existing && dest_part.is_file() {
        std::fs::OpenOptions::new()
            .create(true)
            .read(true)
            .write(true)
            .open(dest_part)
            .map_err(|e| e.to_string())?
    } else {
        std::fs::File::create(dest_part).map_err(|e| e.to_string())?
    };

    let mut got = if resume_existing {
        file.metadata().map(|m| m.len()).unwrap_or(0)
    } else {
        0
    };
    file.seek(SeekFrom::Start(got)).map_err(|e| e.to_string())?;

    let mut failures = 0u32;
    let mut known_total = fallback_total;

    loop {
        if DOWNLOAD_CANCEL.load(Ordering::SeqCst) {
            return Err("Download abgebrochen.".into());
        }
        let mut req = HTTP_CLIENT.get(url);
        if got > 0 {
            req = req.header(reqwest::header::RANGE, format!("bytes={got}-"));
        }
        let broke: String = 'attempt: {
            let mut res = match req.send().await {
                Ok(r) => r,
                Err(e) => break 'attempt e.to_string(),
            };
            let st = res.status();
            if got > 0 && st == reqwest::StatusCode::PARTIAL_CONTENT {
                if let Some(cl) = res.content_length() {
                    known_total = got.saturating_add(cl);
                }
            } else if st == reqwest::StatusCode::RANGE_NOT_SATISFIABLE && got > 0 {
                // Already downloaded completely
                let _ = file.flush();
                return Ok(got);
            } else if st.is_success() {
                if let Some(cl) = res.content_length() {
                    known_total = cl;
                }
                if got > 0 {
                    file.set_len(0).map_err(|e| e.to_string())?;
                    file.seek(SeekFrom::Start(0)).map_err(|e| e.to_string())?;
                    got = 0;
                }
            } else {
                return Err(format!("Server meldet Status {st}"));
            }
            let mut last_report = got;
            loop {
                if DOWNLOAD_CANCEL.load(Ordering::SeqCst) {
                    let _ = file.flush();
                    return Err("Download abgebrochen.".into());
                }
                match res.chunk().await {
                    Ok(Some(chunk)) => {
                        if let Err(e) = file.write_all(&chunk) {
                            return Err(format!("Konnte nicht speichern: {e}"));
                        }
                        got = got.saturating_add(chunk.len() as u64);
                        if got.saturating_sub(last_report) >= 256 * 1024 || got == known_total {
                            last_report = got;
                            on_bytes(got, known_total);
                        }
                    }
                    Ok(None) => {
                        let _ = file.flush();
                        on_bytes(got, known_total.max(got));
                        return Ok(got);
                    }
                    Err(e) => break 'attempt e.to_string(),
                }
            }
        };

        failures += 1;
        if DOWNLOAD_CANCEL.load(Ordering::SeqCst) {
            return Err("Download abgebrochen.".into());
        }
        if failures >= 5 {
            return Err(format!("Verbindung abgebrochen: {broke}"));
        }
        sleep_ms(800).await;
    }
}

#[cfg(desktop)]
#[derive(Deserialize)]
struct GhRelease {
    assets: Vec<GhAsset>,
}

#[cfg(desktop)]
#[derive(Deserialize, Clone)]
struct GhAsset {
    name: String,
    browser_download_url: String,
    size: u64,
    /// Optional GitHub Releases API digest field (e.g. `"sha256:..."`).
    #[serde(default)]
    digest: Option<String>,
}

#[cfg(desktop)]
fn pick_engine_from_releases<'a>(releases: &'a [GhRelease], gpu_backend: &str) -> Result<&'a GhAsset, String> {
    for rel in releases {
        if let Ok(asset) = pick_engine_asset(&rel.assets, gpu_backend) {
            return Ok(asset);
        }
    }
    Err("Kein passendes llama.cpp Release-Paket für dieses System gefunden.".into())
}

#[cfg(desktop)]
fn pick_engine_asset<'a>(assets: &'a [GhAsset], gpu_backend: &str) -> Result<&'a GhAsset, String> {
    let os = std::env::consts::OS;
    let arch = std::env::consts::ARCH;
    let candidates: Vec<&str> = match (os, arch) {
        ("windows", "x86_64") => {
            if gpu_backend == "vulkan" {
                vec!["bin-win-vulkan-x64.zip", "bin-win-cpu-x64.zip", "bin-win-avx2-x64.zip"]
            } else {
                vec!["bin-win-cpu-x64.zip", "bin-win-avx2-x64.zip", "bin-win-vulkan-x64.zip"]
            }
        }
        ("macos", "aarch64") => vec!["bin-macos-arm64.tar.gz", "bin-macos-arm64.zip"],
        ("macos", "x86_64") => vec!["bin-macos-x64.tar.gz", "bin-macos-x64.zip"],
        ("linux", "x86_64") => {
            if gpu_backend == "vulkan" {
                vec!["bin-ubuntu-vulkan-x64.tar.gz", "bin-ubuntu-x64.tar.gz", "bin-ubuntu-vulkan-x64.zip", "bin-ubuntu-x64.zip"]
            } else {
                vec!["bin-ubuntu-x64.tar.gz", "bin-ubuntu-x64.zip"]
            }
        }
        _ => return Err("Lokale KI wird für dieses Betriebssystem/Prozessor aktuell nicht unterstützt.".into()),
    };

    for suffix in candidates {
        if let Some(a) = assets
            .iter()
            .find(|a| a.name.ends_with(suffix) && a.browser_download_url.starts_with("https://github.com/ggml-org/llama.cpp/releases/download/"))
        {
            return Ok(a);
        }
    }
    Err("Kein passendes llama.cpp Release-Paket für dieses System gefunden.".into())
}

#[cfg(desktop)]
async fn ensure_engine(model_id: &str, on_progress: &impl Fn(LocalAiProgress)) -> Result<(), String> {
    if engine_ready() {
        return Ok(());
    }
    let hw = detect_hardware();
    on_progress(LocalAiProgress {
        model_id: model_id.into(),
        stage: "engine".into(),
        progress: 0.01,
        mb_done: 0,
        mb_total: 40,
    });

    let list_text = HTTP_CLIENT
        .get("https://api.github.com/repos/ggml-org/llama.cpp/releases?per_page=10")
        .header(reqwest::header::ACCEPT, "application/vnd.github+json")
        .send()
        .await
        .map_err(|e| format!("Konnte llama.cpp Releases nicht abfragen: {e}"))?
        .error_for_status()
        .map_err(|e| format!("GitHub Release-Abfrage fehlgeschlagen: {e}"))?
        .text()
        .await
        .map_err(|e| format!("GitHub Releases konnten nicht gelesen werden: {e}"))?;
    let releases: Vec<GhRelease> = serde_json::from_str(&list_text)
        .map_err(|e| format!("Ungültige GitHub Release-Antwort: {e}"))?;

    let asset: GhAsset = match pick_engine_from_releases(&releases, &hw.gpu_backend) {
        Ok(a) => a.clone(),
        Err(_) => {
            let rel_text = HTTP_CLIENT
                .get("https://api.github.com/repos/ggml-org/llama.cpp/releases/latest")
                .header(reqwest::header::ACCEPT, "application/vnd.github+json")
                .send()
                .await
                .map_err(|e| format!("Konnte llama.cpp Release nicht abfragen: {e}"))?
                .error_for_status()
                .map_err(|e| format!("GitHub Release-Abfrage fehlgeschlagen: {e}"))?
                .text()
                .await
                .map_err(|e| format!("GitHub Release konnte nicht gelesen werden: {e}"))?;
            let rel: GhRelease = serde_json::from_str(&rel_text)
                .map_err(|e| format!("Ungültige GitHub Release-Antwort: {e}"))?;
            pick_engine_asset(&rel.assets, &hw.gpu_backend)?.clone()
        }
    };
    let root = root_dir();
    std::fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    let archive = root.join(format!("download-{}", asset.name));

    let approx = asset.size.max(25 * 1024 * 1024);
    download_with_cancel(&asset.browser_download_url, &archive, false, approx, |got, tot| {
        let t = tot.max(approx);
        on_bytes_progress(model_id, "engine", got, t, 0.0, 0.22, on_progress);
    })
    .await
    .map_err(|e| {
        let _ = std::fs::remove_file(&archive);
        e
    })?;

    on_progress(LocalAiProgress {
        model_id: model_id.into(),
        stage: "unpack".into(),
        progress: 0.23,
        mb_done: (approx / (1024 * 1024)) as u32,
        mb_total: (approx / (1024 * 1024)) as u32,
    });

    let name = asset.name.clone();
    let expected_digest = asset.digest.clone();
    let expected_size = asset.size;
    let dest = engine_dir();
    let fresh = root.join("bin-new");
    tauri::async_runtime::spawn_blocking(move || -> Result<(), String> {
        // Integrity check: verify GitHub release SHA-256 digest when provided (and exact asset size).
        if expected_size > 0 {
            let actual_size = std::fs::metadata(&archive).map_err(|e| e.to_string())?.len();
            if actual_size != expected_size {
                let _ = std::fs::remove_file(&archive);
                return Err(format!(
                    "Engine-Download unvollständig ({actual_size} von {expected_size} Bytes) – bitte erneut versuchen."
                ));
            }
        }
        if let Some(ref digest) = expected_digest {
            if !digest.trim().is_empty() {
                if let Err(e) = crate::java_setup::verify_sha256_digest(&archive, digest) {
                    let _ = std::fs::remove_file(&archive);
                    return Err(format!("Engine-Prüfsumme fehlgeschlagen: {e}"));
                }
            }
        }
        let _ = std::fs::remove_dir_all(&fresh);
        let r = crate::java_setup::unpack(&archive, &name, &fresh);
        let _ = std::fs::remove_file(&archive);
        r?;
        let Some(exe) = find_server_bin(&fresh, 0) else {
            let _ = std::fs::remove_dir_all(&fresh);
            return Err("In der geladenen Engine wurde llama-server nicht gefunden.".into());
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
        #[cfg(not(unix))]
        let _ = &exe;
        stop_server();
        let _ = std::fs::remove_dir_all(&dest);
        std::fs::rename(&fresh, &dest).map_err(|e| e.to_string())?;
        let _ = std::fs::write(dest.join(".engine-gen"), ENGINE_GEN);
        invalidate_gpu_cache();
        Ok(())
    })
    .await
    .map_err(|e| e.to_string())??;

    Ok(())
}

#[cfg(desktop)]
fn on_bytes_progress(
    model_id: &str,
    stage: &str,
    got: u64,
    total: u64,
    base: f64,
    span: f64,
    cb: &impl Fn(LocalAiProgress),
) {
    let frac = if total > 0 { (got as f64 / total as f64).clamp(0.0, 1.0) } else { 0.0 };
    cb(LocalAiProgress {
        model_id: model_id.into(),
        stage: stage.into(),
        progress: (base + frac * span).clamp(0.0, 1.0),
        mb_done: (got / (1024 * 1024)) as u32,
        mb_total: (total / (1024 * 1024)) as u32,
    });
}

#[cfg(desktop)]
fn handle_download_err(err: String, part: &Path) -> String {
    if DOWNLOAD_DISCARD.swap(false, Ordering::SeqCst) {
        let _ = std::fs::remove_file(part);
        return "Download komplett abgebrochen und Teildatei entfernt.".into();
    }
    if DOWNLOAD_CANCEL.load(Ordering::SeqCst) {
        return "Download pausiert – kann jederzeit fortgesetzt werden.".into();
    }
    err
}

#[cfg(desktop)]
pub async fn install_model(model_id: &str, on_progress: impl Fn(LocalAiProgress)) -> Result<LocalAiStatus, String> {
    let model = CURATED_MODELS
        .iter()
        .find(|m| m.id == model_id)
        .ok_or_else(|| format!("Unbekanntes Modell: {model_id}"))?;

    DOWNLOAD_DISCARD.store(false, Ordering::SeqCst);
    DOWNLOAD_CANCEL.store(false, Ordering::SeqCst);
    if let Ok(mut guard) = ACTIVE_DOWNLOAD.lock() {
        *guard = Some(LocalAiProgress {
            model_id: model.id.into(),
            stage: "starting".into(),
            progress: 0.0,
            mb_done: 0,
            mb_total: model.size_mb,
        });
    }
    let _dl_guard = ActiveDownloadGuard;
    let report = |p: LocalAiProgress| {
        if let Ok(mut guard) = ACTIVE_DOWNLOAD.lock() {
            *guard = Some(p.clone());
        }
        on_progress(p);
    };

    let mdir = models_dir();
    let part = mdir.join(format!("{}.gguf.part", model.id));
    let final_path = mdir.join(format!("{}.gguf", model.id));

    let need_engine = !engine_ready();
    if need_engine {
        ensure_engine(model_id, &report)
            .await
            .map_err(|e| handle_download_err(e, &part))?;
    }

    let base_p = if need_engine { 0.25 } else { 0.0 };
    let span_p = 1.0 - base_p;
    std::fs::create_dir_all(&mdir).map_err(|e| e.to_string())?;
    let approx_bytes = u64::from(model.size_mb) * 1024 * 1024;

    if !final_path.is_file() {
        download_with_cancel(model.url, &part, true, approx_bytes, |got, tot| {
            on_bytes_progress(model.id, "model", got, tot.max(approx_bytes), base_p, span_p, &report);
        })
        .await
        .map_err(|e| handle_download_err(e, &part))?;

        if DOWNLOAD_DISCARD.swap(false, Ordering::SeqCst) {
            let _ = std::fs::remove_file(&part);
            return Err("Download komplett abgebrochen und Teildatei entfernt.".into());
        }

        let min_bytes = (approx_bytes * 85 / 100).max(1024 * 1024);
        if let Err(e) = verify_gguf_file(&part, min_bytes) {
            let _ = std::fs::remove_file(&part);
            return Err(e);
        }

        std::fs::rename(&part, &final_path).map_err(|e| format!("Konnte Modell nicht abschließen: {e}"))?;
    }

    report(LocalAiProgress {
        model_id: model.id.into(),
        stage: "done".into(),
        progress: 1.0,
        mb_done: model.size_mb,
        mb_total: model.size_mb,
    });

    drop(_dl_guard);
    Ok(status())
}

#[cfg(desktop)]
pub async fn install_custom_url(
    raw_url: &str,
    custom_label: Option<&str>,
    on_progress: impl Fn(LocalAiProgress),
) -> Result<LocalAiStatus, String> {
    let url = normalize_hf_gguf_url(raw_url)?;
    let url_path = url.split(['?', '#']).next().unwrap_or(&url);
    let file_name = url_path
        .rsplit('/')
        .next()
        .filter(|s| !s.is_empty())
        .unwrap_or("custom-model.gguf")
        .to_string();
    let stem = custom_label
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_string)
        .unwrap_or_else(|| file_name.trim_end_matches(".gguf").trim_end_matches(".GGUF").to_string());

    let id = format!(
        "custom-{}",
        uuid::Uuid::new_v4().simple().to_string().chars().take(8).collect::<String>()
    );
    let mdir = models_dir();
    let safe_slug: String = stem
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '-' || c == '_' || c == '.' { c } else { '-' })
        .collect();
    let final_path = normalize_model_path(&mdir.join(format!("{safe_slug}.gguf")));
    let part = mdir.join(format!("{safe_slug}.gguf.part"));

    DOWNLOAD_DISCARD.store(false, Ordering::SeqCst);
    DOWNLOAD_CANCEL.store(false, Ordering::SeqCst);
    if let Ok(mut guard) = ACTIVE_DOWNLOAD.lock() {
        *guard = Some(LocalAiProgress {
            model_id: id.clone(),
            stage: "starting".into(),
            progress: 0.0,
            mb_done: 0,
            mb_total: 0,
        });
    }
    let _dl_guard = ActiveDownloadGuard;
    let report = |p: LocalAiProgress| {
        if let Ok(mut guard) = ACTIVE_DOWNLOAD.lock() {
            *guard = Some(p.clone());
        }
        on_progress(p);
    };

    let need_engine = !engine_ready();
    if need_engine {
        ensure_engine(&id, &report)
            .await
            .map_err(|e| handle_download_err(e, &part))?;
    }

    let base_p = if need_engine { 0.25 } else { 0.0 };
    let span_p = 1.0 - base_p;
    std::fs::create_dir_all(&mdir).map_err(|e| e.to_string())?;

    if !final_path.is_file() {
        download_with_cancel(&url, &part, true, 0, |got, tot| {
            on_bytes_progress(&id, "model", got, tot.max(got), base_p, span_p, &report);
        })
        .await
        .map_err(|e| handle_download_err(e, &part))?;

        if DOWNLOAD_DISCARD.swap(false, Ordering::SeqCst) {
            let _ = std::fs::remove_file(&part);
            return Err("Download komplett abgebrochen und Teildatei entfernt.".into());
        }

        if let Err(e) = verify_gguf_file(&part, 1024 * 1024) {
            let _ = std::fs::remove_file(&part);
            return Err(e);
        }
        std::fs::rename(&part, &final_path).map_err(|e| format!("Konnte Modell nicht abschließen: {e}"))?;
    }

    let size_mb = final_path
        .metadata()
        .map(|m| (m.len() / (1024 * 1024)) as u32)
        .unwrap_or(0);
    let final_str = final_path.to_string_lossy().into_owned();
    let mut list = load_custom_models();
    if !list.iter().any(|x| x.path == final_str) {
        list.push(CustomModelEntry {
            id: id.clone(),
            label: stem,
            path: final_str,
            size_mb,
        });
        save_custom_models(&list)?;
    }

    report(LocalAiProgress {
        model_id: id,
        stage: "done".into(),
        progress: 1.0,
        mb_done: size_mb,
        mb_total: size_mb,
    });

    drop(_dl_guard);
    Ok(status())
}

#[cfg(desktop)]
pub fn import_custom_gguf(raw_path: &str) -> Result<LocalAiStatus, String> {
    let path = Path::new(raw_path.trim());
    if !path.is_file() {
        return Err("Die ausgewählte .gguf-Datei existiert nicht.".into());
    }
    let ext = path.extension().and_then(|s| s.to_str()).unwrap_or("").to_ascii_lowercase();
    if ext != "gguf" {
        return Err("Bitte wähle eine gültige .gguf-Modelldatei aus.".into());
    }
    verify_gguf_header(path)?;
    let canon = normalize_model_path(&std::fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf()));
    let canon_str = canon.to_string_lossy().into_owned();
    let size_mb = path
        .metadata()
        .map(|m| (m.len() / (1024 * 1024)) as u32)
        .unwrap_or(0);
    let stem = path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("Eigenes Modell")
        .to_string();

    let mut list = load_custom_models();
    if !list.iter().any(|x| normalize_model_path(Path::new(&x.path)) == canon) {
        let id = format!("custom-{}", uuid::Uuid::new_v4().simple().to_string().chars().take(8).collect::<String>());
        list.push(CustomModelEntry {
            id,
            label: stem,
            path: canon_str,
            size_mb,
        });
        save_custom_models(&list)?;
    }
    Ok(status())
}

#[cfg(desktop)]
pub fn remove_model(model_id: &str) -> Result<LocalAiStatus, String> {
    {
        let active = DAEMON.lock().unwrap().as_ref().map(|d| d.model_id == model_id).unwrap_or(false);
        if active {
            stop_server();
        }
    }
    if CURATED_MODELS.iter().any(|m| m.id == model_id) || LEGACY_MODELS.iter().any(|&(lid, ..)| lid == model_id) {
        let p = models_dir().join(format!("{model_id}.gguf"));
        let part = models_dir().join(format!("{model_id}.gguf.part"));
        let _ = std::fs::remove_file(p);
        let _ = std::fs::remove_file(part);
    } else {
        let mut list = load_custom_models();
        let removed_paths: Vec<PathBuf> = list
            .iter()
            .filter(|c| c.id == model_id)
            .map(|c| normalize_model_path(Path::new(&c.path)))
            .collect();
        list.retain(|c| c.id != model_id);
        save_custom_models(&list)?;
        for p in removed_paths {
            let still_referenced = list.iter().any(|c| normalize_model_path(Path::new(&c.path)) == p);
            let is_gguf = p
                .extension()
                .and_then(|e| e.to_str())
                .is_some_and(|e| e.eq_ignore_ascii_case("gguf"));
            if !still_referenced && is_gguf {
                let _ = std::fs::remove_file(&p);
                let part = PathBuf::from(format!("{}.part", p.to_string_lossy()));
                let _ = std::fs::remove_file(&part);
            }
        }
    }
    Ok(status())
}

#[cfg(desktop)]
pub fn uninstall_all() -> Result<LocalAiStatus, String> {
    cancel_download(true);
    stop_server();
    let r = root_dir();
    if r.exists() {
        std::fs::remove_dir_all(&r).map_err(|e| format!("Konnte Lokale KI nicht entfernen: {e}"))?;
    }
    Ok(status())
}

#[cfg(desktop)]
pub fn stop_server() {
    let mut guard = DAEMON.lock().unwrap();
    if let Some(mut st) = guard.take() {
        if let Some(mut ch) = st.child.take() {
            let _ = ch.kill();
            let _ = ch.wait();
        }
    }
}

pub fn shutdown() {
    #[cfg(desktop)]
    {
        cancel_download(false);
        stop_server();
    }
}

fn ctx_candidates(ram_gb: u32) -> Vec<u32> {
    if ram_gb >= 16 {
        vec![32768, 24576, 16384, 8192]
    } else if ram_gb >= 10 {
        vec![24576, 16384, 8192]
    } else {
        vec![16384, 8192]
    }
}

#[cfg(desktop)]
struct SpawnOpts<'a> {
    ngl: u32,
    ctx_size: u32,
    device_id: Option<&'a str>,
    flash_kv: bool,
    use_jinja: bool,
    disable_thinking_kw: bool,
    log_path: &'a Path,
}

#[cfg(desktop)]
fn spawn_llama_process(bin: &Path, model_path: &Path, port: u16, token: &str, opts: &SpawnOpts<'_>) -> Result<std::process::Child, String> {
    let mut cmd = std::process::Command::new(bin);
    cmd.arg("--model")
        .arg(model_path)
        .arg("--host")
        .arg("127.0.0.1")
        .arg("--port")
        .arg(port.to_string())
        .arg("--api-key")
        .arg(token)
        .arg("--ctx-size")
        .arg(opts.ctx_size.to_string())
        .arg("-ngl")
        .arg(opts.ngl.to_string());

    if let Some(dev) = opts.device_id {
        cmd.arg("--device").arg(dev);
    }
    if opts.use_jinja {
        cmd.arg("--jinja");
        if opts.disable_thinking_kw {
            cmd.arg("--chat-template-kwargs").arg("{\"enable_thinking\":false}");
        }
    }
    if opts.flash_kv {
        cmd.arg("-fa").arg("on").arg("-ctk").arg("q8_0").arg("-ctv").arg("q8_0");
    }

    let stderr_cfg = std::fs::File::create(opts.log_path)
        .map(std::process::Stdio::from)
        .unwrap_or_else(|_| std::process::Stdio::null());
    cmd.stdout(std::process::Stdio::null()).stderr(stderr_cfg);

    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }

    cmd.spawn().map_err(|e| format!("Konnte llama-server nicht starten: {e}"))
}

#[cfg(desktop)]
fn tail_server_error(log_path: &Path) -> Option<String> {
    let text = std::fs::read_to_string(log_path).ok()?;
    text.lines()
        .rev()
        .map(str::trim)
        .find(|l| !l.is_empty())
        .map(|l| l.chars().take(180).collect())
}

#[cfg(desktop)]
static ENSURE_LOCK: once_cell::sync::Lazy<tauri::async_runtime::Mutex<()>> =
    once_cell::sync::Lazy::new(|| tauri::async_runtime::Mutex::new(()));

#[cfg(desktop)]
pub async fn ensure_ready(requested_model_id: &str) -> Result<LocalAiReady, String> {
    // Serialize concurrent ensure_ready() calls so parallel AI jobs never spawn duplicate/orphan llama-server instances.
    let _ensure_guard = ENSURE_LOCK.lock().await;

    let model_id = if !requested_model_id.trim().is_empty() && model_file_path(requested_model_id).is_some() {
        requested_model_id.trim().to_string()
    } else {
        status()
            .catalog
            .into_iter()
            .find(|m| m.installed)
            .map(|m| m.id)
            .ok_or_else(|| "Kein lokales KI-Modell installiert. Lade zuerst ein Modell unter Einstellungen › KI → Merkora Lokale KI.".to_string())?
    };

    // Fast path: already running with the requested model
    {
        let mut guard = DAEMON.lock().unwrap();
        if let Some(st) = guard.as_mut() {
            let alive = st
                .child
                .as_mut()
                .map(|c| matches!(c.try_wait(), Ok(None)))
                .unwrap_or(false);
            if alive && st.model_id == model_id {
                st.last_used = std::time::Instant::now();
                return Ok(LocalAiReady {
                    base_url: format!("http://127.0.0.1:{}/v1", st.port),
                    token: st.token.clone(),
                    model_id: st.model_id.clone(),
                    backend: st.backend.clone(),
                    ctx_size: st.ctx_size,
                });
            }
        }
    }

    // Stop any previous daemon before loading another model
    stop_server();

    // Ensure an up-to-date Vulkan/Metal/CPU engine exists (critical for externally imported Gemma 4 / newer GGUFs!)
    if !engine_ready() {
        ensure_engine(&model_id, &|_| {}).await?;
    }

    let bin = server_bin().ok_or_else(|| "Die lokale KI-Engine fehlt. Bitte Engine unter Einstellungen › KI laden.".to_string())?;
    let model_path = model_file_path(&model_id)
        .ok_or_else(|| format!("Modelldatei für „{model_id}“ wurde nicht gefunden."))?;

    let hw = detect_hardware();
    let best_gpu = detect_best_gpu_device();
    let ctxs = ctx_candidates(hw.ram_gb);
    let model_hint = format!(
        "{} {}",
        model_id.to_ascii_lowercase(),
        model_path.file_name().and_then(|s| s.to_str()).unwrap_or("").to_ascii_lowercase()
    );
    let is_qwen = model_hint.contains("qwen");

    struct Attempt {
        label: String,
        ngl: u32,
        ctx_size: u32,
        device_id: Option<String>,
        flash_kv: bool,
        use_jinja: bool,
    }

    let mut attempts: Vec<Attempt> = Vec::new();
    if hw.gpu_backend != "cpu" {
        let gpu_label = best_gpu
            .as_ref()
            .map(|d| d.name.clone())
            .unwrap_or_else(|| hw.gpu_backend.to_ascii_uppercase());
        let dev_id = best_gpu.as_ref().map(|d| d.id.clone());

        // Tier 1: full GPU offload with Flash Attention + 8-bit KV cache
        for &c in ctxs.iter().filter(|&&c| c <= 16384) {
            attempts.push(Attempt {
                label: format!("GPU · {gpu_label}"),
                ngl: 99,
                ctx_size: c,
                device_id: dev_id.clone(),
                flash_kv: true,
                use_jinja: true,
            });
        }
        // Tier 2: partial GPU offload (36 / 20 layers) so models larger than VRAM still run on GPU + RAM
        for ngl in [36, 20] {
            attempts.push(Attempt {
                label: format!("GPU ({ngl} Layer) · {gpu_label}"),
                ngl,
                ctx_size: 8192,
                device_id: dev_id.clone(),
                flash_kv: true,
                use_jinja: true,
            });
        }
        // Tier 3: compatibility mode on GPU (without flash/KV quant/jinja for exotic external GGUFs)
        for ngl in [99, 24] {
            attempts.push(Attempt {
                label: format!("GPU ({ngl} Layer, Kompat.) · {gpu_label}"),
                ngl,
                ctx_size: 8192,
                device_id: dev_id.clone(),
                flash_kv: false,
                use_jinja: false,
            });
        }
    }
    // Final CPU fallbacks
    for (c, jinja) in [(16384, true), (8192, true), (8192, false)] {
        attempts.push(Attempt {
            label: "CPU".into(),
            ngl: 0,
            ctx_size: c,
            device_id: None,
            flash_kv: false,
            use_jinja: jinja,
        });
    }

    let log_path = root_dir().join("last-server.log");
    let mut last_err = String::new();

    for att in &attempts {
        let port = std::net::TcpListener::bind("127.0.0.1:0")
            .map_err(|e| e.to_string())?
            .local_addr()
            .map_err(|e| e.to_string())?
            .port();
        let token = uuid::Uuid::new_v4().to_string();
        let mut child = spawn_llama_process(
            &bin,
            &model_path,
            port,
            &token,
            &SpawnOpts {
                ngl: att.ngl,
                ctx_size: att.ctx_size,
                device_id: att.device_id.as_deref(),
                flash_kv: att.flash_kv,
                use_jinja: att.use_jinja,
                disable_thinking_kw: is_qwen,
                log_path: &log_path,
            },
        )?;

        let health_url = format!("http://127.0.0.1:{port}/health");
        let deadline = std::time::Instant::now() + std::time::Duration::from_secs(45);
        let mut ready = false;

        while std::time::Instant::now() < deadline {
            if let Ok(Some(ex)) = child.try_wait() {
                let tail = tail_server_error(&log_path)
                    .map(|t| format!(" — {t}"))
                    .unwrap_or_default();
                last_err = format!("Server beendete sich ({}, Code {ex}){tail}", att.label);
                break;
            }
            if let Ok(res) = HTTP_CLIENT.get(&health_url).send().await {
                if res.status().is_success() {
                    ready = true;
                    break;
                }
            }
            sleep_ms(300).await;
        }

        if ready {
            {
                let mut guard = DAEMON.lock().unwrap_or_else(|e| e.into_inner());
                if let Some(mut prev) = guard.take() {
                    if let Some(mut old_child) = prev.child.take() {
                        let _ = old_child.kill();
                        let _ = old_child.wait();
                    }
                }
                *guard = Some(DaemonState {
                    child: Some(child),
                    port,
                    token: token.clone(),
                    model_id: model_id.clone(),
                    backend: att.label.clone(),
                    ctx_size: att.ctx_size,
                    last_used: std::time::Instant::now(),
                });
            }
            let watch_port = port;
            let watch_token = token.clone();
            tauri::async_runtime::spawn(async move {
                loop {
                    sleep_ms(60_000).await;
                    if ACTIVE_INFERENCE.load(Ordering::SeqCst) > 0 {
                        touch_activity();
                        continue;
                    }
                    let should_check_idle = {
                        let guard = DAEMON.lock().unwrap_or_else(|e| e.into_inner());
                        match guard.as_ref() {
                            Some(st) if st.port == watch_port => {
                                st.last_used.elapsed() >= std::time::Duration::from_secs(600)
                            }
                            _ => return,
                        }
                    };
                    if should_check_idle {
                        // Also check llama-server /slots so direct/external generations are never killed mid-stream.
                        let slots_url = format!("http://127.0.0.1:{watch_port}/slots");
                        let busy = match HTTP_CLIENT
                            .get(&slots_url)
                            .header(reqwest::header::AUTHORIZATION, format!("Bearer {watch_token}"))
                            .timeout(std::time::Duration::from_secs(2))
                            .send()
                            .await
                        {
                            Ok(res) if res.status().is_success() => res
                                .text()
                                .await
                                .ok()
                                .and_then(|t| serde_json::from_str::<serde_json::Value>(&t).ok())
                                .and_then(|v| v.as_array().cloned())
                                .map(|arr| {
                                    arr.iter().any(|slot| {
                                        slot.get("is_processing").and_then(|b| b.as_bool()).unwrap_or(false)
                                            || slot.get("state").and_then(|n| n.as_u64()).unwrap_or(0) != 0
                                    })
                                })
                                .unwrap_or(false),
                            _ => false,
                        };
                        if busy || ACTIVE_INFERENCE.load(Ordering::SeqCst) > 0 {
                            touch_activity();
                            continue;
                        }
                        stop_server();
                        return;
                    }
                }
            });

            return Ok(LocalAiReady {
                base_url: format!("http://127.0.0.1:{port}/v1"),
                token,
                model_id,
                backend: att.label.clone(),
                ctx_size: att.ctx_size,
            });
        }

        let _ = child.kill();
        let _ = child.wait();
    }

    Err(if last_err.is_empty() {
        "Lokaler KI-Server hat nicht rechtzeitig geantwortet.".into()
    } else {
        last_err
    })
}

#[cfg(all(test, desktop))]
mod tests {
    use super::*;

    #[test]
    fn skips_tag_only_release_and_picks_next_binary_release() {
        let releases = vec![
            GhRelease {
                assets: vec![GhAsset {
                    name: "nightly-tag.txt".into(),
                    browser_download_url: "https://github.com/ggml-org/llama.cpp/releases/download/v1.1.1/nightly-tag.txt".into(),
                    size: 16,
                    digest: None,
                }],
            },
            GhRelease {
                assets: vec![
                    GhAsset {
                        name: "llama-b13056-bin-win-vulkan-x64.zip".into(),
                        browser_download_url: "https://github.com/ggml-org/llama.cpp/releases/download/b13056/llama-b13056-bin-win-vulkan-x64.zip".into(),
                        size: 50_000_000,
                        digest: None,
                    },
                    GhAsset {
                        name: "llama-b13056-bin-ubuntu-x64.tar.gz".into(),
                        browser_download_url: "https://github.com/ggml-org/llama.cpp/releases/download/b13056/llama-b13056-bin-ubuntu-x64.tar.gz".into(),
                        size: 40_000_000,
                        digest: None,
                    },
                    GhAsset {
                        name: "llama-b13056-bin-macos-arm64.tar.gz".into(),
                        browser_download_url: "https://github.com/ggml-org/llama.cpp/releases/download/b13056/llama-b13056-bin-macos-arm64.tar.gz".into(),
                        size: 35_000_000,
                        digest: None,
                    },
                ],
            },
        ];
        if cfg!(all(any(target_os = "windows", target_os = "linux"), target_arch = "x86_64"))
            || cfg!(all(target_os = "macos", target_arch = "aarch64"))
        {
            let picked = pick_engine_from_releases(&releases, "vulkan").expect("should pick binary release");
            assert!(picked.name.contains("b13056"));
        }
    }

    #[test]
    fn cancel_download_pause_keeps_part_and_discard_deletes_part() {
        let tmp = std::env::temp_dir().join(format!(
            "merkora-local-ai-cancel-test-{}.gguf.part",
            std::process::id()
        ));
        std::fs::write(&tmp, b"partial-gguf-bytes").expect("create temp part file");

        DOWNLOAD_DISCARD.store(false, Ordering::SeqCst);
        DOWNLOAD_CANCEL.store(false, Ordering::SeqCst);

        cancel_download(false);
        let pause_msg = handle_download_err("raw".into(), &tmp);
        assert!(pause_msg.contains("pausiert"), "unexpected pause message: {pause_msg}");
        assert!(tmp.exists(), "pause should keep partial file");

        cancel_download(true);
        let discard_msg = handle_download_err("raw".into(), &tmp);
        assert!(discard_msg.contains("entfernt"), "unexpected discard message: {discard_msg}");
        assert!(!tmp.exists(), "discard should delete partial file");

        DOWNLOAD_DISCARD.store(false, Ordering::SeqCst);
        DOWNLOAD_CANCEL.store(false, Ordering::SeqCst);
        let _ = std::fs::remove_file(&tmp);
    }

    #[test]
    fn ctx_candidates_scale_with_ram() {
        assert_eq!(ctx_candidates(32), vec![32768, 24576, 16384, 8192]);
        assert_eq!(ctx_candidates(16), vec![32768, 24576, 16384, 8192]);
        assert_eq!(ctx_candidates(12), vec![24576, 16384, 8192]);
        assert_eq!(ctx_candidates(8), vec![16384, 8192]);
    }

    #[test]
    fn strips_windows_verbatim_prefix_and_normalizes_hf_blob_urls() {
        assert_eq!(
            normalize_model_path(Path::new(r"\\?\C:\Users\Jan\gemma-4.gguf")),
            PathBuf::from(r"C:\Users\Jan\gemma-4.gguf")
        );
        assert_eq!(
            normalize_hf_gguf_url("https://huggingface.co/unsloth/gemma-4-12b-it-GGUF/blob/main/gemma-4-12b-it-Q4_K_M.gguf")
                .unwrap(),
            "https://huggingface.co/unsloth/gemma-4-12b-it-GGUF/resolve/main/gemma-4-12b-it-Q4_K_M.gguf"
        );
        assert!(normalize_hf_gguf_url("https://huggingface.co/unsloth/gemma-4").is_err());
    }

    #[test]
    fn picks_dedicated_gpu_over_integrated_even_when_listed_second() {
        let sample = "\
Available devices:
  Vulkan0: Intel(R) Iris(R) Xe Graphics (12288 MiB, 11000 MiB free)
  Vulkan1: NVIDIA GeForce RTX 4060 Laptop GPU (8188 MiB, 7600 MiB free)
";
        let devs = parse_llama_devices(sample);
        assert_eq!(devs.len(), 2);
        let best = pick_best_gpu_device(&devs).expect("should pick GPU");
        assert_eq!(best.id, "Vulkan1");
        assert_eq!(best.vram_mb, 8188);
        assert!(best.discrete);
    }

    #[test]
    fn verify_gguf_file_checks_magic_and_min_size() {
        let dir = std::env::temp_dir().join(format!("merkora-gguf-check-{}", uuid::Uuid::new_v4().simple()));
        std::fs::create_dir_all(&dir).unwrap();
        let good = dir.join("ok.gguf");
        let mut bytes = b"GGUF".to_vec();
        bytes.resize(4096, 1);
        std::fs::write(&good, &bytes).unwrap();
        assert!(verify_gguf_file(&good, 1024).is_ok());
        assert!(verify_gguf_file(&good, 8192).is_err());

        let bad = dir.join("html.gguf");
        let mut html = b"<html>nope</html>".to_vec();
        html.resize(4096, b' ');
        std::fs::write(&bad, &html).unwrap();
        assert!(verify_gguf_file(&bad, 1024).is_err());

        let _ = std::fs::remove_dir_all(&dir);
    }
}
