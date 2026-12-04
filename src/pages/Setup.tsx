import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { IconCheck, IconEye, IconEyeOff, IconSparkle } from '../components/Icons';
import { Mascot } from '../components/Mascot';
import { detectOllama, PROVIDERS, testConnection } from '../lib/ai';
import { UI_LANGS, detectSystemLang, useT, type UiLang } from '../lib/i18n';
import { LEARNER_DOMAINS, type LearnerDomain } from '../lib/learnerBlueprints';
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
  const { lang, t } = useT();
  const storedKey = useStore((s) => s.apiKey);
  const privacy = useStore((s) => s.privacy);
  const [step, setStep] = useState<1 | 2>(() => (new URLSearchParams(location.search).get('stay') !== null ? 2 : 1));
  const [profile, setProfile] = useState<UserProfile>(settings.profile ?? 'uni');
  const [domains, setDomains] = useState<LearnerDomain[]>(settings.learnerDomains ?? []);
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
    setSettings({ setupDone: true, profile, focusProfile: mappedFocus, ...(domains.length ? { learnerDomains: domains } : {}) });
    if (withStarter) seedStarterPack();
    navigate('/dashboard');
  };

  const saveAi = () => {
    setSettings({
      provider,
      profile,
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
              <h2 className="auth-title" style={{ marginBottom: 4 }}>Hallo, ich bin Pip – willkommen bei Merkora!</h2>
              <p className="muted small" style={{ margin: 0 }}>
                Dein ruhiger All-in-One-Lernplatz mit FSRS-Karten, 12 Offline-Skills &amp; interaktiven 3D-Laboren – 100 % lokal ohne Account.
              </p>
            </div>
          </div>

          <div className="setup-highlights" aria-label="Highlights">
            <span className="badge">FSRS-5 Karten &amp; Prüfungen</span>
            <span className="badge">12 Offline-Starter-Skills</span>
            <span className="badge">27 Tools &amp; 3D-Labore</span>
          </div>

          <span className="field-label" style={{ marginTop: 14 }}>Wofür nutzt du Merkora hauptsächlich?</span>
          <div className="setup-profile-grid" role="radiogroup" aria-label="Lernziel">
            {PROFILES.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={profile === p.id}
                className={`setup-profile-card${profile === p.id ? ' on' : ''}`}
                onClick={() => setProfile(p.id)}
              >
                <span className="setup-profile-top">
                  <b>{p.label}</b>
                  {profile === p.id && <IconCheck size={14} />}
                </span>
                <small>{p.sub}</small>
              </button>
            ))}
          </div>

          <span className="field-label" style={{ marginTop: 12 }}>Deine Schwerpunkte (optional · bis zu 3 wählen)</span>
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
            <span>Mit einem kleinen Starter-Paket loslegen (5 Demo-Karten &amp; Lernstrategie-Skill)</span>
          </label>

          <div className="setup-actions">
            <button type="button" className="btn primary block" onClick={finishOffline}>
              Direkt offline loslegen
            </button>
            <button type="button" className="social-btn free" onClick={() => setStep(2)}>
              <IconSparkle size={18} />
              <span>KI-Tutor einrichten (optional · eigener Key oder Ollama)</span>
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
          <h2 className="auth-title" style={{ margin: 0 }}>KI-Tutor einrichten</h2>
          <button type="button" className="btn ghost sm" onClick={() => setStep(1)}>
            ‹ Zurück
          </button>
        </div>
        <button type="button" className="social-btn free" onClick={() => void scanOllama()}>
          <IconSparkle size={18} />
          <span>Kostenlos lokal mit Ollama erkennen</span>
        </button>
        {ollamaNote && <p className="small muted" style={{ margin: '8px 0 0' }}>{ollamaNote}</p>}
        <div className="divider" role="separator">
          <span className="lg-only">Oder Cloud-Anbieter / Key eintragen</span>
          <span className="sm-only">oder</span>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label className="field-label" htmlFor="provider">
            Anbieter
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
              Später einrichten
            </button>
            <button type="submit" className="btn primary grow" disabled={busy}>
              {busy ? 'Verbindung wird geprüft …' : 'Verbinden & Loslegen'}
            </button>
          </div>
        </form>
      </section>
    </AuthLayout>
  );
}
