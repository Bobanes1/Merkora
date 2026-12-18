import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { IconCheck, IconEye, IconEyeOff, IconSparkle } from '../components/Icons';
import { Mascot } from '../components/Mascot';
import { detectOllama, PROVIDERS, testConnection } from '../lib/ai';
import type { FocusProfileId } from '../lib/focusProfiles';
import { UI_LANGS, detectSystemLang, useT, type UiLang } from '../lib/i18n';
import { addCards, addCourse, addDeck, addSkill, getState, isAndroid, isDesktop, setApiKey, setPrivacy, setSettings, useStore, type Provider, type UserProfile } from '../lib/store';

const PROFILES: { id: UserProfile; label: string; sub: string }[] = [
  { id: 'uni', label: 'Studium', sub: 'Skripte, Fächer, Probeprüfungen & Noten' },
  { id: 'school', label: 'Schule & Gymnasium', sub: 'Vokabeln, Hausaufgaben & Fächer' },
  { id: 'work', label: 'Beruf & Weiterbildung', sub: 'Zertifikate, Fachwissen & Skills' },
  { id: 'self', label: 'Selbstlernen', sub: 'Sprachen, Coding, Logik & Projekte' },
];

/** Creates one small starter demo deck (5 cards including a cloze) + mini skill when the library is still empty. */
async function seedStarterPack() {
  const s = getState().data;
  if (s.decks.length === 0) {
    const ws = s.workspaces[0];
    if (ws) {
      const crs = s.courses[0] ?? addCourse(ws.id, 'Erste Schritte');
      const deck = addDeck(crs.id, 'So funktioniert Merkora');
      addCards(deck.id, [
        {
          front: 'Wie funktioniert {{c1::aktives Abrufen}} beim Lernen?',
          back: 'Statt passiv zu lesen, rufst du das Wissen aktiv aus dem Gedächtnis ab – genau das trainiert den Abruf für die Prüfung.',
          hint: 'Wortwörtlich: „aus dem Kopf zurückholen“',
          tags: ['Lernstrategie'],
        },
        {
          front: 'Wie plant Merkora deine Wiederholungen?',
          back: 'Der intelligente Lernplan zeigt dir jede Karte genau dann wieder, kurz bevor du sie vergisst – so lernst du mit möglichst wenig Zeit maximal viel.',
          tags: ['Lernstrategie'],
        },
        {
          front: 'Tastenkürzel für die globale Schnellsuche & Befehle in Merkora?',
          back: '**Strg+K** (Mac: ⌘K) oder einfach `/` – und `?` öffnet jederzeit die Tastenkürzel-Übersicht.',
          tags: ['Tipp'],
        },
        {
          front: 'Wie kannst du beim Kartenschreiben blitzschnell einen {{c1::Lückentext}} markieren?',
          back: 'Text markieren und **Strg+Shift+C** drücken (oder auf `{{Lücke}}` klicken).',
          tags: ['Tipp'],
        },
        {
          front: 'Braucht Merkora dauerhaft Internet oder eine Cloud?',
          back: 'Nein! Karten, intelligenter Lernplan, To-dos, Pomodoro, Rechner, Labore und viele Starter-Skills laufen komplett lokal & offline.',
          tags: ['Offline'],
        },
      ]);
    }
  }
  if ((s.skills ?? []).length === 0) {
    const { installStarterSkill } = await import('../lib/starterSkills');
    const res = installStarterSkill('mini-learning', s.skills ?? []);
    if (res.skill) addSkill(res.skill);
  }
}

export default function Setup() {
  const navigate = useNavigate();
  const settings = useStore((s) => s.data.settings);
  const { lang, t, l } = useT();
  const storedKey = useStore((s) => s.apiKey);
  const privacy = useStore((s) => s.privacy);
  const [step, setStep] = useState<1 | 2>(() => (new URLSearchParams(location.search).get('stay') !== null ? 2 : 1));
  const [profile, setProfile] = useState<UserProfile>(settings.profile ?? 'uni');
  const [nameDraft, setNameDraft] = useState(settings.displayName ?? '');
  const [withStarter, setWithStarter] = useState(() => getState().data.decks.length === 0);
  const [provider, setProvider] = useState<Provider>(settings.provider);
  const [model, setModel] = useState(settings.model);
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl);
  const [key, setKey] = useState(storedKey);
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(privacy.keepKey);
  const [busy, setBusy] = useState(false);
  const [ollamaNote, setOllamaNote] = useState('');
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = step === 1 ? 'Willkommen bei Merkora' : 'KI einrichten – Merkora';
    if (getState().data.settings.setupDone && new URLSearchParams(location.search).get('stay') === null) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate, step]);

  useEffect(() => {
    if (!getState().data.settings.uiLang) {
      setSettings({ uiLang: detectSystemLang() });
    }
  }, []);

  const mappedFocus: FocusProfileId =
    profile === 'school'
      ? 'school'
      : profile === 'work'
        ? 'minimal'
        : profile === 'self'
          ? 'languages'
          : 'all';

  const finishOffline = async () => {
    if (busy) return;
    setBusy(true);
    try {
      setSettings({
        setupDone: true,
        tourDone: true,
        profile,
        displayName: nameDraft.trim() || undefined,
        focusProfile: mappedFocus,
      });
      if (withStarter) await seedStarterPack();
      navigate('/dashboard');
    } finally {
      setBusy(false);
    }
  };

  const saveAiConfig = () => {
    setSettings({
      provider,
      profile,
      displayName: nameDraft.trim() || undefined,
      focusProfile: mappedFocus,
      model: model.trim() || (provider === settings.provider ? settings.model : ''),
      baseUrl: baseUrl.trim(),
    });
    if (remember !== privacy.keepKey) {
      setPrivacy({ keepKey: remember, keepData: remember || privacy.keepData, consent: privacy.consent === 'unset' ? 'custom' : privacy.consent });
    }
    setApiKey(key);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!key.trim() && provider !== 'custom' && provider !== 'local') {
      setError('Bitte füge deinen KI-Schlüssel ein – oder starte einfach ohne KI.');
      return;
    }
    saveAiConfig();
    setBusy(true);
    try {
      await testConnection();
      setSettings({ setupDone: true, tourDone: true });
      if (withStarter) await seedStarterPack();
      navigate('/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const scanOllama = async () => {
    setError('');
    setOllamaNote('Suche nach einer laufenden lokalen KI (Ollama) auf deinem PC …');
    const res = await detectOllama();
    if (!res.ok) {
      setOllamaNote('Keine laufende lokale KI gefunden. Starte zuerst Ollama oder nutze in den Einstellungen die integrierte lokale PC-KI.');
      return;
    }
    setProvider('custom');
    setBaseUrl(res.url);
    setOllamaModels(res.models);
    if (res.models.length > 0) {
      setModel(res.models[0]);
      setOllamaNote(`Lokale KI erkannt! ${res.models.length} ${res.models.length === 1 ? 'Modell' : 'Modelle'} gefunden (${res.models[0]}).`);
    } else {
      setModel('llama3.1');
      setOllamaNote('Lokale KI läuft! Lade noch ein Sprachmodell herunter, damit es direkt losgehen kann.');
    }
  };

  const pick = (p: Provider) => {
    setProvider(p);
    setModel(p === settings.provider ? settings.model : '');
    setBaseUrl(p === 'custom' ? PROVIDERS.custom.baseUrl : '');
    setError('');
    document.getElementById('apikey')?.focus();
  };

  if (step === 1) {
    return (
      <AuthLayout variant="setup">
        <section className="auth-card setup-welcome-card">
          <div className="row-gap between" style={{ marginBottom: 8 }}>
            <span className="muted small">{l('Schritt 1 von 2', 'Step 1 of 2', 'Étape 1 sur 2')}</span>
            <div className="seg compact" role="radiogroup" aria-label={t('set.lang')}>
              {UI_LANGS.map((ul) => (
                <button
                  key={ul.id}
                  type="button"
                  role="radio"
                  aria-checked={lang === ul.id}
                  className={lang === ul.id ? 'on' : ''}
                  onClick={() => setSettings({ uiLang: ul.id as UiLang })}
                >
                  {ul.id.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="setup-welcome-head">
            <Mascot who="pip" mood="wave" size={68} />
            <div>
              <h2 className="auth-title" style={{ marginBottom: 4 }}>
                {l('Hallo, ich bin Pip – willkommen bei Merkora!', 'Hi, I’m Pip – welcome to Merkora!', 'Salut, je suis Pip – bienvenue sur Merkora !')}
              </h2>
              <p className="muted small" style={{ margin: 0 }}>
                {l(
                  'Dein ruhiger Lernplatz mit intelligentem Lernplan, kostenlosen Offline-Skills und hilfreichen Werkzeugen – komplett lokal ohne Account.',
                  'Your calm study space with smart flashcards, free offline skills & helpful tools – 100% local, zero account needed.',
                  'Votre espace d’étude local avec cartes intelligentes, compétences hors ligne et outils – sans compte.',
                )}
              </p>
            </div>
          </div>

          <span className="field-label" style={{ marginTop: 14 }}>{l('Wofür lernst du hauptsächlich?', 'What are you mainly studying for?', 'Votre objectif principal ?')}</span>
          <div className="setup-profile-grid" role="radiogroup" aria-label={l('Lernziel', 'Study goal', 'Objectif')}>
            {PROFILES.map((p) => {
              const title = p.id === 'uni' ? l('Studium', 'University', 'Université') : p.id === 'school' ? l('Schule & Gymnasium', 'High School', 'Lycée / École') : p.id === 'work' ? l('Beruf & Weiterbildung', 'Work & Upskilling', 'Pro & Formation') : l('Selbstlernen', 'Self-Learning', 'Autodidacte');
              const sub = p.id === 'uni' ? l('Skripte, Fächer, Probeprüfungen & Noten', 'Slides, courses, mock exams & grades', 'Cours, examens blancs & notes') : p.id === 'school' ? l('Vokabeln, Hausaufgaben & Fächer', 'Vocab, homework & classes', 'Vocabulaire, devoirs & cours') : p.id === 'work' ? l('Zertifikate, Fachwissen & Skills', 'Certifications & career skills', 'Certifications & compétences') : l('Sprachen, Coding, Logik & Projekte', 'Languages, coding, logic & projects', 'Langues, code, logique & projets');
              return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={profile === p.id}
                className={`setup-profile-card${profile === p.id ? ' on' : ''}`}
                onClick={() => setProfile(p.id)}
              >
                <span className="setup-profile-top">
                  <b>{title}</b>
                  {profile === p.id && <IconCheck size={14} />}
                </span>
                <small>{sub}</small>
              </button>
              );
            })}
          </div>

          <div style={{ marginTop: 12 }}>
            <label className="field-label" htmlFor="setup-name">{l('Wie sollen wir dich nennen? (optional)', 'First name (optional)', 'Prénom (optionnel)')}</label>
            <input
              id="setup-name"
              className="input sm"
              maxLength={32}
              placeholder={l('z. B. Alex', 'e.g. Alex', 'ex. Alex')}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
            />
          </div>

          <label className="check-row" style={{ marginTop: 12 }}>
            <input type="checkbox" checked={withStarter} onChange={(e) => setWithStarter(e.target.checked)} />
            <span>{l('Mit einem kleinen Starter-Paket loslegen (5 kurze Demo-Karten für deine erste 1-Minuten-Runde)', 'Include a small starter pack (5 demo cards for your first 1-minute session)', 'Démarrer avec le pack découverte (5 cartes de démo)')}</span>
          </label>

          <div className="setup-actions">
            <button type="button" className="btn primary block" disabled={busy} onClick={() => void finishOffline()}>
              {l('Direkt offline loslegen', 'Start offline right away', 'Commencer hors ligne')}
            </button>
            <button type="button" className="social-btn free" onClick={() => setStep(2)}>
              <IconSparkle size={18} />
              <span>{l('Schritt 2 (optional): KI-Tutor verbinden', 'Step 2 (optional): Connect AI Tutor', 'Étape 2 (optionnel) : Connecter l’IA')}</span>
            </button>
          </div>
          <p className="muted small" style={{ marginTop: 10, marginBottom: 0, textAlign: 'center' }}>
            {l('Farbwelt, Schriftgröße & weitere Optionen kannst du jederzeit später anpassen.', 'You can customize colors, text size & more anytime later.', 'Couleurs, taille du texte et options modifiables à tout moment.')}
          </p>
        </section>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout variant="setup">
      <section className="auth-card">
        <div className="row-gap between" style={{ marginBottom: 8 }}>
          <div>
            <span className="muted small">{l('Schritt 2 von 2 · optional', 'Step 2 of 2 · optional', 'Étape 2 sur 2 · optionnel')}</span>
            <h2 className="auth-title" style={{ margin: '2px 0 0' }}>{l('KI-Verbindung einrichten', 'Connect AI Tutor', 'Configurer l’IA')}</h2>
          </div>
          <button type="button" className="btn ghost sm" onClick={() => setStep(1)}>
            ‹ {t('act.back')}
          </button>
        </div>
        {isDesktop && !isAndroid && (
          <p className="muted small" style={{ marginTop: 0 }}>
            {l(
              'Tipp: In der Desktop-App kannst du später auch unter Einstellungen › KI die kostenlose lokale PC-KI mit einem Klick einschalten.',
              'Tip: In the desktop app you can also enable the free local PC AI anytime under Settings › AI.',
              'Astuce : sur ordinateur, vous pouvez activer l’IA locale gratuite dans Paramètres › IA.',
            )}
          </p>
        )}
        <button type="button" className="social-btn free" onClick={() => void scanOllama()}>
          <IconSparkle size={18} />
          <span>{l('Kostenlose lokale KI (Ollama) erkennen', 'Detect free local AI (Ollama)', 'Détecter l’IA locale (Ollama)')}</span>
        </button>
        {ollamaNote && <p className="small muted" style={{ margin: '8px 0 0' }}>{ollamaNote}</p>}
        <div className="divider" role="separator">
          <span className="lg-only">{l('Oder Cloud-Anbieter verbinden', 'Or connect a cloud provider', 'Ou connecter un fournisseur cloud')}</span>
          <span className="sm-only">{l('oder', 'or', 'ou')}</span>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label className="field-label" htmlFor="provider">
            {l('Anbieter', 'Provider', 'Fournisseur')}
          </label>
          <select id="provider" className="input" value={provider} onChange={(e) => pick(e.target.value as Provider)}>
            {(Object.keys(PROVIDERS) as Provider[]).map((p) => (
              <option key={p} value={p}>
                {PROVIDERS[p].label}
              </option>
            ))}
          </select>
          {ollamaModels.length > 0 && provider === 'custom' && (
            <>
              <label className="field-label" htmlFor="setup-model">
                Lokales Modell
              </label>
              <select id="setup-model" className="input" value={model} onChange={(e) => setModel(e.target.value)}>
                {ollamaModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </>
          )}
          <div className="label-row">
            <label className="field-label" htmlFor="apikey">
              KI-Schlüssel {provider === 'custom' ? '(bei lokaler KI beliebig)' : ''}
            </label>
            <Link to="/forgot-password" className="small-link">
              Wo bekomme ich einen Schlüssel?
            </Link>
          </div>
          <div className="input-wrap">
            <input
              id="apikey"
              name="apikey"
              className="input"
              type={show ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              placeholder={`Zugangsschlüssel einfügen (${PROVIDERS[provider].keyHint})`}
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
            <button type="button" className="eye" aria-label={show ? 'Schlüssel verbergen' : 'Schlüssel anzeigen'} onClick={() => setShow(!show)}>
              {show ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>
          <label className="check-row">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>Verbindung auf diesem Gerät merken, damit ich sie nicht neu eingeben muss. Jederzeit löschbar.</span>
          </label>
          {error && (
            <div className="form-error" role="alert">
              {error}{' '}
              <button type="button" className="link-btn" disabled={busy} onClick={() => void finishOffline()}>
                Trotzdem ohne KI weiter
              </button>
            </div>
          )}
          <div className="row-gap">
            <button type="button" className="btn ghost" disabled={busy} onClick={() => void finishOffline()}>
              {l('Ohne KI starten', 'Start without AI', 'Sans IA')}
            </button>
            <button type="submit" className="btn primary grow" disabled={busy}>
              {busy ? l('Verbindung wird geprüft …', 'Testing connection …', 'Vérification …') : l('Verbinden & Loslegen', 'Connect & Start', 'Connecter & Démarrer')}
            </button>
          </div>
        </form>
      </section>
    </AuthLayout>
  );
}
