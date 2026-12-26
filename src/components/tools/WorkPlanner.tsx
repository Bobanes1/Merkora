import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { aiReady, completeJson } from '../../lib/ai';
import { analyzeChronotype } from '../../lib/chronotype';
import { daysUntil, examDecks, upcomingExams } from '../../lib/exams';
import { dueBucket, loadHomeworkDocs, subscribeHomework, type HomeworkDoc } from '../../lib/homework';
import { pomodoro } from '../../lib/pomodoro';
import { addStudyBlocks, addTodo, dueCards, updateTodo, useStore } from '../../lib/store';
import { findFreeSlots, weekDayIndexFromYmd, type StudyBlock, type StudyBlockKind } from '../../lib/planner';
import { notify } from '../../lib/undo';
import { planCandidates, todayPlan, type Todo } from '../../lib/todos';
import { toolWindows } from '../../lib/toolWindows';
import { DAY, dayKey } from '../../lib/util';
import {
  buildWorkPlan,
  ENERGY_LABEL,
  examSoonDecks,
  MOTIVATION_LABEL,
  nextStartTime,
  PHASE_LABEL,
  SIZE_LABEL,
  studyBlockKindForTask,
  type EnergyMode,
  type Motivation,
  type PlanInputTask,
  type PlanTaskStep,
  type TaskSize,
} from '../../lib/workPlan';
import { IconCalendar, IconCheck, IconChecklist, IconClock, IconFlag, IconPlay, IconPlus, IconSparkle, IconTimer, IconTrash } from '../Icons';
import { TimePicker } from '../TimePicker';

const TIME_PRESETS = [
  { label: '30 Min', min: 30 },
  { label: '1 Std', min: 60 },
  { label: '1,5 Std', min: 90 },
  { label: '2 Std', min: 120 },
  { label: '3 Std', min: 180 },
];

type AiTips = { tips?: { n?: number; title?: string; reason: string }[]; summary?: string };

/** The draft survives switching tabs and reloading (only on this device). */
const DRAFT_KEY = 'merkora.workplan.draft';
const TEMPLATES_KEY = 'merkora.workplan.templates';
type Draft = { totalMin: number; withBreaks: boolean; energy: EnergyMode; tasks: PlanInputTask[]; overrides: Record<string, number>; start: string; startDay: string };
type PlanTemplate = { id: string; name: string; totalMin: number; withBreaks: boolean; energy: EnergyMode; tasks: PlanInputTask[] };
function loadDraft(): Partial<Draft> {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null') as Partial<Draft> | null;
    if (!d || typeof d !== 'object') return {};
    // a start time from another day is no use any more
    return d.startDay === dayKey(Date.now()) ? d : { ...d, start: undefined };
  } catch {
    return {};
  }
}
function saveDraft(d: Draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  } catch {
    /* private mode – the draft just isn't kept */
  }
}
function loadTemplates(): PlanTemplate[] {
  try {
    const raw = JSON.parse(localStorage.getItem(TEMPLATES_KEY) ?? 'null') as PlanTemplate[] | null;
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}
function saveTemplates(list: PlanTemplate[]) {
  try {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

const newId = () => 'pt_' + Math.random().toString(36).slice(2, 9);
const sizeFor = (minutes?: number): TaskSize => (!minutes ? 'm' : minutes <= 20 ? 's' : minutes <= 45 ? 'm' : 'l');

/**
 * Arbeitsplanung:
 * 1) Enter available time, start time, energy mode & breaks preference
 * 2) Enter tasks + motivation (and optional size/priority), or take them from the to-do list, decks, skills or templates
 * 3) Merkora builds a structured plan (Einstieg → Hauptteil → Abschluss) with clock times; long tasks are split with breaks
 * 4) Hand it over to the to-do list or launch the step-by-step Session-Runner right away.
 */
function parseHmMinutes(hm: string | undefined, fallback: number): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec((hm ?? '').trim());
  if (!m) return fallback;
  return Math.min(23 * 60 + 55, Math.max(0, Number(m[1]) * 60 + Number(m[2])));
}

export function WorkPlanner({
  defaultDate,
  onApplied,
}: {
  defaultDate?: string;
  onApplied?: (date: string) => void;
} = {}) {
  const navigate = useNavigate();
  const data = useStore((s) => s.data);
  const canAi = useStore((s) => aiReady(s, 'chat'));
  const [draft] = useState(loadDraft);

  const [totalMin, setTotalMin] = useState(draft.totalMin ?? 90);
  const [withBreaks, setWithBreaks] = useState(draft.withBreaks ?? true);
  const [energy, setEnergy] = useState<EnergyMode>(draft.energy ?? 'balanced');
  const [tasks, setTasks] = useState<PlanInputTask[]>(draft.tasks ?? []);
  const [overrides, setOverrides] = useState<Record<string, number>>(draft.overrides ?? {});
  const [start, setStart] = useState(draft.start ?? nextStartTime());
  const [templates, setTemplates] = useState<PlanTemplate[]>(loadTemplates);
  const [tplName, setTplName] = useState('');
  const [sessionIdx, setSessionIdx] = useState<number | null>(null);
  const [hwDocs, setHwDocs] = useState<HomeworkDoc[]>([]);

  useEffect(() => {
    let alive = true;
    const refresh = () => {
      void loadHomeworkDocs().then((docs) => {
        if (alive) setHwDocs(docs);
      });
    };
    refresh();
    const unsub = subscribeHomework(refresh);
    return () => {
      alive = false;
      unsub();
    };
  }, []);

  const [title, setTitle] = useState('');
  const [motivation, setMotivation] = useState<Motivation>(2);
  const [size, setSize] = useState<TaskSize>('m');
  const [important, setImportant] = useState(false);

  const [aiTips, setAiTips] = useState<Record<string, string>>({});
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState('');

  useEffect(() => {
    saveDraft({ totalMin, withBreaks, energy, tasks, overrides, start, startDay: dayKey(Date.now()) });
  }, [totalMin, withBreaks, energy, tasks, overrides, start]);

  const changed = () => (setAiTips({}), setAiSummary(null));
  const addTask = (item?: Partial<PlanInputTask>) => {
    const t = (item?.title ?? title).trim();
    if (!t) return;
    const id = newId();
    setTasks((list) => [
      ...list,
      {
        id,
        title: t,
        motivation: item?.motivation ?? motivation,
        size: item?.size ?? size,
        important: item?.important ?? important,
        ...(item?.deckId ? { deckId: item.deckId } : {}),
        ...(item?.skillId ? { skillId: item.skillId } : {}),
        ...(item?.homeworkId ? { homeworkId: item.homeworkId } : {}),
        ...(item?.examId ? { examId: item.examId } : {}),
        ...(item?.courseId ? { courseId: item.courseId } : {}),
        ...(item?.todoId ? { todoId: item.todoId } : {}),
      },
    ]);
    // a to-do with a planned duration keeps it
    const td = item?.todoId ? data.todos?.find((x) => x.id === item.todoId) : undefined;
    if (td?.minutes) setOverrides((o) => ({ ...o, [id]: td.minutes! }));
    if (!item) {
      setTitle('');
      setImportant(false);
    }
    changed();
  };
  const updateTask = (id: string, patch: Partial<PlanInputTask>) => (setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t))), changed());
  const removeTask = (id: string) => {
    setTasks((list) => list.filter((t) => t.id !== id));
    setOverrides(({ [id]: _gone, ...rest }) => (void _gone, rest));
    changed();
  };
  const clearAll = () => (setTasks([]), setOverrides({}), changed());

  // decks with an exam in the next 7 days count as important
  const examSoon = useMemo(() => examSoonDecks(data.exams ?? [], (e) => examDecks(data, e).map((d) => d.id)), [data]);
  const effTasks = useMemo(() => tasks.map((t) => (t.deckId && examSoon.has(t.deckId) ? { ...t, important: true } : t)), [tasks, examSoon]);

  // The to-do list as a checklist: checked = in the plan (the link to the to-do stays)
  const candidates = useMemo(() => planCandidates(data.todos ?? []), [data.todos]);
  const inPlan = useMemo(() => new Map(tasks.filter((t) => t.todoId).map((t) => [t.todoId!, t.id])), [tasks]);
  const fromTodo = (t: Todo) => {
    const dk = t.deckId ? data.decks.find((d) => d.id === t.deckId) : undefined;
    addTask({
      title: t.text,
      size: sizeFor(t.minutes),
      motivation: 2,
      important: t.priority === 'high',
      deckId: t.deckId,
      courseId: dk?.courseId,
      todoId: t.id,
    });
  };
  const toggleTodoInPlan = (t: Todo) => {
    const id = inPlan.get(t.id);
    if (id) removeTask(id);
    else fromTodo(t);
  };
  const takeToday = () => candidates.today.filter((t) => !inPlan.has(t.id)).forEach(fromTodo);
  const [showLater, setShowLater] = useState(false);

  // „Tag planen“ from the to-do list: take over today's to-dos once
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    if (params.get('from') !== 'today') return;
    takeToday();
    const next = new URLSearchParams(params);
    next.delete('from');
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // to-dos checked off (or deleted) in the meantime leave the plan by themselves
  const [removedDone, setRemovedDone] = useState(0);
  useEffect(() => {
    const byId = new Map((data.todos ?? []).map((t) => [t.id, t]));
    const gone = tasks.filter((t) => t.todoId && (!byId.has(t.todoId) || byId.get(t.todoId)!.doneAt));
    if (!gone.length) return;
    setTasks((list) => list.filter((t) => !gone.some((g) => g.id === t.id)));
    setRemovedDone((n) => n + gone.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.todos]);

  // today's plan that is already in the to-do list
  const today = useMemo(() => todayPlan(data.todos ?? []), [data.todos]);
  const replan = () => {
    if (!today) return;
    clearAll();
    today.steps.filter((t) => !t.doneAt).forEach(fromTodo);
  };

  // parked tasks: on to tomorrow's to-do list
  const parkForTomorrow = (list: PlanInputTask[]) => {
    const tomorrow = dayKey(Date.now() + DAY);
    for (const p of list) {
      if (p.todoId) updateTodo(p.todoId, { due: tomorrow, phase: undefined, order: undefined, time: undefined });
      else addTodo({ text: p.title, deckId: p.deckId, due: tomorrow, ...(p.important ? { priority: 'high' as const } : {}) });
      removeTask(p.id);
    }
  };

  // Quick suggestions from upcoming exams, open to-dos, open homework, decks with due cards & skills
  const quickSuggestions = useMemo(() => {
    const existing = new Set(tasks.map((t) => t.title.toLowerCase()));
    const todayKey = dayKey(Date.now());
    const out: {
      key: string;
      label: string;
      title: string;
      size: TaskSize;
      kind: 'exam' | 'todo' | 'homework' | 'deck' | 'skill';
      deckId?: string;
      skillId?: string;
      homeworkId?: string;
      examId?: string;
      courseId?: string;
      todoId?: string;
      important?: boolean;
      exam?: boolean;
    }[] = [];

    // 0. Upcoming exams (next 14 days)
    let exCount = 0;
    for (const ex of upcomingExams(data)) {
      if (exCount >= 2) break;
      const left = daysUntil(ex);
      if (left > 14) continue;
      const t = `${ex.title}: Prüfungsvorbereitung`;
      if (existing.has(t.toLowerCase()) || tasks.some((x) => x.examId === ex.id)) continue;
      const linkedDecks = examDecks(data, ex).filter((d) => !d.archived);
      out.push({
        key: `exam:${ex.id}`,
        label: ex.title,
        title: t,
        size: 'l',
        kind: 'exam',
        examId: ex.id,
        courseId: ex.courseIds?.[0] ?? linkedDecks[0]?.courseId,
        important: true,
        exam: true,
      });
      exCount++;
    }

    // 1. Open To-dos (today/overdue first, then later/no-date)
    const openTodos = [...candidates.today, ...candidates.later];
    let todoCount = 0;
    for (const td of openTodos) {
      if (todoCount >= 5) break;
      if (inPlan.has(td.id) || existing.has(td.text.toLowerCase())) continue;
      const tdDeck = td.deckId ? data.decks.find((d) => d.id === td.deckId) : undefined;
      out.push({
        key: `todo:${td.id}`,
        label: td.text,
        title: td.text,
        size: sizeFor(td.minutes),
        kind: 'todo',
        deckId: td.deckId,
        courseId: tdDeck?.courseId,
        todoId: td.id,
        important: td.priority === 'high',
      });
      todoCount++;
    }

    // 2. Open Homework tasks
    let hwCount = 0;
    for (const hw of hwDocs) {
      if (hwCount >= 4) break;
      if (hw.status === 'done' || existing.has(hw.title.toLowerCase()) || tasks.some((x) => x.homeworkId === hw.id)) continue;
      const b = dueBucket(hw, todayKey);
      out.push({
        key: `hw:${hw.id}`,
        label: hw.title,
        title: hw.title,
        size: 'm',
        kind: 'homework',
        homeworkId: hw.id,
        courseId: hw.courseId,
        important: b === 'overdue' || b === 'today',
      });
      hwCount++;
    }

    // 3. Decks with due cards (exam decks first)
    const deckSugs: typeof out = [];
    for (const d of data.decks) {
      const due = dueCards(d).length;
      if (due <= 0) continue;
      const t = `${d.name} (${due} fällig)`;
      if (!existing.has(t.toLowerCase()) && !tasks.some((x) => x.deckId === d.id)) {
        deckSugs.push({
          key: `deck:${d.id}`,
          label: d.name,
          title: t,
          size: due > 25 ? 'l' : due > 10 ? 'm' : 's',
          kind: 'deck',
          deckId: d.id,
          courseId: d.courseId,
          exam: examSoon.has(d.id),
        });
      }
    }
    deckSugs.sort((a, b) => Number(!!b.exam) - Number(!!a.exam));
    out.push(...deckSugs.slice(0, 4));

    // 4. Skills
    let skCount = 0;
    for (const sk of data.skills ?? []) {
      if (skCount >= 4) break;
      const t = `Skill üben: ${sk.title}`;
      if (!existing.has(t.toLowerCase()) && !tasks.some((x) => x.skillId === sk.id)) {
        out.push({
          key: `skill:${sk.id}`,
          label: sk.title,
          title: t,
          size: 'm',
          kind: 'skill',
          skillId: sk.id,
          courseId: sk.courseId,
          ...(sk.examId ? { examId: sk.examId } : {}),
        });
        skCount++;
      }
    }
    return out.slice(0, 14);
  }, [candidates, hwDocs, inPlan, data, tasks, examSoon]);

  const plan = useMemo(() => buildWorkPlan(effTasks, totalMin, withBreaks, { overrides, start, energy }), [effTasks, totalMin, withBreaks, overrides, start, energy]);
  const taskSteps = plan.steps.filter((s): s is PlanTaskStep => s.kind === 'task');
  // one entry per task (parts of a split task belong together)
  const planned = taskSteps.filter((s) => !s.part || s.part === 1);

  const saveCurrentTemplate = () => {
    const clean = tplName.trim();
    if (!clean || !tasks.length) return;
    const tpl: PlanTemplate = {
      id: newId(),
      name: clean,
      totalMin,
      withBreaks,
      energy,
      tasks: tasks.map(({ todoId: _tid, ...rest }) => (void _tid, rest)),
    };
    const next = [tpl, ...templates.filter((t) => t.name !== clean)].slice(0, 12);
    setTemplates(next);
    saveTemplates(next);
    setTplName('');
  };
  const loadTemplate = (tpl: PlanTemplate) => {
    setTotalMin(tpl.totalMin);
    setWithBreaks(tpl.withBreaks);
    setEnergy(tpl.energy);
    setTasks(tpl.tasks.map((t) => ({ ...t, id: newId() })));
    setOverrides({});
    setSessionIdx(null);
    changed();
  };
  const deleteTemplate = (id: string) => {
    const next = templates.filter((t) => t.id !== id);
    setTemplates(next);
    saveTemplates(next);
  };

  const launchSessionStep = (idx: number) => {
    const step = taskSteps[idx];
    if (!step) {
      setSessionIdx(null);
      return;
    }
    const src = tasks.find((t) => t.id === step.taskId);
    setSessionIdx(idx);
    pomodoro.startForTodo(src?.todoId ?? null, step.minutes);
    toolWindows.open('pomodoro');
  };

  const refineWithAI = async () => {
    if (!canAi || planned.length === 0) return;
    setAiBusy(true);
    setAiErr('');
    try {
      const listText = planned
        .map((s, i) => `${i + 1}. [${PHASE_LABEL[s.phase]}] "${s.title}" – ${s.taskMinutes ?? s.minutes} Min.${s.parts ? ` in ${s.parts} Teilen` : ''}, Motivation: ${MOTIVATION_LABEL[s.motivation]}`)
        .join('\n');
      const res = await completeJson<AiTips>(
        'Du bist ein freundlicher Lerncoach in Merkora. Gib zu einem bestehenden Arbeitsplan kurze, konkrete und motivierende Tipps (je 1 Satz pro Aufgabe: warum guter Einstieg / wie im Hauptteil dranbleiben / wie gut abschließen) und eine 1-Satz-Zusammenfassung. Antworte nur als JSON: {"summary":"...","tips":[{"n":1,"reason":"..."}]} – n ist die Nummer der Aufgabe.',
        `Gesamtzeit: ${totalMin} Minuten, Start ${start}.\nGeplante Reihenfolge:\n${listText}`,
        1400,
        'chat',
      );
      const map: Record<string, string> = {};
      (res.tips ?? []).forEach((tip, k) => {
        // by number; older answers without a number: by title, then by position
        const byN = tip.n ? planned[tip.n - 1] : undefined;
        const byTitle = tip.title ? planned.find((s) => s.title.toLowerCase() === tip.title!.trim().toLowerCase()) : undefined;
        const match = byN ?? byTitle ?? planned[k];
        if (match && tip.reason?.trim()) map[match.taskId] = tip.reason.trim();
      });
      setAiTips(map);
      if (res.summary?.trim()) setAiSummary(res.summary.trim());
    } catch (e) {
      setAiErr((e as Error).message || 'KI-Tipps konnten gerade nicht geladen werden.');
    } finally {
      setAiBusy(false);
    }
  };

  const applyToCalendar = () => {
    if (taskSteps.length === 0) return;
    const todayKey = dayKey(Date.now());
    const targetDate = defaultDate || todayKey;
    const dayIdx = weekDayIndexFromYmd(targetDate);
    const timetable = data.timetable ?? [];
    const occupied: StudyBlock[] = [...(data.studyBlocks ?? [])];
    const chrono = analyzeChronotype(data.reviews ?? []);
    const peakStartMin = chrono.bestSlot ? Math.max(7 * 60, chrono.bestSlot.startHour * 60) : 9 * 60;
    const peakEndMin = chrono.bestSlot ? Math.min(22 * 60, chrono.bestSlot.endHour * 60) : 13 * 60;

    let cursor = parseHmMinutes(start, peakStartMin);
    let shiftedCount = 0;
    let skippedCount = 0;
    const blocks: Omit<StudyBlock, 'id' | 'updatedAt'>[] = [];
    const examDeckCursor = new Map<string, number>();

    const pickCollisionFreeSlot = (desiredStart: number, dur: number): { startMin: number; endMin: number } | null => {
      const dayStart = Math.min(desiredStart, peakStartMin, 7 * 60);
      const dayEnd = 23 * 60 + 45;
      const tryBuffers = [5, 0];
      for (const buffer of tryBuffers) {
        const free = findFreeSlots(dayIdx, targetDate, timetable, occupied, {
          dayStart,
          dayEnd,
          minGap: dur,
          buffer,
        });
        if (!free.length) continue;

        // 1) Keep desired start if completely collision-free
        const exact = free.find((g) => g.startMin <= desiredStart && g.endMin >= desiredStart + dur);
        if (exact) return { startMin: desiredStart, endMin: desiredStart + dur };

        // 2) Otherwise prefer chronotype peak hours at/after desiredStart
        const peakAfter = free.find((g) => {
          const s = Math.max(g.startMin, desiredStart, peakStartMin);
          const e = Math.min(g.endMin, peakEndMin);
          return e - s >= dur;
        });
        if (peakAfter) {
          const s = Math.max(peakAfter.startMin, desiredStart, peakStartMin);
          return { startMin: s, endMin: s + dur };
        }

        // 3) Earliest free slot at/after desiredStart
        const nextAfter = free.find((g) => g.endMin - Math.max(g.startMin, desiredStart) >= dur);
        if (nextAfter) {
          const s = Math.max(nextAfter.startMin, desiredStart);
          return { startMin: s, endMin: s + dur };
        }

        // 4) Any free slot on that day (chronotype peak first, then earliest)
        const peakAny = free.find((g) => Math.min(g.endMin, peakEndMin) - Math.max(g.startMin, peakStartMin) >= dur);
        if (peakAny) {
          const s = Math.max(peakAny.startMin, peakStartMin);
          return { startMin: s, endMin: s + dur };
        }
        return { startMin: free[0].startMin, endMin: free[0].startMin + dur };
      }

      // Last resort: fit into the largest remaining free gap >= 15 min without colliding
      const fallbackFree = findFreeSlots(dayIdx, targetDate, timetable, occupied, {
        dayStart,
        dayEnd,
        minGap: 15,
        buffer: 0,
      }).sort((a, b) => (b.endMin - b.startMin) - (a.endMin - a.startMin));
      if (!fallbackFree.length) return null;
      const gap = fallbackFree[0];
      const fit = Math.min(dur, gap.endMin - gap.startMin);
      return { startMin: gap.startMin, endMin: gap.startMin + fit };
    };

    for (const step of taskSteps) {
      const src = tasks.find((t) => t.id === step.taskId);
      const desiredStart = Math.max(cursor, parseHmMinutes(step.from, cursor));
      const dur = Math.max(5, step.minutes);
      const placed = pickCollisionFreeSlot(desiredStart, dur);
      if (!placed) {
        skippedCount++;
        continue;
      }
      if (placed.startMin !== desiredStart) shiftedCount++;
      cursor = placed.endMin;

      const examId = step.examId ?? src?.examId;
      const ex = examId ? (data.exams ?? []).find((e) => e.id === examId) : undefined;
      const exDeckIds = ex ? examDecks(data, ex).map((d) => d.id) : [];
      let deckId = step.deckId ?? src?.deckId;
      if (!deckId && exDeckIds.length > 0) {
        const idx = examDeckCursor.get(examId!) ?? 0;
        deckId = exDeckIds[idx % exDeckIds.length];
        examDeckCursor.set(examId!, idx + 1);
      }
      const skillId = step.skillId ?? src?.skillId;
      const homeworkId = step.homeworkId ?? src?.homeworkId;
      const courseId = step.courseId ?? src?.courseId;
      const todoId = src?.todoId;
      const kind: StudyBlockKind = studyBlockKindForTask({ examId, deckId, skillId, homeworkId, todoId });
      const titleLabel = step.parts ? `${step.title} (${step.part}/${step.parts})` : step.title;
      const note = (!step.part || step.part === 1 ? aiTips[step.taskId] : undefined) ?? step.reason;
      const payload: Omit<StudyBlock, 'id' | 'updatedAt'> = {
        title: titleLabel,
        date: targetDate,
        startMin: placed.startMin,
        endMin: placed.endMin,
        kind,
        auto: true,
        ...(examId ? { examId } : {}),
        ...(deckId ? { deckId } : {}),
        ...(exDeckIds.length ? { deckIds: exDeckIds } : {}),
        ...(skillId ? { skillId } : {}),
        ...(homeworkId ? { homeworkId } : {}),
        ...(courseId ? { courseId } : {}),
        ...(todoId ? { todoId } : {}),
        ...(note ? { note } : {}),
      };
      blocks.push(payload);
      occupied.push({ ...payload, id: `tmp_${blocks.length}`, updatedAt: Date.now() });
    }

    if (blocks.length === 0) {
      notify('An diesem Tag sind keine freien Zeitfenster mehr im Kalender verfügbar.');
      return;
    }

    addStudyBlocks(blocks);
    clearAll();
    saveDraft({ totalMin, withBreaks, energy, tasks: [], overrides: {}, start, startDay: todayKey });
    const suffix =
      shiftedCount > 0 || skippedCount > 0
        ? ` (${[
            shiftedCount > 0 ? `${shiftedCount} kollisionsfrei verschoben` : '',
            skippedCount > 0 ? `${skippedCount} ohne freies Fenster` : '',
          ]
            .filter(Boolean)
            .join(', ')})`
        : '';
    notify(
      `${blocks.length} ${blocks.length === 1 ? 'Lernblock' : 'Lernblöcke'} in den Kalender übernommen${suffix}`,
    );
    if (onApplied) onApplied(targetDate);
    else navigate('/planner?tab=calendar');
  };

  const applyToTodos = (startFirstTimer: boolean) => {
    if (planned.length === 0) return;
    const today = dayKey(Date.now());
    const ids: { id: string; minutes: number }[] = [];
    planned.forEach((s, idx) => {
      const src = tasks.find((t) => t.id === s.taskId);
      const minutes = s.taskMinutes ?? s.minutes;
      const fields = { due: today, minutes, phase: s.phase, order: idx, time: s.from, note: aiTips[s.taskId] ?? s.reason, ...(src?.important ? { priority: 'high' as const } : {}) };
      const existing = src?.todoId && data.todos?.find((t) => t.id === src.todoId && !t.doneAt);
      if (existing) {
        updateTodo(existing.id, fields);
        ids.push({ id: existing.id, minutes });
      } else {
        const created = addTodo({ text: s.title, deckId: s.deckId, ...fields });
        ids.push({ id: created.id, minutes });
      }
    });
    // the plan now lives in the to-do list; a fresh start next time
    clearAll();
    // saved right away: the page is left before the draft effect would run
    saveDraft({ totalMin, withBreaks, energy, tasks: [], overrides: {}, start, startDay: dayKey(Date.now()) });
    if (startFirstTimer && ids[0]) {
      // a split task starts with its first part
      pomodoro.startForTodo(ids[0].id, Math.min(ids[0].minutes, taskSteps[0]?.minutes ?? ids[0].minutes));
      toolWindows.open('pomodoro');
    }
    navigate(`/planner?tab=todos&plan=${ids.length}`);
  };

  const activeStep = sessionIdx !== null ? taskSteps[sessionIdx] : undefined;

  return (
    <div className="wp">
      {today && (
        <div className="wp-today" role="status">
          <span className="grow">
            <b>Dein Plan für heute</b>
            <small>
              {today.done} von {today.total} erledigt{today.endsAt ? ` · bis ca. ${today.endsAt}` : ''}
              {today.done < today.total ? ` · als Nächstes: ${today.steps.find((t) => !t.doneAt)?.text}` : ' – geschafft!'}
            </small>
            <span className="wp-today-bar" aria-hidden="true">
              <i style={{ width: `${Math.round((today.done / today.total) * 100)}%` }} />
            </span>
          </span>
          {today.done < today.total && (
            <button type="button" className="btn ghost sm" onClick={replan} title="Die offenen Schritte von heute neu ordnen">
              Neu planen
            </button>
          )}
          <button type="button" className="btn outline sm" onClick={() => navigate('/planner?tab=todos')}>
            <IconChecklist size={14} /> Zur To-do-Liste
          </button>
        </div>
      )}
      <div className="wp-grid">
        <section className="panel wp-setup">
          <h2>1. Zeit &amp; Aufgaben</h2>
          <p className="muted small">
            Sag Merkora, wie viel Zeit du hast und wie motiviert du für jede Aufgabe bist – daraus entsteht dein Ablauf mit Einstieg, Fokus-Phase und Abschluss. Lange Aufgaben werden automatisch mit Pausen
            aufgeteilt.
          </p>

          <div className="wp-time-block">
            <label className="field-label" htmlFor="wp-total-min">
              Wie viel Zeit hast du insgesamt?
            </label>
            <div className="wp-time-row">
              <div className="chips">
                {TIME_PRESETS.map((p) => (
                  <button key={p.min} type="button" className={`chip ${totalMin === p.min ? 'active' : ''}`} onClick={() => setTotalMin(p.min)}>
                    {p.label}
                  </button>
                ))}
              </div>
              <label className="wp-min-input">
                <input
                  id="wp-total-min"
                  type="number"
                  min={10}
                  max={480}
                  step={5}
                  className="input"
                  value={totalMin}
                  onChange={(e) => setTotalMin(Math.max(10, Math.min(480, Number(e.target.value) || 30)))}
                />
                <span className="muted small">Min.</span>
              </label>
            </div>
            <div className="wp-time-row">
              <div className="wp-start">
                <label className="muted small" htmlFor="wp-start-time">Los geht’s um</label>
                <TimePicker id="wp-start-time" value={start} clearable={false} compact ariaLabel="Startzeit" onChange={(v) => setStart(v || nextStartTime())} />
              </div>
              <button type="button" className="btn ghost sm" onClick={() => setStart(nextStartTime())}>
                Jetzt
              </button>
            </div>
            <div className="wp-energy-row">
              <div className="row-gap" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <small className="muted">Energie-Profil:</small>
                {(() => {
                  const chrono = analyzeChronotype(data.reviews ?? []);
                  if (!chrono.bestSlot) return null;
                  const hour = Number((start || '09:00').split(':')[0]) || new Date().getHours();
                  const rec = chrono.recommendedEnergyForHour(hour);
                  return (
                    <button
                      type="button"
                      className="chip"
                      title={`Empfehlung aus deinem Chronotyp (${chrono.profile}) für ${start} Uhr: ${ENERGY_LABEL[rec]}`}
                      onClick={() => setEnergy(rec)}
                    >
                      <IconSparkle size={11} /> Aus Chronotyp ({chrono.profile})
                    </button>
                  );
                })()}
              </div>
              <div className="seg sm" role="group" aria-label="Energie-Profil">
                {(['balanced', 'fresh', 'tired'] as EnergyMode[]).map((mode) => (
                  <button key={mode} type="button" className={energy === mode ? 'on' : ''} onClick={() => setEnergy(mode)}>
                    {ENERGY_LABEL[mode]}
                  </button>
                ))}
              </div>
            </div>
            <label className="check-row small">
              <input type="checkbox" checked={withBreaks} onChange={(e) => setWithBreaks(e.target.checked)} />
              Kurze Pausen automatisch mit einplanen
            </label>
          </div>

          {templates.length > 0 && (
            <div className="wp-templates">
              <small className="muted">Gespeicherte Vorlagen:</small>
              <div className="chips">
                {templates.map((tpl) => (
                  <span key={tpl.id} className="wp-tpl-chip">
                    <button type="button" className="chip" onClick={() => loadTemplate(tpl)} title={`${tpl.tasks.length} Aufgaben · ${tpl.totalMin} Min.`}>
                      {tpl.name} ({tpl.tasks.length})
                    </button>
                    <button type="button" className="icon-btn sm" aria-label={`Vorlage ${tpl.name} löschen`} onClick={() => deleteTemplate(tpl.id)}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {candidates.today.length + candidates.later.length > 0 && (
            <div className="wp-todos">
              <div className="wp-todos-head">
                <b>
                  <IconChecklist size={15} /> Aus deiner To-do-Liste
                </b>
                {candidates.today.some((t) => !inPlan.has(t.id)) && (
                  <button type="button" className="btn ghost sm" onClick={takeToday}>
                    Alle von heute übernehmen
                  </button>
                )}
              </div>
              {candidates.today.length > 0 && <small className="muted">Heute &amp; überfällig</small>}
              <ul className="wp-todo-list">
                {[...candidates.today, ...(showLater || candidates.today.length === 0 ? candidates.later : [])].map((t, k) => (
                  <li key={t.id} className={candidates.today.length > 0 && k === candidates.today.length ? 'wp-later-start' : ''}>
                    <label className="check-row">
                      <input type="checkbox" checked={inPlan.has(t.id)} onChange={() => toggleTodoInPlan(t)} />
                      <span className="grow">{t.text}</span>
                      <span className="wp-todo-meta">
                        {t.priority === 'high' && <IconFlag size={12} />}
                        {t.time && (
                          <>
                            <IconClock size={12} /> {t.time}
                          </>
                        )}
                        {t.minutes && (
                          <>
                            <IconTimer size={12} /> {t.minutes} Min.
                          </>
                        )}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              {candidates.today.length > 0 && candidates.later.length > 0 && (
                <button type="button" className="link-btn small" onClick={() => setShowLater(!showLater)}>
                  {showLater ? 'Spätere ausblenden' : `Ohne Datum / später (${candidates.later.length}) anzeigen`}
                </button>
              )}
              {removedDone > 0 && (
                <small className="muted wp-removed">
                  {removedDone} erledigt – aus dem Plan genommen.{' '}
                  <button type="button" className="link-btn small" onClick={() => setRemovedDone(0)}>
                    OK
                  </button>
                </small>
              )}
            </div>
          )}

          <div className="wp-add-box">
            <label className="field-label" htmlFor="wp-task-title">
              Neue Aufgabe
            </label>
            <div className="wp-add-row">
              <input
                id="wp-task-title"
                className="input"
                placeholder="z. B. Mathe-Übungsblatt, Vokabeln, Zusammenfassung schreiben …"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
              />
              <button type="button" className="btn primary" onClick={() => addTask()} disabled={!title.trim()}>
                <IconPlus size={15} /> Hinzufügen
              </button>
            </div>

            <div className="wp-add-opts">
              <div className="wp-opt-group">
                <small className="muted">Motivation:</small>
                <div className="seg sm">
                  {([1, 2, 3] as Motivation[]).map((m) => (
                    <button key={m} type="button" className={motivation === m ? 'on' : ''} onClick={() => setMotivation(m)}>
                      {MOTIVATION_LABEL[m]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="wp-opt-group">
                <small className="muted">Umfang:</small>
                <div className="seg sm">
                  {(['s', 'm', 'l'] as TaskSize[]).map((sz) => (
                    <button key={sz} type="button" className={size === sz ? 'on' : ''} onClick={() => setSize(sz)}>
                      {SIZE_LABEL[sz]}
                    </button>
                  ))}
                </div>
              </div>
              <label className="check-row small">
                <input type="checkbox" checked={important} onChange={(e) => setImportant(e.target.checked)} />
                Wichtig
              </label>
            </div>
          </div>

          {quickSuggestions.length > 0 && (
            <div className="wp-quick">
              <small className="muted">Aus To-dos, Decks &amp; Skills:</small>
              <div className="chips">
                {quickSuggestions.map((q) => (
                  <button
                    key={q.key}
                    type="button"
                    className={`chip${q.kind === 'todo' || q.kind === 'homework' ? ' wp-todo-chip' : ''}`}
                    onClick={() =>
                      addTask({
                        title: q.title,
                        size: q.size,
                        motivation: 2,
                        important: q.important,
                        deckId: q.deckId,
                        skillId: q.skillId,
                        homeworkId: q.homeworkId,
                        examId: q.examId,
                        courseId: q.courseId,
                        todoId: q.todoId,
                      })
                    }
                  >
                    + {q.label}
                    {q.kind === 'exam' ? ' · Prüfung' : q.kind === 'todo' ? ' · To-do' : q.kind === 'homework' ? ' · Aufgabe' : q.kind === 'skill' ? ' · Skill' : q.exam ? ' · Prüfung bald' : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tasks.length > 0 && (
            <>
              <ul className="wp-task-list">
                {effTasks.map((t) => (
                  <li key={t.id} className="wp-task-item">
                    <div className="wp-task-head">
                      <b>{t.title}</b>
                      {t.examId && <span className="badge warn">Prüfung</span>}
                      {t.skillId && <span className="badge soft">Skill</span>}
                      {t.homeworkId && <span className="badge soft">Aufgabe</span>}
                      {t.todoId && <span className="badge soft">aus To-dos</span>}
                      {t.deckId && !t.examId && examSoon.has(t.deckId) && <span className="badge warn">Prüfung bald</span>}
                      <button type="button" className="icon-btn sm" aria-label="Entfernen" onClick={() => removeTask(t.id)}>
                        <IconTrash size={14} />
                      </button>
                    </div>
                    <div className="wp-task-controls">
                      <div className="seg xs" aria-label="Motivation">
                        {([1, 2, 3] as Motivation[]).map((m) => (
                          <button key={m} type="button" className={`mot-${m} ${t.motivation === m ? 'on' : ''}`} onClick={() => updateTask(t.id, { motivation: m })}>
                            {MOTIVATION_LABEL[m]}
                          </button>
                        ))}
                      </div>
                      <div className="seg xs" aria-label="Umfang">
                        {(['s', 'm', 'l'] as TaskSize[]).map((sz) => (
                          <button key={sz} type="button" className={t.size === sz ? 'on' : ''} onClick={() => updateTask(t.id, { size: sz })}>
                            {SIZE_LABEL[sz]}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className={`chip sm wp-important-chip${t.important ? ' on active' : ''}`}
                        aria-pressed={t.important}
                        title={t.deckId && examSoon.has(t.deckId) ? 'Automatisch wichtig (Prüfung bald)' : 'Als wichtig markieren'}
                        onClick={() => updateTask(t.id, { important: !tasks.find((x) => x.id === t.id)?.important })}
                      >
                        <IconFlag size={12} /> Wichtig
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="wp-tpl-save">
                <input
                  className="input sm"
                  placeholder="Als Vorlage speichern (z. B. Abend-Routine) …"
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && saveCurrentTemplate()}
                />
                <button type="button" className="btn outline sm" disabled={!tplName.trim()} onClick={saveCurrentTemplate}>
                  Vorlage sichern
                </button>
                <button type="button" className="btn ghost sm" onClick={clearAll}>
                  Alle entfernen
                </button>
              </div>
            </>
          )}
        </section>

        <section className="panel wp-result">
          <div className="wp-res-head">
            <div>
              <h2>2. Dein Arbeitsplan</h2>
              <p className="muted small">{aiSummary || plan.summary}</p>
            </div>
            {planned.length > 0 && canAi && (
              <button type="button" className="btn ghost sm" onClick={() => void refineWithAI()} disabled={aiBusy}>
                <IconSparkle size={14} /> {aiBusy ? 'Verfeinert …' : 'KI-Tipps'}
              </button>
            )}
          </div>

          {aiErr && <p className="err-msg small">{aiErr}</p>}

          {activeStep && sessionIdx !== null && (
            <div className="work-session-banner" role="status">
              <div className="grow">
                <small>
                  Session läuft · Block {sessionIdx + 1} von {taskSteps.length} ({activeStep.minutes} Min.)
                </small>
                <b>
                  {activeStep.title}
                  {activeStep.parts ? ` · Teil ${activeStep.part}/${activeStep.parts}` : ''}
                </b>
              </div>
              {sessionIdx + 1 < taskSteps.length ? (
                <button type="button" className="btn primary sm" onClick={() => launchSessionStep(sessionIdx + 1)}>
                  Nächster Block →
                </button>
              ) : (
                <button type="button" className="btn primary sm" onClick={() => setSessionIdx(null)}>
                  <IconCheck size={14} /> Fertig!
                </button>
              )}
              <button type="button" className="btn ghost sm" onClick={() => setSessionIdx(null)}>
                Beenden
              </button>
            </div>
          )}

          {plan.steps.length === 0 ? (
            <div className="wp-empty">
              <p className="muted">Gib links deine Aufgaben ein oder übernimm sie aus deinen To-dos – Merkora schlägt dir sofort den besten Einstieg, die Zeitverteilung und den Abschluss vor.</p>
            </div>
          ) : (
            <>
              <div className="wp-stats-bar">
                <span>
                  <b>{plan.workMinutes} Min.</b> Arbeitszeit
                </span>
                {plan.breakMinutes > 0 && (
                  <span>
                    <b>{plan.breakMinutes} Min.</b> Pause
                  </span>
                )}
                <span>
                  <b>{planned.length}</b> {planned.length === 1 ? 'Aufgabe' : 'Aufgaben'}
                </span>
                {plan.steps[0].from && (
                  <span>
                    <b>
                      {plan.steps[0].from}–{plan.steps[plan.steps.length - 1].to}
                    </b>
                  </span>
                )}
              </div>

              {plan.overflow > 0 && (
                <p className="wp-overflow small">
                  Dein Plan ist {plan.overflow} Min. länger als deine {totalMin} Min. – kürze eine Aufgabe oder{' '}
                  <button type="button" className="link-btn" onClick={() => setOverrides({})}>
                    lass Merkora neu verteilen
                  </button>
                  .
                </p>
              )}

              <ol className="wp-timeline">
                {plan.steps.map((step, i) => {
                  const taskIdx = step.kind === 'task' ? taskSteps.indexOf(step) : -1;
                  const isRunningBlock = sessionIdx !== null && taskIdx === sessionIdx;
                  return step.kind === 'break' ? (
                    <li key={`brk_${i}`} className="wp-step wp-break">
                      <span className="wp-step-badge">
                        {step.from && <span className="wp-clock">{step.from}</span>} Pause · {step.minutes} Min.
                      </span>
                      <small className="muted">{step.reason}</small>
                    </li>
                  ) : (
                    <li key={`${step.taskId}_${step.part ?? 1}`} className={`wp-step p-${step.phase}${isRunningBlock ? ' running-block' : ''}`}>
                      <div className="wp-step-top">
                        {step.from && (
                          <span className="wp-clock" title={`${step.from}–${step.to}`}>
                            {step.from}
                          </span>
                        )}
                        <span className={`phase-pill p-${step.phase}`}>{PHASE_LABEL[step.phase]}</span>
                        <b className="wp-step-title">
                          {step.title}
                          {step.parts && <small className="muted"> · Teil {step.part}/{step.parts}</small>}
                        </b>
                        {!step.part || step.part === 1 ? (
                          <label className="wp-step-min" title={step.parts ? 'Zeit für die ganze Aufgabe (alle Teile)' : 'Zeit anpassen'}>
                            <input
                              type="number"
                              min={5}
                              max={240}
                              step={5}
                              className={`input ${overrides[step.taskId] ? 'fixed' : ''}`}
                              value={overrides[step.taskId] ?? step.taskMinutes ?? step.minutes}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setOverrides((o) => ({ ...o, [step.taskId]: Math.max(5, Math.min(240, v || 5)) }));
                              }}
                            />
                            <span>{step.parts ? 'Min. gesamt' : 'Min.'}</span>
                          </label>
                        ) : (
                          <span className="wp-step-min muted small">{step.minutes} Min.</span>
                        )}
                      </div>
                      <p className="wp-step-reason">{(!step.part || step.part === 1) && aiTips[step.taskId] ? aiTips[step.taskId] : step.reason}</p>
                    </li>
                  );
                })}
              </ol>

              {plan.parked.length > 0 && (
                <div className="wp-parked">
                  <b>Für später geparkt ({plan.parked.length})</b>
                  <p className="muted small">Für {totalMin} Minuten wären alle Aufgaben zu eng getaktet. Diese Aufgaben hebst du dir besser für die nächste Einheit auf:</p>
                  <ul>
                    {plan.parked.map((p) => (
                      <li key={p.id}>{p.title}</li>
                    ))}
                  </ul>
                  <button type="button" className="btn outline sm" onClick={() => parkForTomorrow(plan.parked)}>
                    <IconCalendar size={14} /> Auf morgen legen
                  </button>
                </div>
              )}

              <div className="wp-actions">
                <button type="button" className="btn primary" onClick={applyToCalendar}>
                  <IconCalendar size={14} /> Als Lernblöcke in den Kalender übernehmen
                </button>
                <button type="button" className="btn outline" onClick={() => launchSessionStep(0)}>
                  <IconPlay size={14} /> Plan jetzt starten
                </button>
                <button type="button" className="btn ghost" onClick={() => applyToTodos(false)}>
                  <IconCheck size={15} /> Als To-dos übernehmen
                </button>
                <button type="button" className="btn ghost" onClick={() => applyToTodos(true)}>
                  To-dos &amp; Timer starten
                </button>
              </div>
              <p className="muted small">Lernblöcke erscheinen direkt im Kalender und im Startseiten-Hinweis; übernommene To-dos werden nicht doppelt angelegt.</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
