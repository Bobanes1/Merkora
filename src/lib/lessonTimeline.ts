/**
 * Unified Brilliant-style lesson timeline: turns a PracticeSet (hook, bites, example/labs, tasks)
 * into a single continuous sequence of interactive steps, interleaving tasks right after the
 * concept bites that introduced them (`afterBite`) while staying 100% backwards-compatible.
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */
import { bitesFrom, taskList, type Bite, type PracticeSet, type Task } from './practice';
import { biteTextOf, extractTaskCodeSymbols, symbolPresentInText } from './taskCheck';

export type LessonStep =
  | { id: string; kind: 'hook'; bite: Bite; label: string }
  | { id: 'vocab-intro'; kind: 'vocabIntro'; label: string }
  | { id: string; kind: 'concept'; biteIndex: number; bite: Bite; label: string }
  | { id: string; kind: 'explore'; label: string }
  | { id: string; kind: 'example'; label: string }
  | { id: string; kind: 'lab'; label: string }
  | { id: string; kind: 'task'; taskIndex: number; isBoss: boolean; isRetry?: boolean; label: string };

export type StepStatus = 'done' | 'helped' | 'skipped' | 'open';

function appendExploreSteps(
  steps: LessonStep[],
  opts: { hasExample: boolean; unembeddedLabs: number },
) {
  if (opts.hasExample && opts.unembeddedLabs > 0) {
    steps.push({ id: 'example', kind: 'example', label: 'Beispiel Schritt für Schritt' });
    steps.push({ id: 'lab', kind: 'lab', label: 'Interaktives Labor' });
    return;
  }
  if (opts.hasExample || opts.unembeddedLabs > 0) {
    steps.push({
      id: 'explore',
      kind: 'explore',
      label: opts.unembeddedLabs > 0 ? 'Ausprobieren & Beispiel' : 'Beispiel Schritt für Schritt',
    });
  }
}

/**
 * Ensures a task is only interleaved after bite `biteIndex` when its required commands/terms
 * were already explained up to that bite, and keeps holistic synthesis tasks (`order`, `case`, `explain`, `roleplay`)
 * after all bites during automatic interleaving. Pure – tested.
 */
function canPlaceTaskAfterBite(
  task: Task,
  biteIndex: number,
  set: PracticeSet,
  bites: Bite[],
  isAuto: boolean,
): boolean {
  if (isAuto && (task.type === 'order' || task.type === 'case' || task.type === 'explain' || task.type === 'roleplay' || task.type === 'terminal')) {
    return false;
  }
  if (biteIndex >= bites.length - 1 && !set.example && !set.program) {
    return true;
  }
  const symbols = extractTaskCodeSymbols(task);
  if (!symbols.length) return true;
  const seenText = bites
    .slice(0, biteIndex + 1)
    .map(biteTextOf)
    .filter(Boolean)
    .join('\n');
  if (!seenText.trim()) return true;
  return symbols.every((sym) => symbolPresentInText(sym, seenText));
}

export function buildLessonTimeline(
  set: PracticeSet,
  opts: { hasExample: boolean; labCount: number },
): LessonStep[] {
  const steps: LessonStep[] = [];
  const bites = bitesFrom(set);
  const tasks = taskList(set);
  const coreIndices = tasks.map((_, idx) => idx).filter((idx) => !set.progress[idx]?.extra);
  const bossIdx =
    typeof set.bossIndex === 'number' &&
    set.bossIndex >= 0 &&
    set.bossIndex < tasks.length &&
    !set.progress[set.bossIndex]?.extra
      ? set.bossIndex
      : coreIndices.length >= 4
        ? coreIndices[coreIndices.length - 1]
        : -1;
  const embeddedLabs = new Set(
    bites
      .map((b) => b.labIndex)
      .filter((li): li is number => typeof li === 'number' && li >= 0 && li < opts.labCount),
  );
  const unembeddedLabs = Math.max(0, opts.labCount - embeddedLabs.size);

  // Sprachmodus language rounds: interactive A0 vocabIntro card (Step 0) when vocab exists, followed straight by tasks (bites/tables live in the 1-click tip drawer).
  if (set.kind === 'language' && tasks.length > 0) {
    if ((set.vocab?.length ?? 0) > 0) {
      steps.push({ id: 'vocab-intro', kind: 'vocabIntro', label: 'Neue Wörter' });
    }
    for (let ti = 0; ti < tasks.length; ti++) {
      const isBoss = ti === bossIdx;
      steps.push({
        id: `task-${ti}`,
        kind: 'task',
        taskIndex: ti,
        isBoss,
        label: isBoss ? 'Finale Challenge' : `Übung ${ti + 1}`,
      });
    }
    return steps;
  }

  // Always start directly with Theory (bite-0) — no "Erst mal tippen" pre-quiz hook before theory.

  const hasExplicitInterleave = tasks.some(
    (t) => typeof t.afterBite === 'number' && t.afterBite >= 0 && t.afterBite < bites.length,
  );

  if (hasExplicitInterleave) {
    const used = new Set<number>();
    for (let b = 0; b < bites.length; b++) {
      steps.push({
        id: `bite-${b}`,
        kind: 'concept',
        biteIndex: b,
        bite: bites[b],
        label: bites[b].title || `Konzept ${b + 1}`,
      });
      for (let ti = 0; ti < tasks.length; ti++) {
        if (used.has(ti) || ti === bossIdx) continue;
        if (tasks[ti].afterBite === b && canPlaceTaskAfterBite(tasks[ti], b, set, bites, false)) {
          used.add(ti);
          steps.push({
            id: `task-${ti}`,
            kind: 'task',
            taskIndex: ti,
            isBoss: false,
            label: `Übung ${used.size}`,
          });
        }
      }
    }
    appendExploreSteps(steps, { hasExample: opts.hasExample, unembeddedLabs });
    for (let ti = 0; ti < tasks.length; ti++) {
      if (used.has(ti) || ti === bossIdx) continue;
      used.add(ti);
      steps.push({
        id: `task-${ti}`,
        kind: 'task',
        taskIndex: ti,
        isBoss: false,
        label: `Übung ${used.size}`,
      });
    }
    if (bossIdx >= 0 && !used.has(bossIdx) && bossIdx < tasks.length) {
      steps.push({
        id: `task-${bossIdx}`,
        kind: 'task',
        taskIndex: bossIdx,
        isBoss: true,
        label: 'Finale Challenge',
      });
    }
    return steps;
  }

  // Smart auto-interleaving for sets without explicit `afterBite`: avoid stacking 3+ passive text cards
  const nonBoss = tasks.map((_, ti) => ti).filter((ti) => ti !== bossIdx);
  const autoInterleave =
    nonBoss.length >= 2 && (bites.length >= 3 || (bites.length === 2 && tasks.length >= 4));

  if (autoInterleave) {
    const used = new Set<number>();
    for (let b = 0; b < bites.length; b++) {
      steps.push({
        id: `bite-${b}`,
        kind: 'concept',
        biteIndex: b,
        bite: bites[b],
        label: bites[b].title || `Konzept ${b + 1}`,
      });
      // Alternate theory & practice smoothly: inject a quick task after bite 0 (for 2-bite lessons with 4+ tasks,
      // or 3+-bite lessons with 4+ non-boss tasks and no inline check) and after bite 1..n-2 so the learner never hits a wall of tasks.
      const remainingNonBoss = nonBoss.length - used.size;
      const canAfterFirst =
        b === 0 &&
        ((bites.length >= 3 && nonBoss.length >= 4 && !bites[0].check) ||
          (bites.length === 2 && tasks.length >= 4 && remainingNonBoss >= 2));
      const canAfterMid = b >= 1 && b < bites.length - 1 && remainingNonBoss >= 2;
      if (canAfterFirst || canAfterMid) {
        const ti = nonBoss.find((idx) => !used.has(idx) && canPlaceTaskAfterBite(tasks[idx], b, set, bites, true));
        if (ti !== undefined) {
          used.add(ti);
          steps.push({
            id: `task-${ti}`,
            kind: 'task',
            taskIndex: ti,
            isBoss: false,
            label: `Übung ${used.size}`,
          });
        }
      }
    }
    appendExploreSteps(steps, { hasExample: opts.hasExample, unembeddedLabs });
    for (let ti = 0; ti < tasks.length; ti++) {
      if (used.has(ti) || ti === bossIdx) continue;
      used.add(ti);
      steps.push({
        id: `task-${ti}`,
        kind: 'task',
        taskIndex: ti,
        isBoss: false,
        label: `Übung ${used.size}`,
      });
    }
    if (bossIdx >= 0 && !used.has(bossIdx) && bossIdx < tasks.length) {
      steps.push({
        id: `task-${bossIdx}`,
        kind: 'task',
        taskIndex: bossIdx,
        isBoss: true,
        label: 'Finale Challenge',
      });
    }
    return steps;
  }

  for (let b = 0; b < bites.length; b++) {
    steps.push({
      id: `bite-${b}`,
      kind: 'concept',
      biteIndex: b,
      bite: bites[b],
      label: bites[b].title || `Konzept ${b + 1}`,
    });
  }
  appendExploreSteps(steps, { hasExample: opts.hasExample, unembeddedLabs });
  for (let ti = 0; ti < tasks.length; ti++) {
    const isBoss = ti === bossIdx;
    steps.push({
      id: `task-${ti}`,
      kind: 'task',
      taskIndex: ti,
      isBoss,
      label: isBoss ? 'Finale Challenge' : `Übung ${ti + 1}`,
    });
  }
  return steps;
}

/**
 * Collects up to 2 unique core task indices that genuinely need reinforcement for a short
 * end-of-lesson „Nochmal sichern“ pass (prioritising unsolved/skipped/guessed tasks over minor typos).
 * Pure – tested.
 */
export function collectRetryTasks(set: PracticeSet, sessionMissed?: Set<number>): number[] {
  const total = Math.max(taskList(set).length, set.progress.length);
  const high: number[] = [];
  const medium: number[] = [];
  const isLang = set.kind === 'language';
  for (let i = 0; i < total; i++) {
    const p = set.progress[i];
    if (!p || p.extra) continue;
    // Skip cleanly bypassed tasks (e.g. "Kann gerade nicht sprechen" marks solved: true, tries: 0)
    if (isLang && p.solved && (p.tries ?? 0) === 0 && !p.dunno && !p.shown && !p.guessed) continue;
    const unsolvedOrSkipped = !!p.dunno || !!p.shown || !!p.guessed || ((p.tries ?? 0) > 0 && !p.solved);
    if (unsolvedOrSkipped) {
      high.push(i);
    } else if (!!sessionMissed?.has(i) || ((p.tries ?? 0) >= (isLang ? 2 : 3) && p.solved)) {
      medium.push(i);
    }
  }
  const combined = [...high, ...medium];
  return isLang ? combined : combined.slice(0, 2);
}

export function stepStatus(step: LessonStep, set: PracticeSet, seen: Set<string>): StepStatus {
  if (step.kind !== 'task') {
    return seen.has(step.id) ? 'done' : 'open';
  }
  const p = set.progress[step.taskIndex];
  if (p?.solved) {
    const helped = !!(p.hints > 0 || p.shown || p.dunno || p.guessed || p.tries > 1);
    return helped ? 'helped' : 'done';
  }
  if (p?.dunno || p?.shown) return 'skipped';
  return 'open';
}

export function effectiveSeenSteps(steps: LessonStep[], set: PracticeSet): Set<string> {
  const seen = new Set<string>(set.seenSteps ?? []);
  const started = set.progress.some((p) => p.solved || p.tries > 0 || p.shown || p.dunno);
  const inPracticeOrDone = set.phase === 'practice' || started;
  if (inPracticeOrDone && !set.seenSteps?.length) {
    for (const s of steps) {
      if (s.kind !== 'task') seen.add(s.id);
    }
  } else if (typeof set.bite === 'number' && set.bite > 0 && !set.seenSteps?.length) {
    for (const s of steps) {
      if (s.kind === 'hook') seen.add(s.id);
      if (s.kind === 'concept' && s.biteIndex < set.bite) seen.add(s.id);
    }
  }
  if (started) {
    for (const s of steps) {
      if (s.kind === 'vocabIntro') seen.add(s.id);
    }
  }
  return seen;
}

export function initialStepIndex(steps: LessonStep[], set: PracticeSet): number {
  if (!steps.length) return 0;
  if (typeof set.step === 'number' && set.step >= 0 && set.step < steps.length) {
    return set.step;
  }
  const seen = effectiveSeenSteps(steps, set);
  const openIdx = steps.findIndex((s) => stepStatus(s, set, seen) === 'open');
  return openIdx >= 0 ? openIdx : steps.length - 1;
}

export function timelineProgressPct(
  steps: LessonStep[],
  set: PracticeSet,
  seen: Set<string>,
): number {
  if (!steps.length) return 0;
  const doneCount = steps.filter((s) => stepStatus(s, set, seen) !== 'open').length;
  return Math.max(0, Math.min(100, Math.round((doneCount / steps.length) * 100)));
}

/**
 * Determines whether a bite's mini-check should be shown:
 * - Discovery hooks (`kind === 'hook'`) keep their puzzle/poll check.
 * - Concept/theory slides suppress redundant `tf` ("Stimmt oder Irrtum?") checks,
 *   and also suppress any bite check when a practice task immediately follows (`nextStep.kind === 'task'`).
 */
export function shouldShowBiteCheck(step: LessonStep | undefined, nextStep?: LessonStep): boolean {
  if (!step || (step.kind !== 'hook' && step.kind !== 'concept')) return false;
  const chk = step.bite.check;
  if (!chk) return false;
  if (step.kind === 'hook') return true;
  if (chk.type === 'tf') return false;
  if (nextStep?.kind === 'task') return false;
  return true;
}

/** Returns the active mini-check for a step if `shouldShowBiteCheck` allows it, else `undefined`. */
export function activeBiteCheck(step: LessonStep | undefined, nextStep?: LessonStep) {
  return shouldShowBiteCheck(step, nextStep) && (step?.kind === 'hook' || step?.kind === 'concept')
    ? step.bite.check
    : undefined;
}
