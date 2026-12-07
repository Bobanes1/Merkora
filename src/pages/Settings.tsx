import { useEffect, useRef, useState } from 'react';
import { playUi } from '../lib/uiSound';
import { Link, useLocation } from 'react-router-dom';
import { ManagePrivacy, PrivacyText } from '../components/Consent';
import { IconCards, IconDownload, IconEye, IconEyeOff, IconHelp, IconMoon, IconRefresh, IconSparkle, IconUpload } from '../components/Icons';
import { ConfirmModal } from '../components/Modal';
import { PROVIDERS, detectOllama, listModels, testConnection } from '../lib/ai';
import { clearAiUsage, monthlyAiUsage } from '../lib/aiUsage';
import { inTauri, setGlobalShortcut } from '../lib/desktop';
import { FOCUS_PROFILES, isToolVisible } from '../lib/focusProfiles';
import { UI_LANGS, useT, type I18nKey, type UiLang } from '../lib/i18n';
import { TOOL_CATALOG } from '../lib/toolsCatalog';
import { desktop, getState, isAndroid, isDesktop, replaceAll, resetAll, setApiKey, setChatKey, setPrivacy, setSettings, useStore, type Data, type Provider } from '../lib/store';
import { download } from '../lib/util';
import { notify } from '../lib/undo';
import { APP_VERSION, SECOND_MODEL, SLIDE_FIGURES } from '../config';
import { SyncPanel } from '../components/SyncPanel';
import { ApkUpdatePanel } from '../components/ApkUpdate';
import { JavaSetup } from '../components/JavaSetup';
import { BackupsPanel, CostSettings, GoalSettings, LearningPanel, RemindersPanel, SnapshotsPanel, StreakProtectionPanel, SlideFigureSettings } from '../components/SettingsExtras';
import { AddonsManager, LocalAiPanel } from '../components/AddonsManager';
import { buildHomeWidgetPatch, HOME_WIDGETS, resolveHomeLayout } from '../lib/homeLayout';

const AREAS = [
  { id: 'ki', label: 'KI', icon: IconSparkle, color: 'nav-c3' },
  { id: 'addons', label: 'Extra-Apps', icon: IconDownload, color: 'nav-c1' },
  { id: 'lernen', label: 'Lernen', icon: IconCards, color: 'nav-c2' },
  { id: 'darstellung', label: 'Darstellung', icon: IconMoon, color: 'nav-c6' },
  { id: 'daten', label: 'Daten & Sync', icon: IconRefresh, color: 'nav-c5' },
  { id: 'app', label: 'Über die App', icon: IconHelp, color: 'nav-c4' },
] as const;

/** Tabs for the areas (left, or on top on small windows) plus a search over all settings. */
function SettingsNav({ tab, setTab, query, setQuery }: { tab: string; setTab: (t: string) => void; query: string; setQuery: (q: string) => void }) {
  const location = useLocation();
  const { t } = useT();
  // a link like /settings#lernen or /settings#shortcuts opens that tab (and scrolls if needed)
  useEffect(() => {
    const h = location.hash.slice(1);
    if (AREAS.some((a) => a.id === h)) setTab(h);
    else if (h === 'shortcuts') {
      setTab('app');
      requestAnimationFrame(() => document.getElementById('shortcuts')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash]);
  return (
    <nav className="settings-nav" aria-label="Bereiche der Einstellungen">
      <input
        type="search"
        className="input settings-search"
        placeholder="Einstellung suchen …"
        aria-label="Einstellungen durchsuchen"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="settings-tabs" role="tablist">
        {AREAS.map((a) => (
          <a
            key={a.id}
            href={`#${a.id}`}
            role="tab"
            aria-selected={!query && tab === a.id}
            className={`${a.color}${!query && tab === a.id ? ' on' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              setQuery('');
              setTab(a.id);
              window.history.replaceState(null, '', `#${a.id}`);
            }}
          >
            <a.icon size={15} />
            <span>{t(`set.area.${a.id}` as I18nKey)}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

/** Hides the panels that don't contain the search words (data attribute only – React's own markup stays untouched). */
function useSettingsSearch(query: string, deps: unknown[]) {
  useEffect(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const body = document.querySelector('.settings-body');
    if (!body) return;
    let hits = 0;
    body.querySelectorAll<HTMLElement>('.settings-area').forEach((area) => {
      let areaHits = 0;
      area.querySelectorAll<HTMLElement>(':scope > section, :scope > .panel, :scope > div:not(.settings-area-title)').forEach((p) => {
        const hit = !words.length || words.every((w) => (p.textContent ?? '').toLowerCase().includes(w));
        p.toggleAttribute('data-miss', !hit);
        if (hit) areaHits++;
      });
      area.toggleAttribute('data-miss', words.length > 0 && areaHits === 0);
      hits += areaHits;
    });
    body.toggleAttribute('data-nohits', words.length > 0 && hits === 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, ...deps]);
}
import { checkForUpdate, installUpdate, useUpdate } from '../lib/update';



export default function Settings() {
  const settings = useStore((s) => s.data.settings);
  const { lang, t } = useT();
  const focusProfile = settings.focusProfile ?? 'all';
  const hiddenTools = settings.hiddenTools ?? [];
  const apiKey = useStore((s) => s.apiKey);
  const privacy = useStore((s) => s.privacy);
  const [tab, setTab] = useState<string>(() => {
    const h = window.location.hash.slice(1);
    if (h === 'shortcuts') return 'app';
    return AREAS.some((a) => a.id === h) ? h : AREAS[0].id;
  });
  const [query, setQuery] = useState('');
  useSettingsSearch(query, [tab, settings]);
  const [key, setKey] = useState(apiKey);
  const [show, setShow] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [manage, setManage] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const info = PROVIDERS[settings.provider];
  const [usageTick, setUsageTick] = useState(0);
  const usage = monthlyAiUsage(Date.now());
  void usageTick;

  useEffect(() => {
    document.title = 'Einstellungen – Merkora';
  }, []);
  useEffect(() => {
    setKey(apiKey);
  }, [apiKey]);

  const saveKey = () => {
    setApiKey(key);
    setStatus({ ok: true, text: key.trim() ? 'Key gespeichert.' : 'Key entfernt.' });
  };

  const test = async () => {
    setApiKey(key);
    setBusy('test');
    setStatus(null);
    try {
      await testConnection();
      setStatus({ ok: true, text: `Verbindung zu ${info.short} funktioniert.` });
    } catch (e) {
      setStatus({ ok: false, text: (e as Error).message });
    } finally {
      setBusy('');
    }
  };

  const loadModels = async () => {
    setApiKey(key);
    setBusy('models');
    setStatus(null);
    try {
      const m = await listModels();
      setModels(m);
      setStatus({ ok: true, text: `${m.length} Modelle gefunden.` });
    } catch (e) {
      setStatus({ ok: false, text: (e as Error).message });
    } finally {
      setBusy('');
    }
  };

  const importFile = async (f?: File) => {
    if (!f) return;
    try {
      const d = JSON.parse(await f.text()) as Data;
      const v = (d as { version?: number }).version;
      if ((v !== 1 && v !== 2) || !Array.isArray(d.decks)) throw new Error('Unbekanntes Format');
      if (!replaceAll(d)) throw new Error('Unbekanntes Format');
      setStatus({ ok: true, text: `Import erfolgreich: ${d.decks.length} Decks.` });
    } catch (e) {
      setStatus({ ok: false, text: `Import fehlgeschlagen: ${(e as Error).message}` });
    }
  };

  return (
    <div className="page settings-page">
      <header className="page-head">
        <div className="page-title">
          <h1>{t('set.title')}</h1>
          <p className="page-intro">Lernen, KI, Darstellung, Sync und Daten – alles, was du an Merkora anpassen kannst.</p>
        </div>
      </header>
      <div className="settings-layout">
      <SettingsNav tab={tab} setTab={setTab} query={query} setQuery={setQuery} />
      <div className="settings-body" data-tab={query.trim() ? '' : tab}>
      <p className="settings-nohits muted">Keine Einstellung gefunden – versuch ein anderes Wort.</p>
      <div id="ki" className="settings-area">
      <h2 className="settings-area-title">KI</h2>
      <section className="panel">
        <h2>{SECOND_MODEL ? 'KI für Inhalte' : 'KI'}</h2>
        <p className="muted">
          {SECOND_MODEL
            ? 'Dieses Modell erstellt Karteikarten, Zusammenfassungen, Quiz, Grafiken und den Lernpfad. Für den Chat kannst du weiter unten ein anderes Modell wählen.'
            : 'Dieses Modell macht alles: Karteikarten, Zusammenfassungen, Quiz, Probeprüfungen, Lernpfad, Tutor-Chat und Erklärungen.'}{' '}
          Anfragen gehen direkt von deinem Gerät an den Anbieter.{' '}
          <Link to="/forgot-password" className="small-link">
            Wo bekomme ich einen Key?
          </Link>
        </p>
        <div className="form-grid">
          <div>
            <label className="field-label" htmlFor="s-provider">
              Anbieter
            </label>
            <select
              id="s-provider"
              className="input"
              value={settings.provider}
              onChange={(e) => {
                setSettings({ provider: e.target.value as Provider, model: '', baseUrl: '' });
                setModels([]);
                setStatus(null);
              }}
            >
              {(Object.keys(PROVIDERS) as Provider[]).map((p) => (
                <option key={p} value={p}>
                  {PROVIDERS[p].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="s-model">
              Modell
            </label>
            <div className="input-row">
              <input
                id="s-model"
                className="input"
                list="model-list"
                placeholder={info.defaultModel}
                value={settings.model}
                onChange={(e) => setSettings({ model: e.target.value })}
              />
              <button type="button" className="btn outline sm" onClick={loadModels} disabled={!!busy}>
                {busy === 'models' ? '…' : 'Laden'}
              </button>
            </div>
            <datalist id="model-list">
              {(models.length ? models : info.models).map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>
        </div>
        {settings.provider === 'local' ? (
          <div className="lai-web-box" style={{ marginTop: 10 }}>
            <b>Lokale KI aktiv (kein API-Key nötig):</b> Modelle lädst und verwaltest du direkt unter{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => document.getElementById('local-ai')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            >
              Merkora Lokale KI ↓
            </button>
          </div>
        ) : (
          <>
            <label className="field-label" htmlFor="s-key">
              API-Key
            </label>
            <div className="input-row">
              <div className="input-wrap grow">
                <input
                  id="s-key"
                  className="input"
                  type={show ? 'text' : 'password'}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={`Dein Key (${info.keyHint})`}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
                <button type="button" className="eye" aria-label={show ? 'Key verbergen' : 'Key anzeigen'} onClick={() => setShow(!show)}>
                  {show ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                </button>
              </div>
              <button type="button" className="btn outline" onClick={saveKey}>
                Speichern
              </button>
            </div>
          </>
        )}
        {(settings.provider === 'custom' || settings.provider === 'openrouter') && (
          <>
            <label className="field-label" htmlFor="s-base">
              Server-Adresse
            </label>
            <input
              id="s-base"
              className="input"
              placeholder={info.baseUrl}
              value={settings.baseUrl}
              onChange={(e) => setSettings({ baseUrl: e.target.value })}
            />
          </>
        )}
        {settings.provider === 'anthropic' && (
          <label className="check-row">
            <input type="checkbox" checked={settings.claudeBatch} onChange={(e) => setSettings({ claudeBatch: e.target.checked })} />
            <span>
              Größere Aufgaben (Zusammenfassung, Quiz, Karten) als Claude-Hintergrundauftrag senden – läuft weiter, auch wenn du das
              Fenster schließt, dauert aber meist ein paar Minuten und kostet nur die Hälfte.
            </span>
          </label>
        )}
        <label className="check-row">
          <input type="checkbox" checked={privacy.keepKey} onChange={(e) => setPrivacy({ keepKey: e.target.checked, consent: privacy.consent === 'unset' ? 'custom' : privacy.consent })} />
          <span>Key auf diesem Gerät merken (sonst nur bis zum Schließen des Tabs)</span>
        </label>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn outline" onClick={test} disabled={!!busy}>
            {busy === 'test' ? 'Wird geprüft …' : 'Verbindung testen'}
          </button>
          <button
            type="button"
            className="btn outline"
            disabled={!!busy}
            title="Sucht lokal auf Port 11434 nach Ollama und richtet es direkt ein"
            onClick={() => {
              setBusy('ollama');
              setStatus(null);
              void detectOllama()
                .then((res) => {
                  if (!res.ok) {
                    setStatus({ ok: false, text: 'Kein laufendes Ollama auf localhost:11434 gefunden.' });
                    return;
                  }
                  setSettings({ provider: 'custom', baseUrl: res.url, ...(res.models[0] ? { model: res.models[0] } : {}) });
                  setModels(res.models);
                  setStatus({
                    ok: true,
                    text: res.models.length
                      ? `Ollama erkannt! ${res.models.length} Modelle geladen (aktiv: ${res.models[0]}).`
                      : 'Ollama erkannt! Lade ein Modell mit „ollama pull llama3.1“.',
                  });
                })
                .finally(() => setBusy(''));
            }}
          >
            {busy === 'ollama' ? 'Suche Ollama …' : 'Lokale KI (Ollama) erkennen'}
          </button>
          {apiKey && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setApiKey('');
                setKey('');
                setStatus({ ok: true, text: 'Key gelöscht.' });
              }}
            >
              Key löschen
            </button>
          )}
        </div>
        {status && <div className={status.ok ? 'form-ok' : 'form-error'}>{status.text}</div>}
        <div className="ai-usage-box">
          <div className="row-gap between">
            <b>KI-Nutzung diesen Monat</b>
            {usage.requests > 0 && (
              <button
                type="button"
                className="link-btn small"
                onClick={() => {
                  clearAiUsage();
                  setUsageTick((t) => t + 1);
                }}
              >
                Zähler zurücksetzen
              </button>
            )}
          </div>
          <small className="muted">
            {usage.requests} {usage.requests === 1 ? 'Anfrage' : 'Anfragen'} ·{' '}
            {(usage.inTokens + usage.outTokens).toLocaleString('de-DE')} Tokens · ca.{' '}
            {(usage.estCostUsd * 0.92).toFixed(2).replace('.', ',')} € (~${usage.estCostUsd.toFixed(2)})
          </small>
        </div>
        <CostSettings />
        {SLIDE_FIGURES && <SlideFigureSettings />}
      </section>

      <LocalAiPanel />

      {SECOND_MODEL && <ChatModelPanel />}
      </div>

      <div id="addons" className="settings-area">
      <h2 className="settings-area-title">Extra-Apps</h2>
      <AddonsManager />
      </div>

      <div id="lernen" className="settings-area">
      <h2 className="settings-area-title">Lernen</h2>
      <LearningPanel />
      <GoalSettings />
      <StreakProtectionPanel />
      <RemindersPanel />
      {isDesktop && !isAndroid && (
        <section className="panel" id="java-runtime">
          <h2>Lokale Laufzeiten (Java)</h2>
          <p className="muted">
            Für Java-Code im Code-Labor und in Programmieraufgaben – läuft direkt auf diesem PC, schnell und ohne Internet.
          </p>
          <JavaSetup />
        </section>
      )}
      </div>

      <div id="darstellung" className="settings-area">
      <h2 className="settings-area-title">{t('set.area.darstellung')}</h2>
      <section className="panel">
        <h2>{t('set.lang')} &amp; {t('set.profile')}</h2>
        <div style={{ marginBottom: 14 }}>
          <span className="field-label">{t('set.lang')}</span>
          <div className="seg" role="radiogroup" aria-label={t('set.lang')}>
            {UI_LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={lang === l.id}
                className={`seg-btn ${lang === l.id ? 'on' : ''}`}
                onClick={() => setSettings({ uiLang: l.id as UiLang })}
              >
                {l.native}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="field-label">{t('set.profile')}</span>
          <div className="fp-grid" role="radiogroup" aria-label={t('set.profile')}>
            {FOCUS_PROFILES.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={focusProfile === p.id}
                className={`fp-card${focusProfile === p.id ? ' on' : ''}`}
                onClick={() => setSettings({ focusProfile: p.id })}
              >
                <b>{p.label}</b>
                <small className="muted">{p.desc}</small>
              </button>
            ))}
          </div>
          <details style={{ marginTop: 10 }}>
            <summary className="small muted" style={{ cursor: 'pointer' }}>
              Einzelne Werkzeuge ein-/ausblenden ({TOOL_CATALOG.length - hiddenTools.length} / {TOOL_CATALOG.length})
            </summary>
            <div className="fp-tool-list">
              {TOOL_CATALOG.map((tool) => {
                const visible = isToolVisible(tool.id, focusProfile, hiddenTools);
                const manuallyHidden = hiddenTools.includes(tool.id);
                return (
                  <label key={tool.id} className="check-row small">
                    <input
                      type="checkbox"
                      checked={!manuallyHidden}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? hiddenTools.filter((x) => x !== tool.id)
                          : [...new Set([...hiddenTools, tool.id])];
                        setSettings({ hiddenTools: next });
                      }}
                    />
                    <span>
                      {tool.label}
                      {!visible && !manuallyHidden ? ' (durch Profil ausgeblendet)' : ''}
                    </span>
                  </label>
                );
              })}
            </div>
          </details>
          <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
            <span className="field-label">Startseite &amp; Bereiche</span>
            {(() => {
              const { hidden } = resolveHomeLayout(settings);
              const customized =
                !!settings.cockpitHidden ||
                (settings.homeHidden?.length ?? 0) > 0 ||
                (settings.homeOrder?.length ?? 0) > 0;
              return (
                <>
                  {HOME_WIDGETS.map((w) => (
                    <label key={w.id} className="check-row small">
                      <input
                        type="checkbox"
                        checked={!hidden.has(w.id)}
                        onChange={(e) => setSettings(buildHomeWidgetPatch(settings, w.id, e.target.checked))}
                      />
                      <span>{w.label} auf der Startseite anzeigen</span>
                    </label>
                  ))}
                  {customized && (
                    <div>
                      <button
                        type="button"
                        className="btn outline sm"
                        onClick={() => setSettings({ homeHidden: undefined, homeOrder: undefined, cockpitHidden: false })}
                      >
                        Startseiten-Layout zurücksetzen
                      </button>
                    </div>
                  )}
                </>
              );
            })()}
            {settings.cockpitItems !== undefined && (
              <div>
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => setSettings({ cockpitItems: undefined })}
                >
                  Schnellstart-Kacheln zurücksetzen
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="panel">
        <h2>Farbschema und Animationen</h2>
        <div className="seg" role="radiogroup" aria-label="Farbschema">
          {(
            [
              ['system', 'Wie das System'],
              ['light', 'Hell'],
              ['dark', 'Dunkel'],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={(settings.theme ?? 'system') === v}
              className={`seg-btn ${(settings.theme ?? 'system') === v ? 'on' : ''}`}
              onClick={() => setSettings({ theme: v })}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="check-row">
          <input type="checkbox" checked={settings.animations} onChange={(e) => setSettings({ animations: e.target.checked })} />
          <span>Verspielte Effekte: Pip, Flo, Konfetti, Sterne, hüpfende Knöpfe, Karten-Drehungen und weiche Übergänge.</span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={settings.glass !== false} onChange={(e) => setSettings({ glass: e.target.checked })} />
          <span>Glas-Optik: Seitenleiste, Leisten und Fenster leicht durchscheinend.</span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={settings.pipTips !== false} onChange={(e) => setSettings({ pipTips: e.target.checked })} />
          <span>Pip-Tipps: ab und zu ein kurzer Tipp passend zur Seite.</span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={settings.uiSounds !== false} onChange={(e) => setSettings({ uiSounds: e.target.checked })} />
          <span>Dezente Töne beim Abhaken, bei richtigen und falschen Antworten und beim Stufen-Aufstieg.</span>
        </label>
        {settings.uiSounds !== false && (
          <label className="sound-volume-row">
            <span className="muted small">Lautstärke der Töne</span>
            <input type="range" min={0.1} max={1} step={0.05} value={settings.soundVolume ?? 0.5} onChange={(e) => setSettings({ soundVolume: Number(e.target.value) })} />
            <button type="button" className="btn ghost sm" onClick={() => playUi('right')}>
              Probehören
            </button>
          </label>
        )}
      </section>
      </div>

      <div id="daten" className="settings-area">
      <h2 className="settings-area-title">Daten & Sync</h2>
      <SyncPanel />

      <section className="panel">
        <h2>Deine Daten</h2>
        <PrivacyText />
        <p className="muted small">
          Dein Lernstand wird automatisch gespeichert – kurz nach jeder Änderung und spätestens alle 30 Sekunden.
          {isDesktop && ' Zusätzlich legt die App eine Speicherdatei und jeden Tag eine Sicherungskopie (die letzten 14 Tage) an.'}
        </p>
        {isDesktop && !isAndroid && (
          <button type="button" className="btn ghost sm" onClick={() => desktop?.openDataFolder()}>
            Speicherordner öffnen
          </button>
        )}
        <div className="row-gap">
          <button type="button" className="btn outline" onClick={() => setManage(true)}>
            Datenschutz-Auswahl ändern
          </button>
          <button
            type="button"
            className="btn outline"
            onClick={() => {
              download(`merkora-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(getState().data, null, 2));
              notify('Sicherung heruntergeladen.');
            }}
          >
            <IconDownload size={16} /> Sicherung herunterladen
          </button>
          <button type="button" className="btn outline" onClick={() => fileRef.current?.click()}>
            <IconUpload size={16} /> Sicherung laden
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
          <button type="button" className="btn danger" onClick={() => setConfirmReset(true)}>
            Alles zurücksetzen
          </button>
        </div>
      </section>
      <section className="panel">
        <SnapshotsPanel />
      </section>
      {isDesktop && (
        <section className="panel">
          <BackupsPanel />
        </section>
      )}
      </div>

      <div id="app" className="settings-area">
      <h2 className="settings-area-title">Über die App</h2>
      {isAndroid ? (
        <ApkUpdatePanel />
      ) : (
        isDesktop && <UpdatePanel />
      )}
      <section className="panel">
        <h2>Einführung</h2>
        <p className="muted">Pip zeigt dir in vier kurzen Schritten, wie Merkora funktioniert.</p>
        <button type="button" className="btn outline" onClick={() => setSettings({ tourDone: false })}>
          Einführung nochmal ansehen
        </button>
      </section>
      <section className="panel" id="shortcuts">
        <h2>Tastenkürzel</h2>
        <p className="muted">
          Überall in Merkora mit <kbd>?</kbd> direkt erreichbar – im Lernmodus öffnet <kbd>?</kbd> die Schnellhilfe zur Runde.
        </p>
        <div className="sc-groups">
          <div className="sc-group">
            <h3>Global</h3>
            <div className="shortcuts-list">
              <kbd>Strg + K</kbd> <span>Suchen &amp; Befehle</span>
              <kbd>/</kbd> <span>Schnellsuche öffnen</span>
              <kbd>Strg + Shift + N</kbd> <span>Schnell erfassen</span>
              <kbd>Alt + Shift + M</kbd> <span>Global Quick-Capture</span>
              <kbd>Strg + B</kbd> <span>Seitenleiste ein-/ausklappen</span>
              <kbd>?</kbd> <span>Tastenkürzel öffnen</span>
              <kbd>Esc</kbd> <span>Dialog schließen</span>
            </div>
          </div>
          <div className="sc-group">
            <h3>Lernrunde</h3>
            <div className="shortcuts-list">
              <kbd>Leertaste</kbd> <span>Karte umdrehen</span>
              <kbd>1</kbd> <span>Nochmal</span>
              <kbd>2</kbd> <span>Schwer</span>
              <kbd>3</kbd> <span>Gut</span>
              <kbd>4</kbd> <span>Einfach</span>
              <kbd>Z</kbd> <span>Bewertung rückgängig</span>
              <kbd>H</kbd> <span>Hinweis ein-/ausblenden</span>
              <kbd>E</kbd> <span>Karte bearbeiten</span>
            </div>
          </div>
          <div className="sc-group">
            <h3>Code-Labor</h3>
            <div className="shortcuts-list">
              <kbd>Strg + Enter</kbd> <span>Code ausführen</span>
              <kbd>Strg + Leertaste</kbd> <span>Vorschläge anzeigen</span>
            </div>
          </div>
        </div>
        {inTauri && !isAndroid && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
            <b>Desktop Global Quick-Capture (funktioniert auch aus anderen Apps)</b>
            <p className="muted small" style={{ margin: '4px 0 8px' }}>
              Öffnet Merkora sofort mit dem Schnell-Erfassen-Fenster – selbst wenn das Fenster minimiert ist.
            </p>
            <div className="seg compact" role="radiogroup" aria-label="Globaler Quick-Capture Shortcut">
              {[
                { label: 'Alt + Shift + M', val: 'Alt+Shift+M' },
                { label: 'Strg + Shift + Leertaste', val: 'Ctrl+Shift+Space' },
                { label: 'Aus', val: '' },
              ].map((opt) => {
                const cur = settings.globalShortcut ?? 'Alt+Shift+M';
                return (
                  <button
                    key={opt.label}
                    type="button"
                    role="radio"
                    aria-checked={cur === opt.val}
                    className={cur === opt.val ? 'on' : ''}
                    onClick={() => {
                      setSettings({ globalShortcut: opt.val });
                      void setGlobalShortcut(opt.val || null)
                        .then(() => notify(opt.val ? `Globaler Shortcut: ${opt.label}` : 'Globaler Shortcut deaktiviert'))
                        .catch((e: unknown) => notify(String((e as Error)?.message ?? e)));
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
      <p className="muted small version-line">Merkora Version {APP_VERSION}</p>
      </div>
      </div>
      </div>
      {manage && <ManagePrivacy onClose={() => setManage(false)} />}
      {confirmReset && (
        <ConfirmModal
          title="Alles zurücksetzen?"
          text="Alle Decks, Karten, dein Fortschritt und dein API-Key werden von diesem Gerät gelöscht. Lade vorher eine Sicherung herunter, wenn du sie behalten willst."
          confirm="Alles löschen"
          onClose={() => setConfirmReset(false)}
          onConfirm={resetAll}
        />
      )}
    </div>
  );
}

/** A separate (e.g. faster or cheaper) model for talking with the learner: tutor chat, explanations, grading. */
function ChatModelPanel() {
  const settings = useStore((s) => s.data.settings);
  const chatKey = useStore((s) => s.chatKey);
  const mainKey = useStore((s) => s.apiKey);
  const [key, setKey] = useState(chatKey);
  const [show, setShow] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [busy, setBusy] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    setKey(chatKey);
  }, [chatKey]);
  const p = settings.chatProvider;
  const info = PROVIDERS[p];
  const sameProvider = p === settings.provider;

  const test = async () => {
    setChatKey(key);
    setBusy('test');
    setStatus(null);
    try {
      await testConnection('chat');
      setStatus({ ok: true, text: `Chat-Modell über ${info.short} funktioniert.` });
    } catch (e) {
      setStatus({ ok: false, text: (e as Error).message });
    } finally {
      setBusy('');
    }
  };
  const loadModels = async () => {
    setChatKey(key);
    setBusy('models');
    setStatus(null);
    try {
      const m = await listModels('chat');
      setModels(m);
      setStatus({ ok: true, text: `${m.length} Modelle gefunden.` });
    } catch (e) {
      setStatus({ ok: false, text: (e as Error).message });
    } finally {
      setBusy('');
    }
  };

  return (
    <section className="panel">
      <h2>KI für den Chat</h2>
      <p className="muted">Für Gespräche mit Pip, Erklärungen zu Karten und das Bewerten getippter Antworten.</p>
      <label className="check-row">
        <input type="checkbox" checked={settings.chatSeparate} onChange={(e) => setSettings({ chatSeparate: e.target.checked })} />
        <span>
          <b>Anderes Modell für den Chat verwenden</b> – z. B. ein schnelles, günstiges Modell zum Plaudern und ein starkes für die
          Inhalte. {settings.chatSeparate ? '' : 'Gerade nutzt der Chat dasselbe Modell wie die Inhalte.'}
        </span>
      </label>
      {settings.chatSeparate && (
        <>
          <div className="form-grid">
            <div>
              <label className="field-label" htmlFor="c-provider">
                Anbieter
              </label>
              <select
                id="c-provider"
                className="input"
                value={p}
                onChange={(e) => {
                  setSettings({ chatProvider: e.target.value as Provider, chatModel: '', chatBaseUrl: '' });
                  setModels([]);
                  setStatus(null);
                }}
              >
                {(Object.keys(PROVIDERS) as Provider[]).map((x) => (
                  <option key={x} value={x}>
                    {PROVIDERS[x].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="c-model">
                Modell
              </label>
              <div className="input-row">
                <input
                  id="c-model"
                  className="input"
                  list="chat-model-list"
                  placeholder={info.defaultModel}
                  value={settings.chatModel}
                  onChange={(e) => setSettings({ chatModel: e.target.value })}
                />
                <button type="button" className="btn outline sm" onClick={loadModels} disabled={!!busy}>
                  {busy === 'models' ? '…' : 'Laden'}
                </button>
              </div>
              <datalist id="chat-model-list">
                {(models.length ? models : info.models).map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
          </div>
          <label className="field-label" htmlFor="c-key">
            API-Key für den Chat {sameProvider && mainKey ? '(leer lassen = Key von oben verwenden)' : ''}
          </label>
          <div className="input-row">
            <div className="input-wrap grow">
              <input
                id="c-key"
                className="input"
                type={show ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                placeholder={`Key (${info.keyHint})`}
                value={key}
                onChange={(e) => setKey(e.target.value)}
              />
              <button type="button" className="eye" aria-label={show ? 'Key verbergen' : 'Key anzeigen'} onClick={() => setShow(!show)}>
                {show ? <IconEyeOff size={18} /> : <IconEye size={18} />}
              </button>
            </div>
            <button
              type="button"
              className="btn outline"
              onClick={() => {
                setChatKey(key);
                setStatus({ ok: true, text: key.trim() ? 'Chat-Key gespeichert.' : 'Chat-Key entfernt.' });
              }}
            >
              Speichern
            </button>
          </div>
          {(p === 'custom' || p === 'openrouter') && (
            <>
              <label className="field-label" htmlFor="c-base">
                Server-Adresse
              </label>
              <input
                id="c-base"
                className="input"
                placeholder={info.baseUrl}
                value={settings.chatBaseUrl}
                onChange={(e) => setSettings({ chatBaseUrl: e.target.value })}
              />
            </>
          )}
          {!key.trim() && !(sameProvider && mainKey) && p !== 'custom' && (
            <p className="muted small">
              Ohne Key funktioniert der Chat nicht – bitte einen Key eintragen.
            </p>
          )}
          <div className="row-gap">
            <button type="button" className="btn outline" onClick={test} disabled={!!busy}>
              {busy === 'test' ? 'Wird geprüft …' : 'Chat-Verbindung testen'}
            </button>
          </div>
          {status && <div className={status.ok ? 'form-ok' : 'form-error'}>{status.text}</div>}
        </>
      )}
    </section>
  );
}
/** Version and updates of the desktop app. */
function UpdatePanel() {
  const u = useUpdate();
  const busy = u.status === 'checking' || u.status === 'downloading' || u.status === 'installing';
  return (
    <section className="panel">
      <h2>Updates</h2>
      <p className="muted">
        Merkora sucht beim Start und alle paar Stunden nach einer neuen Version und zeigt dann oben einen Hinweis. Installiert wird erst,
        wenn du es bestätigst.
      </p>
      <div className="row-gap">
        <button type="button" className="btn outline" onClick={() => void checkForUpdate(true)} disabled={busy}>
          {u.status === 'checking' ? 'Wird gesucht …' : 'Nach Updates suchen'}
        </button>
        {u.status === 'available' && (
          <button type="button" className="btn primary" onClick={() => void installUpdate()}>
            Version {u.version} installieren
          </button>
        )}
      </div>
      {u.status === 'none' && <div className="form-ok">Du hast die neueste Version ({APP_VERSION}).</div>}
      {u.status === 'available' && <div className="form-ok">Version {u.version} ist verfügbar.</div>}
      {(u.status === 'downloading' || u.status === 'installing') && <div className="form-ok">Update läuft – Merkora startet gleich neu.</div>}
      {u.status === 'error' && <div className="form-error">{u.error}</div>}
    </section>
  );
}
