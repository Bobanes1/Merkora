import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { TtsProgress } from '../../lib/desktop';
import { accentCharsFor, checkLanguageAnswer, checkSpeakMatch } from '../../lib/languageDrills';
import { installVoiceForPlatform, speak, stopSpeaking, useLangVoiceQuality } from '../../lib/speech';
import type { SpeechLang } from '../../lib/speechLang';
import { setSettings } from '../../lib/store';
import type { LangTask } from '../../lib/tasks';
import { useVoiceInput } from '../../lib/voiceInput';
import { CardContent } from '../CardContent';
import { IconCheck, IconClose, IconDownload, IconEye, IconMic, IconSpeaker, IconSpeakerOff } from '../Icons';
import { CheckButton, Hints, TaskFooter, Verdict, type TaskCtx } from './TaskPrimitives';

const LANG_LABEL: Record<SpeechLang, string> = {
  es: 'Spanisch',
  fr: 'Französisch',
  en: 'Englisch',
  it: 'Italienisch',
  de: 'Deutsch',
};

type Chip = { id: number; word: string };

/** Deterministic Fisher-Yates shuffle keyed by string seed so chips never jump across re-renders. */
function seededShuffle(items: string[], seedStr: string): Chip[] {
  const chips: Chip[] = items.map((word, id) => ({ id, word }));
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const nextRand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
  for (let i = chips.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [chips[i], chips[j]] = [chips[j], chips[i]];
  }
  return chips;
}

function stripPunct(w: string): string {
  return w
    .toLowerCase()
    .replace(/^[¿¡"'„“‚‘(]+|[.,!?;:"'„“‚‘)]+$/g, '')
    .trim();
}

function LangVoiceHint({ lang }: { lang: SpeechLang }) {
  const q = useLangVoiceQuality(lang);
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState<TtsProgress | null>(null);
  const [err, setErr] = useState('');

  if (dismissed || (q.tier !== 'missing' && q.tier !== 'system-basic')) return null;
  if (!q.canInstallNeural && !q.canEnableAi) return null;

  const install = async () => {
    if (!q.recommendedVoiceId || busy) return;
    setErr('');
    setBusy({ voiceId: q.recommendedVoiceId, progress: 0.02, stage: 'voice' });
    try {
      await installVoiceForPlatform(q.recommendedVoiceId, (p) => setBusy(p));
      setSettings({ speechEngine: 'neural', speechNeuralVoice: q.recommendedVoiceId });
    } catch (e) {
      setErr(String((e as Error)?.message ?? e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="lang-voice-hint" role="note">
      <div className="lang-voice-hint-top">
        <small className="muted">
          {q.tier === 'missing'
            ? `Auf diesem Gerät fehlt eine ${LANG_LABEL[lang]}-Stimme (System-Stimmen klingen oft unnatürlich oder falsch).`
            : `Aktuell ist nur eine einfache Systemstimme aktiv – für saubere Aussprache:`}
        </small>
        <button
          type="button"
          className="icon-btn"
          aria-label="Hinweis schließen"
          title="Später erinnern"
          onClick={() => setDismissed(true)}
        >
          <IconClose size={13} />
        </button>
      </div>
      {busy && (
        <div>
          <small className="muted" style={{ display: 'block', marginBottom: 4 }}>
            {busy.stage === 'engine'
              ? `Sprach-Engine wird geladen … ${Math.round(busy.progress * 100)} %`
              : `${q.recommendedVoiceName} wird geladen … ${Math.round(busy.progress * 100)} %`}
          </small>
          <span className="lang-voice-bar" aria-hidden="true">
            <i style={{ width: `${Math.max(4, Math.round(busy.progress * 100))}%` }} />
          </span>
        </div>
      )}
      {err && <small className="err-msg">{err}</small>}
      {!busy && (
        <div className="lang-voice-hint-actions">
          {q.canInstallNeural && q.recommendedVoiceId && (
            <button type="button" className="btn primary sm" onClick={() => void install()}>
              <IconDownload size={13} /> Offline-Stimme „{q.recommendedVoiceName}“ laden (~{q.recommendedSizeMb} MB)
            </button>
          )}
          {q.canEnableAi && (
            <button
              type="button"
              className="btn outline sm"
              onClick={() => setSettings({ speechAiMode: 'languages' })}
            >
              KI-Studio-Stimme aktivieren
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const WORD_AUDIO_KEY = 'merkora.langWordAudio';

function readWordAudioPref(): boolean {
  try {
    return localStorage.getItem(WORD_AUDIO_KEY) === '1';
  } catch {
    return false;
  }
}

function AudioRow({
  text,
  lang,
  compact,
  label,
  showVoiceHint,
  wordAudio,
  onToggleWordAudio,
}: {
  text: string;
  lang: SpeechLang;
  compact?: boolean;
  label?: string;
  showVoiceHint?: boolean;
  wordAudio?: boolean;
  onToggleWordAudio?: () => void;
}) {
  const [playing, setPlaying] = useState<'normal' | 'slow' | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const trigger = (mode: 'normal' | 'slow') => {
    if (playing === mode) {
      stopSpeaking();
      setPlaying(null);
      return;
    }
    setPlaying(mode);
    speak(text, () => setPlaying(null), {
      lang,
      rate: mode === 'slow' ? 0.72 : 1,
    });
  };

  return (
    <div className={`lang-audio-bar${compact ? ' is-compact' : ''}`}>
      <button
        type="button"
        className={`btn ${playing === 'normal' ? 'primary' : 'outline'} sm`}
        onClick={() => trigger('normal')}
        aria-label={label ? `${label} anhören` : 'Anhören'}
      >
        {playing === 'normal' ? <IconSpeakerOff size={14} /> : <IconSpeaker size={14} />}
        <span>{playing === 'normal' ? 'Stopp' : label || 'Anhören'}</span>
        {playing === 'normal' && (
          <span className="lang-wave" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </button>
      <button
        type="button"
        className={`btn ${playing === 'slow' ? 'primary' : 'ghost'} sm`}
        onClick={() => trigger('slow')}
        title="Extra langsam (0,7×)"
        aria-label="Langsam anhören (0,7-fach)"
      >
        <span>0,7× Langsam</span>
        {playing === 'slow' && (
          <span className="lang-wave" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </button>
      {onToggleWordAudio && (
        <button
          type="button"
          className={`btn ${wordAudio ? 'outline' : 'ghost'} sm`}
          onClick={onToggleWordAudio}
          aria-pressed={Boolean(wordAudio)}
          title="Wörter beim Antippen automatisch vorlesen"
        >
          {wordAudio ? <IconSpeaker size={13} /> : <IconSpeakerOff size={13} />}
          <span>{wordAudio ? 'Wörter vorlesen: An' : 'Wörter vorlesen: Aus'}</span>
        </button>
      )}
      {showVoiceHint && <LangVoiceHint lang={lang} />}
    </div>
  );
}

function GlossaryText({
  text,
  lang,
  glossary,
}: {
  text: string;
  lang: SpeechLang;
  glossary?: Record<string, string>;
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const normMap = useMemo(() => {
    const m = new Map<string, { word: string; tr: string }>();
    for (const [k, v] of Object.entries(glossary ?? {})) {
      m.set(stripPunct(k), { word: k, tr: v });
    }
    return m;
  }, [glossary]);

  const tokens = text.split(/(\s+)/);
  return (
    <span className="lang-glossary-sentence">
      {tokens.map((tok, idx) => {
        if (!tok.trim()) return <Fragment key={idx}>{tok}</Fragment>;
        const clean = stripPunct(tok);
        const hit = normMap.get(clean);
        if (!hit) return <Fragment key={idx}>{tok}</Fragment>;
        const id = `${idx}-${clean}`;
        const isOpen = openKey === id;
        return (
          <span key={id} className="lang-glossary-wrap">
            <button
              type="button"
              className={`lang-glossary-word${isOpen ? ' is-open' : ''}`}
              onClick={() => {
                setOpenKey((cur) => (cur === id ? null : id));
                speak(hit.word, undefined, { lang });
              }}
              title="Tippen für Bedeutung & Aussprache"
            >
              {tok}
            </button>
            {isOpen && (
              <span className="lang-glossary-pop" role="status">
                <b>{hit.word}</b> = {hit.tr}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

function AccentBar({
  lang,
  onInsert,
}: {
  lang: SpeechLang;
  onInsert: (ch: string) => void;
}) {
  const chars = accentCharsFor(lang);
  if (!chars.length) return null;
  return (
    <div className="lang-accent-bar" role="group" aria-label={`Sonderzeichen für ${LANG_LABEL[lang]}`}>
      {chars.map((c) => (
        <button
          key={c}
          type="button"
          className="lang-accent-btn"
          onMouseDown={(e) => {
            e.preventDefault();
            onInsert(c);
          }}
          onClick={() => {}}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function insertAtCursor(
  el: HTMLInputElement | null,
  current: string,
  ch: string,
  setVal: (v: string) => void,
) {
  if (!el) {
    setVal(current + ch);
    return;
  }
  const start = el.selectionStart ?? current.length;
  const end = el.selectionEnd ?? current.length;
  const next = current.slice(0, start) + ch + current.slice(end);
  setVal(next);
  requestAnimationFrame(() => {
    el.focus();
    const pos = start + ch.length;
    el.setSelectionRange(pos, pos);
  });
}

function checkAgainstAccepted(actual: string, expectedList: string[]) {
  let best: { ok: boolean; almost: boolean; expected: string } = {
    ok: false,
    almost: false,
    expected: expectedList[0] ?? '',
  };
  for (const exp of expectedList) {
    const r = checkLanguageAnswer(exp, actual);
    if (r.ok && !r.almost) return r;
    if (r.ok) best = r;
  }
  return best;
}

/** Interactive Language Task supporting sentence-building, listening, speaking, conjugation/cloze, and multi-turn dialog. */
export function LanguageTaskView({ ctx, task }: { ctx: TaskCtx; task: LangTask }) {
  const { prog, host, i } = ctx;
  const targetSentence = task.sentence || task.words?.join(' ') || '';
  const [wordAudio, setWordAudio] = useState<boolean>(() => readWordAudioPref());
  const wordSpeakTimerRef = useRef<number | null>(null);

  const toggleWordAudio = () => {
    setWordAudio((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(WORD_AUDIO_KEY, next ? '1' : '0');
      } catch {
        /* ignore */
      }
      if (!next && wordSpeakTimerRef.current !== null) {
        window.clearTimeout(wordSpeakTimerRef.current);
        wordSpeakTimerRef.current = null;
      }
      return next;
    });
  };

  useEffect(
    () => () => {
      if (wordSpeakTimerRef.current !== null) {
        window.clearTimeout(wordSpeakTimerRef.current);
        wordSpeakTimerRef.current = null;
      }
    },
    [],
  );

  // Word-bank state (`sentence` or `listen` with words)
  const bankChips = useMemo(() => {
    const baseWords = task.words?.length
      ? task.words
      : targetSentence
        ? targetSentence.split(/\s+/).filter(Boolean)
        : [];
    const pool = [...baseWords, ...(task.distractors ?? [])];
    return seededShuffle(pool, `${task.prompt}:${targetSentence}`);
  }, [task.prompt, task.words, task.distractors, targetSentence]);
  const [pickedIds, setPickedIds] = useState<number[]>(() => {
    if (!prog.solved || !(task.mode === 'sentence' || (task.mode === 'listen' && task.words?.length))) return [];
    const goalWords = task.words?.length ? task.words : targetSentence.split(/\s+/).filter(Boolean);
    const used = new Set<number>();
    const out: number[] = [];
    for (const w of goalWords) {
      const hit = bankChips.find((c) => !used.has(c.id) && c.word === w);
      if (hit) {
        used.add(hit.id);
        out.push(hit.id);
      }
    }
    return out;
  });

  // Input & feedback state (`listen` typing, `conjugate`, `speak` typing fallback)
  const [typed, setTyped] = useState('');
  const [wrongOpt, setWrongOpt] = useState<string[]>([]);
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [ok, setOk] = useState<boolean | null>(prog.solved ? true : null);
  const [feedback, setFeedback] = useState('');
  const [showTr, setShowTr] = useState(false);
  const [speakTranscript, setSpeakTranscript] = useState('');
  const [speakMatch, setSpeakMatch] = useState<ReturnType<typeof checkSpeakMatch> | null>(null);

  // Dialog mode state
  const turns = task.turns ?? [];
  const [turnIdx, setTurnIdx] = useState(() => (prog.solved ? Math.max(0, turns.length - 1) : 0));
  const [dialogLog, setDialogLog] = useState<{ speaker: string; text: string; me?: boolean }[]>(() =>
    turns.length ? [{ speaker: turns[0].speaker, text: turns[0].line }] : [],
  );
  const [dialogTurnOk, setDialogTurnOk] = useState<boolean | null>(prog.solved ? true : null);
  const [dialogNote, setDialogNote] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const shortcutPickRef = useRef<((idx: number) => void) | null>(null);
  shortcutPickRef.current = null;

  const activeChoiceCount =
    task.mode === 'conjugate'
      ? (task.options?.length ?? 0)
      : task.mode === 'dialog'
        ? (turns[Math.min(turnIdx, Math.max(0, turns.length - 1))]?.options?.length ?? 0)
        : 0;

  useEffect(() => {
    if (ok === true || activeChoiceCount === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (
        el?.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""], .cheat-sheet, .modal-backdrop') ||
        el?.isContentEditable
      ) {
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < activeChoiceCount) {
          e.preventDefault();
          shortcutPickRef.current?.(idx);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ok, activeChoiceCount]);

  const voice = useVoiceInput({
    lang: task.lang,
    onFinal: (text) => {
      if (task.mode === 'speak') {
        setSpeakTranscript(text);
        const m = checkSpeakMatch(text, targetSentence);
        setSpeakMatch(m);
        if (m.ok) {
          setOk(true);
          setFeedback('Aussprache erkannt – gut gesprochen!');
          host.progress(i, { tries: prog.tries + 1, solved: true });
        } else {
          setOk(false);
          setFeedback(`Verstanden: „${text}“. Probier es nochmal ruhig oder nutze 0,7× zum Vorhören.`);
          host.progress(i, { tries: prog.tries + 1, last: text });
        }
      } else if (task.mode === 'dialog') {
        setTyped(text);
      }
    },
  });

  // Reset per-task local state if task changes cleanly
  useEffect(() => {
    setWrongOpt([]);
    setPickedOpt(null);
    setOk(prog.solved ? true : null);
    setFeedback('');
    setShowTr(false);
    setSpeakTranscript('');
    setSpeakMatch(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.set.id, i]);

  const cardText: [string, string] = [
    `${LANG_LABEL[task.lang]}: ${task.translation || task.prompt}`,
    `${targetSentence || task.accept?.[0] || turns.map((t) => t.line).join(' / ')}${task.explain ? `\n\n${task.explain}` : ''}`,
  ];

  // ---------- 1. SENTENCE & LISTEN (Word-Bank or Text) ----------
  const isWordBankMode =
    task.mode === 'sentence' || (task.mode === 'listen' && (task.words?.length ?? 0) >= 2);

  if (isWordBankMode || task.mode === 'listen') {
    const assembled = pickedIds
      .map((id) => bankChips.find((c) => c.id === id)?.word ?? '')
      .filter(Boolean)
      .join(' ');
    const accepted = [
      ...(task.accept ?? []),
      ...(targetSentence ? [targetSentence] : []),
    ].filter(Boolean);

    const checkSentenceOrListen = () => {
      const attempt = isWordBankMode ? assembled : typed;
      if (!attempt.trim()) return;
      const res = checkAgainstAccepted(attempt, accepted);
      if (res.ok) {
        setOk(true);
        setFeedback(
          res.almost
            ? `Fast perfekt – achte genau auf Akzent/Schreibung: „${res.expected}“.`
            : task.translation
              ? `Bedeutung: „${task.translation}“`
              : 'Richtig zusammengesetzt!',
        );
        speak(res.expected, undefined, { lang: task.lang });
        host.progress(i, { tries: prog.tries + 1, solved: true });
      } else {
        setOk(false);
        setFeedback(
          isWordBankMode
            ? 'Die Wortfolge passt noch nicht ganz — hör nochmal genau hin.'
            : 'Das stimmt noch nicht ganz — hör mit 0,7× rein und prüfe die Endungen.',
        );
        host.progress(i, { tries: prog.tries + 1, last: attempt });
      }
    };

    const pickChip = (chip: Chip) => {
      if (ok === true || pickedIds.includes(chip.id)) return;
      setPickedIds((cur) => [...cur, chip.id]);
      setOk(null);
      setFeedback('');
      if (!wordAudio) return;
      if (wordSpeakTimerRef.current !== null) window.clearTimeout(wordSpeakTimerRef.current);
      const word = chip.word;
      const langCode = task.lang;
      // Defer past the paint frame + short debounce so rapid word taps stay 60fps smooth without blocking SAPI/TTS
      wordSpeakTimerRef.current = window.setTimeout(() => {
        wordSpeakTimerRef.current = null;
        speak(word, undefined, { lang: langCode, silentState: true });
      }, 60);
    };

    const unpickChip = (id: number) => {
      if (ok === true) return;
      setPickedIds((cur) => cur.filter((x) => x !== id));
      setOk(null);
      setFeedback('');
    };

    return (
      <div className="practice-task lang-task">
        {!ctx.hasExternalNext && (
          <div className="lang-head-row">
            <span className="lang-pill">{LANG_LABEL[task.lang]}</span>
            {task.grammarNote && <span className="lang-grammar-pill">{task.grammarNote}</span>}
          </div>
        )}
        <CardContent text={task.prompt} className="practice-problem" />

        {task.mode === 'listen' ? (
          <div className="lang-listen-hero">
            <AudioRow
              text={targetSentence}
              lang={task.lang}
              label="Satz anhören"
              showVoiceHint
              wordAudio={isWordBankMode ? wordAudio : undefined}
              onToggleWordAudio={isWordBankMode ? toggleWordAudio : undefined}
            />
            {task.translation && (
              <button type="button" className="btn ghost sm" onClick={() => setShowTr((s) => !s)}>
                <IconEye size={14} /> {showTr ? 'Bedeutung ausblenden' : 'Deutsche Bedeutung'}
              </button>
            )}
            {showTr && task.translation && <small className="muted">„{task.translation}“</small>}
          </div>
        ) : (
          <div className="lang-prompt-card">
            {task.translation && <p className="lang-tr-main">„{task.translation}“</p>}
            <AudioRow
              text={targetSentence}
              lang={task.lang}
              compact
              label="Als Hilfe vorhören"
              wordAudio={isWordBankMode ? wordAudio : undefined}
              onToggleWordAudio={isWordBankMode ? toggleWordAudio : undefined}
            />
          </div>
        )}

        {isWordBankMode ? (
          <>
            <div className={`lang-answer-slots${ok === true ? ' is-ok' : ok === false ? ' is-bad' : ''}`}>
              {pickedIds.length === 0 ? (
                <span className="muted small">Tippe unten Wörter in der richtigen Reihenfolge an …</span>
              ) : (
                pickedIds.map((id) => {
                  const chip = bankChips.find((c) => c.id === id);
                  if (!chip) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="lang-word-chip is-picked"
                      onClick={() => unpickChip(id)}
                      disabled={ok === true}
                    >
                      {chip.word}
                    </button>
                  );
                })
              )}
            </div>
            <div className="lang-chip-tray">
              {bankChips.map((chip) => {
                const used = pickedIds.includes(chip.id);
                return (
                  <button
                    key={chip.id}
                    type="button"
                    className={`lang-word-chip${used ? ' is-used' : ''}`}
                    disabled={used || ok === true}
                    onClick={() => pickChip(chip)}
                  >
                    {chip.word}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="lang-type-wrap">
            <div className="input-row">
              <input
                ref={inputRef}
                className="input grow"
                value={typed}
                disabled={ok === true}
                placeholder={`Gehörten Satz auf ${LANG_LABEL[task.lang]} eingeben …`}
                onChange={(e) => {
                  setTyped(e.target.value);
                  setOk(null);
                  setFeedback('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && typed.trim()) {
                    e.preventDefault();
                    checkSentenceOrListen();
                  }
                }}
              />
            </div>
            <AccentBar lang={task.lang} onInsert={(c) => insertAtCursor(inputRef.current, typed, c, setTyped)} />
          </div>
        )}

        {ok !== true && (
          <CheckButton
            ctx={ctx}
            right={false}
            disabled={isWordBankMode ? pickedIds.length === 0 : !typed.trim()}
            onCheck={checkSentenceOrListen}
          />
        )}

        {ok === true && task.mode === 'listen' && targetSentence && (
          <div className="lang-reveal-line">
            <b>Gehört:</b> <GlossaryText text={targetSentence} lang={task.lang} glossary={task.glossary} />
          </div>
        )}

        <Verdict ok={ok} ctx={ctx} text={feedback} explain={ok === true ? task.explain : undefined} />
        <Hints hints={task.hints} used={prog.hints} onMore={() => host.progress(i, { hints: prog.hints + 1 })} />
        <TaskFooter
          noNext
          ctx={ctx}
          solution={
            <div className="answer">
              <b>{targetSentence}</b>
              {task.translation && <p className="muted small">„{task.translation}“</p>}
            </div>
          }
          card={() => cardText}
        />
      </div>
    );
  }

  // ---------- 2. SPEAK (Nachsprechen + STT + 1-Klick-Überspringen) ----------
  if (task.mode === 'speak') {
    const skipSpeak = () => {
      if (voice.listening) voice.stop();
      stopSpeaking();
      setOk(true);
      setFeedback('Aussprache-Aufgabe übersprungen.');
      host.progress(i, { tries: prog.tries, solved: true });
      ctx.onNext?.();
    };

    return (
      <div className="practice-task lang-task">
        {!ctx.hasExternalNext && (
          <div className="lang-head-row">
            <span className="lang-pill">{LANG_LABEL[task.lang]} · Aussprache</span>
          </div>
        )}
        <CardContent text={task.prompt} className="practice-problem" />

        <div className="lang-speak-card">
          <div className="lang-speak-sentence">
            <GlossaryText text={targetSentence} lang={task.lang} glossary={task.glossary} />
          </div>
          {task.translation && <p className="muted small">„{task.translation}“</p>}
          <AudioRow text={targetSentence} lang={task.lang} label="Vorbild anhören" showVoiceHint />
        </div>

        {voice.supported ? (
          <div className="lang-mic-zone">
            <button
              type="button"
              className={`btn ${voice.listening ? 'danger is-listening' : 'primary'} lang-mic-btn`}
              disabled={ok === true}
              onClick={() => voice.toggle()}
            >
              <IconMic size={16} />
              <span>{voice.listening ? 'Aufnahme stoppen …' : 'Mikrofon & nachsprechen'}</span>
            </button>
            {(voice.interim || speakTranscript) && (
              <p className="muted small">
                {voice.listening ? `Höre zu: ${voice.interim}` : `Erkannt: „${speakTranscript}“`}
              </p>
            )}
            {voice.error && <small className="err-msg">{voice.error}</small>}
            {speakMatch && (
              <div className="lang-speak-words" aria-label="Wort-Abgleich">
                {speakMatch.words.map((w, idx) => (
                  <span key={idx} className={`lang-speak-tok ${w.hit ? 'hit' : 'miss'}`}>
                    {w.word}
                  </span>
                ))}
              </div>
            )}
            {ok !== true && (
              <button type="button" className="btn ghost sm" onClick={skipSpeak}>
                Kann gerade nicht sprechen · überspringen
              </button>
            )}
          </div>
        ) : (
          ok !== true && (
            <div className="lang-mic-zone">
              <small className="muted">Kein Mikrofon im Browser verfügbar.</small>
              <button type="button" className="btn outline sm" onClick={skipSpeak}>
                Aussprache-Aufgabe überspringen
              </button>
            </div>
          )
        )}

        <Verdict ok={ok} ctx={ctx} text={feedback} explain={ok === true ? task.explain : undefined} />
        <Hints hints={task.hints} used={prog.hints} onMore={() => host.progress(i, { hints: prog.hints + 1 })} />
        <TaskFooter
          noNext
          ctx={ctx}
          solution={
            <div className="answer">
              <b>{targetSentence}</b>
              {task.translation && <p className="muted small">„{task.translation}“</p>}
            </div>
          }
          card={() => cardText}
        />
      </div>
    );
  }

  // ---------- 3. CONJUGATE (Grammatik im Satz) ----------
  if (task.mode === 'conjugate') {
    const clozeText = task.cloze || '';
    const accepted = [...(task.accept ?? []), ...(targetSentence ? [targetSentence] : [])].filter(Boolean);
    const parts = clozeText.split('___');
    const filledValue = pickedOpt ?? (typed.trim() || '___');
    const fullPreview = parts.length > 1 ? parts.join(accepted[0] || filledValue) : targetSentence || clozeText;

    const submitConjugate = (val: string) => {
      if (!val.trim()) return;
      const res = checkAgainstAccepted(val, accepted);
      if (task.options?.length) setPickedOpt(val);
      if (res.ok) {
        setOk(true);
        setFeedback(
          res.almost
            ? `Fast perfekt – achte auf den Akzent: „${res.expected}“.`
            : task.grammarNote || 'Genau die richtige Form!',
        );
        speak(parts.length > 1 ? parts.join(res.expected) : fullPreview, undefined, { lang: task.lang });
        host.progress(i, { tries: prog.tries + 1, solved: true });
      } else {
        if (task.options?.length && !wrongOpt.includes(val)) setWrongOpt((w) => [...w, val]);
        setOk(false);
        setFeedback(task.grammarNote ? `Tipp zur Form: ${task.grammarNote}` : 'Prüfe Person, Geschlecht oder Zeitform.');
        host.progress(i, { tries: prog.tries + 1, last: val });
      }
    };

    if (task.options?.length && ok !== true) {
      shortcutPickRef.current = (idx: number) => {
        const opt = task.options?.[idx];
        if (!opt || wrongOpt.includes(opt)) return;
        submitConjugate(opt);
      };
    }

    return (
      <div className="practice-task lang-task">
        {!ctx.hasExternalNext && (
          <div className="lang-head-row">
            <span className="lang-pill">{LANG_LABEL[task.lang]} · Grammatik im Satz</span>
            {task.grammarNote && <span className="lang-grammar-pill">{task.grammarNote}</span>}
          </div>
        )}
        <CardContent text={task.prompt} className="practice-problem" />

        <div className="lang-cloze-card">
          <p className="lang-cloze-sentence">
            {parts.length > 1 ? (
              <>
                <GlossaryText text={parts[0]} lang={task.lang} glossary={task.glossary} />
                <span className={`lang-cloze-slot${ok === true ? ' is-ok' : ok === false ? ' is-bad' : ''}`}>
                  {ok === true ? accepted[0] : filledValue}
                </span>
                <GlossaryText text={parts.slice(1).join('___')} lang={task.lang} glossary={task.glossary} />
              </>
            ) : (
              <GlossaryText text={clozeText} lang={task.lang} glossary={task.glossary} />
            )}
          </p>
          {task.translation && <small className="muted">„{task.translation}“</small>}
          {ok === true && <AudioRow text={fullPreview} lang={task.lang} compact label="Ganzen Satz anhören" />}
        </div>

        {task.options?.length ? (
          <div className="choice-grid">
            {task.options.map((opt, idx) => {
              const isRight = ok === true && (pickedOpt === opt || checkAgainstAccepted(opt, accepted).ok);
              const isWrong = wrongOpt.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  className={`choice-card${isRight ? ' right' : isWrong ? ' wrong' : pickedOpt === opt ? ' picked' : ''}`}
                  disabled={ok === true || isWrong}
                  onClick={() => submitConjugate(opt)}
                >
                  <span className="choice-key">{idx + 1}</span>
                  <span className="grow">{opt}</span>
                  {isRight && <IconCheck size={16} className="choice-state-ico" />}
                  {isWrong && <IconClose size={16} className="choice-state-ico" />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="lang-type-wrap">
            <div className="input-row">
              <input
                ref={inputRef}
                className="input grow"
                value={typed}
                disabled={ok === true}
                placeholder="Passende Form eingeben …"
                onChange={(e) => {
                  setTyped(e.target.value);
                  setOk(null);
                  setFeedback('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && typed.trim()) {
                    e.preventDefault();
                    submitConjugate(typed);
                  }
                }}
              />
              {ok !== true && (
                <CheckButton ctx={ctx} right={false} disabled={!typed.trim()} onCheck={() => submitConjugate(typed)} />
              )}
            </div>
            <AccentBar lang={task.lang} onInsert={(c) => insertAtCursor(inputRef.current, typed, c, setTyped)} />
          </div>
        )}

        <Verdict ok={ok} ctx={ctx} text={feedback} explain={ok === true ? task.explain : undefined} />
        <Hints hints={task.hints} used={prog.hints} onMore={() => host.progress(i, { hints: prog.hints + 1 })} />
        <TaskFooter
          noNext
          ctx={ctx}
          solution={
            <div className="answer">
              <b>{accepted[0]}</b>
              {parts.length > 1 && <p className="muted small">{parts.join(accepted[0])}</p>}
            </div>
          }
          card={() => cardText}
        />
      </div>
    );
  }

  // ---------- 4. DIALOG (Geführter Mini-Dialog mit Audio) ----------
  const curTurn = turns[Math.min(turnIdx, Math.max(0, turns.length - 1))];
  const advanceTurnOrFinish = (replyText: string) => {
    const nextIdx = turnIdx + 1;
    const baseLog = [...dialogLog, { speaker: 'Du', text: replyText, me: true }];
    if (nextIdx < turns.length) {
      const nextTurn = turns[nextIdx];
      setDialogLog([...baseLog, { speaker: nextTurn.speaker, text: nextTurn.line }]);
      setTurnIdx(nextIdx);
      setTyped('');
      setPickedOpt(null);
      setWrongOpt([]);
      setDialogTurnOk(null);
      setDialogNote('');
      speak(nextTurn.line, undefined, { lang: task.lang });
    } else {
      setDialogLog(baseLog);
      setDialogTurnOk(true);
      setOk(true);
      setFeedback('Dialog erfolgreich gemeistert!');
      host.progress(i, { tries: prog.tries + 1, solved: true });
    }
  };

  const handleDialogPick = (optIdx: number, optText: string) => {
    if (!curTurn || ok === true) return;
    const expectedIdx = curTurn.correct ?? 0;
    setPickedOpt(optText);
    if (optIdx === expectedIdx) {
      setDialogTurnOk(true);
      setDialogNote('');
      speak(optText, undefined, { lang: task.lang });
      advanceTurnOrFinish(optText);
    } else {
      if (!wrongOpt.includes(optText)) setWrongOpt((w) => [...w, optText]);
      setDialogTurnOk(false);
      setDialogNote(curTurn.replyHint ? `Tipp: ${curTurn.replyHint}` : 'Das passt in der Situation nicht ganz.');
      host.progress(i, { tries: prog.tries + 1, last: optText });
    }
  };

  if (curTurn?.options?.length && ok !== true) {
    shortcutPickRef.current = (idx: number) => {
      const opt = curTurn.options?.[idx];
      if (!opt || wrongOpt.includes(opt)) return;
      handleDialogPick(idx, opt);
    };
  }

  const handleDialogType = () => {
    if (!curTurn || !typed.trim() || ok === true) return;
    const expectedList = [
      ...(curTurn.accept ?? []),
      ...(curTurn.options?.[curTurn.correct ?? 0] ? [curTurn.options[curTurn.correct ?? 0]] : []),
    ].filter(Boolean);
    if (!expectedList.length) {
      speak(typed, undefined, { lang: task.lang });
      advanceTurnOrFinish(typed);
      return;
    }
    const res = checkAgainstAccepted(typed, expectedList);
    if (res.ok) {
      setDialogTurnOk(true);
      setDialogNote('');
      speak(res.expected, undefined, { lang: task.lang });
      advanceTurnOrFinish(typed);
    } else {
      setDialogTurnOk(false);
      setDialogNote(curTurn.replyHint ? `Tipp: ${curTurn.replyHint}` : `Erwartet z. B.: „${expectedList[0]}“`);
      host.progress(i, { tries: prog.tries + 1, last: typed });
    }
  };

  return (
    <div className="practice-task lang-task">
      <div className="lang-head-row">
        {!ctx.hasExternalNext && <span className="lang-pill">{LANG_LABEL[task.lang]} · Mini-Dialog</span>}
        <span className="muted small">
          Runde {Math.min(turnIdx + 1, turns.length)} / {turns.length}
        </span>
      </div>
      <CardContent text={task.prompt} className="practice-problem" />

      <div className="lang-dialog-chat">
        {dialogLog.map((msg, idx) => (
          <div key={idx} className={`lang-chat-bubble ${msg.me ? 'is-me' : 'is-partner'}`}>
            <span className="lang-chat-who">{msg.speaker}</span>
            <p className="lang-chat-text">
              <GlossaryText text={msg.text} lang={task.lang} glossary={task.glossary} />
            </p>
            {!msg.me && <AudioRow text={msg.text} lang={task.lang} compact />}
          </div>
        ))}
      </div>
      <LangVoiceHint lang={task.lang} />

      {curTurn && ok !== true && (
        <div className="lang-dialog-reply">
          {curTurn.translation && (
            <button type="button" className="btn ghost sm" onClick={() => setShowTr((s) => !s)}>
              <IconEye size={14} /> {showTr ? 'Übersetzung ausblenden' : 'Partner übersetzen'}
            </button>
          )}
          {showTr && curTurn.translation && <small className="muted">„{curTurn.translation}“</small>}
          {curTurn.replyHint && <small className="lang-reply-hint">{curTurn.replyHint}</small>}

          {curTurn.options?.length ? (
            <div className="choice-grid">
              {curTurn.options.map((opt, idx) => {
                const isWrong = wrongOpt.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`choice-card${isWrong ? ' wrong' : pickedOpt === opt ? ' picked' : ''}`}
                    disabled={isWrong}
                    onClick={() => handleDialogPick(idx, opt)}
                  >
                    <span className="choice-key">{idx + 1}</span>
                    <span className="grow">{opt}</span>
                    {isWrong && <IconClose size={16} className="choice-state-ico" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="lang-type-wrap">
              <div className="input-row">
                <input
                  ref={inputRef}
                  className="input grow"
                  value={typed}
                  placeholder={`Antwort auf ${LANG_LABEL[task.lang]} …`}
                  onChange={(e) => {
                    setTyped(e.target.value);
                    setDialogTurnOk(null);
                    setDialogNote('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && typed.trim()) {
                      e.preventDefault();
                      handleDialogType();
                    }
                  }}
                />
                {voice.supported && (
                  <button
                    type="button"
                    className={`btn ${voice.listening ? 'danger' : 'ghost'} sm`}
                    onClick={() => voice.toggle()}
                    title="Antwort einsprechen"
                  >
                    <IconMic size={15} />
                  </button>
                )}
                <CheckButton ctx={ctx} right={false} disabled={!typed.trim()} onCheck={handleDialogType} />
              </div>
              <AccentBar lang={task.lang} onInsert={(c) => insertAtCursor(inputRef.current, typed, c, setTyped)} />
            </div>
          )}
          {dialogTurnOk === false && dialogNote && <small className="err-msg">{dialogNote}</small>}
        </div>
      )}

      <Verdict ok={ok} ctx={ctx} text={feedback} explain={ok === true ? task.explain : undefined} />
      <Hints hints={task.hints} used={prog.hints} onMore={() => host.progress(i, { hints: prog.hints + 1 })} />
      <TaskFooter
        noNext
        ctx={ctx}
        solution={
          <div className="answer">
            {turns.map((t, k) => (
              <p key={k}>
                <b>{t.speaker}:</b> {t.line}
                {t.options?.[t.correct ?? 0] ? ` → Du: ${t.options[t.correct ?? 0]}` : t.accept?.[0] ? ` → Du: ${t.accept[0]}` : ''}
              </p>
            ))}
          </div>
        }
        card={() => cardText}
      />
    </div>
  );
}
