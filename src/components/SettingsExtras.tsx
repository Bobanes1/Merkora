import { useEffect, useState } from 'react';
import { aiCacheStats, clearAiCache, subscribeAiCache, type AiCacheStats } from '../lib/aiCache';
import { setPiiGuardEnabled, usePiiGuardEnabled } from '../lib/piiGuard';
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
import { flush, replaceAll, setDailyGoal, setSettings, shiftDueByDays, useStore } from '../lib/store';
import { mediaDeleteMany, mediaGet, mediaKeys } from '../lib/db';
import { loadHomeworkDocs } from '../lib/homework';
import { holisticStreak } from '../lib/holisticStats';
import { useT } from '../lib/i18n';
import { createSnapshot, listSnapshots, restoreSnapshot, type SnapshotMeta } from '../lib/snapshots';
import { DAY, dayKey } from '../lib/util';
import { IconCalendar, IconCheck, IconDownload, IconShield, IconSpeaker, IconTrash } from './Icons';
import { ConfirmModal } from './Modal';
import { TimePicker } from './TimePicker';

/** Daily reminder, tray, autostart and the Pomodoro lengths. */
export function RemindersPanel() {
  const s = useStore((x) => x.data.settings);
  const { l } = useT();
  const [auto, setAuto] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    void autostartEnabled().then(setAuto);
  }, []);

  const toggleAuto = async (on: boolean) => {
    try {
      await setAutostart(on);
      setAuto(on);
      setMsg({ ok: true, text: on ? l('Merkora startet ab jetzt mit dem System (im Infobereich).', 'Merkora will now launch with your system (in the tray).', 'Merkora démarrera avec le système.') : l('Autostart ist aus.', 'Autostart disabled.', 'Démarrage automatique désactivé.') });
    } catch (e) {
      setMsg({ ok: false, text: `Autostart error: ${(e as Error)?.message ?? e}` });
    }
  };

  return (
    <section className="panel">
      <h2>{l('Erinnerungen & Lernzeit', 'Reminders & Study Timer', 'Rappels & Minuteur')}</h2>
      <label className="check-row">
        <input type="checkbox" checked={s.reminderOn} onChange={(e) => setSettings({ reminderOn: e.target.checked })} />
        <span>
          <b>{l('Tägliche Lern-Erinnerung', 'Daily study reminder', 'Rappel quotidien')}</b> {l('als Systemmeldung, wenn Karten fällig sind', 'as a system notification when cards are due', 'par notification système quand des cartes sont dues')}
        </span>
      </label>
      {s.reminderOn && (
        <div className="input-row reminder-time">
          <label className="field-label" htmlFor="rem-time">
            {l('Uhrzeit', 'Time', 'Heure')}
          </label>
          <TimePicker id="rem-time" value={s.reminderTime} clearable={false} ariaLabel={l('Erinnerungs-Uhrzeit', 'Reminder time', 'Heure du rappel')} onChange={(v) => setSettings({ reminderTime: v || '18:00' })} />
          <button
            type="button"
            className="btn ghost sm"
            onClick={async () =>
              setMsg(
                (await notify('Merkora', l('So sieht deine Lern-Erinnerung aus 🌱', 'This is how your study reminder looks 🌱', 'Voici à quoi ressemble votre rappel 🌱')))
                  ? { ok: true, text: l('Test-Meldung gesendet.', 'Test notification sent.', 'Notification envoyée.') }
                  : { ok: false, text: l('Meldungen sind blockiert – erlaube sie in den Systemeinstellungen.', 'Notifications are blocked – please allow them in system settings.', 'Notifications bloquées.') },
              )
            }
          >
            {l('Testen', 'Test', 'Tester')}
          </button>
        </div>
      )}
      {isDesktop && !isAndroid && (
        <>
          <label className="check-row">
            <input type="checkbox" checked={s.trayOnClose} onChange={(e) => setSettings({ trayOnClose: e.target.checked })} />
            <span>
              <b>{l('Beim Schließen im Infobereich weiterlaufen', 'Keep running in tray on close', 'Réduire dans la barre des tâches')}</b> – {l('damit Erinnerungen auch kommen, wenn das Fenster zu ist.', 'so reminders still fire when the window is closed.', 'pour recevoir les rappels fenêtre fermée.')}
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={auto} onChange={(e) => void toggleAuto(e.target.checked)} />
            <span>
              <b>{l('Mit dem Computer starten', 'Launch on system startup', 'Lancer au démarrage')}</b>
            </span>
          </label>
        </>
      )}
      <div className="form-grid">
        <div>
          <label className="field-label" htmlFor="pomo-work">
            {l('Pomodoro: Lernphase (Minuten)', 'Pomodoro: Focus (minutes)', 'Pomodoro : Session (min)')}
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
            {l('Pause (Minuten)', 'Break (minutes)', 'Pause (min)')}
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
  const { l, t } = useT();
  const perDay = useStore((x) => x.data.settings.newPerDay ?? 20);
  const fsrs = useStore((x) => !!x.data.settings.fsrs);
  const retention = useStore((x) => x.data.settings.retention ?? 0.9);
  return (
    <section className="panel">
      <h2>{t('set.area.lernen')}</h2>
      <label className="field-label" htmlFor="new-per-day">
        {l('Neue Karten pro Tag und Kurs', 'New cards per day & course', 'Nouvelles cartes par jour et cours')}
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
        {l(
          'Neue Karten werden auf die Tage verteilt, statt alle auf einmal fällig zu werden. Alle Decks eines Kurses teilen sich diese Zahl.',
          'New cards are spread evenly across days and shared across decks within each course. Due reviews are always included.',
          'Les nouvelles cartes sont réparties sur les jours et partagées dans chaque cours.',
        )}
      </p>
      <h3 className="settings-sub">{l('Planung der Wiederholungen', 'Spaced Repetition Scheduler', 'Planification des révisions')}</h3>
      <div className="row-gap" role="radiogroup" aria-label={l('Planung', 'Scheduler', 'Planification')}>
        <button type="button" role="radio" aria-checked={!fsrs} className={`tag ${!fsrs ? 'on' : ''}`} onClick={() => setSettings({ fsrs: false })}>
          {l('Einfacher Rhythmus', 'Simple rhythm', 'Rythme simple')}
        </button>
        <button type="button" role="radio" aria-checked={fsrs} className={`tag ${fsrs ? 'on' : ''}`} onClick={() => setSettings({ fsrs: true })}>
          {l('Intelligenter Lernplan (empfohlen)', 'Smart schedule (recommended)', 'Plan intelligent (recommandé)')}
        </button>
      </div>
      <p className="muted small">
        {fsrs
          ? l(
              'Der intelligente Lernplan merkt sich für jede Karte, wie sicher sie sitzt, und spart bei gleichem Behalten meist 20–30 % Wiederholungen.',
              'The smart schedule adapts to each card’s memory strength, usually saving 20–30% reviews for the same recall.',
              'Le plan intelligent s’adapte à chaque carte et réduit les révisions de 20 à 30 % à rétention égale.',
            )
          : l('Feste Schritte: „Gut“ verlängert den Abstand ungefähr um das 2,5-Fache.', 'Fixed multipliers: Good scales intervals by roughly 2.5×.', 'Facteurs fixes : Bien multiplie l’intervalle par ~2,5.')}
      </p>
      {fsrs && (
        <>
          <label className="field-label" htmlFor="retention">
            {l('Gewünschte Merk-Sicherheit', 'Target recall', 'Taux de mémorisation souhaité')}
          </label>
          <select id="retention" className="input" value={retention} onChange={(e) => setSettings({ retention: Number(e.target.value) })}>
            <option value={0.8}>{l('80 % – am wenigsten Wiederholungen', '80% – fewest reviews', '80 % – le moins de révisions')}</option>
            <option value={0.85}>85 %</option>
            <option value={0.9}>{l('90 % – Standard', '90% – Default', '90 % – Défaut')}</option>
            <option value={0.95}>{l('95 % – kurz vor Prüfungen, viele Wiederholungen', '95% – high retention before exams', '95 % – rétention maximale')}</option>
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

/** Opt-in client-side Privacy Gate / PII-Guard (strictly OFF by default). */
export function PiiGuardSettings() {
  const enabled = usePiiGuardEnabled();
  return (
    <div style={{ marginTop: 10 }}>
      <label className="check-row">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => setPiiGuardEnabled(e.target.checked)}
        />
        <span>
          <b>Datenschutz-Schleuse (PII-Wächter):</b> Vor Cloud-Anfragen lokal auf E-Mails, IBANs, Matrikelnummern &amp; Namen prüfen
        </span>
      </label>
      <p className="muted small" style={{ margin: '2px 0 0 24px' }}>
        {enabled
          ? 'Aktiv: Sensible Angaben (E-Mail, IBAN, Telefon, Matrikel-Nr., markierte Namen wie „Patient:“ / „Schüler:“) werden vor Cloud-Anfragen lokal erkannt und durch Platzhalter ([E-MAIL-1], [IBAN-1], …) ersetzt – oder du wechselst im Chat per 1 Klick zu Merkora Lokal. Lokale Modelle sind ausgenommen.'
          : 'Standardmäßig aus. Wenn aktiviert, prüft Merkora Cloud-Anfragen rein lokal im Browser auf persönliche Daten, bevor etwas gesendet wird.'}
      </p>
    </div>
  );
}

/** Local 0-cent AI answer cache ("0-Cent-Wiederholung") status and 1-click clear. */
export function AiCacheSettings() {
  const [stats, setStats] = useState<AiCacheStats | null>(null);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    let alive = true;
    const refresh = () => {
      void aiCacheStats().then((st) => {
        if (alive) setStats(st);
      });
    };
    refresh();
    const unsub = subscribeAiCache(refresh);
    return () => {
      alive = false;
      unsub();
    };
  }, []);

  const fmtCacheSize = (b: number) =>
    b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;

  return (
    <div className="ai-usage-box" style={{ marginTop: 10 }}>
      <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <b>0-Cent-Wiederholung (Lokaler KI-Cache)</b>
        <button
          type="button"
          className="link-btn small"
          disabled={!stats || stats.count === 0}
          onClick={async () => {
            await clearAiCache();
            setCleared(true);
            window.setTimeout(() => setCleared(false), 2000);
          }}
        >
          {cleared ? 'Cache geleert ✓' : 'KI-Cache leeren'}
        </button>
      </div>
      <small className="muted">
        {stats
          ? `${stats.count} / ${stats.maxEntries} gespeicherte Antworten · ${fmtCacheSize(stats.totalBytes)} · ${stats.totalHits}× 0-Cent-Treffer (sofort & offline)`
          : 'Lade Cache-Status …'}
      </small>
    </div>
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
                ? 'Klingt wie echte Muttersprachler – ideal für Spanisch, Französisch & Englisch. Bereits gehörte Sätze werden lokal zwischengespeichert.'
                : 'Optional: Sobald oben eine OpenAI- oder Gemini-Verbindung aktiv ist, kann Merkora besonders natürliche Stimmen für Fremdsprachen nutzen.'}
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
                  {cacheCleared ? 'Zwischenspeicher geleert ✓' : 'Audio-Zwischenspeicher leeren'}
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
              <b>{isDesktopNeural ? 'Natürliche Offline-Stimmen (lokal)' : 'Natürliche Offline-Stimmen im Browser'}</b>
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
                Geräte-Stimme (Standard, wenn keine Offline- oder KI-Stimme genutzt wird)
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
              ? 'Vorgelesen wird lokal über deine geladenen Offline-Stimmen sowie optional über KI-Studio-Stimmen.'
              : 'Reihenfolge im Browser: KI-Studio-Stimme (falls aktiv) → geladene Offline-Stimme → passende Geräte-Stimme.'}
          </p>
        </>
      )}
    </>
  );
}

/** Daily goals in one place: XP (learning path, start page), cards learned and minutes (rings on the start page). */
export function GoalSettings() {
  const { l } = useT();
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
      <h2>{l('Ziele', 'Daily Goals', 'Objectifs quotidiens')}</h2>
      <p className="muted">{l('Deine Tagesziele für die Startseite und den Lernpfad.', 'Your daily targets for Home and your learning path.', 'Vos objectifs quotidiens sur l’accueil.')}</p>
      {row(l('XP pro Tag', 'XP per day', 'XP par jour'), l('Punkte aus Lernen, Lernpfad und Quiz', 'Points from reviews, skills & quizzes', 'Points de révision et quiz'), xp, [20, 50, 100, 200], 'XP', setDailyGoal)}
      {row(l('Karten pro Tag', 'Cards per day', 'Cartes par jour'), l('heute gelernte Karten', 'cards reviewed today', 'cartes révisées aujourd’hui'), s.cardGoal ?? 50, [20, 50, 100, 150], '', (n) => setSettings({ cardGoal: n }))}
      {row(l('Lernminuten pro Tag', 'Study minutes per day', 'Minutes par jour'), l('Lernzeit inkl. Fokus-Timer', 'active study & focus timer', 'temps actif et minuteur'), s.minuteGoal ?? 60, [15, 30, 60, 90], 'Min.', (n) => setSettings({ minuteGoal: n }))}
      {row(l('Skill-Aufgaben pro Tag', 'Skill tasks per day', 'Exercices de skills / jour'), l('heute gelöste Skill-Aufgaben', 'skill tasks solved today', 'exercices résolus aujourd’hui'), s.skillDailyGoal ?? 6, [3, 6, 12, 20], '', (n) => setSettings({ skillDailyGoal: n }))}
    </section>
  );
}

/** Automatic streak freeze protection panel. */
export function StreakProtectionPanel() {
  const { l } = useT();
  const data = useStore((x) => x.data);
  const game = data.game;
  const freezes = game?.streakFreezes ?? 1;
  const curStreak = holisticStreak(data);
  const daysUntilNext = 7 - (curStreak % 7);

  return (
    <section className="panel streak-protection-panel">
      <h2>{l('Streak-Schutz', 'Streak Protection', 'Protection de série')}</h2>
      <p className="muted">
        {l(
          'Alle 7 Lerntage in Folge sammelst du automatisch einen Streak-Schutz (maximal 2). Verpasst du einmal einen Tag, springt der Schutz automatisch ein und bewahrt deine Serie.',
          'Every 7 consecutive study days earns a streak freeze (up to 2). Miss a day and it activates automatically to protect your streak.',
          'Tous les 7 jours actifs, vous gagnez un gel de série (max. 2) qui protège votre série automatiquement.',
        )}
      </p>
      <div className="row-gap" style={{ alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
        <span className="streak-shield-pill">
          <IconShield size={14} /> {l('Verfügbarer Streak-Schutz:', 'Available streak freezes:', 'Gels disponibles :')} {freezes}/2
        </span>
        <span className="muted small">
          {freezes >= 2
            ? l('Maximaler Schutz aktiv (2/2 voll).', 'Maximum protection active (2/2 full).', 'Protection maximale active (2/2).')
            : daysUntilNext === 1
              ? l('Noch 1 Lerntag bis zum nächsten Schutz.', '1 study day left until the next freeze.', 'Encore 1 jour avant le prochain gel.')
              : l(
                  `Noch ${daysUntilNext} Tage in Folge bis zum nächsten Schutz.`,
                  `${daysUntilNext} more consecutive days until the next freeze.`,
                  `Encore ${daysUntilNext} jours consécutifs avant le prochain gel.`,
                )}
        </span>
      </div>
    </section>
  );
}

/** Vacation pause: protects the streak without spending freezes and optionally shifts due cards forward. */
export function VacationPanel() {
  const { locale, l } = useT();
  const vacationUntil = useStore((x) => x.data.settings.vacationUntil);
  const [shiftMsg, setShiftMsg] = useState('');
  const todayStr = dayKey(Date.now());
  const isActive = Boolean(vacationUntil && vacationUntil >= todayStr);

  const daysDiff = (() => {
    if (!vacationUntil || vacationUntil <= todayStr) return 0;
    const targetMs = new Date(`${vacationUntil}T00:00:00`).getTime();
    const todayMs = new Date(`${todayStr}T00:00:00`).getTime();
    return Math.max(1, Math.round((targetMs - todayMs) / DAY));
  })();

  const setPresetDays = (days: number) => {
    const target = dayKey(Date.now() + days * DAY);
    setSettings({ vacationUntil: target });
    setShiftMsg('');
  };

  const handleShift = () => {
    const days = Math.max(1, daysDiff || 7);
    const moved = shiftDueByDays(days);
    setShiftMsg(
      moved > 0
        ? l(
            `${moved} ${moved === 1 ? 'Karte' : 'Karten'} entspannt um ${days} ${days === 1 ? 'Tag' : 'Tage'} verschoben.`,
            `Shifted ${moved} ${moved === 1 ? 'card' : 'cards'} forward by ${days} ${days === 1 ? 'day' : 'days'}.`,
            `${moved} carte(s) décalée(s) de ${days} jour(s).`,
          )
        : l('Aktuell sind keine geplanten Karten zum Verschieben vorhanden.', 'No scheduled cards to shift right now.', 'Aucune carte planifiée à décaler.'),
    );
  };

  return (
    <section className="panel" id="urlaubspause">
      <h2>
        <IconCalendar size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
        {l('Urlaubspause', 'Vacation Pause', 'Mode vacances')}
      </h2>
      <p className="muted">
        {l(
          'In den Ferien, im Urlaub oder bei Krankheit: Lege ein Datum fest – deine Lernserie bleibt bis dahin geschützt, ohne Streak-Schutz zu verbrauchen.',
          'Away on holiday or sick? Pick a date – your streak stays protected without spending streak freezes.',
          'En vacances ou malade ? Choisissez une date pour protéger votre série sans dépenser de gel.',
        )}
      </p>
      <label className="field-label" htmlFor="vacation-until">
        {l('Pause einlegen bis Datum', 'Pause until date', 'Mettre en pause jusqu’au')}
      </label>
      <div className="input-row" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          id="vacation-until"
          type="date"
          min={todayStr}
          className="input"
          style={{ width: 'auto', minWidth: 170 }}
          value={vacationUntil ?? ''}
          onChange={(e) => {
            setSettings({ vacationUntil: e.target.value || undefined });
            setShiftMsg('');
          }}
        />
        <div className="row-gap">
          {[3, 7, 14].map((d) => (
            <button key={d} type="button" className="tag" onClick={() => setPresetDays(d)}>
              +{d} {l('Tage', 'days', 'j.')}
            </button>
          ))}
        </div>
        {vacationUntil && (
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              setSettings({ vacationUntil: undefined });
              setShiftMsg('');
            }}
          >
            {l('Pause beenden', 'End pause', 'Terminer la pause')}
          </button>
        )}
      </div>
      {isActive && vacationUntil && (
        <div className="form-ok" style={{ marginTop: 10 }}>
          {l(
            `Urlaubspause aktiv bis ${new Date(`${vacationUntil}T00:00:00`).toLocaleDateString(locale, { dateStyle: 'medium' })} – deine Lernserie ist bis dahin geschützt.`,
            `Vacation pause active until ${new Date(`${vacationUntil}T00:00:00`).toLocaleDateString(locale, { dateStyle: 'medium' })} – your streak is protected.`,
            `Pause active jusqu’au ${new Date(`${vacationUntil}T00:00:00`).toLocaleDateString(locale, { dateStyle: 'medium' })}.`,
          )}
        </div>
      )}
      {isActive && daysDiff > 0 && (
        <div className="row-gap" style={{ marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn outline sm" onClick={handleShift}>
            {l(
              `Fällige Karten entspannt um ${daysDiff} ${daysDiff === 1 ? 'Tag' : 'Tage'} verschieben`,
              `Relaxed shift: move due cards by ${daysDiff} ${daysDiff === 1 ? 'day' : 'days'}`,
              `Décaler les cartes dues de ${daysDiff} jour(s)`,
            )}
          </button>
          <small className="muted">
            {l('Optional – verhindert einen Kartenberg nach deiner Rückkehr.', 'Optional – avoids a backlog when you return.', 'Optionnel – évite l’accumulation au retour.')}
          </small>
        </div>
      )}
      {shiftMsg && <p className="muted small" style={{ marginTop: 8, marginBottom: 0 }}>{shiftMsg}</p>}
    </section>
  );
}

/** IndexedDB 5-snapshot rotation (works offline everywhere: Web, Android, and Desktop). */
export function SnapshotsPanel() {
  const { locale, l } = useT();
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
      <h3>{l('Lokale Sicherungspunkte (max. 5)', 'Local Restore Points (max 5)', 'Points de restauration locaux (max. 5)')}</h3>
      <p className="muted small">
        {l(
          'Merkora legt vor jedem Sync, Import und wöchentlich automatisch einen lokalen Rückfallpunkt im App-Speicher ab – funktioniert auf Desktop, Android & Web.',
          'Merkora automatically creates a local restore point before syncs, imports, and weekly – works offline on Desktop, Android & Web.',
          'Merkora crée un point de restauration local avant chaque synchro ou import.',
        )}
      </p>
      <div className="row-gap">
        <button
          type="button"
          className="btn outline sm"
          onClick={() =>
            void createSnapshot('Manueller Snapshot').then((m) => {
              if (m) setMsg(l(`Snapshot erstellt (${m.decks} Decks, ${m.cards} Karten).`, `Snapshot created (${m.decks} decks, ${m.cards} cards).`, `Instantané créé (${m.decks} paquets).`));
              refresh();
            })
          }
        >
          {l('Jetzt Sicherungspunkt erstellen', 'Create restore point now', 'Créer un point de restauration')}
        </button>
      </div>
      {list.length > 0 ? (
        <ul className="backup-list">
          {list.map((s) => (
            <li key={s.id}>
              <span>
                {new Date(s.at).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}
                <small className="muted">
                  {' '}
                  · {s.reason} · {s.decks} Decks, {s.cards} {l('Karten', 'cards', 'cartes')} · {fmtSz(s.sizeBytes)}
                </small>
              </span>
              <button type="button" className="btn ghost sm" onClick={() => setRestore(s)}>
                {l('Wiederherstellen', 'Restore', 'Restaurer')}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small" style={{ marginTop: 8 }}>
          {l('Noch keine lokalen Snapshots vorhanden.', 'No local snapshots yet.', 'Aucun instantané local.')}
        </p>
      )}
      {msg && <div className="form-ok">{msg}</div>}
      {restore && (
        <ConfirmModal
          title={l('Snapshot wiederherstellen?', 'Restore snapshot?', 'Restaurer l’instantané ?')}
          text={l(
            `Dein Stand wird auf den Snapshot vom ${new Date(restore.at).toLocaleString(locale)} („${restore.reason}“) zurückgesetzt. Der aktuelle Stand wird vorher automatisch gesichert.`,
            `Your data will revert to the snapshot from ${new Date(restore.at).toLocaleString(locale)} (“${restore.reason}”). Your current state is backed up first.`,
            `Vos données reviendront à l’instantané du ${new Date(restore.at).toLocaleString(locale)}.`,
          )}
          confirm={l('Wiederherstellen', 'Restore', 'Restaurer')}
          onClose={() => setRestore(null)}
          onConfirm={() =>
            void restoreSnapshot(restore.id).then((ok) => {
              setRestore(null);
              setMsg(ok ? l('Snapshot wiederhergestellt.', 'Snapshot restored.', 'Instantané restauré.') : l('Snapshot konnte nicht geladen werden.', 'Could not load snapshot.', 'Impossible de charger l’instantané.'));
              refresh();
            })
          }
        />
      )}
    </div>
  );
}

/** Displays local media usage breakdown, last-saved status, and safely cleans unreferenced media blobs. */
export function StorageHealthPanel() {
  const { locale, l } = useT();
  const data = useStore((s) => s.data);
  const savedAt = useStore((s) => s.savedAt);
  const [busy, setBusy] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [msg, setMsg] = useState('');
  const [report, setReport] = useState<{
    totalFiles: number;
    totalBytes: number;
    images: number;
    pdfs: number;
    audio: number;
    other: number;
    orphanIds: string[];
  } | null>(null);

  const scan = async () => {
    setBusy(true);
    setMsg('');
    try {
      const keys = (await mediaKeys()).map(String);
      const referenced = new Set<string>();
      const addMediaRefs = (text?: string) => {
        if (!text) return;
        for (const m of text.matchAll(/media:([a-zA-Z0-9_-]+)/g)) referenced.add(m[1]);
      };
      for (const d of data.decks) {
        if (d.cover && typeof d.cover === 'object' && 'id' in d.cover && typeof (d.cover as { id?: unknown }).id === 'string') {
          referenced.add((d.cover as { id: string }).id);
        }
        for (const f of d.files ?? []) if (f.id) referenced.add(f.id);
        for (const c of d.cards) {
          addMediaRefs(c.front);
          addMediaRefs(c.back);
          addMediaRefs(c.hint);
        }
      }
      for (const c of data.courses) {
        for (const m of c.materials ?? []) if (m.id) referenced.add(m.id);
      }
      for (const sk of data.skills ?? []) {
        for (const f of sk.files ?? []) if (f.id) referenced.add(f.id);
      }
      for (const noteText of Object.values(data.courseNotes ?? {})) {
        if (typeof noteText === 'string') addMediaRefs(noteText);
      }
      const hwDocs = await loadHomeworkDocs();
      for (const h of hwDocs) if (h.mediaId) referenced.add(h.mediaId);

      let totalBytes = 0;
      let images = 0;
      let pdfs = 0;
      let audio = 0;
      let other = 0;
      const orphanIds: string[] = [];
      for (const id of keys) {
        const rec = await mediaGet(id);
        const size = rec?.blob?.size ?? 0;
        const type = (rec?.type ?? '').toLowerCase();
        totalBytes += size;
        if (type.startsWith('image/')) images++;
        else if (type === 'application/pdf' || rec?.name?.toLowerCase().endsWith('.pdf')) pdfs++;
        else if (type.startsWith('audio/')) audio++;
        else other++;
        if (!referenced.has(id)) orphanIds.push(id);
      }
      setReport({ totalFiles: keys.length, totalBytes, images, pdfs, audio, other, orphanIds });
    } catch {
      setMsg(l('Speicher-Analyse fehlgeschlagen.', 'Storage scan failed.', 'Échec de l’analyse.'));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void scan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fmtBytes = (b: number) =>
    b >= 1024 * 1024 ? `${(b / (1024 * 1024)).toFixed(1)} MB` : b >= 1024 ? `${Math.round(b / 1024)} KB` : `${b} B`;

  const cleanOrphans = async () => {
    if (!report?.orphanIds.length || cleaning) return;
    setCleaning(true);
    try {
      await mediaDeleteMany(report.orphanIds);
      setMsg(
        l(
          `${report.orphanIds.length} verwaiste Mediendateien entfernt.`,
          `${report.orphanIds.length} orphaned media files removed.`,
          `${report.orphanIds.length} fichiers orphelins supprimés.`,
        ),
      );
      await scan();
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div className="storage-health">
      <div className="panel-head">
        <div>
          <h2>{l('Speicher- & Backup-Gesundheit', 'Storage & Backup Health', 'État du stockage & sauvegardes')}</h2>
          <p className="muted small">
            {savedAt
              ? l(
                  `Zuletzt lokal gesichert: ${new Date(savedAt).toLocaleString(locale)}`,
                  `Last saved locally: ${new Date(savedAt).toLocaleString(locale)}`,
                  `Dernier enregistrement : ${new Date(savedAt).toLocaleString(locale)}`,
                )
              : l('Lokaler Speicher aktiv.', 'Local storage active.', 'Stockage local actif.')}
          </p>
        </div>
        <button type="button" className="btn ghost sm" disabled={busy} onClick={() => void scan()}>
          {busy ? l('Prüfe …', 'Scanning …', 'Analyse …') : l('Neu prüfen', 'Rescan', 'Actualiser')}
        </button>
      </div>
      {report && (
        <div className="storage-health-grid">
          <div className="storage-stat">
            <small className="muted">{l('Mediendateien', 'Media files', 'Fichiers médias')}</small>
            <b>{report.totalFiles}</b>
            <span className="muted small">{fmtBytes(report.totalBytes)}</span>
          </div>
          <div className="storage-stat">
            <small className="muted">{l('Aufteilung', 'Breakdown', 'Répartition')}</small>
            <b>{report.images} {l('Bilder', 'Images', 'Images')}</b>
            <span className="muted small">{report.pdfs} PDF · {report.audio} Audio</span>
          </div>
          <div className="storage-stat">
            <small className="muted">{l('Verwaiste Dateien', 'Orphaned files', 'Fichiers orphelins')}</small>
            <b>{report.orphanIds.length}</b>
            <span className="muted small">
              {report.orphanIds.length === 0
                ? l('Alles sauber verknüpft', 'All cleanly linked', 'Tout est propre')
                : l('Nicht mehr in Karten/PDFs verlinkt', 'No longer linked', 'Non utilisés')}
            </span>
          </div>
        </div>
      )}
      {report && report.orphanIds.length > 0 && (
        <div className="row-gap" style={{ marginTop: 10 }}>
          <button type="button" className="btn outline sm" disabled={cleaning} onClick={() => void cleanOrphans()}>
            <IconTrash size={14} /> {l(`Verwaiste Medien bereinigen (${report.orphanIds.length})`, `Clean up orphaned media (${report.orphanIds.length})`, `Nettoyer (${report.orphanIds.length})`)}
          </button>
        </div>
      )}
      {msg && <p className="small muted" style={{ marginTop: 8 }}>{msg}</p>}
    </div>
  );
}
