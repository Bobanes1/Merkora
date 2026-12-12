import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { IconCheck, IconEye, IconEyeOff, IconSparkle } from '../components/Icons';
import { Mascot } from '../components/Mascot';
import { detectOllama, PROVIDERS, testConnection } from '../lib/ai';
import { UI_LANGS, detectSystemLang, useT, type UiLang } from '../lib/i18n';
import { LEARNER_DOMAINS, type LearnerDomain } from '../lib/learnerBlueprints';
import { normalizePalette, PALETTES } from '../lib/theme';
import { installStarterSkill } from '../lib/starterSkills';
import { addCards, addCourse, addDeck, addSkill, getState, setApiKey, setPrivacy, setSettings, useStore, type Provider, type UserProfile } from '../lib/store';

const PROFILES: { id: UserProfile; label: string; sub: string }[] = [
  { id: 'uni', label: 'Studium', sub: 'Skripte, Fächer, Probeprüfungen & Noten' },
  { id: 'school', label: 'Gymnasium / Schule', sub: 'Vokabeln, Hausaufgaben & Fächer' },
  { id: 'work', label: 'Beruf & Weiterbildung', sub: 'Zertifikate, Fachwissen & Skills' },
  { id: 'self', label: 'Selbstlernen', sub: 'Sprachen, Coding, Logik & Projekte' },
];

/** Creates one small starter demo deck (5 cards including a cloze) + mini skill when the library is still empty. */
function seedStarterPack() {
  const s = getState().data;
  if (s.decks.length === 0) {
    const ws = s.workspaces[0];
    if (ws) {
      const crs = s.courses[0] ?? addCourse(ws.id, 'Erste Schritte');
      const deck = addDeck(crs.id, 'So funktioniert Merkora');
      addCards(deck.id, [
        {
          front: 'Wie funktioniert {{c1::Active Recall}} beim Lernen?',
          back: 'Statt passiv zu lesen, rufst du das Wissen aktiv aus dem Gedächtnis ab – genau das trainiert den Abruf für die Prüfung.',
          hint: 'Wortwörtlich: „aktives Zurückrufen“',
          tags: ['Lernstrategie'],
        },
        {
          front: 'Was macht der Merkora-Algorithmus (FSRS)?',
          back: 'Er plant jede Karte kurz bevor du sie vergisst wieder ein – so lernst du mit möglichst wenig Zeit maximal viel.',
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
          back: 'Nein! Karten, FSRS-Planung, To-dos, Pomodoro, Rechner, Labore und viele Starter-Skills laufen komplett lokal & offline.',
          tags: ['Offline'],
        },
      ]);
    }
  }
  if ((s.skills ?? []).length === 0) {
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
  const [domains, setDomains] = useState<LearnerDomain[]>(settings.learnerDomains ?? []);
  const [nameDraft, setNameDraft] = useState(settings.displayName ?? '');
  const [palette, setPalette] = useState(() => normalizePalette(settings.palette));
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

  const mappedFocus = profile === 'school' ? 'school' : domains.includes('lang') && !domains.includes('cs') ? 'languages' : domains.includes('cs') || domains.includes('stem_nat') ? 'uni_stem' : 'all';

  const toggleDomain = (id: LearnerDomain) => {
    setDomains((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < 3 ? [...cur, id] : [...cur.slice(1), id]));
  };

  const finishOffline = () => {
    setSettings({
      setupDone: true,
      profile,
      palette,
      displayName: nameDraft.trim() || undefined,
      focusProfile: mappedFocus,
      ...(domains.length ? { learnerDomains: domains } : {}),
    });
    if (withStarter) seedStarterPack();
    navigate('/dashboard');
  };

  const saveAi = () => {
    setSettings({
      provider,
      profile,
      palette,
      displayName: nameDraft.trim() || undefined,
      focusProfile: mappedFocus,
      ...(domains.length ? { learnerDomains: domains } : {}),
      setupDone: true,
      model: model.trim() || (provider === settings.provider ? settings.model : ''),
      baseUrl: baseUrl.trim(),
    });
    if (withStarter) seedStarterPack();
    if (remember !== privacy.keepKey) {
      setPrivacy({ keepKey: remember, keepData: remember || privacy.keepData, consent: privacy.consent === 'unset' ? 'custom' : privacy.consent });
    }
    setApiKey(key);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!key.trim() && provider !== 'custom' && provider !== 'local') {
      setError('Bitte füge deinen API-Key ein – oder starte einfach ohne KI.');
      return;
    }
    saveAi();
    setBusy(true);
    try {
      await testConnection();
      navigate('/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const scanOllama = async () => {
    setError('');
    setOllamaNote('Suche nach lokalem Ollama auf Port 11434 …');
    const res = await detectOllama();
    if (!res.ok) {
      setOllamaNote('Kein laufendes Ollama gefunden. Stelle sicher, dass Ollama gestartet ist.');
      return;
    }
    setProvider('custom');
    setBaseUrl(res.url);
    setOllamaModels(res.models);
    if (res.models.length > 0) {
      setModel(res.models[0]);
      setOllamaNote(`Ollama erkannt! ${res.models.length} ${res.models.length === 1 ? 'Modell' : 'Modelle'} gefunden (${res.models[0]}).`);
    } else {
      setModel('llama3.1');
      setOllamaNote('Ollama läuft! Lade noch ein Modell mit „ollama pull llama3.1“ herunter.');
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
            <span className="muted small">{t('set.lang')}</span>
            <div className="seg compact" role="radiogroup" aria-label={t('set.lang')}>
              {UI_LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={lang === l.id}
                  className={lang === l.id ? 'on' : ''}
                  onClick={() => setSettings({ uiLang: l.id as UiLang })}
                >
                  {l.id.toUpperCase()}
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
                  'Dein ruhiger All-in-One-Lernplatz mit FSRS-Karten, 12 Offline-Skills & interaktiven 3D-Laboren – 100 % lokal ohne Account.',
                  'Your calm all-in-one study space with FSRS flashcards, 12 offline skills & interactive labs – 100% local, zero account needed.',
                  'Votre espace d’étude local avec cartes FSRS, compétences hors ligne et labos interactifs – sans compte.',
                )}
              </p>
            </div>
          </div>

          <div className="setup-highlights" aria-label="Highlights">
            <span className="badge">{l('FSRS-5 Karten & Prüfungen', 'FSRS-5 Cards & Exams', 'Cartes FSRS-5 & Examens')}</span>
            <span className="badge">{l('12 Offline-Starter-Skills', '12 Offline Starter Skills', '12 compétences hors ligne')}</span>
            <span className="badge">{l('27 Tools & 3D-Labore', '27 Tools & 3D Labs', '27 outils & labos 3D')}</span>
          </div>

          <div className="form-grid" style={{ marginTop: 12 }}>
            <div>
              <label className="field-label" htmlFor="setup-name">{l('Wie sollen wir dich nennen? (optional)', 'First name (optional)', 'Prénom (optionnel)')}</label>
              <input
                id="setup-name"
                className="input sm"
                maxLength={32}
                placeholder={l('z. B. Jan', 'e.g. Alex', 'ex. Camille')}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
              />
            </div>
            <div>
              <span className="field-label">{l('Farbwelt', 'Color world', 'Palette')}</span>
              <div className="setup-palettes" role="radiogroup" aria-label={l('Farbwelt', 'Color world', 'Palette')}>
                {PALETTES.map((p) => {
                  const on = palette === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={`setup-pal-dot${on ? ' on' : ''}`}
                      onClick={() => {
                        setPalette(p.id);
                        setSettings({ palette: p.id });
                      }}
                    >
                      <i style={{ background: p.swatches.light[0] }} />
                      <span>{p.label[lang]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <span className="field-label" style={{ marginTop: 12 }}>{l('Wofür nutzt du Merkora hauptsächlich?', 'What are you primarily studying for?', 'Votre objectif principal ?')}</span>
          <div className="setup-profile-grid" role="radiogroup" aria-label={l('Lernziel', 'Study goal', 'Objectif')}>
            {PROFILES.map((p) => {
              const title = p.id === 'uni' ? l('Studium', 'University', 'Université') : p.id === 'school' ? l('Gymnasium / Schule', 'High School', 'Lycée / École') : p.id === 'work' ? l('Beruf & Weiterbildung', 'Work & Upskilling', 'Pro & Formation') : l('Selbstlernen', 'Self-Learning', 'Autodidacte');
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

          <span className="field-label" style={{ marginTop: 12 }}>{l('Deine Schwerpunkte (optional · bis zu 3 wählen)', 'Your focus areas (optional · up to 3)', 'Vos domaines (optionnel · max 3)')}</span>
          <div className="setup-domain-grid" role="group" aria-label="Lernbereiche">
            {LEARNER_DOMAINS.map((dom) => {
              const on = domains.includes(dom.id);
              return (
                <button
                  key={dom.id}
                  type="button"
                  aria-pressed={on}
                  className={`setup-domain-pill${on ? ' on' : ''}`}
                  style={{ '--dom-c': dom.colorVar } as React.CSSProperties}
                  onClick={() => toggleDomain(dom.id)}
                >
                  <i className="setup-dom-dot" />
                  <span>{dom.short}</span>
                </button>
              );
            })}
          </div>

          <label className="check-row" style={{ marginTop: 12 }}>
            <input type="checkbox" checked={withStarter} onChange={(e) => setWithStarter(e.target.checked)} />
            <span>{l('Mit einem kleinen Starter-Paket loslegen (5 Demo-Karten & Lernstrategie-Skill)', 'Include a small starter pack (5 demo cards & study strategy skill)', 'Démarrer avec le pack découverte (5 cartes & 1 compétence)')}</span>
          </label>

          <div className="setup-actions">
            <button type="button" className="btn primary block" onClick={finishOffline}>
              {l('Direkt offline loslegen', 'Start offline right away', 'Commencer hors ligne')}
            </button>
            <button type="button" className="social-btn free" onClick={() => setStep(2)}>
              <IconSparkle size={18} />
              <span>{l('KI-Tutor einrichten (optional · eigener Key oder Ollama)', 'Set up AI Tutor (optional · own key or Ollama)', 'Configurer le tuteur IA (optionnel)')}</span>
            </button>
          </div>
        </section>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout variant="setup">
      <section className="auth-card">
        <div className="row-gap between" style={{ marginBottom: 8 }}>
          <h2 className="auth-title" style={{ margin: 0 }}>{l('KI-Tutor einrichten', 'Set up AI Tutor', 'Configurer le tuteur IA')}</h2>
          <button type="button" className="btn ghost sm" onClick={() => setStep(1)}>
            ‹ {t('act.back')}
          </button>
        </div>
        <button type="button" className="social-btn free" onClick={() => void scanOllama()}>
          <IconSparkle size={18} />
          <span>{l('Kostenlos lokal mit Ollama erkennen', 'Detect free local Ollama server', 'Détecter Ollama local')}</span>
        </button>
        {ollamaNote && <p className="small muted" style={{ margin: '8px 0 0' }}>{ollamaNote}</p>}
        <div className="divider" role="separator">
          <span className="lg-only">{l('Oder Cloud-Anbieter / Key eintragen', 'Or enter Cloud provider / API key', 'Ou fournisseur cloud / clé API')}</span>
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
              API-Key {provider === 'custom' ? '(bei Ollama beliebig)' : ''}
            </label>
            <Link to="/forgot-password" className="small-link">
              API-Key vergessen?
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
              placeholder={`Füge deinen Key ein (${PROVIDERS[provider].keyHint})`}
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
            <button type="button" className="eye" aria-label={show ? 'Key verbergen' : 'Key anzeigen'} onClick={() => setShow(!show)}>
              {show ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>
          <label className="check-row">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>Key auf diesem Gerät merken, damit ich ihn nicht neu eingeben muss. Jederzeit löschbar.</span>
          </label>
          {error && (
            <div className="form-error" role="alert">
              {error}{' '}
              <button type="button" className="link-btn" onClick={finishOffline}>
                Trotzdem ohne KI weiter
              </button>
            </div>
          )}
          <div className="row-gap">
            <button type="button" className="btn ghost" onClick={finishOffline}>
              {l('Später einrichten', 'Set up later', 'Plus tard')}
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
