//! Save file with daily backups, and card media (pictures, sounds, fonts) as files on disk.

use once_cell::sync::Lazy;
use std::collections::HashMap;
use std::fs;
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;
use std::time::{Duration, Instant};

/// Same folder the earlier Windows version used (%APPDATA%\Merkora), so existing learning data is picked up.
pub fn data_dir() -> PathBuf {
    if let Ok(p) = std::env::var("MERKORA_DATA_DIR") {
        return PathBuf::from(p);
    }
    dirs::config_dir().unwrap_or_else(std::env::temp_dir).join("Merkora")
}
pub fn data_file() -> PathBuf {
    data_dir().join("merkora-lernstand.json")
}
fn backup_dir() -> PathBuf {
    data_dir().join("Sicherungen")
}
pub fn media_dir() -> PathBuf {
    data_dir().join("Medien")
}

static SAVE_LOCK: Lazy<Mutex<()>> = Lazy::new(|| Mutex::new(()));
static TMP_SEQ: AtomicU64 = AtomicU64::new(0);

pub(crate) fn write_atomic(file: &Path, data: &[u8]) -> std::io::Result<()> {
    if let Some(dir) = file.parent() {
        fs::create_dir_all(dir)?;
    }
    let seq = TMP_SEQ.fetch_add(1, Ordering::Relaxed);
    let pid = std::process::id();
    let base = file.file_name().and_then(|s| s.to_str()).unwrap_or("merkora");
    let tmp = file.with_file_name(format!("{base}.tmp.{pid}.{seq}"));
    if let Err(e) = fs::write(&tmp, data) {
        let _ = fs::remove_file(&tmp);
        return Err(e);
    }
    if let Err(e) = fs::rename(&tmp, file) {
        let _ = fs::remove_file(&tmp);
        return Err(e);
    }
    Ok(())
}

pub fn load() -> Option<String> {
    fs::read_to_string(data_file()).ok()
}

static LAST_BACKUP: Lazy<Mutex<Option<Instant>>> = Lazy::new(|| Mutex::new(None));

pub fn save(text: &str) -> Result<(), String> {
    if text.len() < 10 {
        return Ok(());
    }
    let _save_guard = SAVE_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    write_atomic(&data_file(), text.as_bytes()).map_err(|e| e.to_string())?;
    let mut last = LAST_BACKUP.lock().unwrap_or_else(|e| e.into_inner());
    if last.map(|t| t.elapsed() > Duration::from_secs(600)).unwrap_or(true) {
        *last = Some(Instant::now());
        backup_daily(text);
    }
    Ok(())
}

/// Strips sensitive API keys & OAuth tokens from saved JSON before writing backups or vaults.
pub fn strip_sensitive_keys(text: &str) -> String {
    let Ok(mut val) = serde_json::from_str::<serde_json::Value>(text) else {
        return text.to_string();
    };
    fn scrub(v: &mut serde_json::Value) {
        match v {
            serde_json::Value::Object(map) => {
                const SECRET_KEYS: &[&str] = &[
                    "finnhubKey",
                    "apiKey",
                    "chatKey",
                    "openaiKey",
                    "anthropicKey",
                    "geminiKey",
                    "openrouterKey",
                    "dropboxRefresh",
                    "dropboxAccess",
                    "googleToken",
                ];
                for key in SECRET_KEYS {
                    map.remove(*key);
                }
                for child in map.values_mut() {
                    scrub(child);
                }
            }
            serde_json::Value::Array(arr) => {
                for item in arr.iter_mut() {
                    scrub(item);
                }
            }
            _ => {}
        }
    }
    scrub(&mut val);
    serde_json::to_string(&val).unwrap_or_else(|_| text.to_string())
}

/// Incrementally mirrors `Medien/` files + `typen.json` into a backup folder cleanly and atomically.
fn sync_media_to_backup_dir(backup_root: &Path) {
    let src_dir = media_dir();
    let Ok(entries) = fs::read_dir(&src_dir) else {
        return;
    };
    let dst_dir = backup_root.join("Medien");
    if fs::create_dir_all(&dst_dir).is_err() {
        return;
    }
    for entry in entries.flatten() {
        let name = entry.file_name().to_string_lossy().into_owned();
        if name != "typen.json" && safe_id(&name).is_none() {
            continue;
        }
        let src_path = entry.path();
        let Ok(src_meta) = entry.metadata() else { continue };
        if !src_meta.is_file() {
            continue;
        }
        let dst_path = dst_dir.join(&name);
        let needs_copy = if name == "typen.json" {
            true
        } else {
            match fs::metadata(&dst_path) {
                Ok(dm) => dm.len() != src_meta.len(),
                Err(_) => true,
            }
        };
        if needs_copy {
            if let Ok(bytes) = fs::read(&src_path) {
                let _ = write_atomic(&dst_path, &bytes);
            }
        }
    }
}

/// One backup per day, the last 14 days are kept – in the data folder and, if chosen, in the user's own folder.
fn backup_daily(text: &str) {
    let safe_text = strip_sensitive_keys(text);
    let day = chrono::Local::now().format("%Y-%m-%d").to_string();
    for dir in backup_dirs() {
        if fs::create_dir_all(&dir).is_err() {
            continue;
        }
        let _ = write_atomic(&dir.join(format!("lernstand-{day}.json")), safe_text.as_bytes());
        sync_media_to_backup_dir(&dir);
        rotate(&dir);
    }
}

fn rotate(dir: &Path) {
    if let Ok(entries) = fs::read_dir(dir) {
        let mut names: Vec<String> = entries
            .flatten()
            .map(|e| e.file_name().to_string_lossy().into_owned())
            .filter(|n| n.starts_with("lernstand-") && n.ends_with(".json") && n.len() == "lernstand-2000-01-01.json".len())
            .collect();
        names.sort();
        if names.len() > 14 {
            for n in &names[..names.len() - 14] {
                let _ = fs::remove_file(dir.join(n));
            }
        }
    }
}

// ---------- own backup folder & restore ----------
fn prefs_file() -> PathBuf {
    data_dir().join("einstellungen.json")
}
fn prefs() -> serde_json::Value {
    fs::read(prefs_file()).ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_else(|| serde_json::json!({}))
}
/// The extra backup folder the user chose (e.g. in OneDrive), if any.
pub fn extra_backup_dir() -> Option<PathBuf> {
    prefs()["backupDir"].as_str().filter(|s| !s.is_empty()).map(PathBuf::from)
}
/// Rejects filesystem roots and sensitive OS system directories for backup/sync targets.
pub fn is_forbidden_system_dir(path: &Path) -> bool {
    if path.parent().is_none() {
        return true;
    }
    let raw = path.to_string_lossy();
    let stripped = raw
        .strip_prefix(r"\\?\")
        .unwrap_or(&raw)
        .replace('\\', "/");
    let trimmed = stripped.trim_end_matches('/');
    let lower = trimmed.to_ascii_lowercase();
    if lower.is_empty() || lower.ends_with(':') {
        return true;
    }

    #[cfg(windows)]
    {
        if lower == "c:/users" || lower.ends_with(":/users") {
            return true;
        }
        let mut sys_roots: Vec<String> = vec![
            "c:/windows".into(),
            "c:/program files".into(),
            "c:/program files (x86)".into(),
            "c:/programdata".into(),
        ];
        for key in ["SystemRoot", "WINDIR", "ProgramFiles", "ProgramFiles(x86)", "ProgramData"] {
            if let Ok(v) = std::env::var(key) {
                let norm = v.replace('\\', "/").trim_end_matches('/').to_ascii_lowercase();
                if !norm.is_empty() {
                    sys_roots.push(norm);
                }
            }
        }
        for root in sys_roots {
            if lower == root || lower.starts_with(&format!("{root}/")) {
                return true;
            }
        }
    }

    #[cfg(not(windows))]
    {
        const UNIX_FORBIDDEN: &[&str] = &[
            "/",
            "/bin",
            "/sbin",
            "/usr",
            "/etc",
            "/var",
            "/sys",
            "/proc",
            "/dev",
            "/boot",
            "/lib",
            "/lib64",
            "/system",
            "/library",
            "/applications",
            "/private/etc",
            "/private/var",
        ];
        for root in UNIX_FORBIDDEN {
            if *root == "/" {
                if lower == "/" {
                    return true;
                }
            } else if lower == *root || lower.starts_with(&format!("{root}/")) {
                return true;
            }
        }
    }

    false
}

pub fn set_extra_backup_dir(dir: Option<String>) -> Result<(), String> {
    if let Some(d) = &dir {
        let path = PathBuf::from(d);
        if is_forbidden_system_dir(&path) {
            return Err("Systemordner oder Laufwerkswurzeln können nicht als Sicherungsordner gewählt werden.".into());
        }
        fs::create_dir_all(&path).map_err(|e| format!("Der Ordner kann nicht benutzt werden: {e}"))?;
        let canon = fs::canonicalize(&path).unwrap_or_else(|_| path.clone());
        if is_forbidden_system_dir(&canon) {
            return Err("Systemordner oder Laufwerkswurzeln können nicht als Sicherungsordner gewählt werden.".into());
        }
        let probe = canon.join(".merkora-test");
        fs::write(&probe, b"ok").map_err(|e| format!("In diesen Ordner kann nicht geschrieben werden: {e}"))?;
        let _ = fs::remove_file(probe);
    }
    let mut p = prefs();
    p["backupDir"] = dir.map(serde_json::Value::String).unwrap_or(serde_json::Value::Null);
    write_atomic(&prefs_file(), serde_json::to_vec_pretty(&p).unwrap_or_default().as_slice()).map_err(|e| e.to_string())
}
fn backup_dirs() -> Vec<PathBuf> {
    let mut v = vec![backup_dir()];
    if let Some(d) = extra_backup_dir() {
        v.push(d.join("Merkora-Sicherungen"));
    }
    v
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupInfo {
    pub path: String,
    pub name: String,
    pub modified: i64,
    pub size: u64,
    /// "lokal" or "eigener Ordner"
    pub place: String,
}

pub fn list_backups() -> Vec<BackupInfo> {
    let mut out = vec![];
    for (i, dir) in backup_dirs().into_iter().enumerate() {
        let Ok(entries) = fs::read_dir(&dir) else { continue };
        for e in entries.flatten() {
            let name = e.file_name().to_string_lossy().into_owned();
            if !(name.starts_with("lernstand-") && name.ends_with(".json")) {
                continue;
            }
            let Ok(meta) = e.metadata() else { continue };
            let modified = meta
                .modified()
                .ok()
                .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                .map(|d| d.as_millis() as i64)
                .unwrap_or(0);
            out.push(BackupInfo {
                path: e.path().to_string_lossy().into_owned(),
                name,
                modified,
                size: meta.len(),
                place: if i == 0 { "lokal".into() } else { "eigener Ordner".into() },
            });
        }
    }
    out.sort_by(|a, b| b.modified.cmp(&a.modified));
    out
}

/// Reads a backup – only files inside the backup folders are allowed.
pub fn read_backup(path: &str) -> Result<String, String> {
    let p = fs::canonicalize(path).map_err(|e| e.to_string())?;
    let allowed = backup_dirs().into_iter().filter_map(|d| fs::canonicalize(d).ok()).any(|d| p.starts_with(&d));
    if !allowed {
        return Err("Diese Datei ist keine Merkora-Sicherung.".into());
    }
    fs::read_to_string(p).map_err(|e| e.to_string())
}

/// Saves the current save file (secrets stripped) atomically as an extra backup right now,
/// together with `Medien/` files. Returns its name.
pub fn backup_now() -> Result<String, String> {
    let text = load().ok_or("Es gibt noch keinen gespeicherten Lernstand.")?;
    let safe_text = strip_sensitive_keys(&text);
    let name = format!("lernstand-{}-manuell.json", chrono::Local::now().format("%Y-%m-%d-%H%M%S"));
    for dir in backup_dirs() {
        fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
        write_atomic(&dir.join(&name), safe_text.as_bytes()).map_err(|e| e.to_string())?;
        sync_media_to_backup_dir(&dir);
    }
    Ok(name)
}

// ---------- pure-Rust SHA-256, HMAC-SHA256, PBKDF2, ChaCha20 & encrypted .merkora-vault ----------
const SHA256_K: [u32; 64] = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

#[derive(Clone)]
pub(crate) struct PureSha256 {
    state: [u32; 8],
    buf: [u8; 64],
    buf_len: usize,
    total_len: u64,
}

impl PureSha256 {
    pub(crate) fn new() -> Self {
        Self {
            state: [
                0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
                0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
            ],
            buf: [0u8; 64],
            buf_len: 0,
            total_len: 0,
        }
    }

    fn compress(state: &mut [u32; 8], block: &[u8; 64]) {
        let mut w = [0u32; 64];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([block[i * 4], block[i * 4 + 1], block[i * 4 + 2], block[i * 4 + 3]]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16].wrapping_add(s0).wrapping_add(w[i - 7]).wrapping_add(s1);
        }
        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut h] = *state;
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = h.wrapping_add(s1).wrapping_add(ch).wrapping_add(SHA256_K[i]).wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);
            h = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }
        state[0] = state[0].wrapping_add(a);
        state[1] = state[1].wrapping_add(b);
        state[2] = state[2].wrapping_add(c);
        state[3] = state[3].wrapping_add(d);
        state[4] = state[4].wrapping_add(e);
        state[5] = state[5].wrapping_add(f);
        state[6] = state[6].wrapping_add(g);
        state[7] = state[7].wrapping_add(h);
    }

    pub(crate) fn update(&mut self, mut data: &[u8]) {
        self.total_len = self.total_len.wrapping_add(data.len() as u64);
        if self.buf_len > 0 {
            let take = (64 - self.buf_len).min(data.len());
            self.buf[self.buf_len..self.buf_len + take].copy_from_slice(&data[..take]);
            self.buf_len += take;
            data = &data[take..];
            if self.buf_len == 64 {
                let blk = self.buf;
                Self::compress(&mut self.state, &blk);
                self.buf_len = 0;
            }
        }
        while data.len() >= 64 {
            let mut blk = [0u8; 64];
            blk.copy_from_slice(&data[..64]);
            Self::compress(&mut self.state, &blk);
            data = &data[64..];
        }
        if !data.is_empty() {
            self.buf[..data.len()].copy_from_slice(data);
            self.buf_len = data.len();
        }
    }

    pub(crate) fn finalize(mut self) -> [u8; 32] {
        let bit_len = self.total_len.wrapping_mul(8);
        self.update(&[0x80]);
        if self.buf_len > 56 {
            let zeros = [0u8; 64];
            let pad = 64 - self.buf_len;
            self.update(&zeros[..pad]);
        }
        let zeros = [0u8; 56];
        let pad = 56 - self.buf_len;
        self.update(&zeros[..pad]);
        self.update(&bit_len.to_be_bytes());
        let mut out = [0u8; 32];
        for (i, word) in self.state.iter().enumerate() {
            out[i * 4..i * 4 + 4].copy_from_slice(&word.to_be_bytes());
        }
        out
    }
}

pub(crate) fn sha256_bytes(data: &[u8]) -> [u8; 32] {
    let mut h = PureSha256::new();
    h.update(data);
    h.finalize()
}

pub(crate) fn sha256_file_hex(path: &Path) -> Result<String, String> {
    let mut f = fs::File::open(path).map_err(|e| e.to_string())?;
    let mut h = PureSha256::new();
    let mut buf = [0u8; 65536];
    loop {
        let n = f.read(&mut buf).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        h.update(&buf[..n]);
    }
    let digest = h.finalize();
    let mut hex = String::with_capacity(64);
    for b in digest {
        use std::fmt::Write as _;
        let _ = write!(&mut hex, "{b:02x}");
    }
    Ok(hex)
}

pub(crate) fn ct_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (&x, &y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

/// Verifies a file's SHA-256 against an expected hex string (optional `"sha256:"` prefix).
pub(crate) fn verify_sha256_hex(path: &Path, expected_raw: &str) -> Result<(), String> {
    let cleaned = expected_raw
        .trim()
        .strip_prefix("sha256:")
        .or_else(|| expected_raw.trim().strip_prefix("SHA256:"))
        .unwrap_or(expected_raw.trim())
        .trim()
        .to_ascii_lowercase();
    if cleaned.len() != 64 || !cleaned.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err("Ungültiges SHA-256-Prüfsummenformat.".into());
    }
    let actual = sha256_file_hex(path)?;
    if !ct_eq(actual.as_bytes(), cleaned.as_bytes()) {
        return Err("SHA-256-Prüfsumme stimmt nicht überein – Datei abgelehnt.".into());
    }
    Ok(())
}

fn hmac_sha256(key: &[u8], msg: &[u8]) -> [u8; 32] {
    let mut k_block = [0u8; 64];
    if key.len() > 64 {
        let kh = sha256_bytes(key);
        k_block[..32].copy_from_slice(&kh);
    } else {
        k_block[..key.len()].copy_from_slice(key);
    }
    let mut ipad = [0x36u8; 64];
    let mut opad = [0x5cu8; 64];
    for i in 0..64 {
        ipad[i] ^= k_block[i];
        opad[i] ^= k_block[i];
    }
    let mut inner = PureSha256::new();
    inner.update(&ipad);
    inner.update(msg);
    let inner_hash = inner.finalize();

    let mut outer = PureSha256::new();
    outer.update(&opad);
    outer.update(&inner_hash);
    outer.finalize()
}

fn pbkdf2_hmac_sha256_64(password: &[u8], salt: &[u8], iterations: u32) -> [u8; 64] {
    let mut out = [0u8; 64];
    for block_idx in 1u32..=2u32 {
        let mut msg = Vec::with_capacity(salt.len() + 4);
        msg.extend_from_slice(salt);
        msg.extend_from_slice(&block_idx.to_be_bytes());
        let mut u = hmac_sha256(password, &msg);
        let mut t = u;
        for _ in 1..iterations {
            u = hmac_sha256(password, &u);
            for i in 0..32 {
                t[i] ^= u[i];
            }
        }
        let offset = ((block_idx - 1) * 32) as usize;
        out[offset..offset + 32].copy_from_slice(&t);
    }
    out
}

fn chacha20_quarter_round(s: &mut [u32; 16], a: usize, b: usize, c: usize, d: usize) {
    s[a] = s[a].wrapping_add(s[b]); s[d] = (s[d] ^ s[a]).rotate_left(16);
    s[c] = s[c].wrapping_add(s[d]); s[b] = (s[b] ^ s[c]).rotate_left(12);
    s[a] = s[a].wrapping_add(s[b]); s[d] = (s[d] ^ s[a]).rotate_left(8);
    s[c] = s[c].wrapping_add(s[d]); s[b] = (s[b] ^ s[c]).rotate_left(7);
}

fn chacha20_xor(key: &[u8; 32], nonce: &[u8; 12], mut counter: u32, data: &mut [u8]) {
    let mut base = [0u32; 16];
    base[0] = 0x61707865;
    base[1] = 0x3320646e;
    base[2] = 0x79622d32;
    base[3] = 0x6b206574;
    for i in 0..8 {
        base[4 + i] = u32::from_le_bytes([key[i * 4], key[i * 4 + 1], key[i * 4 + 2], key[i * 4 + 3]]);
    }
    base[13] = u32::from_le_bytes([nonce[0], nonce[1], nonce[2], nonce[3]]);
    base[14] = u32::from_le_bytes([nonce[4], nonce[5], nonce[6], nonce[7]]);
    base[15] = u32::from_le_bytes([nonce[8], nonce[9], nonce[10], nonce[11]]);

    for chunk in data.chunks_mut(64) {
        base[12] = counter;
        counter = counter.wrapping_add(1);
        let mut x = base;
        for _ in 0..10 {
            chacha20_quarter_round(&mut x, 0, 4, 8, 12);
            chacha20_quarter_round(&mut x, 1, 5, 9, 13);
            chacha20_quarter_round(&mut x, 2, 6, 10, 14);
            chacha20_quarter_round(&mut x, 3, 7, 11, 15);
            chacha20_quarter_round(&mut x, 0, 5, 10, 15);
            chacha20_quarter_round(&mut x, 1, 6, 11, 12);
            chacha20_quarter_round(&mut x, 2, 7, 8, 13);
            chacha20_quarter_round(&mut x, 3, 4, 9, 14);
        }
        let mut ks = [0u8; 64];
        for i in 0..16 {
            ks[i * 4..i * 4 + 4].copy_from_slice(&x[i].wrapping_add(base[i]).to_le_bytes());
        }
        for (b, k) in chunk.iter_mut().zip(ks.iter()) {
            *b ^= *k;
        }
    }
}

const VAULT_MAGIC: &[u8; 8] = b"MKVAULT1";
const VAULT_VERSION: u8 = 1;
const VAULT_PBKDF2_ITERS: u32 = 100_000;
const VAULT_MAX_UNZIPPED: usize = 512 * 1024 * 1024;
const VAULT_MAX_ENTRIES: usize = 10_000;

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VaultRestoreResult {
    pub data_json: String,
    pub media_count: usize,
}

/// Builds a passphrase-protected `.merkora-vault` archive containing `merkora-lernstand.json`
/// (with sensitive API keys stripped) and all `Medien/` files.
pub fn build_vault_bytes(passphrase: &str, override_json: Option<&str>) -> Result<Vec<u8>, String> {
    if passphrase.chars().count() < 4 {
        return Err("Bitte wähle ein Passwort mit mindestens 4 Zeichen.".into());
    }
    let raw_json = match override_json {
        Some(s) if s.len() >= 10 => s.to_string(),
        _ => load().ok_or("Es gibt noch keinen gespeicherten Lernstand.")?,
    };
    let safe_json = strip_sensitive_keys(&raw_json);

    let mut zip_buf = std::io::Cursor::new(Vec::new());
    {
        let mut zw = zip::ZipWriter::new(&mut zip_buf);
        let deflated = zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
        let stored = zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Stored);

        zw.start_file("merkora-lernstand.json", deflated).map_err(|e| e.to_string())?;
        zw.write_all(safe_json.as_bytes()).map_err(|e| e.to_string())?;

        if let Ok(types_bytes) = fs::read(types_file()) {
            zw.start_file("Medien/typen.json", deflated).map_err(|e| e.to_string())?;
            zw.write_all(&types_bytes).map_err(|e| e.to_string())?;
        }

        let mdir = media_dir();
        for id in media_keys() {
            if let Ok(bytes) = fs::read(mdir.join(&id)) {
                zw.start_file(format!("Medien/{id}"), stored).map_err(|e| e.to_string())?;
                zw.write_all(&bytes).map_err(|e| e.to_string())?;
            }
        }
        zw.finish().map_err(|e| e.to_string())?;
    }

    let mut ciphertext = zip_buf.into_inner();
    let salt = uuid::Uuid::new_v4().into_bytes();
    let nonce_full = uuid::Uuid::new_v4().into_bytes();
    let mut nonce = [0u8; 12];
    nonce.copy_from_slice(&nonce_full[..12]);

    let key_mat = pbkdf2_hmac_sha256_64(passphrase.as_bytes(), &salt, VAULT_PBKDF2_ITERS);
    let mut enc_key = [0u8; 32];
    let mut mac_key = [0u8; 32];
    enc_key.copy_from_slice(&key_mat[..32]);
    mac_key.copy_from_slice(&key_mat[32..64]);

    chacha20_xor(&enc_key, &nonce, 1, &mut ciphertext);

    let mut out = Vec::with_capacity(8 + 1 + 16 + 12 + ciphertext.len() + 32);
    out.extend_from_slice(VAULT_MAGIC);
    out.push(VAULT_VERSION);
    out.extend_from_slice(&salt);
    out.extend_from_slice(&nonce);
    out.extend_from_slice(&ciphertext);
    let tag = hmac_sha256(&mac_key, &out);
    out.extend_from_slice(&tag);
    Ok(out)
}

/// Decrypts & verifies a `.merkora-vault` file, restores all `Medien/` files cleanly,
/// and returns the restored learning-state JSON + restored media count.
pub fn restore_vault_bytes(passphrase: &str, vault_bytes: &[u8]) -> Result<VaultRestoreResult, String> {
    if passphrase.is_empty() {
        return Err("Bitte das Vault-Passwort eingeben.".into());
    }
    const HEADER_LEN: usize = 8 + 1 + 16 + 12;
    if vault_bytes.len() < HEADER_LEN + 32 {
        return Err("Ungültige oder beschädigte .merkora-vault-Datei.".into());
    }
    if &vault_bytes[..8] != VAULT_MAGIC || vault_bytes[8] != VAULT_VERSION {
        return Err("Diese Datei ist keine unterstützte .merkora-vault-Sicherung.".into());
    }
    let body = &vault_bytes[..vault_bytes.len() - 32];
    let provided_tag = &vault_bytes[vault_bytes.len() - 32..];
    let salt = &vault_bytes[9..25];
    let mut nonce = [0u8; 12];
    nonce.copy_from_slice(&vault_bytes[25..37]);

    let key_mat = pbkdf2_hmac_sha256_64(passphrase.as_bytes(), salt, VAULT_PBKDF2_ITERS);
    let mut enc_key = [0u8; 32];
    let mut mac_key = [0u8; 32];
    enc_key.copy_from_slice(&key_mat[..32]);
    mac_key.copy_from_slice(&key_mat[32..64]);

    let expected_tag = hmac_sha256(&mac_key, body);
    if !ct_eq(provided_tag, &expected_tag) {
        return Err("Falsches Passwort oder beschädigte Vault-Datei.".into());
    }

    let mut plain = vault_bytes[HEADER_LEN..vault_bytes.len() - 32].to_vec();
    chacha20_xor(&enc_key, &nonce, 1, &mut plain);

    let mut archive = zip::ZipArchive::new(std::io::Cursor::new(plain))
        .map_err(|_| "Entschlüsselte Vault-Datei ist kein gültiges Archiv.".to_string())?;
    if archive.len() > VAULT_MAX_ENTRIES {
        return Err("Vault-Archiv enthält zu viele Einträge.".into());
    }

    let mut total_read = 0usize;
    let mut data_json: Option<String> = None;
    let mut restored_types: HashMap<String, String> = HashMap::new();
    let mut media_items: Vec<(String, Vec<u8>)> = Vec::new();

    for i in 0..archive.len() {
        let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
        let name = entry.name().to_string();
        let remaining = VAULT_MAX_UNZIPPED.saturating_sub(total_read);
        let mut buf = Vec::new();
        let mut limited = (&mut entry).take((remaining + 1) as u64);
        limited.read_to_end(&mut buf).map_err(|e| e.to_string())?;
        if buf.len() > remaining {
            return Err("Vault-Archiv überschreitet das Sicherheitslimit.".into());
        }
        total_read += buf.len();

        if name == "merkora-lernstand.json" {
            let text = String::from_utf8(buf).map_err(|_| "Lernstand im Vault ist kein gültiges UTF-8.".to_string())?;
            serde_json::from_str::<serde_json::Value>(&text)
                .map_err(|_| "Lernstand im Vault ist kein gültiges JSON.".to_string())?;
            data_json = Some(text);
        } else if name == "Medien/typen.json" {
            if let Ok(m) = serde_json::from_slice::<HashMap<String, String>>(&buf) {
                restored_types = m;
            }
        } else if let Some(id) = name.strip_prefix("Medien/") {
            if let Some(valid_id) = safe_id(id) {
                media_items.push((valid_id.to_string(), buf));
            }
        }
    }

    let data_json = data_json.ok_or("Im Vault wurde kein merkora-lernstand.json gefunden.")?;
    let mdir = media_dir();
    let media_count = media_items.len();
    if media_count > 0 {
        fs::create_dir_all(&mdir).map_err(|e| e.to_string())?;
        let mut type_updates = Vec::with_capacity(media_count);
        for (id, bytes) in media_items {
            let mime = restored_types
                .get(&id)
                .cloned()
                .unwrap_or_else(|| sniff(&bytes).to_string());
            write_atomic(&mdir.join(&id), &bytes).map_err(|e| e.to_string())?;
            type_updates.push((id, mime));
        }
        with_types(|m| {
            m.extend(type_updates);
            save_types(m);
        });
    }

    Ok(VaultRestoreResult { data_json, media_count })
}

// ---------- media ----------
fn safe_id(id: &str) -> Option<&str> {
    (!id.is_empty() && id.len() <= 80 && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')).then_some(id)
}

fn types_file() -> PathBuf {
    media_dir().join("typen.json")
}
static TYPES: Lazy<Mutex<Option<HashMap<String, String>>>> = Lazy::new(|| Mutex::new(None));

fn with_types<T>(f: impl FnOnce(&mut HashMap<String, String>) -> T) -> T {
    let mut g = TYPES.lock().unwrap_or_else(|e| e.into_inner());
    if g.is_none() {
        let m = fs::read(types_file()).ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_default();
        *g = Some(m);
    }
    f(g.as_mut().unwrap())
}
fn save_types(m: &HashMap<String, String>) {
    if let Ok(b) = serde_json::to_vec(m) {
        let _ = write_atomic(&types_file(), &b);
    }
}

pub fn mime_from_name(name: &str) -> &'static str {
    let ext = name.rsplit('.').next().unwrap_or("").to_lowercase();
    match ext.as_str() {
        "jpg" | "jpeg" => "image/jpeg",
        "png" => "image/png",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "svg" => "image/svg+xml",
        "bmp" => "image/bmp",
        "avif" => "image/avif",
        "ico" => "image/x-icon",
        "tif" | "tiff" => "image/tiff",
        "mp3" => "audio/mpeg",
        "ogg" | "oga" | "opus" => "audio/ogg",
        "wav" => "audio/wav",
        "m4a" => "audio/mp4",
        "aac" => "audio/aac",
        "flac" => "audio/flac",
        "mp4" => "video/mp4",
        "webm" => "video/webm",
        "ttf" => "font/ttf",
        "otf" => "font/otf",
        "woff" => "font/woff",
        "woff2" => "font/woff2",
        "css" => "text/css",
        "pdf" => "application/pdf",
        _ => "application/octet-stream",
    }
}

/// Guesses the type from the first bytes when the name does not tell.
pub(crate) fn sniff(bytes: &[u8]) -> &'static str {
    let starts = |p: &[u8]| bytes.len() >= p.len() && &bytes[..p.len()] == p;
    if starts(&[0x89, b'P', b'N', b'G']) {
        "image/png"
    } else if starts(&[0xff, 0xd8, 0xff]) {
        "image/jpeg"
    } else if starts(b"GIF8") {
        "image/gif"
    } else if bytes.len() > 12 && &bytes[..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
        "image/webp"
    } else if bytes.len() > 12 && &bytes[..4] == b"RIFF" && &bytes[8..12] == b"WAVE" {
        "audio/wav"
    } else if starts(b"%PDF") {
        "application/pdf"
    } else if bytes.len() >= 12 && &bytes[4..8] == b"ftyp" {
        match &bytes[8..12] {
            b"M4A " | b"M4B " | b"M4P " => "audio/mp4",
            _ => "video/mp4",
        }
    } else if starts(b"fLaC") {
        "audio/flac"
    } else if starts(b"wOF2") {
        "font/woff2"
    } else if starts(&[0x1a, 0x45, 0xdf, 0xa3]) {
        "video/webm"
    } else if starts(b"ID3") || starts(&[0xff, 0xfb]) || starts(&[0xff, 0xf3]) {
        "audio/mpeg"
    } else if starts(b"OggS") {
        "audio/ogg"
    } else if starts(b"<svg") || starts(b"<?xml") {
        "image/svg+xml"
    } else {
        "application/octet-stream"
    }
}

pub fn media_put(id: &str, name: &str, mime: &str, bytes: &[u8]) -> Result<(), String> {
    let id = safe_id(id).ok_or("ungültige Medien-ID")?;
    let mut mime = if mime.is_empty() || mime == "application/octet-stream" { mime_from_name(name) } else { mime };
    if mime == "application/octet-stream" {
        mime = sniff(bytes);
    }
    write_atomic(&media_dir().join(id), bytes).map_err(|e| e.to_string())?;
    let mime = mime.to_string();
    with_types(|m| {
        m.insert(id.to_string(), mime);
        save_types(m);
    });
    Ok(())
}

/// Stores many files and writes the type list only once.
pub fn media_put_many(items: Vec<(String, String, Vec<u8>)>) -> Result<usize, String> {
    let dir = media_dir();
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let mut types = vec![];
    for (id, name, bytes) in &items {
        let Some(id) = safe_id(id) else { continue };
        let mut mime = mime_from_name(name);
        if mime == "application/octet-stream" {
            mime = sniff(bytes);
        }
        fs::write(dir.join(id), bytes).map_err(|e| e.to_string())?;
        types.push((id.to_string(), mime.to_string()));
    }
    let n = types.len();
    with_types(|m| {
        m.extend(types);
        save_types(m);
    });
    Ok(n)
}

pub fn flush_types() {
    with_types(|m| save_types(m));
}

pub fn media_get(id: &str) -> Option<(Vec<u8>, String)> {
    let id = safe_id(id)?;
    let bytes = fs::read(media_dir().join(id)).ok()?;
    let mime = with_types(|m| m.get(id).cloned()).unwrap_or_else(|| sniff(&bytes).to_string());
    Some((bytes, mime))
}

pub fn media_keys() -> Vec<String> {
    fs::read_dir(media_dir())
        .map(|rd| {
            rd.flatten()
                .map(|e| e.file_name().to_string_lossy().into_owned())
                .filter(|n| safe_id(n).is_some())
                .collect()
        })
        .unwrap_or_default()
}

pub fn media_delete(ids: &[String]) {
    let dir = media_dir();
    for id in ids {
        if let Some(id) = safe_id(id) {
            let _ = fs::remove_file(dir.join(id));
        }
    }
    with_types(|m| {
        for id in ids {
            m.remove(id);
        }
        save_types(m);
    });
}

#[cfg(test)]
mod storage_security_tests {
    use super::*;

    #[test]
    fn pure_sha256_matches_nist_vectors() {
        let to_hex = |b: [u8; 32]| b.iter().map(|x| format!("{x:02x}")).collect::<String>();
        assert_eq!(
            to_hex(sha256_bytes(b"")),
            "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        );
        assert_eq!(
            to_hex(sha256_bytes(b"abc")),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn strip_sensitive_keys_removes_api_keys_and_preserves_data() {
        let raw = r#"{"decks":[{"id":"d1"}],"trading":{"cash":1000,"finnhubKey":"secret-fh"},"settings":{"apiKey":"sk-123","theme":"dark"}}"#;
        let clean = strip_sensitive_keys(raw);
        let parsed: serde_json::Value = serde_json::from_str(&clean).unwrap();
        assert!(parsed["trading"].get("finnhubKey").is_none());
        assert_eq!(parsed["trading"]["cash"], 1000);
        assert!(parsed["settings"].get("apiKey").is_none());
        assert_eq!(parsed["settings"]["theme"], "dark");
        assert_eq!(parsed["decks"][0]["id"], "d1");
    }

    #[test]
    fn forbidden_system_dirs_blocked() {
        #[cfg(windows)]
        {
            assert!(is_forbidden_system_dir(Path::new(r"C:\")));
            assert!(is_forbidden_system_dir(Path::new(r"C:\Windows")));
            assert!(is_forbidden_system_dir(Path::new(r"C:\Windows\System32")));
            assert!(is_forbidden_system_dir(Path::new(r"C:\Program Files\App")));
            assert!(!is_forbidden_system_dir(Path::new(r"C:\Users\Jan\Documents\Backups")));
        }
        #[cfg(not(windows))]
        {
            assert!(is_forbidden_system_dir(Path::new("/")));
            assert!(is_forbidden_system_dir(Path::new("/etc")));
            assert!(!is_forbidden_system_dir(Path::new("/home/jan/Backups")));
        }
    }

    #[test]
    fn vault_encrypt_decrypt_roundtrip_and_tamper_rejection() {
        let dir = std::env::temp_dir().join(format!("merkora-vault-test-{}", uuid::Uuid::new_v4().simple()));
        fs::create_dir_all(&dir).unwrap();
        let prev = std::env::var_os("MERKORA_DATA_DIR");
        std::env::set_var("MERKORA_DATA_DIR", &dir);

        let sample_json = r#"{"decks":[{"id":"d1"}],"trading":{"finnhubKey":"must-strip","cash":500}}"#;
        media_put("img1", "photo.png", "image/png", &[0x89, b'P', b'N', b'G', 1, 2, 3, 4]).unwrap();

        let vault = build_vault_bytes("super-secret-pass", Some(sample_json)).expect("build vault");
        assert!(vault.starts_with(VAULT_MAGIC));

        // Wrong passphrase must fail cleanly
        assert!(restore_vault_bytes("wrong-pass", &vault).is_err());

        // Tampered ciphertext must fail HMAC check
        let mut tampered = vault.clone();
        let mid = tampered.len() / 2;
        tampered[mid] ^= 0xFF;
        assert!(restore_vault_bytes("super-secret-pass", &tampered).is_err());

        // Delete media locally and restore from vault
        media_delete(&["img1".to_string()]);
        assert!(media_get("img1").is_none());

        let restored = restore_vault_bytes("super-secret-pass", &vault).expect("restore vault");
        assert_eq!(restored.media_count, 1);
        let parsed: serde_json::Value = serde_json::from_str(&restored.data_json).unwrap();
        assert!(parsed["trading"].get("finnhubKey").is_none());
        assert_eq!(parsed["trading"]["cash"], 500);
        let (bytes, mime) = media_get("img1").expect("media restored");
        assert_eq!(mime, "image/png");
        assert_eq!(bytes, vec![0x89, b'P', b'N', b'G', 1, 2, 3, 4]);

        match prev {
            Some(v) => std::env::set_var("MERKORA_DATA_DIR", v),
            None => std::env::remove_var("MERKORA_DATA_DIR"),
        }
        let _ = fs::remove_dir_all(&dir);
    }
}
