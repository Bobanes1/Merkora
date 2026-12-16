import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSwipe } from './useSwipe';
import { ASK_SIDES, asksBack, sidesFor, type AskSide } from '../lib/askSide';
import { stopSpeaking, speak, useCanSpeak } from '../lib/speech';
import { htmlSpeech } from '../lib/speechText';
import { useT } from '../lib/i18n';
import { SpeakButton } from './SpeakButton';
import { usePhone } from '../lib/phone';
import { PhoneFullscreen } from '../pages/tabs/LearnTab';
import { CardEditor } from '../pages/tabs/CardsTab';
import { ActionCardEmbed } from './ActionCardEmbed';
import { MarkButton } from './MarkButton';
import { DrawPad } from './DrawPad';
import { Confetti, Mascot, praise, type Mood } from './Mascot';
import { Markdown } from './Markdown';
import { Modal } from './Modal';
import { StoryExplainView } from './StoryExplainView';
import { WeaknessRecap } from './WeaknessRecap';
import { explainCard, gradeAnswer, hasKey, quickAnalogy } from '../lib/ai';
import { becomesLeech, isLeech } from '../lib/cardLinks';
import { capForExam, nextExamAt } from '../lib/exams';
import { hasCloze, renderClozeAnswer, renderClozeQuestion, typedAnswerDiff } from '../lib/deckTools';
import { RATINGS, formatDelay, schedule, type Rating } from '../lib/srs';
import { emitBurst, type BurstOrigin } from '../lib/sparks';
import { skillProgress } from '../lib/skills';
import { addXp, deckUrl, dueCards, getState, logReview, reviewCard, setSettings, toggleSuspendCard, undoReview, useStore, type Card } from '../lib/store';
import { undoable } from '../lib/undo';
import { pipGreeting, pipReaction } from '../lib/pipLines';
import { CardContent, lookOf } from './CardContent';
import { IconBulb, IconCheck, IconClose, IconDoc, IconEdit, IconHelp, IconNote, IconPause, IconPlay, IconPractice, IconSparkle, IconSpeaker, IconSpeakerOff } from './Icons';
import { buildOfflineChoices, computeCardSessionStats } from '../lib/cardQuiz';
import { FocusButton } from './Pomodoro';
import { PdfSourceDrawer } from './PdfStudio';
import { pdfFiles } from '../lib/deckFiles';
import { resolveCardPage } from '../lib/interference';
import { noteStudyActivity, recordAnswerStudyTime, useTrackStudyTime } from '../lib/studyTime';
import { cardFrontText, htmlToText } from '../lib/content';
import { playUi } from '../lib/uiSound';

export type SessionItem = { deckId: string; cardId: string };

/** Offline comparison fallback for typed answers when no AI key is configured. */
function compareTypedOffline(expected: string, actual: string): { score: Rating; verdict: string; feedback: string } {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2);
  const exp = new Set(clean(expected));
  const act = clean(actual);
  if (!act.length) return { score: 1, verdict: 'Keine Antwort', feedback: 'Schau dir die Musterlösung an und probier es gleich nochmal.' };
  const hits = act.filter((w) => exp.has(w)).length;
  const ratio = exp.size ? hits / exp.size : 0;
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
  const [queue, setQueue] = useState(items);
  const [flipped, setFlipped] = useState(false);
  const [cardKey, setCardKey] = useState(0);
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(0);
  const [missed, setMissed] = useState<SessionItem[]>([]);
  const [editing, setEditing] = useState(false);
  const [scratch, setScratch] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [answerMode, setAnswerMode] = useState<'flip' | 'mc' | 'type'>('flip');
  const typeMode = answerMode === 'type';
  const mcMode = answerMode === 'mc';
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
  const [moodSay, setMoodSay] = useState<string>(() => pipGreeting(new Date().getHours(), items.length));
  const [liveStreak, setLiveStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [xpFloat, setXpFloat] = useState<{ xp: number; rating: Rating; k: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const runStats = useRef({ streak: 0, bestStreak: 0, misses: 0, firstTry: 0, xpEarned: 0 });
  const phone = usePhone();
  const [undo, setUndo] = useState<{ deckId: string; cardId: string; prevSrs: Card['srs']; at: number; xp: number; queue: SessionItem[]; done: number } | null>(null);
  const [side, setSide] = useState<AskSide>('front');
  const [seed] = useState(() => Date.now());
  const [zen, setZen] = useState(false);
  useEffect(
    () => () => {
      stopSpeaking();
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    },
    [],
  );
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
  useTrackStudyTime(Boolean(card));

  const resetCardExtras = () => {
    setFlipped(false);
    setShowHint(false);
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
    if (!card || !mcMode) return null;
    const fromBack = asksBack(side, card.id, seed);
    return buildOfflineChoices(card, mcPool, fromBack, seed + card.id.length * 13);
  }, [card, mcMode, mcPool, side, seed]);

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
      if (!card || !deck || exitTimerRef.current !== null) return;
      stopSpeaking();
      const due = card.srs.due <= Date.now();
      const at = due ? reviewCard(deck.id, card.id, r) : logReview(deck.id, card.id, r);
      const xp = r === 1 ? 2 : r === 2 ? 5 : r === 3 ? 8 : 10;
      addXp(xp);
      setXpFloat({ xp, rating: r, k: Date.now() });
      setUndo({ deckId: deck.id, cardId: card.id, prevSrs: card.srs, at, xp, queue, done });
      recordAnswerStudyTime();
      const back = r === 1;
      const hadMissed = missed.some((x) => x.deckId === deck.id && x.cardId === card.id);
      if (back) {
        if (!hadMissed) setMissed((m) => [...m, { deckId: deck.id, cardId: card.id }]);
        runStats.current.streak = 0;
        runStats.current.misses += 1;
        const afterCard = getState().data.decks.find((d) => d.id === deck.id)?.cards.find((c) => c.id === card.id);
        if (afterCard && becomesLeech(card, afterCard)) setLeechBanner(true);
      } else {
        if (!hadMissed) runStats.current.firstTry += 1;
        runStats.current.streak += 1;
        runStats.current.bestStreak = Math.max(runStats.current.bestStreak, runStats.current.streak);
        runStats.current.misses = 0;
      }
      if (r === 4 || (r >= 3 && runStats.current.streak >= 3)) {
        emitBurst(origin ?? stageRef.current, runStats.current.streak >= 5 ? 'combo' : 'sparks');
      }
      runStats.current.xpEarned += xp;
      setLiveStreak(runStats.current.streak);
      setBestStreak(runStats.current.bestStreak);
      setXpEarned(runStats.current.xpEarned);
      playUi(r === 1 ? 'wrong' : runStats.current.streak >= 2 ? 'combo' : 'right');
      const nextDone = back ? done : done + 1;
      const remaining = back ? queue.length : Math.max(0, queue.length - 1);
      const say = pipReaction({
        rating: r,
        streak: runStats.current.streak,
        misses: runStats.current.misses,
        lapses: card.srs.lapses ?? 0,
        done: nextDone,
        remaining,
        total: done + queue.length,
      });
      setMood(r === 1 ? 'wave' : r >= 3 ? (runStats.current.streak >= 5 ? 'cheer' : 'happy') : 'idle');
      if (say) setMoodSay(say);
      else if (r >= 3) setMoodSay(praise(nextDone));
      else setMoodSay('');
      const applyAdvance = () => {
        setExitDir(null);
        setCardKey((k) => k + 1);
        setQueue((q) => (back ? [...q.slice(1), q[0]] : q.slice(1)));
        if (!back) {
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
        setExitDir(back ? 'left' : 'right');
        exitTimerRef.current = window.setTimeout(() => {
          exitTimerRef.current = null;
          applyAdvance();
        }, 110);
      }
    },
    [card, deck, queue, done, missed, onFinish],
  );
  const swipeProps = useSwipe(phone && flipped && !editing && !scratch && !typeMode, rate);

  const takeBack = useCallback(() => {
    if (!undo) return;
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    setExitDir(null);
    setCardKey((k) => k + 1);
    undoReview(undo.deckId, undo.cardId, undo.prevSrs, undo.at, undo.xp);
    setQueue(undo.queue);
    setDone(undo.done);
    resetCardExtras();
    setUndo(null);
  }, [undo]);

  const suspendCurrent = useCallback(() => {
    if (!card || !deck) return;
    undoable('Karte pausiert', () => toggleSuspendCard(deck.id, card.id));
    setQueue((q) => q.slice(1));
    resetCardExtras();
  }, [card, deck]);

  const undoBtn = undo && (
    <button type="button" className="btn ghost sm undo-btn" onClick={takeBack} title={l('Letzte Bewertung zurücknehmen (Taste Z)', 'Undo last rating (Key Z)', 'Annuler (Z)')}>
      ↶ {l('Rückgängig', 'Undo', 'Annuler')}
    </button>
  );

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (editing || scratch || showHelp) return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || (e.target as HTMLElement).isContentEditable) return;
      if (e.key === ' ' && card && (!mcMode || !mcChoices || flipped)) {
        e.preventDefault();
        setFlipped(true);
      } else if (mcMode && mcChoices && !flipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        pickMc(Number(e.key) - 1);
      } else if (flipped && mcPick !== null && mcChoices && e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'BUTTON') {
        e.preventDefault();
        rate(mcPick === mcChoices.correctIdx ? 3 : 1);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) rate(Number(e.key) as Rating);
      else if ((e.key === 'z' || e.key === 'Z') && !e.ctrlKey && !e.metaKey && !e.altKey) takeBack();
      else if ((e.key === 'h' || e.key === 'H') && card?.hint && !e.ctrlKey && !e.metaKey && !e.altKey) {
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
  }, [card, flipped, rate, pickMc, mcMode, mcChoices, mcPick, takeBack, editing, scratch, showHelp]);

  const head = (
    <div className="session-head">
      <div className="session-head-main">
        <b className="session-title">{title}</b>
        <span className="session-count">
          {done} / {done + queue.length}
        </span>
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

    return (
      <div className="panel session">
        {head}
        <div className="empty">
          {done > 0 && !calmMode && <Confetti count={40} />}
          <Mascot who="pip" mood={done ? 'cheer' : 'wave'} size={76} />
          <b>
            {done
              ? l(`Geschafft! ${done} ${done === 1 ? 'Karte' : 'Karten'} wiederholt.`, `Done! Reviewed ${done} ${done === 1 ? 'card' : 'cards'}.`, `Terminé ! ${done} carte(s) révisée(s).`)
              : l('Keine Karten in dieser Runde.', 'No cards in this session.', 'Aucune carte dans cette session.')}
          </b>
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
                <span>{l('FSRS gesichert', 'Saved via FSRS', 'Enregistré FSRS')}</span>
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
                runStats.current = { streak: 0, bestStreak: 0, misses: 0, firstTry: 0, xpEarned: 0 };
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
  const qa = sidesFor(card, asksBack(side, card.id, seed));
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
    if (txt) speak(txt);
    return () => {
      stopSpeaking();
    };
  }, [autoRead, canSpeak, currentCardId, flipped, frontSpeech, backSpeech]);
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
          <button type="button" className="icon-btn sm" title={l('Schmierblatt / Notiz', 'Scratchpad / Note', 'Brouillon')} aria-label={l('Schmierblatt öffnen', 'Open scratchpad', 'Ouvrir brouillon')} onClick={() => setScratch(true)}>
            <IconNote size={15} />
          </button>
          <button type="button" className="icon-btn sm" title={l('Karte pausieren', 'Suspend card', 'Suspendre la carte')} aria-label={l('Karte pausieren', 'Suspend card', 'Suspendre la carte')} onClick={suspendCurrent}>
            <IconPause size={15} />
          </button>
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
        </div>
      )}
      <Mascot className="learn-mascot" who="pip" mood={mood} pulse={done + queue.length} size={56} say={moodSay || undefined} />
      <div ref={stageRef} className={`fc-stage${liveStreak >= 5 ? ' is-fire' : liveStreak >= 3 ? ' is-hot' : ''}`}>
        {xpFloat && (
          <span key={xpFloat.k} className={`fc-xp-float r-${xpFloat.rating}`} aria-hidden="true">
            +{xpFloat.xp} XP
          </span>
        )}
        <div
          key={cardKey}
          className={`flashcard${flipped ? ' flipped fc-tilt-flip' : ''}${exitDir ? ` fc-exit-${exitDir}` : cardKey > 0 ? ' fc-enter' : ''}`}
          onClick={() => !typeMode && (!mcMode || !mcChoices) && setFlipped(true)}
          {...swipeProps}
        >
        <MarkButton deckId={deck.id} card={card} className="fc-mark" />
        <small className="fc-label">
          {l('Frage', 'Question', 'Question')} <SpeakButton text={say(displayQ)} label={l('Frage vorlesen', 'Read question', 'Lire la question')} className="icon-btn fc-speak" />
          <RateChip />
        </small>
        <CardContent text={displayQ} html={card.html || qHasCloze} look={look} className="fc-front" />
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
              {l('Antwort', 'Answer', 'Réponse')} <SpeakButton text={say(displayA)} label={l('Antwort vorlesen', 'Read answer', 'Lire la réponse')} className="icon-btn fc-speak" />
              <RateChip />
            </small>
            <CardContent text={displayA} html={card.html || qHasCloze || aHasCloze} look={look} className="fc-back" />
            {card.hint && (
              <div className="fc-clue-box after">
                <IconBulb size={14} /> <b>Hinweis:</b> {card.hint}
              </div>
            )}
            {pdfFiles(deck.files).length > 0 && resolveCardPage(card, deck.source) && (
              <div className="fc-source-row" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="source-ref-chip" onClick={() => setSourceOpen(true)}>
                  <IconDoc size={13} /> S. {resolveCardPage(card, deck.source)} · Im Skript zeigen
                </button>
              </div>
            )}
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
                Schnell-Diff (offline)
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
          <b className="small">Pip-Alltagsanalogie</b>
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
                <button type="button" key={r.value} className={`rate rate-btn ${r.cls} ${isRec ? 'suggested' : ''}`} onClick={(e) => rate(r.value, e)}>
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
            <button type="button" role="radio" aria-checked={answerMode === 'flip'} className={answerMode === 'flip' ? 'on' : ''} onClick={() => setAnswerMode('flip')}>
              {l('Umdrehen', 'Flip', 'Retourner')}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={answerMode === 'mc'}
              className={answerMode === 'mc' ? 'on' : ''}
              disabled={mcPool.filter((c) => !c.suspended).length < 4}
              title={mcPool.filter((c) => !c.suspended).length >= 4 ? l('4 Antwort-Optionen offline aus diesem Deck (Tasten 1–4)', '4 offline choices from this deck (Keys 1–4)', '4 choix hors ligne') : l('Mindestens 4 Karten nötig', 'Needs at least 4 cards', 'Au moins 4 cartes')}
              onClick={() => setAnswerMode('mc')}
            >
              Multiple Choice
            </button>
            <button type="button" role="radio" aria-checked={answerMode === 'type'} className={answerMode === 'type' ? 'on' : ''} onClick={() => setAnswerMode('type')}>
              {l('Eintippen', 'Type answer', 'Saisir')}
            </button>
          </div>
        </div>
      )}

      {editing && <CardEditor deck={deck} card={card} onClose={() => setEditing(false)} />}
      {scratch && <DrawPad onClose={() => setScratch(false)} onSave={() => setScratch(false)} />}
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
            <kbd>Leertaste</kbd> <span>Karte umdrehen</span>
            <kbd>1</kbd> <span>Nochmal</span>
            <kbd>2</kbd> <span>Schwer</span>
            <kbd>3</kbd> <span>Gut</span>
            <kbd>4</kbd> <span>Einfach</span>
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
