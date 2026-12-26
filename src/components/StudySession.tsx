import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSwipe } from './useSwipe';
import { ASK_SIDES, asksBack, sidesFor, type AskSide } from '../lib/askSide';
import { stopSpeaking, speak, useCanSpeak } from '../lib/speech';
import type { SpeechLang } from '../lib/speechLang';
import { htmlSpeech } from '../lib/speechText';
import { useT } from '../lib/i18n';
import { SpeakButton } from './SpeakButton';
import { usePhone } from '../lib/phone';
import {
  adaptiveAnswerMode,
  CrackedLapseCapsulePrompt,
  loadPreferredAnswerMode,
  PhoneFullscreen,
  savePreferredAnswerMode,
  VoiceCapsuleControl,
  type AnswerMode,
} from '../pages/tabs/LearnTab';
import { CardEditor } from '../pages/tabs/CardsTab';
import { ActionCardEmbed } from './ActionCardEmbed';
import { ImproveCardDialog } from './ImproveCardDialog';
import { MarkButton } from './MarkButton';
import { DrawPad } from './DrawPad';
import { Confetti, Mascot, type Mood } from './Mascot';
import { Markdown } from './Markdown';
import { Modal } from './Modal';
import { Plant } from './Plant';
import { PortalMenu } from './PortalMenu';
import { StoryExplainView } from './StoryExplainView';
import { VoiceStudyMode } from './VoiceStudyMode';
import { WeaknessRecap } from './WeaknessRecap';
import { explainCard, gradeAnswer, hasKey, quickAnalogy } from '../lib/ai';
import { AQUA_ITEMS, aquaStats } from '../lib/aquarium';
import { becomesLeech, isLeech } from '../lib/cardLinks';
import { capForExam, nextExamAt } from '../lib/exams';
import { estimateStudyMinutes, hasCloze, renderClozeAnswer, renderClozeQuestion, typedAnswerDiff } from '../lib/deckTools';
import { plantStage, PLANT_NAMES } from '../lib/look';
import { xpToday } from '../lib/path';
import { RATINGS, formatDelay, schedule, type Rating } from '../lib/srs';
import { emitBurst, type BurstOrigin } from '../lib/sparks';
import { skillProgress } from '../lib/skills';
import { masteryPercent } from '../lib/stats';
import {
  addXp,
  buryCardToday,
  burySiblingsToday,
  deckUrl,
  dueCards,
  getState,
  logReview,
  reviewCard,
  setSettings,
  toggleMark,
  toggleSuspendCard,
  undoReview,
  updateDeck,
  useStore,
  type Card,
  type Data,
} from '../lib/store';
import { notify, undoable } from '../lib/undo';
import { pipGreeting, pipReaction } from '../lib/pipLines';
import { CardContent, lookOf } from './CardContent';
import { IconBulb, IconCheck, IconClose, IconDoc, IconEdit, IconHelp, IconMic, IconMore, IconNote, IconPause, IconPlay, IconPractice, IconSparkle, IconSpeaker, IconSpeakerOff } from './Icons';
import { buildOfflineChoices, computeCardSessionStats } from '../lib/cardQuiz';
import { FocusButton } from './Pomodoro';
import { PdfSourceDrawer } from './PdfStudio';
import { pdfFiles } from '../lib/deckFiles';
import { cleanCardText, findConfusableCards, resolveCardPage } from '../lib/interference';
import { noteStudyActivity, recordAnswerStudyTime, useTrackStudyTime } from '../lib/studyTime';
import { htmlToText } from '../lib/content';
import { playUi } from '../lib/uiSound';
import { dayKey } from '../lib/util';
import { canRecordVoiceCapsule, getVoiceCapsule } from '../lib/voiceCapsules';

const VALID_SPEECH_LANGS = new Set<string>(['de', 'en', 'fr', 'es', 'it']);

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

export type SessionItem = { deckId: string; cardId: string };

const PAUSED_SESSION_KEY = 'merkora.pausedSession.v1';
const PAUSED_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

type PausedStudySession = {
  key: string;
  title: string;
  queue: SessionItem[];
  index: number;
  missedIds: SessionItem[];
  savedAt: number;
};

function readPausedSessionMap(now = Date.now()): Record<string, PausedStudySession> {
  try {
    const raw = JSON.parse(localStorage.getItem(PAUSED_SESSION_KEY) || 'null') as Record<string, PausedStudySession> | null;
    if (!raw || typeof raw !== 'object') return {};
    const fresh: Record<string, PausedStudySession> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (
        v &&
        typeof v === 'object' &&
        Array.isArray(v.queue) &&
        v.queue.length > 0 &&
        typeof v.savedAt === 'number' &&
        now - v.savedAt < PAUSED_SESSION_TTL_MS
      ) {
        fresh[k] = v;
      }
    }
    return fresh;
  } catch {
    return {};
  }
}

function writePausedSessionMap(map: Record<string, PausedStudySession>): void {
  try {
    const entries = Object.entries(map).sort((a, b) => b[1].savedAt - a[1].savedAt).slice(0, 20);
    if (!entries.length) localStorage.removeItem(PAUSED_SESSION_KEY);
    else localStorage.setItem(PAUSED_SESSION_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    /* ignore storage errors */
  }
}

function loadPausedSession(key: string): PausedStudySession | null {
  return readPausedSessionMap()[key] ?? null;
}

function savePausedSession(entry: PausedStudySession): void {
  const map = readPausedSessionMap();
  map[entry.key] = entry;
  writePausedSessionMap(map);
}

function clearPausedSession(key: string): void {
  const map = readPausedSessionMap();
  if (!(key in map)) return;
  delete map[key];
  writePausedSessionMap(map);
}

/** Offline comparison fallback for typed answers when no AI key is configured. */
function compareTypedOffline(expected: string, actual: string): { score: Rating; verdict: string; feedback: string } {
  const tokenize = (s: string) => {
    const all = s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const long = all.filter((w) => w.length > 2);
    return long.length ? long : all;
  };
  const expTokens = tokenize(expected);
  const actTokens = tokenize(actual);
  if (!actTokens.length) return { score: 1, verdict: 'Keine Antwort', feedback: 'Schau dir die Musterlösung an und probier es gleich nochmal.' };
  const expFreq = new Map<string, number>();
  for (const w of expTokens) expFreq.set(w, (expFreq.get(w) ?? 0) + 1);
  const actFreq = new Map<string, number>();
  for (const w of actTokens) actFreq.set(w, (actFreq.get(w) ?? 0) + 1);
  let hits = 0;
  for (const [w, needed] of expFreq) {
    hits += Math.min(needed, actFreq.get(w) ?? 0);
  }
  const ratio = expTokens.length ? hits / expTokens.length : 0;
  if (ratio >= 0.7) return { score: 3, verdict: 'Sitzt gut!', feedback: 'Deine Schlüsselbegriffe stimmen mit der Antwort überein.' };
  if (ratio >= 0.35) return { score: 2, verdict: 'Teilweise richtig', feedback: 'Ein paar wichtige Details haben noch gefehlt.' };
  return { score: 1, verdict: 'Noch unsicher', feedback: 'Vergleiche deine Eingabe in Ruhe mit der Lösung unten.' };
}

const SPEECH_RATES = [0.8, 1, 1.25] as const;

function RateChip() {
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

/**
 * Unified cross-deck study round (Prüfung üben, Fach lernen, eigene Sitzungen):
 * includes Type-in answer mode, Pip reactions, leech notices, AI explain/analogy,
 * swipe haptics, cloze deletions, revealable hints (H), inline editing (E), suspend, undo (Z), and WeaknessRecap.
 */
export function StudySession({
  title,
  items,
  onExit,
  nextStep,
  onFinish,
}: {
  title: string;
  items: SessionItem[];
  onExit: () => void;
  nextStep?: { label: string; to: string };
  onFinish?: (doneCount: number) => void;
}) {
  const data = useStore((s) => s.data);
  const { t, l } = useT();
  const canSpeak = useCanSpeak();
  const autoRead = !!data.settings.speechAuto;
  const calmMode = data.settings.experienceMode === 'calm';
  const pipName = data.game.pipName?.trim() || 'Pip';
  const [queue, setQueue] = useState(items);
  const [flipped, setFlipped] = useState(false);
  const [cardKey, setCardKey] = useState(0);
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null);
  const [rateHit, setRateHit] = useState<Rating | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const pendingAdvanceRef = useRef<(() => void) | null>(null);
  const rateHitTimerRef = useRef<number | null>(null);
  const roundStartRef = useRef<number>(Date.now());
  const singleDeckId = useMemo(() => {
    const ids = new Set(items.map((x) => x.deckId));
    return ids.size === 1 ? items[0]?.deckId ?? null : null;
  }, [items]);
  const sessionKey = useMemo(
    () => (singleDeckId ? `deck:${singleDeckId}:${title.trim().toLowerCase()}` : `session:${title.trim().toLowerCase()}`),
    [singleDeckId, title],
  );
  const [resumable, setResumable] = useState<PausedStudySession | null>(() => {
    const saved = loadPausedSession(
      singleDeckId ? `deck:${singleDeckId}:${title.trim().toLowerCase()}` : `session:${title.trim().toLowerCase()}`,
    );
    if (!saved || saved.index <= 0) return null;
    const valid = saved.queue.filter((it) => {
      const dk = data.decks.find((d) => d.id === it.deckId);
      const c = dk?.cards.find((x) => x.id === it.cardId);
      return !!c && !c.suspended;
    });
    return valid.length > 0 ? { ...saved, queue: valid } : null;
  });
  const initialSinglePct = useMemo(() => {
    const d = singleDeckId ? data.decks.find((x) => x.id === singleDeckId) : undefined;
    return d ? masteryPercent(d.cards) : 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [singleDeckId]);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(0);
  const [missed, setMissed] = useState<SessionItem[]>([]);
  const [editing, setEditing] = useState(false);
  const [improving, setImproving] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [cardMoreOpen, setCardMoreOpen] = useState(false);
  const [showConfusable, setShowConfusable] = useState(false);
  const [quickHintOpen, setQuickHintOpen] = useState(false);
  const [quickHintText, setQuickHintText] = useState('');
  const [scratch, setScratch] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [answerMode, setAnswerMode] = useState<AnswerMode>(() => loadPreferredAnswerMode(singleDeckId, true));
  const changeAnswerMode = useCallback(
    (next: AnswerMode) => {
      setAnswerMode(next);
      savePreferredAnswerMode(next, singleDeckId);
    },
    [singleDeckId],
  );
  const [crackedCapsule, setCrackedCapsule] = useState<{ deckId: string; cardId: string; front: string } | null>(null);
  const [mcPick, setMcPick] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [grade, setGrade] = useState<{ score: Rating; verdict: string; feedback: string } | null>(null);
  const [actionRec, setActionRec] = useState<Rating | null>(null);
  const [explain, setExplain] = useState('');
  const [analogy, setAnalogy] = useState('');
  const [busy, setBusy] = useState<'' | 'grade' | 'explain' | 'analogy'>('');
  const [error, setError] = useState('');
  const [leechBanner, setLeechBanner] = useState(false);
  const [mood, setMood] = useState<Mood>('wave');
  const [moodSay, setMoodSay] = useState<string>(() => pipGreeting(new Date().getHours(), items.length, pipName));
  const [liveStreak, setLiveStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [xpFloat, setXpFloat] = useState<{ xp: number; rating: Rating; k: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const runStats = useRef({ streak: 0, bestStreak: 0, misses: 0, firstTry: 0, xpEarned: 0, seen: new Set<string>() });
  const phone = usePhone();
  const [undo, setUndo] = useState<{
    deckId: string;
    cardId: string;
    prevSrs: Card['srs'];
    at: number;
    xp: number;
    queue: SessionItem[];
    done: number;
    missed: SessionItem[];
    runStats: { streak: number; bestStreak: number; misses: number; firstTry: number; xpEarned: number; seen: string[] };
    mood: Mood;
    moodSay: string;
    unburySiblings: { cardId: string; prevBuriedUntil: string | undefined }[];
  } | null>(null);
  const [side, setSide] = useState<AskSide>('front');
  const [seed] = useState(() => Date.now());
  const [zen, setZen] = useState(false);
  useEffect(
    () => () => {
      stopSpeaking();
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
  useEffect(() => {
    if (zen) document.body.dataset.zen = '1';
    else delete document.body.dataset.zen;
    return () => {
      delete document.body.dataset.zen;
    };
  }, [zen]);

  const item = queue[0];
  const deck = item ? data.decks.find((d) => d.id === item.deckId) : undefined;
  const card = deck?.cards.find((c) => c.id === item.cardId);
  const nearCards = useMemo(() => (card && deck ? findConfusableCards(deck.cards, card, 2) : []), [deck, card]);
  const estLeftMin = (() => {
    if (!queue.length) return 0;
    if (done >= 2) {
      const avgSec = Math.max(3, Math.min(90, (Date.now() - roundStartRef.current) / 1000 / done));
      return Math.max(1, Math.ceil((queue.length * avgSec) / 60));
    }
    return estimateStudyMinutes(queue.length, data.reviews);
  })();
  useTrackStudyTime(Boolean(card) && !voiceOpen);

  // Persist in-progress session so learners can resume right where they left off; clear on completion
  useEffect(() => {
    if (queue.length === 0) {
      clearPausedSession(sessionKey);
      return;
    }
    if (done > 0 || missed.length > 0) {
      setResumable(null);
      savePausedSession({
        key: sessionKey,
        title,
        queue,
        index: done,
        missedIds: missed,
        savedAt: Date.now(),
      });
    }
  }, [sessionKey, title, queue, done, missed]);

  // If preferred mode is 'mc' but this session has < 4 cards, softly fall back to 'flip'
  const canMcSession = useMemo(() => {
    if (deck && deck.cards.filter((c) => !c.suspended).length >= 4) return true;
    return items.length >= 4;
  }, [deck, items.length]);
  useEffect(() => {
    if (answerMode === 'mc' && !canMcSession) setAnswerMode('flip');
  }, [answerMode, canMcSession]);

  const adaptive = useMemo(
    () => (answerMode === 'auto' && card ? adaptiveAnswerMode(card, { canMc: canMcSession }) : null),
    [answerMode, card, canMcSession],
  );
  const typeMode = answerMode === 'type' || (answerMode === 'auto' && adaptive?.mode === 'type');
  const mcMode = answerMode === 'mc' || (answerMode === 'auto' && adaptive?.mode === 'mc');
  const activeTransfer = useMemo(
    () => (adaptive?.useTransfer && card?.transferQ && (card.srs.mem?.s ?? card.srs.interval) >= 7 ? card.transferQ : null),
    [adaptive, card],
  );

  const resetCardExtras = () => {
    setFlipped(false);
    setShowHint(false);
    setShowConfusable(false);
    setQuickHintOpen(false);
    setTyped('');
    setMcPick(null);
    setGrade(null);
    setActionRec(null);
    setExplain('');
    setAnalogy('');
    setError('');
    setLeechBanner(false);
  };

  const mcPool = useMemo(() => {
    if (deck && deck.cards.filter((c) => !c.suspended).length >= 4) return deck.cards;
    return items
      .map((it) => data.decks.find((d) => d.id === it.deckId)?.cards.find((c) => c.id === it.cardId))
      .filter((c): c is Card => !!c);
  }, [deck, items, data.decks]);

  const mcChoices = useMemo(() => {
    if (!card || !mcMode || activeTransfer) return null;
    const baseFromBack = asksBack(side, card.id, seed);
    const fromBack = adaptive?.reverseSide ? !baseFromBack : baseFromBack;
    return buildOfflineChoices(card, mcPool, fromBack, seed + card.id.length * 13);
  }, [card, mcMode, activeTransfer, mcPool, side, seed, adaptive?.reverseSide]);

  const pickMc = useCallback(
    (idx: number) => {
      if (!mcChoices || flipped || mcPick !== null || idx < 0 || idx >= mcChoices.options.length) return;
      setMcPick(idx);
      setFlipped(true);
      const ok = idx === mcChoices.correctIdx;
      playUi(ok ? (runStats.current.streak + 1 >= 2 ? 'combo' : 'right') : 'wrong');
    },
    [mcChoices, flipped, mcPick],
  );

  const rate = useCallback(
    (r: Rating, origin?: BurstOrigin) => {
      if (exitTimerRef.current !== null) {
        flushPendingAdvance();
        return;
      }
      if (!card || !deck) return;
      stopSpeaking();
      setRateHit(r);
      if (rateHitTimerRef.current !== null) window.clearTimeout(rateHitTimerRef.current);
      rateHitTimerRef.current = window.setTimeout(() => {
        rateHitTimerRef.current = null;
        setRateHit(null);
      }, 80);

      const now = Date.now();
      const due = card.srs.due <= now;
      const nextSrs = due ? schedule(card.srs, r, now) : null;
      const at = due ? reviewCard(deck.id, card.id, r) : logReview(deck.id, card.id, r);

      // Automatic sibling separation: bury siblings for today so related cloze/occlusion cards don't appear back-to-back
      const siblingIdsToSkip = new Set<string>();
      const unburySiblings: { cardId: string; prevBuriedUntil: string | undefined }[] = [];
      if (card.siblingGroup) {
        const today = dayKey(now);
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
      const prevRunStatsSnapshot = {
        streak: runStats.current.streak,
        bestStreak: runStats.current.bestStreak,
        misses: runStats.current.misses,
        firstTry: runStats.current.firstTry,
        xpEarned: runStats.current.xpEarned,
        seen: [...runStats.current.seen],
      };
      setUndo({
        deckId: deck.id,
        cardId: card.id,
        prevSrs: card.srs,
        at,
        xp,
        queue,
        done,
        missed,
        runStats: prevRunStatsSnapshot,
        mood,
        moodSay,
        unburySiblings,
      });
      recordAnswerStudyTime();

      const cardKeyId = `${deck.id}:${card.id}`;
      const isFirstSeen = !runStats.current.seen.has(cardKeyId);
      runStats.current.seen.add(cardKeyId);

      // Highlight "Liebes Zukunfts-Ich" Aha!-Zeitkapsel when a card with lapses finally gets rated Gut/Einfach
      if (r >= 3 && card.srs.lapses >= 1 && !getVoiceCapsule(card.id) && canRecordVoiceCapsule()) {
        setCrackedCapsule({
          deckId: deck.id,
          cardId: card.id,
          front: cleanCardText(card.front).slice(0, 68),
        });
      }

      const isAgain = r === 1;
      const hadMissed = missed.some((x) => x.deckId === deck.id && x.cardId === card.id);
      if (isAgain) {
        if (!hadMissed) setMissed((m) => [...m, { deckId: deck.id, cardId: card.id }]);
        runStats.current.streak = 0;
        runStats.current.misses += 1;
        const afterCard = getState().data.decks.find((d) => d.id === deck.id)?.cards.find((c) => c.id === card.id);
        if (afterCard && becomesLeech(card, afterCard)) setLeechBanner(true);
      } else {
        if (!hadMissed && isFirstSeen && r >= 3) runStats.current.firstTry += 1;
        runStats.current.streak = r >= 3 ? runStats.current.streak + 1 : 0;
        runStats.current.bestStreak = Math.max(runStats.current.bestStreak, runStats.current.streak);
        runStats.current.misses = 0;
      }

      const hitGoalNow = prevTodayXp < goal && prevTodayXp + xp >= goal;
      const hitStreakMilestone = r >= 3 && runStats.current.streak > 0 && runStats.current.streak % 10 === 0;
      if (hitGoalNow || hitStreakMilestone) {
        emitBurst(origin ?? stageRef.current, hitStreakMilestone ? 'combo' : 'sparks');
      }

      runStats.current.xpEarned += xp;
      setLiveStreak(runStats.current.streak);
      setBestStreak(runStats.current.bestStreak);
      setXpEarned(runStats.current.xpEarned);
      playUi(isAgain ? 'wrong' : runStats.current.streak >= 2 ? 'combo' : 'right');

      // Re-queue learning/relearning cards whose next due step is <= 60 min (matching LearnTab.tsx)
      const comesBack = isAgain || (due && nextSrs !== null && nextSrs.due - now <= 60 * 60 * 1000);
      const nextQueue = (comesBack ? [...queue.slice(1), queue[0]] : queue.slice(1)).filter(
        (x) => !(x.deckId === deck.id && siblingIdsToSkip.has(x.cardId)),
      );
      const nextDone = comesBack ? done : done + 1;
      const remaining = nextQueue.length;
      const say = pipReaction({
        rating: r,
        streak: runStats.current.streak,
        misses: runStats.current.misses,
        lapses: card.srs.lapses ?? 0,
        done: nextDone,
        remaining,
        total: nextDone + remaining,
        pipName,
      });
      setMood(isAgain ? 'wave' : r >= 3 ? (runStats.current.streak >= 5 ? 'cheer' : 'happy') : 'idle');
      setMoodSay(say ?? '');

      const applyAdvance = () => {
        setExitDir(null);
        setCardKey((k) => k + 1);
        setQueue(nextQueue);
        if (!comesBack) {
          setDone(nextDone);
          if (remaining === 0) onFinish?.(nextDone);
        }
        resetCardExtras();
      };

      const skipMotion =
        typeof document !== 'undefined' &&
        (document.documentElement.classList.contains('no-anim') ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

      if (skipMotion) {
        applyAdvance();
      } else {
        setExitDir(isAgain ? 'left' : 'right');
        pendingAdvanceRef.current = applyAdvance;
        exitTimerRef.current = window.setTimeout(() => {
          exitTimerRef.current = null;
          const fn = pendingAdvanceRef.current;
          pendingAdvanceRef.current = null;
          fn?.();
        }, 110);
      }
    },
    [card, deck, data, queue, done, missed, mood, moodSay, pipName, onFinish, flushPendingAdvance],
  );
  const swipeProps = useSwipe(phone && flipped && !editing && !scratch && !typeMode, rate);

  const takeBack = useCallback(() => {
    if (!undo) return;
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    pendingAdvanceRef.current = null;
    setExitDir(null);
    setCardKey((k) => k + 1);
    undoReview(undo.deckId, undo.cardId, undo.prevSrs, undo.at, undo.xp);
    if (undo.unburySiblings.length > 0) {
      const prevMap = new Map(undo.unburySiblings.map((u) => [u.cardId, u.prevBuriedUntil]));
      updateDeck(undo.deckId, (d) => ({
        cards: d.cards.map((c) => (prevMap.has(c.id) ? { ...c, buriedUntil: prevMap.get(c.id) } : c)),
      }));
    }
    runStats.current = { ...undo.runStats, seen: new Set(undo.runStats.seen) };
    setLiveStreak(undo.runStats.streak);
    setBestStreak(undo.runStats.bestStreak);
    setXpEarned(undo.runStats.xpEarned);
    setMissed(undo.missed);
    setMood(undo.mood);
    setMoodSay(undo.moodSay);
    setQueue(undo.queue);
    setDone(undo.done);
    resetCardExtras();
    setUndo(null);
  }, [undo]);

  const buryCurrent = useCallback(() => {
    if (!card || !deck) return;
    flushPendingAdvance();
    setCardMoreOpen(false);
    buryCardToday(deck.id, card.id);
    setQueue((q) => q.slice(1));
    setCardKey((k) => k + 1);
    resetCardExtras();
    notify('Karte für heute übersprungen – kommt morgen wieder.');
  }, [card, deck, flushPendingAdvance]);

  const suspendCurrent = useCallback(() => {
    if (!card || !deck) return;
    flushPendingAdvance();
    setCardMoreOpen(false);
    undoable('Karte pausiert', () => toggleSuspendCard(deck.id, card.id));
    setQueue((q) => q.slice(1));
    setCardKey((k) => k + 1);
    resetCardExtras();
  }, [card, deck, flushPendingAdvance]);

  const undoBtn = undo && (
    <button type="button" className="btn ghost sm undo-btn" onClick={takeBack} title={l('Letzte Bewertung zurücknehmen (Taste Z)', 'Undo last rating (Key Z)', 'Annuler (Z)')}>
      ↶ {l('Rückgängig', 'Undo', 'Annuler')}
    </button>
  );

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (editing || scratch || showHelp || improving || voiceOpen) return;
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
      else if ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey && !e.metaKey && !e.altKey) takeBack();
      else if ((e.key === 'm' || e.key === 'M') && card && deck && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleMark(deck.id, card.id);
      } else if ((e.key === 'b' || e.key === 'B') && card && deck && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        buryCurrent();
      } else if ((e.key === 'h' || e.key === 'H') && card?.hint && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setShowHint((v) => !v);
      } else if ((e.key === 'e' || e.key === 'E') && card && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setEditing(true);
      } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setZen((v) => !v);
      } else if (e.key === '?') {
        e.preventDefault();
        setShowHelp((v) => !v);
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [card, deck, flipped, typeMode, rate, pickMc, mcMode, mcChoices, mcPick, takeBack, buryCurrent, flushPendingAdvance, editing, scratch, showHelp, improving, voiceOpen]);

  const head = (
    <div className="session-head">
      <div className="session-head-main">
        <b className="session-title">{title}</b>
        <span className="session-count">
          {done} / {done + queue.length}
        </span>
        {estLeftMin > 0 && queue.length > 0 && (
          <span className="learn-eta-pill" title={l('Geschätzte Restzeit anhand deines aktuellen Tempos', 'Estimated time left based on your pace', 'Temps restant estimé')}>
            ~{estLeftMin} {l('Min. übrig', 'min left', 'min rest.')}
          </span>
        )}
        {liveStreak >= 2 && (
          <span key={`ss-${liveStreak}`} className="lesson-streak-pill" title="Serie in Folge">
            🔥 {liveStreak}×
          </span>
        )}
        {xpEarned > 0 && <span className="lesson-xp-pill">+{xpEarned} XP</span>}
      </div>
      <div className="session-head-actions">
        {undoBtn}
        <FocusButton />
        <button
          type="button"
          className={`btn ghost sm${zen ? ' on' : ''}`}
          aria-pressed={zen}
          title={l('Ablenkungsfreier Zen-Modus (Taste F)', 'Distraction-free Zen mode (Key F)', 'Mode Zen sans distraction (F)')}
          onClick={() => setZen((v) => !v)}
        >
          {zen ? l('Zen AN', 'Zen ON', 'Zen ON') : 'Zen'}
        </button>
        <button type="button" className="icon-btn" aria-label={l('Runde beenden', 'Exit session', 'Quitter')} onClick={onExit}>
          <IconClose size={18} />
        </button>
      </div>
    </div>
  );

  if (voiceOpen && deck) {
    const voiceIds = queue.filter((x) => x.deckId === deck.id).map((x) => x.cardId);
    return (
      <VoiceStudyMode
        deck={deck}
        cardIds={voiceIds.length ? voiceIds : [deck.cards[0]?.id].filter((x): x is string => !!x)}
        mode="due"
        onClose={() => setVoiceOpen(false)}
      />
    );
  }

  if (!card || !deck) {
    const missedCards = missed
      .map((m) => {
        const d = data.decks.find((x) => x.id === m.deckId);
        const c = d?.cards.find((x) => x.id === m.cardId);
        return d && c ? { item: m, deck: d, card: c } : null;
      })
      .filter((x): x is { item: SessionItem; deck: typeof data.decks[number]; card: Card } => !!x);

    const nextDueDeck = data.decks
      .filter((d) => !d.archived && dueCards(d).length > 0)
      .sort((a, b) => dueCards(b).length - dueCards(a).length)[0];
    const nextDueCount = nextDueDeck ? dueCards(nextDueDeck).length : 0;
    const activeSkill = (data.skills ?? []).find((s) => {
      if (s.status !== 'active') return false;
      const p = skillProgress(s);
      return p.total === 0 || p.done < p.total;
    });

    const endStats = computeCardSessionStats(done, runStats.current.firstTry, bestStreak, xpEarned);
    const singleDeck = singleDeckId ? data.decks.find((x) => x.id === singleDeckId) : undefined;
    const singlePct = singleDeck ? masteryPercent(singleDeck.cards) : null;
    const plantLeveledUp = singlePct !== null && done > 0 && plantStage(singlePct) > plantStage(initialSinglePct);
    const todayXpVal = xpToday(data);
    const dailyGoalVal = data.game.dailyGoal;
    const goalLine =
      todayXpVal >= dailyGoalVal
        ? `Tagesziel erreicht (${todayXpVal}/${dailyGoalVal} XP)`
        : `Tagesziel: ${todayXpVal}/${dailyGoalVal} XP`;
    const aquaLine = nextAquaHint(data);

    return (
      <div className="panel session">
        {head}
        <div className="empty">
          {done > 0 && !calmMode && <Confetti count={40} />}
          <div className="row-gap center" style={{ alignItems: 'flex-end', gap: 16 }}>
            <Mascot who="pip" mood={done ? 'cheer' : 'wave'} size={76} />
            {singlePct !== null && done > 0 && (
              <div className={plantLeveledUp ? 'plant-grow' : undefined} title={`${PLANT_NAMES[plantStage(singlePct)]} · ${singlePct} % beherrscht`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Plant pct={singlePct} size={48} />
                <small className="muted" style={{ fontSize: 11 }}>
                  {plantLeveledUp ? `${PLANT_NAMES[plantStage(singlePct)]}!` : `${singlePct} %`}
                </small>
              </div>
            )}
          </div>
          <b>
            {done
              ? l(`Geschafft! ${done} ${done === 1 ? 'Karte' : 'Karten'} wiederholt.`, `Done! Reviewed ${done} ${done === 1 ? 'card' : 'cards'}.`, `Terminé ! ${done} carte(s) révisée(s).`)
              : l('Keine Karten in dieser Runde.', 'No cards in this session.', 'Aucune carte dans cette session.')}
          </b>
          {done > 0 && (
            <p className="muted small" style={{ margin: '2px 0 6px' }}>
              {goalLine} · {aquaLine}
            </p>
          )}
          {done > 0 && (
            <div className="lesson-end-stats learn-end-stats">
              <div className="lesson-stat-tile">
                <small>{l('Auf Anhieb', 'First try', 'Du 1er coup')}</small>
                <b>
                  {endStats.firstTry}/{endStats.done}
                </b>
                <span>{endStats.accuracyPct} %</span>
              </div>
              <div className="lesson-stat-tile xp">
                <small>{l('Verdiente XP', 'XP earned', 'XP gagnés')}</small>
                <b>+{endStats.xpEarned} XP</b>
                <span>{l('Im Lernplan gesichert', 'Saved in study plan', 'Planifié')}</span>
              </div>
              <div className={`lesson-stat-tile${endStats.bestStreak >= 2 ? ' streak' : ''}`}>
                <small>{l('Beste Serie', 'Best streak', 'Meilleure série')}</small>
                <b>
                  {endStats.bestStreak >= 2 ? '🔥 ' : ''}
                  {endStats.bestStreak}×
                </b>
                <span>{l('in Folge', 'in a row', 'de suite')}</span>
              </div>
            </div>
          )}
          {missedCards.length > 0 && (
            <WeaknessRecap
              items={missedCards.map((x) => ({ deck: x.deck, card: x.card }))}
              retryLabel={l(`Diese ${missedCards.length} nochmal üben`, `Retry these ${missedCards.length}`, `Revoir ces ${missedCards.length} cartes`)}
              onRetryAll={() => {
                setQueue(missedCards.map((x) => x.item));
                setDone(0);
                setMissed([]);
                runStats.current = { streak: 0, bestStreak: 0, misses: 0, firstTry: 0, xpEarned: 0, seen: new Set<string>() };
                setLiveStreak(0);
                setBestStreak(0);
                setXpEarned(0);
                resetCardExtras();
                setUndo(null);
              }}
            />
          )}
          <div className="session-next-row">
            {nextStep ? (
              <>
                <Link to={nextStep.to} className="btn primary" onClick={onExit}>
                  <IconPlay size={14} /> {l('Weiter im Tagesplan:', 'Next in daily plan:', 'Suite du programme :')} {nextStep.label}
                </Link>
                <button type="button" className="btn outline" onClick={onExit}>
                  {l('Zurück zu Start', 'Back to Home', 'Retour à l’accueil')}
                </button>
              </>
            ) : (
              <button type="button" className="btn primary" onClick={onExit}>
                {t('act.done')}
              </button>
            )}
            {nextDueDeck && (
              <Link to={deckUrl(data, nextDueDeck, 'learn')} className="btn outline" onClick={onExit}>
                <IconPlay size={14} /> {l('Nächstes Deck:', 'Next deck:', 'Paquet suivant :')} {nextDueDeck.name} ({nextDueCount})
              </Link>
            )}
            {!nextStep && activeSkill && (
              <Link to={`/skills/${activeSkill.id}`} className="btn ghost" onClick={onExit}>
                <IconPractice size={14} /> {l(`Weiter bei „${activeSkill.title}“`, `Continue “${activeSkill.title}”`, `Continuer « ${activeSkill.title} »`)}
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const look = lookOf(deck, card);
  const baseFromBack = asksBack(side, card.id, seed);
  const fromBack = adaptive?.reverseSide ? !baseFromBack : baseFromBack;
  const upcomingExamMs = nextExamAt(data, deck.id);
  const adaptiveBadgeText =
    adaptive && adaptive.mode === 'mc' && !mcChoices ? 'Auto · Neu → Aufdecken' : adaptive?.badge;
  const qLang = fromBack ? deck.backLang : deck.frontLang;
  const aLang = fromBack ? deck.frontLang : deck.backLang;
  const resolvedQLang = qLang && VALID_SPEECH_LANGS.has(qLang) ? (qLang as SpeechLang) : undefined;
  const resolvedALang = aLang && VALID_SPEECH_LANGS.has(aLang) ? (aLang as SpeechLang) : undefined;
  const qa = sidesFor(card, fromBack);
  const qHasCloze = hasCloze(qa.question);
  const aHasCloze = hasCloze(qa.answer);
  const displayQ = qHasCloze ? renderClozeQuestion(qa.question, card.html) : qa.question;
  const displayA = aHasCloze
    ? renderClozeAnswer(qa.answer, card.html)
    : qHasCloze
      ? `${renderClozeAnswer(qa.question, card.html)}${qa.answer.trim() ? (card.html ? '<br><br>' : '\n\n') + qa.answer : ''}`
      : qa.answer;
  const say = (t: string) => (card.html ? htmlSpeech(t) : t);
  const plain = (t: string) => (card.html ? htmlToText(t) : t);
  const currentCardId = card.id;
  const frontSpeech = say(displayQ);
  const backSpeech = say(displayA);
  useEffect(() => {
    if (!autoRead || !canSpeak || !currentCardId) return;
    stopSpeaking();
    const txt = flipped ? backSpeech : frontSpeech;
    const langOverride = flipped ? resolvedALang : resolvedQLang;
    if (txt) speak(txt, undefined, langOverride ? { lang: langOverride } : undefined);
    return () => {
      stopSpeaking();
    };
  }, [autoRead, canSpeak, currentCardId, flipped, frontSpeech, backSpeech, resolvedQLang, resolvedALang]);
  const preview = (r: Rating) => {
    if (card.srs.due > Date.now()) return `${l('Taste', 'Key', 'Touche')} ${r}`;
    const now = Date.now();
    return formatDelay(capForExam(schedule(card.srs, r, now), nextExamAt(data, deck.id, now), now).due - now);
  };

  const checkTyped = async () => {
    if (!typed.trim()) {
      setFlipped(true);
      return;
    }
    if (!hasKey('chat')) {
      setGrade(compareTypedOffline(plain(qa.answer), typed));
      setFlipped(true);
      return;
    }
    setBusy('grade');
    setError('');
    try {
      const res = await gradeAnswer(plain(qa.question), plain(qa.answer), typed);
      const score = Math.max(1, Math.min(4, Math.round(res.score))) as Rating;
      setGrade({ ...res, score });
      setFlipped(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  const doAnalogy = async () => {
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

  const doExplain = async () => {
    setBusy('explain');
    setError('');
    try {
      setExplain(await explainCard(plain(qa.question), plain(qa.answer)));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="panel session">
      <PhoneFullscreen on={phone} />
      {head}
      <span className="bar session-bar">
        <i style={{ width: `${(done / Math.max(1, done + queue.length)) * 100}%` }} />
      </span>
      {resumable && done === 0 && (
        <div className="learn-resume-banner" role="region" aria-label={l('Pausierte Lernrunde', 'Paused study round', 'Session en pause')}>
          <div className="learn-resume-copy">
            <b>
              {l('Pausierte Runde fortsetzen', 'Resume paused round', 'Reprendre la session')}
            </b>
            <small className="muted">
              {l(
                `Karte ${Math.min(resumable.index + 1, resumable.index + resumable.queue.length)}/${resumable.index + resumable.queue.length} · noch ${resumable.queue.length} offen`,
                `Card ${Math.min(resumable.index + 1, resumable.index + resumable.queue.length)}/${resumable.index + resumable.queue.length} · ${resumable.queue.length} left`,
                `Carte ${Math.min(resumable.index + 1, resumable.index + resumable.queue.length)}/${resumable.index + resumable.queue.length} · ${resumable.queue.length} restantes`,
              )}
            </small>
          </div>
          <div className="row-gap">
            <button
              type="button"
              className="btn primary sm"
              onClick={() => {
                flushPendingAdvance();
                setQueue(resumable.queue);
                setDone(resumable.index);
                setMissed(resumable.missedIds);
                setCardKey((k) => k + 1);
                resetCardExtras();
                setResumable(null);
              }}
            >
              <IconPlay size={13} /> {l('Fortsetzen', 'Resume', 'Reprendre')}
            </button>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                clearPausedSession(sessionKey);
                setResumable(null);
              }}
            >
              {l('Neu starten', 'Start fresh', 'Recommencer')}
            </button>
          </div>
        </div>
      )}
      <div className="session-toolbar">
        <div className="session-toolbar-left">
          <small className="muted session-deck-name" title={deck.name}>{deck.name}</small>
          <div className="seg ask-side compact" role="radiogroup" aria-label="Was wird gefragt?">
            {ASK_SIDES.map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={side === o.id} className={side === o.id ? 'on' : ''} title={o.hint} onClick={() => setSide(o.id)}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
        <div className="session-toolbar-tools">
          {canSpeak && (
            <button
              type="button"
              className={`btn ghost sm${autoRead ? ' on' : ''}`}
              aria-pressed={autoRead}
              title={l('Karten beim Lernen automatisch vorlesen', 'Auto-read flashcards aloud', 'Lecture auto des cartes')}
              onClick={() => {
                const next = !autoRead;
                if (!next) stopSpeaking();
                setSettings({ speechAuto: next });
              }}
            >
              {autoRead ? <IconSpeaker size={14} /> : <IconSpeakerOff size={14} />}
              <span>{l('Auto-Ton', 'Auto-speak', 'Audio auto')}</span>
            </button>
          )}
          <button
            type="button"
            className="icon-btn sm"
            title={l('Freihändiger Audio-Modus', 'Hands-free audio mode', 'Mode audio')}
            aria-label={l('Audio-Modus starten', 'Start audio mode', 'Démarrer le mode audio')}
            onClick={() => setVoiceOpen(true)}
          >
            <IconMic size={15} />
          </button>
          <button type="button" className="icon-btn sm" title={l('Schmierblatt & Notizblock', 'Scratchpad & Notes', 'Brouillon & Bloc-notes')} aria-label={l('Schmierblatt & Notizblock öffnen', 'Open scratchpad & notes', 'Ouvrir brouillon & bloc-notes')} onClick={() => setScratch(true)}>
            <IconNote size={15} />
          </button>
          <div className="deck-more-wrap">
            <button
              type="button"
              className={`icon-btn sm${cardMoreOpen ? ' on' : ''}`}
              title={l('Heute überspringen (B) oder pausieren', 'Skip today (B) or suspend', 'Passer aujourd’hui (B) ou suspendre')}
              aria-label={l('Karten-Optionen', 'Card options', 'Options de carte')}
              aria-expanded={cardMoreOpen}
              aria-haspopup="menu"
              onClick={() => setCardMoreOpen((v) => !v)}
            >
              <IconMore size={15} />
            </button>
            {cardMoreOpen && (
              <PortalMenu className="card-more-menu" align="right" onClose={() => setCardMoreOpen(false)}>
                <button type="button" role="menuitem" onClick={buryCurrent}>
                  <IconPlay size={14} /> {l('Heute überspringen (B)', 'Skip today (B)', 'Passer aujourd’hui (B)')}
                </button>
                <button type="button" role="menuitem" onClick={suspendCurrent}>
                  <IconPause size={14} /> {l('Dauerhaft pausieren', 'Suspend card', 'Suspendre')}
                </button>
              </PortalMenu>
            )}
          </div>
          <button type="button" className="icon-btn sm" title={l('Tastenkürzel (?)', 'Keyboard shortcuts (?)', 'Raccourcis (?)')} aria-label={l('Tastenkürzel', 'Shortcuts', 'Raccourcis')} onClick={() => setShowHelp(true)}>
            <IconHelp size={15} />
          </button>
          <button type="button" className="btn ghost sm" onClick={() => setEditing(true)} title={l('Karte direkt bearbeiten (Taste E)', 'Edit card (Key E)', 'Modifier (E)')}>
            <IconEdit size={13} /> {t('act.edit')}
          </button>
        </div>
      </div>
      {(leechBanner || isLeech(card)) && (
        <div className="leech-hint" role="status">
          <span>Problemkarte ({card.srs.lapses}× vergessen) – eine Eselsbrücke oder Vereinfachung hilft hier oft sofort.</span>
          <button type="button" className="btn outline sm" onClick={() => setImproving(true)}>
            Karte verbessern
          </button>
        </div>
      )}
      <Mascot className="learn-mascot" who="pip" mood={mood} pulse={done + queue.length} size={56} say={moodSay || undefined} />
      {crackedCapsule && (
        <CrackedLapseCapsulePrompt
          deckId={crackedCapsule.deckId}
          cardId={crackedCapsule.cardId}
          frontPreview={crackedCapsule.front}
          onClose={() => setCrackedCapsule(null)}
        />
      )}
      <div ref={stageRef} className={`fc-stage${liveStreak >= 5 ? ' is-fire' : liveStreak >= 3 ? ' is-hot' : ''}`}>
        {xpFloat && (
          <span key={xpFloat.k} className={`fc-xp-float r-${xpFloat.rating}`} aria-hidden="true">
            +{xpFloat.xp} XP
          </span>
        )}
        <div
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
          {activeTransfer
            ? activeTransfer.kind === 'spot_error'
              ? 'Transfer · Finde den Fehler'
              : 'Transfer · Anwendung'
            : l('Frage', 'Question', 'Question')}{' '}
          {adaptive && adaptiveBadgeText && (
            <span className="badge" style={{ marginLeft: 4, fontSize: 11, fontWeight: 600 }} title={adaptive.reason}>
              ✨ {adaptiveBadgeText}
            </span>
          )}{' '}
          <SpeakButton text={activeTransfer ? activeTransfer.q : say(displayQ)} lang={qLang} label={l('Frage vorlesen', 'Read question', 'Lire la question')} className="icon-btn fc-speak" />
          <RateChip />
        </small>
        {activeTransfer ? (
          <div className="fc-front transfer-q">
            <Markdown text={activeTransfer.q} />
          </div>
        ) : (
          <CardContent text={displayQ} html={card.html || qHasCloze} look={look} className="fc-front" />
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
        {card.hint && !flipped && (
          <div className="fc-clue" onClick={(e) => e.stopPropagation()}>
            {showHint ? (
              <div className="fc-clue-box">
                <IconBulb size={14} /> <b>Hinweis:</b> {card.hint}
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
              {activeTransfer ? 'Transfer-Lösung' : l('Antwort', 'Answer', 'Réponse')}{' '}
              <SpeakButton text={activeTransfer ? activeTransfer.a : say(displayA)} lang={aLang} label={l('Antwort vorlesen', 'Read answer', 'Lire la réponse')} className="icon-btn fc-speak" />
              <RateChip />
            </small>
            {activeTransfer ? (
              <div className="fc-back">
                <Markdown text={activeTransfer.a} />
              </div>
            ) : (
              <CardContent text={displayA} html={card.html || qHasCloze || aHasCloze} look={look} className="fc-back" />
            )}
            {card.hint && !quickHintOpen && (
              <div className="fc-clue-box after">
                <IconBulb size={13} /> <b>Hinweis:</b> {card.hint}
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
                  {pdfFiles(deck.files).length > 0 && resolveCardPage(card, deck.source) && (
                    <button type="button" className="source-ref-chip" onClick={() => setSourceOpen(true)}>
                      <IconDoc size={13} /> S. {resolveCardPage(card, deck.source)} · {l('Im Skript zeigen', 'Show in source', 'Voir la source')}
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
        {!flipped && (
          <span className="fc-hint">
            {phone
              ? l('Tippen zum Umdrehen – danach wischen: ← Nochmal, Gut →', 'Tap to flip – then swipe: ← Again, Good →', 'Toucher pour retourner · glisser ← / →')
              : l('Klicken oder Leertaste zum Umdrehen', 'Click or press Space to flip', 'Cliquer ou Espace pour retourner')}
          </span>
        )}
        </div>
      </div>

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
              <Mascot mood={mcPick === mcChoices.correctIdx ? (liveStreak + 1 >= 2 ? 'cheer' : 'happy') : 'think'} size={38} />
              <div className="tf-copy min0 grow">
                <b>{mcPick === mcChoices.correctIdx ? (liveStreak + 1 >= 2 ? `🔥 ${liveStreak + 1}× Serie!` : 'Richtig!') : 'Noch nicht ganz'}</b>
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
            rows={2}
            placeholder="Schreib deine Antwort …"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                void checkTyped();
              }
            }}
          />
          <div className="row-gap">
            <button type="button" className="btn primary" onClick={() => void checkTyped()} disabled={busy === 'grade'}>
              {hasKey('chat') ? <IconSparkle size={15} /> : null} {busy === 'grade' ? 'Wird bewertet …' : 'Antwort prüfen'}
            </button>
            {hasKey('chat') && (
              <button
                type="button"
                className="btn outline"
                onClick={() => {
                  setGrade(compareTypedOffline(plain(qa.answer), typed));
                  setFlipped(true);
                }}
              >
                Wortvergleich
              </button>
            )}
            <button type="button" className="btn ghost" onClick={() => setFlipped(true)}>
              Nur zeigen
            </button>
          </div>
        </div>
      )}

      {grade && (
        <div className={`grade g${grade.score}`}>
          <b>{grade.verdict}</b>
          <p>{grade.feedback}</p>
          {typed.trim() && (() => {
            const diff = typedAnswerDiff(plain(qa.answer), typed);
            if (!diff.tokens.length) return null;
            return (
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
            );
          })()}
        </div>
      )}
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
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {flipped ? (
        <>
          <div className="rate-row">
            {RATINGS.map((r) => {
              const isRec = (grade && grade.score === r.value) || actionRec === r.value;
              const rLabel = r.value === 1 ? t('srs.again') : r.value === 2 ? t('srs.hard') : r.value === 3 ? t('srs.good') : t('srs.easy');
              return (
                <button type="button" key={r.value} className={`rate rate-btn ${r.cls} ${isRec ? 'suggested' : ''}${rateHit === r.value ? ' rate-hit' : ''}`} onClick={(e) => rate(r.value, e)}>
                  <b>
                    {rLabel}
                    <span className="kbd-hint" aria-hidden="true">{r.value}</span>
                  </b>
                  <small>{actionRec === r.value ? l('Praxis ✓', 'Practice ✓', 'Pratique ✓') : preview(r.value)}</small>
                </button>
              );
            })}
          </div>
          {hasKey('chat') && (
            <div className="row-gap center">
              {!analogy && (
                <button type="button" className="btn ghost sm" onClick={() => void doAnalogy()} disabled={busy === 'analogy'}>
                  <IconBulb size={14} /> {busy === 'analogy' ? l('Analogie …', 'Analogy …', 'Analogie …') : l('Alltagsanalogie', 'Analogy', 'Analogie')}
                </button>
              )}
              {!explain && (
                <button type="button" className="btn ghost sm" onClick={() => void doExplain()} disabled={busy === 'explain'}>
                  <IconSparkle size={14} /> {busy === 'explain' ? l('Erklärung …', 'Explaining …', 'Explication …') : l('Einfacher erklären', 'Explain simpler', 'Expliquer plus simplement')}
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="learn-action-bar">
          {!typeMode && (!mcMode || !mcChoices) && (
            <button type="button" className="btn primary" onClick={() => setFlipped(true)}>
              {l('Antwort zeigen', 'Show answer', 'Voir la réponse')}
              <span className="kbd-hint" aria-hidden="true">{l('Leertaste', 'Space', 'Espace')}</span>
            </button>
          )}
          <div className="seg compact learn-mode-bar" role="radiogroup" aria-label={l('Antwortmodus', 'Answer mode', 'Mode de réponse')}>
            <button
              type="button"
              role="radio"
              aria-checked={answerMode === 'auto'}
              className={answerMode === 'auto' ? 'on' : ''}
              title={l(
                'Automatische Schwierigkeits-Stufen: Neu → Auswahl, Festigen → Tippen/Lückentext, Reif → Transfer oder Umgedreht',
                'Adaptive difficulty: New → Choices, Consolidate → Type/Cloze, Mature → Transfer or Reversed',
                'Difficulté adaptative : Nouveau → Choix, Consolider → Saisir, Maîtrisé → Transfert',
              )}
              onClick={() => changeAnswerMode('auto')}
            >
              Auto (adaptiv)
            </button>
            <button type="button" role="radio" aria-checked={answerMode === 'flip'} className={answerMode === 'flip' ? 'on' : ''} onClick={() => changeAnswerMode('flip')}>
              {l('Umdrehen', 'Flip', 'Retourner')}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={answerMode === 'mc'}
              className={answerMode === 'mc' ? 'on' : ''}
              disabled={mcPool.filter((c) => !c.suspended).length < 4}
              title={mcPool.filter((c) => !c.suspended).length >= 4 ? l('4 Antwort-Optionen offline aus diesem Deck (Tasten 1–4)', '4 offline choices from this deck (Keys 1–4)', '4 choix hors ligne') : l('Mindestens 4 Karten nötig', 'Needs at least 4 cards', 'Au moins 4 cartes')}
              onClick={() => changeAnswerMode('mc')}
            >
              Multiple Choice
            </button>
            <button type="button" role="radio" aria-checked={answerMode === 'type'} className={answerMode === 'type' ? 'on' : ''} onClick={() => changeAnswerMode('type')}>
              {l('Eintippen', 'Type answer', 'Saisir')}
            </button>
          </div>
        </div>
      )}

      {editing && <CardEditor deck={deck} card={card} onClose={() => setEditing(false)} />}
      {improving && <ImproveCardDialog deck={deck} card={card} onClose={() => (setImproving(false), setLeechBanner(false))} />}
      {scratch && <DrawPad scratchMode onClose={() => setScratch(false)} />}
      {sourceOpen && resolveCardPage(card, deck.source) && (
        <PdfSourceDrawer
          deck={deck}
          page={resolveCardPage(card, deck.source)!}
          fileId={card.sourceRef?.fileId}
          excerpt={card.sourceRef?.excerpt}
          onClose={() => setSourceOpen(false)}
        />
      )}
      {showHelp && (
        <Modal title="Tastenkürzel in der Lernrunde" onClose={() => setShowHelp(false)}>
          <div className="shortcuts-list">
            <kbd>Leertaste / Enter</kbd> <span>Karte umdrehen</span>
            <kbd>1</kbd> <span>Nochmal</span>
            <kbd>2</kbd> <span>Schwer</span>
            <kbd>3</kbd> <span>Gut</span>
            <kbd>4</kbd> <span>Einfach</span>
            <kbd>B</kbd> <span>Heute überspringen (kommt morgen wieder)</span>
            <kbd>M</kbd> <span>Karte markieren (★)</span>
            <kbd>H</kbd> <span>Hinweis ein-/ausblenden</span>
            <kbd>E</kbd> <span>Aktuelle Karte bearbeiten</span>
            <kbd>F</kbd> <span>Fokus-/Zen-Modus umschalten</span>
            <kbd>Z</kbd> <span>Letzte Bewertung rückgängig machen</span>
            <kbd>?</kbd> <span>Diese Hilfe öffnen</span>
          </div>
        </Modal>
      )}
    </div>
  );
}

/** Weakest cards first: due, then new/learning, then by ease. */
export function weakestFirst(items: (SessionItem & { due: number; ease: number; learned: boolean })[], now = Date.now()) {
  return [...items]
    .sort((a, b) => Number(b.due <= now) - Number(a.due <= now) || Number(a.learned) - Number(b.learned) || a.ease - b.ease)
    .map(({ deckId, cardId }) => ({ deckId, cardId }));
}
