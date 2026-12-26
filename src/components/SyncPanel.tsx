import { useEffect, useMemo, useRef, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import {
  buildSyncDoc,
  disconnect,
  dropboxConnect,
  dropboxConnectCode,
  dropboxFinishCode,
  googleConnect,
  onLanSnapReceived,
  parseLanQrPayload,
  pollLanSnaps,
  redirectUri,
  sendSnapToLanPeer,
  setConf,
  setLanServerActive,
  syncNow,
  syncWithLanPeer,
  updateLanState,
  useSync,
  type LanSnap,
  type SyncProvider,
} from '../lib/sync';
import {
  inTauri,
  isAndroid,
  lanSyncStart,
  lanSyncStatus,
  lanSyncStop,
  pickFolder,
  type LanSyncInfo,
} from '../lib/desktop';
import { applySynced, getState, normalize, useStore } from '../lib/store';
import { createSnapshot } from '../lib/snapshots';
import { mediaPutMany } from '../lib/db';
import { looksLikeDropboxCode } from '../lib/dropboxAuth';
import { generateQrMatrix } from '../lib/qr';
import { IconFolder, IconRefresh } from './Icons';

const fmt = (t?: number) => (t ? new Date(t).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : 'noch nie');

function QrSvg({ value, size = 180 }: { value: string; size?: number }) {
  const path = useMemo(() => {
    const m = generateQrMatrix(value);
    const n = m.length;
    const parts: string[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (m[r][c]) parts.push(`M${c + 4},${r + 4}h1v1h-1z`);
      }
    }
    return { total: n + 8, d: parts.join('') };
  }, [value]);

  return (
    <svg viewBox={`0 0 ${path.total} ${path.total}`} width={size} height={size} shapeRendering="crispEdges" aria-label="WLAN-Sync QR-Code">
      <rect width={path.total} height={path.total} fill="#ffffff" />
      <path d={path.d} fill="#0f172a" />
    </svg>
  );
}

/** Settings section: Dropbox, Google Drive, local Cloud-Folder sync, and peer-to-peer WLAN/QR sync. */
export function SyncPanel() {
  const { conf, status } = useSync();
  const data = useStore((s) => s.data);
  const [pick, setPick] = useState<SyncProvider>(conf.provider ?? 'dropbox');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [codeStep, setCodeStep] = useState(false);
  const [waitHidden, setWaitHidden] = useState(false);
  const [code, setCode] = useState('');
  const [pasteHint, setPasteHint] = useState(false);
  const [keyCopied, setKeyCopied] = useState(false);

  // WLAN / QR Sync + Snap-to-Desktop state
  const [lanServer, setLanServer] = useState<LanSyncInfo | null>(null);
  const [lanUrl, setLanUrl] = useState(conf.lanLastUrl ?? '');
  const [lanPin, setLanPin] = useState('');
  const [lanBusy, setLanBusy] = useState(false);
  const [lanMsg, setLanMsg] = useState('');
  const [lanErr, setLanErr] = useState('');
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const snapInputRef = useRef<HTMLInputElement>(null);
  const [snapCaption, setSnapCaption] = useState('');
  const [snapDeckId, setSnapDeckId] = useState('');
  const [snapSending, setSnapSending] = useState(false);
  const [receivedSnaps, setReceivedSnaps] = useState<LanSnap[]>([]);

  // Encrypted .merkora-vault state
  const [vaultPass, setVaultPass] = useState('');
  const [showVaultPass, setShowVaultPass] = useState(false);
  const [vaultBusy, setVaultBusy] = useState(false);
  const [vaultMsg, setVaultMsg] = useState('');
  const [vaultErr, setVaultErr] = useState('');
  const vaultFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!inTauri) return;
    void lanSyncStatus()
      .then((info) => {
        if (info) {
          setLanServer(info);
          setLanServerActive(true);
        }
      })
      .catch(() => undefined);
  }, []);

  // Keep live LAN snapshot fresh while server is running & listen for incoming Snap-to-Desktop photos
  useEffect(() => {
    if (!inTauri || !lanServer) return;
    let alive = true;
    void updateLanState(data);
    void pollLanSnaps().then((list) => {
      if (alive && list.length) {
        setReceivedSnaps((prev) => {
          const seen = new Set(prev.map((x) => x.id));
          return [...list.filter((s) => !seen.has(s.id)), ...prev].slice(0, 20);
        });
      }
    });
    let unlisten: (() => void) | undefined;
    void onLanSnapReceived((snap) => {
      if (!alive) return;
      setReceivedSnaps((prev) => (prev.some((x) => x.id === snap.id) ? prev : [snap, ...prev].slice(0, 20)));
      setLanMsg(`📷 Foto vom Handy empfangen${snap.caption ? `: „${snap.caption}“` : ''}!`);
    }).then((off) => {
      if (alive) unlisten = off;
      else off();
    });
    return () => {
      alive = false;
      unlisten?.();
    };
  }, [lanServer, data]);

  useEffect(() => {
    if (!scanning) return;
    let cancelled = false;
    let stream: MediaStream | null = null;
    let timer: number | null = null;
    const Detector = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (src: CanvasImageSource) => Promise<{ rawValue?: string }[]> } }).BarcodeDetector;

    (async () => {
      try {
        if (!Detector || !navigator.mediaDevices?.getUserMedia) {
          setLanErr('Kamera-Scanner nicht unterstützt – Code oder Adresse manuell einfügen.');
          setScanning(false);
          return;
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (cancelled) return;
        const vid = videoRef.current;
        if (vid) {
          vid.srcObject = stream;
          await vid.play();
        }
        const detector = new Detector({ formats: ['qr_code'] });
        const tick = async () => {
          if (cancelled || !videoRef.current) return;
          try {
            const found = await detector.detect(videoRef.current);
            const raw = found[0]?.rawValue;
            if (raw) {
              const parsed = parseLanQrPayload(raw);
              if (parsed) {
                setLanUrl(parsed.url);
                setLanPin(parsed.pin);
                setScanning(false);
                setLanBusy(true);
                setLanErr('');
                try {
                  const res = await syncWithLanPeer(parsed.url, parsed.pin);
                  setLanMsg(`WLAN-Sync abgeschlossen (${res.up} hochgeladen, ${res.down} geladen).`);
                } catch (e) {
                  setLanErr((e as Error).message);
                } finally {
                  setLanBusy(false);
                }
                return;
              }
            }
          } catch {
            /* ignore frame error */
          }
          if (!cancelled) timer = window.setTimeout(() => void tick(), 350);
        };
        timer = window.setTimeout(() => void tick(), 400);
      } catch (e) {
        setLanErr((e as Error)?.message ?? 'Kamera konnte nicht geöffnet werden.');
        setScanning(false);
      }
    })();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [scanning]);

  const run = async (fn: () => Promise<void>) => {
    setError('');
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const finishCode = (c: string) => run(async () => (await dropboxFinishCode(c), setCode(''), void syncNow()));
  const onCode = (v: string) => {
    setCode(v);
    if (looksLikeDropboxCode(v) && !looksLikeDropboxCode(code)) void finishCode(v.trim());
  };
  const pasteCode = async () => {
    setError('');
    try {
      const t = (await navigator.clipboard.readText()).trim();
      if (!t) throw new Error('leer');
      onCode(t);
    } catch {
      setPasteHint(true);
    }
  };
  const codeLogin = (
    <div className="sync-code">
      {isAndroid ? (
        <ol className="steps compact">
          <li>Den Knopf oben tippen – Dropbox öffnet sich. Anmelden (auch mit Google) und „Zulassen“ tippen.</li>
          <li>Den angezeigten Code kopieren.</li>
          <li>Zurück zu Merkora und hier einfügen – Merkora verbindet sich dann von selbst.</li>
        </ol>
      ) : (
        <p className="muted small">Falls die Rückkehr zu Merkora nicht klappt: Dropbox im Browser öffnen, „Zulassen“ und den angezeigten Code hier einfügen.</p>
      )}
      <div className="input-row">
        {!isAndroid && (
          <button type="button" className="btn outline" disabled={!conf.dropboxAppKey} onClick={() => run(dropboxConnectCode)}>
            Dropbox öffnen
          </button>
        )}
        <input className="input" placeholder="Code von Dropbox einfügen" value={code} onChange={(e) => onCode(e.target.value)} aria-label="Code von Dropbox" />
        {isAndroid && !code.trim() ? (
          <button type="button" className="btn outline" onClick={() => void pasteCode()}>
            Einfügen
          </button>
        ) : (
          <button type="button" className="btn outline" disabled={!code.trim()} onClick={() => void finishCode(code)}>
            Verbinden
          </button>
        )}
      </div>
      {pasteHint && !code && <p className="muted small">Einfügen: ins Feld lange tippen und „Einfügen“ wählen.</p>}
    </div>
  );
  const origin = location.origin;
  const copy = (t: string) => {
    void navigator.clipboard?.writeText(t);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const chooseFolder = () =>
    run(async () => {
      const dir = await pickFolder();
      if (!dir) return;
      setConf({ provider: 'folder', folderPath: dir });
      await syncNow();
    });

  const startLanServer = async () => {
    setLanErr('');
    setLanMsg('');
    try {
      const info = await lanSyncStart(JSON.stringify(buildSyncDoc()));
      setLanServer(info);
      setLanServerActive(true);
    } catch (e) {
      setLanErr((e as Error)?.message ?? 'Freigabe konnte nicht gestartet werden.');
    }
  };

  const stopLanServer = async () => {
    await lanSyncStop().catch(() => undefined);
    setLanServer(null);
    setLanServerActive(false);
  };

  const connectLan = async () => {
    setLanErr('');
    setLanMsg('');
    setLanBusy(true);
    try {
      const parsed = parseLanQrPayload(lanUrl);
      const targetUrl = parsed ? parsed.url : lanUrl;
      const targetPin = parsed && !lanPin ? parsed.pin : lanPin;
      const res = await syncWithLanPeer(targetUrl, targetPin);
      setLanMsg(`WLAN-Sync abgeschlossen (${res.up} Bilder hochgeladen, ${res.down} geladen).`);
    } catch (e) {
      setLanErr((e as Error)?.message ?? 'WLAN-Sync fehlgeschlagen.');
    } finally {
      setLanBusy(false);
    }
  };

  const handleSnapFile = async (file: File | undefined) => {
    if (!file) return;
    setLanErr('');
    setLanMsg('');
    const parsed = parseLanQrPayload(lanUrl);
    const targetUrl = parsed ? parsed.url : lanUrl;
    const targetPin = parsed && !lanPin ? parsed.pin : lanPin;
    if (!targetUrl.trim() || !targetPin.trim()) {
      setLanErr('Bitte zuerst PC-Adresse und 6-stelligen PIN eingeben oder QR-Code scannen.');
      return;
    }
    setSnapSending(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      const dataBase64 = btoa(bin);
      const mime = file.type && file.type.startsWith('image/') ? file.type : 'image/jpeg';
      await sendSnapToLanPeer(targetUrl, targetPin, {
        deckId: snapDeckId || undefined,
        mime,
        dataBase64,
        caption: snapCaption.trim() || file.name,
      });
      setSnapCaption('');
      setLanMsg('📷 Foto erfolgreich an PC gesendet!');
    } catch (e) {
      setLanErr((e as Error)?.message ?? 'Foto konnte nicht gesendet werden.');
    } finally {
      setSnapSending(false);
      if (snapInputRef.current) snapInputRef.current.value = '';
    }
  };

  const saveReceivedSnapToMedia = async (snap: LanSnap) => {
    try {
      const bin = atob(snap.dataBase64);
      const out = new Uint8Array(new ArrayBuffer(bin.length));
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      const blob = new Blob([out], { type: snap.mime });
      const mediaId = `snap_${snap.id.slice(0, 12)}`;
      await mediaPutMany([{ id: mediaId, rec: { blob, name: snap.caption || `${mediaId}.jpg`, type: snap.mime } }]);
      setLanMsg(`Foto als Medium gespeichert (${mediaId}).`);
      setReceivedSnaps((prev) => prev.filter((s) => s.id !== snap.id));
    } catch (e) {
      setLanErr((e as Error)?.message ?? 'Foto konnte nicht gespeichert werden.');
    }
  };

  const handleExportVault = async () => {
    setVaultErr('');
    setVaultMsg('');
    if (vaultPass.length < 4) {
      setVaultErr('Bitte ein Passwort mit mindestens 4 Zeichen eingeben.');
      return;
    }
    setVaultBusy(true);
    try {
      const savedPath = await invoke<string>('export_vault', {
        passphrase: vaultPass,
        dataJson: JSON.stringify(getState().data),
      });
      setVaultMsg(`Verschlüsseltes Voll-Backup gespeichert: ${savedPath}`);
    } catch (e) {
      setVaultErr(typeof e === 'string' ? e : (e as Error)?.message ?? 'Vault-Export fehlgeschlagen.');
    } finally {
      setVaultBusy(false);
    }
  };

  const applyRestoredVault = async (res: { dataJson: string; mediaCount: number }) => {
    const parsed = normalize(JSON.parse(res.dataJson));
    if (!parsed) throw new Error('Wiederhergestellter Lernstand ist ungültig.');
    await createSnapshot('Vor Vault-Wiederherstellung', getState().data);
    applySynced(parsed);
    setVaultMsg(`Voll-Backup wiederhergestellt (${res.mediaCount} Mediendateien geladen).`);
  };

  const handleImportVault = async () => {
    setVaultErr('');
    setVaultMsg('');
    if (!vaultPass) {
      setVaultErr('Bitte zuerst das Backup-Passwort eingeben.');
      return;
    }
    if (isAndroid) {
      vaultFileRef.current?.click();
      return;
    }
    setVaultBusy(true);
    try {
      const res = await invoke<{ dataJson: string; mediaCount: number }>('import_vault', { passphrase: vaultPass });
      await applyRestoredVault(res);
    } catch (e) {
      const msg = typeof e === 'string' ? e : (e as Error)?.message ?? 'Vault-Wiederherstellung fehlgeschlagen.';
      if (!/abgebrochen/i.test(msg)) setVaultErr(msg);
    } finally {
      setVaultBusy(false);
    }
  };

  const handleImportVaultFile = async (file: File | undefined) => {
    if (!file) return;
    setVaultErr('');
    setVaultMsg('');
    setVaultBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      const res = await invoke<{ dataJson: string; mediaCount: number }>('import_vault_bytes', {
        passphrase: vaultPass,
        dataB64: btoa(bin),
      });
      await applyRestoredVault(res);
    } catch (e) {
      setVaultErr(typeof e === 'string' ? e : (e as Error)?.message ?? 'Vault-Wiederherstellung fehlgeschlagen.');
    } finally {
      setVaultBusy(false);
      if (vaultFileRef.current) vaultFileRef.current.value = '';
    }
  };

  const providerLabel =
    conf.provider === 'dropbox' ? 'Dropbox' : conf.provider === 'gdrive' ? 'Google Drive' : conf.provider === 'folder' ? 'Cloud-Ordner' : '';

  const hasDetector = typeof window !== 'undefined' && 'BarcodeDetector' in window;
  const qrPayload = lanServer ? `merkora-sync://${lanServer.ip}:${lanServer.port}?pin=${lanServer.pin}` : '';

  const lanSection = (
    <section className="panel sync-panel" style={{ marginTop: 14 }}>
      <h2>Direkt im WLAN synchronisieren (QR-Code)</h2>
      <p className="muted">
        Kein Cloud-Konto nötig: Verbinde Computer &amp; Handy im selben WLAN direkt per QR-Code und 6-stelligem PIN.
      </p>
      <div className="lan-sync-grid">
        {inTauri && (
          <div className="lan-sync-col">
            <b>Dieses Gerät freigeben</b>
            <small className="muted">Startet einen lokalen Mini-Server mit Einmal-PIN in deinem Heimnetz.</small>
            {lanServer ? (
              <>
                <div className="lan-qr-box">
                  <QrSvg value={qrPayload} size={172} />
                  <span className="lan-pin-badge">PIN: {lanServer.pin}</span>
                </div>
                <small className="muted" style={{ wordBreak: 'break-all' }}>
                  Adresse: <code>{lanServer.url}</code>
                </small>
                <div className="row-gap">
                  <button type="button" className="btn ghost sm" onClick={() => copy(qrPayload)}>
                    {copied ? 'Link kopiert ✓' : 'QR-Link kopieren'}
                  </button>
                  <button type="button" className="btn outline sm" onClick={() => void stopLanServer()}>
                    Freigabe beenden
                  </button>
                </div>
                <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--line, rgba(148,163,184,0.22))' }}>
                  <small className="muted">
                    <b>📷 Snap-to-Desktop bereit</b> · Empfangen: {receivedSnaps.length} (Auto-Stopp nach 30 Min. Inaktivität)
                  </small>
                  {receivedSnaps.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                      {receivedSnaps.map((snap) => (
                        <div
                          key={snap.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: 6,
                            borderRadius: 8,
                            background: 'var(--surface-2, rgba(148,163,184,0.1))',
                          }}
                        >
                          <img
                            src={`data:${snap.mime};base64,${snap.dataBase64}`}
                            alt={snap.caption || 'Empfangenes Foto'}
                            style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 6 }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {snap.caption || 'Foto vom Handy'}
                            </div>
                            <small className="muted">{fmt(snap.receivedAt)}</small>
                          </div>
                          <button type="button" className="btn outline sm" onClick={() => void saveReceivedSnapToMedia(snap)}>
                            Speichern
                          </button>
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => setReceivedSnaps((prev) => prev.filter((x) => x.id !== snap.id))}
                            aria-label="Verwerfen"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button type="button" className="btn outline sm" onClick={() => void startLanServer()}>
                QR-Freigabe starten
              </button>
            )}
          </div>
        )}

        <div className="lan-sync-col">
          <b>Mit anderem Gerät verbinden</b>
          <small className="muted">QR-Code scannen oder Link bzw. Adresse + PIN eingeben.</small>
          {hasDetector && (
            <button type="button" className="btn outline sm" onClick={() => setScanning((s) => !s)}>
              {scanning ? 'Kamera stoppen' : 'QR-Code mit Kamera scannen'}
            </button>
          )}
          {scanning && (
            <video ref={videoRef} playsInline muted style={{ width: '100%', maxWidth: 260, borderRadius: 10, background: '#000' }} />
          )}
          <input
            className="input"
            placeholder="http://192.168.x.x:port oder merkora-sync://…"
            value={lanUrl}
            onChange={(e) => {
              const v = e.target.value;
              const parsed = parseLanQrPayload(v);
              if (parsed) {
                setLanUrl(parsed.url);
                setLanPin(parsed.pin);
              } else {
                setLanUrl(v);
              }
            }}
            aria-label="WLAN-Adresse oder QR-Link"
          />
          <div className="input-row">
            <input
              className="input"
              placeholder="6-stelliger PIN"
              value={lanPin}
              onChange={(e) => setLanPin(e.target.value.trim())}
              aria-label="Sync-PIN"
            />
            <button type="button" className="btn outline sm" disabled={lanBusy || !lanUrl.trim() || !lanPin.trim()} onClick={() => void connectLan()}>
              {lanBusy ? 'Synchronisiere …' : 'Jetzt syncen'}
            </button>
          </div>
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--line, rgba(148,163,184,0.22))', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <b style={{ fontSize: 13 }}>📷 Foto an PC senden (Snap to Desktop)</b>
            <div className="input-row">
              <input
                className="input"
                placeholder="Notiz / Beschriftung (optional)"
                value={snapCaption}
                onChange={(e) => setSnapCaption(e.target.value)}
                aria-label="Foto-Beschriftung"
              />
              {data.decks.length > 0 && (
                <select
                  className="input"
                  value={snapDeckId}
                  onChange={(e) => setSnapDeckId(e.target.value)}
                  aria-label="Ziel-Deck (optional)"
                  style={{ maxWidth: 160 }}
                >
                  <option value="">Kein Deck</option>
                  {data.decks.slice(0, 60).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <input
              ref={snapInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              onChange={(e) => void handleSnapFile(e.target.files?.[0])}
            />
            <button
              type="button"
              className="btn outline sm"
              disabled={snapSending || !lanUrl.trim() || !lanPin.trim()}
              onClick={() => snapInputRef.current?.click()}
            >
              {snapSending ? 'Sende Foto …' : '📷 Foto aufnehmen / wählen & an PC senden'}
            </button>
          </div>
        </div>
      </div>
      {lanMsg && <div className="form-ok" style={{ marginTop: 10 }}>{lanMsg}</div>}
      {lanErr && <div className="form-error" style={{ marginTop: 10 }}>{lanErr}</div>}
    </section>
  );

  const vaultSection = inTauri ? (
    <section className="panel sync-panel" style={{ marginTop: 14 }}>
      <h2>Verschlüsseltes Voll-Backup (.merkora-vault)</h2>
      <p className="muted">
        Exportiert deinen gesamten Lernstand inklusive aller Bilder &amp; Medien (ohne API-Keys) in eine passwortgeschützte{' '}
        <code>.merkora-vault</code>-Datei oder stellt sie wieder her.
      </p>
      <div className="input-row">
        <input
          className="input"
          type={showVaultPass ? 'text' : 'password'}
          placeholder="Backup-Passwort (mind. 4 Zeichen)"
          value={vaultPass}
          onChange={(e) => setVaultPass(e.target.value)}
          aria-label="Vault-Passwort"
        />
        <button type="button" className="btn ghost sm" onClick={() => setShowVaultPass((s) => !s)}>
          {showVaultPass ? 'Verbergen' : 'Zeigen'}
        </button>
      </div>
      <div className="row-gap" style={{ marginTop: 8 }}>
        <button type="button" className="btn outline sm" disabled={vaultBusy || vaultPass.length < 4} onClick={() => void handleExportVault()}>
          {vaultBusy ? 'Arbeite …' : '🔒 Voll-Backup exportieren'}
        </button>
        <button type="button" className="btn outline sm" disabled={vaultBusy || !vaultPass} onClick={() => void handleImportVault()}>
          🔓 Voll-Backup wiederherstellen
        </button>
        <input
          ref={vaultFileRef}
          type="file"
          accept=".merkora-vault"
          style={{ display: 'none' }}
          onChange={(e) => void handleImportVaultFile(e.target.files?.[0])}
        />
      </div>
      {vaultMsg && <div className="form-ok" style={{ marginTop: 10 }}>{vaultMsg}</div>}
      {vaultErr && <div className="form-error" style={{ marginTop: 10 }}>{vaultErr}</div>}
    </section>
  ) : null;

  if (conf.provider)
    return (
      <>
        <section className="panel sync-panel">
          <h2>Synchronisation</h2>
          <div className={`sync-status ${status.state}`}>
            <span className="sync-dot" />
            <span className="grow">
              <b>{providerLabel} verbunden</b>
              <small>
                {status.text} · zuletzt: {fmt(status.at ?? conf.lastSync)}
                {conf.provider === 'folder' && conf.folderPath ? ` · ${conf.folderPath}` : ''}
              </small>
            </span>
          </div>
          <div className="row-gap">
            {status.state === 'login' && conf.provider !== 'folder' ? (
              <button
                type="button"
                className="btn outline"
                onClick={() => run(async () => (conf.provider === 'dropbox' ? (isAndroid ? dropboxConnectCode() : dropboxConnect()) : (await googleConnect(''), void syncNow())))}
              >
                Neu anmelden
              </button>
            ) : (
              <button type="button" className="btn outline" onClick={() => void syncNow()} disabled={status.state === 'syncing'}>
                <IconRefresh size={15} /> {status.state === 'syncing' ? 'Wird synchronisiert …' : 'Jetzt synchronisieren'}
              </button>
            )}
            {conf.provider === 'folder' && (
              <button type="button" className="btn outline" onClick={() => void chooseFolder()}>
                <IconFolder size={15} /> Ordner wechseln
              </button>
            )}
            <button type="button" className="btn ghost" onClick={disconnect}>
              Trennen
            </button>
          </div>
          {status.state === 'login' && conf.provider === 'dropbox' && codeLogin}
          {conf.provider === 'dropbox' && conf.dropboxAppKey && (
            <div className="sync-other">
              <b>Weiteres Gerät (z. B. Handy) verbinden</b>
              <p className="muted small">
                Merkora dort öffnen › Einstellungen › Daten &amp; Sync › Dropbox: denselben App-Key eintragen und verbinden. Danach werden beide Stände
                automatisch zusammengeführt. Den KI-API-Key trägst du auf dem anderen Gerät einmal neu ein – er wird bewusst nicht übertragen.
              </p>
              <button
                type="button"
                className="btn outline sm"
                onClick={() => {
                  void navigator.clipboard?.writeText(conf.dropboxAppKey);
                  setKeyCopied(true);
                  setTimeout(() => setKeyCopied(false), 1500);
                }}
              >
                {keyCopied ? 'Kopiert ✓' : 'App-Key kopieren'}
              </button>
            </div>
          )}
          <label className="check-row">
            <input type="checkbox" checked={conf.auto} onChange={(e) => setConf({ auto: e.target.checked })} />
            <span>Automatisch synchronisieren (beim Öffnen und kurz nach jeder Änderung)</span>
          </label>
          <p className="muted small">
            Gespeichert werden Decks, Karten, Bilder, Lernfortschritt, XP und Lernpfad – nicht dein API-Key.
          </p>
          {error && <div className="form-error">{error}</div>}
        </section>
        {lanSection}
        {vaultSection}
      </>
    );

  return (
    <>
      <section className="panel sync-panel">
        <h2>Cloud-Synchronisation</h2>
        <p className="muted">Sichere deinen Lernstand in deinem eigenen Cloud-Speicher oder lokalem Cloud-Ordner und lerne auf mehreren Geräten weiter.</p>
        <div className="seg" role="tablist">
          <button type="button" role="tab" aria-selected={pick === 'dropbox'} className={pick === 'dropbox' ? 'on' : ''} onClick={() => setPick('dropbox')}>
            Dropbox (empfohlen)
          </button>
          <button type="button" role="tab" aria-selected={pick === 'gdrive'} className={pick === 'gdrive' ? 'on' : ''} onClick={() => setPick('gdrive')}>
            Google Drive
          </button>
          {inTauri && !isAndroid && (
            <button type="button" role="tab" aria-selected={pick === 'folder'} className={pick === 'folder' ? 'on' : ''} onClick={() => setPick('folder')}>
              Cloud-Ordner
            </button>
          )}
        </div>
        {isAndroid && pick === 'gdrive' && (
          <p className="muted small">Google erlaubt die Anmeldung nicht im App-Fenster – am Handy bitte Dropbox oder WLAN-Sync verwenden.</p>
        )}
        {pick === 'dropbox' ? (
          <>
            <ol className="steps">
              <li>
                Öffne{' '}
                <a href="https://www.dropbox.com/developers/apps/create" target="_blank" rel="noreferrer">
                  dropbox.com/developers/apps
                </a>{' '}
                → „Scoped access“ → „App folder“ → beliebiger Name (z. B. „Merkora-Sync“) → „Create app“.
              </li>
              <li>Reiter „Permissions“: Haken bei <b>files.content.write</b> und <b>files.content.read</b> → „Submit“.</li>
              {!isAndroid && (
                <li>
                  Reiter „Settings“ → „OAuth 2 / Redirect URIs“: diese Adresse eintragen und „Add“:{' '}
                  <button type="button" className="code-copy" onClick={() => copy(redirectUri())}>
                    {redirectUri()} {copied ? '✓' : '⧉'}
                  </button>
                </li>
              )}
              <li>Den „App key“ von dort kopieren und hier einfügen:</li>
            </ol>
            <div className="input-row">
              <input
                className="input"
                placeholder="App key (z. B. a1b2c3d4e5f6g7h)"
                value={conf.dropboxAppKey}
                onChange={(e) => setConf({ dropboxAppKey: e.target.value.trim() })}
                aria-label="Dropbox App key"
              />
              <button type="button" className="btn outline" disabled={!conf.dropboxAppKey} onClick={() => (setWaitHidden(false), isAndroid ? (setCodeStep(true), run(dropboxConnectCode)) : run(dropboxConnect))}>
                Mit Dropbox verbinden
              </button>
            </div>
            <p className="muted small">
              Einmalig, dauert etwa 2 Minuten. Danach bleibt die Verbindung bestehen, bis du sie trennst.
              {inTauri && !isAndroid && ' Die Anmeldung öffnet sich in deinem Browser – dort geht auch „Mit Google anmelden“.'}
            </p>
            {inTauri && !isAndroid && !waitHidden && (status.state === 'login' || status.state === 'error') && (
              <div className={'sync-wait ' + status.state} role="status">
                <span>
                  {status.state === 'login'
                    ? 'Melde dich im Browser bei Dropbox an (auch mit Google) und tippe auf „Zulassen“ – Merkora verbindet sich danach von selbst.'
                    : status.text}
                </span>
                <button type="button" className="btn ghost sm" onClick={() => setWaitHidden(true)}>
                  Abbrechen
                </button>
              </div>
            )}
            {codeStep || isAndroid ? (
              codeLogin
            ) : (
              <button type="button" className="link-btn" onClick={() => setCodeStep(true)}>
                Am Handy oder wenn die Rückkehr nicht klappt: mit Code anmelden
              </button>
            )}
          </>
        ) : pick === 'gdrive' ? (
          <>
            <ol className="steps">
              <li>
                Öffne die{' '}
                <a href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noreferrer">
                  Google Cloud Console
                </a>{' '}
                und lege ein Projekt an. Unter „APIs &amp; Dienste → Bibliothek“ die <b>Google Drive API</b> aktivieren.
              </li>
              <li>„OAuth-Zustimmungsbildschirm“: Typ „Extern“, App-Name eintragen, dich selbst als Testnutzer hinzufügen.</li>
              <li>
                „Anmeldedaten → OAuth-Client-ID → Webanwendung“, unter „Autorisierte JavaScript-Quellen“ eintragen:{' '}
                <button type="button" className="code-copy" onClick={() => copy(origin)}>
                  {origin} {copied ? '✓' : '⧉'}
                </button>
              </li>
              <li>Die Client-ID kopieren und hier einfügen:</li>
            </ol>
            <div className="input-row">
              <input
                className="input"
                placeholder="…apps.googleusercontent.com"
                value={conf.googleClientId}
                onChange={(e) => setConf({ googleClientId: e.target.value.trim() })}
                aria-label="Google Client-ID"
              />
              <button type="button" className="btn outline" disabled={!conf.googleClientId} onClick={() => run(async () => (await googleConnect('consent'), void syncNow()))}>
                Mit Google verbinden
              </button>
            </div>
            <p className="muted small">Google meldet dich aus Sicherheitsgründen nach einer Stunde ab; dann reicht ein Klick auf „Neu anmelden“.</p>
          </>
        ) : (
          <div>
            <p className="muted small">
              Wähle einen Ordner in OneDrive, iCloud Drive, Google Drive Desktop oder Nextcloud – ganz ohne App-Key oder OAuth-Login. Merkora legt
              dort <code>merkora-sync.json</code> und <code>media/</code> ab.
            </p>
            <button type="button" className="btn outline" onClick={() => void chooseFolder()}>
              <IconFolder size={15} /> Sync-Ordner wählen &amp; verbinden
            </button>
          </div>
        )}
        {error && <div className="form-error">{error}</div>}
      </section>
      {lanSection}
      {vaultSection}
    </>
  );
}
