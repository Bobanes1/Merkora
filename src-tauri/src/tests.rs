//! Comprehensive unit tests for Merkora backend bug & security fixes
//! (BUG-03, BUG-04, BUG-09, SEC-03, SEC-04, SEC-05, SEC-06, SEC-07, SEC-10).

use super::*;
use std::io::{Cursor, Read, Write};
use std::net::TcpStream;
use std::sync::atomic::Ordering;
use std::sync::{Arc, Mutex};
use std::time::Duration;

static DATA_DIR_LOCK: Lazy<Mutex<()>> = Lazy::new(|| Mutex::new(()));

fn unique_temp_dir(prefix: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("{prefix}-{}", uuid::Uuid::new_v4().simple()));
    std::fs::create_dir_all(&dir).expect("create temp dir");
    dir
}

// ---------- BUG-03: write_atomic & concurrent save ----------
#[test]
fn bug03_write_atomic_and_concurrent_save_never_corrupt() {
    let dir = unique_temp_dir("merkora-bug03-atomic");
    let target = dir.join("merkora-lernstand.json");

    // 1. Concurrent write_atomic calls on the same target must use unique temp filenames and produce valid JSON.
    let handles: Vec<_> = (0..12)
        .map(|i| {
            let t = target.clone();
            std::thread::spawn(move || {
                for j in 0..10 {
                    let payload = format!(r#"{{"version":2,"worker":{i},"step":{j},"pad":"{}"}}"#, "x".repeat(256));
                    storage::write_atomic(&t, payload.as_bytes()).expect("write_atomic should succeed");
                }
            })
        })
        .collect();
    for h in handles {
        h.join().expect("thread finished");
    }
    let final_text = std::fs::read_to_string(&target).expect("read final file");
    let parsed: serde_json::Value = serde_json::from_str(&final_text).expect("final file must be valid JSON");
    assert_eq!(parsed["version"], 2);

    // 2. Concurrent storage::save() calls serialized by SAVE_LOCK must not collide or leave stray .tmp files.
    {
        let _guard = DATA_DIR_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        let prev = std::env::var_os("MERKORA_DATA_DIR");
        let save_dir = unique_temp_dir("merkora-bug03-save");
        std::env::set_var("MERKORA_DATA_DIR", &save_dir);

        let save_handles: Vec<_> = (0..8)
            .map(|i| {
                std::thread::spawn(move || {
                    for j in 0..8 {
                        let json = format!(r#"{{"version":2,"t":{i},"n":{j},"decks":[]}}"#);
                        storage::save(&json).expect("concurrent save should succeed");
                    }
                })
            })
            .collect();
        for h in save_handles {
            h.join().expect("save thread finished");
        }
        let saved = storage::load().expect("saved data readable");
        let parsed_save: serde_json::Value = serde_json::from_str(&saved).expect("saved JSON valid");
        assert_eq!(parsed_save["version"], 2);

        let stray_tmps: Vec<_> = std::fs::read_dir(&save_dir)
            .unwrap()
            .flatten()
            .filter(|e| e.file_name().to_string_lossy().contains(".tmp."))
            .collect();
        assert!(stray_tmps.is_empty(), "expected no leftover .tmp.* files, found: {stray_tmps:?}");

        match prev {
            Some(v) => std::env::set_var("MERKORA_DATA_DIR", v),
            None => std::env::remove_var("MERKORA_DATA_DIR"),
        }
        let _ = std::fs::remove_dir_all(&save_dir);
    }

    let _ = std::fs::remove_dir_all(&dir);
}

// ---------- BUG-04: FetchReq camelCase deserialization ----------
#[test]
fn bug04_fetch_req_deserializes_camel_case_fields() {
    let json = r#"{
        "url": "https://api.openai.com/v1/chat/completions",
        "method": "POST",
        "headers": { "Authorization": "Bearer test" },
        "body": "{}",
        "timeoutSecs": 45,
        "requestId": "req-42"
    }"#;
    let req: FetchReq = serde_json::from_str(json).expect("deserialize camelCase FetchReq");
    assert_eq!(req.url, "https://api.openai.com/v1/chat/completions");
    assert_eq!(req.method.as_deref(), Some("POST"));
    assert_eq!(req.timeout_secs, Some(45));
    assert_eq!(req.request_id.as_deref(), Some("req-42"));
}

// ---------- BUG-09: sniff() formats + media_put persists typen.json ----------
#[test]
fn bug09_sniff_detects_pdf_mp4_m4a_flac_woff2_webm_and_media_put_persists_types() {
    assert_eq!(storage::sniff(b"%PDF-1.7\n..."), "application/pdf");
    assert_eq!(storage::sniff(b"\x00\x00\x00\x18ftypisom\x00\x00\x02\x00"), "video/mp4");
    assert_eq!(storage::sniff(b"\x00\x00\x00\x20ftypM4A \x00\x00\x00\x00"), "audio/mp4");
    assert_eq!(storage::sniff(b"fLaC\x00\x00\x00\x22"), "audio/flac");
    assert_eq!(storage::sniff(b"wOF2\x00\x01\x00\x00"), "font/woff2");
    assert_eq!(storage::sniff(&[0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42]), "video/webm");
    assert_eq!(storage::mime_from_name("skript.pdf"), "application/pdf");

    let _guard = DATA_DIR_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    let prev = std::env::var_os("MERKORA_DATA_DIR");
    let dir = unique_temp_dir("merkora-bug09-media");
    std::env::set_var("MERKORA_DATA_DIR", &dir);

    let pdf_bytes = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\n";
    storage::media_put("pdf_test_id", "unknown", "", pdf_bytes).expect("media_put should succeed");

    // Verify typen.json was immediately written to disk (survives Android process kill without flush_types).
    let types_raw = std::fs::read_to_string(dir.join("Medien").join("typen.json"))
        .expect("typen.json must be persisted immediately by media_put");
    let types_map: HashMap<String, String> = serde_json::from_str(&types_raw).expect("valid typen.json");
    assert_eq!(types_map.get("pdf_test_id").map(String::as_str), Some("application/pdf"));

    match prev {
        Some(v) => std::env::set_var("MERKORA_DATA_DIR", v),
        None => std::env::remove_var("MERKORA_DATA_DIR"),
    }
    let _ = std::fs::remove_dir_all(&dir);
}

// ---------- SEC-03: SAFE_OPEN_EXTS allowlist + UNC & URI scheme validation ----------
#[test]
fn sec03_safe_open_extensions_and_launch_target_validation() {
    for allowed in [
        "slides.pdf",
        "notes.DOCX",
        "deck.pptx",
        "photo.png",
        "scan.jpeg",
        "clip.mp4",
        "audio.mp3",
        "voice.m4a",
        "table.csv",
        "readme.md",
    ] {
        assert!(is_safe_open_path(Path::new(allowed)), "expected {allowed} to be allowed");
    }

    for blocked in [
        "malware.exe",
        "script.bat",
        "run.cmd",
        "evil.ps1",
        "macro.vbs",
        "shortcut.lnk",
        "installer.msi",
        "payload.sh",
        "bundle.app",
        "xss.svg",
        "page.html",
        "noext",
    ] {
        assert!(!is_safe_open_path(Path::new(blocked)), "expected {blocked} to be blocked");
    }

    // UNC paths must be rejected
    assert!(validate_launch_target(r"\\evil-server\share\payload.exe").is_err());
    assert!(validate_launch_target("//evil-server/share/payload.exe").is_err());

    // Dangerous URI schemes must be rejected
    for bad_uri in [
        "javascript:alert(1)",
        "data:text/html,hi",
        "vbscript:msgbox(1)",
        "file:///C:/Windows/System32/calc.exe",
        "http://example.com",
        "https://example.com",
        "ms-msdt:/id",
        "search-ms:query=foo",
    ] {
        assert!(validate_launch_target(bad_uri).is_err(), "expected {bad_uri} to be rejected");
    }

    // Explicitly allowlisted app URI schemes must pass
    for good_uri in [
        "calculator:",
        "obsidian://open?vault=Uni",
        "onenote:",
        "spotify:track:123",
        "vscode://file/tmp/a.rs",
        "ms-settings:display",
        "mailto:test@example.com",
    ] {
        assert_eq!(
            validate_launch_target(good_uri),
            Ok(LaunchTarget::AllowedUri(good_uri.to_string())),
            "expected {good_uri} to be allowed"
        );
    }

    // Standard local paths are accepted as LocalPath
    assert_eq!(
        validate_launch_target(r"C:\Program Files\App\app.exe"),
        Ok(LaunchTarget::LocalPath(r"C:\Program Files\App\app.exe".to_string()))
    );
}

// ---------- SEC-04: ApprovedPaths server-side allowlist ----------
#[test]
fn sec04_approved_paths_blocks_unapproved_and_traversal() {
    let approved_dir = unique_temp_dir("merkora-sec04-approved");
    let secret_dir = unique_temp_dir("merkora-sec04-secret");
    let allowed_file = approved_dir.join("vorlesung.pdf");
    let secret_file = secret_dir.join("geheim.txt");
    std::fs::write(&allowed_file, b"%PDF-1.4").unwrap();
    std::fs::write(&secret_file, b"secret").unwrap();

    let state = ApprovedPaths::in_memory();

    // Before approval: everything rejected
    assert!(state.check_dir(&approved_dir).is_err());
    assert!(state.check_path_within_approved_dir(&allowed_file).is_err());
    assert!(state.check_file(&allowed_file).is_err());

    // Approve approved_dir
    state.approve_dir(&approved_dir).expect("approve dir");
    assert!(state.check_dir(&approved_dir).is_ok());
    assert!(state.check_path_within_approved_dir(&allowed_file).is_ok());
    assert!(state.check_file(&allowed_file).is_ok());

    // Unapproved sibling folder and file remain blocked (even via .. traversal)
    assert!(state.check_dir(&secret_dir).is_err());
    assert!(state.check_path_within_approved_dir(&secret_file).is_err());
    let traversal = approved_dir
        .join("..")
        .join(secret_dir.file_name().unwrap())
        .join("geheim.txt");
    assert!(state.check_path_within_approved_dir(&traversal).is_err());
    assert!(state.check_file(&secret_file).is_err());

    // Approving a single file allows only that file, not its directory
    state.approve_file(&secret_file).expect("approve single file");
    assert!(state.check_file(&secret_file).is_ok());
    assert!(state.check_dir(&secret_dir).is_err());

    let _ = std::fs::remove_dir_all(&approved_dir);
    let _ = std::fs::remove_dir_all(&secret_dir);
}

// ---------- SEC-05: LAN sync CSPRNG PIN, lockout after 5 failures & no ACAO: * ----------
#[test]
fn sec05_lan_sync_pin_entropy_lockout_and_no_wildcard_cors() {
    let mut pins = HashSet::new();
    for _ in 0..16 {
        let p = lan_sync::generate_pin();
        assert_eq!(p.len(), 6);
        assert!(p.chars().all(|c| c.is_ascii_digit()));
        pins.insert(p);
    }
    assert!(pins.len() > 1, "CSPRNG PINs should not all collide");

    let srv = lan_sync::spawn_server(
        "127.0.0.1:0",
        "127.0.0.1".into(),
        "987654".into(),
        r#"{"ok":true}"#.into(),
        Arc::new(|| {}),
    )
    .expect("spawn server");
    let port = srv.info.port;

    let roundtrip = |req: &str| -> String {
        let mut s = TcpStream::connect(("127.0.0.1", port)).expect("connect");
        s.set_read_timeout(Some(Duration::from_secs(2))).ok();
        s.write_all(req.as_bytes()).expect("write");
        let mut resp = String::new();
        let _ = s.read_to_string(&mut resp);
        resp
    };

    // Ping must NOT include Access-Control-Allow-Origin: *
    let ping = roundtrip(&format!("GET /sync/ping HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n"));
    assert!(ping.contains("200 OK"), "ping={ping}");
    assert!(
        !ping.to_ascii_lowercase().contains("access-control-allow-origin"),
        "wildcard CORS must be removed: {ping}"
    );

    // 4 wrong PIN attempts return 401; 5th attempt returns 429 and stops the server
    for attempt in 1..=4 {
        let r = roundtrip(&format!(
            "GET /sync/state HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nX-Merkora-Pin: 00000{attempt}\r\nConnection: close\r\n\r\n"
        ));
        assert!(r.contains("401"), "attempt {attempt} expected 401, got: {r}");
    }
    let fifth = roundtrip(&format!(
        "GET /sync/state HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nX-Merkora-Pin: 000005\r\nConnection: close\r\n\r\n"
    ));
    assert!(fifth.contains("429"), "5th failed attempt expected 429 lockout, got: {fifth}");
    assert!(srv.stop.load(Ordering::SeqCst), "server stop flag must be set on lockout");
}

// ---------- SEC-06: http_fetch scheme validation & SSRF redirect guard ----------
#[test]
fn sec06_http_fetch_scheme_and_redirect_ssrf_guards() {
    assert!(validate_fetch_url("https://api.openai.com/v1/models").is_ok());
    assert!(validate_fetch_url("http://127.0.0.1:11434/v1/models").is_ok());
    assert!(validate_fetch_url("file:///etc/passwd").is_err());
    assert!(validate_fetch_url("ftp://example.com/file").is_err());
    assert!(validate_fetch_url("javascript:alert(1)").is_err());

    // Private/local host detection
    for local in [
        "localhost",
        "foo.localhost",
        "127.0.0.1",
        "10.0.0.5",
        "172.16.0.1",
        "192.168.1.20",
        "169.254.169.254",
        "100.64.0.1",
        "[::1]",
        "::1",
        "fc00::1",
        "fe80::1",
        "::ffff:127.0.0.1",
    ] {
        assert!(is_private_or_local_host(local), "expected {local} to be private/local");
    }
    assert!(!is_private_or_local_host("8.8.8.8"));
    assert!(!is_private_or_local_host("api.openai.com"));

    // Public origin redirecting to private/loopback/metadata IP is blocked
    for target in [
        "http://127.0.0.1:47318/dashboard",
        "http://localhost:8080/admin",
        "http://169.254.169.254/latest/meta-data/",
        "http://192.168.1.1/",
        "http://[::1]:47318/",
        "file:///C:/Windows/win.ini",
    ] {
        let u = reqwest::Url::parse(target).unwrap();
        assert!(validate_redirect_url(true, &u).is_err(), "redirect to {target} should be blocked");
    }

    // Local origin redirecting locally stays allowed (e.g. local AI / LAN sync)
    let local_next = reqwest::Url::parse("http://127.0.0.1:11434/v1/chat").unwrap();
    assert!(validate_redirect_url(false, &local_next).is_ok());

    // Public origin redirecting to public IP stays allowed
    let public_next = reqwest::Url::parse("https://1.1.1.1/dns-query").unwrap();
    assert!(validate_redirect_url(true, &public_next).is_ok());
}

// ---------- SEC-07: normalize_hf_gguf_url rejects http:// + SHA-256 verifier ----------
#[test]
fn sec07_hf_gguf_rejects_http_and_sha256_verifier_works() {
    assert!(local_ai::normalize_hf_gguf_url("http://huggingface.co/org/repo/resolve/main/model.gguf").is_err());
    assert!(local_ai::normalize_hf_gguf_url("http://example.com/model.gguf").is_err());
    assert!(local_ai::normalize_hf_gguf_url("https://huggingface.co/org/repo/resolve/main/model.gguf").is_ok());

    #[cfg(desktop)]
    {
        let dir = unique_temp_dir("merkora-sec07-sha256");
        let file = dir.join("test.bin");
        std::fs::write(&file, b"merkora-sha256-test").unwrap();
        // SHA-256("merkora-sha256-test")
        use sha2::Digest;
        let expected = format!("sha256:{:x}", sha2::Sha256::digest(b"merkora-sha256-test"));
        assert!(java_setup::verify_sha256_digest(&file, &expected).is_ok());
        assert!(java_setup::verify_sha256_digest(&file, "sha256:0000000000000000000000000000000000000000000000000000000000000000").is_err());
        assert!(java_setup::verify_sha256_digest(&file, "not-a-valid-hex").is_err());
        let _ = std::fs::remove_dir_all(&dir);
    }
}

// ---------- SEC-10: anki ZIP/Zstd decompression size cap & server Host header validation ----------
#[test]
fn sec10_anki_decompression_caps_and_server_host_validation() {
    // 1. Zstd bomb / oversized stream must be rejected at the limit
    let big_plain = vec![b'A'; 1024 * 64]; // 64 KiB highly compressible
    let compressed = zstd::stream::encode_all(Cursor::new(&big_plain), 3).expect("zstd encode");
    assert!(compressed.len() < 1024, "test payload should compress tightly");
    assert!(anki::maybe_unzstd_limited(compressed.clone(), 4096).is_err());
    let ok = anki::maybe_unzstd_limited(compressed, 128 * 1024).expect("under limit should pass");
    assert_eq!(ok.len(), big_plain.len());

    // 2. ZIP entry exceeding limit must return None from read_entry_limited
    let mut zip_buf = Cursor::new(Vec::new());
    {
        let mut zw = zip::ZipWriter::new(&mut zip_buf);
        let opts = zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
        zw.start_file("bomb.bin", opts).unwrap();
        zw.write_all(&big_plain).unwrap();
        zw.finish().unwrap();
    }
    let bytes = zip_buf.into_inner();
    let mut archive = zip::ZipArchive::new(Cursor::new(bytes.as_slice())).unwrap();
    assert!(anki::read_entry_limited(&mut archive, "bomb.bin", 4096).is_none());
    let ok_zip = anki::read_entry_limited(&mut archive, "bomb.bin", 128 * 1024).expect("under limit should pass");
    assert_eq!(ok_zip.len(), big_plain.len());

    // 3. Server Host header validation blocks DNS rebinding
    for good in ["localhost", "localhost:47318", "127.0.0.1", "127.0.0.1:47318", "[::1]", "[::1]:47318"] {
        assert!(server::is_allowed_host(good), "expected Host {good} to be allowed");
    }
    for bad in [
        "",
        "evil.com",
        "evil.com:47318",
        "localhost.evil.com:47318",
        "127.0.0.1.evil.com",
        "localhost:abc",
        "192.168.1.5:47318",
    ] {
        assert!(!server::is_allowed_host(bad), "expected Host {bad} to be rejected");
    }
}
