/**
 * Unified Weekly & Semester Planner engine: study timeblocks, timetable gap finding,
 * auto-scheduling across exams/decks/skills/homework/todos, next-event detection,
 * semester ECTS summaries, and what-if grade simulation. Pure & Node-safe – tested in scripts/test-srs.mts.
 */
import type { Course, Data, Exam } from './store';
import type { HomeworkDoc } from './homework';
import {
  calcWeightedAverage,
  effectiveModuleGrade,
  type GradeItem,
  type GradeMeta,
  type GradeRounding,
  type StoredGrades,
} from './grades';
import { analyzeChronotype } from './chronotype';
import { currentAndNextSlot, fmtMin, type TimetableEntry } from './timetable';
import { daysUntil, examDecks, upcomingExams } from './exams';
import { nextLesson } from './skills';
import { pickDue } from './newCards';
import { dayKey, uid } from './util';

export type StudyBlockKind = 'deck' | 'skill' | 'exam' | 'homework' | 'todo' | 'custom';

export type StudyBlockRepeat = 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'custom';
export type StudyBlockRepeatUnit = 'days' | 'weeks' | 'months';

export type StudyBlock = {
  id: string;
  /** Local date YYYY-MM-DD */
  date: string;
  /** Minutes from 00:00 (e.g. 14:00 = 840) */
  startMin: number;
  /** Minutes from 00:00 (e.g. 14:45 = 885) */
  endMin: number;
  title: string;
  kind: StudyBlockKind;
  courseId?: string;
  deckId?: string;
  /** All covered deck IDs (e.g. when an exam spans multiple decks). */
  deckIds?: string[];
  skillId?: string;
  examId?: string;
  todoId?: string;
  homeworkId?: string;
  color?: number;
  doneAt?: number;
  /** True when placed automatically via "Freie Lücken füllen". */
  auto?: boolean;
  /** Shared identifier for recurring calendar event series. */
  seriesId?: string;
  /** Recurrence cadence for recurring calendar events. */
  repeat?: Exclude<StudyBlockRepeat, 'none'>;
  note?: string;
  updatedAt: number;
};

export const STUDY_BLOCK_KIND_LABEL: Record<StudyBlockKind, string> = {
  deck: 'Karteikarten',
  skill: 'Skill-Lektion',
  exam: 'Prüfungsvorbereitung',
  homework: 'Hausaufgabe',
  todo: 'Aufgabe',
  custom: 'Lernblock',
};

export const STUDY_BLOCK_KIND_COLOR: Record<StudyBlockKind, number> = {
  deck: 1,
  skill: 3,
  exam: 6,
  homework: 2,
  todo: 4,
  custom: 5,
};

function parseYmd(ymd: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m, d };
}

export function addDaysYmd(ymd: string, delta: number): string {
  const p = parseYmd(ymd);
  if (!p) return dayKey(Date.now() + delta * 86_400_000);
  // Use local noon so DST shifts never roll the calendar date back or forward by a day
  const dt = new Date(p.y, p.m - 1, p.d + delta, 12, 0, 0, 0);
  return dayKey(dt.getTime());
}

export function addMonthsYmd(ymd: string, deltaMonths: number): string {
  const p = parseYmd(ymd);
  if (!p) return addDaysYmd(ymd, deltaMonths * 30);
  const targetMonth = p.m - 1 + deltaMonths;
  const first = new Date(p.y, targetMonth, 1, 12, 0, 0, 0);
  const maxDay = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12, 0, 0, 0).getDate();
  const dt = new Date(first.getFullYear(), first.getMonth(), Math.min(p.d, maxDay), 12, 0, 0, 0);
  return dayKey(dt.getTime());
}

/**
 * Expands a single calendar event payload into a recurring series.
 * Supports daily/weekly/biweekly/monthly or custom `every` N `days|weeks|months`,
 * bounded by either `occurrences` (up to 60) or `untilDate`.
 */
export function expandRecurringBlockPayloads(
  base: Omit<StudyBlock, 'id' | 'updatedAt'>,
  repeat: StudyBlockRepeat,
  occurrences: number,
  seriesId = `ser_${uid()}`,
  custom?: { every?: number; unit?: StudyBlockRepeatUnit; untilDate?: string },
): Omit<StudyBlock, 'id' | 'updatedAt'>[] {
  if (repeat === 'none') return [base];
  const every = Math.min(30, Math.max(1, Math.round(custom?.every ?? (repeat === 'biweekly' ? 2 : 1))));
  const unit: StudyBlockRepeatUnit =
    repeat === 'custom'
      ? custom?.unit ?? 'weeks'
      : repeat === 'daily'
        ? 'days'
        : repeat === 'monthly'
          ? 'months'
          : 'weeks';

  const untilDate = custom?.untilDate?.trim() || undefined;
  const maxCount = untilDate ? 60 : Math.min(60, Math.max(1, Math.round(occurrences)));
  if (!untilDate && maxCount <= 1) return [base];

  const stepDate = (idx: number) => {
    if (idx === 0) return base.date;
    if (unit === 'days') return addDaysYmd(base.date, idx * every);
    if (unit === 'weeks') return addDaysYmd(base.date, idx * every * 7);
    return addMonthsYmd(base.date, idx * every);
  };

  const out: Omit<StudyBlock, 'id' | 'updatedAt'>[] = [];
  for (let idx = 0; idx < maxCount; idx++) {
    const d = stepDate(idx);
    if (untilDate && idx > 0 && d > untilDate) break;
    out.push({
      ...base,
      date: d,
      seriesId,
      repeat,
    });
  }
  return out.length > 1 ? out : [base];
}

/** Local weekday index: 0 = Monday .. 6 = Sunday. */
export function weekDayIndexFromYmd(ymd: string): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  const p = parseYmd(ymd);
  if (!p) return 0;
  const jsDay = new Date(p.y, p.m - 1, p.d, 12, 0, 0, 0).getDay();
  return (jsDay === 0 ? 6 : jsDay - 1) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

/** Returns the 7 YYYY-MM-DD strings (Monday .. Sunday) of the week containing `anchorYmd`. */
export function weekDates(anchorYmd: string): string[] {
  const idx = weekDayIndexFromYmd(anchorYmd);
  const monday = addDaysYmd(anchorYmd, -idx);
  return Array.from({ length: 7 }, (_, i) => addDaysYmd(monday, i));
}

export function shiftWeekYmd(anchorYmd: string, deltaWeeks: number): string {
  return addDaysYmd(anchorYmd, deltaWeeks * 7);
}

export function weekRangeLabel(dates: string[], locale = 'de-DE'): string {
  if (!dates.length) return '';
  const first = parseYmd(dates[0]);
  const last = parseYmd(dates[dates.length - 1]);
  if (!first || !last) return '';
  const d1 = new Date(first.y, first.m - 1, first.d, 12, 0, 0, 0);
  const d2 = new Date(last.y, last.m - 1, last.d, 12, 0, 0, 0);
  const s1 = d1.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  const s2 = d2.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  return `${s1} – ${s2}`;
}

/**
 * Computes free time gaps on one day between `timetable` slots and existing `studyBlocks`.
 * Applies a configurable transition buffer around occupied events and filters out gaps shorter than `minGap`.
 */
export function findFreeSlots(
  dayIndex: number,
  dateYmd: string,
  timetable: TimetableEntry[],
  studyBlocks: StudyBlock[],
  opts?: { dayStart?: number; dayEnd?: number; minGap?: number; buffer?: number },
): { startMin: number; endMin: number }[] {
  const dayStart = opts?.dayStart ?? 8 * 60;
  const dayEnd = opts?.dayEnd ?? 21 * 60;
  const minGap = opts?.minGap ?? 30;
  const buffer = opts?.buffer ?? 15;

  const busy: { s: number; e: number }[] = [];
  for (const t of timetable) {
    if (t.day !== dayIndex || t.endMin <= t.startMin) continue;
    const s = Math.max(dayStart, t.startMin - buffer);
    const e = Math.min(dayEnd, t.endMin + buffer);
    if (e > s) busy.push({ s, e });
  }
  for (const b of studyBlocks) {
    if (b.date !== dateYmd || b.endMin <= b.startMin) continue;
    const s = Math.max(dayStart, b.startMin - buffer);
    const e = Math.min(dayEnd, b.endMin + buffer);
    if (e > s) busy.push({ s, e });
  }

  busy.sort((a, b) => a.s - b.s || a.e - b.e);
  const merged: { s: number; e: number }[] = [];
  for (const cur of busy) {
    const prev = merged[merged.length - 1];
    if (prev && cur.s <= prev.e) prev.e = Math.max(prev.e, cur.e);
    else merged.push({ ...cur });
  }

  const free: { startMin: number; endMin: number }[] = [];
  let cursor = dayStart;
  for (const m of merged) {
    if (m.s - cursor >= minGap) {
      free.push({ startMin: cursor, endMin: m.s });
    }
    cursor = Math.max(cursor, m.e);
  }
  if (dayEnd - cursor >= minGap) {
    free.push({ startMin: cursor, endMin: dayEnd });
  }
  return free;
}

type CandidateTask = {
  key: string;
  title: string;
  kind: StudyBlockKind;
  priority: number;
  courseId?: string;
  deckId?: string;
  deckIds?: string[];
  skillId?: string;
  examId?: string;
  todoId?: string;
  homeworkId?: string;
  note?: string;
  dueYmd?: string;
};

/**
 * Picks the best free slot for a study block of length `targetLen`, prioritizing the user's
 * chronotype peak window `[peakStartMin, peakEndMin]` before falling back to any free slot.
 */
function pickPreferredSlot(
  free: { startMin: number; endMin: number }[],
  targetLen: number,
  peakStartMin: number,
  peakEndMin: number,
): { startMin: number; len: number } | null {
  const align15 = (slotStart: number, slotEnd: number, len: number, desiredStart: number) => {
    const base = Math.max(slotStart, desiredStart);
    const rem15 = base % 15;
    let startMin = rem15 === 0 ? base : base + (15 - rem15);
    if (slotEnd - startMin < len) startMin = base;
    return slotEnd - startMin >= len ? startMin : slotStart;
  };

  // 1) Free slot whose overlap with peak hours fits full `targetLen`
  for (const g of free) {
    const ovStart = Math.max(g.startMin, peakStartMin);
    const ovEnd = Math.min(g.endMin, peakEndMin);
    if (ovEnd - ovStart >= targetLen) {
      return { startMin: align15(ovStart, ovEnd, targetLen, ovStart), len: targetLen };
    }
  }

  // 2) Free slot >= targetLen that starts near or overlaps peak hours
  const nearPeak = free.find(
    (g) => g.endMin - g.startMin >= targetLen && g.endMin > peakStartMin && g.startMin < peakEndMin,
  );
  if (nearPeak) {
    const desired = Math.max(nearPeak.startMin, Math.min(peakStartMin, nearPeak.endMin - targetLen));
    return { startMin: align15(nearPeak.startMin, nearPeak.endMin, targetLen, desired), len: targetLen };
  }

  // 3) Any free slot >= targetLen
  const anyFull = free.find((g) => g.endMin - g.startMin >= targetLen);
  if (anyFull) {
    return { startMin: align15(anyFull.startMin, anyFull.endMin, targetLen, anyFull.startMin), len: targetLen };
  }

  // 4) Largest free slot >= 30 min
  const largest = [...free].sort((a, b) => (b.endMin - b.startMin) - (a.endMin - a.startMin))[0];
  if (!largest) return null;
  const len = Math.min(targetLen, largest.endMin - largest.startMin);
  if (len < 30) return null;
  return { startMin: align15(largest.startMin, largest.endMin, len, largest.startMin), len };
}

/**
 * Generates conflict-free study blocks across free timetable gaps for the visible week (starting from today).
 * Prioritizes upcoming exams, due decks, open skill lessons, due homework, and high-priority todos.
 */
export function autoScheduleWeek(
  data: Pick<Data, 'courses' | 'decks' | 'skills' | 'exams' | 'todos' | 'timetable' | 'studyBlocks' | 'settings'> & {
    reviews?: Data['reviews'];
  },
  homeworkDocs: HomeworkDoc[] = [],
  weekStartYmd: string,
  opts?: { maxBlocksPerDay?: number; blockMinutes?: number; now?: number; includeWeekend?: boolean },
): StudyBlock[] {
  const now = opts?.now ?? Date.now();
  const maxPerDay = Math.max(1, Math.min(6, opts?.maxBlocksPerDay ?? 3));
  const targetLen = Math.max(25, Math.min(120, opts?.blockMinutes ?? 45));
  const includeWeekend = opts?.includeWeekend ?? true;
  const today = dayKey(now);
  const week = weekDates(weekStartYmd);
  const timetable = data.timetable ?? [];
  const existing = data.studyBlocks ?? [];

  const chrono = analyzeChronotype(data.reviews ?? []);
  const peakStartMin = chrono.bestSlot ? Math.max(7 * 60, chrono.bestSlot.startHour * 60) : 9 * 60;
  const peakEndMin = chrono.bestSlot ? Math.min(22 * 60, chrono.bestSlot.endHour * 60) : 13 * 60;
  const schedDayStart = Math.min(8 * 60 + 30, peakStartMin);
  const schedDayEnd = Math.max(20 * 60 + 30, peakEndMin);

  const activeCourses = new Map(data.courses.filter((c) => !c.archived).map((c) => [c.id, c]));
  const candidates: CandidateTask[] = [];
  const seenKeys = new Set<string>();
  const perDay = data.settings?.newPerDay ?? 20;

  // 1) Upcoming exams within the next 21 days – link ALL covered active decks (ordered by due workload)
  for (const exam of upcomingExams({ exams: data.exams ?? [] }, now)) {
    const leftDays = Math.max(0, daysUntil(exam, now));
    if (leftDays > 21) continue;
    const decks = [...examDecks(data, exam)].sort(
      (a, b) => pickDue(b.cards, now, Math.min(perDay, 10)).length - pickDue(a.cards, now, Math.min(perDay, 10)).length,
    );
    const deckIds = decks.map((d) => d.id);
    const topDeck = decks[0];
    const courseId = topDeck?.courseId ?? exam.courseIds?.[0];
    const key = `exam:${exam.id}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      const baseNote = leftDays === 0 ? 'Prüfung heute' : `Prüfung in ${leftDays} Tag${leftDays === 1 ? '' : 'en'}`;
      const deckSummary =
        decks.length > 1 ? ` · ${decks.length} Decks: ${decks.slice(0, 3).map((d) => d.name).join(', ')}${decks.length > 3 ? ' …' : ''}` : '';
      candidates.push({
        key,
        title: `${exam.title}: Prüfungsvorbereitung`,
        kind: 'exam',
        priority: 100 - Math.min(50, leftDays * 3),
        examId: exam.id,
        deckId: topDeck?.id,
        ...(deckIds.length ? { deckIds } : {}),
        courseId,
        note: `${baseNote}${deckSummary}`,
      });
    }
  }

  // 2) Active decks with due or unseen cards
  for (const d of data.decks) {
    if (d.archived || !d.cards.length) continue;
    if (d.courseId && !activeCourses.has(d.courseId)) continue;
    const dueCount = pickDue(d.cards, now, Math.min(perDay, 10)).length;
    if (dueCount <= 0) continue;
    const key = `deck:${d.id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    candidates.push({
      key,
      title: `${d.name} (${dueCount} Karten)`,
      kind: 'deck',
      priority: 65 + Math.min(20, dueCount),
      courseId: d.courseId,
      deckId: d.id,
      note: `${dueCount} fällige/neue Karten`,
    });
  }

  // 3) Active skills with remaining lessons
  for (const sk of data.skills ?? []) {
    if (sk.status !== 'active') continue;
    const nxt = nextLesson(sk);
    if (!nxt) continue;
    const key = `skill:${sk.id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    candidates.push({
      key,
      title: `${sk.title}: ${nxt.lesson.title}`,
      kind: 'skill',
      priority: 58,
      courseId: sk.courseId,
      skillId: sk.id,
      note: nxt.stage.name,
    });
  }

  // 4) Open homework assignments
  for (const hw of homeworkDocs) {
    if (hw.status === 'done') continue;
    const key = `homework:${hw.id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const prio = hw.dueDate && hw.dueDate <= addDaysYmd(today, 3) ? 82 : 52;
    candidates.push({
      key,
      title: hw.title,
      kind: 'homework',
      priority: prio,
      courseId: hw.courseId,
      homeworkId: hw.id,
      dueYmd: hw.dueDate,
      note: hw.dueDate ? `Fällig ${hw.dueDate}` : undefined,
    });
  }

  // 5) Open high/medium-priority todos
  for (const td of data.todos ?? []) {
    if (td.doneAt) continue;
    const key = `todo:${td.id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const pBoost = td.priority === 'high' ? 72 : td.priority === 'mid' ? 50 : 35;
    candidates.push({
      key,
      title: td.text,
      kind: 'todo',
      priority: td.due && td.due <= today ? pBoost + 12 : pBoost,
      todoId: td.id,
      dueYmd: td.due,
      ...(td.due ? { note: `Fällig ${td.due}` } : {}),
    });
  }

  candidates.sort((a, b) => b.priority - a.priority);
  if (!candidates.length) return [];

  const created: StudyBlock[] = [];
  const usedOnDate = (date: string, key: string) =>
    [...existing, ...created].some(
      (b) =>
        b.date === date &&
        ((b.examId && `exam:${b.examId}` === key) ||
          (b.deckId && `deck:${b.deckId}` === key) ||
          (b.skillId && `skill:${b.skillId}` === key) ||
          (b.homeworkId && `homework:${b.homeworkId}` === key) ||
          (b.todoId && `todo:${b.todoId}` === key)),
    );

  // Track how many times each candidate has been scheduled across the week so the week stays varied
  const weekUses = new Map<string, number>();

  for (let i = 0; i < week.length; i++) {
    const dateYmd = week[i];
    if (dateYmd < today) continue;
    if (!includeWeekend && i >= 5) continue;

    const existingCount = existing.filter((b) => b.date === dateYmd && !b.doneAt).length;
    let remainingForDay = Math.max(0, maxPerDay - existingCount);
    if (remainingForDay === 0) continue;

    while (remainingForDay > 0) {
      const free = findFreeSlots(i, dateYmd, timetable, [...existing, ...created], {
        dayStart: schedDayStart,
        dayEnd: schedDayEnd,
        minGap: 30,
        buffer: 15,
      });
      if (!free.length) break;

      // Pick highest-scoring candidate not already placed on `dateYmd`, preferring fewer total placements this week
      const candidate = candidates
        .filter((c) => !usedOnDate(dateYmd, c.key) && (!c.dueYmd || c.dueYmd >= dateYmd || c.dueYmd <= today))
        .sort((a, b) => (weekUses.get(a.key) ?? 0) - (weekUses.get(b.key) ?? 0) || b.priority - a.priority)[0];
      if (!candidate) break;

      // Prefer user's chronotype peak hours; otherwise take any free slot >= targetLen or largest >= 30 min
      const slot = pickPreferredSlot(free, targetLen, peakStartMin, peakEndMin);
      if (!slot) break;

      const uses = weekUses.get(candidate.key) ?? 0;
      const rotatedDeckId =
        candidate.deckIds && candidate.deckIds.length > 0
          ? candidate.deckIds[uses % candidate.deckIds.length]
          : candidate.deckId;

      created.push({
        id: `sb_${uid()}`,
        date: dateYmd,
        startMin: slot.startMin,
        endMin: slot.startMin + slot.len,
        title: candidate.title,
        kind: candidate.kind,
        ...(candidate.courseId ? { courseId: candidate.courseId } : {}),
        ...(rotatedDeckId ? { deckId: rotatedDeckId } : {}),
        ...(candidate.deckIds?.length ? { deckIds: candidate.deckIds } : {}),
        ...(candidate.skillId ? { skillId: candidate.skillId } : {}),
        ...(candidate.examId ? { examId: candidate.examId } : {}),
        ...(candidate.todoId ? { todoId: candidate.todoId } : {}),
        ...(candidate.homeworkId ? { homeworkId: candidate.homeworkId } : {}),
        color:
          (candidate.courseId ? activeCourses.get(candidate.courseId)?.color : undefined) ??
          STUDY_BLOCK_KIND_COLOR[candidate.kind],
        auto: true,
        ...(candidate.note ? { note: candidate.note } : {}),
        updatedAt: now,
      });
      weekUses.set(candidate.key, uses + 1);
      remainingForDay--;
    }
  }

  return created;
}

export type PlannerNextEvent = {
  activeNow: boolean;
  kind: 'timetable' | 'block';
  title: string;
  subtitle: string;
  startMin: number;
  endMin: number;
  dateYmd: string;
  inMin: number;
  block?: StudyBlock;
  slot?: TimetableEntry;
};

/**
 * Picks the currently running or earliest upcoming event across `timetable` and open `studyBlocks`
 * (for Dashboard summary tile and Planner live header). Pure – tested.
 */
export function nextPlannerEvent(
  data: Pick<Data, 'timetable' | 'studyBlocks' | 'courses'>,
  now = Date.now(),
): PlannerNextEvent | null {
  const today = dayKey(now);
  const tomorrow = addDaysYmd(today, 1);
  const d = new Date(now);
  const nowMin = d.getHours() * 60 + d.getMinutes();

  const timetable = data.timetable ?? [];
  const blocks = (data.studyBlocks ?? []).filter((b) => !b.doneAt && b.endMin > b.startMin);
  const tt = currentAndNextSlot(timetable, now);

  const activeBlock = blocks.find((b) => b.date === today && b.startMin <= nowMin && nowMin < b.endMin);
  if (activeBlock) {
    return {
      activeNow: true,
      kind: 'block',
      title: activeBlock.title,
      subtitle: `${STUDY_BLOCK_KIND_LABEL[activeBlock.kind]} · ${fmtMin(activeBlock.startMin)}–${fmtMin(activeBlock.endMin)}`,
      startMin: activeBlock.startMin,
      endMin: activeBlock.endMin,
      dateYmd: activeBlock.date,
      inMin: 0,
      block: activeBlock,
    };
  }
  if (tt.current) {
    const e = tt.current.entry;
    return {
      activeNow: true,
      kind: 'timetable',
      title: e.title,
      subtitle: `${e.room ? `${e.room} · ` : ''}${fmtMin(e.startMin)}–${fmtMin(e.endMin)}`,
      startMin: e.startMin,
      endMin: e.endMin,
      dateYmd: today,
      inMin: 0,
      slot: e,
    };
  }

  const candidates: PlannerNextEvent[] = [];
  if (tt.next) {
    const e = tt.next.entry;
    const dateYmd = addDaysYmd(today, tt.next.dayOffset);
    candidates.push({
      activeNow: false,
      kind: 'timetable',
      title: e.title,
      subtitle: `${e.room ? `${e.room} · ` : ''}${fmtMin(e.startMin)}–${fmtMin(e.endMin)}`,
      startMin: e.startMin,
      endMin: e.endMin,
      dateYmd,
      inMin: tt.next.inMin,
      slot: e,
    });
  }

  for (const b of blocks) {
    if (b.date !== today && b.date !== tomorrow) continue;
    if (b.date === today && b.startMin <= nowMin) continue;
    const dayOffset = b.date === today ? 0 : 1;
    const inMin = dayOffset * 1440 + (b.startMin - nowMin);
    candidates.push({
      activeNow: false,
      kind: 'block',
      title: b.title,
      subtitle: `${STUDY_BLOCK_KIND_LABEL[b.kind]} · ${fmtMin(b.startMin)}–${fmtMin(b.endMin)}`,
      startMin: b.startMin,
      endMin: b.endMin,
      dateYmd: b.date,
      inMin,
      block: b,
    });
  }

  candidates.sort((a, b) => a.inMin - b.inMin);
  return candidates[0] ?? null;
}

export type CourseModuleSummary = {
  course: Course;
  ects: number;
  semester: string;
  status: 'active' | 'passed' | 'planned';
  grade: number | null;
  targetGrade: number | null;
  upcomingExams: Exam[];
};

export type SemesterSummary = {
  semesters: string[];
  courses: CourseModuleSummary[];
  ectsTotal: number;
  ectsPassed: number;
  ectsActive: number;
  ectsPlanned: number;
  average: number | null;
  gradedCount: number;
};

/** Summarizes non-archived courses (optionally filtered by semester), ECTS breakdown, and weighted grades. Pure – tested. */
export function summarizeSemester(
  courses: Course[],
  exams: Exam[],
  grades: StoredGrades | undefined,
  semesterFilter = '__all__',
): SemesterSummary {
  const active = courses.filter((c) => !c.archived);
  const semSet = new Set<string>();
  for (const c of active) {
    if (c.semester?.trim()) semSet.add(c.semester.trim());
  }
  for (const it of grades?.items ?? []) {
    if (it.semester?.trim()) semSet.add(it.semester.trim());
  }
  const semesters = Array.from(semSet).sort((a, b) => a.localeCompare(b, 'de'));

  const filtered =
    semesterFilter && semesterFilter !== '__all__'
      ? active.filter((c) => (c.semester?.trim() || '') === semesterFilter)
      : active;

  const gradeItems = grades?.items ?? [];
  const rounding = grades?.rounding ?? 'exact';

  let ectsTotal = 0;
  let ectsPassed = 0;
  let ectsActive = 0;
  let ectsPlanned = 0;

  const rows: CourseModuleSummary[] = filtered.map((course) => {
    const ects = typeof course.ects === 'number' && Number.isFinite(course.ects) && course.ects > 0 ? course.ects : 0;
    const status = course.moduleStatus ?? 'active';
    ectsTotal += ects;
    if (status === 'passed') ectsPassed += ects;
    else if (status === 'planned') ectsPlanned += ects;
    else ectsActive += ects;

    const courseKey = course.name.trim().toLowerCase();
    const matchedGrade = gradeItems.find(
      (it) => it.courseId === course.id || it.name.trim().toLowerCase() === courseKey,
    );
    const linkedExams = exams.filter((e) => e.courseIds?.includes(course.id));
    const examGrade = linkedExams.find((e) => typeof e.grade === 'number')?.grade ?? null;
    const grade = matchedGrade ? effectiveModuleGrade(matchedGrade, rounding) : examGrade;

    return {
      course,
      ects,
      semester: course.semester?.trim() || '',
      status,
      grade,
      targetGrade: typeof course.targetGrade === 'number' ? course.targetGrade : null,
      upcomingExams: linkedExams,
    };
  });

  const relevantGradeItems =
    semesterFilter && semesterFilter !== '__all__'
      ? gradeItems.filter((it) => (it.semester?.trim() || '') === semesterFilter)
      : gradeItems;
  const avg = calcWeightedAverage(relevantGradeItems, rounding);

  return {
    semesters,
    courses: rows,
    ectsTotal: Math.round(ectsTotal * 10) / 10,
    ectsPassed: Math.round(ectsPassed * 10) / 10,
    ectsActive: Math.round(ectsActive * 10) / 10,
    ectsPlanned: Math.round(ectsPlanned * 10) / 10,
    average: avg.average,
    gradedCount: avg.gradedCount,
  };
}

/**
 * Simulates a what-if average when hypothetical grades (`overrides[itemId]`) are applied to ungraded items.
 * Never mutates persisted grades. Pure – tested.
 */
export function simulateWhatIfAverage(
  items: GradeItem[],
  overrides: Record<string, number>,
  _meta: GradeMeta,
  rounding: GradeRounding = 'exact',
): {
  currentAvg: number | null;
  simulatedAvg: number | null;
  delta: number | null;
  countSimulated: number;
} {
  const cur = calcWeightedAverage(items, rounding);
  let countSimulated = 0;
  const simItems = items.map((it) => {
    const real = effectiveModuleGrade(it, rounding);
    if (real !== null) return it;
    const ov = overrides[it.id];
    if (typeof ov === 'number' && Number.isFinite(ov)) {
      countSimulated++;
      return { ...it, grade: ov, parts: undefined };
    }
    return it;
  });
  const sim = calcWeightedAverage(simItems, rounding);
  const delta =
    cur.average !== null && sim.average !== null
      ? Math.round((sim.average - cur.average) * 100) / 100
      : null;
  return {
    currentAvg: cur.average,
    simulatedAvg: sim.average,
    delta,
    countSimulated,
  };
}

/**
 * Syncs non-archived courses (with ECTS > 0 or linked graded exam) idempotently into `GradeItem[]`.
 * Existing user-entered grades are preserved; missing `courseId`/`semester`/default weights are enriched. Pure – tested.
 */
export function syncCoursesToGradeItems(courses: Course[], exams: Exam[], existing: GradeItem[]): GradeItem[] {
  const next = existing.map((it) => ({ ...it }));
  for (const c of courses) {
    if (c.archived) continue;
    const ects = typeof c.ects === 'number' && Number.isFinite(c.ects) && c.ects > 0 ? c.ects : 0;
    const linkedExam = exams.find((e) => e.courseIds?.includes(c.id));
    const examGrade = linkedExam && typeof linkedExam.grade === 'number' && Number.isFinite(linkedExam.grade) ? linkedExam.grade : null;
    if (ects <= 0 && examGrade === null) continue;

    const norm = c.name.trim().toLowerCase();
    const idx = next.findIndex((it) => it.courseId === c.id || it.name.trim().toLowerCase() === norm);
    if (idx >= 0) {
      const cur = next[idx];
      next[idx] = {
        ...cur,
        courseId: cur.courseId ?? c.id,
        ...(c.semester?.trim() && !cur.semester ? { semester: c.semester.trim() } : {}),
        ...(ects > 0 && cur.weight === 1 ? { weight: ects, weightExpr: String(ects) } : {}),
        ...(cur.grade === null && examGrade !== null ? { grade: examGrade, examId: cur.examId ?? linkedExam?.id } : {}),
      };
    } else {
      const w = ects > 0 ? ects : 1;
      next.push({
        id: `gr_${uid()}`,
        name: c.name,
        grade: examGrade,
        weight: w,
        weightExpr: String(w),
        ...(c.semester?.trim() ? { semester: c.semester.trim() } : {}),
        courseId: c.id,
        ...(linkedExam ? { examId: linkedExam.id } : {}),
      });
    }
  }
  return next;
}

export function resolveBlockDefaultDuration(kind: StudyBlockKind): number {
  return kind === 'exam' ? 60 : kind === 'skill' ? 40 : 45;
}

export function clampMinute(m: number): number {
  return Math.max(0, Math.min(23 * 60 + 45, Math.round(m)));
}

export function resolveCourseDisplaySemester(courses: Course[], grades?: StoredGrades): string[] {
  return summarizeSemester(courses, [], grades).semesters;
}
