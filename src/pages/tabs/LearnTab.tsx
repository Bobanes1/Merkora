import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playUi } from '../../lib/uiSound';
import { emitBurst, type BurstOrigin } from '../../lib/sparks';
import { IconBulb, IconCheck, IconClose, IconDoc, IconEdit, IconHelp, IconMic, IconMore, IconNote, IconPause, IconPlay, IconPlus, IconSparkle, IconSpeaker, IconSpeakerOff, IconStop, IconTrash } from '../../components/Icons';
import { buildOfflineChoices, computeCardSessionStats } from '../../lib/cardQuiz';
import { CardContent, lookOf } from '../../components/CardContent';
import { DrawPad } from '../../components/DrawPad';
import { Confetti, Mascot, type Mood } from '../../components/Mascot';
import { Markdown } from '../../components/Markdown';
import { Modal } from '../../components/Modal';
import { PdfSourceDrawer } from '../../components/PdfStudio';
import { Plant } from '../../components/Plant';
import { FocusButton } from '../../components/Pomodoro';
import { PortalMenu } from '../../components/PortalMenu';
import { StoryExplainView } from '../../components/StoryExplainView';
import { useLiveSpeechHighlight } from '../../components/useLiveSpeechHighlight';
import { VoiceStudyMode } from '../../components/VoiceStudyMode';
import { WeaknessRecap } from '../../components/WeaknessRecap';
import { noteStudyActivity, recordAnswerStudyTime, useTrackStudyTime } from '../../lib/studyTime';
import { compareCards, explainCard, gradeAnswer, hasKey, quickAnalogy, transferQuestionsBatch } from '../../lib/ai';
import { AQUA_ITEMS, aquaStats } from '../../lib/aquarium';
import { cardFrontText, htmlToText } from '../../lib/content';
import { pdfFiles } from '../../lib/deckFiles';
import { estimateStudyMinutes, formatEstMinutes, hasCloze, renderClozeAnswer, renderClozeQuestion, typedAnswerDiff } from '../../lib/deckTools';
import { cleanCardText, findConfusableCards, resolveCardPage } from '../../lib/interference';
import { useT } from '../../lib/i18n';
import { plantStage, PLANT_NAMES } from '../../lib/look';
import { xpToday } from '../../lib/path';
import { RATINGS, formatDelay, schedule, type Rating, type Srs } from '../../lib/srs';
import { masteryPercent } from '../../lib/stats';
import {
  addCards,
  addXp,
  boostNewCards,
  buryCardToday,
  burySiblingsToday,
  dueCards,
  logReview,
  newCardsLeft,
  reviewCard,
  setCardTransferQuestions,
  setSettings,
  toggleMark,
  toggleSuspendCard,
  undoReview,
  updateDeck,
  useStore,
  type Card,
  type Data,
  type Deck,
} from '../../lib/store';
import { allTags, hasTag } from '../../lib/tags';
import { notify, undoable } from '../../lib/undo';
import { capForExam, countdownText, nextExamAt, nextExamForDeck } from '../../lib/exams';
import { pipGreeting, pipReaction, pipSummary } from '../../lib/pipLines';
import { MarkButton } from '../../components/MarkButton';
import { dayKey } from '../../lib/util';
import { becomesLeech, isLeech } from '../../lib/cardLinks';
import { ASK_SIDES, asksBack, sidesFor, type AskSide } from '../../lib/askSide';
import { graphicQuiz, withDiagramView } from '../../lib/diagram';
import { ImproveCardDialog } from '../../components/ImproveCardDialog';
import { SpeakButton } from '../../components/SpeakButton';
import { usePhone } from '../../lib/phone';
import { useSwipe } from '../../components/useSwipe';
import { htmlSpeech } from '../../lib/speechText';
import { speak, stopSpeaking, useCanSpeak } from '../../lib/speech';
import type { SpeechLang } from '../../lib/speechLang';
import { CardEditor } from './CardsTab';
import { ActionCardEmbed } from '../../components/ActionCardEmbed';
import {
  canRecordVoiceCapsule,
  capsuleUnlockReason,
  deleteVoiceCapsule,
  getVoiceCapsule,
  getVoiceCapsuleBlob,
  pickCapsuleMimeType,
  saveVoiceCapsule,
  shouldUnlockCapsule,
  subscribeVoiceCapsules,
  VOICE_CAPSULE_MAX_SEC,
  type VoiceCapsuleMeta,
} from '../../lib/voiceCapsules';

const VALID_SPEECH_LANGS = new Set<string>(['de', 'en', 'fr', 'es', 'it']);
const SPEECH_RATES = [0.8, 1, 1.25] as const;

export type AnswerMode = 'auto' | 'flip' | 'mc' | 'type';

export type AdaptiveTier = 'new' | 'consolidate' | 'mature';
export type AdaptiveResolution = {
  tier: AdaptiveTier;
  mode: 'mc' | 'type' | 'flip';
  useTransfer: boolean;
  reverseSide: boolean;
  isCloze: boolean;
  badge: string;
  reason: string;
};

/**
 * Pure helper for Automatische Schwierigkeits-Stufen in Learn Mode:
 * - New / low stability (< 2d): friendly Multiple-Choice (`mc`)
 * - Consolidating (2 <= s < 7): Tippen / Lückentext (`type` or cloze)
 * - Mature (s >= 7): Transfer-Frage (if `transferQ` exists) or umgedreht / Freitext-Abruf
 */
export function adaptiveAnswerMode(
  card: Pick<Card, 'front' | 'back' | 'srs' | 'transferQ'>,
  opts: { canMc?: boolean } = {},
): AdaptiveResolution {
  const canMc = opts.canMc !== false;
  const stability = card.srs.mem?.s ?? (card.srs.interval > 0 ? card.srs.interval : 0);
  const cardHasCloze = hasCloze(card.front) || hasCloze(card.back);

  if (stability < 2) {
    if (canMc && !cardHasCloze) {
      return {
        tier: 'new',
        mode: 'mc',
        useTransfer: false,
        reverseSide: false,
        isCloze: false,
        badge: 'Auto · Neu → Auswahl',
        reason: 'Neue oder frische Karte (Stabilität < 2 T.): freundlicher Einstieg per Multiple Choice',
      };
    }
    return {
      tier: 'new',
      mode: 'flip',
      useTransfer: false,
      reverseSide: false,
      isCloze: cardHasCloze,
      badge: cardHasCloze ? 'Auto · Neu → Lückentext' : 'Auto · Neu → Aufdecken',
      reason: cardHasCloze
        ? 'Neue Lückentext-Karte: sanftes Aufdecken zum Einstieg'
        : 'Neue Karte: Aufdecken (Multiple Choice ab 4 Karten im Deck)',
    };
  }

  if (stability < 7) {
    return {
      tier: 'consolidate',
      mode: 'type',
      useTransfer: false,
      reverseSide: false,
      isCloze: cardHasCloze,
      badge: cardHasCloze ? 'Auto · Festigen → Lückentext' : 'Auto · Festigen → Tippen',
      reason: cardHasCloze
        ? 'Gefestigte Karte (Stabilität 2–7 T.): aktiver Abruf im Lückentext'
        : 'Gefestigte Karte (Stabilität 2–7 T.): aktiver Abruf per Tippen',
    };
  }

  if (card.transferQ) {
    return {
      tier: 'mature',
      mode: 'flip',
      useTransfer: true,
      reverseSide: false,
      isCloze: cardHasCloze,
      badge: 'Auto · Reif → Transfer',
      reason: 'Reife Karte (Stabilität ≥ 7 T.): Transfer-Frage für echtes Verständnis',
    };
  }

  if (!cardHasCloze && card.back.trim().length > 0) {
    return {
      tier: 'mature',
      mode: 'flip',
      useTransfer: false,
      reverseSide: true,
      isCloze: false,
      badge: 'Auto · Reif → Umgedreht',
      reason: 'Reife Karte (Stabilität ≥ 7 T.): umgekehrte Abfragerichtung (Antwort → Frage)',
    };
  }

  return {
    tier: 'mature',
    mode: 'type',
    useTransfer: false,
    reverseSide: false,
    isCloze: cardHasCloze,
    badge: 'Auto · Reif → Freitext',
    reason: 'Reife Karte (Stabilität ≥ 7 T.): freier Abruf ohne Hilfe',
  };
}

const ANSWER_MODE_KEY = 'merkora.answerMode.v1';
const PAUSED_LEARN_KEY = 'merkora.pausedLearn.v1';
const PAUSED_TTL_MS = 12 * 60 * 60 * 1000;

type StoredAnswerModes = {
  global?: AnswerMode;
  byDeck?: Record<string, AnswerMode>;
};

const isAnswerMode = (v: unknown): v is AnswerMode => v === 'auto' || v === 'flip' || v === 'mc' || v === 'type';

/** Loads the preferred answer mode (per deck with global fallback) from localStorage. */
export function loadPreferredAnswerMode(deckId?: string | null, canMc = true): AnswerMode {
  try {
    const raw = JSON.parse(localStorage.getItem(ANSWER_MODE_KEY) || 'null') as StoredAnswerModes | null;
    const picked = (deckId && raw?.byDeck?.[deckId]) || raw?.global;
    if (!isAnswerMode(picked)) return 'flip';
    if (picked === 'mc' && !canMc) return 'flip';
    return picked;
  } catch {
    return 'flip';
  }
}

/** Saves the preferred answer mode globally and (when provided) per deck in localStorage. */
export function savePreferredAnswerMode(mode: AnswerMode, deckId?: string | null): void {
  try {
    const prev = (JSON.parse(localStorage.getItem(ANSWER_MODE_KEY) || 'null') as StoredAnswerModes | null) ?? {};
    const nextByDeck: Record<string, AnswerMode> = { ...(prev.byDeck ?? {}) };
    if (deckId) {
      nextByDeck[deckId] = mode;
      const keys = Object.keys(nextByDeck);
      if (keys.length > 100) {
        for (const k of keys.slice(0, keys.length - 100)) delete nextByDeck[k];
      }
    }
    localStorage.setItem(ANSWER_MODE_KEY, JSON.stringify({ global: mode, byDeck: nextByDeck }));
  } catch {
    /* ignore storage errors (e.g. private browsing) */
  }
}

type PausedLearnRound = {
  deckId: string;
  title: string;
  mode: 'due' | 'all';
  queue: string[];
  index: number;
  missedIds: string[];
  savedAt: number;
};

function readPausedLearnMap(now = Date.now()): Record<string, PausedLearnRound> {
  try {
    const raw = JSON.parse(localStorage.getItem(PAUSED_LEARN_KEY) || 'null') as Record<string, PausedLearnRound> | null;
    if (!raw || typeof raw !== 'object') return {};
    const fresh: Record<string, PausedLearnRound> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (
        v &&
        typeof v === 'object' &&
        Array.isArray(v.queue) &&
        v.queue.length > 0 &&
        typeof v.savedAt === 'number' &&
        now - v.savedAt < PAUSED_TTL_MS
      ) {
        fresh[k] = v;
      }
    }
    return fresh;
  } catch {
    return {};
  }
}

function writePausedLearnMap(map: Record<string, PausedLearnRound>): void {
  try {
    const keys = Object.keys(map);
    if (!keys.length) localStorage.removeItem(PAUSED_LEARN_KEY);
    else localStorage.setItem(PAUSED_LEARN_KEY, JSON.stringify(map));
  } catch {
    /* ignore storage errors */
  }
}

function loadPausedLearn(deckId: string): PausedLearnRound | null {
  const map = readPausedLearnMap();
  return map[deckId] ?? null;
}

function savePausedLearn(entry: PausedLearnRound): void {
  const map = readPausedLearnMap();
  map[entry.deckId] = entry;
  writePausedLearnMap(map);
}

function clearPausedLearn(deckId: string): void {
  const map = readPausedLearnMap();
  if (!(deckId in map)) return;
  delete map[deckId];
  writePausedLearnMap(map);
}

function LearnRateChip() {
  const can = useCanSpeak();
  const rate = useStore((s) => s.data.settings.speechRate ?? 1);
  if (!can) return null;
  const cycle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const curIdx = SPEECH_RATES.findIndex((r) => Math.abs(r - rate) < 0.08);
    const next = SPEECH_RATES[(curIdx + 1) % SPEECH_RATES.length];
    setSettings({ speechRate: next });
  };
  return (
    <button
      type="button"
      className="fc-rate-btn"
      onClick={cycle}
      title="Vorlesetempo wechseln (0.8× / 1× / 1.25×)"
      aria-label={`Vorlesetempo ${rate}x, klicken zum Wechseln`}
    >
      {rate === 1 ? '1×' : `${rate}×`}
    </button>
  );
}

function nextAquaHint(data: Data): string {
  const have = data.game.aquarium ?? {};
  const stats = aquaStats(data);
  const next = AQUA_ITEMS.find((item) => !have[item.id] && item.stat === 'cards') ?? AQUA_ITEMS.find((item) => !have[item.id]);
  if (!next) return 'Alle Aquarium-Bewohner entdeckt';
  const rem = Math.max(1, next.need - stats[next.stat]);
  const unit: Record<keyof typeof stats, string> = {
    cards: rem === 1 ? 'Karte' : 'Karten',
    streak: rem === 1 ? 'Serientag' : 'Serientage',
    minutes: 'Min.',
    decksMastered: rem === 1 ? 'Deck' : 'Decks',
    pathStars: rem === 1 ? 'Stern' : 'Sterne',
    skillLessons: rem === 1 ? 'Skill-Lektion' : 'Skill-Lektionen',
    mockPassed: 'Probeprüfung',
    todosDone: 'To-dos',
    xp: 'XP',
    skillsCompleted: 'Skill',
  };
  return `Noch ${rem} ${unit[next.stat]} bis ${next.name}`;
}

/** Explanations already asked for in this session. */
const explainMemo = new Map<string, string>();

/** A stable number per card id (picks which label of a graphic is covered). */
const seedOf = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

type Grade = { score: number; verdict: string; feedback: string };

function offlineGradeFromDiff(expected: string, actual: string): Grade {
  const diff = typedAnswerDiff(expected, actual);
  const pct = Math.round(diff.matchRatio * 100);
  if (diff.matchRatio >= 0.9 && diff.extra.length === 0) {
    return { score: 4, verdict: 'Passt genau', feedback: `Wortvergleich: ${pct} % Übereinstimmung.` };
  }
  if (diff.matchRatio >= 0.7) {
    return {
      score: 3,
      verdict: 'Größtenteils richtig',
      feedback: diff.missing.length ? `Wortvergleich (${pct} %): Fehlt u. a. ${diff.missing.slice(0, 4).join(', ')}` : `Wortvergleich: ${pct} % Treffer.`,
    };
  }
  if (diff.matchRatio >= 0.4) {
    return {
      score: 2,
      verdict: 'Teilweise richtig',
      feedback: `Wortvergleich (${pct} %): Vergleiche die markierten Begriffe mit der Musterlösung.`,
    };
  }
  return {
    score: 1,
    verdict: 'Noch nicht ganz',
    feedback: `Wortvergleich (${pct} %): Wichtige Schlüsselwörter fehlen – unten grün/rot hervorgehoben.`,
  };
}
type RoundFilter = 'due' | 'new' | 'leech' | 'marked' | 'cram' | 'all';

export default function LearnTab({
  deck,
  onDone,
  customRound,
  onClearCustom,
}: {
  deck: Deck;
  onDone: () => void;
  customRound?: { ids: string[]; label: string } | null;
  onClearCustom?: () => void;
}) {
  const data = useStore((s) => s.data);
  const newPerDay = data.settings.newPerDay;
  const calmMode = data.settings.experienceMode === 'calm';
  const pipName = data.game.pipName?.trim() || 'Pip';
  const canSpeak = useCanSpeak();
  const [startAfterBoost, setStartAfterBoost] = useState(false);
  const exams = data.exams;
  const decks = data.decks;
  const exam = nextExamForDeck({ exams, decks }, deck.id);
  /** Time until the next review for a rating – never after the exam of this deck. */
  const preview = (s: Srs, r: Rating) => {
    const now = Date.now();
    return formatDelay(capForExam(schedule(s, r, now), nextExamAt({ exams, decks }, deck.id, now), now).due - now);
  };
  const [mode, setMode] = useState<'due' | 'all' | null>(null);
  const [modeLabel, setModeLabel] = useState('');
  const [queue, setQueue] = useState<string[]>([]);
  const [pickFilter, setPickFilter] = useState<RoundFilter>('due');
  const [pickTag, setPickTag] = useState('');
  const [batchCap, setBatchCap] = useState<number>(0); // 0 = all
  const [showSettings, setShowSettings] = useState(false);
  const [zen, setZen] = useState(false);
  const [cardMoreOpen, setCardMoreOpen] = useState(false);
  const [cardKey, setCardKey] = useState(0);
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null);
  const [rateHit, setRateHit] = useState<Rating | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const pendingAdvanceRef = useRef<(() => void) | null>(null);
  const rateHitTimerRef = useRef<number | null>(null);
  const startPctRef = useRef<number>(masteryPercent(deck.cards));
  const phone = usePhone();
  // phone: swiping the turned card rates it (left = Nochmal, right = Gut)
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [editingCard, setEditingCard] = useState(false);
  const [showPad, setShowPad] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [done, setDone] = useState(0);
  const [typed, setTyped] = useState('');
  const [answerMode, setAnswerMode] = useState<AnswerMode>(() =>
    loadPreferredAnswerMode(deck.id, deck.cards.filter((c) => !c.suspended).length >= 4),
  );
  const changeAnswerMode = useCallback(
    (next: AnswerMode) => {
      setAnswerMode(next);
      savePreferredAnswerMode(next, deck.id);
    },
    [deck.id],
  );
  const [pausedRound, setPausedRound] = useState<PausedLearnRound | null>(() => loadPausedLearn(deck.id));
  const [crackedCapsule, setCrackedCapsule] = useState<{ deckId: string; cardId: string; front: string } | null>(null);
  const [mcPick, setMcPick] = useState<number | null>(null);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [explain, setExplain] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [lastRating, setLastRating] = useState<Rating | null>(null);
  const [xpFloat, setXpFloat] = useState<{ xp: number; rating: Rating; k: number } | null>(null);
  /** A card that has just become a problem card (forgotten again and again). */
  const [leech, setLeech] = useState<string | null>(null);
  const [improving, setImproving] = useState<string | null>(null);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [voiceMode, setVoiceMode] = useState<{ ids: string[]; mode: 'due' | 'all' } | null>(null);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [transferOn, setTransferOn] = useState(false);
  const [transferBusy, setTransferBusy] = useState(false);
  useTrackStudyTime(mode !== null && queue.length > 0 && !voiceMode);
  const [analogy, setAnalogy] = useState('');
  const { l } = useT();
  const [compareDone, setCompareDone] = useState(false);
  const [actionRec, setActionRec] = useState<Rating | null>(null);
  const [showConfusable, setShowConfusable] = useState(false);
  const [quickHintOpen, setQuickHintOpen] = useState(false);
  const [quickHintText, setQuickHintText] = useState('');
  const roundStartRef = useRef<number>(Date.now());
  const autoRead = useStore((s) => !!s.data.settings.speechAuto);

  useEffect(() => {
    if (zen) document.body.dataset.zen = '1';
    else delete document.body.dataset.zen;
    return () => {
      delete document.body.dataset.zen;
    };
  }, [zen]);

  useEffect(
    () => () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (rateHitTimerRef.current !== null) window.clearTimeout(rateHitTimerRef.current);
    },
    [],
  );

  const flushPendingAdvance = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    const fn = pendingAdvanceRef.current;
    if (fn) {
      pendingAdvanceRef.current = null;
      fn();
      return true;
    }
    return false;
  }, []);
  // Pip's reactions: streaks, cards that finally sit, half time, last cards …
  const [run, setRun] = useState({ streak: 0, bestStreak: 0, misses: 0, firstTry: 0, xpEarned: 0, seen: new Set<string>() });
  const [say, setSay] = useState<{ text?: string; big: boolean }>({ big: false });
  // "Rückgängig": everything needed to take the last rating back (one step)
  type Undo = {
    cardId: string;
    prevSrs: Card['srs'];
    at: number;
    xp: number;
    queue: string[];
    done: number;
    missedIds: string[];
    unburySiblings: { cardId: string; prevBuriedUntil: string | undefined }[];
    run: typeof run;
    say: typeof say;
    lastRating: Rating | null;
    leech: string | null;
  };
  const [undo, setUndo] = useState<Undo | null>(null);
  const reviews = useStore((s) => s.data.reviews);
  const deckReviews = useMemo(() => reviews.filter((r) => r.deckId === deck.id), [reviews, deck.id]);
  const mood: Mood = busy
    ? 'think'
    : grade
      ? grade.score >= 3 ? 'happy' : 'wave'
      : say.big
        ? 'cheer'
        : lastRating === null ? 'wave' : lastRating >= 3 ? 'happy' : lastRating === 1 ? 'wave' : 'idle';
  const moodSay = busy ? 'Ich denke nach …' : say.text;

  const activeCards = useMemo(() => deck.cards.filter((c) => !c.suspended), [deck.cards]);
  const tags = useMemo(() => allTags(activeCards), [activeCards]);

  // Reload deck-preferred answer mode & paused round when switching decks
  useEffect(() => {
    setAnswerMode(loadPreferredAnswerMode(deck.id, activeCards.length >= 4));
    setPausedRound(loadPausedLearn(deck.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck.id]);

  // Persist in-progress round after every step; auto-clear on completion
  useEffect(() => {
    if (mode === null) return;
    if (queue.length === 0) {
      clearPausedLearn(deck.id);
      setPausedRound(null);
      return;
    }
    if (done > 0 || missedIds.length > 0) {
      const entry: PausedLearnRound = {
        deckId: deck.id,
        title: modeLabel || (mode === 'due' ? 'Fällige Karten' : 'Freies Üben'),
        mode,
        queue,
        index: done,
        missedIds,
        savedAt: Date.now(),
      };
      savePausedLearn(entry);
      setPausedRound(entry);
    }
  }, [deck.id, mode, modeLabel, queue, done, missedIds]);

  const dueIds = useMemo(
    () =>
      dueCards(deck)
        .sort((a, b) => a.srs.due - b.srs.due)
        .map((c) => c.id),
    // only when the deck's card set (or today's new-card limit) changes, not after each review
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deck.id, deck.cards.length, deck.newBoost?.n, deck.newBoost?.day, deck.newPerDay, deck.maxReviewsPerDay, newPerDay],
  );

  // after "+10 neue Karten" the round starts as soon as the new cards are due
  useEffect(() => {
    if (!startAfterBoost) return;
    setStartAfterBoost(false);
    startIds(dueIds, 'due', 'Fällige Karten');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dueIds]);

  const fresh = activeCards.filter((c) => c.srs.last === undefined);
  const newDueIds = new Set(fresh.slice(0, newCardsLeft(deck)).map((c) => c.id));
  const newInDue = dueIds.filter((id) => newDueIds.has(id)).length;
  const waiting = fresh.length - newInDue;
  const leechList = useMemo(() => activeCards.filter(isLeech), [activeCards]);
  const markedList = useMemo(() => activeCards.filter((c) => c.marked), [activeCards]);

  // which side is asked (per deck); "mixed" draws anew for every round
  const side: AskSide = deck.askSide ?? 'front';
  const [roundSeed, setRoundSeed] = useState(() => Date.now());

  const reset = () => {
    setFlipped(false);
    setShowHint(false);
    setShowConfusable(false);
    setQuickHintOpen(false);
    setTyped('');
    setMcPick(null);
    setGrade(null);
    setExplain('');
    setAnalogy('');
    setCompareDone(false);
    setSourceOpen(false);
    setActionRec(null);
    setError('');
  };

  const startIds = (rawIds: string[], m: 'due' | 'all', label: string) => {
    const ids = batchCap > 0 ? rawIds.slice(0, batchCap) : rawIds;
    if (!ids.length) return;
    flushPendingAdvance();
    clearPausedLearn(deck.id);
    setPausedRound(null);
    startPctRef.current = masteryPercent(deck.cards);
    roundStartRef.current = Date.now();
    setRoundSeed(Date.now());
    setQueue(ids);
    setCardKey((k) => k + 1);
    setExitDir(null);
    setMode(m);
    setModeLabel(label);
    setDone(0);
    setMissedIds([]);
    setRun({ streak: 0, bestStreak: 0, misses: 0, firstTry: 0, xpEarned: 0, seen: new Set() });
    setLastRating(null);
    setUndo(null);
    setSay({ text: pipGreeting(new Date().getHours(), ids.length, pipName), big: false });
    reset();
  };

  const resumePausedRound = () => {
    if (!pausedRound) return;
    const validSet = new Set(activeCards.map((c) => c.id));
    const remaining = pausedRound.queue.filter((id) => validSet.has(id));
    if (!remaining.length) {
      clearPausedLearn(deck.id);
      setPausedRound(null);
      return;
    }
    flushPendingAdvance();
    startPctRef.current = masteryPercent(deck.cards);
    roundStartRef.current = Date.now();
    setRoundSeed(Date.now());
    setQueue(remaining);
    setCardKey((k) => k + 1);
    setExitDir(null);
    setMode(pausedRound.mode);
    setModeLabel(pausedRound.title);
    setDone(pausedRound.index);
    setMissedIds(pausedRound.missedIds.filter((id) => validSet.has(id)));
    setRun({ streak: 0, bestStreak: 0, misses: 0, firstTry: 0, xpEarned: 0, seen: new Set() });
    setLastRating(null);
    setUndo(null);
    setSay({ text: `Willkommen zurück – weiter bei Karte ${pausedRound.index + 1}!`, big: false });
    reset();
  };

  const pauseCurrentRound = () => {
    flushPendingAdvance();
    stopSpeaking();
    if (mode !== null && queue.length > 0) {
      const entry: PausedLearnRound = {
        deckId: deck.id,
        title: modeLabel || (mode === 'due' ? 'Fällige Karten' : 'Freies Üben'),
        mode,
        queue,
        index: done,
        missedIds,
        savedAt: Date.now(),
      };
      savePausedLearn(entry);
      setPausedRound(entry);
      notify(`Runde pausiert (Karte ${done + 1}/${done + queue.length})`);
    }
    setQueue([]);
    setMode(null);
  };

  // Auto-launch when Deck.tsx passes a custom card selection (from CardsTab / MasteryTab)
  useEffect(() => {
    if (!customRound?.ids.length) return;
    startIds(customRound.ids, 'all', customRound.label);
    onClearCustom?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customRound]);

  const poolForFilter = useMemo(() => {
    const byTag = (list: Card[]) => (pickTag ? list.filter((c) => hasTag(c, pickTag)) : list);
    if (pickFilter === 'due') {
      const dueSet = new Set(dueIds);
      return byTag(activeCards.filter((c) => dueSet.has(c.id))).sort((a, b) => a.srs.due - b.srs.due);
    }
    if (pickFilter === 'new') return byTag(fresh);
    if (pickFilter === 'leech') return byTag(leechList);
    if (pickFilter === 'marked') return byTag(markedList);
    if (pickFilter === 'cram') {
      return [...byTag(activeCards)].sort((a, b) => (b.srs.lapses - a.srs.lapses) || (a.srs.ease - b.srs.ease));
    }
    return [...byTag(activeCards)].sort(() => Math.random() - 0.5);
  }, [pickFilter, pickTag, dueIds, activeCards, fresh, leechList, markedList]);

  const startSelectedFilter = () => {
    const labelMap: Record<RoundFilter, string> = {
      due: 'Fällige Karten',
      new: 'Neue Karten',
      leech: 'Problemkarten',
      marked: 'Markierte Karten',
      cram: 'Prüfungs-Sprint',
      all: 'Freies Üben',
    };
    const label = pickTag ? `${labelMap[pickFilter]} · #${pickTag}` : labelMap[pickFilter];
    startIds(
      poolForFilter.map((c) => c.id),
      pickFilter === 'due' ? 'due' : 'all',
      label,
    );
  };

  const card = deck.cards.find((c) => c.id === queue[0]);
  const nearCards = useMemo(() => (card ? findConfusableCards(deck.cards, card, 2) : []), [deck.cards, card]);
  const canMcDeck = activeCards.length >= 4;
  const adaptive = useMemo(
    () => (answerMode === 'auto' && card ? adaptiveAnswerMode(card, { canMc: canMcDeck }) : null),
    [answerMode, card, canMcDeck],
  );
  const typeMode = answerMode === 'type' || (answerMode === 'auto' && adaptive?.mode === 'type');
  const mcMode = answerMode === 'mc' || (answerMode === 'auto' && adaptive?.mode === 'mc');
  const estLeftMin = (() => {
    if (!queue.length) return 0;
    if (done >= 2) {
      const avgSec = Math.max(3, Math.min(90, (Date.now() - roundStartRef.current) / 1000 / done));
      return Math.max(1, Math.ceil((queue.length * avgSec) / 60));
    }
    return estimateStudyMinutes(queue.length, deckReviews);
  })();
  const baseFromBack = card ? asksBack(side, card.id, roundSeed) : false;
  const fromBack = adaptive?.reverseSide ? !baseFromBack : baseFromBack;
  const qLang = fromBack ? deck.backLang : deck.frontLang;
  const aLang = fromBack ? deck.frontLang : deck.backLang;
  const resolvedQLang = qLang && VALID_SPEECH_LANGS.has(qLang) ? (qLang as SpeechLang) : undefined;
  const resolvedALang = aLang && VALID_SPEECH_LANGS.has(aLang) ? (aLang as SpeechLang) : undefined;
  const qa = card ? sidesFor(card, fromBack) : { question: '', answer: '' };
  // "Grafiken abfragen": every 3rd review of a card with a graphic, one label of it is covered and asked for
  const quizOn = useStore((s) => s.data.settings.quizGraphics !== false);
  const animOn = useStore((s) => s.data.settings.animations !== false);
  const gq = useMemo(() => {
    if (!card?.html || !quizOn || (card.srs.reps + card.srs.lapses) % 3 !== 2 || qa.question.includes('data-diagram=')) return null;
    return graphicQuiz(qa.answer, seedOf(card.id) + roundSeed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id, card?.srs.reps, card?.srs.lapses, quizOn, qa.question, qa.answer, roundSeed]);
  const rawQuestion = gq ? `${qa.question}<p class="gq-ask">Was gehört an die markierte Stelle?</p>${gq.graphic}` : qa.question;
  const shownQuestion = renderClozeQuestion(rawQuestion, card?.html);
  // the answer: the covered label marked, or graphics that build up step by step (not with animations off), plus revealed cloze
  const rawAnswer = gq ? gq.answer : card?.html && animOn ? withDiagramView(qa.answer, { steps: true }) : qa.answer;
  const shownAnswer = renderClozeAnswer(rawAnswer, card?.html);
  const clozeFrontFilled = card && rawQuestion !== shownQuestion ? renderClozeAnswer(rawQuestion, card.html) : null;
  const hasGraphics = deck.cards.some((c) => c.html && c.back.includes('data-diagram='));
  const plain = (s: string) => (card?.html ? htmlToText(s) : s);
  const frontSpeech = card ? (card.html ? htmlSpeech(shownQuestion) : shownQuestion) : '';
  const backSpeech = card ? (card.html ? htmlSpeech(shownAnswer) : shownAnswer) : '';
  const cardRef = useRef<HTMLDivElement>(null);
  const cardScope = card ? `card-${card.id}` : undefined;
  useLiveSpeechHighlight(cardRef, cardScope);
  // "Karten automatisch vorlesen": question when a card appears, answer when it is turned
  useEffect(() => {
    if (!autoRead || !card) return;
    const langOverride = flipped ? resolvedALang : resolvedQLang;
    speak(flipped ? backSpeech : frontSpeech, undefined, { scope: cardScope, ...(langOverride ? { lang: langOverride } : {}) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRead, card?.id, flipped]);
  useEffect(() => () => stopSpeaking(), []);

  const activeTransferPreview = !!(
    (transferOn || adaptive?.useTransfer) &&
    card?.transferQ &&
    (card.srs.mem?.s ?? card.srs.interval) >= 7
  );
  const mcChoices = useMemo(
    () => (card && mcMode && !activeTransferPreview && !gq ? buildOfflineChoices(card, activeCards, fromBack, seedOf(card.id) + roundSeed) : null),
    [card, mcMode, activeTransferPreview, gq, activeCards, fromBack, roundSeed],
  );
  const pickMc = useCallback(
    (idx: number) => {
      if (!mcChoices || flipped || mcPick !== null || idx < 0 || idx >= mcChoices.options.length) return;
      setMcPick(idx);
      setFlipped(true);
      const ok = idx === mcChoices.correctIdx;
      playUi(ok ? (run.streak + 1 >= 2 ? 'combo' : 'right') : 'wrong');
    },
    [mcChoices, flipped, mcPick, run.streak],
  );

  const rate = useCallback(
    (r: Rating, origin?: BurstOrigin) => {
      if (exitTimerRef.current !== null) {
        flushPendingAdvance();
        return;
      }
      if (!card) return;
      stopSpeaking();
      setRateHit(r);
      if (rateHitTimerRef.current !== null) window.clearTimeout(rateHitTimerRef.current);
      rateHitTimerRef.current = window.setTimeout(() => {
        rateHitTimerRef.current = null;
        setRateHit(null);
      }, 80);

      // Practice mode only moves the schedule for cards that are actually due.
      const scheduled = mode === 'due' || card.srs.due <= Date.now();
      let at: number;
      if (scheduled) {
        at = reviewCard(deck.id, card.id, r);
        if (becomesLeech(card, { srs: schedule(card.srs, r) })) setLeech(card.id);
      } else at = logReview(deck.id, card.id, r);

      // Automatic sibling separation: bury siblings for today so related cloze/occlusion cards don't appear back-to-back
      const siblingIdsToSkip = new Set<string>();
      const unburySiblings: { cardId: string; prevBuriedUntil: string | undefined }[] = [];
      if (card.siblingGroup) {
        const today = dayKey(Date.now());
        for (const c of deck.cards) {
          if (c.id !== card.id && c.siblingGroup === card.siblingGroup) {
            siblingIdsToSkip.add(c.id);
            if (c.buriedUntil !== today) {
              unburySiblings.push({ cardId: c.id, prevBuriedUntil: c.buriedUntil });
            }
          }
        }
        burySiblingsToday(deck.id, card.siblingGroup, card.id);
      }

      const prevTodayXp = xpToday(data);
      const goal = data.game.dailyGoal;
      const xp = r === 1 ? 2 : r === 2 ? 5 : r === 3 ? 8 : 10;
      addXp(xp);
      setXpFloat({ xp, rating: r, k: Date.now() });

      const nextStreak = r >= 3 ? run.streak + 1 : 0;
      const hitGoalNow = prevTodayXp < goal && prevTodayXp + xp >= goal;
      const hitStreakMilestone = r >= 3 && nextStreak > 0 && nextStreak % 10 === 0;
      if (hitGoalNow || hitStreakMilestone) {
        emitBurst(origin ?? cardRef.current, hitStreakMilestone ? 'combo' : 'sparks');
      }

      // Highlight "Liebes Zukunfts-Ich" Aha!-Zeitkapsel when a card with lapses finally gets rated Gut/Einfach
      if (r >= 3 && card.srs.lapses >= 1 && !getVoiceCapsule(card.id) && canRecordVoiceCapsule()) {
        setCrackedCapsule({
          deckId: deck.id,
          cardId: card.id,
          front: cleanCardText(card.front).slice(0, 68),
        });
      }

      setUndo({ cardId: card.id, prevSrs: card.srs, at, xp, queue, done, missedIds, unburySiblings, run, say, lastRating, leech });
      recordAnswerStudyTime();
      setLastRating(r);
      if (r === 1) setMissedIds((m) => (m.includes(card.id) ? m : [...m, card.id]));

      // Cards that are still in a short learning step (minutes) come back later in this round.
      const comesBack = r === 1 || (scheduled && schedule(card.srs, r).due - Date.now() <= 60 * 60 * 1000);
      const nextQueue = (comesBack ? [...queue.slice(1), queue[0]] : queue.slice(1)).filter(
        (id) => !siblingIdsToSkip.has(id),
      );
      const doneNow = done + (comesBack ? 0 : 1);

      playUi(r === 1 ? 'wrong' : nextStreak >= 2 ? 'combo' : 'right');

      const bestStreak = Math.max(run.bestStreak, nextStreak);
      const misses = r === 1 ? run.misses + 1 : 0;
      const first = !run.seen.has(card.id);
      const nextRun = {
        streak: nextStreak,
        bestStreak,
        misses,
        firstTry: run.firstTry + (first && r >= 3 ? 1 : 0),
        xpEarned: run.xpEarned + xp,
        seen: new Set(run.seen).add(card.id),
      };
      setRun(nextRun);

      // Pip speaks only on genuine moments (streaks, cracked leeches, halfway, last 3, encouragement)
      const reaction = pipReaction({
        rating: r,
        streak: nextStreak,
        misses,
        lapses: card.srs.lapses,
        done: doneNow,
        remaining: nextQueue.length,
        total: doneNow + nextQueue.length,
        pipName,
      });
      setSay(reaction ? { text: reaction, big: r >= 3 } : { text: undefined, big: false });

      const applyAdvance = () => {
        setExitDir(null);
        setCardKey((k) => k + 1);
        setQueue(nextQueue);
        if (!comesBack) setDone(doneNow);
        reset();
      };

      const skipMotion =
        typeof document !== 'undefined' &&
        (document.documentElement.classList.contains('no-anim') ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

      if (skipMotion) {
        applyAdvance();
      } else {
        setExitDir(r === 1 ? 'left' : 'right');
        pendingAdvanceRef.current = applyAdvance;
        exitTimerRef.current = window.setTimeout(() => {
          exitTimerRef.current = null;
          const fn = pendingAdvanceRef.current;
          pendingAdvanceRef.current = null;
          fn?.();
        }, 110);
      }
    },
    [card, deck.id, deck.cards, data, mode, run, done, queue, missedIds, say, lastRating, leech, flushPendingAdvance],
  );
  const takeBack = useCallback(() => {
    if (!undo) return;
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    pendingAdvanceRef.current = null;
    setExitDir(null);
    setCardKey((k) => k + 1);
    undoReview(deck.id, undo.cardId, undo.prevSrs, undo.at, undo.xp);
    if (undo.unburySiblings.length > 0) {
      const prevMap = new Map(undo.unburySiblings.map((u) => [u.cardId, u.prevBuriedUntil]));
      updateDeck(deck.id, (d) => ({
        cards: d.cards.map((c) => (prevMap.has(c.id) ? { ...c, buriedUntil: prevMap.get(c.id) } : c)),
      }));
    }
    setQueue(undo.queue);
    setDone(undo.done);
    setMissedIds(undo.missedIds);
    setRun(undo.run);
    setSay(undo.say);
    setLastRating(undo.lastRating);
    setLeech(undo.leech);
    setUndo(null);
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [undo, deck.id]);

  const buryCurrent = useCallback(() => {
    if (!card) return;
    flushPendingAdvance();
    buryCardToday(deck.id, card.id);
    setCardMoreOpen(false);
    setQueue((q) => q.slice(1));
    setCardKey((k) => k + 1);
    reset();
    notify('Karte für heute übersprungen – kommt morgen wieder.');
  }, [card, deck.id, flushPendingAdvance]);

  const suspendCurrent = useCallback(() => {
    if (!card) return;
    flushPendingAdvance();
    setCardMoreOpen(false);
    undoable('Karte aus dem Lernplan pausiert', () => toggleSuspendCard(deck.id, card.id));
    setQueue((q) => q.slice(1));
    setCardKey((k) => k + 1);
    reset();
  }, [card, deck.id, flushPendingAdvance]);

  const undoBtn = undo && (
    <button type="button" className="btn ghost sm undo-btn" onClick={takeBack} title="Letzte Bewertung zurücknehmen (Taste Z)">
      ↶ Rückgängig
    </button>
  );

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (editingCard || showPad || showKeys) return;
      const target = e.target as HTMLElement;
      const tag = target.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || target.isContentEditable) return;
      if (exitTimerRef.current !== null && (e.key === ' ' || e.key === 'Enter' || ['1', '2', '3', '4'].includes(e.key))) {
        e.preventDefault();
        flushPendingAdvance();
        return;
      }
      if ((e.key === ' ' || (e.key === 'Enter' && tag !== 'BUTTON' && !flipped && !typeMode)) && card && (!mcMode || !mcChoices || flipped)) {
        e.preventDefault();
        setFlipped(true);
      } else if (mcMode && mcChoices && !flipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        pickMc(Number(e.key) - 1);
      } else if (flipped && mcPick !== null && mcChoices && e.key === 'Enter' && tag !== 'BUTTON') {
        e.preventDefault();
        rate(mcPick === mcChoices.correctIdx ? 3 : 1);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) rate(Number(e.key) as Rating);
      else if (card && (e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) toggleMark(deck.id, card.id);
      else if (card && (e.key === 'b' || e.key === 'B') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        buryCurrent();
      } else if (card && (e.key === 'e' || e.key === 'E') && !e.ctrlKey && !e.metaKey && !e.altKey) (e.preventDefault(), setEditingCard(true));
      else if (card && card.hint && (e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) setShowHint((v) => !v);
      else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setZen((v) => !v);
      } else if ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey && !e.metaKey && !e.altKey) takeBack();
      else if (e.key === '?') setShowKeys((v) => !v);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [card, flipped, typeMode, rate, pickMc, mcMode, mcChoices, mcPick, deck.id, takeBack, buryCurrent, flushPendingAdvance, editingCard, showPad, showKeys]);
  // phone: after turning, the card follows the finger – right = „Gut“, left = „Nochmal“
  const swipeProps = useSwipe(phone && flipped && !typeMode, rate);

  const check = async () => {
    if (!card) return;
    if (!typed.trim()) {
      setFlipped(true);
      return;
    }
    if (!hasKey('chat')) {
      setGrade(offlineGradeFromDiff(plain(qa.answer), typed));
      setFlipped(true);
      return;
    }
    setBusy('grade');
    setError('');
    try {
      setGrade(await gradeAnswer(plain(qa.question), plain(qa.answer), typed));
      setFlipped(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };
  const doExplain = async () => {
    if (!card) return;
    setBusy('explain');
    setError('');
    try {
      // the same card explained once per session (asking again costs nothing)
      const key = plain(qa.question) + '|' + plain(qa.answer);
      const known = explainMemo.get(key);
      const text = known ?? (await explainCard(plain(qa.question), plain(qa.answer)));
      explainMemo.set(key, text);
      setExplain(text);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  const doAnalogy = async () => {
    if (!card) return;
    setBusy('analogy');
    setError('');
    try {
      setAnalogy(await quickAnalogy(plain(qa.question), plain(qa.answer)));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  const confusables = useMemo(() => {
    if (!card || (!isLeech(card) && card.srs.lapses < 2 && !missedIds.includes(card.id))) return [];
    return findConfusableCards(activeCards, card, 2);
  }, [card, activeCards, missedIds]);

  const doCompare = async (other: Card) => {
    if (!card) return;
    setBusy('compare');
    setError('');
    try {
      const res = await compareCards(
        { front: cleanCardText(card.front), back: cleanCardText(card.back) },
        { front: cleanCardText(other.front), back: cleanCardText(other.back) },
      );
      addCards(deck.id, [{ front: res.front, back: res.back, hint: res.hint, tags: ['Vergleich'] }]);
      setCompareDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  const toggleTransfer = async (next: boolean) => {
    setTransferOn(next);
    if (!next || !hasKey('chat')) return;
    // Token-saving batch: prepare up to 8 uncached mature cards in queue in ONE single call
    const uncached = queue
      .map((id) => deck.cards.find((c) => c.id === id))
      .filter((c): c is Card => !!c && c.srs.interval >= 7 && !c.transferQ && !c.html)
      .slice(0, 8);
    if (!uncached.length) return;
    setTransferBusy(true);
    setError('');
    try {
      const batch = await transferQuestionsBatch(
        uncached.map((c) => ({ id: c.id, front: cleanCardText(c.front), back: cleanCardText(c.back) })),
      );
      if (Object.keys(batch).length) setCardTransferQuestions(deck.id, batch);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setTransferBusy(false);
    }
  };

  /** End of the round: share known at first try, and a new daily record. */
  const summary = () => {
    const perDay = new Map<string, number>();
    for (const rv of reviews) perDay.set(dayKey(rv.at), (perDay.get(dayKey(rv.at)) ?? 0) + 1);
    const today = perDay.get(dayKey(Date.now())) ?? 0;
    perDay.delete(dayKey(Date.now()));
    return pipSummary({ done, firstTry: run.firstTry, today, bestDay: Math.max(0, ...perDay.values()), pipName });
  };

  if (!deck.cards.length)
    return (
      <div className="empty">
        <b>Noch keine Karten</b>
        <p className="muted">Füge zuerst Karteikarten hinzu.</p>
      </div>
    );

  if (voiceMode) {
    return (
      <VoiceStudyMode
        deck={deck}
        cardIds={voiceMode.ids}
        mode={voiceMode.mode}
        onClose={() => setVoiceMode(null)}
      />
    );
  }

  if (mode === null || !card) {
    const effectiveCount = batchCap > 0 ? Math.min(batchCap, poolForFilter.length) : poolForFilter.length;
    const est = formatEstMinutes(estimateStudyMinutes(effectiveCount, deckReviews));
    const missedCards = missedIds.map((id) => deck.cards.find((c) => c.id === id)).filter((c): c is Card => !!c);
    const currentPct = masteryPercent(deck.cards);
    const plantLeveledUp = mode !== null && done > 0 && plantStage(currentPct) > plantStage(startPctRef.current);
    const todayXpVal = xpToday(data);
    const dailyGoalVal = data.game.dailyGoal;
    const goalLine =
      todayXpVal >= dailyGoalVal
        ? `Tagesziel erreicht (${todayXpVal}/${dailyGoalVal} XP)`
        : `Tagesziel: ${todayXpVal}/${dailyGoalVal} XP`;
    const aquaLine = nextAquaHint(data);

    return (
      <div className="empty learn-start">
        {mode !== null && done > 0 && !calmMode && <Confetti count={50} />}
        {mode !== null ? (
          <div className="row-gap center" style={{ alignItems: 'flex-end', gap: 16 }}>
            <Mascot who="pip" mood="cheer" size={92} side="top" say={done > 0 ? summary() : 'Alles erledigt!'} />
            <div className={plantLeveledUp ? 'plant-grow' : undefined} title={`${PLANT_NAMES[plantStage(currentPct)]} · ${currentPct} % beherrscht`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Plant pct={currentPct} size={48} />
              <small className="muted" style={{ fontSize: 11 }}>
                {plantLeveledUp ? `${PLANT_NAMES[plantStage(currentPct)]}!` : `${currentPct} %`}
              </small>
            </div>
          </div>
        ) : (
          <Mascot who="pip" mood="wave" size={84} side="top" />
        )}
        <b>{mode !== null ? `Geschafft! ${done} Karten wiederholt.` : dueIds.length ? `${dueIds.length} Karten sind fällig` : 'Keine Karten fällig'}</b>
        {mode !== null && done > 0 && (
          <p className="muted small" style={{ margin: '2px 0 6px' }}>
            {goalLine} · {aquaLine}
          </p>
        )}
        <p className="muted">
          {dueIds.length && mode === null
            ? 'Starte deine Wiederholung – im richtigen Moment wiederholt bleibt es am längsten hängen.'
            : mode === null && waiting > 0
              ? `Wiederholungen erledigt. ${waiting} neue Karten warten – mit „10 neue Karten“ fängst du hier trotzdem an.`
              : 'Alles wiederholt. Du kannst trotzdem gezielt üben – das verschiebt deinen Plan kaum.'}
        </p>
        {mode === null && dueIds.length > 0 && (
          <p className="due-split">
            <span>
              <b>{dueIds.length - newInDue}</b> Wiederholungen
            </span>
            <span>
              <b>{newInDue}</b> neue Karten
            </span>
            {waiting > 0 && (
              <span className="muted">
                {waiting} neue warten auf die nächsten Tage ({deck.newPerDay ?? newPerDay ?? 20} pro Tag)
              </span>
            )}
          </p>
        )}

        {mode !== null && done > 0 && (() => {
          const st = computeCardSessionStats(done, run.firstTry, run.bestStreak, run.xpEarned);
          return (
            <div className="lesson-end-stats learn-end-stats">
              <div className="lesson-stat-tile">
                <small>Auf Anhieb</small>
                <b>
                  {st.firstTry}/{st.done}
                </b>
                <span>{st.accuracyPct} %</span>
              </div>
              <div className="lesson-stat-tile xp">
                <small>Verdiente XP</small>
                <b>+{st.xpEarned} XP</b>
                <span>Im Lernplan gesichert</span>
              </div>
              <div className={`lesson-stat-tile${st.bestStreak >= 2 ? ' streak' : ''}`}>
                <small>Beste Serie</small>
                <b>
                  {st.bestStreak >= 2 ? '🔥 ' : ''}
                  {st.bestStreak}×
                </b>
                <span>in Folge</span>
              </div>
            </div>
          );
        })()}
        {mode !== null && missedCards.length > 0 && (
          <WeaknessRecap
            items={missedCards.map((c) => ({ deck, card: c }))}
            retryLabel={`Diese ${missedCards.length} nochmal üben`}
            onRetryAll={() => startIds(missedCards.map((c) => c.id), 'all', 'Unsichere Karten')}
          />
        )}

        {mode === null && pausedRound && (() => {
          const validSet = new Set(activeCards.map((c) => c.id));
          const rem = pausedRound.queue.filter((id) => validSet.has(id));
          if (!rem.length) return null;
          const totalCards = pausedRound.index + rem.length;
          return (
            <div className="learn-resume-banner" role="region" aria-label="Pausierte Lernrunde">
              <div className="learn-resume-copy">
                <b>Pausierte Runde: {pausedRound.title}</b>
                <small className="muted">
                  Karte {Math.min(pausedRound.index + 1, totalCards)}/{totalCards} · noch {rem.length}{' '}
                  {rem.length === 1 ? 'Karte' : 'Karten'} offen
                </small>
              </div>
              <div className="row-gap">
                <button type="button" className="btn primary sm" onClick={resumePausedRound}>
                  <IconPlay size={13} /> Fortsetzen
                </button>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => {
                    clearPausedLearn(deck.id);
                    setPausedRound(null);
                  }}
                >
                  Verwerfen
                </button>
              </div>
            </div>
          );
        })()}

        <div className="row-gap center" style={{ flexWrap: 'wrap', marginTop: 4 }}>
          <button type="button" className="btn primary learn-start-btn" disabled={effectiveCount === 0} onClick={startSelectedFilter}>
            <IconPlay size={14} /> Starten · {effectiveCount} {effectiveCount === 1 ? 'Karte' : 'Karten'}
            {est ? ` (${est})` : ''}
          </button>
          <button
            type="button"
            className="btn outline"
            disabled={effectiveCount === 0}
            title="Freihändig mit Sprache & Vorlesen lernen"
            onClick={() => {
              const ids = batchCap > 0 ? poolForFilter.slice(0, batchCap).map((c) => c.id) : poolForFilter.map((c) => c.id);
              if (ids.length) setVoiceMode({ ids, mode: pickFilter === 'due' ? 'due' : 'all' });
            }}
          >
            <IconMic size={15} /> Audio-Modus
          </button>
          <button
            type="button"
            className="btn ghost sm"
            aria-expanded={showSettings}
            onClick={() => setShowSettings((v) => !v)}
          >
            {showSettings ? 'Runde anpassen ▴' : 'Runde anpassen ▾'}
          </button>
          {waiting > 0 && (
            <button
              type="button"
              className="btn outline"
              title="Heute zusätzlich 10 neue Karten aus diesem Deck lernen"
              onClick={() => {
                boostNewCards(deck.id, 10);
                setStartAfterBoost(true);
              }}
            >
              <IconPlus size={16} /> 10 neue Karten
            </button>
          )}
          {mode !== null && (
            <button type="button" className="btn ghost" onClick={onDone}>
              Fortschritt ansehen
            </button>
          )}
          {mode !== null && undoBtn}
        </div>

        {showSettings && (
          <div className="learn-settings" style={{ marginTop: 12 }}>
            <span className="field-label">Welche Karten üben?</span>
            <div className="chips center">
              <button type="button" className={`chip ${pickFilter === 'due' ? 'on' : ''}`} onClick={() => setPickFilter('due')}>
                Fällig ({dueIds.length})
              </button>
              {fresh.length > 0 && (
                <button type="button" className={`chip ${pickFilter === 'new' ? 'on' : ''}`} onClick={() => setPickFilter('new')}>
                  Nur neue ({fresh.length})
                </button>
              )}
              {leechList.length > 0 && (
                <button type="button" className={`chip ${pickFilter === 'leech' ? 'on' : ''}`} onClick={() => setPickFilter('leech')}>
                  Problemkarten ({leechList.length})
                </button>
              )}
              {markedList.length > 0 && (
                <button type="button" className={`chip ${pickFilter === 'marked' ? 'on' : ''}`} onClick={() => setPickFilter('marked')}>
                  Markiert ({markedList.length})
                </button>
              )}
              <button type="button" className={`chip ${pickFilter === 'cram' ? 'on' : ''}`} onClick={() => setPickFilter('cram')} title="Schwierigste Karten zuerst – ideal kurz vor der Prüfung">
                Prüfungs-Sprint
              </button>
              <button type="button" className={`chip ${pickFilter === 'all' ? 'on' : ''}`} onClick={() => setPickFilter('all')} title="Alle aktiven Karten zufällig gemischt üben">
                Alle ({activeCards.length})
              </button>
            </div>

            <div className="learn-opts-row">
              {tags.length > 0 && (
                <select className="input sm" aria-label="Nach Tag filtern" value={pickTag} onChange={(e) => setPickTag(e.target.value)}>
                  <option value="">Alle Tags</option>
                  {tags.map((t) => (
                    <option key={t} value={t}>
                      #{t}
                    </option>
                  ))}
                </select>
              )}
              <div className="seg compact" role="radiogroup" aria-label="Rundengröße">
                {[
                  { v: 15, l: '15' },
                  { v: 30, l: '30' },
                  { v: 0, l: 'Alle' },
                ].map((o) => (
                  <button key={o.v} type="button" role="radio" aria-checked={batchCap === o.v} className={batchCap === o.v ? 'on' : ''} onClick={() => setBatchCap(o.v)}>
                    {o.l}
                  </button>
                ))}
              </div>
            </div>

            <span className="field-label">Was soll gefragt werden?</span>
            <AskSidePicker deck={deck} />
            {hasGraphics && (
              <label className="check-row learn-quiz-toggle" title="Bei jeder dritten Wiederholung einer Karte mit Grafik wird eine Beschriftung verdeckt und abgefragt">
                <input type="checkbox" checked={quizOn} onChange={(e) => setSettings({ quizGraphics: e.target.checked })} />
                Grafiken abfragen (eine Beschriftung verdecken)
              </label>
            )}
          </div>
        )}
      </div>
    );
  }

  const total = done + queue.length;
  const activeTransfer =
    (transferOn || adaptive?.useTransfer) && card.transferQ && (card.srs.mem?.s ?? card.srs.interval) >= 7
      ? card.transferQ
      : null;
  const cardPage = pdfFiles(deck.files).length > 0 ? resolveCardPage(card, deck.source) : null;
  const upcomingExamMs = nextExamAt({ exams, decks }, deck.id);
  const adaptiveBadgeText =
    adaptive && adaptive.mode === 'mc' && !mcChoices ? 'Auto · Neu → Aufdecken' : adaptive?.badge;
  return (
    <div className="learn">
      <PhoneFullscreen on={phone} />
      {exam && (
        <div className="exam-hint">
          Prüfung „{exam.title}“ {countdownText(exam)} – alle Karten kommen vorher noch einmal dran.
        </div>
      )}
      <div className="learn-progress">
        {phone ? (
          <button type="button" className="icon-btn learn-exit" aria-label="Runde pausieren" onClick={pauseCurrentRound}>
            ✕
          </button>
        ) : (
          <button
            type="button"
            className="btn ghost sm"
            title="Lernrunde pausieren und später genau hier fortsetzen"
            onClick={pauseCurrentRound}
          >
            <IconPause size={13} /> Pause
          </button>
        )}
        <span>
          {done} / {total}
        </span>
        <span className="bar">
          <i style={{ width: `${(done / Math.max(1, total)) * 100}%` }} />
        </span>
        <span className="muted small">{modeLabel || (mode === 'due' ? l('Fällige Karten', 'Due cards', 'Cartes dues') : l('Freies Üben', 'Free practice', 'Révision libre'))}</span>
        {estLeftMin > 0 && (
          <span className="learn-eta-pill" title={l('Geschätzte Restzeit anhand deines aktuellen Tempos', 'Estimated time left based on your current pace', 'Temps restant estimé')}>
            ~{estLeftMin} {l('Min. übrig', 'min left', 'min rest.')}
          </span>
        )}
        {run.streak >= 2 && (
          <span key={`ls-${run.streak}`} className="lesson-streak-pill" title="Serie in Folge">
            🔥 {run.streak}×
          </span>
        )}
        {run.xpEarned > 0 && <span className="lesson-xp-pill">+{run.xpEarned} XP</span>}
        {undoBtn}
        {hasKey('chat') && !phone && (
          <button
            type="button"
            className={`chip sm${transferOn ? ' on' : ''}`}
            disabled={transferBusy}
            title="Reife Karten als Anwendungs- oder Fehlersuche-Frage prüfen (1 sparsamer Batch-Call, dauerhaft gecacht)"
            onClick={() => void toggleTransfer(!transferOn)}
          >
            {transferBusy ? 'Transfer …' : transferOn ? 'Transfer an' : 'Transfer'}
          </button>
        )}
        {canSpeak && (
          <button
            type="button"
            className={`btn ghost sm${autoRead ? ' on' : ''}`}
            aria-pressed={autoRead}
            title="Karten beim Lernen automatisch vorlesen"
            onClick={() => {
              const next = !autoRead;
              if (!next) stopSpeaking();
              setSettings({ speechAuto: next });
            }}
          >
            {autoRead ? <IconSpeaker size={14} /> : <IconSpeakerOff size={14} />}
            {!phone && <span>Auto-Ton</span>}
          </button>
        )}
        <button
          type="button"
          className="icon-btn sm"
          aria-label="Audio-Modus starten"
          title="Freihändiger Audio-Modus"
          onClick={() => setVoiceMode({ ids: queue, mode })}
        >
          <IconMic size={14} />
        </button>
        <button type="button" className="icon-btn sm" aria-label="Karte bearbeiten" title="Karte bearbeiten (Taste E)" onClick={() => setEditingCard(true)}>
          <IconEdit size={14} />
        </button>
        <div className="deck-more-wrap">
          <button
            type="button"
            className={`icon-btn sm${cardMoreOpen ? ' on' : ''}`}
            aria-label="Karten-Optionen (Überspringen, Pausieren)"
            aria-expanded={cardMoreOpen}
            aria-haspopup="menu"
            title="Heute überspringen (B) oder pausieren"
            onClick={() => setCardMoreOpen((v) => !v)}
          >
            <IconMore size={14} />
          </button>
          {cardMoreOpen && (
            <PortalMenu className="card-more-menu" align="right" onClose={() => setCardMoreOpen(false)}>
              <button type="button" role="menuitem" onClick={buryCurrent}>
                <IconPlay size={14} /> Heute überspringen (B)
              </button>
              <button type="button" role="menuitem" onClick={suspendCurrent}>
                <IconPause size={14} /> Dauerhaft pausieren
              </button>
            </PortalMenu>
          )}
        </div>
        <button type="button" className={'icon-btn sm' + (showPad ? ' on' : '')} aria-label="Schmierblatt & Notizblock öffnen" title="Schmierblatt & Notizblock öffnen" onClick={() => setShowPad(true)}>
          <IconNote size={14} />
        </button>
        {!phone && (
          <button
            type="button"
            className={`btn ghost sm${zen ? ' on' : ''}`}
            aria-pressed={zen}
            title="Ablenkungsfreier Zen-Modus (Taste F)"
            onClick={() => setZen((v) => !v)}
          >
            {zen ? 'Zen AN' : 'Zen'}
          </button>
        )}
        {!phone && (
          <button type="button" className="icon-btn sm" aria-label="Tastenkürzel" title="Tastenkürzel (?)" onClick={() => setShowKeys(true)}>
            <IconHelp size={14} />
          </button>
        )}
        <AskSidePicker deck={deck} compact />
        <FocusButton />
      </div>

      {leech && deck.cards.some((c) => c.id === leech) && (
        <div className="leech-hint" role="status">
          <span>
            Diese Karte vergisst du immer wieder: „{cardFrontText(deck.cards.find((c) => c.id === leech)!).slice(0, 80)}“. Oft hilft es, sie zu verbessern.
          </span>
          <button type="button" className="btn outline sm" onClick={() => setImproving(leech)}>
            Karte verbessern
          </button>
          <button type="button" className="icon-btn" aria-label="Hinweis schließen" onClick={() => setLeech(null)}>
            ×
          </button>
        </div>
      )}
      {improving && deck.cards.some((c) => c.id === improving) && (
        <ImproveCardDialog
          deck={deck}
          card={deck.cards.find((c) => c.id === improving)!}
          onClose={() => {
            setImproving(null);
            setLeech(null);
          }}
        />
      )}
      {editingCard && <CardEditor deck={deck} card={card} onClose={() => setEditingCard(false)} />}
      {showPad && <DrawPad scratchMode onClose={() => setShowPad(false)} />}
      {showKeys && (
        <Modal title="Tastenkürzel beim Lernen" onClose={() => setShowKeys(false)}>
          <ul className="shortcuts-list">
            <li><kbd>Leertaste</kbd> / <kbd>Enter</kbd> Karte umdrehen / Antwort zeigen</li>
            <li><kbd>1</kbd> – <kbd>4</kbd> Bewerten (Nochmal, Schwer, Gut, Einfach)</li>
            <li><kbd>B</kbd> Karte für heute überspringen (kommt morgen wieder)</li>
            <li><kbd>F</kbd> Ablenkungsfreien Zen-Modus umschalten</li>
            <li><kbd>H</kbd> Hinweis / Eselsbrücke einblenden</li>
            <li><kbd>E</kbd> Aktuelle Karte direkt bearbeiten</li>
            <li><kbd>M</kbd> Karte markieren (★)</li>
            <li><kbd>Z</kbd> Letzte Bewertung rückgängig machen</li>
            <li><kbd>?</kbd> Diese Hilfe öffnen</li>
          </ul>
        </Modal>
      )}
      <Mascot className="learn-mascot" mood={mood} pulse={done + queue.length} size={64} say={moodSay} />
      {crackedCapsule && (
        <CrackedLapseCapsulePrompt
          deckId={crackedCapsule.deckId}
          cardId={crackedCapsule.cardId}
          frontPreview={crackedCapsule.front}
          onClose={() => setCrackedCapsule(null)}
        />
      )}
      <div className={`fc-stage${run.streak >= 5 ? ' is-fire' : run.streak >= 3 ? ' is-hot' : ''}`}>
        {xpFloat && (
          <span key={xpFloat.k} className={`fc-xp-float r-${xpFloat.rating}`} aria-hidden="true">
            +{xpFloat.xp} XP
          </span>
        )}
        <div
          ref={cardRef}
          key={cardKey}
          className={`flashcard${flipped ? ' flipped fc-tilt-flip' : ''}${exitDir ? ` fc-exit-${exitDir}` : cardKey > 0 ? ' fc-enter' : ''}`}
          onClick={() => {
            if (flushPendingAdvance()) return;
            if (!typeMode && (!mcMode || !mcChoices)) setFlipped(true);
          }}
          {...swipeProps}
        >
        <MarkButton deckId={deck.id} card={card} className="fc-mark" />
        <small className="fc-label">
          {activeTransfer ? (activeTransfer.kind === 'spot_error' ? 'Transfer · Finde den Fehler' : 'Transfer · Anwendung') : 'Frage'}{' '}
          {adaptive && adaptiveBadgeText && (
            <span className="badge" style={{ marginLeft: 4, fontSize: 11, fontWeight: 600 }} title={adaptive.reason}>
              ✨ {adaptiveBadgeText}
            </span>
          )}{' '}
          <SpeakButton text={activeTransfer ? activeTransfer.q : frontSpeech} scope={cardScope} lang={qLang} label="Frage vorlesen" className="icon-btn fc-speak" />
          <LearnRateChip />
        </small>
        {activeTransfer ? (
          <div className="fc-front transfer-q">
            <Markdown text={activeTransfer.q} />
          </div>
        ) : (
          <CardContent text={flipped && clozeFrontFilled ? clozeFrontFilled : shownQuestion} html={card.html} look={lookOf(deck, card)} className="fc-front" />
        )}
        {card.action && (
          <ActionCardEmbed
            action={card.action}
            onRecommendRating={(r) => {
              setActionRec(r);
              setFlipped(true);
            }}
          />
        )}
        {!flipped && card.hint && (
          <div className="fc-clue" onClick={(e) => e.stopPropagation()}>
            {showHint ? (
              <div className="fc-clue-box">
                <IconBulb size={14} /> <span>{card.hint}</span>
              </div>
            ) : (
              <button type="button" className="btn ghost sm" onClick={() => setShowHint(true)}>
                <IconBulb size={14} /> Hinweis zeigen (H)
              </button>
            )}
          </div>
        )}
        {flipped && (
          <div className="fc-answer-reveal">
            <hr />
            <small className="fc-label">
              {activeTransfer ? 'Transfer-Lösung' : 'Antwort'}{' '}
              <SpeakButton text={activeTransfer ? activeTransfer.a : backSpeech} scope={cardScope} lang={aLang} label="Antwort vorlesen" className="icon-btn fc-speak" />
              <LearnRateChip />
            </small>
            {gq && !activeTransfer && (
              <p className="gq-solution">
                Gesucht war: <b>{gq.label}</b>
              </p>
            )}
            {activeTransfer ? (
              <div className="fc-back">
                <Markdown text={activeTransfer.a} />
              </div>
            ) : (
              <CardContent text={shownAnswer} html={card.html} look={lookOf(deck, card)} className="fc-back" />
            )}
            {card.hint && !quickHintOpen && (
              <div className="fc-clue-box after">
                <IconBulb size={13} /> <small>{card.hint}</small>
              </div>
            )}
            <VoiceCapsuleControl card={card} deckId={deck.id} upcomingExamMs={upcomingExamMs} />
            <div className="fc-quick-tools" onClick={(e) => e.stopPropagation()}>
              {quickHintOpen ? (
                <form
                  className="fc-quick-hint-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = quickHintText.trim();
                    updateDeck(deck.id, (d) => ({
                      cards: d.cards.map((c) => (c.id === card.id ? { ...c, hint: trimmed || undefined } : c)),
                    }));
                    setQuickHintOpen(false);
                    notify(trimmed ? l('Eselsbrücke gespeichert.', 'Mnemonic saved.', 'Mémo enregistré.') : l('Eselsbrücke entfernt.', 'Mnemonic removed.', 'Mémo supprimé.'));
                  }}
                >
                  <input
                    className="input sm"
                    value={quickHintText}
                    autoFocus
                    placeholder={l('Kurze Eselsbrücke oder Merkhilfe …', 'Short mnemonic or hint …', 'Mémo ou indice court …')}
                    onChange={(e) => setQuickHintText(e.target.value)}
                  />
                  <button type="submit" className="btn primary sm">
                    {l('Speichern', 'Save', 'Enregistrer')}
                  </button>
                  <button type="button" className="btn ghost sm" onClick={() => setQuickHintOpen(false)}>
                    {l('Abbrechen', 'Cancel', 'Annuler')}
                  </button>
                </form>
              ) : (
                <div className="fc-quick-actions">
                  <button
                    type="button"
                    className="chip sm"
                    onClick={() => {
                      setQuickHintText(card.hint ?? '');
                      setQuickHintOpen(true);
                    }}
                  >
                    <IconBulb size={12} /> {card.hint ? l('Eselsbrücke bearbeiten', 'Edit mnemonic', 'Modifier mémo') : l('+ Eselsbrücke', '+ Mnemonic', '+ Mémo')}
                  </button>
                  {nearCards.length > 0 && (
                    <button
                      type="button"
                      className={`chip sm${showConfusable ? ' on' : ''}`}
                      onClick={() => setShowConfusable((v) => !v)}
                    >
                      {l(
                        `Ähnliche Karte – nicht verwechseln (${nearCards.length})`,
                        `Confusable card – compare (${nearCards.length})`,
                        `Carte similaire (${nearCards.length})`,
                      )}
                    </button>
                  )}
                  {cardPage && (
                    <button type="button" className="source-ref-chip" onClick={() => setSourceOpen(true)}>
                      <IconDoc size={13} /> S. {cardPage} · {l('Im Skript zeigen', 'Show in source', 'Voir la source')}
                    </button>
                  )}
                </div>
              )}
              {showConfusable && nearCards.length > 0 && (
                <div className="fc-confusable-box">
                  <small className="muted">
                    {l('Verwechslungs-Hilfe (zum direkten Vergleichen):', 'Watch out – compare side by side:', 'Attention aux confusions :')}
                  </small>
                  <div className="fc-confusable-grid">
                    {nearCards.map((m) => (
                      <div key={m.card.id} className="fc-confusable-item">
                        <b>{cleanCardText(m.card.front).slice(0, 120)}</b>
                        <p>{cleanCardText(m.card.back).slice(0, 160)}</p>
                        {m.sharedTerms.length > 0 && (
                          <small className="muted">
                            {l('Gemeinsam:', 'Shared:', 'Commun :')} {m.sharedTerms.join(', ')}
                          </small>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {!flipped && !typeMode && <span className="fc-hint">{phone ? 'Tippen zum Umdrehen – danach wischen: ← Nochmal, Gut →' : 'Klicken oder Leertaste zum Umdrehen'}</span>}
        </div>
      </div>

      {sourceOpen && cardPage && (
        <PdfSourceDrawer
          deck={deck}
          page={cardPage}
          fileId={card.sourceRef?.fileId}
          excerpt={card.sourceRef?.excerpt}
          onClose={() => setSourceOpen(false)}
        />
      )}

      {mcMode && mcChoices && (
        <div className="mc-card-wrap">
          <div className="choice-grid">
            {mcChoices.options.map((opt, idx) => {
              const isRight = flipped && idx === mcChoices.correctIdx;
              const isWrong = flipped && mcPick === idx && idx !== mcChoices.correctIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={'choice-card' + (isRight ? ' right' : isWrong ? ' wrong' : mcPick === idx ? ' picked' : '')}
                  disabled={flipped}
                  onClick={() => pickMc(idx)}
                >
                  <span className="choice-key">{idx + 1}</span>
                  <span className="grow">{opt}</span>
                  {isRight && <IconCheck size={15} className="choice-state-ico" />}
                  {isWrong && <IconClose size={15} className="choice-state-ico" />}
                </button>
              );
            })}
          </div>
          {flipped && mcPick !== null && (
            <div className={`task-feedback-sheet ${mcPick === mcChoices.correctIdx ? 'ok' : 'bad'}`} role="status">
              <Mascot mood={mcPick === mcChoices.correctIdx ? (run.streak + 1 >= 2 ? 'cheer' : 'happy') : 'think'} size={38} />
              <div className="tf-copy min0 grow">
                <b>{mcPick === mcChoices.correctIdx ? (run.streak + 1 >= 2 ? `🔥 ${run.streak + 1}× Serie!` : 'Richtig!') : 'Noch nicht ganz'}</b>
                <p className="tf-sub">
                  {mcPick === mcChoices.correctIdx ? 'Direkt mit „Gut“ übernehmen oder unten fein bewerten.' : `Richtig wäre: ${mcChoices.options[mcChoices.correctIdx]}`}
                </p>
              </div>
              <button type="button" className="btn primary tf-next" data-primary onClick={() => rate(mcPick === mcChoices.correctIdx ? 3 : 1)}>
                {mcPick === mcChoices.correctIdx ? 'Weiter (Gut) ›' : 'Weiter (Nochmal) ›'}
              </button>
            </div>
          )}
        </div>
      )}

      {typeMode && !flipped && (
        <div className="type-answer">
          <textarea
            className="input"
            rows={3}
            placeholder="Schreib deine Antwort …"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                void check();
              }
            }}
          />
          <div className="row-gap">
            <button type="button" className="btn primary" onClick={check} disabled={busy === 'grade'}>
              {hasKey('chat') ? <IconSparkle size={16} /> : null}{' '}
              {busy === 'grade' ? 'Wird bewertet …' : hasKey('chat') ? 'Von KI bewerten lassen' : 'Antwort prüfen'}
            </button>
            {hasKey('chat') && (
              <button
                type="button"
                className="btn outline"
                onClick={() => {
                  setGrade(offlineGradeFromDiff(plain(qa.answer), typed));
                  setFlipped(true);
                }}
              >
                Wortvergleich
              </button>
            )}
            <button type="button" className="btn ghost" onClick={() => setFlipped(true)}>
              Antwort zeigen
            </button>
          </div>
        </div>
      )}

      {(grade || (flipped && typeMode && typed.trim())) && (() => {
        const activeGrade = grade ?? offlineGradeFromDiff(plain(qa.answer), typed);
        const diff = typed.trim() ? typedAnswerDiff(plain(qa.answer), typed) : null;
        return (
          <div className={`grade g${activeGrade.score}`}>
            <b>{activeGrade.verdict}</b>
            <p>{activeGrade.feedback}</p>
            {diff && diff.tokens.length > 0 && (
              <div className="typed-diff" aria-label="Wort-für-Wort-Vergleich">
                {diff.tokens.map((tk, idx) => (
                  <span
                    key={idx}
                    className={`diff-tok ${tk.status}`}
                    title={
                      tk.status === 'hit'
                        ? 'Treffer'
                        : tk.status === 'miss'
                          ? 'Fehlt in deiner Antwort'
                          : 'Zusätzlich eingetippt'
                    }
                  >
                    {tk.status === 'extra' ? `+${tk.text}` : tk.text}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })()}
      {analogy && (
        <div className="explain analogy-box">
          <b className="small">{pipName}-Alltagsanalogie</b>
          <Markdown text={analogy} />
        </div>
      )}
      {explain && (
        <div className="explain explain-story">
          <StoryExplainView markdown={explain} title="Erklärung" compact />
        </div>
      )}
      {flipped && confusables.length > 0 && (
        <div className="anti-leech-box">
          <div className="row-gap between">
            <span className="small">
              <b>Verwechslungsgefahr erkannt:</b> ähnlich zu „{cleanCardText(confusables[0].card.front).slice(0, 62)}“
            </span>
            {compareDone ? (
              <span className="pill-ok small">Vergleichskarte gespeichert</span>
            ) : hasKey('chat') ? (
              <button
                type="button"
                className="btn outline sm"
                disabled={busy === 'compare'}
                onClick={() => void doCompare(confusables[0].card)}
              >
                <IconSparkle size={13} /> {busy === 'compare' ? 'Wird erstellt …' : 'Vergleichskarte bauen'}
              </button>
            ) : null}
          </div>
        </div>
      )}
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {flipped ? (
        <div className="rate-row">
          {RATINGS.map((r) => {
            const isRec = (grade && grade.score === r.value) || actionRec === r.value;
            return (
              <button
                type="button"
                key={r.value}
                className={`rate ${r.cls} ${isRec ? 'suggested' : ''}${rateHit === r.value ? ' rate-hit' : ''}`}
                onClick={(e) => rate(r.value, e)}
              >
                <b>{r.label}</b>
                <small>{actionRec === r.value ? 'Praxis ✓' : mode === 'due' ? preview(card.srs, r.value) : `Taste ${r.key}`}</small>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="learn-action-bar">
          {!typeMode && (!mcMode || !mcChoices) && (
            <button type="button" className="btn primary" onClick={() => setFlipped(true)}>
              Antwort zeigen
            </button>
          )}
          <div className="seg compact learn-mode-bar" role="radiogroup" aria-label="Antwortmodus">
            <button
              type="button"
              role="radio"
              aria-checked={answerMode === 'auto'}
              className={answerMode === 'auto' ? 'on' : ''}
              title="Automatische Schwierigkeits-Stufen: Neu → Auswahl, Festigen → Tippen/Lückentext, Reif → Transfer oder Umgedreht"
              onClick={() => changeAnswerMode('auto')}
            >
              Auto (adaptiv)
            </button>
            <button type="button" role="radio" aria-checked={answerMode === 'flip'} className={answerMode === 'flip' ? 'on' : ''} onClick={() => changeAnswerMode('flip')}>
              Umdrehen
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={answerMode === 'mc'}
              className={answerMode === 'mc' ? 'on' : ''}
              disabled={!canMcDeck}
              title={canMcDeck ? '4 Antwort-Optionen offline aus diesem Deck (Tasten 1–4)' : 'Mindestens 4 Karten im Deck nötig'}
              onClick={() => changeAnswerMode('mc')}
            >
              Multiple Choice
            </button>
            <button type="button" role="radio" aria-checked={answerMode === 'type'} className={answerMode === 'type' ? 'on' : ''} onClick={() => changeAnswerMode('type')}>
              Eintippen
            </button>
          </div>
        </div>
      )}
      {flipped && hasKey('chat') && (
        <div className="row-gap center">
          {!analogy && (
            <button type="button" className="btn ghost sm" onClick={doAnalogy} disabled={busy === 'analogy'}>
              <IconBulb size={14} /> {busy === 'analogy' ? 'Analogie …' : 'Alltagsanalogie'}
            </button>
          )}
          {!explain && (
            <button type="button" className="btn ghost sm" onClick={doExplain} disabled={busy === 'explain'}>
              <IconSparkle size={14} /> {busy === 'explain' ? 'Erklärung wird erstellt …' : 'Ausführlich erklären'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Ask the term first, the definition first, or mixed – saved per deck. */
function AskSidePicker({ deck, compact }: { deck: Deck; compact?: boolean }) {
  const side = deck.askSide ?? 'front';
  return (
    <div className={'seg ask-side' + (compact ? ' compact' : '')} role="radiogroup" aria-label="Was wird gefragt?">
      {ASK_SIDES.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={side === o.id}
          className={side === o.id ? 'on' : ''}
          title={o.hint}
          onClick={() => updateDeck(deck.id, { askSide: o.id === 'front' ? undefined : o.id })}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Phone: while a round runs, the app's bars step aside so the card has the whole screen. */
export function PhoneFullscreen({ on }: { on: boolean }) {
  useEffect(() => {
    if (!on) return;
    document.documentElement.classList.add('learning');
    return () => document.documentElement.classList.remove('learning');
  }, [on]);
  return null;
}

function fmtSec(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

/**
 * „Liebes Zukunfts-Ich“ 15s Voice Capsule control rendered on the card back in LearnTab & StudySession:
 * - Auto-reveals a glowing play banner when `shouldUnlockCapsule(capsule, card, upcomingExamMs)` triggers
 * - Offers a 1-click 15s „Aha!-Zeitkapsel (15s)“ recorder (highlighted for cards with lapses!)
 */
export function VoiceCapsuleControl({
  card,
  deckId,
  upcomingExamMs,
}: {
  card: Card;
  deckId: string;
  upcomingExamMs?: number;
}) {
  const [capsule, setCapsule] = useState<VoiceCapsuleMeta | null>(() => getVoiceCapsule(card.id));
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [saving, setSaving] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [err, setErr] = useState('');

  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const cancelledRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playUrlRef = useRef<string | null>(null);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current = null;
    }
    if (playUrlRef.current) {
      URL.revokeObjectURL(playUrlRef.current);
      playUrlRef.current = null;
    }
    setPlaying(false);
  }, []);

  const stopStream = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    setCapsule(getVoiceCapsule(card.id));
    setManualOpen(false);
    setErr('');
    stopPlayback();
    const unsub = subscribeVoiceCapsules(() => setCapsule(getVoiceCapsule(card.id)));
    return () => {
      unsub();
      stopPlayback();
      cancelledRef.current = true;
      if (recRef.current && recRef.current.state !== 'inactive') {
        try {
          recRef.current.stop();
        } catch {
          /* ignore */
        }
      }
      stopStream();
    };
  }, [card.id, stopPlayback, stopStream]);

  const startRec = async () => {
    if (recording || saving) return;
    if (!canRecordVoiceCapsule()) {
      setErr('Mikrofonaufnahme wird auf diesem Gerät nicht unterstützt.');
      return;
    }
    stopPlayback();
    setErr('');
    cancelledRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickCapsuleMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setRecSec(0);
      setRecording(true);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const dur = Math.max(0.6, Math.min(VOICE_CAPSULE_MAX_SEC, (Date.now() - startedAtRef.current) / 1000));
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || 'audio/webm' });
        stopStream();
        setRecording(false);
        recRef.current = null;
        if (cancelledRef.current || blob.size === 0) return;
        setSaving(true);
        void saveVoiceCapsule({ cardId: card.id, deckId, blob, durationSec: dur })
          .then((saved) => {
            setCapsule(saved);
            setManualOpen(true);
            notify('Aha!-Zeitkapsel für dein Zukunfts-Ich gespeichert!');
          })
          .catch(() => setErr('Zeitkapsel konnte nicht gespeichert werden.'))
          .finally(() => setSaving(false));
      };

      recorder.start();
      timerRef.current = window.setInterval(() => {
        const elapsed = (Date.now() - startedAtRef.current) / 1000;
        setRecSec(Math.min(VOICE_CAPSULE_MAX_SEC, elapsed));
        if (elapsed >= VOICE_CAPSULE_MAX_SEC && recorder.state === 'recording') {
          recorder.stop();
        }
      }, 150);
    } catch {
      stopStream();
      setRecording(false);
      setErr('Kein Mikrofon-Zugriff – bitte Berechtigung erlauben.');
    }
  };

  const stopRec = (cancel = false) => {
    cancelledRef.current = cancel;
    if (recRef.current && recRef.current.state !== 'inactive') {
      recRef.current.stop();
    } else {
      stopStream();
      setRecording(false);
    }
  };

  const togglePlay = async () => {
    if (!capsule) return;
    if (playing) {
      stopPlayback();
      return;
    }
    setErr('');
    setManualOpen(true);
    const blob = await getVoiceCapsuleBlob(capsule);
    if (!blob) {
      setErr('Audio-Aufnahme nicht mehr gefunden – bitte neu aufnehmen.');
      return;
    }
    const url = URL.createObjectURL(blob);
    playUrlRef.current = url;
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => stopPlayback();
    audio.onerror = () => {
      stopPlayback();
      setErr('Aufnahme konnte nicht abgespielt werden.');
    };
    setPlaying(true);
    try {
      await audio.play();
    } catch {
      stopPlayback();
      setErr('Wiedergabe wurde vom Browser blockiert.');
    }
  };

  const removeCapsule = async () => {
    stopPlayback();
    await deleteVoiceCapsule(card.id);
    setCapsule(null);
    setManualOpen(false);
    notify('Zeitkapsel entfernt.');
  };

  const canRec = canRecordVoiceCapsule();
  if (!canRec && !capsule) return null;

  const unlocked = capsule ? shouldUnlockCapsule(capsule, card, upcomingExamMs, Date.now(), manualOpen) : false;
  const reason = capsule ? capsuleUnlockReason(capsule, card, upcomingExamMs) : 'locked';
  const highlightForLapse = !capsule && card.srs.lapses >= 1;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        marginTop: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      {capsule && unlocked && (
        <div
          role="region"
          aria-label="Nachricht von deinem Vergangenheits-Ich"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            padding: '8px 11px',
            borderRadius: 'var(--r-md, 12px)',
            background: 'var(--primary-soft)',
            border: '1.5px solid var(--primary)',
            boxShadow: '0 0 0 3px color-mix(in srgb, var(--primary) 16%, transparent)',
          }}
        >
          <button type="button" className="btn primary sm" onClick={() => void togglePlay()}>
            {playing ? <IconStop size={12} /> : <IconPlay size={12} />}{' '}
            {playing ? 'Stopp' : '⏳ Nachricht von deinem Vergangenheits-Ich!'}
          </button>
          <small className="muted" style={{ fontSize: 12 }}>
            {fmtSec(capsule.durationSec)}
            {reason === 'exam' ? ' · Prüfung in < 48 Std.' : reason === 'fading' ? ' · Erinnerung < 65 %' : ''}
          </small>
          <span className="grow" />
          {canRec && !recording && (
            <button
              type="button"
              className="btn ghost sm"
              title="Neue 15s-Zeitkapsel aufnehmen"
              onClick={() => void startRec()}
            >
              <IconMic size={12} /> Neu
            </button>
          )}
          <button
            type="button"
            className="icon-btn sm"
            title="Zeitkapsel löschen"
            aria-label="Zeitkapsel löschen"
            onClick={() => void removeCapsule()}
          >
            <IconTrash size={12} />
          </button>
        </div>
      )}

      {recording ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            padding: '7px 10px',
            borderRadius: 'var(--r-md, 12px)',
            background: 'var(--bad-soft, rgba(220,38,38,0.1))',
            border: '1px solid var(--danger, #dc2626)',
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--danger, #dc2626)' }}>
            ● Aufnahme {fmtSec(recSec)} / {fmtSec(VOICE_CAPSULE_MAX_SEC)}
          </span>
          <span className="grow" />
          <button type="button" className="btn primary sm" onClick={() => stopRec(false)}>
            <IconStop size={12} /> Speichern
          </button>
          <button type="button" className="btn ghost sm" onClick={() => stopRec(true)}>
            Abbrechen
          </button>
        </div>
      ) : (
        <div className="row-gap" style={{ flexWrap: 'wrap', gap: 6 }}>
          {capsule && !unlocked && (
            <button
              type="button"
              className="chip sm"
              title="Deine gespeicherte Aha!-Zeitkapsel jetzt manuell anhören"
              onClick={() => void togglePlay()}
            >
              ⏳ Zeitkapsel ({fmtSec(capsule.durationSec)}) · Anhören
            </button>
          )}
          {canRec && !capsule && (
            <button
              type="button"
              className={`chip sm${highlightForLapse ? ' on' : ''}`}
              disabled={saving}
              title="15 Sekunden Aha!-Erklärung an dein Zukunfts-Ich einsprechen – spielt automatisch vor der Prüfung oder wenn die Erinnerung verblasst"
              style={
                highlightForLapse
                  ? {
                      borderColor: 'var(--primary)',
                      boxShadow: '0 0 0 2px color-mix(in srgb, var(--primary) 18%, transparent)',
                    }
                  : undefined
              }
              onClick={() => void startRec()}
            >
              🎙️ {saving ? 'Speichert …' : highlightForLapse ? 'Aha!-Zeitkapsel (15s) · Tipp fürs Zukunfts-Ich!' : 'Aha!-Zeitkapsel (15s)'}
            </button>
          )}
        </div>
      )}

      {err && (
        <small className="err" style={{ fontSize: 12 }}>
          {err}
        </small>
      )}
    </div>
  );
}

/** Celebratory inline prompt right after a lapsed card is finally rated Gut/Einfach. */
export function CrackedLapseCapsulePrompt({
  deckId,
  cardId,
  frontPreview,
  onClose,
}: {
  deckId: string;
  cardId: string;
  frontPreview: string;
  onClose: () => void;
}) {
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const cancelledRef = useRef(false);

  const stopStream = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      cancelledRef.current = true;
      if (recRef.current && recRef.current.state !== 'inactive') {
        try {
          recRef.current.stop();
        } catch {
          /* ignore */
        }
      }
      stopStream();
    },
    [stopStream],
  );

  const startRec = async () => {
    if (recording || saving) return;
    setErr('');
    cancelledRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickCapsuleMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setRecSec(0);
      setRecording(true);
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const dur = Math.max(0.6, Math.min(VOICE_CAPSULE_MAX_SEC, (Date.now() - startedAtRef.current) / 1000));
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || 'audio/webm' });
        stopStream();
        setRecording(false);
        recRef.current = null;
        if (cancelledRef.current || blob.size === 0) return;
        setSaving(true);
        void saveVoiceCapsule({ cardId, deckId, blob, durationSec: dur })
          .then(() => {
            notify('Aha!-Zeitkapsel für dein Zukunfts-Ich gespeichert!');
            onClose();
          })
          .catch(() => setErr('Speichern fehlgeschlagen.'))
          .finally(() => setSaving(false));
      };
      recorder.start();
      timerRef.current = window.setInterval(() => {
        const elapsed = (Date.now() - startedAtRef.current) / 1000;
        setRecSec(Math.min(VOICE_CAPSULE_MAX_SEC, elapsed));
        if (elapsed >= VOICE_CAPSULE_MAX_SEC && recorder.state === 'recording') recorder.stop();
      }, 150);
    } catch {
      stopStream();
      setRecording(false);
      setErr('Kein Mikrofon-Zugriff.');
    }
  };

  const stopRec = (cancel = false) => {
    cancelledRef.current = cancel;
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
    else {
      stopStream();
      setRecording(false);
    }
  };

  return (
    <div
      role="status"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        flexWrap: 'wrap',
        padding: '8px 12px',
        margin: '0 0 8px',
        borderRadius: 'var(--r-md, 12px)',
        background: 'var(--primary-soft)',
        border: '1.5px solid var(--primary)',
      }}
    >
      <span className="small grow" style={{ minWidth: 180 }}>
        <b>🎙️ Endlich geknackt!</b> Aha!-Zeitkapsel (15s) für „{frontPreview}“ an dein Zukunfts-Ich aufnehmen?
        {err && <span className="err"> · {err}</span>}
      </span>
      {recording ? (
        <div className="row-gap">
          <b style={{ fontSize: 12, color: 'var(--danger, #dc2626)' }}>
            ● {fmtSec(recSec)} / {fmtSec(VOICE_CAPSULE_MAX_SEC)}
          </b>
          <button type="button" className="btn primary sm" onClick={() => stopRec(false)}>
            <IconStop size={12} /> Speichern
          </button>
          <button type="button" className="btn ghost sm" onClick={() => stopRec(true)}>
            Abbrechen
          </button>
        </div>
      ) : (
        <div className="row-gap">
          <button type="button" className="btn primary sm" disabled={saving} onClick={() => void startRec()}>
            🎙️ {saving ? 'Speichert …' : '15s aufnehmen'}
          </button>
          <button type="button" className="icon-btn sm" aria-label="Schließen" onClick={onClose}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
