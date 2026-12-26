use base64::Engine;
use serde::{Deserialize, Serialize};
use std::collections::VecDeque;
use std::io::Read;
use std::net::UdpSocket;
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tiny_http::{Header, Method, Response, Server, StatusCode};

pub(crate) const MAX_FAILED_PIN_ATTEMPTS: u32 = 5;
pub(crate) const IDLE_TIMEOUT: Duration = Duration::from_secs(30 * 60);
const MAX_QUEUED_SNAPS: usize = 32;
const MAX_SNAP_BODY_BYTES: u64 = 20 * 1024 * 1024;

#[derive(Debug, Clone, Serialize)]
pub struct LanSyncInfo {
    pub url: String,
    pub ip: String,
    pub port: u16,
    pub pin: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LanSnap {
    pub id: String,
    #[serde(default)]
    pub deck_id: Option<String>,
    pub mime: String,
    pub data_base64: String,
    #[serde(default)]
    pub caption: Option<String>,
    pub received_at: u64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SnapUpload {
    #[serde(default)]
    deck_id: Option<String>,
    mime: String,
    data_base64: String,
    #[serde(default)]
    caption: Option<String>,
}

struct LanHandle {
    info: LanSyncInfo,
    stop: Arc<AtomicBool>,
    payload: Arc<Mutex<String>>,
    incoming: Arc<Mutex<Option<String>>>,
    snaps: Arc<Mutex<VecDeque<LanSnap>>>,
}

static LAN_SERVER: Mutex<Option<LanHandle>> = Mutex::new(None);

fn detect_lan_ip() -> String {
    if let Ok(sock) = UdpSocket::bind("0.0.0.0:0") {
        if sock.connect("8.8.8.8:80").is_ok() {
            if let Ok(addr) = sock.local_addr() {
                let ip = addr.ip();
                if !ip.is_loopback() && ip.is_ipv4() {
                    return ip.to_string();
                }
            }
        }
    }
    "127.0.0.1".to_string()
}

pub fn generate_pin() -> String {
    // OS CSPRNG via uuid v4 (getrandom) with rejection sampling for uniform 6-digit distribution.
    const LIMIT: u32 = u32::MAX - (u32::MAX % 1_000_000);
    loop {
        let bytes = uuid::Uuid::new_v4().into_bytes();
        for chunk in bytes.chunks_exact(4) {
            let n = u32::from_be_bytes([chunk[0], chunk[1], chunk[2], chunk[3]]);
            if n < LIMIT {
                return format!("{:06}", n % 1_000_000);
            }
        }
    }
}

pub fn check_pin(expected: &str, provided: Option<&str>) -> bool {
    let Some(p) = provided else {
        return false;
    };
    let a = expected.as_bytes();
    let b = p.trim().as_bytes();
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (&x, &y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

pub(crate) fn is_allowed_lan_origin(origin: &str) -> bool {
    let clean = origin.trim();
    if clean.is_empty() || clean.chars().any(|c| c.is_control()) {
        return false;
    }
    if matches!(
        clean.to_ascii_lowercase().as_str(),
        "tauri://localhost" | "https://tauri.localhost" | "http://tauri.localhost"
    ) {
        return true;
    }
    let Ok(parsed) = reqwest::Url::parse(clean) else {
        return false;
    };
    if !matches!(parsed.scheme(), "http" | "https") {
        return false;
    }
    let Some(host) = parsed.host_str() else {
        return false;
    };
    crate::is_private_or_local_host(host)
}

fn request_allowed_origin(req: &tiny_http::Request) -> Option<String> {
    req.headers()
        .iter()
        .find(|h| h.field.as_str().as_str().eq_ignore_ascii_case("Origin"))
        .map(|h| h.value.as_str().trim().to_string())
        .filter(|o| is_allowed_lan_origin(o))
}

fn cors_headers(content_type: Option<&str>, allowed_origin: Option<&str>) -> Vec<Header> {
    // Never emit Access-Control-Allow-Origin: * — only echo back explicitly validated local/LAN/Tauri origins.
    let mut out = Vec::new();
    if let Some(origin) = allowed_origin {
        if let Ok(h) = Header::from_bytes("Access-Control-Allow-Origin", origin) {
            out.push(h);
        }
        if let Ok(h) = Header::from_bytes("Access-Control-Allow-Methods", "GET, POST, OPTIONS") {
            out.push(h);
        }
        if let Ok(h) = Header::from_bytes("Access-Control-Allow-Headers", "Content-Type, X-Merkora-Pin") {
            out.push(h);
        }
        if let Ok(h) = Header::from_bytes("Vary", "Origin") {
            out.push(h);
        }
    }
    if let Some(ct) = content_type {
        if let Ok(h) = Header::from_bytes("Content-Type", ct) {
            out.push(h);
        }
    }
    out
}

fn respond_preflight(req: tiny_http::Request, allowed_origin: Option<&str>) {
    let mut res = Response::empty(StatusCode(204));
    if let Some(origin) = allowed_origin {
        if let Ok(h) = Header::from_bytes("Access-Control-Allow-Origin", origin) {
            res = res.with_header(h);
        }
        if let Ok(h) = Header::from_bytes("Vary", "Origin") {
            res = res.with_header(h);
        }
    }
    if let Ok(h) = Header::from_bytes("Access-Control-Allow-Methods", "GET, POST, OPTIONS") {
        res = res.with_header(h);
    }
    if let Ok(h) = Header::from_bytes("Access-Control-Allow-Headers", "Content-Type, X-Merkora-Pin") {
        res = res.with_header(h);
    }
    if let Ok(h) = Header::from_bytes("Access-Control-Max-Age", "600") {
        res = res.with_header(h);
    }
    let _ = req.respond(res);
}

fn respond_text(req: tiny_http::Request, status: u16, body: String, content_type: &str, allowed_origin: Option<&str>) {
    let mut res = Response::from_string(body).with_status_code(StatusCode(status));
    for h in cors_headers(Some(content_type), allowed_origin) {
        res = res.with_header(h);
    }
    let _ = req.respond(res);
}

fn respond_bytes(req: tiny_http::Request, status: u16, body: Vec<u8>, content_type: &str, allowed_origin: Option<&str>) {
    let mut res = Response::from_data(body).with_status_code(StatusCode(status));
    for h in cors_headers(Some(content_type), allowed_origin) {
        res = res.with_header(h);
    }
    let _ = req.respond(res);
}

fn is_safe_snap_mime(mime: &str) -> bool {
    let m = mime.trim().to_ascii_lowercase();
    if m.is_empty() || m.len() > 64 || m.chars().any(|c| c.is_control()) {
        return false;
    }
    matches!(
        m.as_str(),
        "image/jpeg" | "image/jpg" | "image/png" | "image/webp" | "image/gif" | "image/heic" | "image/avif" | "application/pdf"
    )
}

fn sanitize_media_id(raw: &str) -> Option<&str> {
    if raw.is_empty() || raw.contains("..") || raw.contains('/') || raw.contains('\\') {
        None
    } else {
        Some(raw)
    }
}

pub(crate) struct TestableServer {
    pub(crate) info: LanSyncInfo,
    pub(crate) stop: Arc<AtomicBool>,
    pub(crate) payload: Arc<Mutex<String>>,
    pub(crate) incoming: Arc<Mutex<Option<String>>>,
    pub(crate) snaps: Arc<Mutex<VecDeque<LanSnap>>>,
}

pub(crate) fn spawn_server(
    bind_addr: &str,
    advertise_ip: String,
    pin: String,
    initial_payload: String,
    on_incoming: Arc<dyn Fn() + Send + Sync>,
) -> Result<TestableServer, String> {
    spawn_server_with_opts(
        bind_addr,
        advertise_ip,
        pin,
        initial_payload,
        IDLE_TIMEOUT,
        on_incoming,
        Arc::new(|_| {}),
    )
}

pub(crate) fn spawn_server_with_opts(
    bind_addr: &str,
    advertise_ip: String,
    pin: String,
    initial_payload: String,
    idle_timeout: Duration,
    on_incoming: Arc<dyn Fn() + Send + Sync>,
    on_snap: Arc<dyn Fn(LanSnap) + Send + Sync>,
) -> Result<TestableServer, String> {
    let server = Server::http(bind_addr).map_err(|e| format!("LAN-Sync-Server konnte nicht starten: {e}"))?;
    let port = server
        .server_addr()
        .to_ip()
        .map(|a| a.port())
        .ok_or_else(|| "Port konnte nicht ermittelt werden".to_string())?;
    let url = format!("http://{advertise_ip}:{port}");
    let info = LanSyncInfo {
        url,
        ip: advertise_ip,
        port,
        pin: pin.clone(),
    };
    let stop = Arc::new(AtomicBool::new(false));
    let payload = Arc::new(Mutex::new(initial_payload));
    let incoming = Arc::new(Mutex::new(None));
    let snaps = Arc::new(Mutex::new(VecDeque::new()));
    let failed_attempts = Arc::new(AtomicU32::new(0));

    let stop_t = Arc::clone(&stop);
    let payload_t = Arc::clone(&payload);
    let incoming_t = Arc::clone(&incoming);
    let snaps_t = Arc::clone(&snaps);
    let failed_t = Arc::clone(&failed_attempts);
    std::thread::spawn(move || {
        let mut last_activity = Instant::now();
        while !stop_t.load(Ordering::Relaxed) {
            if last_activity.elapsed() >= idle_timeout {
                stop_t.store(true, Ordering::SeqCst);
                break;
            }
            let mut req = match server.recv_timeout(Duration::from_millis(200)) {
                Ok(Some(r)) => r,
                Ok(None) => continue,
                Err(_) => break,
            };
            last_activity = Instant::now();
            let allowed_origin = request_allowed_origin(&req);
            let orig = allowed_origin.as_deref();

            if req.method() == &Method::Options {
                respond_preflight(req, orig);
                continue;
            }
            let path = req.url().split('?').next().unwrap_or(req.url()).to_string();
            if req.method() == &Method::Get && path == "/sync/ping" {
                respond_text(req, 200, r#"{"app":"merkora","version":1}"#.to_string(), "application/json", orig);
                continue;
            }

            if failed_t.load(Ordering::SeqCst) >= MAX_FAILED_PIN_ATTEMPTS {
                stop_t.store(true, Ordering::SeqCst);
                respond_text(
                    req,
                    429,
                    r#"{"error":"Zu viele falsche PIN-Versuche – LAN-Sync wurde gesperrt."}"#.to_string(),
                    "application/json",
                    orig,
                );
                break;
            }

            let provided_pin = req
                .headers()
                .iter()
                .find(|h| h.field.as_str().as_str().eq_ignore_ascii_case("X-Merkora-Pin"))
                .map(|h| h.value.as_str().to_string());
            if !check_pin(&pin, provided_pin.as_deref()) {
                let attempts = failed_t.fetch_add(1, Ordering::SeqCst) + 1;
                if attempts >= MAX_FAILED_PIN_ATTEMPTS {
                    stop_t.store(true, Ordering::SeqCst);
                    respond_text(
                        req,
                        429,
                        r#"{"error":"Zu viele falsche PIN-Versuche – LAN-Sync wurde beendet."}"#.to_string(),
                        "application/json",
                        orig,
                    );
                    break;
                }
                respond_text(req, 401, r#"{"error":"Falscher Sync-PIN"}"#.to_string(), "application/json", orig);
                continue;
            }
            failed_t.store(0, Ordering::SeqCst);

            if req.method() == &Method::Get && path == "/sync/state" {
                let body = payload_t.lock().map(|g| g.clone()).unwrap_or_default();
                respond_text(req, 200, body, "application/json", orig);
            } else if req.method() == &Method::Post && path == "/sync/state" {
                let mut body = String::new();
                let mut reader = req.as_reader().take(64 * 1024 * 1024);
                if reader.read_to_string(&mut body).is_err() {
                    respond_text(req, 400, r#"{"error":"Ungültiger Sync-Body"}"#.to_string(), "application/json", orig);
                    continue;
                }
                if let Ok(mut g) = payload_t.lock() {
                    *g = body.clone();
                }
                if let Ok(mut inc) = incoming_t.lock() {
                    *inc = Some(body);
                }
                on_incoming();
                respond_text(req, 200, r#"{"ok":true}"#.to_string(), "application/json", orig);
            } else if req.method() == &Method::Post && (path == "/snap" || path == "/sync/snap") {
                let mut body = String::new();
                let mut reader = req.as_reader().take(MAX_SNAP_BODY_BYTES);
                if reader.read_to_string(&mut body).is_err() {
                    respond_text(req, 400, r#"{"error":"Ungültiger Snap-Body"}"#.to_string(), "application/json", orig);
                    continue;
                }
                let upload: SnapUpload = match serde_json::from_str(&body) {
                    Ok(u) => u,
                    Err(_) => {
                        respond_text(req, 400, r#"{"error":"Ungültiges Snap-JSON"}"#.to_string(), "application/json", orig);
                        continue;
                    }
                };
                if !is_safe_snap_mime(&upload.mime) {
                    respond_text(req, 400, r#"{"error":"Nicht unterstützter Bildtyp"}"#.to_string(), "application/json", orig);
                    continue;
                }
                let b64_clean = upload.data_base64.trim();
                if b64_clean.is_empty()
                    || base64::engine::general_purpose::STANDARD.decode(b64_clean).is_err()
                {
                    respond_text(req, 400, r#"{"error":"Ungültige Base64-Bilddaten"}"#.to_string(), "application/json", orig);
                    continue;
                }
                let received_at = SystemTime::now()
                    .duration_since(UNIX_EPOCH)
                    .map(|d| d.as_millis() as u64)
                    .unwrap_or(0);
                let snap = LanSnap {
                    id: uuid::Uuid::new_v4().simple().to_string(),
                    deck_id: upload.deck_id.filter(|s| !s.trim().is_empty()),
                    mime: upload.mime.trim().to_ascii_lowercase(),
                    data_base64: b64_clean.to_string(),
                    caption: upload.caption.map(|c| c.chars().take(300).collect()),
                    received_at,
                };
                let snap_id = snap.id.clone();
                if let Ok(mut q) = snaps_t.lock() {
                    if q.len() >= MAX_QUEUED_SNAPS {
                        q.pop_front();
                    }
                    q.push_back(snap.clone());
                }
                on_snap(snap);
                respond_text(req, 200, format!(r#"{{"ok":true,"id":"{snap_id}"}}"#), "application/json", orig);
            } else if req.method() == &Method::Get && path == "/sync/media-list" {
                let keys = crate::storage::media_keys();
                let json = serde_json::to_string(&keys).unwrap_or_else(|_| "[]".into());
                respond_text(req, 200, json, "application/json", orig);
            } else if let Some(raw_id) = path.strip_prefix("/sync/media/") {
                let Some(id) = sanitize_media_id(raw_id) else {
                    respond_text(req, 400, r#"{"error":"Ungültige Medien-ID"}"#.to_string(), "application/json", orig);
                    continue;
                };
                if req.method() == &Method::Get {
                    match crate::storage::media_get(id) {
                        Some((bytes, mime)) => respond_bytes(req, 200, bytes, &mime, orig),
                        None => respond_text(req, 404, r#"{"error":"Nicht gefunden"}"#.to_string(), "application/json", orig),
                    }
                } else if req.method() == &Method::Post {
                    let mime = req
                        .headers()
                        .iter()
                        .find(|h| h.field.as_str().as_str().eq_ignore_ascii_case("Content-Type"))
                        .map(|h| h.value.as_str().to_string())
                        .unwrap_or_else(|| "application/octet-stream".to_string());
                    let mut bytes = Vec::new();
                    let mut reader = req.as_reader().take(64 * 1024 * 1024);
                    if reader.read_to_end(&mut bytes).is_err() {
                        respond_text(req, 400, r#"{"error":"Datei unvollständig"}"#.to_string(), "application/json", orig);
                        continue;
                    }
                    match crate::storage::media_put(id, id, &mime, &bytes) {
                        Ok(()) => respond_text(req, 200, r#"{"ok":true}"#.to_string(), "application/json", orig),
                        Err(e) => respond_text(req, 400, format!(r#"{{"error":"{e}"}}"#), "application/json", orig),
                    }
                } else {
                    respond_text(req, 405, r#"{"error":"Method not allowed"}"#.to_string(), "application/json", orig);
                }
            } else {
                respond_text(req, 404, r#"{"error":"Not found"}"#.to_string(), "application/json", orig);
            }
        }
    });

    Ok(TestableServer {
        info,
        stop,
        payload,
        incoming,
        snaps,
    })
}

pub fn start(
    snapshot_json: String,
    on_incoming: Arc<dyn Fn() + Send + Sync>,
    on_snap: Arc<dyn Fn(LanSnap) + Send + Sync>,
) -> Result<LanSyncInfo, String> {
    stop();
    let ip = detect_lan_ip();
    let pin = generate_pin();
    let srv = spawn_server_with_opts("0.0.0.0:0", ip, pin, snapshot_json, IDLE_TIMEOUT, on_incoming, on_snap)?;
    let info = srv.info.clone();
    if let Ok(mut g) = LAN_SERVER.lock() {
        *g = Some(LanHandle {
            info: srv.info,
            stop: srv.stop,
            payload: srv.payload,
            incoming: srv.incoming,
            snaps: srv.snaps,
        });
    }
    Ok(info)
}

pub fn poll_snaps() -> Vec<LanSnap> {
    if let Ok(g) = LAN_SERVER.lock() {
        if let Some(h) = g.as_ref() {
            if let Ok(mut q) = h.snaps.lock() {
                return q.drain(..).collect();
            }
        }
    }
    Vec::new()
}

pub fn update_snapshot(snapshot_json: String) {
    if let Ok(g) = LAN_SERVER.lock() {
        if let Some(h) = g.as_ref() {
            if let Ok(mut p) = h.payload.lock() {
                *p = snapshot_json;
            }
        }
    }
}

pub fn take_incoming() -> Option<String> {
    if let Ok(g) = LAN_SERVER.lock() {
        if let Some(h) = g.as_ref() {
            if let Ok(mut inc) = h.incoming.lock() {
                return inc.take();
            }
        }
    }
    None
}

pub fn stop() {
    if let Ok(mut g) = LAN_SERVER.lock() {
        if let Some(h) = g.take() {
            h.stop.store(true, Ordering::Relaxed);
        }
    }
}

pub fn status() -> Option<LanSyncInfo> {
    LAN_SERVER.lock().ok().and_then(|g| {
        g.as_ref().and_then(|h| {
            if h.stop.load(Ordering::Relaxed) {
                None
            } else {
                Some(h.info.clone())
            }
        })
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use std::net::TcpStream;

    fn http_roundtrip(port: u16, req_str: &str) -> String {
        let mut stream = TcpStream::connect(("127.0.0.1", port)).expect("connect");
        stream.set_read_timeout(Some(Duration::from_secs(2))).ok();
        stream.write_all(req_str.as_bytes()).expect("write");
        let mut resp = String::new();
        let _ = stream.read_to_string(&mut resp);
        resp
    }

    #[test]
    fn pin_validation_checks_exact_match() {
        assert!(check_pin("123456", Some("123456")));
        assert!(check_pin("123456", Some(" 123456 ")));
        assert!(!check_pin("123456", Some("000000")));
        assert!(!check_pin("123456", None));
    }

    #[test]
    fn lan_server_ping_auth_and_state_exchange() {
        let called = Arc::new(AtomicBool::new(false));
        let called_cb = Arc::clone(&called);
        let srv = spawn_server(
            "127.0.0.1:0",
            "127.0.0.1".into(),
            "654321".into(),
            r#"{"hello":"world"}"#.into(),
            Arc::new(move || called_cb.store(true, Ordering::SeqCst)),
        )
        .expect("spawn server");
        let port = srv.info.port;

        let ping = http_roundtrip(
            port,
            &format!("GET /sync/ping HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n"),
        );
        assert!(ping.contains("200 OK") && ping.contains("\"merkora\""), "ping={ping}");

        let unauth = http_roundtrip(
            port,
            &format!("GET /sync/state HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n"),
        );
        assert!(unauth.contains("401"), "unauth={unauth}");

        let state = http_roundtrip(
            port,
            &format!(
                "GET /sync/state HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nX-Merkora-Pin: 654321\r\nConnection: close\r\n\r\n"
            ),
        );
        assert!(state.contains("200 OK") && state.contains(r#"{"hello":"world"}"#), "state={state}");

        let post_body = r#"{"hello":"updated"}"#;
        let post = http_roundtrip(
            port,
            &format!(
                "POST /sync/state HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nX-Merkora-Pin: 654321\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{post_body}",
                post_body.len()
            ),
        );
        assert!(post.contains("200 OK") && post.contains("\"ok\":true"), "post={post}");
        assert!(called.load(Ordering::SeqCst));
        assert_eq!(srv.incoming.lock().unwrap().take().as_deref(), Some(post_body));

        srv.stop.store(true, Ordering::Relaxed);
    }

    #[test]
    fn cors_preflight_allows_lan_origin_and_blocks_external() {
        let srv = spawn_server(
            "127.0.0.1:0",
            "127.0.0.1".into(),
            "112233".into(),
            r#"{}"#.into(),
            Arc::new(|| {}),
        )
        .expect("spawn");
        let port = srv.info.port;

        let ok_preflight = http_roundtrip(
            port,
            &format!(
                "OPTIONS /sync/state HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nOrigin: http://192.168.1.42:5173\r\nConnection: close\r\n\r\n"
            ),
        );
        assert!(ok_preflight.contains("204"), "preflight={ok_preflight}");
        assert!(
            ok_preflight.contains("Access-Control-Allow-Origin: http://192.168.1.42:5173"),
            "missing explicit LAN origin: {ok_preflight}"
        );
        assert!(ok_preflight.contains("X-Merkora-Pin"), "missing headers: {ok_preflight}");

        let evil_preflight = http_roundtrip(
            port,
            &format!(
                "OPTIONS /sync/state HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nOrigin: https://evil.example\r\nConnection: close\r\n\r\n"
            ),
        );
        assert!(evil_preflight.contains("204"), "evil={evil_preflight}");
        assert!(
            !evil_preflight.to_ascii_lowercase().contains("access-control-allow-origin"),
            "external origin must not be reflected: {evil_preflight}"
        );

        srv.stop.store(true, Ordering::Relaxed);
    }

    #[test]
    fn snap_endpoint_requires_pin_and_queues_snaps() {
        let seen = Arc::new(Mutex::new(Vec::<LanSnap>::new()));
        let seen_cb = Arc::clone(&seen);
        let srv = spawn_server_with_opts(
            "127.0.0.1:0",
            "127.0.0.1".into(),
            "778899".into(),
            r#"{}"#.into(),
            Duration::from_secs(30),
            Arc::new(|| {}),
            Arc::new(move |s| {
                seen_cb.lock().unwrap().push(s);
            }),
        )
        .expect("spawn");
        let port = srv.info.port;

        let body = r#"{"deckId":"d1","mime":"image/png","dataBase64":"iVBORw0KGgo=","caption":"Tafelbild"}"#;
        let unauth = http_roundtrip(
            port,
            &format!(
                "POST /snap HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                body.len()
            ),
        );
        assert!(unauth.contains("401"), "unauth={unauth}");

        let ok = http_roundtrip(
            port,
            &format!(
                "POST /snap HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nX-Merkora-Pin: 778899\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                body.len()
            ),
        );
        assert!(ok.contains("200 OK") && ok.contains("\"ok\":true"), "ok={ok}");
        assert_eq!(seen.lock().unwrap().len(), 1);
        assert_eq!(srv.snaps.lock().unwrap().len(), 1);
        assert_eq!(srv.snaps.lock().unwrap()[0].caption.as_deref(), Some("Tafelbild"));

        srv.stop.store(true, Ordering::Relaxed);
    }

    #[test]
    fn idle_timeout_stops_server_automatically() {
        let srv = spawn_server_with_opts(
            "127.0.0.1:0",
            "127.0.0.1".into(),
            "445566".into(),
            r#"{}"#.into(),
            Duration::from_millis(250),
            Arc::new(|| {}),
            Arc::new(|_| {}),
        )
        .expect("spawn");
        std::thread::sleep(Duration::from_millis(600));
        assert!(srv.stop.load(Ordering::SeqCst), "server should auto-shutdown after idle timeout");
    }
}
