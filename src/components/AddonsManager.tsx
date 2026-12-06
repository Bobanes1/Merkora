import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ADDON_CATEGORY_LABEL,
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
  installPack,
  totalInstalledPacksMb,
  uninstallPack,
  type AddonCategory,
  type AddonPackId,
  type AddonPackMeta,
  type LocalAiProgress,
  type LocalAiStatus,
} from '../lib/addons';
import { PACK_STARTER_DECKS } from '../lib/contentPacks';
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
import { addCards, addCourse, addDeck, addWorkspace, isAndroid, setSettings, useStore } from '../lib/store';
import { notify } from '../lib/undo';
import { IconCheck, IconDownload, IconSparkle, IconTrash, IconUpload } from './Icons';
import { PhotoScannerModal } from './PhotoScannerModal';
import { ReferenceDrawer } from './ReferenceDrawer';
import { ChesslabLogo, ClaveaLogo, KeyflowLogo, SketchcraftLogo } from './StudioLogos';

const CATEGORIES: ('all' | AddonCategory)[] = ['all', 'ai', 'content', 'reference', 'media', 'runtime'];

export function AddonsManager({ onOpenAiTab }: { onOpenAiTab?: () => void }) {
  const nav = useNavigate();
  const settings = useStore((s) => s.data.settings);
  const data = useStore((s) => s.data);
  const installedPacks = useInstalledPacks();
  const [cat, setCat] = useState<'all' | AddonCategory>('all');
  const [installingPackId, setInstallingPackId] = useState<AddonPackId | null>(null);
  const [refTab, setRefTab] = useState<'law' | 'dict' | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  // Desktop Local AI state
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
      setAiMsg({ ok: false, text: (e as Error).message || 'Download abgebrochen oder fehlgeschlagen.' });
      void refreshLocalAi();
    } finally {
      setAiBusyId(null);
      setAiProg(null);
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
      setAiMsg({ ok: false, text: (e as Error).message });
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
    window.setTimeout(() => {
      installPack(id);
      setInstallingPackId(null);
      notify('Offline-Paket aktiviert!');
    }, 180);
  };

  const createStarterDeck = (id: AddonPackId) => {
    const spec = PACK_STARTER_DECKS[id];
    if (!spec) return;
    const ws = data.workspaces[0] ?? addWorkspace('Studium');
    const course = data.courses.find((c) => !c.archived) ?? addCourse(ws.id, 'Allgemein');
    const existing = data.decks.find((d) => !d.archived && d.name === spec.title);
    const deck = existing ?? addDeck(course.id, spec.title);
    addCards(deck.id, spec.cards);
    notify(`${spec.cards.length} Lernkarten in „${deck.name}“ gespeichert!`);
  };

  const openPackTarget = (p: AddonPackMeta) => {
    if (p.targetRoute === '#open-ref-law') setRefTab('law');
    else if (p.targetRoute === '#open-ref-dict') setRefTab('dict');
    else if (p.targetRoute === '#open-ocr-scanner') setScannerOpen(true);
    else nav(p.targetRoute);
  };

  const showLocalAi = cat === 'all' || cat === 'ai';
  const visiblePacks = ADDON_PACKS.filter((p) => cat === 'all' || p.category === cat);
  const packsMb = totalInstalledPacksMb(installedPacks);
  const totalDiskMb = (aiStatus?.diskUsedMb ?? 0) + packsMb;

  return (
    <div className="addons-hub">
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Add-ons &amp; Offline-Pakete</h2>
            <p className="muted small">
              Erweitere Merkora modular mit lokaler KI (GGUF), Fach-Fällen, Gesetzen, Wörterbuch, 3D-Atlanten, Klängen &amp; der Linux-Sandbox.
            </p>
          </div>
          <div className="addons-summary-pills">
            <span className="pill">{installedPacks.length} / {ADDON_PACKS.length} Packs aktiv</span>
            <span className="pill">Speicher: {formatSizeMb(totalDiskMb)}</span>
          </div>
        </div>

        <div className="chips" role="tablist" aria-label="Add-on Kategorie">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cat === c}
              className={`chip sm${cat === c ? ' on' : ''}`}
              onClick={() => setCat(c)}
            >
              {ADDON_CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
      </section>

      {showLocalAi && (
        <section className="panel lai-section">
          <div className="panel-head">
            <div>
              <h2>Merkora Lokale KI (Offline · 0 €)</h2>
              <p className="muted small">
                {isDesktopApp
                  ? 'Echte Open-Source-Sprachmodelle (llama.cpp + GGUF) lokal auf deinem Rechner – startet nur bei Bedarf und schläft automatisch ein.'
                  : 'Native GGUF-Downloads laufen direkt in der Merkora Desktop-App. Im Browser kannst du jederzeit einen lokalen Ollama-Server unter „KI“ verbinden.'}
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
              <b>Web-Version aktiv:</b> Lade dir für 1-Klick-GGUF-Modelle die Merkora Desktop-App (Windows/macOS/Linux) herunter, oder verbinde im Tab{' '}
              <button type="button" className="link-btn" onClick={onOpenAiTab}>
                KI → Lokale KI (Ollama) erkennen
              </button>
              .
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
                          <button type="button" className="btn outline sm" onClick={() => void localAiCancel()}>
                            Abbrechen
                          </button>
                        ) : (
                          <button type="button" className="btn outline sm" disabled={!!aiBusyId} onClick={() => void handleInstallModel(m.id)}>
                            <IconDownload size={13} /> {m.partialMb > 0 ? `Fortsetzen (${Math.round(m.partialMb)} MB)` : 'Herunterladen'}
                          </button>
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
      )}

      <div className="addons-grid">
        {visiblePacks.map((p) => {
          const installed = installedPacks.includes(p.id);
          const busy = installingPackId === p.id;
          return (
            <article key={p.id} className={`addon-pack-card${installed ? ' installed' : ''}`}>
              <div className="addon-pack-top">
                <span className="addon-pack-cat">{ADDON_CATEGORY_LABEL[p.category]}</span>
                <span className="small muted">{formatSizeMb(p.sizeMb)}</span>
              </div>
              {p.id === 'app-clavea' || p.id === 'app-sketchcraft' || p.id === 'app-keyflow' || p.id === 'app-chesslab' ? (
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
              ) : (
                <b>{p.title}</b>
              )}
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
                    {p.hasStarterDeck && (
                      <button type="button" className="btn outline sm" onClick={() => createStarterDeck(p.id)}>
                        + Starter-Deck
                      </button>
                    )}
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
                        } else {
                          uninstallPack(p.id);
                          notify(`„${p.title}“ deaktiviert`);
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

      {refTab && <ReferenceDrawer open initialTab={refTab} onClose={() => setRefTab(null)} />}
      {scannerOpen && <PhotoScannerModal onClose={() => setScannerOpen(false)} />}
    </div>
  );
}
