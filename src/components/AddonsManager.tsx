import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ADDON_PACKS,
  assessModelCompat,
  clearChesslabAssets,
  clearClaveaAssets,
  clearKeyflowAssets,
  clearSketchcraftAssets,
  downloadChesslabAssets,
  downloadClaveaAssets,
  downloadKeyflowAssets,
  downloadSketchcraftAssets,
  formatSizeMb,
  totalInstalledPacksMb,
  type AddonPackId,
  type AddonPackMeta,
  type LocalAiProgress,
  type LocalAiStatus,
} from '../lib/addons';
import {
  inTauri,
  localAiCancel,
  localAiImportGguf,
  localAiInstall,
  localAiRemove,
  localAiStatus,
  localAiStop,
  localAiUninstallAll,
  pickLocalGgufFile,
} from '../lib/desktop';
import { useInstalledPacks } from '../lib/packHooks';
import { isAndroid, setSettings, useStore } from '../lib/store';
import { notify } from '../lib/undo';
import { IconCheck, IconDownload, IconPause, IconSparkle, IconTrash, IconUpload } from './Icons';
import { ChesslabLogo, ClaveaLogo, KeyflowLogo, SketchcraftLogo } from './StudioLogos';

const EXTRA_APP_PACKS = ADDON_PACKS.filter((p) => p.id.startsWith('app-'));
const errMsg = (e: unknown, fallback: string) =>
  typeof e === 'string' && e.trim() ? e : e instanceof Error && e.message ? e.message : fallback;

/** Local Open-Weight AI (llama.cpp + GGUF) download, hardware compatibility & activation panel for Settings › KI. */
export function LocalAiPanel() {
  const settings = useStore((s) => s.data.settings);
  const isDesktopApp = inTauri && !isAndroid;
  const [aiStatus, setAiStatus] = useState<LocalAiStatus | null>(null);
  const [aiBusyId, setAiBusyId] = useState<string | null>(null);
  const [aiProg, setAiProg] = useState<LocalAiProgress | null>(null);
  const [aiMsg, setAiMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const refreshLocalAi = async () => {
    if (!isDesktopApp) return;
    const s = await localAiStatus();
    if (s) setAiStatus(s);
  };

  useEffect(() => {
    void refreshLocalAi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInstallModel = async (modelId: string) => {
    setAiBusyId(modelId);
    setAiProg(null);
    setAiMsg(null);
    try {
      const next = await localAiInstall(modelId, (p) => setAiProg(p));
      setAiStatus(next);
      setAiMsg({ ok: true, text: 'Modell bereit! Jetzt komplett offline nutzbar.' });
    } catch (e) {
      const msg = errMsg(e, 'Download abgebrochen oder fehlgeschlagen.');
      const userStopped = msg.includes('pausiert') || msg.includes('komplett abgebrochen');
      setAiMsg({ ok: userStopped, text: msg });
      void refreshLocalAi();
    } finally {
      setAiBusyId(null);
      setAiProg(null);
    }
  };

  const handleDiscardPartial = async (modelId: string, label: string) => {
    try {
      const next = await localAiRemove(modelId);
      setAiStatus(next);
      setAiMsg({ ok: true, text: `Download für ${label} abgebrochen und Teildatei entfernt.` });
      notify(`Teildownload für ${label} gelöscht.`);
    } catch (e) {
      setAiMsg({ ok: false, text: errMsg(e, 'Teildownload konnte nicht gelöscht werden.') });
    }
  };

  const handleImportGguf = async () => {
    try {
      const path = await pickLocalGgufFile();
      if (!path) return;
      const next = await localAiImportGguf(path);
      setAiStatus(next);
      setAiMsg({ ok: true, text: 'Eigene .gguf-Modelldatei verknüpft.' });
    } catch (e) {
      setAiMsg({ ok: false, text: errMsg(e, 'Eigene .gguf-Datei konnte nicht verknüpft werden.') });
    }
  };

  const activateLocalModel = (modelId: string, chatOnly = false) => {
    if (chatOnly) {
      setSettings({ chatProvider: 'local', chatModel: modelId });
      notify(`Pip-Chat nutzt jetzt lokal: ${modelId}`);
    } else {
      setSettings({ provider: 'local', model: modelId });
      notify(`Merkora KI läuft jetzt komplett lokal mit ${modelId}`);
    }
  };

  return (
    <section id="local-ai" className="panel lai-section">
      <div className="panel-head">
        <div>
          <h2>Merkora Lokale KI (Offline · 0 €)</h2>
          <p className="muted small">
            {isDesktopApp
              ? 'Echte Open-Weight-Sprachmodelle (llama.cpp + GGUF) lokal auf deinem Rechner – startet nur bei Bedarf und schläft automatisch ein.'
              : 'Native 1-Klick-GGUF-Downloads laufen direkt in der Merkora Desktop-App. Im Browser kannst du oben einfach „Lokale KI (Ollama) erkennen“ nutzen.'}
          </p>
        </div>
        {isDesktopApp && aiStatus && (
          <div className="lai-hw-row">
            <span className="pill">{aiStatus.hardware.ramGb} GB RAM</span>
            <span className="pill">{aiStatus.hardware.cpuCores} Kerne</span>
            <span className="pill">{aiStatus.hardware.gpuBackend.toUpperCase()}</span>
            {aiStatus.running && (
              <button type="button" className="btn ghost sm" onClick={() => void localAiStop().then(refreshLocalAi)}>
                Server stoppen ({aiStatus.activeModelId})
              </button>
            )}
          </div>
        )}
      </div>

      {!isDesktopApp && (
        <div className="lai-web-box">
          <b>Web-Version aktiv:</b> Für direkte 1-Klick-GGUF-Downloads (Qwen 3.5 / 3.8, Ministral 3, Gemma 4) nutze die Merkora Desktop-App – oder verbinde oben deinen lokalen Ollama-Server.
        </div>
      )}

      {isDesktopApp && aiStatus && (
        <>
          <div className="lai-models-grid">
            {aiStatus.catalog.map((m) => {
              const compat = assessModelCompat(m.minRamGb, aiStatus.hardware.ramGb, aiStatus.hardware.gpuBackend);
              const isActiveGen = settings.provider === 'local' && settings.model === m.id;
              const isBusy = aiBusyId === m.id;
              return (
                <article key={m.id} className={`lai-card${m.installed ? ' installed' : ''}`}>
                  <div className="lai-card-top">
                    <b>{m.label}</b>
                    <span className={`lai-compat ${compat.level}`}>{compat.label}</span>
                  </div>
                  <small className="muted">{m.desc}</small>
                  <div className="lai-meta-row">
                    <span className="mission-card-diff">{m.tier}</span>
                    <span className="small muted">{formatSizeMb(m.sizeMb)}</span>
                    {m.recommended && <span className="lai-rec-tag">Empfohlen</span>}
                  </div>

                  {isBusy && aiProg && (
                    <div className="lai-prog-box">
                      <div className="lai-prog-track">
                        <div className="lai-prog-fill" style={{ width: `${Math.round(aiProg.progress * 100)}%` }} />
                      </div>
                      <small className="muted">
                        {aiProg.stage === 'engine' ? 'Engine laden' : aiProg.stage === 'unpack' ? 'Entpacken' : `${Math.round(aiProg.mbDone)} / ${Math.round(aiProg.mbTotal)} MB`}
                      </small>
                    </div>
                  )}

                  <div className="lai-card-actions">
                    {m.installed ? (
                      <>
                        <button
                          type="button"
                          className={`btn sm ${isActiveGen ? 'primary' : 'outline'}`}
                          onClick={() => activateLocalModel(m.id, false)}
                        >
                          {isActiveGen ? <><IconCheck size={13} /> Aktiv</> : 'Als KI aktivieren'}
                        </button>
                        <button type="button" className="btn ghost sm" onClick={() => activateLocalModel(m.id, true)}>
                          Für Pip-Chat
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`${m.label} löschen`}
                          onClick={() => void localAiRemove(m.id).then(setAiStatus)}
                        >
                          <IconTrash size={14} />
                        </button>
                      </>
                    ) : isBusy ? (
                      <>
                        <button type="button" className="btn outline sm" onClick={() => void localAiCancel(false)}>
                          <IconPause size={13} /> Pausieren
                        </button>
                        <button
                          type="button"
                          className="btn danger sm"
                          title="Download komplett abbrechen und Teildatei löschen"
                          onClick={() => void localAiCancel(true)}
                        >
                          <IconTrash size={13} /> Abbrechen
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="btn outline sm" disabled={!!aiBusyId} onClick={() => void handleInstallModel(m.id)}>
                          <IconDownload size={13} /> {m.partialMb > 0 ? `Fortsetzen (${Math.round(m.partialMb)} MB)` : 'Herunterladen'}
                        </button>
                        {m.partialMb > 0 && (
                          <button
                            type="button"
                            className="btn danger sm"
                            disabled={!!aiBusyId}
                            title="Teildownload verwerfen und Speicher freigeben"
                            onClick={() => void handleDiscardPartial(m.id, m.label)}
                          >
                            <IconTrash size={13} /> Abbrechen
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="lai-footer-actions">
            <button type="button" className="btn outline sm" disabled={!!aiBusyId} onClick={() => void handleImportGguf()}>
              <IconUpload size={13} /> Eigene .gguf verknüpfen
            </button>
            {aiStatus.diskUsedMb > 0 && (
              <button
                type="button"
                className="btn ghost sm"
                disabled={!!aiBusyId}
                onClick={() => void localAiUninstallAll().then(setAiStatus)}
              >
                <IconTrash size={13} /> Alle lokalen KI-Daten entfernen ({formatSizeMb(aiStatus.diskUsedMb)})
              </button>
            )}
          </div>
          {aiMsg && <div className={aiMsg.ok ? 'form-ok' : 'form-error'}>{aiMsg.text}</div>}
        </>
      )}
    </section>
  );
}

/** Optional standalone Extra-Apps manager (Clavea, Sketchcraft, Keyflow, ChessLab). */
export function AddonsManager() {
  const nav = useNavigate();
  const installedPacks = useInstalledPacks();
  const [installingPackId, setInstallingPackId] = useState<AddonPackId | null>(null);

  const handleInstallPack = (id: AddonPackId) => {
    setInstallingPackId(id);
    if (id === 'app-clavea') {
      void downloadClaveaAssets()
        .then(() => notify('Clavea Studio heruntergeladen & offline bereit!'))
        .finally(() => setInstallingPackId(null));
      return;
    }
    if (id === 'app-sketchcraft') {
      void downloadSketchcraftAssets()
        .then(() => notify('Sketchcraft Studio heruntergeladen & einsatzbereit!'))
        .finally(() => setInstallingPackId(null));
      return;
    }
    if (id === 'app-keyflow') {
      void downloadKeyflowAssets()
        .then(() => notify('Keyflow Studio heruntergeladen & einsatzbereit!'))
        .finally(() => setInstallingPackId(null));
      return;
    }
    if (id === 'app-chesslab') {
      void downloadChesslabAssets()
        .then(() => notify('ChessLab heruntergeladen & einsatzbereit!'))
        .finally(() => setInstallingPackId(null));
      return;
    }
    setInstallingPackId(null);
  };

  const openPackTarget = (p: AddonPackMeta) => {
    nav(p.targetRoute);
  };

  const installedExtraApps = installedPacks.filter((id) => id.startsWith('app-'));
  const packsMb = totalInstalledPacksMb(installedExtraApps);

  return (
    <div className="addons-hub">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Eigenständige Extra-Apps</h2>
            <p className="muted small">
              Optionale Lern-Studios neben Merkora (Klavier, Zeichnen, 10-Finger-Tippen &amp; Schach). Alle Fach-Packs, 3D-Atlas Pro, Nachschlagewerke &amp; Linux-Sandbox sind bereits fest integriert; lokale KI findest du unter „KI“.
            </p>
          </div>
          <div className="addons-summary-pills">
            <span className="pill">{installedExtraApps.length} / {EXTRA_APP_PACKS.length} Extra-Apps aktiv</span>
            <span className="pill">Speicher: {formatSizeMb(packsMb)}</span>
          </div>
        </div>
      </section>

      <div className="addons-grid">
        {EXTRA_APP_PACKS.map((p) => {
          const installed = installedPacks.includes(p.id);
          const busy = installingPackId === p.id;
          return (
            <article key={p.id} className={`addon-pack-card${installed ? ' installed' : ''}`}>
              <div className="addon-pack-top">
                <span className="addon-pack-cat">Extra-App</span>
                <span className="small muted">{formatSizeMb(p.sizeMb)}</span>
              </div>
              <div className="addon-pack-brand">
                {p.id === 'app-clavea' ? (
                  <ClaveaLogo size={36} />
                ) : p.id === 'app-sketchcraft' ? (
                  <SketchcraftLogo size={36} />
                ) : p.id === 'app-keyflow' ? (
                  <KeyflowLogo size={36} />
                ) : (
                  <ChesslabLogo size={36} />
                )}
                <b>{p.title}</b>
              </div>
              <p className="muted small">{p.subtitle}</p>
              <div className="addon-pack-chips">
                {p.highlights.map((h) => (
                  <span key={h} className="addon-chip">
                    {h}
                  </span>
                ))}
              </div>
              <div className="addon-pack-actions">
                {installed ? (
                  <>
                    <button type="button" className="btn sm" onClick={() => openPackTarget(p)}>
                      <IconSparkle size={13} /> {p.targetLabel}
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => {
                        if (p.id === 'app-clavea') {
                          void clearClaveaAssets().then(() => notify('Clavea Studio & Audio-Cache entfernt'));
                        } else if (p.id === 'app-sketchcraft') {
                          void clearSketchcraftAssets().then(() => notify('Sketchcraft Studio entfernt'));
                        } else if (p.id === 'app-keyflow') {
                          void clearKeyflowAssets().then(() => notify('Keyflow Studio entfernt'));
                        } else if (p.id === 'app-chesslab') {
                          void clearChesslabAssets().then(() => notify('ChessLab entfernt'));
                        }
                      }}
                    >
                      Entfernen
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn outline sm"
                    disabled={busy}
                    onClick={() => handleInstallPack(p.id)}
                  >
                    <IconDownload size={13} /> {busy ? 'Installiere …' : 'Offline installieren'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
