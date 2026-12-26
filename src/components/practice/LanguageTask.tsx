import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { duckAmbient } from '../../lib/ambient';
import type { TtsProgress } from '../../lib/desktop';
import {
  registerFsrsVocabProvider,
  selectDueHardVocabFromCards,
  vocabDeckNameForLang,
} from '../../lib/duolingoFlow';
import { accentCharsFor, checkLanguageAnswer, checkSpeakMatch } from '../../lib/languageDrills';
import { installVoiceForPlatform, speak, stopSpeaking, useLangVoiceQuality } from '../../lib/speech';
import { LANG_LABELS, type SpeechLang } from '../../lib/speechLang';
import { addCards, addCourse, addDeck, addWorkspace, getState, setSettings } from '../../lib/store';
import type { LangTask } from '../../lib/tasks';
import { playUi } from '../../lib/uiSound';
import { pushAppToast } from '../../lib/undo';
import { useVoiceInput } from '../../lib/voiceInput';
import { CardContent } from '../CardContent';
import { IconCheck, IconClose, IconDownload, IconEdit, IconEye, IconMic, IconPlus, IconRefresh, IconSpeaker, IconSpeakerOff } from '../Icons';
import { CheckButton, Hints, TaskFooter, Verdict, type TaskCtx } from './TaskPrimitives';

type Chip = { id: number; word: string };

/** Minimal inline turtle SVG for the Duolingo-style 0,7× slow playback button. */
function IconTurtle({ size = 18 }: { size?: number }) {
  return (
    <svg
      className="lang-turtle-ico"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 14c0-4 3.2-7 7.2-7s6.8 3 6.8 7H5Z" />
      <path d="M19 12.5h1.5a1.5 1.5 0 0 1 0 3H19" />
      <path d="M7.5 14v3.5M16.5 14v3.5M3.5 14.5 5 14" />
      <path d="M9.5 8.5 12 11l2.5-2.5M12 11v3" />
    </svg>
  );
}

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
    .replace(/^[¿¡"'„“‚‘(–—…«]+|[.,!?;:"'„“‚‘)–—…»]+$/g, '')
    .trim();
}

function cleanWordForSpeech(w: string): string {
  return w.replace(/^[¿¡"'„“‚‘(–—…«]+|[.,!?;:"'„“‚‘)–—…»]+$/g, '').trim() || w;
}

function wordsFromSentence(s: string): string[] {
  return s
    .replace(/[¿¡.,!?;:„“"()–—…«»]+/g, ' ')
    .replace(/(^|\s)['’‘]+|['’‘]+(\s|$)/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

// ---------- Vocab <-> FSRS Deck Loop ----------
const VOCAB_COLLECT_KEY = 'merkora.langVocabAutoCollect';

function readVocabAutoCollectPref(): boolean {
  try {
    return localStorage.getItem(VOCAB_COLLECT_KEY) !== '0';
  } catch {
    return true;
  }
}

function normVocabKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/[¿¡.,!?;:"'„“‚‘()–—…«»]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findVocabDeckForLang(lang: SpeechLang) {
  const expected = vocabDeckNameForLang(lang).toLowerCase();
  const decks = getState().data.decks;
  return (
    decks.find((d) => !d.archived && d.name.trim().toLowerCase() === expected) ??
    decks.find((d) => !d.archived && d.frontLang === lang && /vokabel/i.test(d.name))
  );
}

function ensureVocabDeckForLang(lang: SpeechLang) {
  const existing = findVocabDeckForLang(lang);
  if (existing) return existing;
  const data = getState().data;
  const langLabel = LANG_LABELS[lang] ?? lang.toUpperCase();
  const activeCourses = data.courses.filter((c) => !c.archived);
  let course =
    activeCourses.find((c) => c.name.toLowerCase().includes(langLabel.toLowerCase())) ??
    activeCourses.find((c) => /sprache|language|vokabel/i.test(c.name)) ??
    activeCourses[0];
  if (!course) {
    let ws = data.workspaces[0];
    if (!ws) ws = addWorkspace('Mein Lernen');
    course = addCourse(ws.id, 'Sprachen');
  }
  return addDeck(course.id, vocabDeckNameForLang(lang), {
    frontLang: lang,
    backLang: 'de',
  });
}

function collectVocabToFsrsDeck(
  rawTerm: string,
  rawTranslation: string,
  lang: SpeechLang,
  opts?: { force?: boolean; sourceTag?: string },
): 'added' | 'exists' | 'skipped' {
  const term = rawTerm.trim();
  const translation = rawTranslation.trim();
  const tk = normVocabKey(term);
  const mk = normVocabKey(translation);
  if (!term || !translation || !tk || !mk || tk === mk) return 'skipped';
  if (!opts?.force && !readVocabAutoCollectPref()) return 'skipped';

  const deck = ensureVocabDeckForLang(lang);
  const already = deck.cards.some(
    (c) => normVocabKey(c.front) === tk || normVocabKey(c.back) === tk,
  );
  if (already) return 'exists';

  addCards(deck.id, [
    {
      front: term,
      back: translation,
      tags: ['Vokabel', LANG_LABELS[lang] ?? lang, ...(opts?.sourceTag ? [opts.sourceTag] : [])],
    },
  ]);
  pushAppToast({ text: 'Vokabel ins Wiederhol-Deck aufgenommen', ok: true, ms: 2600 });
  return 'added';
}

if (typeof window !== 'undefined') {
  registerFsrsVocabProvider((lang) => {
    const deck = findVocabDeckForLang(lang);
    return deck ? selectDueHardVocabFromCards(deck.cards) : [];
  });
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
            ? `Auf diesem Gerät fehlt eine ${LANG_LABELS[lang]}-Stimme (System-Stimmen klingen oft unnatürlich oder falsch).`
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
  hero,
  label,
  showVoiceHint,
  wordAudio,
  onToggleWordAudio,
  autoPlayKey,
}: {
  text: string;
  lang: SpeechLang;
  compact?: boolean;
  hero?: boolean;
  label?: string;
  showVoiceHint?: boolean;
  wordAudio?: boolean;
  onToggleWordAudio?: () => void;
  autoPlayKey?: string;
}) {
  const [playing, setPlaying] = useState<'normal' | 'slow' | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (!autoPlayKey || !text.trim()) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      setPlaying('normal');
      speak(
        text,
        () => {
          if (!cancelled) setPlaying(null);
        },
        { lang, rate: 1 },
      );
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stopSpeaking();
      setPlaying(null);
    };
  }, [autoPlayKey, text, lang]);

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

  if (hero) {
    return (
      <div className="lang-audio-hero">
        <div className="lang-audio-hero-controls">
          <button
            type="button"
            className={`lang-audio-hero-play${playing === 'normal' ? ' is-playing' : ''}`}
            onClick={() => trigger('normal')}
            aria-label={playing === 'normal' ? 'Wiedergabe stoppen' : label ? `${label} anhören` : 'Anhören'}
            title={playing === 'normal' ? 'Stopp' : label || 'Anhören'}
          >
            {playing === 'normal' ? <IconSpeakerOff size={26} /> : <IconSpeaker size={28} />}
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
            className={`lang-audio-hero-slow${playing === 'slow' ? ' is-playing' : ''}`}
            onClick={() => trigger('slow')}
            title="Extra langsam (0,7×)"
            aria-label="Langsam anhören (0,7-fach)"
          >
            <IconTurtle size={19} />
            <span>0,7× Langsam</span>
            {playing === 'slow' && (
              <span className="lang-wave" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
          </button>
        </div>
        {(onToggleWordAudio || showVoiceHint) && (
          <div className="lang-audio-hero-meta">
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
        )}
      </div>
    );
  }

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
        <IconTurtle size={15} />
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

function normGlossaryKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/[¿¡.,!?;:"'„“‚‘()…]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function GlossaryText({
  text,
  lang,
  glossary,
  tapAllWords,
  onSaveVocab,
  savedVocabKeys,
}: {
  text: string;
  lang: SpeechLang;
  glossary?: Record<string, string>;
  tapAllWords?: boolean;
  onSaveVocab?: (term: string, translation: string) => 'added' | 'exists' | 'skipped';
  savedVocabKeys?: Set<string>;
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const normMap = useMemo(() => {
    const m = new Map<string, { word: string; tr: string }>();
    for (const [k, v] of Object.entries(glossary ?? {})) {
      const nk = normGlossaryKey(k);
      if (nk && !m.has(nk)) m.set(nk, { word: k, tr: v });
    }
    return m;
  }, [glossary]);

  const tokens = text.split(/(\s+)/);
  const nodes: ReactNode[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const tok = tokens[idx];
    if (!tok.trim()) {
      nodes.push(<Fragment key={idx}>{tok}</Fragment>);
      continue;
    }

    // Try greedy 3-word and 2-word glossary phrases first (e.g. "per favore", "por favor", "buenos días")
    let matchedSpan = 0;
    let phraseText = tok;
    let hit: { word: string; tr: string } | undefined;
    for (const wordsLen of [3, 2]) {
      const endIdx = idx + (wordsLen - 1) * 2;
      if (endIdx < tokens.length) {
        const candidateText = tokens.slice(idx, endIdx + 1).join('');
        const candHit = normMap.get(normGlossaryKey(candidateText));
        if (candHit) {
          matchedSpan = endIdx - idx;
          phraseText = candidateText;
          hit = candHit;
          break;
        }
      }
    }

    const clean = stripPunct(tok);
    if (!hit) {
      hit = normMap.get(normGlossaryKey(tok)) ?? normMap.get(clean);
    }

    const id = `${idx}-${normGlossaryKey(phraseText) || tok}`;
    if (hit) {
      const isOpen = openKey === id;
      const entry = hit;
      nodes.push(
        <span key={id} className="lang-glossary-wrap">
          <button
            type="button"
            className={`lang-glossary-word${isOpen ? ' is-open' : ''}${speakingId === id ? ' is-speaking' : ''}`}
            onClick={() => {
              setOpenKey((cur) => (cur === id ? null : id));
              setSpeakingId(id);
              speak(
                entry.word,
                () => setSpeakingId((cur) => (cur === id ? null : cur)),
                { lang },
              );
            }}
            title="Tippen für Bedeutung & Aussprache"
          >
            {phraseText}
          </button>
          {isOpen && (
            <span className="lang-glossary-pop" role="status">
              <b>{entry.word}</b> = {entry.tr}
              {onSaveVocab && (
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ marginLeft: 8, padding: '2px 7px', fontSize: '0.78em' }}
                  disabled={savedVocabKeys?.has(normVocabKey(entry.word))}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSaveVocab(entry.word, entry.tr);
                  }}
                >
                  {savedVocabKeys?.has(normVocabKey(entry.word)) ? (
                    <>
                      <IconCheck size={11} /> Im Deck
                    </>
                  ) : (
                    <>
                      <IconPlus size={11} /> Wiederhol-Deck
                    </>
                  )}
                </button>
              )}
            </span>
          )}
        </span>,
      );
      idx += matchedSpan;
      continue;
    }

    if (tapAllWords && clean) {
      const wordToSpeak = cleanWordForSpeech(tok);
      nodes.push(
        <button
          key={id}
          type="button"
          className={`lang-tap-word${speakingId === id ? ' is-speaking' : ''}`}
          onClick={() => {
            setOpenKey(null);
            setSpeakingId(id);
            speak(
              wordToSpeak,
              () => setSpeakingId((cur) => (cur === id ? null : cur)),
              { lang },
            );
          }}
          title="Tippen für Aussprache dieses Wortes"
        >
          {tok}
        </button>,
      );
      continue;
    }

    nodes.push(<Fragment key={idx}>{tok}</Fragment>);
  }

  return <span className="lang-glossary-sentence">{nodes}</span>;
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
    <div className="lang-accent-bar" role="group" aria-label={`Sonderzeichen für ${LANG_LABELS[lang]}`}>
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

/** Interactive Duolingo-grade Language Task supporting pairs, hearChoice, sentence, listen, speak, conjugate, and dialog. */
export function LanguageTaskView({ ctx, task }: { ctx: TaskCtx; task: LangTask }) {
  const { prog, host, i } = ctx;
  const targetSentence = task.sentence || task.words?.join(' ') || '';
  const pairs = task.pairs ?? [];
  const turns = task.turns ?? [];
  const [wordAudio, setWordAudio] = useState<boolean>(() => readWordAudioPref());
  const [autoCollectVocab, setAutoCollectVocab] = useState<boolean>(() => readVocabAutoCollectPref());
  const [savedVocabKeys, setSavedVocabKeys] = useState<Set<string>>(() => new Set());
  const collectedSessionRef = useRef<Set<string>>(new Set());
  const wordSpeakTimerRef = useRef<number | null>(null);
  const pairPopTimerRef = useRef<number | null>(null);
  const pairWrongTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const toggleAutoCollectVocab = useCallback(() => {
    setAutoCollectVocab((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(VOCAB_COLLECT_KEY, next ? '1' : '0');
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const collectVocab = useCallback(
    (term: string, translation: string, opts?: { force?: boolean; sourceTag?: string }) => {
      const tk = normVocabKey(term);
      if (!tk) return 'skipped' as const;
      if (!opts?.force && (!autoCollectVocab || collectedSessionRef.current.has(tk))) {
        return 'skipped' as const;
      }
      const res = collectVocabToFsrsDeck(term, translation, task.lang, opts);
      if (res === 'added' || res === 'exists') {
        collectedSessionRef.current.add(tk);
        setSavedVocabKeys((prev) => {
          if (prev.has(tk)) return prev;
          const next = new Set(prev);
          next.add(tk);
          return next;
        });
      }
      return res;
    },
    [autoCollectVocab, task.lang],
  );

  const saveGlossaryVocab = useCallback(
    (term: string, translation: string) => collectVocab(term, translation, { force: true, sourceTag: 'Glossar' }),
    [collectVocab],
  );

  const vocabAutoToggle = (
    <button
      type="button"
      className={`btn ${autoCollectVocab ? 'outline' : 'ghost'} sm`}
      onClick={toggleAutoCollectVocab}
      aria-pressed={autoCollectVocab}
      title={`Fehler-Vokabeln automatisch im Deck „${vocabDeckNameForLang(task.lang)}“ für FSRS-Wiederholung sammeln`}
    >
      <IconPlus size={12} />
      <span>{autoCollectVocab ? 'Vokabel-Deck: Auto' : 'Vokabel-Deck: Aus'}</span>
    </button>
  );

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

  const speakWordDebounced = (word: string) => {
    if (wordSpeakTimerRef.current !== null) window.clearTimeout(wordSpeakTimerRef.current);
    const langCode = task.lang;
    wordSpeakTimerRef.current = window.setTimeout(() => {
      wordSpeakTimerRef.current = null;
      speak(word, undefined, { lang: langCode, silentState: true });
    }, 60);
  };

  useEffect(
    () => () => {
      if (wordSpeakTimerRef.current !== null) window.clearTimeout(wordSpeakTimerRef.current);
      if (pairPopTimerRef.current !== null) window.clearTimeout(pairPopTimerRef.current);
      if (pairWrongTimerRef.current !== null) window.clearTimeout(pairWrongTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    },
    [],
  );

  // Word-bank state (`sentence` or `listen` with words)
  const hasWordBank =
    task.mode === 'sentence' || (task.mode === 'listen' && (task.words?.length ?? 0) >= 2);
  const bankChips = useMemo(() => {
    const baseWords = task.words?.length
      ? task.words
      : targetSentence
        ? wordsFromSentence(targetSentence)
        : [];
    const pool = [...baseWords, ...(task.distractors ?? [])];
    return seededShuffle(pool, `${task.prompt}:${targetSentence}`);
  }, [task.prompt, task.words, task.distractors, targetSentence]);

  const initialPickedForSolved = () => {
    if (!prog.solved || !hasWordBank) return [];
    const goalWords = task.words?.length ? task.words : wordsFromSentence(targetSentence);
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
  };

  const [pickedIds, setPickedIds] = useState<number[]>(initialPickedForSolved);
  const [preferTyping, setPreferTyping] = useState(false);

  // Match Pairs state (`mode: 'pairs'`)
  const leftPairChips = useMemo(
    () => seededShuffle(pairs.map((p) => p.term), `pairs-L:${ctx.set.id}:${i}:${task.prompt}`),
    [pairs, ctx.set.id, i, task.prompt],
  );
  const rightPairChips = useMemo(
    () => seededShuffle(pairs.map((p) => p.match), `pairs-R:${ctx.set.id}:${i}:${task.prompt}`),
    [pairs, ctx.set.id, i, task.prompt],
  );
  const [matchedPairs, setMatchedPairs] = useState<{ left: number; right: number }[]>(() =>
    prog.solved && task.mode === 'pairs' ? pairs.map((_, idx) => ({ left: idx, right: idx })) : [],
  );
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [justMatched, setJustMatched] = useState<{ left: number; right: number } | null>(null);
  const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null);
  const [pairMistakes, setPairMistakes] = useState(0);

  // Input & feedback state (`listen` typing, `conjugate`, `hearChoice`, `speak`)
  const [typed, setTyped] = useState('');
  const [wrongOpt, setWrongOpt] = useState<string[]>([]);
  const [shakeOpt, setShakeOpt] = useState<string | null>(null);
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [ok, setOk] = useState<boolean | null>(prog.solved ? true : null);
  const [feedback, setFeedback] = useState('');
  const [showTr, setShowTr] = useState(false);
  const [speakTranscript, setSpeakTranscript] = useState('');
  const [speakMatch, setSpeakMatch] = useState<ReturnType<typeof checkSpeakMatch> | null>(null);

  // Dialog mode state
  const [turnIdx, setTurnIdx] = useState(() => (prog.solved ? Math.max(0, turns.length - 1) : 0));
  const [dialogLog, setDialogLog] = useState<{ speaker: string; text: string; me?: boolean }[]>(() =>
    turns.length ? [{ speaker: turns[0].speaker, text: turns[0].line }] : [],
  );
  const [dialogTurnOk, setDialogTurnOk] = useState<boolean | null>(prog.solved ? true : null);
  const [dialogNote, setDialogNote] = useState('');
  const [dialogFreeMode, setDialogFreeMode] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const shortcutPickRef = useRef<((idx: number) => void) | null>(null);
  shortcutPickRef.current = null;

  const activeChoiceCount =
    task.mode === 'hearChoice'
      ? (task.options?.length ?? 0)
      : task.mode === 'conjugate'
        ? (task.options?.length ?? 0)
        : task.mode === 'dialog' && !dialogFreeMode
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

  // Dialog auto-speak each partner turn cleanly (including turn 0 on entry and every new turn on advance)
  const activeDialogLine =
    task.mode === 'dialog' ? (turns[Math.min(turnIdx, Math.max(0, turns.length - 1))]?.line ?? '') : '';
  useEffect(() => {
    if (task.mode !== 'dialog' || prog.solved || !activeDialogLine.trim()) return;
    let cancelled = false;
    const timer = window.setTimeout(
      () => {
        if (cancelled) return;
        speak(activeDialogLine, undefined, { lang: task.lang });
      },
      turnIdx === 0 ? 180 : 220,
    );
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stopSpeaking();
    };
  }, [task.mode, ctx.set.id, i, turnIdx, activeDialogLine, task.lang, prog.solved]);

  const voice = useVoiceInput({
    lang: task.lang,
    onFinal: (text) => {
      if (task.mode === 'speak') {
        setSpeakTranscript(text);
        const m = checkSpeakMatch(text, targetSentence);
        setSpeakMatch(m);
        if (m.ok) {
          setOk(true);
          setFeedback(
            m.accuracyPct === 100
              ? 'Perfekte Aussprache – 100 % getroffen!'
              : `Aussprache erkannt – ${m.accuracyPct} % getroffen!`,
          );
          if (!prog.solved) {
            host.progress(i, { tries: prog.tries + 1, solved: true });
          }
        } else {
          setOk(false);
          setFeedback(
            `Verstanden: „${text}“ (${m.accuracyPct} %). Tippe auf markierte Wörter zum Vorhören und probier es nochmal.`,
          );
          if (targetSentence && task.translation) {
            collectVocab(targetSentence, task.translation, { sourceTag: 'Aussprache' });
          }
          host.progress(i, { tries: prog.tries + 1, last: text });
        }
      } else if (task.mode === 'dialog') {
        setTyped(text);
        setDialogTurnOk(null);
        setDialogNote('');
      }
    },
  });

  // Smoothly duck background ambient audio while microphone capture is active
  useEffect(() => {
    if (!voice.listening) return;
    duckAmbient(true);
    return () => duckAmbient(false);
  }, [voice.listening]);

  // Reset all per-task local state if task changes cleanly
  useEffect(() => {
    setPickedIds(initialPickedForSolved());
    setPreferTyping(false);
    setMatchedPairs(
      prog.solved && task.mode === 'pairs' ? pairs.map((_, idx) => ({ left: idx, right: idx })) : [],
    );
    setSelectedLeft(null);
    setSelectedRight(null);
    setJustMatched(null);
    setWrongPair(null);
    setPairMistakes(0);
    setTyped('');
    setWrongOpt([]);
    setShakeOpt(null);
    setPickedOpt(null);
    setOk(prog.solved ? true : null);
    setFeedback('');
    setShowTr(false);
    setSpeakTranscript('');
    setSpeakMatch(null);
    setTurnIdx(prog.solved ? Math.max(0, turns.length - 1) : 0);
    setDialogLog(turns.length ? [{ speaker: turns[0].speaker, text: turns[0].line }] : []);
    setDialogTurnOk(prog.solved ? true : null);
    setDialogNote('');
    setDialogFreeMode(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.set.id, i]);

  const cardText: [string, string] =
    task.mode === 'pairs'
      ? [
          `${LANG_LABELS[task.lang]}: ${task.prompt}`,
          `${pairs.map((p) => `${p.term} = ${p.match}`).join('\n')}${task.explain ? `\n\n${task.explain}` : ''}`,
        ]
      : [
          `${LANG_LABELS[task.lang]}: ${task.translation || task.prompt}`,
          `${targetSentence || task.accept?.[0] || turns.map((t) => t.line).join(' / ')}${task.explain ? `\n\n${task.explain}` : ''}`,
        ];

  // ---------- 0A. PAIRS (Duolingo Match Pairs) ----------
  if (task.mode === 'pairs') {
    const matchedLeftSet = new Set(matchedPairs.map((m) => m.left));
    const matchedRightSet = new Set(matchedPairs.map((m) => m.right));

    const evaluatePair = (leftId: number, rightId: number) => {
      const leftItem = pairs[leftId];
      const rightItem = pairs[rightId];
      const isMatch =
        leftId === rightId ||
        (!!leftItem && !!rightItem && (leftItem.match === rightItem.match || leftItem.term === rightItem.term));

      if (isMatch) {
        playUi('right');
        const nextMatched = [...matchedPairs, { left: leftId, right: rightId }];
        setMatchedPairs(nextMatched);
        setSelectedLeft(null);
        setSelectedRight(null);
        setWrongPair(null);
        setJustMatched({ left: leftId, right: rightId });
        if (pairPopTimerRef.current !== null) window.clearTimeout(pairPopTimerRef.current);
        pairPopTimerRef.current = window.setTimeout(() => {
          pairPopTimerRef.current = null;
          setJustMatched(null);
        }, 460);

        if (nextMatched.length >= pairs.length) {
          setOk(true);
          setFeedback(
            pairMistakes === 0
              ? 'Alle Paare fehlerfrei zugeordnet!'
              : 'Stark – alle Paare richtig zugeordnet!',
          );
          host.progress(i, { tries: prog.tries + 1 + pairMistakes, solved: true });
        }
      } else {
        playUi('wrong');
        setPairMistakes((m) => m + 1);
        if (leftItem) {
          collectVocab(leftItem.term, leftItem.match, { sourceTag: 'Wort-Paare' });
        }
        setWrongPair({ left: leftId, right: rightId });
        setSelectedLeft(null);
        setSelectedRight(null);
        if (pairWrongTimerRef.current !== null) window.clearTimeout(pairWrongTimerRef.current);
        pairWrongTimerRef.current = window.setTimeout(() => {
          pairWrongTimerRef.current = null;
          setWrongPair(null);
        }, 520);
      }
    };

    const handleLeftClick = (chip: Chip) => {
      if (ok === true || matchedLeftSet.has(chip.id)) return;
      if (wordAudio) speakWordDebounced(chip.word);
      if (selectedLeft === chip.id) {
        setSelectedLeft(null);
        return;
      }
      if (selectedRight !== null) {
        evaluatePair(chip.id, selectedRight);
      } else {
        setSelectedLeft(chip.id);
      }
    };

    const handleRightClick = (chip: Chip) => {
      if (ok === true || matchedRightSet.has(chip.id)) return;
      if (selectedRight === chip.id) {
        setSelectedRight(null);
        return;
      }
      if (selectedLeft !== null) {
        evaluatePair(selectedLeft, chip.id);
      } else {
        setSelectedRight(chip.id);
      }
    };

    return (
      <div className="practice-task lang-task">
        {!ctx.hasExternalNext && (
          <div className="lang-head-row">
            <span className="lang-pill">{LANG_LABELS[task.lang]} · Wort-Paare</span>
            {task.grammarNote && <span className="lang-grammar-pill">{task.grammarNote}</span>}
          </div>
        )}
        <CardContent text={task.prompt} className="practice-problem" />

        <div className="lang-pairs-head">
          <span className="lang-pairs-progress">
            {matchedPairs.length} / {pairs.length} Paare gefunden
          </span>
          <button
            type="button"
            className={`btn ${wordAudio ? 'outline' : 'ghost'} sm`}
            onClick={toggleWordAudio}
            aria-pressed={wordAudio}
            title="Wörter beim Antippen automatisch vorlesen"
          >
            {wordAudio ? <IconSpeaker size={13} /> : <IconSpeakerOff size={13} />}
            <span>{wordAudio ? 'Wörter vorlesen: An' : 'Wörter vorlesen: Aus'}</span>
          </button>
          {vocabAutoToggle}
        </div>

        <div className="lang-pairs-grid">
          <div className="lang-pairs-col" role="group" aria-label={LANG_LABELS[task.lang]}>
            <span className="lang-pairs-col-label">{LANG_LABELS[task.lang]}</span>
            {leftPairChips.map((chip) => {
              const isMatched = matchedLeftSet.has(chip.id);
              const isSelected = selectedLeft === chip.id;
              const isWrong = wrongPair?.left === chip.id;
              const isPop = justMatched?.left === chip.id;
              return (
                <div
                  key={chip.id}
                  className={`lang-pair-tile${isMatched ? ' is-matched' : ''}${isSelected ? ' is-selected' : ''}${isWrong ? ' is-wrong' : ''}${isPop ? ' is-pop' : ''}`}
                >
                  <button
                    type="button"
                    className="lang-pair-btn"
                    disabled={isMatched || ok === true}
                    aria-pressed={isSelected}
                    onClick={() => handleLeftClick(chip)}
                  >
                    {chip.word}
                  </button>
                  <button
                    type="button"
                    className="lang-pair-spk"
                    aria-label={`${chip.word} anhören`}
                    title="Anhören"
                    onClick={() => speak(chip.word, undefined, { lang: task.lang })}
                  >
                    <IconSpeaker size={14} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lang-pairs-col" role="group" aria-label="Deutsch">
            <span className="lang-pairs-col-label">Deutsch</span>
            {rightPairChips.map((chip) => {
              const isMatched = matchedRightSet.has(chip.id);
              const isSelected = selectedRight === chip.id;
              const isWrong = wrongPair?.right === chip.id;
              const isPop = justMatched?.right === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  className={`lang-chip lang-pair-chip${isMatched ? ' is-matched' : ''}${isSelected ? ' is-selected' : ''}${isWrong ? ' is-wrong' : ''}${isPop ? ' is-pop' : ''}`}
                  disabled={isMatched || ok === true}
                  aria-pressed={isSelected}
                  onClick={() => handleRightClick(chip)}
                >
                  {chip.word}
                </button>
              );
            })}
          </div>
        </div>

        <LangVoiceHint lang={task.lang} />
        <Verdict ok={ok} ctx={ctx} text={feedback} explain={ok === true ? task.explain : undefined} />
        <Hints hints={task.hints} used={prog.hints} onMore={() => host.progress(i, { hints: prog.hints + 1 })} />
        <TaskFooter
          noNext
          ctx={ctx}
          solution={
            <div className="answer">
              {pairs.map((p, idx) => (
                <p key={idx}>
                  <b>{p.term}</b> = {p.match}
                </p>
              ))}
            </div>
          }
          card={() => cardText}
        />
      </div>
    );
  }

  // ---------- 0B. HEAR CHOICE (Hör-Auswahl — „Was hörst du?“) ----------
  if (task.mode === 'hearChoice') {
    const options = task.options ?? [];
    const correctIdx = task.correct ?? 0;

    const pickHearOption = (idx: number, opt: string) => {
      if (ok === true || wrongOpt.includes(opt)) return;
      setPickedOpt(opt);
      if (idx === correctIdx) {
        playUi('right');
        setOk(true);
        setFeedback(
          task.translation
            ? `„${targetSentence}“ = „${task.translation}“`
            : `Gehört: „${targetSentence}“`,
        );
        host.progress(i, { tries: prog.tries + 1, solved: true });
      } else {
        setWrongOpt((w) => (w.includes(opt) ? w : [...w, opt]));
        setShakeOpt(opt);
        if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => {
          shakeTimerRef.current = null;
          setShakeOpt(null);
        }, 480);
        setOk(false);
        setFeedback('Das war es noch nicht — hör mit 0,7× Langsam nochmal rein und probier es erneut!');
        const hearTr = task.translation || options[correctIdx] || '';
        if (targetSentence && hearTr) {
          collectVocab(targetSentence, hearTr, { sourceTag: 'Hör-Auswahl' });
        }
        host.progress(i, { tries: prog.tries + 1, last: opt });
      }
    };

    if (options.length && ok !== true) {
      shortcutPickRef.current = (idx: number) => {
        const opt = options[idx];
        if (!opt || wrongOpt.includes(opt)) return;
        pickHearOption(idx, opt);
      };
    }

    return (
      <div className="practice-task lang-task">
        {!ctx.hasExternalNext && (
          <div className="lang-head-row">
            <span className="lang-pill">{LANG_LABELS[task.lang]} · Hör-Auswahl</span>
            {task.grammarNote && <span className="lang-grammar-pill">{task.grammarNote}</span>}
          </div>
        )}
        <CardContent text={task.prompt} className="practice-problem" />

        <div className="lang-hear-card">
          <AudioRow
            hero
            text={targetSentence}
            lang={task.lang}
            label="Satz anhören"
            showVoiceHint
            autoPlayKey={!prog.solved ? `${ctx.set.id}:${i}` : undefined}
          />
          <div className="lang-mode-row">{vocabAutoToggle}</div>
        </div>

        <div className="choice-grid lang-hear-choices">
          {options.map((opt, idx) => {
            const isRight = ok === true && idx === correctIdx;
            const isWrong = wrongOpt.includes(opt);
            const isShaking = shakeOpt === opt;
            return (
              <button
                key={`${idx}-${opt}`}
                type="button"
                className={`choice-card${isRight ? ' right' : isWrong ? ' wrong' : pickedOpt === opt ? ' picked' : ''}${isShaking ? ' is-shaking' : ''}`}
                disabled={ok === true || isWrong}
                onClick={() => pickHearOption(idx, opt)}
              >
                <span className="choice-key">{idx + 1}</span>
                <span className="grow">{opt}</span>
                {isRight && <IconCheck size={16} className="choice-state-ico" />}
                {isWrong && <IconClose size={16} className="choice-state-ico" />}
              </button>
            );
          })}
        </div>

        {ok === true && targetSentence && (
          <div className="lang-hear-reveal">
            <div className="lang-hear-reveal-sentence">
              <GlossaryText
                text={targetSentence}
                lang={task.lang}
                glossary={task.glossary}
                tapAllWords
                onSaveVocab={saveGlossaryVocab}
                savedVocabKeys={savedVocabKeys}
              />
            </div>
            {task.translation && <div className="lang-hear-reveal-tr">„{task.translation}“</div>}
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
              {options[correctIdx] && <p className="muted small">Richtige Auswahl: {options[correctIdx]}</p>}
              {task.translation && task.translation !== options[correctIdx] && (
                <p className="muted small">„{task.translation}“</p>
              )}
            </div>
          }
          card={() => cardText}
        />
      </div>
    );
  }

  // ---------- 1. SENTENCE & LISTEN (Word-Bank or Text with 1-click toggle) ----------
  if (hasWordBank || task.mode === 'listen') {
    const useWordBank = hasWordBank && !preferTyping;
    const assembled = pickedIds
      .map((id) => bankChips.find((c) => c.id === id)?.word ?? '')
      .filter(Boolean)
      .join(' ');
    const accepted = [
      ...(task.accept ?? []),
      ...(targetSentence ? [targetSentence] : []),
    ].filter(Boolean);

    const checkSentenceOrListen = () => {
      const attempt = useWordBank ? assembled : typed;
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
        speak(targetSentence || res.expected, undefined, { lang: task.lang });
        host.progress(i, { tries: prog.tries + 1, solved: true });
      } else {
        setOk(false);
        setFeedback(
          useWordBank
            ? 'Die Wortfolge passt noch nicht ganz — hör nochmal genau hin.'
            : 'Das stimmt noch nicht ganz — hör mit 0,7× rein und prüfe die Endungen.',
        );
        const sentTerm = targetSentence || accepted[0] || '';
        if (sentTerm && task.translation) {
          collectVocab(sentTerm, task.translation, { sourceTag: task.mode === 'listen' ? 'Hören' : 'Satzbau' });
        }
        host.progress(i, { tries: prog.tries + 1, last: attempt });
      }
    };

    const pickChip = (chip: Chip) => {
      if (ok === true || pickedIds.includes(chip.id)) return;
      setPickedIds((cur) => [...cur, chip.id]);
      setOk(null);
      setFeedback('');
      if (wordAudio) speakWordDebounced(chip.word);
    };

    const unpickChip = (id: number) => {
      if (ok === true) return;
      setPickedIds((cur) => cur.filter((x) => x !== id));
      setOk(null);
      setFeedback('');
    };

    const toggleInputMode = () => {
      if (useWordBank) {
        if (!typed.trim() && assembled.trim()) setTyped(assembled);
        setPreferTyping(true);
      } else {
        setPreferTyping(false);
      }
      setOk(null);
      setFeedback('');
    };

    return (
      <div className="practice-task lang-task">
        {!ctx.hasExternalNext && (
          <div className="lang-head-row">
            <span className="lang-pill">{LANG_LABELS[task.lang]}</span>
            {task.grammarNote && <span className="lang-grammar-pill">{task.grammarNote}</span>}
          </div>
        )}
        <CardContent text={task.prompt} className="practice-problem" />

        {task.mode === 'listen' ? (
          <div className="lang-listen-hero">
            <AudioRow
              hero
              text={targetSentence}
              lang={task.lang}
              label="Satz anhören"
              showVoiceHint
              wordAudio={useWordBank ? wordAudio : undefined}
              onToggleWordAudio={useWordBank ? toggleWordAudio : undefined}
              autoPlayKey={!prog.solved ? `${ctx.set.id}:${i}` : undefined}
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
              wordAudio={useWordBank ? wordAudio : undefined}
              onToggleWordAudio={useWordBank ? toggleWordAudio : undefined}
            />
          </div>
        )}

        {hasWordBank && ok !== true && (
          <div className="lang-mode-row">
            <button type="button" className="lang-mode-toggle" onClick={toggleInputMode}>
              <IconEdit size={13} />
              <span>{useWordBank ? 'Selber tippen' : 'Wortbausteine'}</span>
            </button>
            {vocabAutoToggle}
          </div>
        )}

        {useWordBank ? (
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
                      className="lang-chip lang-word-chip is-picked"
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
                    className={`lang-chip lang-word-chip${used ? ' is-used' : ''}`}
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
                placeholder={
                  task.mode === 'listen'
                    ? `Gehörten Satz auf ${LANG_LABELS[task.lang]} eingeben …`
                    : `Satz auf ${LANG_LABELS[task.lang]} eintippen …`
                }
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
            disabled={useWordBank ? pickedIds.length === 0 : !typed.trim()}
            onCheck={checkSentenceOrListen}
          />
        )}

        {ok === true && targetSentence && (
          <div className="lang-reveal-line">
            <b>{task.mode === 'listen' ? 'Gehört:' : 'Satz:'}</b>{' '}
            <GlossaryText
              text={targetSentence}
              lang={task.lang}
              glossary={task.glossary}
              tapAllWords
              onSaveVocab={saveGlossaryVocab}
              savedVocabKeys={savedVocabKeys}
            />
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

  // ---------- 2. SPEAK (Aussprache-Coach + interaktive Wort-Ampel + 1-Klick-Überspringen) ----------
  if (task.mode === 'speak') {
    const skipSpeak = () => {
      if (voice.listening) voice.stop();
      stopSpeaking();
      setOk(true);
      setFeedback('Aussprache-Aufgabe übersprungen.');
      host.progress(i, { tries: prog.tries === 0 ? 0 : prog.tries, solved: true });
      ctx.onNext?.();
    };

    const retrySpeak = () => {
      stopSpeaking();
      setSpeakTranscript('');
      setSpeakMatch(null);
      if (!prog.solved) {
        setOk(null);
        setFeedback('');
      }
      voice.start();
    };

    const canPolish = Boolean(speakMatch && (!speakMatch.ok || speakMatch.accuracyPct < 100));
    const hasMissedOrNear = Boolean(speakMatch?.words.some((w) => !w.hit || w.near));
    const accuracyTier =
      !speakMatch ? '' : speakMatch.accuracyPct >= 85 ? 'is-great' : speakMatch.accuracyPct >= 60 ? 'is-mid' : 'is-low';

    return (
      <div className="practice-task lang-task">
        {!ctx.hasExternalNext && (
          <div className="lang-head-row">
            <span className="lang-pill">{LANG_LABELS[task.lang]} · Aussprache-Coach</span>
          </div>
        )}
        <CardContent text={task.prompt} className="practice-problem" />

        <div className="lang-speak-card lang-speak-coach">
          <div className="lang-speak-sentence">
            <GlossaryText
              text={targetSentence}
              lang={task.lang}
              glossary={task.glossary}
              tapAllWords
              onSaveVocab={saveGlossaryVocab}
              savedVocabKeys={savedVocabKeys}
            />
          </div>
          <small className="lang-speak-tap-hint">
            Tippe auf jedes einzelne Wort zum Vorhören{task.glossary && Object.keys(task.glossary).length ? ' (unterstrichene Wörter zeigen auch die Bedeutung)' : ''}.
          </small>
          {task.translation && <p className="muted small">„{task.translation}“</p>}
          <AudioRow text={targetSentence} lang={task.lang} label="Vorbild anhören" showVoiceHint />
          <div className="lang-mode-row">{vocabAutoToggle}</div>
        </div>

        {voice.supported ? (
          <div className="lang-mic-zone">
            <div className="lang-speak-actions">
              <button
                type="button"
                className={`btn ${voice.listening ? 'danger is-listening' : 'primary'} lang-mic-btn`}
                disabled={ok === true && !canPolish}
                onClick={() => voice.toggle()}
              >
                <IconMic size={17} />
                <span>{voice.listening ? 'Aufnahme stoppen …' : 'Mikrofon & nachsprechen'}</span>
              </button>
              {canPolish && !voice.listening && (
                <button type="button" className="btn outline sm" onClick={retrySpeak}>
                  <IconRefresh size={14} /> Nochmal sprechen
                </button>
              )}
              {ok !== true && (
                <button type="button" className="btn ghost sm" onClick={skipSpeak}>
                  Kann gerade nicht sprechen · überspringen
                </button>
              )}
            </div>

            {(voice.interim || speakTranscript) && (
              <div className="lang-speak-interim" role="status">
                {voice.listening ? `Höre zu: ${voice.interim}` : `Erkannt: „${speakTranscript}“`}
              </div>
            )}
            {voice.error && <small className="err-msg">{voice.error}</small>}

            {speakMatch && (
              <div className="lang-speak-result">
                <div className="lang-speak-result-head">
                  <span className={`lang-speak-accuracy ${accuracyTier}`}>
                    {speakMatch.accuracyPct} % getroffen
                  </span>
                  {hasMissedOrNear && (
                    <small className="muted">Tippe auf orange/rote Wörter für 0,7× Aussprache</small>
                  )}
                </div>
                <div className="lang-speak-words" aria-label="Wort-Abgleich">
                  {speakMatch.words.map((w, idx) => {
                    const tone = w.hit && !w.near ? 'hit' : w.near ? 'near' : 'miss';
                    const playRate = tone === 'hit' ? 0.95 : 0.72;
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`lang-speak-tok ${tone}`}
                        onClick={() =>
                          speak(cleanWordForSpeech(w.word), undefined, { lang: task.lang, rate: playRate })
                        }
                        title={
                          tone === 'hit'
                            ? 'Gut getroffen · Tippen zum Anhören'
                            : 'Tippen: Wort langsam (0,7×) anhören'
                        }
                      >
                        <span>{w.word}</span>
                        {tone !== 'hit' && <IconSpeaker size={12} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          ok !== true && (
            <div className="lang-mic-zone">
              <small className="muted">Kein Mikrofon im Browser verfügbar.</small>
              <button type="button" className="btn outline sm" onClick={skipSpeak}>
                Kann gerade nicht sprechen · überspringen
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
        speak(parts.length > 1 ? parts.join(res.expected) : targetSentence || fullPreview, undefined, {
          lang: task.lang,
        });
        host.progress(i, { tries: prog.tries + 1, solved: true });
      } else {
        if (task.options?.length && !wrongOpt.includes(val)) setWrongOpt((w) => [...w, val]);
        setOk(false);
        setFeedback(task.grammarNote ? `Tipp zur Form: ${task.grammarNote}` : 'Prüfe Person, Geschlecht oder Zeitform.');
        const conjTerm = parts.length > 1 ? parts.join(accepted[0] || '') : accepted[0] || targetSentence;
        const conjTr = task.translation || task.grammarNote || '';
        if (conjTerm && conjTr) {
          collectVocab(conjTerm, conjTr, { sourceTag: 'Grammatik' });
        }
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
            <span className="lang-pill">{LANG_LABELS[task.lang]} · Grammatik im Satz</span>
            {task.grammarNote && <span className="lang-grammar-pill">{task.grammarNote}</span>}
          </div>
        )}
        <CardContent text={task.prompt} className="practice-problem" />

        <div className="lang-cloze-card">
          <p className="lang-cloze-sentence">
            {parts.length > 1 ? (
              <>
                <GlossaryText
                  text={parts[0]}
                  lang={task.lang}
                  glossary={task.glossary}
                  tapAllWords
                  onSaveVocab={saveGlossaryVocab}
                  savedVocabKeys={savedVocabKeys}
                />
                <span className={`lang-cloze-slot${ok === true ? ' is-ok' : ok === false ? ' is-bad' : ''}`}>
                  {ok === true ? accepted[0] : filledValue}
                </span>
                <GlossaryText
                  text={parts.slice(1).join('___')}
                  lang={task.lang}
                  glossary={task.glossary}
                  tapAllWords
                  onSaveVocab={saveGlossaryVocab}
                  savedVocabKeys={savedVocabKeys}
                />
              </>
            ) : (
              <GlossaryText
                text={clozeText}
                lang={task.lang}
                glossary={task.glossary}
                tapAllWords
                onSaveVocab={saveGlossaryVocab}
                savedVocabKeys={savedVocabKeys}
              />
            )}
          </p>
          {task.translation && <small className="muted">„{task.translation}“</small>}
          {ok === true && <AudioRow text={fullPreview} lang={task.lang} compact label="Ganzen Satz anhören" />}
          <div className="lang-mode-row">{vocabAutoToggle}</div>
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

  // ---------- 4. DIALOG (Geführter Mini-Dialog mit Auto-Audio & Mikrofon) ----------
  const curTurn = turns[Math.min(turnIdx, Math.max(0, turns.length - 1))];
  const advanceTurnOrFinish = (replyText: string, spokenFinal?: string) => {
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
      setDialogFreeMode(false);
      // Partner line auto-speaks via turnIdx effect cleanly without overlap
    } else {
      setDialogLog(baseLog);
      setDialogTurnOk(true);
      setOk(true);
      setFeedback('Dialog erfolgreich gemeistert!');
      if (spokenFinal) speak(spokenFinal, undefined, { lang: task.lang });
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
      advanceTurnOrFinish(optText, optText);
    } else {
      if (!wrongOpt.includes(optText)) setWrongOpt((w) => [...w, optText]);
      setDialogTurnOk(false);
      setDialogNote(curTurn.replyHint ? `Tipp: ${curTurn.replyHint}` : 'Das passt in der Situation nicht ganz.');
      host.progress(i, { tries: prog.tries + 1, last: optText });
    }
  };

  if (curTurn?.options?.length && !dialogFreeMode && ok !== true) {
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
      advanceTurnOrFinish(typed, typed);
      return;
    }
    const res = checkAgainstAccepted(typed, expectedList);
    if (res.ok) {
      setDialogTurnOk(true);
      setDialogNote('');
      advanceTurnOrFinish(typed, res.expected);
    } else {
      setDialogTurnOk(false);
      setDialogNote(curTurn.replyHint ? `Tipp: ${curTurn.replyHint}` : `Erwartet z. B.: „${expectedList[0]}“`);
      host.progress(i, { tries: prog.tries + 1, last: typed });
    }
  };

  const showDialogOptions = Boolean(curTurn?.options?.length) && !dialogFreeMode;

  return (
    <div className="practice-task lang-task">
      <div className="lang-head-row">
        {!ctx.hasExternalNext && <span className="lang-pill">{LANG_LABELS[task.lang]} · Mini-Dialog</span>}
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
              <GlossaryText
                text={msg.text}
                lang={task.lang}
                glossary={task.glossary}
                tapAllWords
                onSaveVocab={saveGlossaryVocab}
                savedVocabKeys={savedVocabKeys}
              />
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

          {showDialogOptions ? (
            <>
              <div className="choice-grid">
                {curTurn.options!.map((opt, idx) => {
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
              <button
                type="button"
                className="btn ghost sm lang-dialog-alt-toggle"
                onClick={() => setDialogFreeMode(true)}
              >
                <IconMic size={13} /> Oder selber sprechen / tippen
              </button>
            </>
          ) : (
            <div className="lang-type-wrap">
              <div className="input-row">
                <input
                  ref={inputRef}
                  className="input grow"
                  value={typed}
                  placeholder={`Antwort auf ${LANG_LABELS[task.lang]} …`}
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
                    className={`btn ${voice.listening ? 'danger is-listening' : 'outline'} sm lang-dialog-mic`}
                    onClick={() => voice.toggle()}
                    title={voice.listening ? 'Aufnahme stoppen' : 'Antwort einsprechen'}
                    aria-label={voice.listening ? 'Aufnahme stoppen' : 'Antwort einsprechen'}
                  >
                    <IconMic size={15} />
                  </button>
                )}
                <CheckButton ctx={ctx} right={false} disabled={!typed.trim()} onCheck={handleDialogType} />
              </div>
              {voice.listening && voice.interim && (
                <small className="lang-dialog-interim">Höre zu: {voice.interim}</small>
              )}
              {voice.error && <small className="err-msg">{voice.error}</small>}
              <AccentBar lang={task.lang} onInsert={(c) => insertAtCursor(inputRef.current, typed, c, setTyped)} />
              {Boolean(curTurn.options?.length) && (
                <button
                  type="button"
                  className="btn ghost sm lang-dialog-alt-toggle"
                  onClick={() => setDialogFreeMode(false)}
                >
                  Antwort-Optionen anzeigen
                </button>
              )}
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
