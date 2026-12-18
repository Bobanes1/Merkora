/**
 * Runs the AI requests of skills (questions, placement test, proposal, lessons, level tests, reviews).
 * They keep running when you change pages; the result is saved into the skill. One request per key at a time.
 */
import { useSyncExternalStore } from 'react';
import { kindOfKey, recordAiTime } from './aiTiming';
import { aiConfig, completeJson, completeJsonInfo, type Prompt } from './ai';
import { parsePractice, taskList, toDomain, type PracticeSet, type Task } from './practice';
import { applyVerify, codeSelfCheck, parseVerify, plausibility, unexplainedTaskTerms, verifyPrompt } from './taskCheck';
import {
  detectTargetLang,
  effectiveStartLevel,
  expectedProposalBounds,
  lessonAfter,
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
type RunCtx = { signal: AbortSignal; setNote: (note?: string) => void };
const status = new Map<string, Status>();
const controllers = new Map<string, AbortController>();
const subs = new Set<() => void>();
let activeTasksSnap: ActiveSkillTask[] = [];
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
  if (status.get(key)?.busy) return;
  const since = Date.now();
  const ac = new AbortController();
  controllers.set(key, ac);
  status.set(key, { busy: true, since });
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
    if (controllers.get(key) === ac) controllers.delete(key);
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
const ask = <T>(p: { system: string; user: string; maxTokens: number }, ctx?: RunCtx) =>
  completeJson<T>(p.system, p.user, p.maxTokens, 'gen', ctx ? { signal: ctx.signal, onStatus: ctx.setNote } : undefined);
const askInfo = <T>(p: { system: string; user: string; maxTokens: number }, ctx?: RunCtx) =>
  completeJsonInfo<T>(p.system, p.user, p.maxTokens, 'gen', ctx ? { signal: ctx.signal, onStatus: ctx.setNote } : undefined);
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

/** A mini skill: one AI call makes the short path (3 lessons) – then it can be learned right away. Returns the id at once. */
export function startMiniSkill(topic: string, level = ''): string {
  const id = newId();
  const now = Date.now();
  addSkill({ id, topic: topic.trim(), title: topic.trim(), domain: 'general', levels: ['Mini-Skill'], targetLevel: 0, level, mini: true, status: 'planning', plan: {}, stages: [], createdAt: now, updatedAt: now });
  void buildMini(id);
  return id;
}
export function buildMini(id: string) {
  return run(id + ':mini', async (ctx) => {
    const s = skill(id);
    if (!s) return;
    const raw = (await askWithTimeoutRetry(miniPrompt(s.topic, s.level), ctx)) as Record<string, unknown>;
    if (ctx.signal.aborted) return;
    const p = parseProposal(raw);
    if (!p) throw new Error('Die KI hat keinen Mini-Skill geliefert. Bitte versuche es noch einmal.');
    const stages = p.stages.slice(0, 1).map((st) => ({ ...st, lessons: st.lessons.slice(0, 4).map((l) => ({ ...l, known: undefined })) }));
    const dom = toDomain(raw?.domain);
    const tl = dom === 'language' ? detectTargetLang(`${s.topic} ${p.title}`) : undefined;
    updateSkill(id, { title: p.title || s.title, domain: dom, ...(tl ? { targetLang: tl } : {}), stages, status: 'active', plan: { approach: p.approach } });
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
      const verdict = parseVerify(await ask(verifyPrompt(set, notes, extra), ctx), set);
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

/** A lesson's tasks (made once); background preload of the next lesson runs separately once >50 % is settled. */
export function ensureLesson(id: string, lessonId: string) {
  return run(id + ':' + lessonId, async (ctx) => {
    const s = skill(id);
    const stage = s?.stages.find((st) => st.lessons.some((l) => l.id === lessonId));
    const lesson = stage?.lessons.find((l) => l.id === lessonId);
    if (!s || !stage || !lesson) return;
    if (!lesson.set) {
      const set = await askSet(lessonPrompt(s, stage, lesson, undefined, { compact: aiConfig('gen').provider === 'local' }), ctx);
      if (ctx.signal.aborted) return;
      updateSkill(id, (x) => ({ stages: x.stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, set } : l)) })) }));
      void checkSet(id, set.id, lessonSpot(lessonId));
    }
  });
}
/** Quietly preloads the next unbuilt lesson once the learner has crossed 50 % of the current lesson. */
export function preloadNextLesson(id: string, currentLessonId: string) {
  const s = skill(id);
  if (!s) return;
  const next = lessonAfter(s, currentLessonId);
  if (!next || next.lesson.set) return;
  const key = id + ':' + next.lesson.id;
  if (status.get(key)?.busy) return;
  void run(key, async (ctx) => ensureLessonQuiet(id, next.lesson.id, ctx));
}
/** Makes a lesson again (new explanation and tasks) – its progress starts over. */
export function redoLesson(id: string, lessonId: string) {
  updateSkill(id, (x) => ({ stages: x.stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, set: undefined } : l)) })) }));
  return ensureLesson(id, lessonId);
}
async function ensureLessonQuiet(id: string, lessonId: string, ctx: RunCtx) {
  const s = skill(id);
  const stage = s?.stages.find((st) => st.lessons.some((l) => l.id === lessonId));
  const lesson = stage?.lessons.find((l) => l.id === lessonId);
  if (!s || !stage || !lesson || lesson.set) return;
  const set = await askSet(lessonPrompt(s, stage, lesson, undefined, { compact: aiConfig('gen').provider === 'local' }), ctx);
  if (ctx.signal.aborted) return;
  updateSkill(id, (x) => ({ stages: x.stages.map((st) => ({ ...st, lessons: st.lessons.map((l) => (l.id === lessonId ? { ...l, set } : l)) })) }));
  void checkSet(id, set.id, lessonSpot(lessonId));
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
