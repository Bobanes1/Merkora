import { useEffect, useState } from 'react';
import {
  aiTtsModeOf,
  clearAiTtsCache,
  detectAiTtsProvider,
  GEMINI_TTS_VOICES,
  OPENAI_TTS_VOICES,
  resolveAiVoice,
} from '../lib/aiTts';
import {
  installVoiceForPlatform,
  removeVoiceForPlatform,
  sortSystemVoices,
  speak,
  uninstallAllVoicesForPlatform,
  useNeuralTtsStatus,
  useVoices,
} from '../lib/speech';
import { hasMatchingSystemVoice } from '../lib/speechLang';
import { useWebNeuralTtsStatus } from '../lib/webNeuralTts';
import {
  autostartEnabled,
  backupNow,
  getBackupDir,
  isAndroid,
  isDesktop,
  listBackups,
  notify,
  pickFolder,
  readBackup,
  setAutostart,
  setBackupDir,
  type BackupInfo,
  type TtsProgress,
  type TtsVoiceInfo,
} from '../lib/desktop';
import { flush, replaceAll, setDailyGoal, setSettings, useStore } from '../lib/store';
import { createSnapshot, listSnapshots, restoreSnapshot, type SnapshotMeta } from '../lib/snapshots';
import { IconCheck, IconDownload, IconSpeaker, IconTrash } from './Icons';
import { ConfirmModal } from './Modal';
import { TimePicker } from './TimePicker';

/** Daily reminder, tray, autostart and the Pomodoro lengths. */
export function RemindersPanel() {
  const s = useStore((x) => x.data.settings);
  const [auto, setAuto] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    void autostartEnabled().then(setAuto);
  }, []);

  const toggleAuto = async (on: boolean) => {
    try {
      await setAutostart(on);
      setAuto(on);
      setMsg({ ok: true, text: on ? 'Merkora startet ab jetzt mit dem System (im Infobereich).' : 'Autostart ist aus.' });
    } catch (e) {
      setMsg({ ok: false, text: `Autostart konnte nicht geändert werden: ${(e as Error)?.message ?? e}` });
    }
  };

  return (
    <section className="panel">
      <h2>Erinnerungen & Lernzeit</h2>
      <label className="check-row">
        <input type="checkbox" checked={s.reminderOn} onChange={(e) => setSettings({ reminderOn: e.target.checked })} />
        <span>
          <b>Tägliche Lern-Erinnerung</b> als Systemmeldung, wenn Karten fällig sind
        </span>
      </label>
      {s.reminderOn && (
        <div className="input-row reminder-time">
          <label className="field-label" htmlFor="rem-time">
            Uhrzeit
          </label>
          <TimePicker id="rem-time" value={s.reminderTime} clearable={false} ariaLabel="Erinnerungs-Uhrzeit" onChange={(v) => setSettings({ reminderTime: v || '18:00' })} />
          <button
            type="button"
            className="btn ghost sm"
            onClick={async () =>
              setMsg(
                (await notify('Merkora', 'So sieht deine Lern-Erinnerung aus 🌱'))
                  ? { ok: true, text: 'Test-Meldung gesendet.' }
                  : { ok: false, text: 'Meldungen sind blockiert – erlaube sie in den Systemeinstellungen.' },
              )
            }
          >
            Testen
          </button>
        </div>
      )}
      {isDesktop && !isAndroid && (
        <>
          <label className="check-row">
            <input type="checkbox" checked={s.trayOnClose} onChange={(e) => setSettings({ trayOnClose: e.target.checked })} />
            <span>
              <b>Beim Schließen im Infobereich weiterlaufen</b> – damit Erinnerungen auch kommen, wenn das Fenster zu ist. Beenden dann über
              das Merkora-Symbol › „Beenden“.
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={auto} onChange={(e) => void toggleAuto(e.target.checked)} />
            <span>
              <b>Mit dem Computer starten</b> (wartet unauffällig im Infobereich)
            </span>
          </label>
        </>
      )}
      <div className="form-grid">
        <div>
          <label className="field-label" htmlFor="pomo-work">
            Pomodoro: Lernphase (Minuten)
          </label>
          <input
            id="pomo-work"
            type="number"
            min={5}
            max={120}
            className="input"
            value={s.pomodoroWork}
            onChange={(e) => setSettings({ pomodoroWork: Math.min(120, Math.max(5, Number(e.target.value) || 25)) })}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="pomo-break">
            Pause (Minuten)
          </label>
          <input
            id="pomo-break"
            type="number"
            min={1}
            max={60}
            className="input"
            value={s.pomodoroBreak}
            onChange={(e) => setSettings({ pomodoroBreak: Math.min(60, Math.max(1, Number(e.target.value) || 5)) })}
          />
        </div>
      </div>
      {msg && <div className={msg.ok ? 'form-ok' : 'form-error'}>{msg.text}</div>}
    </section>
  );
}

const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`);

/** Own backup folder (e.g. OneDrive), back up now, restore. */
export function BackupsPanel() {
  const [dir, setDir] = useState<string | null>(null);
  const [list, setList] = useState<BackupInfo[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [restore, setRestore] = useState<BackupInfo | null>(null);
  const [showAll, setShowAll] = useState(false);
  const refresh = async () => {
    setDir(await getBackupDir().catch(() => null));
    setList(await listBackups().catch(() => []));
  };
  useEffect(() => {
    void refresh();
  }, []);
  const run = async (fn: () => Promise<string | void>) => {
    try {
      const text = await fn();
      if (text) setMsg({ ok: true, text });
      await refresh();
    } catch (e) {
      setMsg({ ok: false, text: String((e as Error)?.message ?? e) });
    }
  };
  const shown = showAll ? list : list.slice(0, 6);

  return (
    <div className="backups">
      <h3>Sicherungen</h3>
      <p className="muted small">
        Merkora sichert jeden Tag automatisch (14 Tage lang).{' '}
        {dir ? (
          <>
            Zusätzlich in: <b>{dir}</b>
          </>
        ) : (
          'Wähle zusätzlich einen eigenen Ordner, z. B. in OneDrive oder auf einem USB-Stick.'
        )}
      </p>
      <div className="row-gap">
        {!isAndroid && (
        <button
          type="button"
          className="btn outline sm"
          onClick={() =>
            void run(async () => {
              const d = await pickFolder();
              if (!d) return;
              await setBackupDir(d);
              await flush();
              await backupNow();
              return `Sicherungen werden ab jetzt auch in „${d}“ gespeichert.`;
            })
          }
        >
          {dir ? 'Anderen Ordner wählen' : 'Eigenen Sicherungsordner wählen'}
        </button>
        )}
        {dir && (
          <button type="button" className="btn ghost sm" onClick={() => void run(async () => (await setBackupDir(null), 'Eigener Ordner wird nicht mehr benutzt.'))}>
            Eigenen Ordner entfernen
          </button>
        )}
        <button
          type="button"
          className="btn outline sm"
          onClick={() => void run(async () => (await flush(), `Gesichert: ${await backupNow()}`))}
        >
          Jetzt sichern
        </button>
      </div>
      {list.length > 0 && (
        <ul className="backup-list">
          {shown.map((b) => (
            <li key={b.path}>
              <span>
                {new Date(b.modified).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}
                <small className="muted">
                  {' '}
                  · {fmtSize(b.size)} · {b.place}
                  {b.name.includes('manuell') ? ' · von Hand' : ''}
                </small>
              </span>
              <button type="button" className="btn ghost sm" onClick={() => setRestore(b)}>
                Wiederherstellen
              </button>
            </li>
          ))}
        </ul>
      )}
      {list.length > 6 && (
        <button type="button" className="link-btn" onClick={() => setShowAll((v) => !v)}>
          {showAll ? 'Weniger anzeigen' : `Alle ${list.length} Sicherungen anzeigen`}
        </button>
      )}
      {msg && <div className={msg.ok ? 'form-ok' : 'form-error'}>{msg.text}</div>}
      {restore && (
        <ConfirmModal
          title="Sicherung wiederherstellen?"
          text={`Dein Lernstand wird durch die Sicherung vom ${new Date(restore.modified).toLocaleString('de-DE')} ersetzt. Der jetzige Stand wird vorher automatisch gesichert.`}
          confirm="Wiederherstellen"
          onClose={() => setRestore(null)}
          onConfirm={() =>
            void run(async () => {
              await flush();
              await backupNow();
              const text = await readBackup(restore.path);
              if (!replaceAll(JSON.parse(text))) throw new Error('Die Sicherung konnte nicht gelesen werden.');
              await flush();
              return 'Sicherung wiederhergestellt. Der vorherige Stand liegt als „von Hand“-Sicherung bereit.';
            })
          }
        />
      )}
    </div>
  );
}

/** How many new cards per deck and day. */
export function LearningPanel() {
  const perDay = useStore((x) => x.data.settings.newPerDay ?? 20);
  const fsrs = useStore((x) => !!x.data.settings.fsrs);
  const retention = useStore((x) => x.data.settings.retention ?? 0.9);
  return (
    <section className="panel">
      <h2>Lernen</h2>
      <label className="field-label" htmlFor="new-per-day">
        Neue Karten pro Tag und Kurs
      </label>
      <div className="input-row new-per-day">
        <input
          id="new-per-day"
          type="number"
          min={0}
          max={500}
          className="input"
          value={perDay}
          onChange={(e) => setSettings({ newPerDay: Math.min(500, Math.max(0, Math.round(Number(e.target.value) || 0))) })}
        />
        <div className="row-gap">
          {[10, 20, 30, 50].map((n) => (
            <button key={n} type="button" className={`tag ${perDay === n ? 'on' : ''}`} onClick={() => setSettings({ newPerDay: n })}>
              {n}
            </button>
          ))}
        </div>
      </div>
      <p className="muted small">
        Neue Karten werden auf die Tage verteilt, statt alle auf einmal fällig zu werden. Alle Decks eines Kurses teilen sich diese Zahl
        (der Reihe nach), so wie Unterdecks in Anki. Wiederholungen bereits gelernter Karten kommen immer dazu. Willst du an einem Tag mehr, gibt es beim Lernen den Knopf „10 neue Karten“. Für Decks mit Prüfungstermin plant der
        Bereich „Prüfungen“ zusätzlich, was bis zur Prüfung nötig ist.
      </p>
      <h3 className="settings-sub">Planung der Wiederholungen</h3>
      <div className="row-gap" role="radiogroup" aria-label="Planung">
        <button type="button" role="radio" aria-checked={!fsrs} className={`tag ${!fsrs ? 'on' : ''}`} onClick={() => setSettings({ fsrs: false })}>
          Klassisch
        </button>
        <button type="button" role="radio" aria-checked={fsrs} className={`tag ${fsrs ? 'on' : ''}`} onClick={() => setSettings({ fsrs: true })}>
          FSRS (empfohlen)
        </button>
      </div>
      <p className="muted small">
        {fsrs
          ? 'FSRS ist der moderne Algorithmus aus Anki: Er schätzt für jede Karte, wie gut du sie im Gedächtnis hast, und plant so, dass du bei gleichem Behalten meist 20–30 % weniger wiederholen musst. Bereits gelernte Karten werden übernommen.'
          : 'Feste Faktoren wie im alten Anki: Gut verlängert den Abstand ungefähr um das 2,5-Fache.'}
      </p>
      {fsrs && (
        <>
          <label className="field-label" htmlFor="retention">
            Gewünschte Behaltensquote
          </label>
          <select id="retention" className="input" value={retention} onChange={(e) => setSettings({ retention: Number(e.target.value) })}>
            <option value={0.8}>80 % – am wenigsten Wiederholungen</option>
            <option value={0.85}>85 %</option>
            <option value={0.9}>90 % – Standard</option>
            <option value={0.95}>95 % – kurz vor Prüfungen, viele Wiederholungen</option>
          </select>
        </>
      )}
      <SpeechSettings />
    </section>
  );
}

/** Show estimated AI tokens/costs before a task – and an own price (e.g. for a local server). */
/** Key words on AI cards in bold. */
export function BoldSettings() {
  const on = useStore((x) => x.data.settings.boldKeywords !== false);
  return (
    <label className="check-row">
      <input type="checkbox" checked={on} onChange={(e) => setSettings({ boldKeywords: e.target.checked })} />
      <span>
        <b>Wichtige Wörter fett markieren</b> – die KI hebt auf neuen Karten die 1–3 wichtigsten Begriffe der Antwort hervor, damit sie
        besser hängen bleiben.
      </span>
    </label>
  );
}

export function CostSettings() {
  const s = useStore((x) => x.data.settings);
  const on = s.showCosts ?? true;
  const num = (v: string) => {
    const n = Number(v.replace(',', '.'));
    return v.trim() === '' || !Number.isFinite(n) || n < 0 ? undefined : n;
  };
  return (
    <div className="cost-settings">
      <label className="check-row">
        <input type="checkbox" checked={on} onChange={(e) => setSettings({ showCosts: e.target.checked })} />
        <span>
          <b>Geschätzte Tokens und Kosten anzeigen</b> – vor jeder KI-Aufgabe (Karten, Zusammenfassung, Quiz, Probeprüfung, Tutor)
        </span>
      </label>
      {on && (
        <details className="cost-price" open={s.priceIn !== undefined || s.priceOut !== undefined}>
          <summary>Eigener Preis (optional)</summary>
          <p className="muted small">
            Wenn du hier eigene Preise (in US-$ pro 1 Million Tokens) einträgst, zeigt Merkora vor KI-Aufgaben zusätzlich die geschätzten
            Kosten an. Leer lassen, um nur Tokens ohne Preis anzuzeigen.
          </p>
          <div className="form-grid">
            <div>
              <label className="field-label" htmlFor="price-in">
                Eingabe ($ / 1 Mio.)
              </label>
              <input id="price-in" className="input" inputMode="decimal" defaultValue={s.priceIn ?? ''} placeholder="z. B. 0,15" onBlur={(e) => setSettings({ priceIn: num(e.target.value) })} />
            </div>
            <div>
              <label className="field-label" htmlFor="price-out">
                Ausgabe ($ / 1 Mio.)
              </label>
              <input id="price-out" className="input" inputMode="decimal" defaultValue={s.priceOut ?? ''} placeholder="z. B. 0,60" onBlur={(e) => setSettings({ priceOut: num(e.target.value) })} />
            </div>
          </div>
        </details>
      )}
    </div>
  );
}

/** Models and figures from PDF slides on AI cards – can be switched off. */
export function SlideFigureSettings() {
  const on = useStore((x) => x.data.settings.slideFigures ?? true);
  return (
    <label className="check-row">
      <input type="checkbox" checked={on} onChange={(e) => setSettings({ slideFigures: e.target.checked })} />
      <span>
        <b>Modelle und Abbildungen aus PDF-Folien übernehmen</b> – bei „Mit KI erstellen“ erkennt Merkora Folien mit Abbildungen, und
        die KI kann ein Bild der passenden Folie an eine Karte hängen. Es werden keine Bilder an die KI geschickt.
      </span>
    </label>
  );
}

const VOICE_SAMPLES: Record<TtsVoiceInfo['lang'], string> = {
  de: 'So klingt Merkora mit deiner lokalen Neural-Stimme – klar, natürlich und komplett offline.',
  en: 'This is how Merkora sounds with your local neural voice – clear, natural, and completely offline.',
  fr: 'Voici comment Merkora lit tes cartes avec ta voix neurale locale, entièrement hors ligne.',
  es: 'Así suena Merkora leyendo tus tarjetas con tu voz neuronal local, completamente sin conexión.',
  it: 'Ecco come suona Merkora leggendo le tue carte con la voce neurale locale, completamente offline.',
};

/** Reading aloud: Studio AI TTS (OpenAI/Gemini), Offline Neural-TTS (Piper Desktop & Browser WASM), auto-lang & speed. */
function SpeechSettings() {
  const voices = useVoices();
  const desktopNeural = useNeuralTtsStatus();
  const webNeural = useWebNeuralTtsStatus();
  const settings = useStore((x) => x.data.settings);
  const voice = settings.speechVoice ?? '';
  const rate = settings.speechRate ?? 1;
  const auto = !!settings.speechAuto;
  const autoLang = settings.speechAutoLang !== false;
  const neuralVoice = settings.speechNeuralVoice ?? '';
  const aiMode = aiTtsModeOf(settings);
  const aiInfo = detectAiTtsProvider();
  const aiVoice = aiInfo ? resolveAiVoice(aiInfo.provider, settings.speechAiVoice) : '';
  const aiVoiceList = aiInfo?.provider === 'gemini' ? GEMINI_TTS_VOICES : OPENAI_TTS_VOICES;

  const [busy, setBusy] = useState<TtsProgress | null>(null);
  const [err, setErr] = useState('');
  const [testingId, setTestingId] = useState<string | null>(null);
  const [cacheCleared, setCacheCleared] = useState(false);

  const isDesktopNeural = Boolean(desktopNeural?.supported);
  const neuralCatalog = isDesktopNeural ? desktopNeural?.catalog ?? [] : webNeural.catalog;
  const installedVoices = isDesktopNeural ? desktopNeural?.installedVoices ?? [] : webNeural.installedVoices;
  const showNeuralBox = isDesktopNeural || webNeural.supported;
  const neuralEngineReady = isDesktopNeural ? Boolean(desktopNeural?.engineInstalled) : webNeural.supported;

  const sorted = isDesktopNeural ? [] : sortSystemVoices(voices);
  const installedSet = new Set(installedVoices);
  const hasNeural = Boolean(neuralEngineReady && installedSet.size > 0);
  const activeNeuralId = installedSet.has(neuralVoice) ? neuralVoice : installedVoices[0] ?? '';
  const missingLangHints = !isDesktopNeural
    ? (['es', 'fr', 'en', 'it'] as const).filter((l) => !hasMatchingSystemVoice(voices, l) && !installedVoices.some((id) => id.startsWith(l)))
    : [];

  const doInstall = async (v: TtsVoiceInfo) => {
    setErr('');
    setBusy({ voiceId: v.id, progress: 0, stage: isDesktopNeural && !desktopNeural?.engineInstalled ? 'engine' : 'voice' });
    try {
      await installVoiceForPlatform(v.id, (p) => setBusy(p));
      if (!activeNeuralId || v.lang === 'de') {
        setSettings({ speechEngine: 'neural', speechNeuralVoice: v.id });
      }
    } catch (e) {
      setErr(String((e as Error)?.message ?? e));
    } finally {
      setBusy(null);
    }
  };

  const doRemove = async (id: string) => {
    setErr('');
    try {
      await removeVoiceForPlatform(id);
      if (neuralVoice === id) {
        const remaining = installedVoices.filter((x) => x !== id);
        setSettings({ speechNeuralVoice: remaining[0] || undefined });
      }
    } catch (e) {
      setErr(String((e as Error)?.message ?? e));
    }
  };

  const doUninstallAll = async () => {
    setErr('');
    try {
      await uninstallAllVoicesForPlatform();
      setSettings({ speechNeuralVoice: undefined });
    } catch (e) {
      setErr(String((e as Error)?.message ?? e));
    }
  };

  const previewNeural = (v: TtsVoiceInfo) => {
    setTestingId(v.id);
    speak(VOICE_SAMPLES[v.lang], () => setTestingId((cur) => (cur === v.id ? null : cur)), {
      neuralVoiceId: v.id,
      lang: v.lang,
    });
  };

  return (
    <>
      <h3 className="settings-sub">Vorlesen &amp; Sprachausgabe</h3>

      <div className="tts-box" style={{ marginBottom: 12 }}>
        <div className="tts-head">
          <div>
            <b>KI-Studio-Stimmen {aiInfo ? `(${aiInfo.provider === 'openai' ? 'OpenAI' : 'Google Gemini'})` : '(OpenAI / Gemini)'}</b>
            <p className="muted small" style={{ margin: '2px 0 0' }}>
              {aiInfo
                ? 'Klingt wie echte Muttersprachler – ideal für Spanisch, Französisch & Englisch. Bereits gehörte Sätze werden lokal im Browser zwischengespeichert.'
                : 'Optional: Sobald oben ein OpenAI- oder Gemini-Key hinterlegt ist, kann Merkora echte Studio-KI-Stimmen mit lokalem Cache für Fremdsprachen nutzen.'}
            </p>
          </div>
        </div>
        {aiInfo && (
          <>
            <div className="chips" role="group" aria-label="Wann KI-Stimmen nutzen?">
              {(
                [
                  ['languages', 'Für Fremdsprachen (Empfohlen)'],
                  ['always', 'Für alle Sprachen'],
                  ['off', 'Aus (nur lokal)'],
                ] as const
              ).map(([modeId, label]) => (
                <button
                  key={modeId}
                  type="button"
                  className={`chip sm${aiMode === modeId ? ' on' : ''}`}
                  onClick={() => setSettings({ speechAiMode: modeId })}
                >
                  {label}
                </button>
              ))}
            </div>
            {aiMode !== 'off' && (
              <div className="input-row" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  aria-label="KI-Stimme wählen"
                  className="input sm"
                  style={{ width: 'auto', minWidth: 210 }}
                  value={aiVoice}
                  onChange={(e) => setSettings({ speechAiVoice: e.target.value })}
                >
                  {aiVoiceList.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => speak('¡Hola! ¿Me pones un café con leche, por favor?', undefined, { lang: 'es' })}
                >
                  <IconSpeaker size={14} /> Spanisch proben
                </button>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={async () => {
                    await clearAiTtsCache();
                    setCacheCleared(true);
                    window.setTimeout(() => setCacheCleared(false), 2000);
                  }}
                >
                  {cacheCleared ? 'Cache geleert ✓' : 'Audio-Cache leeren'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {showNeuralBox && (
        <div className="tts-box">
          <div className="tts-head">
            <div>
              <b>{isDesktopNeural ? 'Offline Neural-Stimmen (Piper)' : 'Offline Neural-Stimmen im Browser (Piper WASM)'}</b>
              <p className="muted small" style={{ margin: '2px 0 0' }}>
                {isDesktopNeural
                  ? 'Natürliche KI-Stimmen direkt auf deinem PC – einmalig geladen, danach 100 % offline, kostenlos & ohne Systemstimme.'
                  : 'Kostenlose, natürliche Stimmen einmalig in deinen Browser laden – danach 100 % offline & unabhängig von Windows/macOS-Stimmen.'}
              </p>
            </div>
          </div>

          {busy && (
            <div className="java-setup busy" role="status">
              <b>
                {busy.stage === 'engine'
                  ? `Piper-Engine wird geladen … ${Math.round(busy.progress * 100)} %`
                  : busy.stage === 'unpack'
                    ? 'Piper-Engine wird eingerichtet …'
                    : `Stimme wird geladen … ${Math.round(busy.progress * 100)} %`}
              </b>
              <span className="java-bar" aria-hidden="true">
                <i style={{ width: `${Math.max(4, Math.round(busy.progress * 100))}%` }} />
              </span>
              <small className="muted">Du kannst währenddessen weiterlernen.</small>
            </div>
          )}

          {err && <div className="form-error">{err}</div>}

          <div className="tts-grid">
            {neuralCatalog.map((v) => {
              const installed = installedSet.has(v.id);
              const isActive = installed && activeNeuralId === v.id;
              const isBusy = busy?.voiceId === v.id;
              return (
                <div key={v.id} className={`tts-voice${installed ? ' installed' : ''}${isActive ? ' active' : ''}`}>
                  <div className="tts-voice-meta">
                    <span className="tts-lang-tag">{v.lang.toUpperCase()}</span>
                    <div className="tts-voice-text">
                      <b>
                        {v.name}
                        {v.recommended && <span className="tts-pill">Empfohlen</span>}
                        {v.quality === 'high' && <span className="tts-pill hd">HD</span>}
                      </b>
                      <small className="muted">
                        {v.label.split('·')[0].trim()} · ~{v.sizeMb} MB
                      </small>
                    </div>
                  </div>
                  <div className="tts-voice-actions">
                    {installed ? (
                      <>
                        <button
                          type="button"
                          className={'btn sm ' + (isActive ? 'primary' : 'outline')}
                          onClick={() => setSettings({ speechEngine: 'neural', speechNeuralVoice: v.id })}
                        >
                          {isActive ? (
                            <>
                              <IconCheck size={13} /> Aktiv
                            </>
                          ) : (
                            'Wählen'
                          )}
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Probe hören"
                          aria-label={`${v.name} probehören`}
                          disabled={testingId === v.id}
                          onClick={() => previewNeural(v)}
                        >
                          <IconSpeaker size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Stimme entfernen"
                          aria-label={`${v.name} entfernen`}
                          disabled={Boolean(busy)}
                          onClick={() => void doRemove(v.id)}
                        >
                          <IconTrash size={14} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn outline sm"
                        disabled={Boolean(busy)}
                        onClick={() => void doInstall(v)}
                      >
                        <IconDownload size={13} /> {isBusy ? 'Lädt …' : 'Laden'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {installedSet.size > 0 && (
            <div className="tts-foot">
              <small className="muted">
                {installedSet.size} {installedSet.size === 1 ? 'Stimme' : 'Stimmen'} lokal gespeichert – mehrere Sprachen werden beim Lernen automatisch gewechselt.
              </small>
              <button type="button" className="btn ghost sm" disabled={Boolean(busy)} onClick={() => void doUninstallAll()}>
                <IconTrash size={13} /> Alle Sprachdaten entfernen
              </button>
            </div>
          )}
        </div>
      )}

      {(isDesktopNeural ? !hasNeural : !voices.length && !hasNeural) ? (
        <p className="muted small">
          {isDesktopNeural
            ? 'Lade oben mindestens eine lokale Neural-Stimme herunter – dann ist Vorlesen überall in Merkora sofort offline verfügbar.'
            : 'Auf diesem Gerät ist keine Vorlese-Stimme verfügbar – lade oben einfach eine kostenlose Offline-Stimme.'}
        </p>
      ) : (
        <>
          {missingLangHints.length > 0 && !aiInfo && (
            <p className="muted small" style={{ marginTop: 8 }}>
              Hinweis: Auf deinem Betriebssystem fehlt eine eigene Systemstimme für{' '}
              <b>{missingLangHints.map((l) => l.toUpperCase()).join(', ')}</b>. Lade oben die kostenlose Offline Neural-Stimme (z. B. Spanisch „Sharvard“), damit es nicht blechern klingt.
            </p>
          )}
          <label className="check-row">
            <input type="checkbox" checked={autoLang} onChange={(e) => setSettings({ speechAutoLang: e.target.checked })} />
            <span>
              <b>Sprache pro Karte automatisch erkennen</b> – wechselt bei Englisch, Französisch, Spanisch &amp; Italienisch automatisch zur passenden Stimme.
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={auto} onChange={(e) => setSettings({ speechAuto: e.target.checked })} />
            <span>
              <b>Karten beim Lernen automatisch vorlesen</b> – die Frage, sobald die Karte erscheint, die Antwort beim Umdrehen. Vorlesen geht sonst
              jederzeit mit dem Lautsprecher-Knopf.
            </span>
          </label>
          <label className="field-label" htmlFor="speech-rate">
            Tempo: {rate.toLocaleString('de-DE')}×
          </label>
          <input id="speech-rate" type="range" min={0.6} max={1.6} step={0.1} value={rate} onChange={(e) => setSettings({ speechRate: Number(e.target.value) })} />

          {!isDesktopNeural && sorted.length > 0 && (
            <>
              <label className="field-label" htmlFor="speech-voice">
                Fallback Geräte-Stimme (wenn keine Neural-/KI-Stimme genutzt wird)
              </label>
              <div className="input-row">
                <select id="speech-voice" className="input" value={voice} onChange={(e) => setSettings({ speechVoice: e.target.value || undefined })}>
                  <option value="">Automatisch (nach Sprache)</option>
                  {sorted.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => speak('So klingt Merkora beim Vorlesen deiner Karteikarten.', undefined, { lang: 'de' })}
                >
                  Probe hören
                </button>
              </div>
            </>
          )}
          <p className="muted small">
            {isDesktopNeural
              ? 'Vorgelesen wird lokal über Piper Neural-TTS (mit nativem Tempo, Satz-Vorladen & Audio-Cache) sowie optional über KI-Studio-Stimmen.'
              : 'Priorität im Browser: KI-Studio-Stimme (falls aktiv) → geladene Browser-Neural-Stimme (Piper WASM) → passende Systemstimme.'}
          </p>
        </>
      )}
    </>
  );
}

/** Daily goals in one place: XP (learning path, start page), cards learned and minutes (rings on the start page). */
export function GoalSettings() {
  const xp = useStore((x) => x.data.game.dailyGoal);
  const s = useStore((x) => x.data.settings);
  const row = (label: string, hint: string, value: number, options: number[], unit: string, set: (n: number) => void) => (
    <div className="goal-row">
      <span>
        <b>{label}</b>
        <small className="muted">{hint}</small>
      </span>
      <div className="seg compact" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={o} type="button" role="radio" aria-checked={value === o} className={value === o ? 'on' : ''} onClick={() => set(o)}>
            {o} {unit}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <section className="panel">
      <h2>Ziele</h2>
      <p className="muted">Deine Tagesziele für die Startseite und den Lernpfad.</p>
      {row('XP pro Tag', 'Punkte aus Lernen, Lernpfad und Quiz', xp, [20, 50, 100, 200], 'XP', setDailyGoal)}
      {row('Karten pro Tag', 'heute gelernte Karten', s.cardGoal ?? 50, [20, 50, 100, 150], '', (n) => setSettings({ cardGoal: n }))}
      {row('Lernminuten pro Tag', 'Lernzeit inkl. Fokus-Timer', s.minuteGoal ?? 60, [15, 30, 60, 90], 'Min.', (n) => setSettings({ minuteGoal: n }))}
    </section>
  );
}

/** Automatic streak freeze protection panel. */
export function StreakProtectionPanel() {
  const game = useStore((x) => x.data.game);
  const freezes = game?.streakFreezes ?? 1;

  return (
    <section className="panel streak-protection-panel">
      <h2>Streak-Schutz</h2>
      <p className="muted">
        Alle 7 Lerntage in Folge sammelst du automatisch einen Streak-Schutz (maximal 2). Verpasst du einmal einen Tag, springt der Schutz
        automatisch ein und bewahrt deine Serie.
      </p>
      <div className="row-gap" style={{ alignItems: 'center', marginTop: 8 }}>
        <span className="streak-shield-pill">🛡️ Verfügbarer Streak-Schutz: {freezes}/2</span>
      </div>
    </section>
  );
}

/** IndexedDB 5-snapshot rotation (works offline everywhere: Web, Android, and Desktop). */
export function SnapshotsPanel() {
  const [list, setList] = useState<SnapshotMeta[]>([]);
  const [restore, setRestore] = useState<SnapshotMeta | null>(null);
  const [msg, setMsg] = useState('');
  const refresh = () => {
    void listSnapshots().then(setList);
  };
  useEffect(() => {
    refresh();
  }, []);

  const fmtSz = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);

  return (
    <div className="backups">
      <h3>Lokale Sicherheits-Snapshots (max. 5)</h3>
      <p className="muted small">
        Merkora legt vor jedem Sync, Import und wöchentlich automatisch einen lokalen Rückfallpunkt im App-Speicher ab – funktioniert auf
        Desktop, Android &amp; Web.
      </p>
      <div className="row-gap">
        <button
          type="button"
          className="btn outline sm"
          onClick={() =>
            void createSnapshot('Manueller Snapshot').then((m) => {
              if (m) setMsg(`Snapshot erstellt (${m.decks} Decks, ${m.cards} Karten).`);
              refresh();
            })
          }
        >
          Jetzt Snapshot erstellen
        </button>
      </div>
      {list.length > 0 ? (
        <ul className="backup-list">
          {list.map((s) => (
            <li key={s.id}>
              <span>
                {new Date(s.at).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}
                <small className="muted">
                  {' '}
                  · {s.reason} · {s.decks} Decks, {s.cards} Karten · {fmtSz(s.sizeBytes)}
                </small>
              </span>
              <button type="button" className="btn ghost sm" onClick={() => setRestore(s)}>
                Wiederherstellen
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small" style={{ marginTop: 8 }}>
          Noch keine lokalen Snapshots vorhanden.
        </p>
      )}
      {msg && <div className="form-ok">{msg}</div>}
      {restore && (
        <ConfirmModal
          title="Snapshot wiederherstellen?"
          text={`Dein Stand wird auf den Snapshot vom ${new Date(restore.at).toLocaleString('de-DE')} („${restore.reason}“) zurückgesetzt. Der aktuelle Stand wird vorher automatisch gesichert.`}
          confirm="Wiederherstellen"
          onClose={() => setRestore(null)}
          onConfirm={() =>
            void restoreSnapshot(restore.id).then((ok) => {
              setRestore(null);
              setMsg(ok ? 'Snapshot wiederhergestellt.' : 'Snapshot konnte nicht geladen werden.');
              refresh();
            })
          }
        />
      )}
    </div>
  );
}
