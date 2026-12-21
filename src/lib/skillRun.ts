/**
 * Runs the AI requests of skills (questions, placement test, proposal, lessons, level tests, reviews).
 * They keep running when you change pages; the result is saved into the skill. One request per key at a time.
 */
import { useSyncExternalStore } from 'react';
import { kindOfKey, recordAiTime } from './aiTiming';
import { aiConfig, completeJson, completeJsonInfo, hasKey, isCompactModel, onInteractiveAiStart, type CompleteJsonExtra, type Prompt } from './ai';
import {
  lessonTasksPrompt,
  lessonTheoryPrompt,
  mergeLessonTasks,
  parsePartialTheory,
  parseTasksPhase,
  parseTheorySet,
} from './lessonPipeline';
import { parsePractice, taskList, toDomain, type PracticeSet, type ProblemProgress, type Task } from './practice';
import { applyVerify, codeSelfCheck, parseVerify, plausibility, unexplainedTaskTerms, verifyPrompt } from './taskCheck';
import {
  detectTargetLang,
  effectiveStartLevel,
  expectedProposalBounds,
  insertLessonsAt,
  insertTopicPrompt,
  lessonAfter,
  lessonVariety,
  jurisdictionOf,
  JURISDICTION_RULE,
  lessonPrompt,
  miniPrompt,
  nextSkillsPrompt,
  parseExpandedStage,
  parseNextIdeas,
  newId,
  parseProposal,
  parseQuestions,
  placementNote,
  placementPrompt,
  proposalCacheKey,
  proposalGaps,
  proposalPrompt,
  questionsPrompt,
  reviewPrompt,
  revisePrompt,
  stageExpansionPrompt,
  stageTestPrompt,
  parseProject,
  projectAsCase,
  projectPassed,
  projectPrompt,
  sheetPrompt,
  type Skill,
  type Stage,
} from './skills';
import { LANG_RULE } from './ai';
import { caseGradePrompt, fullGrade, matchesSolution, parseCaseGrade } from './tasks';
import { addSkill, getState, updateSkill } from './store';
import { pushAppToast } from './undo';

export type ActiveSkillTask = { key: string; skillId: string; kind: string; since?: number; note?: string };
const EMPTY_ACTIVE: ActiveSkillTask[] = [];

type Status = { busy: boolean; error?: string; /** When the request started (for the progress display). */ since?: number; note?: string };
type RunCtx = { signal: AbortSignal; setNote: (note?: string) => void; background?: boolean };
const status = new Map<string, Status>();
const controllers = new Map<string, AbortController>();
const subs = new Set<() => void>();
let activeTasksSnap: ActiveSkillTask[] = [];

// 1-slot background preload queue for `provider === 'local'` with instant abort priority on interactive requests
let activeForegroundRuns = 0;
let activeLocalPreload: { key: string; id: string; lessonId: string; ac: AbortController } | null = null;
let queuedLocalPreload: { id: string; lessonId: string } | null = null;
let localPreloadDrainTimer: ReturnType<typeof setTimeout> | null = null;

function clearLocalDrainTimer() {
  if (localPreloadDrainTimer !== null) {
    clearTimeout(localPreloadDrainTimer);
    localPreloadDrainTimer = null;
  }
}

/** Aborts any active local background preload immediately (unless it matches `exceptKey`, which gets promoted to foreground). */
export function cancelBackgroundPreloads(exceptKey?: string) {
  clearLocalDrainTimer();
  if (activeLocalPreload) {
    if (exceptKey && activeLocalPreload.key === exceptKey) {
      // User actively opened the exact lesson already preloading — promote it instead of throwing away progress
      activeLocalPreload = null;
      return;
    }
    const { key, ac } = activeLocalPreload;
    activeLocalPreload = null;
    if (controllers.get(key) === ac) controllers.delete(key);
    status.delete(key);
    ac.abort();
    emit();
  }
  if (!exceptKey) {
    queuedLocalPreload = null;
  } else if (queuedLocalPreload && `${queuedLocalPreload.id}:${queuedLocalPreload.lessonId}` === exceptKey) {
    queuedLocalPreload = null;
  }
}

function scheduleLocalPreloadDrain(delayMs = 250) {
  if (!queuedLocalPreload || activeForegroundRuns > 0 || activeLocalPreload) return;
  if (aiConfig('gen').provider !== 'local') {
    queuedLocalPreload = null;
    return;
  }
  clearLocalDrainTimer();
  localPreloadDrainTimer = setTimeout(() => {
    localPreloadDrainTimer = null;
    if (activeForegroundRuns > 0 || activeLocalPreload || !queuedLocalPreload) return;
    const next = queuedLocalPreload;
    queuedLocalPreload = null;
    startPreloadNow(next.id, next.lessonId, true);
  }, delayMs);
}

// Whenever the user starts ANY interactive AI call (e.g. Pip-Chat, active lesson, quiz), pause/abort local preloads immediately
onInteractiveAiStart(() => {
  if (aiConfig('gen').provider === 'local' || aiConfig('chat').provider === 'local') {
    cancelBackgroundPreloads();
  }
});
const rebuildActiveTasks = () => {
  const out: ActiveSkillTask[] = [];
  for (const [key, st] of status.entries()) {
    if (!st.busy) continue;
    const idx = key.indexOf(':');
    const skillId = idx >= 0 ? key.slice(0, idx) : key;
    const kind = idx >= 0 ? key.slice(idx + 1) : '';
    out.push({ key, skillId, kind, since: st.since, ...(st.note ? { note: st.note } : {}) });
  }
  activeTasksSnap = out;
};
const emit = () => {
  rebuildActiveTasks();
  subs.forEach((f) => f());
};
const EMPTY: Status = { busy: false };

export function useSkillTask(key: string): Status {
  return useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => status.get(key) ?? EMPTY,
    () => EMPTY,
  );
}

export function useActiveSkillTasks(): ActiveSkillTask[] {
  return useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => activeTasksSnap,
    () => EMPTY_ACTIVE,
  );
}

export function skillTaskLabel(kind: string): string {
  if (kind === 'questions') return 'Fragen werden erstellt …';
  if (kind === 'proposal') return 'Lernpfad wird erstellt …';
  if (kind === 'mini') return 'Mini-Skill wird erstellt …';
  if (kind === 'review') return 'Wiederholung wird erstellt …';
  if (kind === 'next') return 'Ideen werden gesucht …';
  if (kind.startsWith('test:')) return 'Stufentest wird erstellt …';
  if (kind.startsWith('project:')) return 'Projekt wird entworfen …';
  if (kind.startsWith('sheet:')) return 'Spickzettel wird erstellt …';
  if (kind.startsWith('check:')) return 'Aufgaben werden geprüft …';
  return 'Lektion wird erstellt …';
}

function notifyAway(skillId: string, text: string) {
  if (typeof window !== 'undefined' && window.location.pathname !== `/skills/${skillId}`) {
    pushAppToast({ text, ok: true });
  }
}

/** Clears a stale (non-busy) task error, e.g. when switching back to an already-cached proposal. */
export function clearSkillTaskError(key: string) {
  const cur = status.get(key);
  if (cur && !cur.busy) {
    status.delete(key);
    emit();
  }
}

/** Cancels a running skill AI task and aborts any in-flight network request. */
export function cancelSkillTask(key: string) {
  const ac = controllers.get(key);
  if (ac) {
    controllers.delete(key);
    ac.abort();
  }
  if (status.get(key)?.busy) {
    status.set(key, { busy: false, error: 'Anfrage abgebrochen.' });
    emit();
  }
}

/** Runs `fn` once per key; errors are kept for the page to show („Nochmal versuchen“). */
async function run(key: string, fn: (ctx: RunCtx) => Promise<void>) {
  // User-initiated task takes immediate priority over any local background preload
  if (activeLocalPreload?.key === key) {
    // Already running in the background for this exact key: promote to foreground without duplicating
    activeLocalPreload = null;
    return;
  }
  cancelBackgroundPreloads(key);
  if (status.get(key)?.busy) return;
  const since = Date.now();
  const ac = new AbortController();
  controllers.set(key, ac);
  status.set(key, { busy: true, since });
  activeForegroundRuns++;
  emit();
  const setNote = (note?: string) => {
    if (controllers.get(key) !== ac) return;
    const cur = status.get(key);
    if (!cur?.busy || cur.note === note) return;
    status.set(key, { ...cur, note });
    emit();
  };
  try {
    await fn({ signal: ac.signal, setNote });
    if (ac.signal.aborted || controllers.get(key) !== ac) return;
    // remembered, so the next wait of this kind shows a fitting progress
    recordAiTime(kindOfKey(key), Date.now() - since);
    status.delete(key);
  } catch (e) {
    if (ac.signal.aborted || (e as Error)?.name === 'AbortError') {
      if (status.get(key)?.busy) {
        status.set(key, { busy: false, error: 'Anfrage abgebrochen.' });
      }
    } else {
      status.set(key, { busy: false, error: (e as Error).message || 'Unbekannter Fehler' });
    }
  } finally {
    activeForegroundRuns = Math.max(0, activeForegroundRuns - 1);
    if (controllers.get(key) === ac) controllers.delete(key);
    scheduleLocalPreloadDrain();
  }
  emit();
}

/** The skill for an AI call – a law skill always knows its legal system (also older ones). */
const skill = (id: string) => {
  const s = getState().data.skills?.find((x) => x.id === id);
  if (!s || s.domain !== 'law' || s.jurisdiction) return s;
  const j = jurisdictionOf(s, getState().data.settings.gradeScale);
  return j ? { ...s, jurisdiction: j } : s;
};
const ask = <T>(p: { system: string; user: string; maxTokens: number }, ctx?: RunCtx, extra?: CompleteJsonExtra) =>
  completeJson<T>(
    p.system,
    p.user,
    p.maxTokens,
    'gen',
    {
      ...(ctx ? { signal: ctx.signal, onStatus: ctx.setNote, background: ctx.background } : {}),
      ...extra,
    },
  );
const askInfo = <T>(p: { system: string; user: string; maxTokens: number }, ctx?: RunCtx, extra?: CompleteJsonExtra) =>
  completeJsonInfo<T>(
    p.system,
    p.user,
    p.maxTokens,
    'gen',
    {
      ...(ctx ? { signal: ctx.signal, onStatus: ctx.setNote, background: ctx.background } : {}),
      ...extra,
    },
  );
const isTimeoutErr = (e: unknown) => /Zeitüberschreitung|timeout/i.test((e as Error)?.message ?? '');
const isAbortErr = (e: unknown) => (e as Error)?.name === 'AbortError';
async function askWithTimeoutRetry<T>(p: { system: string; user: string; maxTokens: number }, ctx?: RunCtx): Promise<T> {
  try {
    return await ask<T>(p, ctx);
  } catch (e) {
    if (!isTimeoutErr(e) || ctx?.signal.aborted) throw e;
    ctx?.setNote('KI hat zu lange gebraucht – kompakterer 2. Versuch …');
    return ask<T>(
      {
        ...p,
        system: p.system + '\nAntworte bitte knapp, kompakt und direkt als gültiges JSON.',
        maxTokens: Math.min(p.maxTokens, 7000),
      },
      ctx,
    );
  }
}
async function askJsonInfoWithTimeoutRetry<T>(
  p: { system: string; user: string; maxTokens: number },
  ctx?: RunCtx,
): Promise<{ value: T; cut: boolean }> {
  try {
    return await askInfo<T>(p, ctx);
  } catch (e) {
    if (!isTimeoutErr(e) || ctx?.signal.aborted) throw e;
    ctx?.setNote('KI hat zu lange gebraucht – kompakterer 2. Versuch …');
    return askInfo<T>(
      {
        ...p,
        system: p.system + '\nAntworte bitte knapp, kompakt und direkt als gültiges JSON.',
        maxTokens: Math.min(p.maxTokens, 7000),
      },
      ctx,
    );
  }
}
/** The phrase that asks again when an answer brought no usable tasks (usually: too long and cut off). */
export const RETRY_SHORTER =
  'WICHTIG: Deine letzte Antwort enthielt keine gültigen Aufgaben – vermutlich war sie zu lang und wurde abgeschnitten. Schreibe Häppchen, Beispiel und Erklärungen diesmal KÜRZER und liefere unbedingt "problems" mit gültigen Aufgaben, als erstes Feld nach "topic".';

/**
 * A practice set from the AI. Brings the answer no usable tasks (long lessons get cut off at the length limit,
 * and the tasks come last), Merkora asks once more – with more room and the request to be shorter.
 */
async function askSet(p: Prompt, ctx?: RunCtx) {
  let first: PracticeSet | null = null;
  let timedOutFirst = false;
  try {
    first = parsePractice(await ask(p, ctx), newId(), Date.now());
  } catch (e) {
    if (!isTimeoutErr(e) || ctx?.signal.aborted) throw e;
    timedOutFirst = true;
  }
  if (first) return first;
  if (ctx?.signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
  ctx?.setNote(timedOutFirst ? 'KI hat zu lange gebraucht – kompakterer 2. Versuch …' : 'Antwort war abgeschnitten – kompakterer 2. Versuch …');
  const again = parsePractice(
    await ask(
      {
        ...p,
        system: p.system + '\n' + RETRY_SHORTER,
        maxTokens: timedOutFirst ? Math.min(p.maxTokens, 7000) : Math.min(24000, Math.round(p.maxTokens * 1.5)),
      },
      ctx,
    ),
    newId(),
    Date.now(),
  );
  if (!again) throw new Error('Die KI hat zweimal keine brauchbaren Aufgaben geliefert. Bitte versuche es noch einmal – oder wähle in den Einstellungen ein stärkeres Modell.');
  return again;
}

/** A mini skill: one AI call makes the short path (3 lessons) – then it can be learned right away. Supports optional lecture material & course link. Returns the id at once. */
export function startMiniSkill(
  topic: string,
  level = '',
  opts?: { material?: string; courseId?: string; files?: import('./store').DeckFile[]; targetDate?: string },
): string {
  const id = newId();
  const now = Date.now();
  addSkill({
    id,
    topic: topic.trim(),
    title: topic.trim(),
    domain: 'general',
    levels: ['Mini-Skill'],
    targetLevel: 0,
    level,
    ...(opts?.material?.trim() ? { material: opts.material.trim().slice(0, 60000) } : {}),
    ...(opts?.courseId ? { courseId: opts.courseId } : {}),
    ...(opts?.files?.length ? { files: opts.files } : {}),
    ...(opts?.targetDate ? { targetDate: opts.targetDate } : {}),
    mini: true,
    status: 'planning',
    plan: {},
    stages: [],
    createdAt: now,
    updatedAt: now,
  });
  void buildMini(id);
  return id;
}
export function buildMini(id: string) {
  return run(id + ':mini', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const raw = (await askWithTimeoutRetry(miniPrompt(s.topic, s.level, s.material), ctx)) as Record<string, unknown>;
    if (ctx.signal.aborted) return;
    const p = parseProposal(raw);
    if (!p) throw new Error('Die KI hat keinen Mini-Skill geliefert. Bitte versuche es noch einmal.');
    const stages = p.stages.slice(0, 1).map((st) => ({ ...st, lessons: st.lessons.slice(0, 4).map((l) => ({ ...l, known: undefined })) }));
    const dom = toDomain(raw?.domain);
    const tl = dom === 'language' ? detectTargetLang(`${s.topic} ${p.title} ${s.material ?? ''}`) : undefined;
    const jur = dom === 'law' ? s.jurisdiction ?? jurisdictionOf({ ...s, title: p.title || s.title }, getState().data.settings.gradeScale) : undefined;
    updateSkill(id, {
      title: p.title || s.title,
      domain: dom,
      ...(tl ? { targetLang: tl } : {}),
      ...(jur ? { jurisdiction: jur } : {}),
      stages,
      status: 'active',
      plan: { approach: p.approach },
    });
    const firstLesson = stages[0]?.lessons[0];
    if (firstLesson) preloadLesson(id, firstLesson.id);
    notifyAway(id, `Mini-Skill „${p.title || s.title}“ ist bereit!`);
  });
}

/** „Wie geht's weiter?“: three ideas for the next skill, made once and kept. */
export function makeNextIdeas(id: string) {
  return run(id + ':next', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const existing = (getState().data.skills ?? []).filter((x) => x.id !== id).map((x) => x.title);
    const ideas = parseNextIdeas(await ask(nextSkillsPrompt(s, existing), ctx));
    if (ctx.signal.aborted) return;
    if (!ideas.length) throw new Error('Pip hat gerade keine Ideen geliefert. Bitte versuche es noch einmal.');
    updateSkill(id, { nextIdeas: ideas });
  });
}

// ---------- counter-check of new tasks (lib/taskCheck.ts) ----------
/** Where a set lives inside the skill: how to read it and how to put it back. */
type SetSpot = { get: (s: Skill) => PracticeSet | undefined; put: (s: Skill, set: PracticeSet) => Partial<Skill> };
const lessonSpot = (lessonId: string): SetSpot => ({
  get: (s) => s.stages.flatMap((st) => st.lessons).find((l) => l.id === lessonId)?.set,
  put: (s, set) => ({ stages: s.stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, set } : l)) })) }),
});
/** The key of a running check (the lesson shows „Pip prüft die Aufgaben …“ meanwhile). */
export const checkKey = (id: string, setId: string) => id + ':check:' + setId;

/**
 * Checks a freshly made set in the background: plausibility and the AI's own code solutions first, then the
 * AI looks at every task and repairs broken ones. Only untouched tasks are changed; a failing check changes nothing.
 */
function checkSet(id: string, setId: string, spot: SetSpot) {
  return run(checkKey(id, setId), async (ctx) => {
    try {
      const s = skill(id);
      const set = s && spot.get(s);
      if (!s || !set || set.id !== setId || set.checked) return;
      const notes: Record<number, string> = {};
      const tasks = taskList(set);
      for (let k = 0; k < tasks.length; k++) {
        const note = [plausibility(tasks[k]), unexplainedTaskTerms(tasks[k], set), await codeSelfCheck(tasks[k])]
          .filter(Boolean)
          .join(' ');
        if (note) notes[k + 1] = note;
      }
      const extra = s.domain === 'law' && s.jurisdiction ? JURISDICTION_RULE[s.jurisdiction] : '';
      const hasNotes = Object.keys(notes).length > 0;
      const verdict = parseVerify(
        await ask(verifyPrompt(set, notes, extra), ctx, hasNotes ? undefined : { effortOverride: 'low' }),
        set,
      );
      if (ctx.signal.aborted) return;
      const now = skill(id);
      const cur = now && spot.get(now);
      if (!now || !cur || cur.id !== setId) return;
      updateSkill(id, (x) => {
        const latest = spot.get(x);
        if (!latest || latest.id !== setId) return {};
        // applied to the newest state, so progress made meanwhile is kept
        const fresh = applyVerify(latest, verdict);
        return spot.put(x, { ...latest, ...(fresh.fixed || fresh.dropped ? fresh.patch : {}), checked: { at: Date.now(), fixed: fresh.fixed, dropped: fresh.dropped } });
      });
    } catch {
      // the check is a help, never a hurdle: without it the tasks stay as they are
    }
  });
}

/** Step 1: a new skill from a broad topic – the AI asks its questions. Returns the skill id at once. */
export function startSkill(
  topic: string,
  level: string,
  material?: string,
  opts?: { courseId?: string; files?: import('./store').DeckFile[]; targetDate?: string },
): string {
  const id = newId();
  const now = Date.now();
  const draft: Skill = {
    id,
    topic: topic.trim(),
    title: topic.trim(),
    domain: 'general',
    levels: [],
    targetLevel: 0,
    level,
    ...(material?.trim() ? { material: material.trim().slice(0, 60000) } : {}),
    ...(opts?.courseId ? { courseId: opts.courseId } : {}),
    ...(opts?.files?.length ? { files: opts.files } : {}),
    ...(opts?.targetDate ? { targetDate: opts.targetDate } : {}),
    status: 'planning',
    plan: {},
    stages: [],
    createdAt: now,
    updatedAt: now,
  };
  addSkill(draft);
  void askQuestions(id);
  return id;
}
export function askQuestions(id: string) {
  return run(id + ':questions', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const q = parseQuestions(await askWithTimeoutRetry(questionsPrompt(s.topic, s.level, s.material), ctx));
    if (ctx.signal.aborted) return;
    if (!q) throw new Error('Die KI hat keine Fragen geliefert. Bitte versuche es noch einmal.');
    const targetLang = q.domain === 'language' ? q.targetLang ?? detectTargetLang(`${s.topic} ${q.title} ${s.material ?? ''}`) : undefined;
    updateSkill(id, (x) => ({
      title: q.title || x.title,
      domain: q.domain,
      ...(targetLang ? { targetLang } : {}),
      levels: q.levels,
      // default goal: the second highest level (ambitious, but not „expert“)
      targetLevel: Math.max(0, q.levels.length - 2),
      plan: { ...x.plan, questions: q.questions, answers: {} },
    }));
    notifyAway(id, `Skill „${q.title || s.title}“: Fragen bereit – jetzt fortsetzen.`);
  });
}

/** A short label for a task (for the placement note). */
export function taskLabel(t: Task): string {
  const text = t.type === 'calc' ? t.problem : t.type === 'code' ? t.title || t.task : t.type === 'case' ? t.question : t.prompt;
  return text.replace(/\s+/g, ' ').slice(0, 70);
}

/** Step 2 (optional): placement test. */
export function makePlacement(id: string) {
  return run(id + ':placement', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const set = await askSet(placementPrompt(s), ctx);
    if (ctx.signal.aborted) return;
    updateSkill(id, (x) => ({ plan: { ...x.plan, placement: set } }));
    void checkSet(id, set.id, { get: (x) => x.plan.placement, put: (x, v) => ({ plan: { ...x.plan, placement: v } }) });
  });
}

type ParsedProposal = { title: string; approach: string; duration: string; stages: Stage[] };

/**
 * Expands thin (< minLessonsPerStage) and missing stages one stage at a time so local/small models
 * still deliver the full multi-stage learning path even if their first response truncated or stopped early.
 */
async function fillProposalGaps(
  scoped: Skill,
  base: ParsedProposal,
  oldStages: Stage[],
  ctx: RunCtx,
  userRequest?: string,
): Promise<ParsedProposal> {
  const bounds = expectedProposalBounds(scoped);
  const stages: Stage[] = [...base.stages];

  const requestOneStage = async (
    idx: number,
    stageLabel: string,
    existingStage?: Stage,
  ): Promise<Stage | null> => {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (ctx.signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
      try {
        const prompt = stageExpansionPrompt(scoped, {
          stageIndex: idx,
          totalStages: bounds.targetStageCount,
          stageLabel,
          existingStages: stages,
          existingStage,
          userRequest:
            attempt === 0
              ? userRequest
              : `${userRequest ? `${userRequest} ` : ''}(Wichtig: Liefere genau ein gültiges JSON-Objekt mit "name", "goal" und 4 konkreten Lektionen in "lessons".)`.trim(),
        });
        const raw = await askJsonInfoWithTimeoutRetry<unknown>(prompt, ctx);
        const parsed = parseExpandedStage(raw.value, stageLabel, oldStages, existingStage);
        if (parsed && (!existingStage || parsed.lessons.length > existingStage.lessons.length)) {
          return parsed;
        }
      } catch (e) {
        if (ctx.signal.aborted || isAbortErr(e)) throw e;
      }
    }
    return null;
  };

  // 1) Expand under-populated stages (e.g. a stage with only 1–2 lessons)
  for (let idx = 0; idx < stages.length; idx++) {
    if (ctx.signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    if (stages[idx].lessons.length >= bounds.minLessonsPerStage) continue;
    const label = stages[idx].name || bounds.stageLabels[idx] || `Stufe ${idx + 1}`;
    ctx.setNote(`Stufe ${idx + 1}/${bounds.targetStageCount} wird erweitert (${label}) …`);
    const expanded = await requestOneStage(idx, label, stages[idx]);
    if (expanded && expanded.lessons.length > stages[idx].lessons.length) {
      const otherTitles = new Set(
        stages
          .filter((_, j) => j !== idx)
          .flatMap((st) => st.lessons.map((l) => l.title.trim().toLowerCase())),
      );
      const origIds = new Set(stages[idx].lessons.map((l) => l.id));
      const deduped = expanded.lessons.filter(
        (l) => origIds.has(l.id) || !otherTitles.has(l.title.trim().toLowerCase()),
      );
      if (deduped.length > stages[idx].lessons.length) {
        stages[idx] = { ...expanded, lessons: deduped };
      } else {
        stages[idx] = expanded;
      }
    }
  }

  // 2) Add any missing stages up to targetStageCount
  while (stages.length < bounds.targetStageCount) {
    if (ctx.signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    const idx = stages.length;
    const label = bounds.stageLabels[idx] ?? `Stufe ${idx + 1}`;
    ctx.setNote(`Stufe ${idx + 1}/${bounds.targetStageCount} wird geplant (${label}) …`);
    const added = await requestOneStage(idx, label);
    if (!added) break;
    const seenTitles = new Set(
      stages.flatMap((st) => st.lessons.map((l) => l.title.trim().toLowerCase())),
    );
    const uniqueLessons = added.lessons.filter(
      (l) => !seenTitles.has(l.title.trim().toLowerCase()),
    );
    if (!uniqueLessons.length) break;
    stages.push({ ...added, lessons: uniqueLessons });
  }

  return { ...base, stages };
}

async function buildCompleteProposal(
  scoped: Skill,
  prompt: Prompt,
  oldStages: Stage[],
  ctx: RunCtx,
  userRequest?: string,
): Promise<ParsedProposal | null> {
  let res = await askJsonInfoWithTimeoutRetry<unknown>(prompt, ctx);
  let p = parseProposal(res.value, oldStages);
  if (!p) {
    if (ctx.signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    const bounds = expectedProposalBounds(scoped);
    ctx.setNote('Lernpfad wird vollständig angefordert …');
    res = await askJsonInfoWithTimeoutRetry<unknown>(
      {
        ...prompt,
        system:
          prompt.system +
          `\nWICHTIG: Deine letzte Antwort enthielt keine gültigen Stufen. Antworte ausschließlich mit dem vollständigen JSON inkl. "stages" (${bounds.targetStageCount} Stufen, je 3–4 Lektionen).`,
      },
      ctx,
    );
    p = parseProposal(res.value, oldStages);
    if (!p) return null;
  }
  const gaps = proposalGaps(p, scoped);
  if (!res.cut && !gaps.incomplete) return p;
  return fillProposalGaps(scoped, p, oldStages, ctx, userRequest);
}

/** Step 3: the proposal (with what the placement test showed). */
export function makeProposal(id: string) {
  return run(id + ':proposal', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const start = effectiveStartLevel(s);
    const target = Math.max(start, s.targetLevel);
    const key = proposalCacheKey(start, target);
    const placement = s.plan.placement;
    const note = placement ? placementNote(placement, taskList(placement).map((t) => ({ label: taskLabel(t) }))) : undefined;
    const withNote = note ? { ...s, startLevel: start, targetLevel: target, plan: { ...s.plan, placementNote: note } } : { ...s, startLevel: start, targetLevel: target };
    const p = await buildCompleteProposal(withNote, proposalPrompt(withNote), s.stages, ctx);
    if (ctx.signal.aborted) return;
    if (!p) throw new Error('Die KI hat keinen Lernpfad geliefert. Bitte versuche es noch einmal.');
    updateSkill(id, (x) => {
      const title = p.title || x.title;
      return {
        title,
        stages: p.stages,
        plan: {
          ...x.plan,
          ...(note ? { placementNote: note } : {}),
          approach: p.approach,
          duration: p.duration,
          proposalKey: key,
          proposals: {
            ...(x.plan.proposals ?? {}),
            [key]: { title, stages: p.stages, approach: p.approach, duration: p.duration },
          },
        },
      };
    });
    notifyAway(id, `Lernpfad für „${p.title || s.title}“ ist fertig!`);
  });
}

/** Step 4: change the path on request (free text, or a new start/target level). */
export function reviseProposal(id: string, request: string, forTargetLevel?: number, forStartLevel?: number) {
  return run(id + ':proposal', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const start = forStartLevel ?? effectiveStartLevel(s);
    const target = Math.max(start, forTargetLevel ?? s.targetLevel);
    const key = proposalCacheKey(start, target);
    const scoped: Skill = { ...s, startLevel: start, targetLevel: target };
    const p = await buildCompleteProposal(scoped, revisePrompt(scoped, request), s.stages, ctx, request);
    if (ctx.signal.aborted) return;
    if (!p) throw new Error('Die KI konnte den Lernpfad nicht anpassen. Bitte versuche es noch einmal.');
    updateSkill(id, (x) => {
      const approach = p.approach || x.plan.approach;
      const duration = p.duration || x.plan.duration;
      return {
        stages: p.stages,
        plan: {
          ...x.plan,
          approach,
          duration,
          proposalKey: key,
          proposals: {
            ...(x.plan.proposals ?? {}),
            [key]: { title: x.title, stages: p.stages, approach, duration },
          },
        },
      };
    });
  });
}

/** Completes an already-generated but truncated/under-populated proposal stage by stage without discarding existing lessons. */
export function completeProposal(id: string) {
  return run(id + ':proposal', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const start = effectiveStartLevel(s);
    const target = Math.max(start, s.targetLevel);
    const key = proposalCacheKey(start, target);
    const scoped: Skill = { ...s, startLevel: start, targetLevel: target };
    const base: ParsedProposal = {
      title: s.title,
      approach: s.plan.approach ?? '',
      duration: s.plan.duration ?? '',
      stages: s.stages,
    };
    const p = await fillProposalGaps(scoped, base, s.stages, ctx);
    if (ctx.signal.aborted) return;
    updateSkill(id, (x) => ({
      stages: p.stages,
      plan: {
        ...x.plan,
        proposalKey: key,
        proposals: {
          ...(x.plan.proposals ?? {}),
          [key]: {
            title: x.title,
            stages: p.stages,
            approach: x.plan.approach,
            duration: x.plan.duration,
          },
        },
      },
    }));
    notifyAway(id, `Lernpfad für „${s.title}“ vervollständigt!`);
  });
}

/** Preserves learner reading/navigation progress made on an already-open partial/pending theory set. */
function preserveReadingState(prev: PracticeSet | undefined, next: PracticeSet): PracticeSet {
  if (!prev) return next;
  const mergedBites =
    next.bites && prev.bites
      ? next.bites.map((b, i) => (prev.bites?.[i]?.simpler && !b.simpler ? { ...b, simpler: prev.bites[i].simpler } : b))
      : next.bites;
  return {
    ...next,
    ...(mergedBites ? { bites: mergedBites } : {}),
    ...(prev.step !== undefined ? { step: prev.step } : {}),
    ...(prev.seenSteps ? { seenSteps: prev.seenSteps } : {}),
    ...(prev.bite !== undefined ? { bite: prev.bite } : {}),
    ...(prev.phase ? { phase: prev.phase } : {}),
    ...(prev.chat ? { chat: prev.chat } : {}),
    ...(prev.simple ? { simple: prev.simple } : {}),
  };
}

/** Runs deterministic plausibility + real sandbox + AI verification BEFORE Phase 2 tasks are exposed to the learner. */
async function verifyTasksBeforeRelease(
  s: Skill,
  candidate: PracticeSet,
  ctx: RunCtx,
): Promise<{ tasks: Task[]; progress: ProblemProgress[]; checked: NonNullable<PracticeSet['checked']> }> {
  const tasks = taskList(candidate);
  const notes: Record<number, string> = {};
  for (let k = 0; k < tasks.length; k++) {
    if (ctx.signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    const note = [plausibility(tasks[k]), unexplainedTaskTerms(tasks[k], candidate), await codeSelfCheck(tasks[k])]
      .filter(Boolean)
      .join(' ');
    if (note) notes[k + 1] = note;
  }
  const hasNotes = Object.keys(notes).length > 0;
  try {
    const extra = s.domain === 'law' && s.jurisdiction ? JURISDICTION_RULE[s.jurisdiction] : '';
    const verdict = parseVerify(
      await ask(verifyPrompt(candidate, notes, extra), ctx, hasNotes ? undefined : { effortOverride: 'low' }),
      candidate,
    );
    if (ctx.signal.aborted) throw new DOMException('Abgebrochen', 'AbortError');
    const fresh = applyVerify(candidate, verdict);
    return {
      tasks: fresh.fixed || fresh.dropped ? fresh.patch.tasks ?? tasks : tasks,
      progress: fresh.fixed || fresh.dropped ? fresh.patch.progress : candidate.progress,
      checked: { at: Date.now(), fixed: fresh.fixed, dropped: fresh.dropped },
    };
  } catch (e) {
    if (ctx.signal.aborted || isAbortErr(e)) throw e;
    // Verification is a safety net, never a hard blocker
    return {
      tasks,
      progress: candidate.progress,
      checked: { at: Date.now(), fixed: 0, dropped: 0 },
    };
  }
}

/**
 * Two-phase lesson builder with live SSE progressive streaming (ENGINE-01 + ENGINE-02):
 * 1) Streams Phase 1 (`lessonTheoryPrompt`) into the skill store as soon as ≥ 1 bite is ready (`streamingPartial: true, tasksPending: true`).
 * 2) Saves the finished Phase 1 theory (`tasksPending: true`) immediately so the learner can read right away.
 * 3) Builds Phase 2 (`lessonTasksPrompt` on top of the finished explanation) + verifies all tasks BEFORE revealing them atomically (`tasksPending: false`).
 * 4) Falls back transparently to the classic single-shot `askSet(lessonPrompt)` if either phase fails.
 */
async function buildLessonTwoPhase(id: string, lessonId: string, ctx: RunCtx, streamLive: boolean): Promise<void> {
  const s = skill(id);
  const stage = s?.stages.find((st) => st.lessons.some((l) => l.id === lessonId));
  const lesson = stage?.lessons.find((l) => l.id === lessonId);
  if (!s || !stage || !lesson) return;
  if (lesson.set && !lesson.set.tasksPending && !lesson.set.streamingPartial) return;

  const compact = aiConfig('gen').provider === 'local' || isCompactModel(aiConfig('gen').model);
  const allLessons = s.stages.flatMap((st) => st.lessons);
  const lessonIndex = Math.max(0, allLessons.findIndex((l) => l.id === lessonId));
  const stageIndex = Math.max(0, s.stages.findIndex((st) => st.id === stage.id));
  const inStageIndex = Math.max(0, stage.lessons.findIndex((l) => l.id === lessonId));
  const variety = lessonVariety(s, stageIndex, lessonIndex, inStageIndex);

  let theorySet: PracticeSet | null =
    lesson.set && lesson.set.tasksPending && !lesson.set.streamingPartial ? lesson.set : null;
  let wrotePartial = false;

  const clearPartialIfStillStreaming = (targetSetId: string) => {
    updateSkill(id, (x) => ({
      stages: x.stages.map((st) => ({
        ...st,
        lessons: st.lessons.map((l) =>
          l.id === lessonId && l.set?.id === targetSetId && l.set.streamingPartial ? { ...l, set: undefined } : l,
        ),
      })),
    }));
  };

  // ---------- Phase 1: Theory (progressive live stream) ----------
  if (!theorySet) {
    const setId = newId();
    const createdAt = Date.now();
    let lastSig = '';
    let lastBites = 0;

    const onPartial = streamLive
      ? (acc: string) => {
          if (ctx.signal.aborted) return;
          const partial = parsePartialTheory(acc, lesson.title, s.domain, setId);
          if (!partial) return;
          const biteCount = partial.bites?.length ?? 0;
          if (biteCount < lastBites) return;
          const sig = `${partial.mission?.title ?? ''}|${partial.figures?.length ?? 0}|${partial.hook ? 1 : 0}|${biteCount}|${partial.example?.problem ? 1 : 0}|${partial.glossary?.length ?? 0}`;
          if (sig === lastSig) return;
          lastSig = sig;
          lastBites = biteCount;
          wrotePartial = true;
          updateSkill(id, (x) => ({
            stages: x.stages.map((st) => ({
              ...st,
              lessons: st.lessons.map((l) => {
                if (l.id !== lessonId) return l;
                if (l.set && !l.set.streamingPartial && !l.set.tasksPending) return l;
                const prev = l.set && l.set.id === setId ? l.set : undefined;
                return { ...l, set: preserveReadingState(prev, { ...partial, createdAt }) };
              }),
            })),
          }));
        }
      : undefined;

    try {
      const theoryPrompt = lessonTheoryPrompt(s, stage, lesson, { compact });
      let rawTheory: unknown;
      try {
        rawTheory = await ask(theoryPrompt, ctx, onPartial ? { onPartial } : undefined);
      } catch (e) {
        if (!isTimeoutErr(e) || ctx.signal.aborted) throw e;
        ctx.setNote('Erklärung wird kompakter angefordert …');
        rawTheory = await ask(
          {
            ...theoryPrompt,
            system: theoryPrompt.system + '\nAntworte kompakt und direkt als gültiges JSON.',
            maxTokens: Math.min(theoryPrompt.maxTokens, 3600),
          },
          ctx,
          onPartial ? { onPartial } : undefined,
        );
      }
      if (ctx.signal.aborted) {
        if (wrotePartial) clearPartialIfStillStreaming(setId);
        return;
      }
      theorySet = parseTheorySet(rawTheory, setId, createdAt, {
        kind: s.domain,
        topic: lesson.title,
        style: variety.style,
        format: variety.format,
      });
      if (theorySet) {
        const finalizedTheory = theorySet;
        updateSkill(id, (x) => ({
          stages: x.stages.map((st) => ({
            ...st,
            lessons: st.lessons.map((l) => {
              if (l.id !== lessonId) return l;
              if (l.set && !l.set.streamingPartial && !l.set.tasksPending) return l;
              const prev = l.set && l.set.id === setId ? l.set : undefined;
              return { ...l, set: preserveReadingState(prev, finalizedTheory) };
            }),
          })),
        }));
      } else if (wrotePartial) {
        clearPartialIfStillStreaming(setId);
      }
    } catch (e) {
      if (ctx.signal.aborted || isAbortErr(e)) {
        if (wrotePartial) clearPartialIfStillStreaming(setId);
        throw e;
      }
      if (wrotePartial) clearPartialIfStillStreaming(setId);
      theorySet = null;
    }
  }

  // ---------- Phase 2: Tasks (against finished explanation) + Pre-Release Verify ----------
  if (theorySet) {
    try {
      ctx.setNote('Pip erstellt & prüft deine Aufgaben im Hintergrund …');
      const tasksPrompt = lessonTasksPrompt(s, stage, lesson, theorySet, { compact });
      let parsedTasks: { tasks: Task[]; bossIndex?: number } | null = null;
      let timedOutFirst = false;
      try {
        parsedTasks = parseTasksPhase(await ask(tasksPrompt, ctx));
      } catch (e) {
        if (!isTimeoutErr(e) || ctx.signal.aborted) throw e;
        timedOutFirst = true;
      }
      if (ctx.signal.aborted) return;
      if (!parsedTasks) {
        ctx.setNote(timedOutFirst ? 'Aufgaben dauerten zu lang – kompakter 2. Versuch …' : 'Aufgaben werden erneut angefordert …');
        parsedTasks = parseTasksPhase(
          await ask(
            {
              ...tasksPrompt,
              system: tasksPrompt.system + '\nWICHTIG: Liefere unbedingt mindestens 3 gültige Aufgaben im Feld "problems".',
              maxTokens: timedOutFirst ? Math.min(tasksPrompt.maxTokens, 4000) : Math.min(6000, Math.round(tasksPrompt.maxTokens * 1.25)),
            },
            ctx,
          ),
        );
      }
      if (ctx.signal.aborted) return;
      if (parsedTasks && parsedTasks.tasks.length > 0) {
        const candidate: PracticeSet = {
          ...theorySet,
          tasks: parsedTasks.tasks,
          ...(parsedTasks.bossIndex !== undefined ? { bossIndex: parsedTasks.bossIndex } : {}),
          progress: parsedTasks.tasks.map(() => ({ tries: 0, hints: 0 })),
        };
        const verified = await verifyTasksBeforeRelease(s, candidate, ctx);
        if (ctx.signal.aborted) return;
        const targetId = theorySet.id;
        updateSkill(id, (x) => ({
          stages: x.stages.map((st) => ({
            ...st,
            lessons: st.lessons.map((l) => {
              if (l.id !== lessonId) return l;
              const base = l.set && l.set.id === targetId ? l.set : theorySet!;
              return {
                ...l,
                set: mergeLessonTasks(base, verified.tasks, {
                  bossIndex: parsedTasks!.bossIndex,
                  progress: verified.progress,
                  checked: verified.checked,
                }),
              };
            }),
          })),
        }));
        return;
      }
    } catch (e) {
      if (ctx.signal.aborted || isAbortErr(e)) throw e;
      // Fall through to single-shot fallback below
    }
  }

  // ---------- Classic Single-Shot Fallback (100% robust) ----------
  ctx.setNote('Erstelle Lektion im Standard-Modus …');
  const fallbackSet = await askSet(lessonPrompt(s, stage, lesson, undefined, { compact }), ctx);
  if (ctx.signal.aborted) return;
  let mergedIntoExistingId: string | null = null;
  updateSkill(id, (x) => ({
    stages: x.stages.map((st) => ({
      ...st,
      lessons: st.lessons.map((l) => {
        if (l.id !== lessonId) return l;
        // If learner is already reading Phase 1 theory, keep their reading view and attach fallback tasks cleanly
        if (l.set && l.set.tasksPending && !l.set.streamingPartial) {
          mergedIntoExistingId = l.set.id;
          return {
            ...l,
            set: mergeLessonTasks(l.set, taskList(fallbackSet), { bossIndex: fallbackSet.bossIndex }),
          };
        }
        return { ...l, set: { ...fallbackSet, tasksPending: false, streamingPartial: false } };
      }),
    })),
  }));
  void checkSet(id, mergedIntoExistingId ?? fallbackSet.id, lessonSpot(lessonId));
}

/** A lesson's tasks (made once); uses 2-phase live-streaming pipeline with automatic single-shot fallback. */
export function ensureLesson(id: string, lessonId: string) {
  return run(id + ':' + lessonId, async (ctx) => {
    await buildLessonTwoPhase(id, lessonId, ctx, true);
  });
}
function startPreloadNow(id: string, lessonId: string, isLocal: boolean) {
  const s = skill(id);
  const stage = s?.stages.find((st) => st.lessons.some((l) => l.id === lessonId));
  const lesson = stage?.lessons.find((l) => l.id === lessonId);
  if (!s || !stage || !lesson || lesson.set || lesson.known) return;
  const key = id + ':' + lessonId;
  if (status.get(key)?.busy) return;

  const since = Date.now();
  const ac = new AbortController();
  controllers.set(key, ac);
  status.set(key, { busy: true, since });
  if (isLocal) {
    activeLocalPreload = { key, id, lessonId, ac };
  }
  emit();

  const setNote = (note?: string) => {
    if (controllers.get(key) !== ac) return;
    const cur = status.get(key);
    if (!cur?.busy || cur.note === note) return;
    status.set(key, { ...cur, note });
    emit();
  };

  void (async () => {
    try {
      await ensureLessonQuiet(id, lessonId, { signal: ac.signal, setNote, background: true });
      if (ac.signal.aborted || controllers.get(key) !== ac) return;
      recordAiTime(kindOfKey(key), Date.now() - since);
      status.delete(key);
    } catch {
      // Silent background preload: never leave an error banner on an unopened lesson
      if (controllers.get(key) === ac) status.delete(key);
    } finally {
      if (activeLocalPreload?.ac === ac) activeLocalPreload = null;
      if (controllers.get(key) === ac) controllers.delete(key);
      emit();
      scheduleLocalPreloadDrain();
    }
  })();
}

/**
 * Quietly preloads a specific unbuilt lesson in the background (non-blocking).
 * For `provider === 'local'`, uses a 1-slot background queue with immediate abort priority
 * whenever the user opens another lesson or starts a Pip-Chat.
 */
export function preloadLesson(id: string, lessonId: string): void {
  const s = skill(id);
  const stage = s?.stages.find((st) => st.lessons.some((l) => l.id === lessonId));
  const lesson = stage?.lessons.find((l) => l.id === lessonId);
  if (!s || !stage || !lesson || lesson.set || lesson.known) return;
  const key = id + ':' + lessonId;
  if (status.get(key)?.busy) return;

  const isLocal = aiConfig('gen').provider === 'local';
  if (isLocal) {
    if (activeForegroundRuns > 0 || activeLocalPreload) {
      // 1-slot background queue: keep only the newest preload target until local inference is free
      queuedLocalPreload = { id, lessonId };
      return;
    }
    startPreloadNow(id, lessonId, true);
    return;
  }
  startPreloadNow(id, lessonId, false);
}

/** Quietly preloads the next unbuilt lesson once the learner has crossed 50 % of the current lesson. */
export function preloadNextLesson(id: string, currentLessonId: string) {
  const s = skill(id);
  if (!s) return;
  const next = lessonAfter(s, currentLessonId);
  if (!next || next.lesson.set) return;
  preloadLesson(id, next.lesson.id);
}
/** Makes a lesson again (new explanation and tasks) – its progress starts over. */
export function redoLesson(id: string, lessonId: string) {
  updateSkill(id, (x) => ({ stages: x.stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, set: undefined } : l)) })) }));
  return ensureLesson(id, lessonId);
}
async function ensureLessonQuiet(id: string, lessonId: string, ctx: RunCtx) {
  await buildLessonTwoPhase(id, lessonId, ctx, false);
}

/**
 * JOURNEY-02: Inserts 1–3 focused custom lessons into a stage without touching any existing progress.
 * Uses `insertTopicPrompt` when AI is configured (or creates 1 manual lesson offline / when `offlineTitle` is given)
 * and inserts them cleanly via `insertLessonsAt`. Returns the newly inserted lesson IDs.
 */
export async function insertTopicLessons(
  skillId: string,
  stageId: string,
  afterLessonId: string | null,
  topic: string,
  opts?: { materialExcerpt?: string; offlineTitle?: string },
): Promise<string[]> {
  const s = skill(skillId);
  const st = s?.stages.find((x) => x.id === stageId) ?? s?.stages[0];
  const cleanTopic = topic.trim();
  const offlineTitle = opts?.offlineTitle?.trim();
  if (!s || !st || (!cleanTopic && !offlineTitle)) return [];

  const manualTitle = (offlineTitle || cleanTopic).slice(0, 100);
  const fallbackLessons = [{ title: manualTitle, goal: `Fokus-Thema gezielt anwenden: ${manualTitle}`, minutes: 12 }];

  let planned: { title: string; goal: string; minutes?: number }[] = fallbackLessons;

  if (!offlineTitle && hasKey('gen')) {
    const prompt = insertTopicPrompt(s, st.name, cleanTopic, opts?.materialExcerpt);
    const raw = await completeJson<{ lessons?: unknown[] }>(prompt.system, prompt.user, prompt.maxTokens, 'gen');
    const parsed = (Array.isArray(raw?.lessons) ? raw.lessons : [])
      .map((item) => {
        const o = (item ?? {}) as Record<string, unknown>;
        const title = typeof o.title === 'string' ? o.title.trim().slice(0, 100) : '';
        const goal = typeof o.goal === 'string' ? o.goal.trim().slice(0, 300) : '';
        const minsRaw = Number(o.minutes);
        const minutes = Number.isFinite(minsRaw) && minsRaw >= 3 && minsRaw <= 90 ? Math.round(minsRaw) : undefined;
        return title ? { title, goal: goal || `Fokus-Thema: ${title}`, ...(minutes ? { minutes } : {}) } : null;
      })
      .filter((x): x is { title: string; goal: string; minutes?: number } => !!x)
      .slice(0, 3);
    if (parsed.length > 0) planned = parsed;
  }

  let insertedIds: string[] = [];
  updateSkill(skillId, (cur) => {
    const res = insertLessonsAt(cur, st.id, afterLessonId, planned);
    insertedIds = res.insertedIds;
    return { stages: res.skill.stages };
  });
  return insertedIds;
}

export function makeStageTest(id: string, stageId: string) {
  return run(id + ':test:' + stageId, async (ctx) => {
    const s = skill(id);
    const stage = s?.stages.find((st) => st.id === stageId);
    if (!s || !stage) return;
    const set = await askSet(stageTestPrompt(s, stage), ctx);
    if (ctx.signal.aborted) return;
    updateSkill(id, (x) => ({ stages: x.stages.map((st) => (st.id === stageId ? { ...st, test: set, passed: undefined } : st)) }));
    void checkSet(id, set.id, { get: (x) => x.stages.find((st) => st.id === stageId)?.test, put: (x, v) => ({ stages: x.stages.map((st) => (st.id === stageId ? { ...st, test: v } : st)) }) });
  });
}

const patchStage = (id: string, stageId: string, patch: (st: Stage) => Partial<Stage>) =>
  updateSkill(id, (x) => ({ stages: x.stages.map((st) => (st.id === stageId ? { ...st, ...patch(st) } : st)) }));

/** The mini project at the end of a stage (made once). */
export function makeStageProject(id: string, stageId: string) {
  return run(id + ':project:' + stageId, async (ctx) => {
    const s = skill(id);
    const stage = s?.stages.find((st) => st.id === stageId);
    if (!s || !stage) return;
    const project = parseProject(await ask(projectPrompt(s, stage), ctx));
    if (ctx.signal.aborted) return;
    if (!project) throw new Error('Pip konnte kein Projekt entwerfen. Bitte versuche es noch einmal.');
    patchStage(id, stageId, () => ({ project }));
  });
}
/** Grades the submitted project with the rubric (done from 70 %). */
export function gradeStageProject(id: string, stageId: string, submission: string) {
  return run(id + ':project:' + stageId, async (ctx) => {
    const project = skill(id)?.stages.find((st) => st.id === stageId)?.project;
    if (!project) return;
    const task = projectAsCase(project);
    const p = caseGradePrompt(task, submission, LANG_RULE);
    // the sample solution itself always gets full points – no need to ask the AI
    const grade = matchesSolution(submission, task.solution)
      ? fullGrade(task)
      : parseCaseGrade(task, await completeJson(p.system, p.user, 2500, 'gen', { signal: ctx.signal, onStatus: ctx.setNote }));
    if (ctx.signal.aborted) return;
    patchStage(id, stageId, (st) => ({ project: { ...st.project!, submission, grade, done: st.project?.done || projectPassed(grade) } }));
  });
}
/** The cheat sheet of a passed stage: everything important on one page (made once). */
export function makeStageSheet(id: string, stageId: string) {
  return run(id + ':sheet:' + stageId, async (ctx) => {
    const s = skill(id);
    const stage = s?.stages.find((st) => st.id === stageId);
    if (!s || !stage) return;
    const r = await ask<{ sheet?: string }>(sheetPrompt(s, stage), ctx);
    if (ctx.signal.aborted) return;
    const sheet = typeof r?.sheet === 'string' ? r.sheet.trim().slice(0, 12000) : '';
    if (!sheet) throw new Error('Pip konnte keinen Spickzettel schreiben. Bitte versuche es noch einmal.');
    patchStage(id, stageId, () => ({ sheet }));
  });
}

/** A mixed review – or, with lesson ids, a training of just those (weak) topics. */
/** A mixed review, or a training of weak lessons (focusIds); `count` tasks (short form from the smart „Weiter“). */
export function makeReview(id: string, focusIds?: string[], count?: number) {
  return run(id + ':review', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const focus = focusIds?.length ? s.stages.flatMap((st) => st.lessons).filter((l) => focusIds.includes(l.id)) : undefined;
    // remembered at once, so the smart „Weiter“ does not offer the same again
    updateSkill(id, focus?.length ? { lastWeakAt: Date.now() } : { lastReviewAt: Date.now() });
    const set = await askSet(reviewPrompt(s, focus, count), ctx);
    if (ctx.signal.aborted) return;
    updateSkill(id, { review: set, reviewFocus: focus?.map((l) => l.title) });
    void checkSet(id, set.id, { get: (x) => x.review, put: (_x, v) => ({ review: v }) });
  });
}
