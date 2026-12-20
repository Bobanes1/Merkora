import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { completeJson, hasKey } from '../../lib/ai';
import { diagramHtml } from '../../lib/diagram';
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
  isFigurePlausibleForSet,
  LESSON_FORMAT_META,
  parseSimplerBite,
  problemCount,
  settledCount,
  simplerBitePrompt,
  solvedCount,
  taskList,
  type Bite,
  type BiteCheck,
  type PracticeFigure,
  type PracticeSet,
  type ProblemProgress,
} from '../../lib/practice';
import type { SessionStats } from '../../lib/practiceFlow';
import { speak, stopSpeaking, useCanSpeak } from '../../lib/speech';
import { biteSpeechParts } from '../../lib/speechText';
import { playUi } from '../../lib/uiSound';
import { useCountUp } from '../../lib/useCountUp';
import { CardContent } from '../CardContent';
import {
  IconBulb,
  IconChat,
  IconCheck,
  IconChevron,
  IconClose,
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
import { Confetti } from '../Mascot';
import { useLiveSpeechHighlight } from '../useLiveSpeechHighlight';
import type { SetHost, TaskCtx } from './TaskPrimitives';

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
  renderFigures: (figures: PracticeFigure[], onSaveCard: (f: PracticeFigure) => string | void) => ReactNode;
  renderExplanation: () => ReactNode;
  renderLab?: (labIndex?: number) => ReactNode;
  onSaveVocab?: () => string | void;
  renderTask: (idx: number, ctx: TaskCtx) => ReactNode;
  taskMeta: (idx: number, isBoss: boolean) => { badge: string; hint: string; colorVar: string; level?: number };
  levelNames: Record<number, string>;
  hasLabs: boolean;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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
    onOpenSheet,
    onDone,
    onBack,
    backLabel,
    onOpenCompanion,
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
  const [stepIdx, setStepIdx] = useState(() => initialStepIndex(steps, set));
  const [seenList, setSeenList] = useState<string[]>(() =>
    Array.from(effectiveSeenSteps(steps, set)),
  );
  const seenRef = useRef(seenList);
  seenRef.current = seenList;
  const [checkDoneMap, setCheckDoneMap] = useState<Record<string, boolean>>({});
  const [showComplete, setShowComplete] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const [vocabSavedMsg, setVocabSavedMsg] = useState('');
  const [dir, setDir] = useState<'init' | 'next' | 'prev'>('init');

  // Adaptive end-of-lesson retry loop („Nochmal sichern“)
  const [sessionMissed, setSessionMissed] = useState<Set<number>>(() => new Set());
  const prevProgRef = useRef<ProblemProgress[]>(set.progress);
  const [retryQueue, setRetryQueue] = useState<number[]>([]);
  const [retryIdx, setRetryIdx] = useState(0);
  const [retryProgs, setRetryProgs] = useState<Record<number, ProblemProgress>>({});

  // Concept tool states (per step)
  const [speaking, setSpeaking] = useState(false);
  const [busySimple, setBusySimple] = useState(false);
  const [simpleErr, setSimpleErr] = useState('');
  const [localSimpler, setLocalSimpler] = useState<Record<string, string>>({});
  const [hideSimpler, setHideSimpler] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const checkActionsRef = useRef<{ pick?: (j: number) => void; primary?: () => void }>({});

  const safeIdx = Math.max(0, Math.min(stepIdx, Math.max(0, steps.length - 1)));
  const step = steps[safeIdx];
  const nextStep = steps[safeIdx + 1];
  const stepCheck = activeBiteCheck(step, nextStep);
  const speechScope = `br-${set.id}-${step?.id ?? 'none'}`;
  useLiveSpeechHighlight(stageRef, speechScope);

  useEffect(() => {
    setStepIdx(initialStepIndex(steps, set));
    const initSeen = Array.from(effectiveSeenSteps(steps, set));
    seenRef.current = initSeen;
    setSeenList(initSeen);
    setCheckDoneMap({});
    setShowComplete(false);
    setWhyOpen(false);
    setVocabSavedMsg('');
    setSessionMissed(new Set());
    prevProgRef.current = set.progress;
    setRetryQueue([]);
    setRetryIdx(0);
    setRetryProgs({});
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

  const seenSet = useMemo(() => new Set(seenList), [seenList]);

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
      setSimpleErr('');
      setHideSimpler(false);
      setWhyOpen(false);
      setRetryQueue([]);
      setRetryIdx(0);
      checkActionsRef.current = {};
      if (target >= steps.length) {
        setShowComplete(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const clamped = Math.max(0, Math.min(steps.length - 1, target));
      setShowComplete(false);
      setDir(clamped >= safeIdx ? 'next' : 'prev');
      setStepIdx(clamped);
      host.updateSet?.({ step: clamped });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [host, safeIdx, steps.length],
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
  const isRetrySettled = Boolean(
    activeRetryProg?.solved ||
      activeRetryProg?.dunno ||
      activeRetryProg?.shown ||
      (activeRetryProg?.tries ?? 0) > 0,
  );

  const curTaskProg = step?.kind === 'task' ? set.progress[step.taskIndex] : undefined;
  const isTaskSettled = inRetry
    ? isRetrySettled
    : step?.kind === 'task' &&
      !!(curTaskProg?.solved || curTaskProg?.dunno || curTaskProg?.shown || (curTaskProg?.tries ?? 0) > 0);

  const advance = useCallback(() => {
    setWhyOpen(false);
    if (inRetry) {
      if (retryIdx < retryQueue.length - 1) {
        playUi('step');
        setRetryIdx((r) => r + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        playUi('level');
        setRetryQueue([]);
        setShowComplete(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (!step) return;
    markSeen(step.id);
    if (safeIdx < steps.length - 1) {
      playUi('step');
      goTo(safeIdx + 1);
    } else {
      const missed = collectRetryTasks(set, sessionMissed);
      if (missed.length > 0) {
        playUi('step');
        setRetryQueue(missed);
        setRetryIdx(0);
        setRetryProgs({});
        setShowComplete(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        playUi('level');
        setShowComplete(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [goTo, inRetry, markSeen, retryIdx, retryQueue.length, safeIdx, sessionMissed, set, step, steps.length]);

  const skipStep = useCallback(() => {
    if (!step) return;
    markSeen(step.id);
    if (safeIdx < steps.length - 1) {
      goTo(safeIdx + 1);
    } else {
      setShowComplete(true);
    }
  }, [goTo, markSeen, safeIdx, step, steps.length]);

  // Keyboard navigation: 1-4 for immediate bite checks, Enter to continue, Arrows between steps
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const el = e.target as HTMLElement;
      if (el.closest?.('input, textarea, select, [contenteditable="true"], .code-editor, .lab, .cheat-sheet, .modal-backdrop')) {
        return;
      }
      if (e.key === 'Escape') {
        if (tutorOpen) setTutorOpen(false);
        else if (noteOpen) setNoteOpen(false);
        return;
      }
      if (showComplete || tutorOpen) return;
      if (inRetry || step?.kind === 'task') {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (el.tagName !== 'BUTTON' && el.tagName !== 'A'))) {
          const box = stageRef.current;
          const btn =
            box?.querySelector<HTMLButtonElement>('[data-primary]:not(:disabled)') ??
            box?.querySelector<HTMLButtonElement>('.btn.primary:not(:disabled)');
          if (btn) {
            e.preventDefault();
            btn.click();
          } else if (isTaskSettled) {
            e.preventDefault();
            advance();
          }
          return;
        }
      } else if ((step?.kind === 'hook' || step?.kind === 'concept') && stepCheck) {
        if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-4]$/.test(e.key)) {
          checkActionsRef.current.pick?.(Number(e.key) - 1);
          return;
        }
        if (e.key === 'Enter' && el.tagName !== 'BUTTON' && el.tagName !== 'A') {
          e.preventDefault();
          if (isCheckRequiredDone) advance();
          else checkActionsRef.current.primary?.();
          return;
        }
      } else if (e.key === 'Enter' && el.tagName !== 'BUTTON' && el.tagName !== 'A') {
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
  }, [advance, goTo, inRetry, isCheckRequiredDone, isTaskSettled, noteOpen, safeIdx, showComplete, step, stepCheck, steps.length, tutorOpen]);

  if (!step) return null;

  const progressPct = showComplete ? 100 : timelineProgressPct(steps, set, seenSet);
  const fmtMeta = set.format ? LESSON_FORMAT_META[set.format] : null;
  const hasNote = Boolean(lessonNote?.trim());
  const hasChat = (set.chat?.length ?? 0) > 0;
  const bites = set.bites ?? [];
  const hasCheats = bites.length > 0 || (set.figures?.length ?? 0) > 0 || (set.vocab?.length ?? 0) > 0;

  const toggleSpeak = (bite: Bite) => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(biteSpeechParts(bite), () => setSpeaking(false), { scope: speechScope });
  };

  const simplifyBite = async (biteIdx: number, bite: Bite) => {
    setBusySimple(true);
    setSimpleErr('');
    try {
      const p = simplerBitePrompt(set.topic, bite, host.level);
      const txt = parseSimplerBite(await completeJson(p.system, p.user, p.maxTokens));
      if (!txt) throw new Error('Die KI hat keine einfachere Erklärung geliefert. Bitte nochmal versuchen.');
      setLocalSimpler((cur) => ({ ...cur, [`b-${biteIdx}`]: txt }));
      setHideSimpler(false);
      if (set.bites?.[biteIdx] && host.updateSet) {
        host.updateSet((cur) =>
          cur.bites?.[biteIdx]
            ? { bites: cur.bites.map((x, j) => (j === biteIdx ? { ...x, simpler: txt } : x)) }
            : {},
        );
      }
    } catch (e) {
      setSimpleErr(e instanceof Error ? e.message : 'Fehler bei der Erklärung.');
    } finally {
      setBusySimple(false);
    }
  };

  const renderConceptOrHook = (bite: Bite, biteIdx: number | null, isHook: boolean) => {
    const rawFig = bite.figure !== undefined ? set.figures?.[bite.figure] : undefined;
    const fig = rawFig && isFigurePlausibleForSet(rawFig, set) ? rawFig : undefined;
    const simplerText = bite.simpler ?? (biteIdx !== null ? localSimpler[`b-${biteIdx}`] : undefined);
    const stepDone = !!checkDoneMap[step.id] || seenSet.has(step.id);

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
        </div>

        {fig && (
          <div className="br-visual-top">
            {renderFigures([fig], (f) =>
              host.saveCard(
                bite.title || set.topic,
                `${f.caption ? `<p>${esc(f.caption)}</p>` : ''}${diagramHtml(f.diagram)}`,
                true,
              ),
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
            <Markdown text={bite.text} />
          </div>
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

        {(bite.analogy || bite.pitfall) && (
          <div className="br-callout-chips">
            {bite.analogy && (
              <details className="br-chip-details">
                <summary>Alltagsbild ansehen</summary>
                <div className="br-chip-body">
                  <CardContent text={bite.analogy} />
                </div>
              </details>
            )}
            {bite.pitfall && (
              <details className="br-chip-details pitfall">
                <summary>Typische Falle</summary>
                <div className="br-chip-body">
                  <CardContent text={bite.pitfall} />
                </div>
              </details>
            )}
          </div>
        )}

        {!isHook && biteIdx !== null && (canSpeak || hasKey() || simplerText) && (
          <div className="br-inline-tools">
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
            {simplerText ? (
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setHideSimpler((h) => !h)}
              >
                <IconSparkle size={14} /> {hideSimpler ? 'Einfache Version' : 'Ausblenden'}
              </button>
            ) : (
              hasKey() && (
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => void simplifyBite(biteIdx, bite)}
                  disabled={busySimple}
                >
                  <IconSparkle size={14} /> {busySimple ? 'Pip erklärt …' : 'Noch einfacher'}
                </button>
              )
            )}
            {simpleErr && <span className="form-error small">{simpleErr}</span>}
          </div>
        )}

        {simplerText && !hideSimpler && (
          <div className="bite-callout simpler">
            <span className="bite-callout-head">Noch einfacher erklärt</span>
            <div className="md">
              <Markdown text={simplerText} />
            </div>
          </div>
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
    if (showComplete) {
      const vocabCount = set.vocab?.length ?? 0;
      return (
        <div className="br-card br-done-card br-step-enter" key="complete">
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
          {vocabCount > 0 && props.onSaveVocab && (
            <div className="br-done-vocab-bar">
              <button
                type="button"
                className="btn outline sm"
                disabled={!!vocabSavedMsg}
                onClick={() => setVocabSavedMsg(props.onSaveVocab?.() || `${vocabCount} Vokabeln gespeichert.`)}
              >
                {vocabSavedMsg || `${vocabCount} Vokabeln als Karteikarten speichern`}
              </button>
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
          <div className="br-retry-banner">
            <div>
              <strong>Nochmal sichern ({retryIdx + 1} / {retryQueue.length})</strong>
              <small>Diese Aufgabe hat vorhin kurz gewackelt — jetzt sitzt sie!</small>
            </div>
          </div>
          <div className="br-kicker-row">
            <span className="br-kicker retry">Wiederholung · {meta.badge}</span>
          </div>
          <div className="practice-tasks br-task-inner">{renderTask(retryTaskIdx, rCtx)}</div>
        </article>
      );
    }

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
        <div className="br-kicker-row">
          {step.isBoss ? (
            <span className="br-kicker boss">★ Finale Challenge</span>
          ) : (
            <span className="br-kicker task">{meta.badge}</span>
          )}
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
      ? allSettled || step.kind !== 'task'
        ? l('Lektion abschließen', 'Finish lesson', 'Terminer la leçon')
        : l('Weiter', 'Continue', 'Continuer')
      : l('Weiter', 'Continue', 'Continuer');

  const canAdvancePrimary =
    inRetry || step.kind === 'task' ? isTaskSettled : isCheckRequiredDone;

  // Dock status & „Warum?“-Drawer metadata (Brilliant-style anchored bottom feedback bar)
  const dockFeedback = (() => {
    if (showComplete) return null;
    if (inRetry && retryTaskIdx >= 0) {
      if (!isRetrySettled) return null;
      const tk = allTasksList[retryTaskIdx];
      const why =
        tk && 'explain' in tk && tk.explain
          ? tk.explain
          : tk?.type === 'calc' && tk.steps.length
            ? tk.steps.join(' · ')
            : tk && 'solution' in tk && tk.solution
              ? tk.solution
              : '';
      return {
        tone: activeRetryProg?.solved ? ('ok' as const) : ('warn' as const),
        label: activeRetryProg?.solved ? '✓ Jetzt sitzt sie!' : 'Gemerkt',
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
    if (step.kind === 'task' && isTaskSettled) {
      const tk = allTasksList[step.taskIndex];
      const why =
        tk && 'explain' in tk && tk.explain
          ? tk.explain
          : tk?.type === 'calc' && tk.steps.length
            ? tk.steps.join(' · ')
            : tk && 'solution' in tk && tk.solution
              ? tk.solution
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
        label: 'Kommt am Ende nochmal zum Sichern',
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
    ((inRetry && retryIdx === retryQueue.length - 1 && isTaskSettled) ||
      (!inRetry && step.kind === 'task' && safeIdx === steps.length - 1 && isTaskSettled && allSettled));

  const tutorFocus: LessonTutorFocus = (() => {
    if (showComplete) return { kind: 'overview', label: lessonTitle || set.topic };
    if (inRetry && retryTaskIdx >= 0 && allTasksList[retryTaskIdx]) {
      return {
        kind: 'task',
        label: `Sichern ${retryIdx + 1}`,
        taskIndex: retryTaskIdx,
        task: allTasksList[retryTaskIdx],
        settled: isRetrySettled,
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
        settled: isTaskSettled,
        solved: !!curTaskProg?.solved,
        lastWrong: curTaskProg?.last,
      };
    }
    return { kind: 'overview', label: lessonTitle || set.topic };
  })();

  return (
    <div className="br-shell" data-test-tasks={taskList(set).length}>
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
              const isCur = !showComplete && idx === safeIdx;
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
                    (s.kind === 'task' && s.isBoss ? ' is-boss' : '')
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
                    (isDone ? ' is-done' : '')
                  }
                  onClick={() => {
                    setRetryIdx(rIdx);
                    setWhyOpen(false);
                  }}
                />
              );
            })}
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
          {onOpenCompanion && (
            <button
              type="button"
              className="btn ghost sm br-icon-tool"
              onClick={onOpenCompanion}
              title="Live-Begleiter als eigenes Fenster neben deinem Programm öffnen"
              aria-label="Live-Begleiter öffnen"
            >
              <IconPopout size={15} />
              <span className="br-tool-text">Begleiter</span>
            </button>
          )}
          <button
            type="button"
            className={`btn ghost sm br-icon-tool br-tutor-btn${tutorOpen ? ' is-open' : ''}${hasChat ? ' has-chat' : ''}`}
            aria-expanded={tutorOpen}
            onClick={() => (setTutorOpen((o) => !o), setNoteOpen(false))}
            title={l('KI-Tutor Pip zu dieser Lektion fragen', 'Ask AI Tutor about this lesson', 'Demander au tuteur IA')}
            aria-label={l('KI-Tutor öffnen', 'Open AI Tutor', 'Ouvrir le tuteur IA')}
          >
            <IconChat size={15} />
            <span className="br-tool-text">{l('Fragen', 'Ask AI', 'Demander')}</span>
            {hasChat && <span className="br-tutor-dot" aria-hidden="true" />}
          </button>
          {onLessonNote && (
            <button
              type="button"
              className={`btn ghost sm br-icon-tool${hasNote ? ' has-note' : ''}`}
              aria-expanded={noteOpen}
              onClick={() => (setNoteOpen((o) => !o), setTutorOpen(false))}
              title="Persönliche Lektions-Notiz"
              aria-label="Notiz öffnen"
            >
              <IconNote size={15} />
            </button>
          )}
          <button
            type="button"
            className={`btn ghost sm br-icon-tool${!focusOn ? ' is-open' : ''}`}
            aria-pressed={!focusOn}
            onClick={() => setFocus(!focusOn)}
            title={focusOn ? l('Seitenleiste einblenden', 'Show sidebar', 'Afficher la barre') : l('Seitenleiste ausblenden', 'Hide sidebar', 'Masquer la barre')}
            aria-label={focusOn ? l('Seitenleiste einblenden', 'Show sidebar', 'Afficher la barre') : l('Seitenleiste ausblenden', 'Hide sidebar', 'Masquer la barre')}
          >
            <IconSidebar size={15} />
          </button>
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
        typeof document !== 'undefined' &&
        createPortal(
          <footer className={`br-dock${dockFeedback ? ` is-${dockFeedback.tone}` : ''}`}>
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
                {inRetry && (!isTaskSettled || retryIdx < retryQueue.length - 1) && (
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
                {(inRetry || step.kind === 'task') && !isTaskSettled ? (
                  !inRetry && (
                    <span className="br-dock-hint muted small">{l('Aufgabe direkt oben lösen', 'Solve task above', 'Résoudre ci-dessus')}</span>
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
