import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { completeJson, hasKey } from '../../lib/ai';
import { diagramHtml } from '../../lib/diagram';
import {
  effectiveSeenSteps,
  initialStepIndex,
  stepStatus,
  timelineProgressPct,
  type LessonStep,
} from '../../lib/lessonTimeline';
import {
  LESSON_FORMAT_META,
  parseSimplerBite,
  parseSingleFigure,
  problemCount,
  settledCount,
  simplerBitePrompt,
  solvedCount,
  taskList,
  visualForSectionPrompt,
  VISUAL_STYLE_OPTIONS,
  type Bite,
  type BiteCheck,
  type PracticeFigure,
  type PracticeSet,
} from '../../lib/practice';
import type { SessionStats } from '../../lib/practiceFlow';
import { speak, stopSpeaking, useCanSpeak } from '../../lib/speech';
import { biteSpeechParts } from '../../lib/speechText';
import { playUi } from '../../lib/uiSound';
import { CardContent } from '../CardContent';
import {
  IconBulb,
  IconCheck,
  IconChevron,
  IconClose,
  IconImage,
  IconMore,
  IconNote,
  IconSparkle,
  IconSpeaker,
  IconSpeakerOff,
  IconStar,
  IconTarget,
} from '../Icons';
import { Markdown } from '../Markdown';
import { Confetti } from '../Mascot';
import { useLiveSpeechHighlight } from '../useLiveSpeechHighlight';
import type { SetHost, TaskCtx } from './PracticeSetView';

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
  onSwitchReadAll: () => void;
  onOpenSheet: () => void;
  onDone?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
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
    onSwitchReadAll,
    onOpenSheet,
    onDone,
    onBack,
    backLabel,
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
  const [stepIdx, setStepIdx] = useState(() => initialStepIndex(steps, set));
  const [seenList, setSeenList] = useState<string[]>(() =>
    Array.from(effectiveSeenSteps(steps, set)),
  );
  const seenRef = useRef(seenList);
  seenRef.current = seenList;
  const [checkDoneMap, setCheckDoneMap] = useState<Record<string, boolean>>({});
  const [showComplete, setShowComplete] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [dir, setDir] = useState<'init' | 'next' | 'prev'>('init');

  // Concept tool states (per step)
  const [speaking, setSpeaking] = useState(false);
  const [busySimple, setBusySimple] = useState(false);
  const [simpleErr, setSimpleErr] = useState('');
  const [busyVisual, setBusyVisual] = useState(false);
  const [visualErr, setVisualErr] = useState('');
  const [styleOpen, setStyleOpen] = useState(false);
  const [localSimpler, setLocalSimpler] = useState<Record<string, string>>({});
  const [hideSimpler, setHideSimpler] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const checkActionsRef = useRef<{ pick?: (j: number) => void; primary?: () => void }>({});

  const safeIdx = Math.max(0, Math.min(stepIdx, Math.max(0, steps.length - 1)));
  const step = steps[safeIdx];
  const speechScope = `br-${set.id}-${step?.id ?? 'none'}`;
  useLiveSpeechHighlight(stageRef, speechScope);

  useEffect(() => {
    setStepIdx(initialStepIndex(steps, set));
    const initSeen = Array.from(effectiveSeenSteps(steps, set));
    seenRef.current = initSeen;
    setSeenList(initSeen);
    setCheckDoneMap({});
    setShowComplete(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set.id]);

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
      setVisualErr('');
      setStyleOpen(false);
      setHideSimpler(false);
      setMenuOpen(false);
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

  const isCheckRequiredDone =
    !step ||
    (step.kind !== 'hook' && step.kind !== 'concept') ||
    !step.bite.check ||
    !!checkDoneMap[step.id] ||
    seenSet.has(step.id);

  const curTaskProg = step?.kind === 'task' ? set.progress[step.taskIndex] : undefined;
  const isTaskSettled =
    step?.kind === 'task' &&
    !!(curTaskProg?.solved || curTaskProg?.dunno || curTaskProg?.shown);

  const advance = useCallback(() => {
    if (!step) return;
    markSeen(step.id);
    if (safeIdx < steps.length - 1) {
      playUi('step');
      goTo(safeIdx + 1);
    } else {
      playUi('level');
      setShowComplete(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [goTo, markSeen, safeIdx, step, steps.length]);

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
        if (menuOpen) setMenuOpen(false);
        else if (noteOpen) setNoteOpen(false);
        return;
      }
      if (showComplete) return;
      if ((step?.kind === 'hook' || step?.kind === 'concept') && step.bite.check) {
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
      } else if (step?.kind === 'task') {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (el.tagName !== 'BUTTON' && el.tagName !== 'A'))) {
          const box = stageRef.current;
          const btn =
            box?.querySelector<HTMLButtonElement>('[data-primary]:not(:disabled)') ??
            box?.querySelector<HTMLButtonElement>('.btn.primary:not(:disabled)');
          if (btn) {
            e.preventDefault();
            btn.click();
          }
          return;
        }
      } else if (e.key === 'Enter' && el.tagName !== 'BUTTON' && el.tagName !== 'A') {
        e.preventDefault();
        advance();
        return;
      }

      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const nextIdx = safeIdx + (e.key === 'ArrowRight' ? 1 : -1);
        if (nextIdx >= 0 && nextIdx < steps.length) goTo(nextIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance, goTo, isCheckRequiredDone, menuOpen, noteOpen, safeIdx, showComplete, step, steps.length]);

  if (!step) return null;

  const progressPct = showComplete ? 100 : timelineProgressPct(steps, set, seenSet);
  const fmtMeta = set.format ? LESSON_FORMAT_META[set.format] : null;
  const hasNote = Boolean(lessonNote?.trim());
  const bites = set.bites ?? [];
  const hasCheats = bites.length > 0 || (set.figures?.length ?? 0) > 0;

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
        host.updateSet({
          bites: set.bites.map((x, j) => (j === biteIdx ? { ...x, simpler: txt } : x)),
        });
      }
    } catch (e) {
      setSimpleErr(e instanceof Error ? e.message : 'Fehler bei der Erklärung.');
    } finally {
      setBusySimple(false);
    }
  };

  const visualizeBite = async (biteIdx: number, bite: Bite, style = 'auto') => {
    if (!host.updateSet) return;
    setBusyVisual(true);
    setVisualErr('');
    setStyleOpen(false);
    try {
      const p = visualForSectionPrompt(
        set.topic,
        set.kind,
        bite.title || `Konzept ${biteIdx + 1}`,
        bite.text,
        style,
        host.level,
      );
      const created = parseSingleFigure(await completeJson(p.system, p.user, p.maxTokens));
      if (!created) throw new Error('Die KI hat gerade keine gültige Grafik geliefert.');
      const nextFigs = [...(set.figures ?? [])];
      let targetIdx = bite.figure;
      if (targetIdx !== undefined && targetIdx < nextFigs.length) {
        nextFigs[targetIdx] = created;
      } else {
        targetIdx = nextFigs.length;
        nextFigs.push(created);
      }
      const baseBites = set.bites?.length ? set.bites : [];
      if (baseBites.length) {
        const nextBites = baseBites.map((x, j) => (j === biteIdx ? { ...x, figure: targetIdx } : x));
        host.updateSet({ figures: nextFigs, bites: nextBites });
      } else {
        host.updateSet({ figures: nextFigs });
      }
    } catch (e) {
      setVisualErr(e instanceof Error ? e.message : 'Grafik konnte nicht erstellt werden.');
    } finally {
      setBusyVisual(false);
    }
  };

  const renderConceptOrHook = (bite: Bite, biteIdx: number | null, isHook: boolean) => {
    const fig = bite.figure !== undefined ? set.figures?.[bite.figure] : undefined;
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
            {hasKey() && host.updateSet && !fig && (
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => void visualizeBite(biteIdx, bite, 'auto')}
                disabled={busyVisual}
              >
                <IconImage size={14} /> {busyVisual ? 'Zeichne …' : 'Grafik zeigen'}
              </button>
            )}
            {hasKey() && host.updateSet && fig && (
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setStyleOpen((o) => !o)}
                disabled={busyVisual}
              >
                <IconImage size={14} /> {busyVisual ? 'Zeichne neu …' : 'Andere Grafik'}
              </button>
            )}
            {simpleErr && <span className="form-error small">{simpleErr}</span>}
            {visualErr && <span className="form-error small">{visualErr}</span>}
          </div>
        )}

        {styleOpen && !isHook && biteIdx !== null && hasKey() && host.updateSet && (
          <div className="visual-style-bar" role="group" aria-label="Darstellungsform wählen">
            <small className="muted">Stil:</small>
            {VISUAL_STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="btn outline sm"
                disabled={busyVisual}
                onClick={() => void visualizeBite(biteIdx, bite, opt.id)}
              >
                {opt.label}
              </button>
            ))}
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

        {bite.check && (
          <div className="br-check-wrap">
            {renderBiteCheck({
              key: `${set.id}-${step.id}`,
              check: bite.check,
              done: stepDone,
              hookMode: isHook,
              actions: checkActionsRef,
              onDone: () => {
                setCheckDoneMap((m) => ({ ...m, [step.id]: true }));
                markSeen(step.id);
              },
              onAccept: (ans) => {
                if (biteIdx === null || set.bites?.[biteIdx]?.check?.type !== 'gap') return;
                host.updateSet?.({
                  bites: set.bites.map((x, j) =>
                    j === biteIdx && x.check?.type === 'gap'
                      ? { ...x, check: { ...x.check, answer: [...x.check.answer, ans] } }
                      : x,
                  ),
                });
              },
            })}
          </div>
        )}
      </div>
    );
  };

  const renderStepContent = () => {
    if (showComplete) {
      return (
        <div className="br-card br-done-card br-step-enter" key="complete">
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
          {allSettled && startDone < n && <Confetti count={50} />}
        </div>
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

    if (step.kind === 'explore') {
      return (
        <article className={`br-card br-step-enter${dir !== 'init' ? ` anim-${dir}` : ''}`} key={step.id}>
          <div className="br-kicker-row">
            <span className="br-kicker explore">
              {hasLabs ? 'Interaktives Labor & Beispiel' : 'Beispiel Schritt für Schritt'}
            </span>
          </div>
          {renderExplanation()}
          {labsNode && <div className="br-explore-labs">{labsNode}</div>}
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

  const primaryLabel =
    safeIdx === steps.length - 1
      ? allSettled || step.kind !== 'task'
        ? 'Lektion abschließen'
        : 'Weiter'
      : 'Weiter';

  const canAdvancePrimary =
    step.kind === 'task' ? isTaskSettled : isCheckRequiredDone;

  // Extra tasks Pip may have added dynamically after a mistake stay accessible via steps length
  const totalLabel = `Schritt ${safeIdx + 1} / ${steps.length}`;
  const isFinalCompletedTask =
    !showComplete && step.kind === 'task' && safeIdx === steps.length - 1 && isTaskSettled && allSettled;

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
                    (s.kind === 'concept' || s.kind === 'hook' || s.kind === 'explore' ? ' is-theory' : '') +
                    (s.kind === 'task' && s.isBoss ? ' is-boss' : '')
                  }
                  onClick={() => goTo(idx)}
                >
                  {s.kind === 'task' && s.isBoss ? <IconStar size={10} /> : null}
                </button>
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
          {onLessonNote && (
            <button
              type="button"
              className={`btn ghost sm br-icon-tool${hasNote ? ' has-note' : ''}`}
              aria-expanded={noteOpen}
              onClick={() => (setNoteOpen((o) => !o), setMenuOpen(false))}
              title="Persönliche Lektions-Notiz"
              aria-label="Notiz öffnen"
            >
              <IconNote size={15} />
            </button>
          )}
          <button
            type="button"
            className="btn ghost sm br-icon-tool"
            aria-expanded={menuOpen}
            aria-label="Weitere Optionen"
            onClick={() => (setMenuOpen((o) => !o), setNoteOpen(false))}
          >
            <IconMore size={16} />
          </button>

          {menuOpen && (
            <div className="br-menu-pop" role="menu">
              <button
                type="button"
                role="menuitem"
                className="br-menu-item"
                onClick={() => {
                  setFocus(!focusOn);
                  setMenuOpen(false);
                }}
              >
                <IconTarget size={14} /> {focusOn ? 'Seitenleiste einblenden' : 'Seitenleiste ausblenden'}
              </button>
              <button
                type="button"
                role="menuitem"
                className="br-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onSwitchReadAll();
                }}
              >
                Alles auf einmal (klassisch)
              </button>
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
        typeof document !== 'undefined' &&
        createPortal(
          <footer className="br-dock">
            <div className="br-dock-inner">
              <div className="br-dock-left">
                {safeIdx > 0 && (
                  <button type="button" className="btn ghost sm" onClick={() => goTo(safeIdx - 1)}>
                    ‹ Zurück
                  </button>
                )}
                {!canAdvancePrimary && (
                  <button type="button" className="btn ghost sm" onClick={skipStep}>
                    Überspringen
                  </button>
                )}
              </div>
              <span className="br-dock-counter muted small">{totalLabel}</span>
              <div className="br-dock-right">
                {step.kind === 'task' && !isTaskSettled ? (
                  <span className="br-dock-hint muted small">Aufgabe direkt oben lösen</span>
                ) : (
                  <button
                    type="button"
                    className={`btn primary br-cta${isFinalCompletedTask ? ' is-finish' : ''}`}
                    disabled={!canAdvancePrimary}
                    onClick={advance}
                  >
                    {primaryLabel} <IconChevron size={15} />
                  </button>
                )}
              </div>
            </div>
          </footer>,
          document.body,
        )}
    </div>
  );
}
