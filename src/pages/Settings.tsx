import { useEffect, useRef, useState } from 'react';
import { playUi } from '../lib/uiSound';
import { Link, useLocation } from 'react-router-dom';
import { ManagePrivacy, PrivacyText } from '../components/Consent';
import { IconCards, IconDownload, IconEye, IconEyeOff, IconHelp, IconMoon, IconRefresh, IconSparkle, IconUpload } from '../components/Icons';
import { ConfirmModal } from '../components/Modal';
import { ModelPicker } from '../components/ModelPicker';
import { AiPresetsBar } from '../components/AiPresetsBar';
import { PROVIDERS, detectOllama, testConnection } from '../lib/ai';
import { clearAiUsage, getMonthlyBudgetEur, monthlyAiUsage, setMonthlyBudgetEur } from '../lib/aiUsage';
import { inTauri, setGlobalShortcut } from '../lib/desktop';
import { FOCUS_PROFILES, focusProfileCopy, isToolVisible } from '../lib/focusProfiles';
import { UI_LANGS, useT, type I18nKey, type UiLang } from '../lib/i18n';
import { AI_STYLES, EXPERIENCE_MODES, experienceSettingsPatch, normalizeExperienceMode } from '../lib/learnerProfile';
import { normalizePalette, PALETTES, transitionThemeChange, useResolvedTheme } from '../lib/theme';
import { aquaStats, PIP_ACCESSORIES, unlockedAccessories } from '../lib/aquarium';
import { HomeCustomizeModal } from '../components/HomeCustomizeModal';
import { Mascot } from '../components/Mascot';
import { normalizeToolId, TOOL_CATALOG, toolCopy } from '../lib/toolsCatalog';
import { createSnapshot } from '../lib/snapshots';
import { desktop, getState, isAndroid, isDesktop, replaceAll, resetAll, setApiKey, setChatKey, setPipCustomization, setPrivacy, setSettings, useStore, type Data, type Provider, type SoundPlayerStyle } from '../lib/store';
import { download } from '../lib/util';
import { notify } from '../lib/undo';
import { APP_VERSION, SECOND_MODEL, SLIDE_FIGURES } from '../config';
import { SyncPanel } from '../components/SyncPanel';
import { ApkUpdatePanel } from '../components/ApkUpdate';
import { JavaSetup } from '../components/JavaSetup';
import { AiCacheSettings, BackupsPanel, CostSettings, GoalSettings, LearningPanel, PiiGuardSettings, RemindersPanel, SnapshotsPanel, StorageHealthPanel, StreakProtectionPanel, SlideFigureSettings, VacationPanel } from '../components/SettingsExtras';
import { AddonsManager, LocalAiPanel } from '../components/AddonsManager';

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
  const { lang, t, l } = useT();
  const resolvedTheme = useResolvedTheme();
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
    <nav className="settings-nav" aria-label={l('Bereiche der Einstellungen', 'Settings sections', 'Sections des paramètres')}>
      <div className="settings-search-wrap">
        <input
          type="search"
          className="input settings-search"
          placeholder={l('Einstellung suchen …', 'Search settings …', 'Rechercher …')}
          aria-label={l('Einstellungen durchsuchen', 'Search settings', 'Rechercher dans les paramètres')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && query) {
              e.preventDefault();
              setQuery('');
            }
          }}
        />
        {query && (
          <button
            type="button"
            className="settings-search-clear"
            aria-label={l('Suche leeren', 'Clear search', 'Effacer la recherche')}
            title={l('Suche leeren', 'Clear search', 'Effacer')}
            onClick={() => setQuery('')}
          >
            ×
          </button>
        )}
      </div>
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

const SETTINGS_SYNONYMS: Record<string, string[]> = {
  dark: ['dunkel', 'farbschema', 'aussehen'],
  darkmode: ['dunkel', 'farbschema', 'aussehen'],
  nacht: ['dunkel', 'farbschema'],
  night: ['dunkel', 'farbschema'],
  light: ['hell', 'farbschema', 'aussehen'],
  mode: ['dunkel', 'hell', 'farbschema', 'stil', 'modus'],
  theme: ['farbschema', 'farbwelt', 'aussehen', 'dunkel'],
  color: ['farbwelt', 'farbschema', 'aussehen'],
  farbe: ['farbwelt', 'farbschema', 'aussehen'],
  palette: ['farbwelt', 'aussehen'],
  api: ['schlüssel', 'anbieter', 'ki'],
  apikey: ['schlüssel', 'anbieter', 'ki'],
  key: ['schlüssel', 'zugangsdaten', 'ki'],
  token: ['schlüssel', 'tokens', 'ki'],
  openai: ['anbieter', 'ki', 'modell'],
  claude: ['anbieter', 'ki', 'modell'],
  anthropic: ['anbieter', 'ki', 'modell'],
  gemini: ['anbieter', 'ki', 'modell'],
  openrouter: ['anbieter', 'ki', 'modell'],
  ollama: ['lokal', 'anbieter', 'ki'],
  budget: ['monatsbudget', 'ki-nutzung', 'kosten'],
  euro: ['monatsbudget', 'ki-nutzung', 'kosten'],
  limit: ['monatsbudget', 'ki-nutzung', 'kosten'],
  preis: ['kosten', 'monatsbudget', 'ki-nutzung'],
  cost: ['kosten', 'monatsbudget', 'ki-nutzung'],
  font: ['schriftgröße', 'lesen'],
  schrift: ['schriftgröße'],
  size: ['schriftgröße'],
  sound: ['töne', 'audio-player', 'lautstärke'],
  audio: ['audio-player', 'töne', 'radio'],
  ton: ['töne', 'lautstärke'],
  musik: ['audio-player', 'radio'],
  volume: ['lautstärke'],
  language: ['sprache'],
  english: ['sprache'],
  deutsch: ['sprache'],
  backup: ['sicherung', 'daten'],
  export: ['sicherung', 'herunterladen'],
  import: ['sicherung', 'laden'],
  json: ['sicherung', 'daten'],
  cloud: ['sync', 'daten'],
  reset: ['zurücksetzen', 'löschen'],
  shortcut: ['tastenkürzel'],
  shortcuts: ['tastenkürzel'],
  hotkey: ['tastenkürzel'],
  hotkeys: ['tastenkürzel'],
  keyboard: ['tastenkürzel'],
  mascot: ['pip', 'accessoires'],
  maskottchen: ['pip', 'accessoires'],
  animation: ['verspielt', 'effekte'],
  home: ['startseite'],
  dashboard: ['startseite'],
  widget: ['startseite'],
  widgets: ['startseite'],
  streak: ['serie', 'streak'],
  vacation: ['urlaub'],
  holiday: ['urlaub'],
  privacy: ['datenschutz', 'pii', 'schleuse'],
  pii: ['datenschutz-schleuse', 'datenschutz', 'iban', 'matrikel'],
  iban: ['datenschutz-schleuse', 'pii'],
  matrikel: ['datenschutz-schleuse', 'pii'],
  anonym: ['datenschutz-schleuse', 'pii'],
  cache: ['0-cent-wiederholung', 'ki-cache', 'zwischenspeicher'],
  local: ['lokal'],
  offline: ['lokal', '0-cent-wiederholung'],
};

function expandSearchWord(w: string): string[] {
  const out = [w];
  const direct = SETTINGS_SYNONYMS[w];
  if (direct) out.push(...direct);
  if (w.length >= 3) {
    for (const [k, vals] of Object.entries(SETTINGS_SYNONYMS)) {
      if (k !== w && k.startsWith(w)) out.push(...vals);
    }
  }
  return out;
}

/** Hides the panels that don't contain the search words (data attribute only – React's own markup stays untouched). */
function useSettingsSearch(query: string, deps: unknown[]) {
  useEffect(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const expanded = words.map(expandSearchWord);
    const body = document.querySelector('.settings-body');
    if (!body) return;
    let hits = 0;
    body.querySelectorAll<HTMLElement>('.settings-area').forEach((area) => {
      let areaHits = 0;
      area.querySelectorAll<HTMLElement>(':scope > section, :scope > .panel, :scope > div:not(.settings-area-title)').forEach((p) => {
        const hay = (p.textContent ?? '').toLowerCase();
        const hit = !expanded.length || expanded.every((alts) => alts.some((term) => hay.includes(term)));
        p.toggleAttribute('data-miss', !hit);
        p.toggleAttribute('data-hit', words.length > 0 && hit);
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
  const fullData = useStore((s) => s.data);
  const settings = fullData.settings;
  const { lang, t, l } = useT();
  const resolvedTheme = useResolvedTheme();
  const focusProfile = settings.focusProfile ?? 'all';
  const hiddenTools = settings.hiddenTools ?? [];
  const normalizedHidden = Array.from(
    new Set(hiddenTools.map((x) => normalizeToolId(x)).filter((x): x is NonNullable<typeof x> => Boolean(x))),
  );
  const hiddenSet = new Set(normalizedHidden);
  const apiKey = useStore((s) => s.apiKey);
  const privacy = useStore((s) => s.privacy);
  const [homeCustOpen, setHomeCustOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(settings.displayName ?? '');
  const [interestsDraft, setInterestsDraft] = useState(settings.aiInterests ?? '');
  const [customPromptDraft, setCustomPromptDraft] = useState(settings.aiCustomPrompt ?? '');
  useEffect(() => setNameDraft(settings.displayName ?? ''), [settings.displayName]);
  useEffect(() => setInterestsDraft(settings.aiInterests ?? ''), [settings.aiInterests]);
  useEffect(() => setCustomPromptDraft(settings.aiCustomPrompt ?? ''), [settings.aiCustomPrompt]);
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
  const [importStatus, setImportStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pendingImport, setPendingImport] = useState<{ data: Data; decks: number; cards: number; fileName: string } | null>(null);
  const [busy, setBusy] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [manage, setManage] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const info = PROVIDERS[settings.provider];
  const [usageTick, setUsageTick] = useState(0);
  const [budgetDraft, setBudgetDraft] = useState<string>(() => {
    const cur = getMonthlyBudgetEur();
    return cur !== null ? String(cur).replace('.', ',') : '';
  });
  const usage = monthlyAiUsage(Date.now());
  const monthlyBudgetEur = getMonthlyBudgetEur();
  void usageTick;

  const commitMonthlyBudget = (raw: string) => {
    setBudgetDraft(raw);
    const cleaned = raw.trim().replace(',', '.');
    if (!cleaned) {
      setMonthlyBudgetEur(null);
      setUsageTick((n) => n + 1);
      return;
    }
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed) && parsed > 0) {
      setMonthlyBudgetEur(parsed);
      setUsageTick((n) => n + 1);
    }
  };

  useEffect(() => {
    document.title = `${t('set.title')} – Merkora`;
  }, [t]);
  useEffect(() => {
    setKey(apiKey);
  }, [apiKey]);

  const saveKey = () => {
    setApiKey(key);
    setStatus({ ok: true, text: key.trim() ? 'KI-Schlüssel gespeichert.' : 'KI-Schlüssel entfernt.' });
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

  const importFile = async (f?: File) => {
    if (!f) return;
    setImportStatus(null);
    try {
      const d = JSON.parse(await f.text()) as Data;
      const v = (d as { version?: number }).version;
      if ((v !== 1 && v !== 2) || !Array.isArray(d.decks)) throw new Error('Unbekanntes Format');
      const cards = d.decks.reduce((acc, dk) => acc + (Array.isArray(dk?.cards) ? dk.cards.length : 0), 0);
      setPendingImport({ data: d, decks: d.decks.length, cards, fileName: f.name });
    } catch (e) {
      setImportStatus({ ok: false, text: `Import fehlgeschlagen: ${(e as Error).message}` });
    }
  };

  const confirmImport = async () => {
    const item = pendingImport;
    if (!item) return;
    try {
      await createSnapshot('Vor Backup-Import');
    } catch {
      /* snapshot best-effort */
    }
    if (!replaceAll(item.data)) {
      setImportStatus({ ok: false, text: 'Import fehlgeschlagen: Unbekanntes Format' });
      return;
    }
    setImportStatus({ ok: true, text: `Import erfolgreich: ${item.decks} Decks (${item.cards} Karten).` });
    notify(`Sicherung geladen: ${item.decks} Decks`);
  };

  return (
    <div className="page settings-page">
      <header className="page-head">
        <div className="page-title">
          <h1>{t('set.title')}</h1>
          <p className="page-intro">
            {l(
              'Lernen, KI, Darstellung, Sync und Daten – alles, was du an Merkora anpassen kannst.',
              'Learning, AI, appearance, sync and data – everything you can personalize in Merkora.',
              'Apprentissage, IA, apparence, sync et données – tout ce que vous pouvez personnaliser.',
            )}
          </p>
        </div>
      </header>
      <div className="settings-layout">
      <SettingsNav tab={tab} setTab={setTab} query={query} setQuery={setQuery} />
      <div className="settings-body" data-tab={query.trim() ? '' : tab}>
      <p className="settings-nohits muted">{l('Keine Einstellung gefunden – versuch ein anderes Wort.', 'No matching setting found – try another keyword.', 'Aucun paramètre trouvé.')}</p>
      <div id="ki" className="settings-area">
      <h2 className="settings-area-title">{t('set.area.ki')}</h2>
      <section className="panel">
        <h2>{SECOND_MODEL ? l('KI für Inhalte', 'AI for content', 'IA pour le contenu') : t('set.area.ki')}</h2>
        <p className="muted">
          {SECOND_MODEL
            ? l('Dieses Modell erstellt Karteikarten, Zusammenfassungen, Quiz, Grafiken und den Lernpfad. Für den Chat kannst du weiter unten ein anderes Modell wählen.', 'This model creates cards, summaries, quizzes, diagrams and learning paths. Below you can choose a different model for chat.', 'Ce modèle génère cartes, résumés, quiz et parcours.')
            : l('Dieses Modell macht alles: Karteikarten, Zusammenfassungen, Quiz, Probeprüfungen, Lernpfad, Tutor-Chat und Erklärungen.', 'This model handles everything: flashcards, summaries, quizzes, mock exams, learning paths and AI tutor.', 'Ce modèle gère tout : cartes, résumés, quiz, examens blancs et tuteur IA.')}{' '}
          {l('Anfragen gehen direkt von deinem Gerät an den Anbieter.', 'Requests go directly from your device to the provider.', 'Les requêtes partent directement de votre appareil.')}{' '}
          <Link to="/forgot-password" className="small-link">
            {l('Wo bekomme ich eine KI-Verbindung?', 'Where do I get an AI key?', 'Où obtenir une clé IA ?')}
          </Link>
        </p>
        <AiPresetsBar
          current={{
            provider: settings.provider,
            model: settings.model,
            baseUrl: settings.baseUrl,
            reasoningEffort: settings.reasoningEffort,
            claudeBatch: settings.claudeBatch,
            apiKey: key,
          }}
          onSyncKey={() => {
            if (settings.provider !== 'local' && key.trim() !== apiKey.trim()) setApiKey(key);
          }}
          onApplied={(preset) => {
            setKey(preset.provider === 'local' ? '' : (preset.apiKey ?? ''));
            setModels([]);
            setStatus({ ok: true, text: l(`KI-Preset „${preset.name}“ aktiviert.`, `Activated AI preset "${preset.name}".`, `Préréglage IA « ${preset.name} » activé.`) });
          }}
        />
        <div className="form-grid">
          <div>
            <label className="field-label" htmlFor="s-provider">
              {l('Anbieter', 'Provider', 'Fournisseur')}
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
              {l('Modell', 'Model', 'Modèle')}
            </label>
            <ModelPicker
              id="s-model"
              provider={settings.provider}
              baseUrl={settings.baseUrl}
              value={settings.model}
              onChange={(m) => setSettings({ model: m })}
              hasKey={Boolean(key.trim())}
              purpose="gen"
              liveModels={models}
              onLiveModels={setModels}
              onBeforeLoad={() => setApiKey(key)}
              onStatus={setStatus}
            />
          </div>
        </div>
        {settings.provider === 'local' ? (
          <div className="lai-web-box" style={{ marginTop: 10 }}>
            <b>Lokale PC-KI aktiv (kostenlos &amp; ohne Schlüssel):</b> Modelle lädst und verwaltest du direkt unter{' '}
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
              KI-Schlüssel (Zugangsdaten)
            </label>
            <div className="input-row">
              <div className="input-wrap grow">
                <input
                  id="s-key"
                  className="input"
                  type={show ? 'text' : 'password'}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={`Dein Zugangsschlüssel (${info.keyHint})`}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
                <button type="button" className="eye" aria-label={show ? 'Schlüssel verbergen' : 'Schlüssel anzeigen'} onClick={() => setShow(!show)}>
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
        {settings.provider !== 'local' && (
          <>
            <label className="field-label">{l('Denkaufwand der KI', 'AI reasoning effort', 'Effort de réflexion')}</label>
            <div className="seg compact" role="radiogroup" aria-label={l('Denkaufwand', 'Reasoning effort', 'Effort de réflexion')}>
              {(
                [
                  ['auto', l('Automatisch', 'Auto', 'Auto')],
                  ['low', l('Niedrig (schnell)', 'Low (fast)', 'Bas (rapide)')],
                  ['medium', l('Mittel', 'Medium', 'Moyen')],
                  ['high', l('Hoch (gründlich)', 'High (thorough)', 'Élevé')],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  role="radio"
                  aria-checked={(settings.reasoningEffort ?? 'auto') === val}
                  className={`seg-btn ${(settings.reasoningEffort ?? 'auto') === val ? 'on' : ''}`}
                  onClick={() => setSettings({ reasoningEffort: val })}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="muted small">
              {l(
                '„Automatisch“ hält kleine Aufgaben angenehm schnell. Wähle „Hoch“ nur für besonders knifflige Fragen.',
                '"Auto" keeps quick tasks fast. Pick "High" only for complex reasoning.',
                '« Auto » garde les tâches rapides réactives.',
              )}
            </p>
          </>
        )}
        <label className="check-row">
          <input type="checkbox" checked={privacy.keepKey} onChange={(e) => setPrivacy({ keepKey: e.target.checked, consent: privacy.consent === 'unset' ? 'custom' : privacy.consent })} />
          <span>KI-Verbindung auf diesem Gerät merken (sonst nur bis zum Schließen des Fensters)</span>
        </label>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn outline" onClick={test} disabled={!!busy}>
            {busy === 'test' ? 'Wird geprüft …' : 'Verbindung testen'}
          </button>
          <button
            type="button"
            className="btn outline"
            disabled={!!busy}
            title="Sucht nach einer laufenden lokalen Ollama-Installation auf diesem PC und richtet sie ein"
            onClick={() => {
              setBusy('ollama');
              setStatus(null);
              void detectOllama()
                .then((res) => {
                  if (!res.ok) {
                    setStatus({ ok: false, text: 'Keine laufende lokale Ollama-Instanz auf diesem PC gefunden.' });
                    return;
                  }
                  setSettings({ provider: 'custom', baseUrl: res.url, ...(res.models[0] ? { model: res.models[0] } : {}) });
                  setModels(res.models);
                  setStatus({
                    ok: true,
                    text: res.models.length
                      ? `Lokale KI erkannt! ${res.models.length} Modelle geladen (aktiv: ${res.models[0]}).`
                      : 'Lokale KI erkannt! Lade noch ein Sprachmodell in Ollama herunter.',
                  });
                })
                .finally(() => setBusy(''));
            }}
          >
            {busy === 'ollama' ? 'Suche lokale KI …' : 'Lokale KI (Ollama) erkennen'}
          </button>
          {apiKey && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setApiKey('');
                setKey('');
                setStatus({ ok: true, text: 'KI-Schlüssel gelöscht.' });
              }}
            >
              Schlüssel löschen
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
            {usage.estCostEur.toFixed(2).replace('.', ',')} € (~${usage.estCostUsd.toFixed(2)})
          </small>
          <div className="ai-budget-row">
            <label htmlFor="s-monthly-budget" className="muted small">
              {l('Optionales Monatsbudget (€):', 'Optional monthly budget (€):', 'Budget mensuel optionnel (€) :')}
            </label>
            <div className="ai-budget-input-wrap">
              <input
                id="s-monthly-budget"
                type="text"
                inputMode="decimal"
                className="input sm ai-budget-input"
                placeholder={l('z. B. 5,00', 'e.g. 5.00', 'ex. 5,00')}
                aria-label={l('Optionales KI-Monatsbudget in Euro', 'Optional monthly AI budget in Euro', 'Budget IA mensuel en euros')}
                value={budgetDraft}
                onChange={(e) => commitMonthlyBudget(e.target.value)}
              />
              {monthlyBudgetEur !== null && (
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => commitMonthlyBudget('')}
                  title={l('Budget-Limit entfernen', 'Remove budget limit', 'Supprimer la limite')}
                >
                  ×
                </button>
              )}
            </div>
          </div>
          {monthlyBudgetEur !== null && (() => {
            const pct = Math.min(100, Math.round((usage.estCostEur / monthlyBudgetEur) * 100));
            const stateClass = usage.estCostEur >= monthlyBudgetEur ? 'over' : pct >= 80 ? 'warn' : '';
            return (
              <div className={`ai-budget-meter ${stateClass}`.trim()}>
                <span className="bar mini" aria-hidden="true">
                  <i style={{ width: `${pct}%` }} />
                </span>
                <small className="muted">
                  {usage.estCostEur.toFixed(2).replace('.', ',')} € / {monthlyBudgetEur.toFixed(2).replace('.', ',')} € ({pct} %)
                </small>
              </div>
            );
          })()}
        </div>
        <CostSettings />
        <PiiGuardSettings />
        <AiCacheSettings />
        {SLIDE_FIGURES && <SlideFigureSettings />}
      </section>

      <LocalAiPanel />

      {SECOND_MODEL && <ChatModelPanel />}
      </div>

      <div id="addons" className="settings-area">
      <h2 className="settings-area-title">{t('set.area.addons')}</h2>
      <AddonsManager />
      </div>

      <div id="lernen" className="settings-area">
      <h2 className="settings-area-title">{t('set.area.lernen')}</h2>
      <LearningPanel />
      <GoalSettings />
      <StreakProtectionPanel />
      <VacationPanel />
      <RemindersPanel />
      {isDesktop && !isAndroid && (
        <section className="panel" id="java-runtime">
          <h2>{l('Lokale Laufzeiten (Java)', 'Local Runtime (Java)', 'Environnement Java local')}</h2>
          <p className="muted">
            {l(
              'Für Java-Code im Code-Labor und in Programmieraufgaben – läuft direkt auf diesem PC, schnell und ohne Internet.',
              'Used for Java code in Code Lab and coding tasks – runs locally on your machine, fast and offline.',
              'Pour le code Java dans le Labo – rapide et hors ligne.',
            )}
          </p>
          <JavaSetup />
        </section>
      )}
      </div>

      <div id="darstellung" className="settings-area">
      <h2 className="settings-area-title">{t('set.area.darstellung')}</h2>

      {/* 1. Aussehen & Farbwelt (Live-Vorschau) */}
      <section className="panel">
        <h2>{l('Aussehen & Farbwelt', 'Appearance & Color Worlds', 'Apparence & Palettes')}</h2>
        <div className="seg" role="radiogroup" aria-label={l('Farbschema', 'Theme mode', 'Thème')}>
          {(
            [
              ['system', l('Wie das System', 'System', 'Système')],
              ['light', l('Hell', 'Light', 'Clair')],
              ['dark', l('Dunkel', 'Dark', 'Sombre')],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={(settings.theme ?? 'system') === v}
              className={`seg-btn ${(settings.theme ?? 'system') === v ? 'on' : ''}`}
              onClick={(e) => transitionThemeChange(() => setSettings({ theme: v }), e)}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="field-label">{l('Farbwelt wählen', 'Color world', 'Palette de couleurs')}</span>
        <div className="palette-grid" role="radiogroup" aria-label={l('Farbwelt', 'Color world', 'Palette')}>
          {PALETTES.map((p) => {
            const activePal = normalizePalette(settings.palette);
            const on = activePal === p.id;
            const dark = resolvedTheme === 'dark';
            const sw = dark ? p.swatches.dark : p.swatches.light;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                className={`palette-card${on ? ' on' : ''}`}
                onClick={(e) => transitionThemeChange(() => setSettings({ palette: p.id }), e)}
              >
                <div className="palette-card-top">
                  <b>{p.label[lang]}</b>
                  <span className="palette-dots" aria-hidden="true">
                    <i style={{ background: sw[0] }} />
                    <i style={{ background: sw[1] }} />
                    <i style={{ background: sw[2] }} />
                  </span>
                </div>
                <div className="palette-mini" style={{ background: sw[1] }} aria-hidden="true">
                  <span className="palette-mini-pill" style={{ background: sw[0] }} />
                  <span className="palette-mini-bar" style={{ background: sw[2] }} />
                </div>
                <small>{p.desc[lang]}</small>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 14 }}>
          <span className="field-label">{l('Schriftgröße', 'Font size', 'Taille du texte')}</span>
          <div className="seg compact" role="radiogroup" aria-label={l('Schriftgröße', 'Font size', 'Taille du texte')}>
            {(
              [
                ['normal', l('Normal', 'Normal', 'Normale')],
                ['large', l('Groß (leichter lesbar)', 'Large (easier to read)', 'Grande (plus lisible)')],
              ] as const
            ).map(([v, label]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={(settings.fontScale ?? 'normal') === v}
                className={`seg-btn ${(settings.fontScale ?? 'normal') === v ? 'on' : ''}`}
                onClick={() => setSettings({ fontScale: v })}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="muted small" style={{ marginTop: 6 }}>
            {l(
              'Vergrößert Texte und Bedienelemente in der gesamten App für entspannteres Lesen.',
              'Increases text and control sizes across the entire app for more comfortable reading.',
              'Agrandit le texte dans toute l’application pour une lecture plus confortable.',
            )}
          </p>
        </div>

        <div style={{ marginTop: 14 }}>
          <span className="field-label">
            {l('Audio-Player-Design (Startseite & Popup)', 'Audio player design (Home & Popup)', 'Style du lecteur audio (Accueil & Popup)')}
          </span>
          <div
            className="fp-grid"
            role="radiogroup"
            aria-label={l('Audio-Player-Design', 'Audio player design', 'Style du lecteur audio')}
          >
            {(
              [
                {
                  id: 'compact' as SoundPlayerStyle,
                  label: l('Kompakt Hi-Fi', 'Compact Hi-Fi', 'Hi-Fi compact'),
                  desc: l(
                    'Praktischer, platzsparender Player mit dezenten Retro-Akzenten (LED, Taktil-Tasten & Skalen-Fader) ohne Frequenzleiste.',
                    'Practical, compact player with subtle retro touches (LED, tactile keys & scale fader) without FM tuning bar.',
                    'Lecteur compact et pratique avec accents rétro discrets sans barre de fréquences.',
                  ),
                },
                {
                  id: 'retro' as SoundPlayerStyle,
                  label: l('Retro-Radio (FM-Skala)', 'Retro Radio (FM dial)', 'Radio rétro (cadran FM)'),
                  desc: l(
                    'Klassisches Tischradio mit Lautsprechergitter, beleuchtetem FM-Skalenfenster (88–108 MHz) und leuchtender Nadel.',
                    'Classic tabletop radio with speaker grille, illuminated FM tuning window (88–108 MHz) and glowing needle.',
                    'Radio de table classique avec grille haut-parleur, cadran FM éclairé et aiguille lumineuse.',
                  ),
                },
              ] as const
            ).map((opt) => {
              const currentStyle: SoundPlayerStyle = settings.soundPlayerStyle === 'retro' ? 'retro' : 'compact';
              const on = currentStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`fp-card${on ? ' on' : ''}`}
                  onClick={() => setSettings({ soundPlayerStyle: opt.id })}
                >
                  <b>{opt.label}</b>
                  <small className="muted">{opt.desc}</small>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <label className="check-row">
            <input type="checkbox" checked={settings.glass !== false} onChange={(e) => setSettings({ glass: e.target.checked })} />
            <span>{l('Glas-Optik: Seitenleiste, Leisten und Fenster leicht durchscheinend.', 'Glass look: subtle translucent sidebar, bars and modals.', 'Effet verre : barre latérale et fenêtres translucides.')}</span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={settings.uiSounds !== false} onChange={(e) => setSettings({ uiSounds: e.target.checked })} />
            <span>{l('Dezente Töne beim Abhaken, bei richtigen und falschen Antworten und beim Stufen-Aufstieg.', 'Subtle UI sounds for checkmarks, answers and level-ups.', 'Sons discrets lors des réponses et validations.')}</span>
          </label>
          {settings.uiSounds !== false && (
            <label className="sound-volume-row">
              <span className="muted small">{l('Lautstärke der Töne', 'Sound volume', 'Volume des sons')}</span>
              <input type="range" min={0.1} max={1} step={0.05} value={settings.soundVolume ?? 0.5} onChange={(e) => setSettings({ soundVolume: Number(e.target.value) })} />
              <button type="button" className="btn ghost sm" onClick={() => playUi('right')}>
                {l('Probehören', 'Test', 'Tester')}
              </button>
            </label>
          )}
        </div>
      </section>

      {/* 2. Dein Lern- & KI-Profil */}
      <section className="panel">
        <h2>{l('Dein Lern- & KI-Profil', 'Your Learning & AI Profile', 'Profil d’apprentissage & IA')}</h2>
        <p className="muted">
          {l(
            'Bestimmt Ansprache, Lern-Atmosphäre sowie Stil und Beispielwelt von KI-Tutor, Lektionen und Erklärungen.',
            'Shapes how Merkora greets you, how playful the UI feels, and how the AI tutor & lessons explain concepts.',
            'Personnalise l’accueil, l’ambiance visuelle et le style pédagogique de l’IA.',
          )}
        </p>

        <div className="form-grid" style={{ marginBottom: 12 }}>
          <div>
            <label className="field-label" htmlFor="set-display-name">
              {l('Vorname / Rufname (optional)', 'First name (optional)', 'Prénom (optionnel)')}
            </label>
            <input
              id="set-display-name"
              className="input"
              maxLength={32}
              value={nameDraft}
              onChange={(e) => {
                const v = e.target.value;
                setNameDraft(v);
                setSettings({ displayName: v.trim() || undefined });
              }}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="set-ai-interests">
              {l('Beispielwelt / Interessen für die KI (optional)', 'Interests / example domains for AI (optional)', 'Centres d’intérêt pour l’IA (optionnel)')}
            </label>
            <input
              id="set-ai-interests"
              className="input"
              maxLength={120}
              placeholder={l('z. B. Informatik, Finanzen, Musik, Sport', 'e.g. Software, Finance, Music, Sports', 'ex. Informatique, Finance, Sport')}
              value={interestsDraft}
              onChange={(e) => {
                const v = e.target.value;
                setInterestsDraft(v);
                setSettings({ aiInterests: v.trim() || undefined });
              }}
            />
          </div>
        </div>

        <span className="field-label">{l('KI-Erklärstil (gilt für Tutor, Lektionen & Erklärungen)', 'AI explanation style (Tutor, Lessons & Cards)', 'Style d’explication IA')}</span>
        <div className="fp-grid" role="radiogroup" aria-label={l('KI-Erklärstil', 'AI explanation style', 'Style d’explication IA')} style={{ marginBottom: 14 }}>
          {AI_STYLES.map((st) => {
            const on = (settings.aiStyle ?? 'balanced') === st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="radio"
                aria-checked={on}
                className={`fp-card${on ? ' on' : ''}`}
                onClick={() => setSettings({ aiStyle: st.id })}
              >
                <b>{st.label[lang]}</b>
                <small className="muted">{st.desc[lang]}</small>
              </button>
            );
          })}
        </div>

        <label className="field-label" htmlFor="set-ai-custom">
          {l('Eigene KI-Anweisung (optional)', 'Custom AI instruction (optional)', 'Instruction IA personnalisée (optionnel)')}
        </label>
        <input
          id="set-ai-custom"
          className="input"
          maxLength={220}
          placeholder={l('z. B. „Erkläre Mathe erst intuitiv, dann mit Formel.“', 'e.g. “Explain intuition first, then formal notation.”', 'ex. « Explique d’abord l’intuition puis la formule. »')}
          value={customPromptDraft}
          onChange={(e) => {
            const v = e.target.value;
            setCustomPromptDraft(v);
            setSettings({ aiCustomPrompt: v.trim() || undefined });
          }}
        />

        <div style={{ marginTop: 14 }}>
          <span className="field-label">{l('Stil & Atmosphäre', 'Style & Atmosphere', 'Style & ambiance')}</span>
          <div className="fp-grid" role="radiogroup" aria-label={l('Stil & Atmosphäre', 'Style & Atmosphere', 'Style & ambiance')} style={{ marginBottom: 10 }}>
            {EXPERIENCE_MODES.map((m) => {
              const on = normalizeExperienceMode(settings.experienceMode) === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`fp-card${on ? ' on' : ''}`}
                  onClick={() => setSettings(experienceSettingsPatch(m.id))}
                >
                  <b>{m.label[lang]}</b>
                  <small className="muted">{m.desc[lang]}</small>
                </button>
              );
            })}
          </div>
          {normalizeExperienceMode(settings.experienceMode) !== 'calm' && (
            <>
              <label className="check-row">
                <input type="checkbox" checked={settings.animations} onChange={(e) => setSettings({ animations: e.target.checked })} />
                <span>{l('Verspielte Effekte: Pip, Flo, Konfetti, Sterne und weiche Übergänge.', 'Playful motion: Pip, Flo, confetti, stars and smooth transitions.', 'Effets ludiques : animations et confettis.')}</span>
              </label>
              <label className="check-row">
                <input type="checkbox" checked={settings.pipTips !== false} onChange={(e) => setSettings({ pipTips: e.target.checked })} />
                <span>{l('Pip-Tipps: ab und zu ein kurzer Tipp passend zur Seite.', 'Pip tips: occasional short tip for the current page.', 'Astuces de Pip selon la page.')}</span>
              </label>
              <label className="check-row" style={{ marginTop: 6 }}>
                <input
                  type="checkbox"
                  checked={settings.selectionPipBar !== false}
                  onChange={(e) => setSettings({ selectionPipBar: e.target.checked })}
                />
                <span>
                  {l(
                    'Markieren & Pip fragen: schwebende Schnellleiste beim Markieren von Text (Erklären, Beispiel, Als Karte, Vorlesen).',
                    'Highlight & ask Pip: floating quick bar when selecting text (Explain, Example, Save card, Read aloud).',
                    'Surligner & demander à Pip : barre rapide sur sélection de texte.',
                  )}
                </span>
              </label>
              <div className="pip-customize-panel" style={{ marginTop: 10 }}>
                <Mascot who="pip" mood="happy" size={56} />
                <div className="grow min0">
                  <div className="small muted" style={{ marginBottom: 6 }}>
                    {l('Pip-Accessoires', 'Pip accessories', 'Accessoires de Pip')}
                  </div>
                  <div className="chips">
                    {(() => {
                      const unlocked = unlockedAccessories(aquaStats(fullData));
                      const activeAcc = fullData.game.pipAccessory ?? 'none';
                      return PIP_ACCESSORIES.map((acc) => {
                        const ok = unlocked.includes(acc.id);
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            disabled={!ok}
                            className={`chip sm${activeAcc === acc.id ? ' on' : ''}`}
                            title={ok ? acc.how : l(`Gesperrt: ${acc.how}`, `Locked: ${acc.how}`, `Verrouillé : ${acc.how}`)}
                            onClick={() => setPipCustomization({ pipAccessory: acc.id })}
                          >
                            {acc.label}
                            {!ok && ' 🔒'}
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 3. Sprache, Fokus-Profil & Startseite */}
      <section className="panel">
        <h2>{t('set.lang')} &amp; {t('set.profile')}</h2>
        <div style={{ marginBottom: 14 }}>
          <span className="field-label">{t('set.lang')}</span>
          <div className="seg" role="radiogroup" aria-label={t('set.lang')}>
            {UI_LANGS.map((ul) => (
              <button
                key={ul.id}
                type="button"
                role="radio"
                aria-checked={lang === ul.id}
                className={`seg-btn ${lang === ul.id ? 'on' : ''}`}
                onClick={() => setSettings({ uiLang: ul.id as UiLang })}
              >
                {ul.native}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="field-label">{t('set.profile')}</span>
          <div className="fp-grid" role="radiogroup" aria-label={t('set.profile')}>
            {FOCUS_PROFILES.map((p) => {
              const copy = focusProfileCopy(p.id, lang);
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={focusProfile === p.id}
                  className={`fp-card${focusProfile === p.id ? ' on' : ''}`}
                  onClick={() => setSettings({ focusProfile: p.id })}
                >
                  <b>{copy.label}</b>
                  <small className="muted">{copy.desc}</small>
                </button>
              );
            })}
          </div>
          <details style={{ marginTop: 10 }}>
            <summary className="small muted" style={{ cursor: 'pointer' }}>
              {l('Einzelne Werkzeuge ein-/ausblenden', 'Show / hide individual tools', 'Afficher / masquer des outils')} ({TOOL_CATALOG.length - normalizedHidden.length} / {TOOL_CATALOG.length})
            </summary>
            <div className="fp-tool-list">
              {TOOL_CATALOG.map((tool) => {
                const tc = toolCopy(tool, lang);
                const visible = isToolVisible(tool.id, focusProfile, normalizedHidden);
                const manuallyHidden = hiddenSet.has(tool.id);
                return (
                  <label key={tool.id} className="check-row small">
                    <input
                      type="checkbox"
                      checked={!manuallyHidden}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? normalizedHidden.filter((x) => x !== tool.id)
                          : [...new Set([...normalizedHidden, tool.id])];
                        setSettings({ hiddenTools: next });
                      }}
                    />
                    <span>
                      {tc.label}
                      {!visible && !manuallyHidden ? l(' (durch Profil ausgeblendet)', ' (hidden by profile)', ' (masqué par profil)') : ''}
                    </span>
                  </label>
                );
              })}
            </div>
          </details>
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <b>{l('Startseite & Schnellstart', 'Home & Quick Launch', 'Accueil & Accès rapide')}</b>
              <p className="muted small" style={{ margin: '2px 0 0' }}>
                {l('Bereiche ein-/ausblenden, per Drag & Drop ordnen oder Vorlage wählen.', 'Toggle sections, drag to reorder or pick a preset.', 'Afficher/masquer et réorganiser les sections.')}
              </p>
            </div>
            <div className="row-gap">
              <button type="button" className="btn outline sm" onClick={() => setHomeCustOpen(true)}>
                {l('Startseite anpassen …', 'Customize Home …', 'Personnaliser l’accueil …')}
              </button>
              {settings.cockpitItems !== undefined && (
                <button type="button" className="btn ghost sm" onClick={() => setSettings({ cockpitItems: undefined })}>
                  {l('Kacheln zurücksetzen', 'Reset tiles', 'Réinitialiser')}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
      {homeCustOpen && <HomeCustomizeModal onClose={() => setHomeCustOpen(false)} />}
      </div>

      <div id="daten" className="settings-area">
      <h2 className="settings-area-title">{t('set.area.daten')}</h2>
      <SyncPanel />

      <section className="panel">
        <h2>{l('Deine Daten', 'Your Data', 'Vos données')}</h2>
        <PrivacyText />
        <p className="muted small">
          {l(
            'Dein Lernstand wird automatisch gespeichert – kurz nach jeder Änderung und spätestens alle 30 Sekunden.',
            'Your progress is saved automatically right after changes and at least every 30 seconds.',
            'Vos progrès sont enregistrés automatiquement après chaque modification.',
          )}
          {isDesktop && l(' Zusätzlich legt die App eine Speicherdatei und jeden Tag eine Sicherungskopie (die letzten 14 Tage) an.', ' Additionally, daily backups for the last 14 days are stored locally.', ' Des sauvegardes quotidiennes des 14 derniers jours sont aussi conservées.')}
        </p>
        {isDesktop && !isAndroid && (
          <button type="button" className="btn ghost sm" onClick={() => desktop?.openDataFolder()}>
            {l('Speicherordner öffnen', 'Open data folder', 'Ouvrir le dossier')}
          </button>
        )}
        <div className="row-gap">
          <button type="button" className="btn outline" onClick={() => setManage(true)}>
            {l('Datenschutz-Auswahl ändern', 'Privacy preferences', 'Préférences de confidentialité')}
          </button>
          <button
            type="button"
            className="btn outline"
            onClick={() => {
              download(`merkora-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(getState().data, null, 2));
              notify(l('Sicherung heruntergeladen.', 'Backup downloaded.', 'Sauvegarde téléchargée.'));
            }}
          >
            <IconDownload size={16} /> {l('Sicherung herunterladen', 'Download backup', 'Télécharger sauvegarde')}
          </button>
          <button type="button" className="btn outline" onClick={() => fileRef.current?.click()}>
            <IconUpload size={16} /> {l('Sicherung laden', 'Load backup', 'Importer sauvegarde')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              void importFile(f);
            }}
          />
          <button type="button" className="btn danger" onClick={() => setConfirmReset(true)}>
            {l('Alles zurücksetzen', 'Reset everything', 'Tout réinitialiser')}
          </button>
        </div>
        {importStatus && (
          <p className={importStatus.ok ? 'form-ok' : 'form-error'} role={importStatus.ok ? 'status' : 'alert'}>
            {importStatus.text}
          </p>
        )}
      </section>
      <section className="panel">
        <StorageHealthPanel />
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
      <h2 className="settings-area-title">{t('set.area.app')}</h2>
      {isAndroid ? (
        <ApkUpdatePanel />
      ) : (
        isDesktop && <UpdatePanel />
      )}
      <section className="panel">
        <h2>{l('Einführung', 'Onboarding Tour', 'Visite guidée')}</h2>
        <p className="muted">{l('Pip zeigt dir in kurzen Schritten, wie Merkora funktioniert.', 'Pip walks you through Merkora in a few quick steps.', 'Pip vous présente Merkora en quelques étapes.')}</p>
        <button type="button" className="btn outline" onClick={() => setSettings({ tourDone: false })}>
          {l('Einführung ansehen', 'Open tour', 'Voir la visite')}
        </button>
      </section>
      <section className="panel" id="shortcuts">
        <h2>{l('Tastenkürzel', 'Keyboard Shortcuts', 'Raccourcis clavier')}</h2>
        <p className="muted">
          {l('Überall in Merkora mit', 'Available anywhere in Merkora with', 'Accessible partout avec')} <kbd>?</kbd> {l('direkt erreichbar – im Lernmodus öffnet', '– in study sessions', '– en session')} <kbd>?</kbd> {l('die Schnellhilfe zur Runde.', 'opens the quick cheat sheet.', 'ouvre l’aide rapide.')}
        </p>
        <div className="sc-groups">
          <div className="sc-group">
            <h3>Global</h3>
            <div className="shortcuts-list">
              <kbd>Strg + K</kbd> <span>{l('Suchen & Befehle', 'Search & Commands', 'Recherche & Commandes')}</span>
              <kbd>/</kbd> <span>{l('Schnellsuche öffnen', 'Open quick search', 'Recherche rapide')}</span>
              <kbd>Strg + Shift + N</kbd> <span>{l('Schnell erfassen', 'Quick capture', 'Capture rapide')}</span>
              <kbd>Alt + Shift + M</kbd> <span>Global Quick-Capture</span>
              <kbd>Strg + B</kbd> <span>{l('Seitenleiste ein-/ausklappen', 'Toggle sidebar', 'Basculer barre latérale')}</span>
              <kbd>?</kbd> <span>{l('Tastenkürzel öffnen', 'Open shortcuts', 'Ouvrir raccourcis')}</span>
              <kbd>Esc</kbd> <span>{l('Dialog schließen', 'Close modal', 'Fermer la fenêtre')}</span>
            </div>
          </div>
          <div className="sc-group">
            <h3>{l('Lernrunde', 'Study Session', 'Session d’étude')}</h3>
            <div className="shortcuts-list">
              <kbd>{l('Leertaste', 'Space', 'Espace')}</kbd> <span>{l('Karte umdrehen', 'Flip card', 'Retourner carte')}</span>
              <kbd>1</kbd> <span>{t('srs.again')}</span>
              <kbd>2</kbd> <span>{t('srs.hard')}</span>
              <kbd>3</kbd> <span>{t('srs.good')}</span>
              <kbd>4</kbd> <span>{t('srs.easy')}</span>
              <kbd>Z</kbd> <span>{l('Bewertung rückgängig', 'Undo rating', 'Annuler la note')}</span>
              <kbd>H</kbd> <span>{l('Hinweis ein-/ausblenden', 'Toggle hint', 'Afficher/masquer l’indice')}</span>
              <kbd>E</kbd> <span>{l('Karte bearbeiten', 'Edit card', 'Modifier la carte')}</span>
            </div>
          </div>
          <div className="sc-group">
            <h3>{l('Code-Labor', 'Code Lab', 'Labo Code')}</h3>
            <div className="shortcuts-list">
              <kbd>Strg + Enter</kbd> <span>{l('Code ausführen', 'Run code', 'Exécuter le code')}</span>
              <kbd>Strg + Leertaste</kbd> <span>{l('Vorschläge anzeigen', 'Show suggestions', 'Suggestions')}</span>
            </div>
          </div>
        </div>
        {inTauri && !isAndroid && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
            <b>Globales Schnell-Erfassen (funktioniert auch aus anderen Apps)</b>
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
      {pendingImport && (
        <ConfirmModal
          title="Sicherung wirklich laden?"
          text={`Die Datei „${pendingImport.fileName}“ enthält ${pendingImport.decks} Decks mit insgesamt ${pendingImport.cards} Karten. Dein aktueller Lernstand wird vollständig ersetzt (vorher wird automatisch ein Sicherheits-Snapshot angelegt).`}
          confirm="Sicherung laden"
          onClose={() => setPendingImport(null)}
          onConfirm={() => void confirmImport()}
        />
      )}
      {confirmReset && (
        <ConfirmModal
          title="Alles zurücksetzen?"
          text="Alle Decks, Karten, dein Fortschritt und deine KI-Verbindung werden von diesem Gerät gelöscht. Lade vorher eine Sicherung herunter, wenn du sie behalten willst."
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
              <ModelPicker
                id="c-model"
                provider={p}
                baseUrl={settings.chatBaseUrl}
                value={settings.chatModel}
                onChange={(m) => setSettings({ chatModel: m })}
                hasKey={Boolean(key.trim() || (sameProvider && mainKey.trim()))}
                purpose="chat"
                liveModels={models}
                onLiveModels={setModels}
                onBeforeLoad={() => setChatKey(key)}
                onStatus={setStatus}
              />
            </div>
          </div>
          <label className="field-label" htmlFor="c-key">
            KI-Schlüssel für den Chat {sameProvider && mainKey ? '(leer lassen = Verbindung von oben verwenden)' : ''}
          </label>
          <div className="input-row">
            <div className="input-wrap grow">
              <input
                id="c-key"
                className="input"
                type={show ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                placeholder={`Zugangsschlüssel (${info.keyHint})`}
                value={key}
                onChange={(e) => setKey(e.target.value)}
              />
              <button type="button" className="eye" aria-label={show ? 'Schlüssel verbergen' : 'Schlüssel anzeigen'} onClick={() => setShow(!show)}>
                {show ? <IconEyeOff size={18} /> : <IconEye size={18} />}
              </button>
            </div>
            <button
              type="button"
              className="btn outline"
              onClick={() => {
                setChatKey(key);
                setStatus({ ok: true, text: key.trim() ? 'Chat-Schlüssel gespeichert.' : 'Chat-Schlüssel entfernt.' });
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
              Ohne KI-Schlüssel funktioniert der Chat nicht – bitte einen Zugangsschlüssel eintragen.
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
  const { l } = useT();
  const u = useUpdate();
  const busy = u.status === 'checking' || u.status === 'downloading' || u.status === 'installing';
  return (
    <section className="panel">
      <h2>Updates</h2>
      <p className="muted">
        {l(
          'Merkora sucht beim Start und alle paar Stunden nach einer neuen Version und zeigt dann oben einen Hinweis. Installiert wird erst, wenn du es bestätigst.',
          'Merkora checks for updates automatically and only installs once you confirm.',
          'Merkora vérifie les mises à jour automatiquement et installe après confirmation.',
        )}
      </p>
      <div className="row-gap">
        <button type="button" className="btn outline" onClick={() => void checkForUpdate(true)} disabled={busy}>
          {u.status === 'checking' ? l('Wird gesucht …', 'Checking …', 'Recherche …') : l('Nach Updates suchen', 'Check for updates', 'Vérifier les mises à jour')}
        </button>
        {u.status === 'available' && (
          <button type="button" className="btn primary" onClick={() => void installUpdate()}>
            {l(`Version ${u.version} installieren`, `Install version ${u.version}`, `Installer v${u.version}`)}
          </button>
        )}
      </div>
      {u.status === 'none' && <div className="form-ok">{l(`Du hast die neueste Version (${APP_VERSION}).`, `You are on the latest version (${APP_VERSION}).`, `Vous utilisez la dernière version (${APP_VERSION}).`)}</div>}
      {u.status === 'available' && <div className="form-ok">{l(`Version ${u.version} ist verfügbar.`, `Version ${u.version} is available.`, `La version ${u.version} est disponible.`)}</div>}
      {(u.status === 'downloading' || u.status === 'installing') && <div className="form-ok">{l('Update läuft – Merkora startet gleich neu.', 'Updating – Merkora will restart shortly.', 'Mise à jour en cours…')}</div>}
      {u.status === 'error' && <div className="form-error">{u.error}</div>}
    </section>
  );
}
