import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { completeJson, hasKey } from '../../lib/ai';
import { diagramHtml } from '../../lib/diagram';
import { buildLessonGlossary, type GlossaryItem } from '../../lib/glossary';
import {
  activeBiteCheck,
  collectRetryTasks,
  effectiveSeenSteps,
  initialStepIndex,
  stepStatus,
  timelineProgressPct,
  type LessonStep,
} from '../../lib/lessonTimeline';
import {
  cleanSolve,
  explainPerspectivePrompt,
  isFigurePlausibleForSet,
  LESSON_FORMAT_META,
  parseSimplerBite,
  parseSingleFigure,
  problemCount,
  settledCount,
  solvedCount,
  taskList,
  visualForSectionPrompt,
  type Bite,
  type BiteCheck,
  type PracticeFigure,
  type PracticeSet,
  type ProblemProgress,
} from '../../lib/practice';
import type { SessionStats } from '../../lib/practiceFlow';
import { speak, stopSpeaking, useCanSpeak, useSpeechState } from '../../lib/speech';
import { biteSpeechParts } from '../../lib/speechText';
import { extractContrast } from '../../lib/storyExplain';
import { playUi } from '../../lib/uiSound';
import { useCountUp } from '../../lib/useCountUp';
import { CardContent } from '../CardContent';
import {
  IconBulb,
  IconChat,
  IconCheck,
  IconChevron,
  IconClose,
  IconList,
  IconMore,
  IconNote,
  IconPopout,
  IconSidebar,
  IconSparkle,
  IconSpeaker,
  IconSpeakerOff,
  IconStar,
} from '../Icons';
import type { LessonTutorFocus } from '../../lib/lessonTutor';
import { useT } from '../../lib/i18n';
import { useStore } from '../../lib/store';
import { LessonTutorDrawer } from './LessonTutorDrawer';
import { Markdown } from '../Markdown';
import { Confetti, PipFace } from '../Mascot';
import { useLiveSpeechHighlight } from '../useLiveSpeechHighlight';
import type { FigureSyncProps, SetHost, TaskCtx } from './TaskPrimitives';
import { extractFigureMeta, normPartKey } from './Visuals';

export type CheckActionsRef = { current: { pick?: (j: number) => void; primary?: () => void } };

export type BrilliantLessonViewProps = {
  set: PracticeSet;
  host: SetHost;
  steps: LessonStep[];
  startDone: number;
  streak: number;
  xpPop: { id: number; xp: number; combo: number; boss: boolean } | null;
  sessionStats: SessionStats;
  focusOn: boolean;
  setFocus: (on: boolean) => void;
  onSwitchReadAll?: () => void;
  onOpenSheet: () => void;
  onDone?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  onOpenCompanion?: () => void;
  onOpenLangDrill?: () => void;
  lessonTitle?: string;
  lessonNote?: string;
  onLessonNote?: (val: string) => void;
  labsNode: ReactNode;
  renderBiteCheck: (opts: {
    key: string;
    check: BiteCheck;
    done: boolean;
    hookMode?: boolean;
    onDone: () => void;
    actions: CheckActionsRef;
    onAccept?: (ans: string) => void;
  }) => ReactNode;
  renderFigures: (
    figures: PracticeFigure[],
    onSaveCard: (f: PracticeFigure) => string | void,
    sync?: FigureSyncProps,
  ) => ReactNode;
  renderExplanation: () => ReactNode;
  renderLab?: (labIndex?: number) => ReactNode;
  onSaveVocab?: () => string | void;
  renderTask: (idx: number, ctx: TaskCtx) => ReactNode;
  taskMeta: (idx: number, isBoss: boolean) => { badge: string; subBadge?: string; extraBadge?: string; hint: string; colorVar: string; level?: number };
  levelNames: Record<number, string>;
  hasLabs: boolean;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function prefersInstantScroll(calmMode: boolean): boolean {
  if (calmMode) return true;
  if (typeof window === 'undefined') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function scrollToTop(calmMode: boolean) {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, behavior: prefersInstantScroll(calmMode) ? 'auto' : 'smooth' });
}

type TurboMode = 'simple' | 'visual' | 'analogy' | 'example';
type TurboTextMode = 'simple' | 'analogy' | 'example';

const TURBO_MODES: { id: TurboMode; label: string; title: string; heading: string }[] = [
  { id: 'simple', label: 'Einfacher', title: 'In 3 glasklaren, einfachen Sätzen erklärt', heading: 'Noch einfacher erklärt' },
  { id: 'visual', label: 'Als Grafik', title: 'Erzeugt sofort eine interaktive Grafik direkt zu diesem Häppchen', heading: 'Grafik zum Häppchen' },
  { id: 'analogy', label: 'Aus meinem Alltag', title: 'Passendes Alltagsbild – abgestimmt auf deine Interessen', heading: 'Aus deinem Alltag' },
  { id: 'example', label: 'Mini-Beispiel', title: 'Konkretes Zahlen- oder Alltagsbeispiel zum Nachrechnen', heading: 'Mini-Beispiel' },
];

const MATCH_STOPWORDS = new Set([
  'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
  'und', 'oder', 'aber', 'doch', 'weil', 'dass', 'wenn', 'dann', 'als', 'wie', 'was', 'wer',
  'mit', 'von', 'vom', 'fuer', 'auf', 'aus', 'bei', 'nach', 'vor', 'ueber', 'unter', 'durch',
  'ist', 'sind', 'war', 'wird', 'werden', 'kann', 'koennen', 'muss', 'soll', 'hat', 'haben',
  'sich', 'man', 'nicht', 'auch', 'noch', 'nur', 'hier', 'dort', 'sehr', 'mehr', 'alle', 'immer',
  'zwischen', 'dabei', 'damit', 'diese', 'dieser', 'dieses', 'zum', 'zur', 'ins', 'ans',
]);

function normMatchText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[`*_~#[\]()]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function tokenizeMatch(raw: string): string[] {
  return normMatchText(raw)
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !MATCH_STOPWORDS.has(w));
}

function tokensOverlap(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length >= 5 && b.length >= 5) {
    const stemLen = Math.min(a.length, b.length, 6);
    return a.slice(0, stemLen) === b.slice(0, stemLen);
  }
  return false;
}

function scoreLabelAgainstText(label: string, note: string | undefined, textNorm: string, textTokens: string[]): number {
  const labelNorm = normMatchText(label);
  if (!labelNorm || !textNorm) return 0;
  let score = 0;
  if (labelNorm.length >= 3) {
    if (` ${textNorm} `.includes(` ${labelNorm} `)) {
      score += 12 + labelNorm.split(' ').length * 2;
    } else if (labelNorm.length >= 5 && textNorm.includes(labelNorm)) {
      score += 9;
    }
  }
  const labelTokens = tokenizeMatch(label);
  if (labelTokens.length > 0 && textTokens.length > 0) {
    let hits = 0;
    for (const lt of labelTokens) {
      if (textTokens.some((tt) => tokensOverlap(lt, tt))) hits++;
    }
    if (hits > 0) {
      score += hits * 3.5 + (hits / labelTokens.length) * 4;
    }
  }
  if (note && textTokens.length > 0) {
    const noteTokens = tokenizeMatch(note);
    let noteHits = 0;
    for (const nt of noteTokens) {
      if (textTokens.some((tt) => tokensOverlap(nt, tt))) noteHits++;
    }
    if (noteHits >= 2) {
      score += Math.min(5, noteHits * 1.4);
    }
  }
  return score;
}

/** Deterministic (0 AI tokens) matching of the currently spoken sentence against figure parts, states and narration steps. */
function matchSpeechToFigure(
  spokenText: string,
  meta: ReturnType<typeof extractFigureMeta>,
  hint: { partIndex: number; sentenceIndex: number },
): { focus?: string; state?: number; storyStep?: number; label?: string } {
  const sentNorm = normMatchText(spokenText);
  if (!sentNorm) return {};
  const sentTokens = tokenizeMatch(spokenText);

  let bestPart: { id: string; label: string; score: number } | null = null;
  for (const pt of meta.parts) {
    let sc = scoreLabelAgainstText(pt.label, pt.note, sentNorm, sentTokens);
    const idNorm = normMatchText(pt.id);
    if (idNorm.length >= 3 && ` ${sentNorm} `.includes(` ${idNorm} `)) sc += 8;
    if (sc >= 4 && (!bestPart || sc > bestPart.score)) {
      bestPart = { id: pt.id, label: pt.label, score: sc };
    }
  }

  let bestState: { idx: number; name: string; score: number } | null = null;
  if (meta.states?.length) {
    for (let idx = 0; idx < meta.states.length; idx++) {
      const st = meta.states[idx];
      const sc = scoreLabelAgainstText(st.name, st.note, sentNorm, sentTokens);
      if (sc >= 4 && (!bestState || sc > bestState.score)) {
        bestState = { idx, name: st.name, score: sc };
      }
    }
  }

  let bestStory: { idx: number; score: number } | null = null;
  if (meta.storySteps?.length) {
    for (let idx = 0; idx < meta.storySteps.length; idx++) {
      const stepTxt = meta.storySteps[idx];
      const stepTokens = tokenizeMatch(stepTxt);
      if (!stepTokens.length) continue;
      let hits = 0;
      for (const st of stepTokens) {
        if (sentTokens.some((tt) => tokensOverlap(st, tt))) hits++;
      }
      const ratio = hits / stepTokens.length;
      if (hits >= 2 || (hits >= 1 && ratio >= 0.45)) {
        const sc = hits * 3 + ratio * 5;
        if (!bestStory || sc > bestStory.score) bestStory = { idx, score: sc };
      }
    }
    // Progressive fallback when figure has narration steps but no clickable parts/states matched
    if (!bestStory && !meta.parts.length && !meta.states?.length && hint.partIndex >= 0) {
      const progIdx = Math.max(0, Math.min(meta.storySteps.length - 1, hint.partIndex + hint.sentenceIndex - 1));
      bestStory = { idx: progIdx, score: 1 };
    }
  }

  const label = bestPart?.label ?? bestState?.name ?? (bestStory ? `Schritt ${bestStory.idx + 1}` : undefined);
  return {
    ...(bestPart ? { focus: bestPart.id } : {}),
    ...(bestState ? { state: bestState.idx } : {}),
    ...(bestStory ? { storyStep: bestStory.idx } : {}),
    ...(label ? { label } : {}),
  };
}

function ContrastCard({
  contrast,
  extraGlossary,
}: {
  contrast: { myth: string; reality: string; why?: string };
  extraGlossary?: GlossaryItem[];
}) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className={`br-contrast-card${revealed ? ' is-revealed' : ''}`}>
      <div className="br-contrast-col is-myth">
        <span className="br-contrast-head">Was fast alle zuerst glauben</span>
        <div className="br-contrast-body">
          <Markdown text={contrast.myth} extraGlossary={extraGlossary} />
        </div>
      </div>
      <div className={`br-contrast-col is-reality${revealed ? ' is-open' : ''}`}>
        <span className="br-contrast-head">Was wirklich passiert – und warum</span>
        {revealed ? (
          <div className="br-contrast-body">
            <Markdown text={contrast.reality} extraGlossary={extraGlossary} />
            {contrast.why && (
              <div className="br-contrast-why">
                <Markdown text={contrast.why} extraGlossary={extraGlossary} />
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="btn outline sm br-contrast-reveal"
            onClick={() => {
              playUi('tick');
              setRevealed(true);
            }}
          >
            Auflösung aufdecken →
          </button>
        )}
      </div>
    </div>
  );
}

export function BrilliantLessonView(props: BrilliantLessonViewProps) {
  const {
    set,
    host,
    steps,
    startDone,
    streak,
    xpPop,
    sessionStats,
    focusOn,
    setFocus,
    onSwitchReadAll,
    onOpenSheet,
    onDone,
    onBack,
    backLabel,
    onOpenCompanion,
    onOpenLangDrill,
    lessonTitle,
    lessonNote,
    onLessonNote,
    labsNode,
    renderBiteCheck,
    renderFigures,
    renderExplanation,
    renderTask,
    taskMeta,
    levelNames,
    hasLabs,
  } = props;

  const canSpeak = useCanSpeak();
  const { l } = useT();
  const calmMode = useStore((s) => s.data.settings.experienceMode === 'calm');
  const aiInterests = useStore((s) => s.data.settings.aiInterests);
  const [stepIdx, setStepIdx] = useState(() => initialStepIndex(steps, set));
  const [seenList, setSeenList] = useState<string[]>(() =>
    Array.from(effectiveSeenSteps(steps, set)),
  );
  const seenRef = useRef(seenList);
  seenRef.current = seenList;
  const [checkDoneMap, setCheckDoneMap] = useState<Record<string, boolean>>({});
  const [showComplete, setShowComplete] = useState(false);
  const [waitingForTasks, setWaitingForTasks] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const [vocabSavedMsg, setVocabSavedMsg] = useState('');
  const [dir, setDir] = useState<'init' | 'next' | 'prev'>('init');
  const [justDoneId, setJustDoneId] = useState<string | null>(null);
  const prevSegStatusRef = useRef<Record<string, string>>({});
  const lessonGlossary = useMemo(() => buildLessonGlossary(set), [set]);

  // Adaptive end-of-lesson retry loop („Nochmal sichern“)
  const [sessionMissed, setSessionMissed] = useState<Set<number>>(() => new Set());
  const prevProgRef = useRef<ProblemProgress[]>(set.progress);
  const [retryQueue, setRetryQueue] = useState<number[]>([]);
  const [retryIdx, setRetryIdx] = useState(0);
  const [retryProgs, setRetryProgs] = useState<Record<number, ProblemProgress>>({});

  // Concept tool states (per step): synchronized 3Blue1Brown stage + Verständnis-Turbo
  const [speaking, setSpeaking] = useState(false);
  const [syncedFocus, setSyncedFocus] = useState<string | null>(null);
  const [syncedState, setSyncedState] = useState<number | null>(null);
  const [syncedStoryStep, setSyncedStoryStep] = useState<number | null>(null);
  const [syncLabel, setSyncLabel] = useState<string | null>(null);
  const [manualFocus, setManualFocus] = useState<string | null>(null);

  const [turboBusy, setTurboBusy] = useState<TurboMode | null>(null);
  const [turboErr, setTurboErr] = useState('');
  const [turboOfflineNote, setTurboOfflineNote] = useState(false);
  const [turboTextCache, setTurboTextCache] = useState<Record<string, Partial<Record<TurboTextMode, string>>>>({});
  const [turboFigureCache, setTurboFigureCache] = useState<Record<string, PracticeFigure>>({});
  const [activeTurbo, setActiveTurbo] = useState<Record<string, TurboMode | null>>({});

  const stageRef = useRef<HTMLDivElement>(null);
  const visualTopRef = useRef<HTMLDivElement>(null);
  const checkActionsRef = useRef<{ pick?: (j: number) => void; primary?: () => void }>({});

  const safeIdx = Math.max(0, Math.min(stepIdx, Math.max(0, steps.length - 1)));
  const step = steps[safeIdx];
  const nextStep = steps[safeIdx + 1];
  const stepCheck = activeBiteCheck(step, nextStep);
  const speechScope = `br-${set.id}-${step?.id ?? 'none'}`;
  const speech = useSpeechState(speechScope);
  useLiveSpeechHighlight(stageRef, speechScope);

  const stepBite = step && (step.kind === 'hook' || step.kind === 'concept') ? step.bite : undefined;
  const stepBiteKey = step?.kind === 'concept' ? `b-${step.biteIndex}` : null;
  const stepPrimaryFigure = useMemo(() => {
    if (!stepBite) return undefined;
    const rawFig = stepBite.figure !== undefined ? set.figures?.[stepBite.figure] : undefined;
    if (rawFig && isFigurePlausibleForSet(rawFig, set)) return rawFig;
    if (stepBiteKey && activeTurbo[stepBiteKey] === 'visual' && turboFigureCache[stepBiteKey]) {
      return turboFigureCache[stepBiteKey];
    }
    return undefined;
  }, [stepBite, set, stepBiteKey, activeTurbo, turboFigureCache]);
  const stepFigMeta = useMemo(
    () => (stepPrimaryFigure ? extractFigureMeta(stepPrimaryFigure.diagram, stepPrimaryFigure.narration) : null),
    [stepPrimaryFigure],
  );

  // EXPLAIN-02: deterministic 0-token sync between spoken sentence and <BuildFigure>
  useEffect(() => {
    if (!speech.active || !stepFigMeta) {
      setSyncedFocus(null);
      setSyncedState(null);
      setSyncedStoryStep(null);
      setSyncLabel(null);
      return;
    }
    const hit = matchSpeechToFigure(speech.text, stepFigMeta, {
      partIndex: speech.partIndex,
      sentenceIndex: speech.sentenceIndex,
    });
    if (hit.focus) {
      setSyncedFocus(hit.focus);
      setManualFocus(null);
    }
    if (hit.state !== undefined) {
      setSyncedState(hit.state);
    }
    if (hit.storyStep !== undefined) {
      setSyncedStoryStep(hit.storyStep);
    }
    if (hit.label) {
      setSyncLabel(`Live-Sync · ${hit.label}`);
    }
  }, [speech.active, speech.text, speech.partIndex, speech.sentenceIndex, stepFigMeta]);

  useEffect(() => {
    setStepIdx(initialStepIndex(steps, set));
    const initSeen = Array.from(effectiveSeenSteps(steps, set));
    seenRef.current = initSeen;
    setSeenList(initSeen);
    setCheckDoneMap({});
    setShowComplete(false);
    setWaitingForTasks(false);
    setMenuOpen(false);
    setWhyOpen(false);
    setVocabSavedMsg('');
    setSessionMissed(new Set());
    prevProgRef.current = set.progress;
    setRetryQueue([]);
    setRetryIdx(0);
    setRetryProgs({});
    prevSegStatusRef.current = {};
    setJustDoneId(null);
    setSyncedFocus(null);
    setSyncedState(null);
    setSyncedStoryStep(null);
    setSyncLabel(null);
    setManualFocus(null);
    setTurboBusy(null);
    setTurboErr('');
    setTurboOfflineNote(false);
    setTurboTextCache({});
    setTurboFigureCache({});
    setActiveTurbo({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set.id]);

  // Track missed, shown, or guessed tasks during this session for the end-of-lesson retry loop
  useEffect(() => {
    const prev = prevProgRef.current;
    const nextMissed: number[] = [];
    set.progress.forEach((p, idx) => {
      if (p?.extra) return;
      const before = prev[idx];
      if (!before) return;
      if (
        (p.tries > before.tries && !p.solved) ||
        (p.dunno && !before.dunno) ||
        (p.shown && !before.shown) ||
        (p.guessed && !before.guessed)
      ) {
        nextMissed.push(idx);
      }
    });
    prevProgRef.current = set.progress;
    if (nextMissed.length) {
      setSessionMissed((cur) => {
        const merged = new Set(cur);
        nextMissed.forEach((x) => merged.add(x));
        return merged;
      });
    }
  }, [set.progress]);

  useEffect(() => () => stopSpeaking(), []);

  // Close topbar overflow menu on outside pointer click
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [menuOpen]);

  // ENGINE-01: seamlessly reveal practice tasks as soon as Phase 2 completes
  useEffect(() => {
    if (!waitingForTasks || set.tasksPending) return;
    const firstTaskStepIdx = steps.findIndex((s) => s.kind === 'task');
    setWaitingForTasks(false);
    if (firstTaskStepIdx >= 0) {
      setDir('next');
      setStepIdx(firstTaskStepIdx);
      setShowComplete(false);
      host.updateSet?.({ step: firstTaskStepIdx });
      scrollToTop(calmMode);
    } else {
      setShowComplete(true);
      scrollToTop(calmMode);
    }
  }, [waitingForTasks, set.tasksPending, steps, host, calmMode]);

  const seenSet = useMemo(() => new Set(seenList), [seenList]);

  // Briefly highlight freshly completed progress segments with `.is-just-done`
  useEffect(() => {
    const nextMap: Record<string, string> = {};
    let fresh: string | null = null;
    for (const s of steps) {
      const st = stepStatus(s, set, seenSet);
      nextMap[s.id] = st;
      const prev = prevSegStatusRef.current[s.id];
      if (prev && prev !== 'done' && prev !== 'helped' && (st === 'done' || st === 'helped')) {
        fresh = s.id;
      }
    }
    for (let rIdx = 0; rIdx < retryQueue.length; rIdx++) {
      const ti = retryQueue[rIdx];
      const rk = `retry-seg-${ti}-${rIdx}`;
      const st = retryProgs[ti]?.solved ? 'done' : 'todo';
      nextMap[rk] = st;
      const prev = prevSegStatusRef.current[rk];
      if (prev && prev !== 'done' && st === 'done') {
        fresh = rk;
      }
    }
    prevSegStatusRef.current = nextMap;
    if (fresh) {
      setJustDoneId(fresh);
      const tmr = window.setTimeout(() => setJustDoneId((cur) => (cur === fresh ? null : cur)), 750);
      return () => window.clearTimeout(tmr);
    }
    return undefined;
  }, [steps, set, seenSet, retryQueue, retryProgs]);

  const markSeen = useCallback(
    (id: string) => {
      if (seenRef.current.includes(id)) return;
      const next = [...seenRef.current, id];
      seenRef.current = next;
      setSeenList(next);
      host.updateSet?.({ seenSteps: next });
    },
    [host],
  );

  const goTo = useCallback(
    (target: number) => {
      stopSpeaking();
      setSpeaking(false);
      setSyncedFocus(null);
      setSyncedState(null);
      setSyncedStoryStep(null);
      setSyncLabel(null);
      setManualFocus(null);
      setTurboErr('');
      setTurboOfflineNote(false);
      setTurboBusy(null);
      setMenuOpen(false);
      setWhyOpen(false);
      setRetryQueue([]);
      setRetryIdx(0);
      checkActionsRef.current = {};
      if (target >= steps.length) {
        if (set.tasksPending) {
          setWaitingForTasks(true);
          setShowComplete(false);
        } else {
          setWaitingForTasks(false);
          setShowComplete(true);
        }
        scrollToTop(calmMode);
        return;
      }
      const clamped = Math.max(0, Math.min(steps.length - 1, target));
      setWaitingForTasks(false);
      setShowComplete(false);
      setDir(clamped >= safeIdx ? 'next' : 'prev');
      setStepIdx(clamped);
      host.updateSet?.({ step: clamped });
      scrollToTop(calmMode);
    },
    [calmMode, host, safeIdx, set.tasksPending, steps.length],
  );

  const n = problemCount(set);
  const done = solvedCount(set);
  const settled = settledCount(set);
  const allSettled = n > 0 && settled >= n;

  const doneCoreProgs = set.progress.filter((p) => !p.extra);
  const doneCleanCount = doneCoreProgs.filter((p, idx) => !sessionMissed.has(idx) && cleanSolve(p)).length;
  const doneAccuracyPct = n > 0 ? Math.round((doneCleanCount / n) * 100) : 100;
  const animAcc = useCountUp(showComplete ? doneAccuracyPct : 0, 420);
  const animXp = useCountUp(showComplete ? sessionStats.earnedXp : 0, 460);
  const animStreak = useCountUp(showComplete ? sessionStats.bestStreak : 0, 380);

  const isCheckRequiredDone =
    !step ||
    (step.kind !== 'hook' && step.kind !== 'concept') ||
    !stepCheck ||
    !!checkDoneMap[step.id] ||
    seenSet.has(step.id);

  const inRetry = retryQueue.length > 0 && !showComplete;
  const retryTaskIdx = inRetry ? retryQueue[Math.min(retryIdx, retryQueue.length - 1)] : -1;
  const activeRetryProg = retryTaskIdx >= 0 ? (retryProgs[retryTaskIdx] ?? { tries: 0, hints: 0 }) : undefined;
  const isRetryDone = Boolean(activeRetryProg?.solved || activeRetryProg?.dunno || activeRetryProg?.shown);
  const canAdvanceRetry = isRetryDone || (activeRetryProg?.tries ?? 0) >= 2;

  const curTaskProg = step?.kind === 'task' ? set.progress[step.taskIndex] : undefined;
  const isTaskDone = inRetry
    ? isRetryDone
    : step?.kind === 'task' && Boolean(curTaskProg?.solved || curTaskProg?.dunno || curTaskProg?.shown);
  const isTaskSolved = inRetry
    ? Boolean(activeRetryProg?.solved)
    : step?.kind === 'task' && Boolean(curTaskProg?.solved);
  const canAdvanceTask = inRetry
    ? canAdvanceRetry
    : step?.kind === 'task' && (isTaskDone || (curTaskProg?.tries ?? 0) >= 2);
  const isFirstMiss = inRetry
    ? !isRetryDone && (activeRetryProg?.tries ?? 0) === 1
    : step?.kind === 'task' && !isTaskDone && (curTaskProg?.tries ?? 0) === 1;

  const advance = useCallback(() => {
    setWhyOpen(false);
    setMenuOpen(false);
    if (inRetry) {
      if (retryIdx < retryQueue.length - 1) {
        playUi('step');
        setRetryIdx((r) => r + 1);
        scrollToTop(calmMode);
      } else {
        playUi('level');
        setRetryQueue([]);
        setShowComplete(true);
        scrollToTop(calmMode);
      }
      return;
    }
    if (!step) return;
    markSeen(step.id);
    if (safeIdx < steps.length - 1) {
      playUi('step');
      goTo(safeIdx + 1);
    } else if (set.tasksPending) {
      playUi('step');
      setWaitingForTasks(true);
      setShowComplete(false);
      scrollToTop(calmMode);
    } else {
      const missed = collectRetryTasks(set, sessionMissed);
      if (missed.length > 0) {
        playUi('step');
        setRetryQueue(missed);
        setRetryIdx(0);
        setRetryProgs({});
        setShowComplete(false);
        scrollToTop(calmMode);
      } else {
        playUi('level');
        setShowComplete(true);
        scrollToTop(calmMode);
      }
    }
  }, [calmMode, goTo, inRetry, markSeen, retryIdx, retryQueue.length, safeIdx, sessionMissed, set, step, steps.length]);

  const skipStep = useCallback(() => {
    if (!step) return;
    markSeen(step.id);
    if (safeIdx < steps.length - 1) {
      goTo(safeIdx + 1);
    } else if (set.tasksPending) {
      setWaitingForTasks(true);
      scrollToTop(calmMode);
    } else {
      setShowComplete(true);
      scrollToTop(calmMode);
    }
  }, [calmMode, goTo, markSeen, safeIdx, set.tasksPending, step, steps.length]);

  // Keyboard navigation: 1-4 for immediate bite checks, Enter to continue, Arrows between steps
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const el = e.target as HTMLElement;
      if (el.closest?.('input, textarea, select, [contenteditable="true"], .code-editor, .lab, .cheat-sheet, .modal-backdrop')) {
        return;
      }
      if (e.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        else if (tutorOpen) setTutorOpen(false);
        else if (noteOpen) setNoteOpen(false);
        return;
      }
      if (showComplete || waitingForTasks || tutorOpen) return;
      const isPrimaryInteractive =
        el.tagName === 'A' ||
        el.tagName === 'SUMMARY' ||
        (el.tagName === 'BUTTON' &&
          (el.classList.contains('primary') || el.hasAttribute('data-primary') || el.hasAttribute('data-example-next')));

      if (inRetry || step?.kind === 'task') {
        if (e.key === 'Enter') {
          // 1) Solved task: prioritize advance() BEFORE .btn.primary (so Enter after Code/Case/Explain moves on)
          if (isTaskSolved && (e.ctrlKey || e.metaKey || (el.tagName !== 'A' && el.tagName !== 'SUMMARY'))) {
            e.preventDefault();
            advance();
            return;
          }
          // 2) Done (dunno/shown): allow Enter even if focus is on a secondary button (Hinweis / Anhören)
          if (isTaskDone && (e.ctrlKey || e.metaKey || !isPrimaryInteractive)) {
            e.preventDefault();
            advance();
            return;
          }
          // 3) Still solving: click primary check button, or advance if >= 2 tries (canAdvanceTask)
          if (e.ctrlKey || e.metaKey || (el.tagName !== 'BUTTON' && el.tagName !== 'A' && el.tagName !== 'SUMMARY')) {
            const box = stageRef.current;
            const btn =
              box?.querySelector<HTMLButtonElement>('[data-primary]:not(:disabled)') ??
              box?.querySelector<HTMLButtonElement>('.btn.primary:not(:disabled)');
            if (btn) {
              e.preventDefault();
              btn.click();
            } else if (canAdvanceTask) {
              e.preventDefault();
              advance();
            }
            return;
          }
        }
      } else if (step?.kind === 'example' || step?.kind === 'explore') {
        if (e.key === 'Enter' && el.tagName !== 'BUTTON' && el.tagName !== 'A' && el.tagName !== 'SUMMARY') {
          const nextExampleBtn = stageRef.current?.querySelector<HTMLButtonElement>('[data-example-next]:not(:disabled)');
          e.preventDefault();
          if (nextExampleBtn) nextExampleBtn.click();
          else advance();
          return;
        }
      } else if ((step?.kind === 'hook' || step?.kind === 'concept') && stepCheck) {
        if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-4]$/.test(e.key)) {
          checkActionsRef.current.pick?.(Number(e.key) - 1);
          return;
        }
        if (
          e.key === 'Enter' &&
          (isCheckRequiredDone
            ? !isPrimaryInteractive
            : el.tagName !== 'BUTTON' && el.tagName !== 'A' && el.tagName !== 'SUMMARY')
        ) {
          e.preventDefault();
          if (isCheckRequiredDone) advance();
          else checkActionsRef.current.primary?.();
          return;
        }
      } else if (e.key === 'Enter' && el.tagName !== 'BUTTON' && el.tagName !== 'A' && el.tagName !== 'SUMMARY') {
        e.preventDefault();
        advance();
        return;
      }

      if (!inRetry && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const nextIdx = safeIdx + (e.key === 'ArrowRight' ? 1 : -1);
        if (nextIdx >= 0 && nextIdx < steps.length) goTo(nextIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance, canAdvanceTask, goTo, inRetry, isCheckRequiredDone, isTaskDone, isTaskSolved, menuOpen, noteOpen, safeIdx, showComplete, step, stepCheck, steps.length, tutorOpen, waitingForTasks]);

  if (!step && !set.tasksPending) return null;

  const progressPct = showComplete ? 100 : timelineProgressPct(steps, set, seenSet);
  const fmtMeta = set.format ? LESSON_FORMAT_META[set.format] : null;
  const hasNote = Boolean(lessonNote?.trim());
  const hasChat = (set.chat?.length ?? 0) > 0;
  const bites = set.bites ?? [];
  const hasCheats = bites.length > 0 || (set.figures?.length ?? 0) > 0 || (set.vocab?.length ?? 0) > 0;

  const toggleSpeak = (bite: Bite, extraQuestion?: string) => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const parts = biteSpeechParts(bite);
    if (extraQuestion?.trim()) {
      const qClean = extraQuestion.trim();
      if (!parts.some((p) => p.includes(qClean))) parts.push(qClean);
    }
    if (!parts.length) return;
    setSpeaking(true);
    speak(parts, () => setSpeaking(false), { scope: speechScope });
  };

  const selectTurboPerspective = async (biteIdx: number, bite: Bite, mode: TurboMode) => {
    const key = `b-${biteIdx}`;
    setTurboErr('');
    setTurboOfflineNote(false);
    if (activeTurbo[key] === mode) {
      setActiveTurbo((cur) => ({ ...cur, [key]: null }));
      return;
    }

    // Check cache first (0 API calls when switching back and forth)
    if (mode === 'visual') {
      if (turboFigureCache[key]) {
        playUi('tick');
        setActiveTurbo((cur) => ({ ...cur, [key]: 'visual' }));
        return;
      }
    } else {
      const cached = turboTextCache[key]?.[mode] ?? (mode === 'simple' ? bite.simpler : undefined);
      if (cached) {
        playUi('tick');
        setActiveTurbo((cur) => ({ ...cur, [key]: mode }));
        return;
      }
    }

    if (!hasKey()) {
      setTurboOfflineNote(true);
      return;
    }

    setTurboBusy(mode);
    try {
      if (mode === 'visual') {
        const sectionText = [
          bite.text,
          bite.analogy ? `Alltagsbild: ${bite.analogy}` : '',
          bite.takeaway ? `Merksatz: ${bite.takeaway}` : '',
        ]
          .filter(Boolean)
          .join('\n\n');
        const p = visualForSectionPrompt(set.topic, set.kind, bite.title || set.topic, sectionText, 'auto', host.level);
        const raw = await completeJson(p.system, p.user, p.maxTokens);
        const generated = parseSingleFigure(raw);
        if (!generated) throw new Error('Die KI konnte gerade keine passende Grafik erzeugen. Bitte nochmal versuchen.');
        setTurboFigureCache((cur) => ({ ...cur, [key]: generated }));
        setActiveTurbo((cur) => ({ ...cur, [key]: 'visual' }));
      } else {
        const p = explainPerspectivePrompt(
          { title: bite.title || set.topic, body: bite.text, ...(bite.takeaway ? { takeaway: bite.takeaway } : {}) },
          mode,
          mode === 'analogy' ? aiInterests : undefined,
        );
        const txt = parseSimplerBite(await completeJson(p.system, p.user, p.maxTokens ?? 900));
        if (!txt) throw new Error('Die KI hat gerade keine Erklärung geliefert. Bitte nochmal versuchen.');
        setTurboTextCache((cur) => ({ ...cur, [key]: { ...(cur[key] ?? {}), [mode]: txt } }));
        setActiveTurbo((cur) => ({ ...cur, [key]: mode }));
        if (mode === 'simple' && set.bites?.[biteIdx] && host.updateSet) {
          host.updateSet((cur) =>
            cur.bites?.[biteIdx]
              ? { bites: cur.bites.map((x, j) => (j === biteIdx ? { ...x, simpler: txt } : x)) }
              : {},
          );
        }
      }
    } catch (e) {
      setTurboErr(e instanceof Error ? e.message : 'Fehler bei der Erklärung.');
    } finally {
      setTurboBusy(null);
    }
  };

  const renderConceptOrHook = (bite: Bite, biteIdx: number | null, isHook: boolean) => {
    const rawFig = bite.figure !== undefined ? set.figures?.[bite.figure] : undefined;
    const fig = rawFig && isFigurePlausibleForSet(rawFig, set) ? rawFig : undefined;
    const biteKey = biteIdx !== null ? `b-${biteIdx}` : null;
    const curTurboMode = biteKey ? (activeTurbo[biteKey] ?? null) : null;
    const turboVisual = biteKey ? turboFigureCache[biteKey] : undefined;
    const activeFig = fig ?? (curTurboMode === 'visual' ? turboVisual : undefined);
    const activeFigMeta = activeFig ? extractFigureMeta(activeFig.diagram, activeFig.narration) : null;
    const effectiveFocus = speech.active ? syncedFocus : manualFocus;
    const figSync: FigureSyncProps = {
      externalFocus: effectiveFocus,
      externalState: speech.active ? syncedState : null,
      externalStoryStep: speech.active ? syncedStoryStep : null,
      syncLabel: speech.active ? syncLabel : null,
      onFocusChange: (partId) => setManualFocus(partId ?? null),
    };
    const biteFullNorm = activeFigMeta?.parts.length
      ? normMatchText([bite.title, bite.text, bite.analogy ?? '', bite.takeaway ?? ''].join(' '))
      : '';
    const biteFullTokens = biteFullNorm ? tokenizeMatch(biteFullNorm) : [];
    const partRefs = activeFigMeta?.parts.length
      ? activeFigMeta.parts.map((pt) => ({
          ...pt,
          mentioned: scoreLabelAgainstText(pt.label, undefined, biteFullNorm, biteFullTokens) >= 4,
        }))
      : [];

    const triggerPartRef = (partId: string) => {
      playUi('tick');
      const next = manualFocus && normPartKey(manualFocus) === normPartKey(partId) ? null : partId;
      setManualFocus(next);
      if (next && visualTopRef.current) {
        const rect = visualTopRef.current.getBoundingClientRect();
        if (rect.top < 56 || rect.bottom > window.innerHeight - 80) {
          visualTopRef.current.scrollIntoView({
            behavior: prefersInstantScroll(calmMode) ? 'auto' : 'smooth',
            block: 'nearest',
          });
        }
      }
    };

    const stepDone = !!checkDoneMap[step.id] || seenSet.has(step.id);
    const contrast = bite.contrast ?? extractContrast(bite.pitfall ?? '') ?? extractContrast(bite.text);
    const activeTurboMeta = curTurboMode ? TURBO_MODES.find((m) => m.id === curTurboMode) : undefined;
    const activeTurboText =
      biteKey && curTurboMode && curTurboMode !== 'visual'
        ? (turboTextCache[biteKey]?.[curTurboMode] ?? (curTurboMode === 'simple' ? bite.simpler : undefined))
        : undefined;
    const hookQuestion =
      isHook && stepCheck
        ? 'q' in stepCheck
          ? stepCheck.q
          : 'statement' in stepCheck
            ? stepCheck.statement
            : 'prompt' in stepCheck
              ? stepCheck.prompt
              : ''
        : '';

    return (
      <div className="br-concept-body">
        <div className="br-kicker-row">
          <span className={`br-kicker ${isHook ? 'hook' : 'concept'}`}>
            {isHook ? 'Erst selbst tippen' : 'Konzept'}
          </span>
          {fmtMeta && (
            <span className="br-fmt-tag" style={{ '--fmt-c': fmtMeta.colorVar } as CSSProperties}>
              {fmtMeta.label}
            </span>
          )}
          {isHook && canSpeak && (
            <button
              type="button"
              className={'btn sm br-hook-speak ' + (speaking ? 'primary' : 'ghost')}
              onClick={() => toggleSpeak(bite, hookQuestion)}
              title={speaking ? 'Vorlesen stoppen' : 'Einstieg vorlesen lassen'}
            >
              {speaking ? <IconSpeakerOff size={14} /> : <IconSpeaker size={14} />}{' '}
              {speaking ? 'Stopp' : 'Anhören'}
            </button>
          )}
        </div>

        {fig && (
          <div ref={visualTopRef} className="br-visual-top">
            {renderFigures(
              [fig],
              (f) =>
                host.saveCard(
                  bite.title || set.topic,
                  `${f.caption ? `<p>${esc(f.caption)}</p>` : ''}${diagramHtml(f.diagram)}`,
                  true,
                ),
              figSync,
            )}
          </div>
        )}

        {bite.title && (
          <h2 className="br-title">
            <CardContent text={bite.title} className="inline" />
          </h2>
        )}

        {bite.text && (
          <div className="md br-prose">
            <Markdown text={bite.text} extraGlossary={lessonGlossary} />
          </div>
        )}

        {fig && partRefs.length > 0 && (
          <div className="br-part-links" role="group" aria-label="Bauteile in der Grafik hervorheben">
            <span className="br-part-links-label">Im Bild antippen:</span>
            {partRefs.map((pt) => {
              const isActive = !!effectiveFocus && normPartKey(effectiveFocus) === normPartKey(pt.id);
              return (
                <button
                  key={pt.id}
                  type="button"
                  className={
                    'br-part-link' +
                    (isActive ? ' is-active' : '') +
                    (pt.mentioned ? ' is-mentioned' : '')
                  }
                  aria-pressed={isActive}
                  title={`„${pt.label}“ oben in der Grafik hervorheben`}
                  onClick={() => triggerPartRef(pt.id)}
                >
                  {pt.label}
                </button>
              );
            })}
          </div>
        )}

        {bite.analogy && (
          <div className="bite-callout analogy br-analogy-card">
            <span className="bite-callout-head">Alltagsbild</span>
            <div className="md">
              <Markdown text={bite.analogy} extraGlossary={lessonGlossary} />
            </div>
          </div>
        )}

        {contrast && (
          <ContrastCard key={`ct-${set.id}-${step.id}`} contrast={contrast} extraGlossary={lessonGlossary} />
        )}

        {bite.takeaway && (
          <div className="bite-callout takeaway br-takeaway">
            <span className="bite-callout-head">Merksatz</span>
            <CardContent text={bite.takeaway} />
          </div>
        )}

        {!isHook && bite.labIndex !== undefined && props.renderLab && (
          <div className="br-inline-lab">{props.renderLab(bite.labIndex)}</div>
        )}

        {bite.pitfall && (
          <div className="br-callout-chips">
            <details className="br-chip-details pitfall">
              <summary>Typische Falle</summary>
              <div className="br-chip-body">
                <CardContent text={bite.pitfall} />
              </div>
            </details>
          </div>
        )}

        {!isHook && biteIdx !== null && (
          <div className="br-explain-turbo">
            <div className="br-turbo-head">
              <span className="br-turbo-label">
                <IconSparkle size={13} /> Anders erklären
              </span>
              {canSpeak && (
                <button
                  type="button"
                  className={'btn sm ' + (speaking ? 'primary' : 'ghost')}
                  onClick={() => toggleSpeak(bite)}
                >
                  {speaking ? <IconSpeakerOff size={14} /> : <IconSpeaker size={14} />}{' '}
                  {speaking ? 'Stopp' : 'Anhören'}
                </button>
              )}
            </div>
            <div className="br-turbo-pills" role="group" aria-label="Erklär-Perspektive wählen">
              {TURBO_MODES.map((m) => {
                const isActive = curTurboMode === m.id;
                const isBusy = turboBusy === m.id;
                const isCached =
                  biteKey !== null &&
                  (m.id === 'visual'
                    ? !!turboFigureCache[biteKey]
                    : !!(turboTextCache[biteKey]?.[m.id] ?? (m.id === 'simple' ? bite.simpler : undefined)));
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={
                      'br-turbo-pill' +
                      (isActive ? ' is-active' : '') +
                      (isCached ? ' is-cached' : '') +
                      (isBusy ? ' is-busy' : '')
                    }
                    aria-pressed={isActive}
                    title={m.title}
                    disabled={turboBusy !== null}
                    onClick={() => void selectTurboPerspective(biteIdx, bite, m.id)}
                  >
                    {isBusy ? 'Pip denkt …' : m.label}
                  </button>
                );
              })}
            </div>
            {turboOfflineNote && (
              <p className="br-turbo-offline muted small" role="status">
                Für den KI-Verständnis-Turbo braucht Merkora einen KI-Schlüssel in den Einstellungen – Anhören und Spickzettel funktionieren aber jederzeit offline.
              </p>
            )}
            {turboErr && <span className="form-error small">{turboErr}</span>}
          </div>
        )}

        {!isHook && curTurboMode && activeTurboMeta && (
          curTurboMode === 'visual' && turboVisual ? (
            <div ref={!fig ? visualTopRef : undefined} className="bite-callout simpler br-turbo-panel is-visual">
              <div className="br-turbo-panel-head">
                <span className="bite-callout-head">{activeTurboMeta.heading}</span>
                <button
                  type="button"
                  className="btn ghost sm"
                  aria-label="Grafik ausblenden"
                  onClick={() => biteKey && setActiveTurbo((cur) => ({ ...cur, [biteKey]: null }))}
                >
                  <IconClose size={13} />
                </button>
              </div>
              {renderFigures(
                [turboVisual],
                (f) =>
                  host.saveCard(
                    bite.title || set.topic,
                    `${f.caption ? `<p>${esc(f.caption)}</p>` : ''}${diagramHtml(f.diagram)}`,
                    true,
                  ),
                !fig ? figSync : undefined,
              )}
            </div>
          ) : activeTurboText ? (
            <div className="bite-callout simpler br-turbo-panel">
              <div className="br-turbo-panel-head">
                <span className="bite-callout-head">{activeTurboMeta.heading}</span>
                <button
                  type="button"
                  className="btn ghost sm"
                  aria-label="Erklärung ausblenden"
                  onClick={() => biteKey && setActiveTurbo((cur) => ({ ...cur, [biteKey]: null }))}
                >
                  <IconClose size={13} />
                </button>
              </div>
              <div className="md">
                <Markdown text={activeTurboText} extraGlossary={lessonGlossary} />
              </div>
            </div>
          ) : null
        )}

        {stepCheck && (
          <div className="br-check-wrap">
            {renderBiteCheck({
              key: `${set.id}-${step.id}`,
              check: stepCheck,
              done: stepDone,
              hookMode: isHook,
              actions: checkActionsRef,
              onDone: () => {
                setCheckDoneMap((m) => ({ ...m, [step.id]: true }));
                markSeen(step.id);
              },
              onAccept: (ans) => {
                if (biteIdx === null || set.bites?.[biteIdx]?.check?.type !== 'gap') return;
                host.updateSet?.((cur) =>
                  cur.bites?.[biteIdx]?.check?.type === 'gap'
                    ? {
                        bites: cur.bites.map((x, j) =>
                          j === biteIdx && x.check?.type === 'gap'
                            ? { ...x, check: { ...x.check, answer: [...x.check.answer, ans] } }
                            : x,
                        ),
                      }
                    : {},
                );
              },
            })}
          </div>
        )}
      </div>
    );
  };

  const allTasksList = taskList(set);

  const renderStepContent = () => {
    if (waitingForTasks || (!step && set.tasksPending)) {
      return (
        <article className="br-card br-tasks-pending br-step-enter" key="tasks-pending" role="status" aria-live="polite">
          <div className="br-tasks-pending-pip">
            <PipFace size={54} />
          </div>
          <h3 className="br-tasks-pending-title">
            Pip baut &amp; prüft gerade deine Aufgaben passend zur Erklärung…
          </h3>
          <p className="br-tasks-pending-sub muted">
            Einen kurzen Moment noch – jede Aufgabe wird auf deine Erklärung abgestimmt und vorgeprüft, dann blendet Merkora sie direkt ein.
          </p>
          <div className="br-tasks-pending-bar" aria-hidden="true">
            <span />
          </div>
          <div className="br-tasks-pending-actions">
            {step && (
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  setWaitingForTasks(false);
                  scrollToTop(calmMode);
                }}
              >
                ‹ Nochmal in die Erklärung schauen
              </button>
            )}
            {hasCheats && (
              <button type="button" className="btn outline sm" onClick={onOpenSheet}>
                <IconBulb size={14} /> Spickzettel ansehen
              </button>
            )}
          </div>
        </article>
      );
    }

    if (showComplete) {
      const vocabCount = set.vocab?.length ?? 0;
      return (
        <div className="br-card br-done-card br-step-enter" key="complete">
          {!onDone && (
            <div className="br-done-stats" aria-label="Lektions-Auswertung">
              <div className="br-done-stat">
                <strong>{animAcc} %</strong>
                <span>Beim 1. Versuch</span>
              </div>
              <div className="br-done-stat">
                <strong>+{animXp} XP</strong>
                <span>Gesammelt</span>
              </div>
              <div className="br-done-stat">
                <strong>{animStreak}×</strong>
                <span>Beste Serie</span>
              </div>
            </div>
          )}
          {((vocabCount > 0 && props.onSaveVocab) || onOpenLangDrill) && (
            <div className="br-done-vocab-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {vocabCount > 0 && props.onSaveVocab && (
                <button
                  type="button"
                  className="btn outline sm"
                  disabled={!!vocabSavedMsg}
                  onClick={() => setVocabSavedMsg(props.onSaveVocab?.() || `${vocabCount} Vokabeln gespeichert.`)}
                >
                  {vocabSavedMsg || `${vocabCount} Vokabeln als Karteikarten speichern`}
                </button>
              )}
              {onOpenLangDrill && (
                <button type="button" className="btn outline sm" onClick={onOpenLangDrill}>
                  <IconSparkle size={14} /> Vokabel-Drill im Sprachen-Studio
                </button>
              )}
            </div>
          )}
          {onDone ?? (
            <div className="form-ok">
              {done === n ? 'Alle Aufgaben gelöst – stark!' : 'Alle Schritte dieser Lektion abgeschlossen!'}
            </div>
          )}
          <div className="br-done-review">
            <button type="button" className="link-btn small" onClick={() => setShowComplete(false)}>
              ‹ Zurück zu Schritt {safeIdx + 1}
            </button>
          </div>
          {allSettled && startDone < n && !calmMode && <Confetti count={50} />}
        </div>
      );
    }

    if (inRetry && retryTaskIdx >= 0) {
      const meta = taskMeta(retryTaskIdx, false);
      const retryHost: SetHost = {
        ...host,
        progress: (idx, patch) => {
          setRetryProgs((cur) => ({
            ...cur,
            [idx]: { ...(cur[idx] ?? { tries: 0, hints: 0 }), ...patch },
          }));
          if (patch.solved) {
            host.progress(idx, { solved: true, dunno: false, shown: false, guessed: false });
          }
        },
      };
      const rCtx: TaskCtx = {
        set,
        i: retryTaskIdx,
        prog: activeRetryProg ?? { tries: 0, hints: 0 },
        host: retryHost,
        onNext: advance,
        isLast: retryIdx === retryQueue.length - 1,
        streak,
        isBoss: false,
        hasExternalNext: true,
      };
      return (
        <article
          className="br-card br-task-card br-retry-card br-step-enter"
          style={{ '--tk-c': meta.colorVar } as CSSProperties}
          key={`retry-${retryTaskIdx}-${retryIdx}`}
        >
          <div className="br-phase-banner is-retry" role="note">
            <PipFace size={24} />
            <span>
              <strong>Sicherungs-Runde ({retryIdx + 1} / {retryQueue.length}):</strong> Diese Aufgabe hat vorhin kurz gewackelt — jetzt sitzt sie!
            </span>
          </div>
          <div className="br-kicker-row">
            <span className="br-kicker retry">Wiederholung · {meta.badge}</span>
            {meta.subBadge && <span className="lang-pill">{meta.subBadge}</span>}
            {meta.extraBadge && <span className="lang-grammar-pill">{meta.extraBadge}</span>}
          </div>
          <div className="practice-tasks br-task-inner">{renderTask(retryTaskIdx, rCtx)}</div>
        </article>
      );
    }

    if (!step) return null;

    if (step.kind === 'hook') {
      return (
        <article className={`br-card br-step-enter${dir !== 'init' ? ` anim-${dir}` : ''}`} key={step.id}>
          {renderConceptOrHook(step.bite, null, true)}
        </article>
      );
    }

    if (step.kind === 'concept') {
      return (
        <article className={`br-card br-step-enter${dir !== 'init' ? ` anim-${dir}` : ''}`} key={step.id}>
          {renderConceptOrHook(step.bite, step.biteIndex, false)}
        </article>
      );
    }

    if (step.kind === 'explore' || step.kind === 'example' || step.kind === 'lab') {
      return (
        <article className={`br-card br-step-enter${dir !== 'init' ? ` anim-${dir}` : ''}`} key={step.id}>
          <div className="br-kicker-row">
            <span className="br-kicker explore">
              {step.kind === 'lab'
                ? 'Interaktives Labor'
                : step.kind === 'example'
                  ? 'Beispiel Schritt für Schritt'
                  : hasLabs
                    ? 'Interaktives Labor & Beispiel'
                    : 'Beispiel Schritt für Schritt'}
            </span>
          </div>
          {step.kind !== 'lab' && renderExplanation()}
          {step.kind !== 'example' && (props.renderLab ? props.renderLab() : labsNode) && (
            <div className="br-explore-labs">{props.renderLab ? props.renderLab() : labsNode}</div>
          )}
        </article>
      );
    }

    // Task step
    const ti = step.taskIndex;
    const meta = taskMeta(ti, step.isBoss);
    const ctx: TaskCtx = {
      set,
      i: ti,
      prog: set.progress[ti] ?? { tries: 0, hints: 0 },
      host,
      onNext: advance,
      isLast: safeIdx === steps.length - 1 && allSettled,
      streak,
      isBoss: step.isBoss,
      hasExternalNext: true,
    };

    return (
      <article
        className={`br-card br-task-card br-step-enter${step.isBoss ? ' is-boss' : ''}${dir !== 'init' ? ` anim-${dir}` : ''}`}
        style={{ '--tk-c': step.isBoss ? 'var(--c4)' : meta.colorVar } as CSSProperties}
        key={step.id}
      >
        {step.isBoss && (
          <div className="br-phase-banner is-boss" role="note">
            <PipFace size={24} />
            <span>
              <strong>Finale Challenge:</strong> Jetzt setzt du alles aus dieser Lektion zusammen!
            </span>
          </div>
        )}
        <div className="br-kicker-row">
          {step.isBoss ? (
            <span className="br-kicker boss">★ Finale Challenge</span>
          ) : (
            <span className="br-kicker task">{meta.badge}</span>
          )}
          {meta.subBadge && <span className="lang-pill">{meta.subBadge}</span>}
          {meta.extraBadge && <span className="lang-grammar-pill">{meta.extraBadge}</span>}
          {meta.level ? (
            <span className={`task-level lv-${meta.level}`} title={`Schwierigkeit: ${levelNames[meta.level] ?? ''}`}>
              <i />
              <i />
              <i /> {levelNames[meta.level]}
            </span>
          ) : null}
          {curTaskProg?.fixed && (
            <small className="task-fixed" title="Von Pip geprüft und korrigiert">
              <IconCheck size={11} /> Geprüft
            </small>
          )}
        </div>
        <div className="practice-tasks br-task-inner">{renderTask(ti, ctx)}</div>
      </article>
    );
  };

  const primaryLabel = inRetry
    ? retryIdx === retryQueue.length - 1
      ? l('Lektion abschließen', 'Finish lesson', 'Terminer la leçon')
      : l('Nächste Sicherung', 'Next review', 'Suivant')
    : safeIdx === steps.length - 1
      ? set.tasksPending
        ? l('Weiter zu den Aufgaben', 'Continue to practice', 'Passer aux exercices')
        : allSettled || step?.kind !== 'task'
          ? l('Lektion abschließen', 'Finish lesson', 'Terminer la leçon')
          : l('Weiter', 'Continue', 'Continuer')
      : l('Weiter', 'Continue', 'Continuer');

  const canAdvancePrimary =
    inRetry || step?.kind === 'task' ? canAdvanceTask : isCheckRequiredDone;

  // Dock status & „Warum?“-Drawer metadata (Brilliant-style anchored bottom feedback bar)
  const dockFeedback = (() => {
    if (showComplete || waitingForTasks || !step) return null;
    if (inRetry && retryTaskIdx >= 0) {
      if (!canAdvanceRetry) return null;
      const tk = allTasksList[retryTaskIdx];
      const why = isRetryDone
        ? tk && 'explain' in tk && tk.explain
          ? tk.explain
          : tk?.type === 'calc' && tk.steps.length
            ? tk.steps.join(' · ')
            : tk && 'solution' in tk && tk.solution
              ? tk.solution
              : ''
        : '';
      return {
        tone: activeRetryProg?.solved ? ('ok' as const) : ('warn' as const),
        label: activeRetryProg?.solved ? '✓ Jetzt sitzt sie!' : isRetryDone ? 'Gemerkt' : 'Weiter möglich',
        why,
      };
    }
    if ((step.kind === 'hook' || step.kind === 'concept') && stepCheck && isCheckRequiredDone) {
      return {
        tone: 'ok' as const,
        label: '✓ Verstanden',
        why: stepCheck.why || '',
      };
    }
    if (step.kind === 'task' && canAdvanceTask) {
      const tk = allTasksList[step.taskIndex];
      const why = isTaskDone
        ? tk && 'explain' in tk && tk.explain
          ? tk.explain
          : tk?.type === 'calc' && tk.steps.length
            ? tk.steps.join(' · ')
            : tk && 'solution' in tk && tk.solution
              ? tk.solution
              : ''
        : '';
      if (curTaskProg?.solved) {
        return {
          tone: 'ok' as const,
          label: curTaskProg.guessed ? '✓ Gelöst (als unsicher gemerkt)' : '✓ Stark gelöst!',
          why,
        };
      }
      return {
        tone: 'warn' as const,
        label: isTaskDone ? 'Kommt am Ende nochmal zum Sichern' : 'Weiter möglich · Kommt am Ende nochmal zum Sichern',
        why,
      };
    }
    return null;
  })();

  // Extra tasks Pip may have added dynamically after a mistake stay accessible via steps length
  const totalLabel = inRetry
    ? `Sichern ${retryIdx + 1} / ${retryQueue.length}`
    : `Schritt ${safeIdx + 1} / ${steps.length}`;
  const isFinalCompletedTask =
    !showComplete &&
    !waitingForTasks &&
    ((inRetry && retryIdx === retryQueue.length - 1 && canAdvanceTask) ||
      (!inRetry && step?.kind === 'task' && safeIdx === steps.length - 1 && canAdvanceTask && allSettled));

  const tutorFocus: LessonTutorFocus = (() => {
    if (showComplete || waitingForTasks || !step) return { kind: 'overview', label: lessonTitle || set.topic };
    if (inRetry && retryTaskIdx >= 0 && allTasksList[retryTaskIdx]) {
      return {
        kind: 'task',
        label: `Sichern ${retryIdx + 1}`,
        taskIndex: retryTaskIdx,
        task: allTasksList[retryTaskIdx],
        settled: isRetryDone,
        solved: !!activeRetryProg?.solved,
        lastWrong: activeRetryProg?.last,
      };
    }
    if (step.kind === 'hook') {
      return {
        kind: 'hook',
        label: `Schritt ${safeIdx + 1} · Einstieg`,
        title: step.bite.title,
        text: step.bite.text,
        analogy: step.bite.analogy,
        takeaway: step.bite.takeaway,
      };
    }
    if (step.kind === 'concept') {
      return {
        kind: 'concept',
        label: `Schritt ${safeIdx + 1} · ${step.bite.title}`,
        title: step.bite.title,
        text: step.bite.text,
        analogy: step.bite.analogy,
        pitfall: step.bite.pitfall,
        takeaway: step.bite.takeaway,
      };
    }
    if (step.kind === 'example' || step.kind === 'explore' || step.kind === 'lab') {
      return {
        kind: 'example',
        label: `Schritt ${safeIdx + 1} · ${step.label}`,
        problem: set.example?.problem,
        steps: set.example?.steps,
        answer: set.example?.answer,
        code: set.example?.code || set.program?.code,
      };
    }
    if (step.kind === 'task' && allTasksList[step.taskIndex]) {
      return {
        kind: 'task',
        label: `Schritt ${safeIdx + 1} · ${step.label}`,
        taskIndex: step.taskIndex,
        task: allTasksList[step.taskIndex],
        settled: isTaskDone,
        solved: !!curTaskProg?.solved,
        lastWrong: curTaskProg?.last,
      };
    }
    return { kind: 'overview', label: lessonTitle || set.topic };
  })();

  const hasOverflowMenu = Boolean(onLessonNote || onOpenCompanion || onOpenLangDrill || onSwitchReadAll);
  const whyDrawerOpen = Boolean(!showComplete && !waitingForTasks && whyOpen && dockFeedback?.why);

  return (
    <div className={`br-shell br-wrap${whyDrawerOpen ? ' has-why-open' : ''}`} data-test-tasks={taskList(set).length}>
      <header className="br-topbar">
        <div className="br-top-left">
          {onBack && (
            <button
              type="button"
              className="btn ghost sm br-back-btn"
              onClick={onBack}
              aria-label={backLabel ? `Zurück zu ${backLabel}` : 'Zurück zum Lernpfad'}
              title={backLabel ? `Zurück zu ${backLabel}` : 'Zurück zum Lernpfad'}
            >
              ‹
            </button>
          )}
          <span className="br-lesson-title" title={lessonTitle || set.topic}>
            {lessonTitle || set.topic}
          </span>
        </div>

        <div className="br-progress-wrap">
          <div className="br-progress" role="tablist" aria-label="Lektions-Schritte">
            {steps.map((s, idx) => {
              const st = stepStatus(s, set, seenSet);
              const isCur = !showComplete && !waitingForTasks && idx === safeIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={isCur}
                  title={`${idx + 1}. ${s.label}`}
                  className={
                    'br-seg' +
                    (isCur ? ' is-current' : '') +
                    (st === 'done' ? ' is-done' : st === 'helped' ? ' is-helped' : st === 'skipped' ? ' is-skipped' : '') +
                    (s.kind === 'concept' || s.kind === 'hook' || s.kind === 'explore' || s.kind === 'example' || s.kind === 'lab' ? ' is-theory' : '') +
                    (s.kind === 'task' && s.isBoss ? ' is-boss' : '') +
                    (justDoneId === s.id ? ' is-just-done' : '')
                  }
                  onClick={() => goTo(idx)}
                >
                  {s.kind === 'task' && s.isBoss ? <IconStar size={10} /> : null}
                </button>
              );
            })}
            {retryQueue.map((ti, rIdx) => {
              const rProg = retryProgs[ti];
              const isCur = inRetry && rIdx === retryIdx;
              const isDone = !!rProg?.solved;
              return (
                <button
                  key={`retry-seg-${ti}-${rIdx}`}
                  type="button"
                  title={`Sichern ${rIdx + 1}`}
                  className={
                    'br-seg is-retry' +
                    (isCur ? ' is-current' : '') +
                    (isDone ? ' is-done' : '') +
                    (justDoneId === `retry-seg-${ti}-${rIdx}` ? ' is-just-done' : '')
                  }
                  onClick={() => {
                    setRetryIdx(rIdx);
                    setWhyOpen(false);
                  }}
                />
              );
            })}
            {set.tasksPending &&
              Array.from({ length: 3 }, (_, k) => (
                <span
                  key={`pending-seg-${k}`}
                  className="br-seg is-pending"
                  title="Pip erstellt gerade deine Aufgaben…"
                  aria-hidden="true"
                />
              ))}
          </div>
          <div className="br-progress-sr" aria-hidden="true">
            <span style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="br-top-right" style={{ position: 'relative' }}>
          {streak >= 2 && (
            <span className="lesson-streak-pill" title="Fehlerfreie Serie in Folge">
              🔥 {streak}×
            </span>
          )}
          <span className="lesson-xp-pill" title="In dieser Lektion gesammelte XP">
            +{sessionStats.earnedXp} XP
          </span>
          {xpPop && (
            <span key={xpPop.id} className={`xp-float-pop${xpPop.boss ? ' boss' : ''}`} aria-hidden="true">
              +{xpPop.xp} XP{xpPop.boss ? ' · ★ Finale!' : xpPop.combo >= 3 ? ` · ${xpPop.combo}× Serie` : ''}
            </span>
          )}
          {hasCheats && (
            <button
              type="button"
              className="btn ghost sm br-icon-tool"
              onClick={onOpenSheet}
              title="Spickzettel · Theorie auf einen Blick"
              aria-label="Spickzettel öffnen"
            >
              <IconBulb size={15} />
              <span className="br-tool-text">Spicken</span>
            </button>
          )}
          <button
            type="button"
            className={`btn ghost sm br-icon-tool br-tutor-btn${tutorOpen ? ' is-open' : ''}${hasChat ? ' has-chat' : ''}`}
            aria-expanded={tutorOpen}
            onClick={() => (setTutorOpen((o) => !o), setNoteOpen(false), setMenuOpen(false))}
            title={l('KI-Tutor Pip zu dieser Lektion fragen', 'Ask AI Tutor about this lesson', 'Demander au tuteur IA')}
            aria-label={l('Pip fragen', 'Ask Pip', 'Demander à Pip')}
          >
            <IconChat size={15} />
            <span className="br-tool-text">{l('Pip fragen', 'Ask Pip', 'Demander')}</span>
            {hasChat && <span className="br-tutor-dot" aria-hidden="true" />}
          </button>
          <button
            type="button"
            className={`btn ghost sm br-icon-tool br-sidebar-tool${!focusOn ? ' is-open' : ''}`}
            aria-pressed={!focusOn}
            onClick={() => setFocus(!focusOn)}
            title={focusOn ? l('Seitenleiste einblenden', 'Show sidebar', 'Afficher la barre') : l('Seitenleiste ausblenden', 'Hide sidebar', 'Masquer la barre')}
            aria-label={focusOn ? l('Seitenleiste einblenden', 'Show sidebar', 'Afficher la barre') : l('Seitenleiste ausblenden', 'Hide sidebar', 'Masquer la barre')}
          >
            <IconSidebar size={15} />
          </button>
          {hasOverflowMenu && (
            <div ref={menuWrapRef} className="br-more-wrap">
              <button
                type="button"
                className={`btn ghost sm br-icon-tool br-more-btn${menuOpen ? ' is-open' : ''}${hasNote ? ' has-note' : ''}`}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((o) => !o)}
                title="Weitere Werkzeuge (Notiz, Begleiter, Ansicht)"
                aria-label="Weitere Werkzeuge"
              >
                <IconMore size={16} />
                {hasNote && <span className="br-tutor-dot" aria-hidden="true" />}
              </button>
              {menuOpen && (
                <div className="br-menu-pop" role="menu" aria-label="Lektions-Werkzeuge">
                  {onLessonNote && (
                    <button
                      type="button"
                      role="menuitem"
                      className={`br-menu-item${noteOpen || hasNote ? ' is-active' : ''}`}
                      onClick={() => {
                        setNoteOpen((o) => !o);
                        setTutorOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      <IconNote size={15} />
                      <span>{hasNote ? 'Notiz bearbeiten' : 'Lektions-Notiz'}</span>
                    </button>
                  )}
                  {onOpenCompanion && (
                    <button
                      type="button"
                      role="menuitem"
                      className="br-menu-item"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenCompanion();
                      }}
                    >
                      <IconPopout size={15} />
                      <span>Live-Begleiter öffnen</span>
                    </button>
                  )}
                  {onOpenLangDrill && (
                    <button
                      type="button"
                      role="menuitem"
                      className="br-menu-item"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenLangDrill();
                      }}
                    >
                      <IconSparkle size={15} />
                      <span>Vokabel-Drill im Sprachen-Studio</span>
                    </button>
                  )}
                  {onSwitchReadAll && (
                    <button
                      type="button"
                      role="menuitem"
                      className="br-menu-item"
                      onClick={() => {
                        setMenuOpen(false);
                        onSwitchReadAll();
                      }}
                    >
                      <IconList size={15} />
                      <span>{l('Alles auf einer Seite', 'All on one page', 'Tout sur une page')}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {noteOpen && onLessonNote && (
        <div className="br-note-drawer">
          <textarea
            className="input sm"
            rows={3}
            value={lessonNote ?? ''}
            placeholder="Eigene Merksätze, Formeln oder Eselsbrücken zu dieser Lektion …"
            aria-label="Persönliche Lektions-Notiz"
            onChange={(e) => onLessonNote(e.target.value)}
          />
        </div>
      )}

      <div ref={stageRef} className="br-stage">
        {renderStepContent()}
      </div>

      {!showComplete &&
        !waitingForTasks &&
        step &&
        typeof document !== 'undefined' &&
        createPortal(
          <footer className={`br-dock${dockFeedback ? ` is-${dockFeedback.tone}` : ''}${whyDrawerOpen ? ' is-why-open' : ''}`}>
            {whyOpen && dockFeedback?.why && (
              <div className="br-why-drawer" role="region" aria-label="Begründung">
                <div className="br-why-drawer-inner">
                  <span className="br-why-head">Warum ist das so?</span>
                  <div className="br-why-text">
                    <CardContent text={dockFeedback.why} />
                  </div>
                </div>
              </div>
            )}
            <div className="br-dock-inner">
              <div className="br-dock-left">
                {!inRetry && safeIdx > 0 && (
                  <button type="button" className="btn ghost sm" onClick={() => goTo(safeIdx - 1)}>
                    ‹ {l('Zurück', 'Back', 'Retour')}
                  </button>
                )}
                {!inRetry && !canAdvancePrimary && (
                  <button type="button" className="btn ghost sm" onClick={skipStep}>
                    {l('Überspringen', 'Skip', 'Passer')}
                  </button>
                )}
                {dockFeedback && (
                  <span className={`br-dock-status ${dockFeedback.tone}`}>{dockFeedback.label}</span>
                )}
                {dockFeedback?.why && (
                  <button
                    type="button"
                    className="btn ghost sm br-why-btn"
                    aria-expanded={whyOpen}
                    onClick={() => setWhyOpen((o) => !o)}
                  >
                    <IconBulb size={13} /> {whyOpen ? l('Ausblenden', 'Hide', 'Masquer') : l('Warum?', 'Why?', 'Pourquoi ?')}
                  </button>
                )}
              </div>
              <span className="br-dock-counter muted small">{totalLabel}</span>
              <div className="br-dock-right">
                {inRetry && (!canAdvanceTask || retryIdx < retryQueue.length - 1) && (
                  <button
                    type="button"
                    className="btn outline br-finish-now"
                    onClick={() => {
                      playUi('level');
                      setRetryQueue([]);
                      setShowComplete(true);
                    }}
                  >
                    {l('Direkt abschließen', 'Finish now', 'Terminer')}
                  </button>
                )}
                {(inRetry || step.kind === 'task') && !canAdvanceTask ? (
                  isFirstMiss ? (
                    <span className="br-dock-hint muted small">
                      {l('Nochmal probieren – ein Hinweis hilft dir weiter', 'Try once more – a hint can help', 'Essaie encore une fois')}
                    </span>
                  ) : (
                    !inRetry && (
                      <span className="br-dock-hint muted small">{l('Aufgabe direkt oben lösen', 'Solve task above', 'Résoudre ci-dessus')}</span>
                    )
                  )
                ) : (
                  <button
                    type="button"
                    className={`btn primary br-cta${isFinalCompletedTask ? ' is-finish' : ''}`}
                    disabled={!canAdvancePrimary}
                    onClick={advance}
                  >
                    {primaryLabel} <IconChevron size={15} />
                    {canAdvancePrimary && (
                      <kbd className="br-cta-kbd" aria-hidden="true">
                        ↵
                      </kbd>
                    )}
                  </button>
                )}
              </div>
            </div>
          </footer>,
          document.body,
        )}
      <LessonTutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        set={set}
        host={host}
        lessonTitle={lessonTitle}
        lessonNote={lessonNote}
        onLessonNote={onLessonNote}
        focus={tutorFocus}
      />
    </div>
  );
}
