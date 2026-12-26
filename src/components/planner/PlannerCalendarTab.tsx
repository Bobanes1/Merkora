import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { dueCountsByDay } from '../../lib/appExtras';
import { dailyPlan, examAt, examCards, examDecks, examSkills, pastExams, toIcs, upcomingExams } from '../../lib/exams';
import type { HomeworkDoc } from '../../lib/homework';
import { useT } from '../../lib/i18n';
import { parseIcsText, type ImportedCalItem } from '../../lib/icsImport';
import {
  addDaysYmd,
  autoScheduleWeek,
  expandRecurringBlockPayloads,
  shiftWeekYmd,
  STUDY_BLOCK_KIND_LABEL,
  weekDates,
  weekRangeLabel,
  type StudyBlock,
  type StudyBlockKind,
  type StudyBlockRepeat,
  type StudyBlockRepeatUnit,
} from '../../lib/planner';
import { usePhone } from '../../lib/phone';
import { pomodoro } from '../../lib/pomodoro';
import { levelOf } from '../../lib/srs';
import type { Todo } from '../../lib/todos';
import {
  addExam,
  addStudyBlock,
  addStudyBlocks,
  addTodo,
  deckUrl,
  deleteExam,
  deleteHomeworkDoc,
  deleteStudyBlock,
  deleteStudyBlockSeries,
  deleteTodo,
  toggleStudyBlockDone,
  toggleTodo,
  updateExam,
  updateStudyBlock,
  updateStudyBlockSeries,
  updateTodo,
  useData,
  type Exam,
} from '../../lib/store';
import { fmtMin } from '../../lib/timetable';
import { notify, undoable } from '../../lib/undo';
import { useHomeworkDocs } from '../../lib/useHomework';
import { dayKey, download, uid } from '../../lib/util';
import { ExamCard } from './ExamCard';
import { DatePicker } from '../DatePicker';
import { ScopePicker, type Scope } from '../DeckPicker';
import {
  IconCalendar,
  IconCheck,
  IconChevron,
  IconDownload,
  IconEdit,
  IconPlay,
  IconPlus,
  IconSparkle,
  IconTarget,
  IconTrash,
  IconUpload,
} from '../Icons';
import { Mascot } from '../Mascot';
import { Modal } from '../Modal';
import { PortalMenu } from '../PortalMenu';
import { SelectMenu } from '../SelectMenu';
import { StudySession, weakestFirst, type SessionItem } from '../StudySession';
import { TimePicker } from '../TimePicker';
import { WorkPlanner } from '../tools/WorkPlanner';

type CalFilter = 'all' | 'exam' | 'event' | 'todo' | 'hw';
type EntryKind = 'event' | 'exam' | 'todo' | 'hw';

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

function parseHmToMin(hm: string, fallback: number): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hm.trim());
  if (!m) return fallback;
  return Math.min(24 * 60 - 1, Math.max(0, Number(m[1]) * 60 + Number(m[2])));
}

export function PlannerCalendarTab() {
  const data = useData();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { locale } = useT();
  const phone = usePhone();
  const { docs: hwDocs, persist: persistHw } = useHomeworkDocs();

  const today = dayKey(Date.now());
  const [autoPlanOpen, setAutoPlanOpen] = useState(
    () => params.get('plan') === '1' || params.get('sub') === 'plan',
  );
  useEffect(() => {
    if (params.get('plan') !== '1' && params.get('sub') !== 'plan') return;
    setAutoPlanOpen(true);
    const next = new URLSearchParams(params);
    next.set('tab', 'calendar');
    next.delete('plan');
    next.delete('sub');
    setParams(next, { replace: true });
  }, [params, setParams]);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [calView, setCalView] = useState<'month' | 'week'>(() => (phone ? 'week' : 'month'));
  const [selectedDay, setSelectedDay] = useState<string>(today);
  const [filter, setFilter] = useState<CalFilter>('all');
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    const examId = params.get('exam');
    if (!examId) return;
    const hit = data.exams.find((e) => e.id === examId);
    if (!hit) return;
    setSelectedDay(hit.date);
    const [y, m] = hit.date.split('-').map(Number);
    if (y && m) setMonth(new Date(y, m - 1, 1));
    if (hit.date < today) setShowPast(true);
    setFilter('all');
  }, [params, data.exams, today]);
  const [blockSound, setBlockSound] = useState(() => !!data.settings.pomodoroAutoSound);

  // Universal entry modal (event / exam / todo / hw)
  const [entryModal, setEntryModal] = useState<{
    open: boolean;
    editingBlockId?: string;
    editingSeriesId?: string;
    editingExamId?: string;
    editingTodoId?: string;
    editingHwId?: string;
  }>({ open: false });
  const [entryKind, setEntryKind] = useState<EntryKind>('event');
  const [eTitle, setETitle] = useState('');
  const [eDate, setEDate] = useState(today);
  const [eAllDay, setEAllDay] = useState(false);
  const [eStart, setEStart] = useState('14:00');
  const [eEnd, setEEnd] = useState('14:45');
  const [eBlockKind, setEBlockKind] = useState<StudyBlockKind>('custom');
  const [eRepeat, setERepeat] = useState<StudyBlockRepeat>('none');
  const [eRepeatEvery, setERepeatEvery] = useState(2);
  const [eRepeatUnit, setERepeatUnit] = useState<StudyBlockRepeatUnit>('weeks');
  const [eRepeatEndMode, setERepeatEndMode] = useState<'count' | 'until'>('count');
  const [eRepeatCount, setERepeatCount] = useState(8);
  const [eRepeatUntil, setERepeatUntil] = useState('');
  const [eSeriesScope, setESeriesScope] = useState<'single' | 'series'>('single');
  const [eCourseId, setECourseId] = useState('');
  const [eDeckId, setEDeckId] = useState('');
  const [eSkillId, setESkillId] = useState('');
  const [eExamTime, setEExamTime] = useState('');
  const [eExamScope, setEExamScope] = useState<Scope>({ deckIds: [] });
  const [eExamSkillIds, setEExamSkillIds] = useState<string[]>([]);
  const [eMinutes, setEMinutes] = useState('25');
  const [eNote, setENote] = useState('');

  // .ics import preview modal & drag-and-drop state
  const icsInputRef = useRef<HTMLInputElement>(null);
  const [icsImport, setIcsImport] = useState<{
    fileName: string;
    items: (ImportedCalItem & { checked: boolean; kind: 'event' | 'exam' })[];
  } | null>(null);
  const [dropDay, setDropDay] = useState<string | null>(null);
  const [icsFileOver, setIcsFileOver] = useState(false);

  const [practice, setPractice] = useState<{ title: string; items: SessionItem[] } | null>(null);
  const [mockMenuExamId, setMockMenuExamId] = useState<string | null>(null);
  // Week auto-schedule preview modal state
  const [weekPlanOpen, setWeekPlanOpen] = useState(false);
  const [wpMaxPerDay, setWpMaxPerDay] = useState(2);
  const [wpBlockMin, setWpBlockMin] = useState(45);
  const [wpIncludeWeekend, setWpIncludeWeekend] = useState(true);
  const [wpExcluded, setWpExcluded] = useState<Set<string>>(new Set());

  const activeCourses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived), [data.decks]);
  const allSkills = useMemo(() => data.skills ?? [], [data.skills]);
  const activeSkills = useMemo(() => allSkills.filter((s) => s.status === 'active'), [allSkills]);
  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c])), [data.courses]);

  const upcoming = useMemo(() => upcomingExams(data), [data]);
  const past = useMemo(() => pastExams(data), [data]);
  const dueByDay = useMemo(() => dueCountsByDay(data.decks), [data.decks]);

  const examsByDay = useMemo(() => {
    const m = new Map<string, Exam[]>();
    for (const ex of data.exams) m.set(ex.date, [...(m.get(ex.date) ?? []), ex]);
    return m;
  }, [data.exams]);

  const blocksByDay = useMemo(() => {
    const m = new Map<string, StudyBlock[]>();
    for (const blk of data.studyBlocks ?? []) m.set(blk.date, [...(m.get(blk.date) ?? []), blk]);
    for (const list of m.values()) list.sort((a, b) => a.startMin - b.startMin);
    return m;
  }, [data.studyBlocks]);

  const todosByDay = useMemo(() => {
    const m = new Map<string, Todo[]>();
    for (const td of data.todos ?? []) {
      if (td.due) m.set(td.due, [...(m.get(td.due) ?? []), td]);
    }
    return m;
  }, [data.todos]);

  const hwByDay = useMemo(() => {
    const m = new Map<string, HomeworkDoc[]>();
    for (const hw of hwDocs) {
      if (hw.dueDate) m.set(hw.dueDate, [...(m.get(hw.dueDate) ?? []), hw]);
    }
    return m;
  }, [hwDocs]);

  // Month grid (Mon..Sun, full weeks including prev/next month fill days)
  const cells = useMemo(() => {
    const year = month.getFullYear();
    const mon = month.getMonth();
    const firstWeekday = (new Date(year, mon, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, mon + 1, 0).getDate();
    const total = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
    return Array.from({ length: total }, (_, idx) => {
      const dt = new Date(year, mon, 1 + idx - firstWeekday, 12, 0, 0, 0);
      return {
        date: dt,
        ymd: dayKey(dt.getTime()),
        inMonth: dt.getMonth() === mon,
      };
    });
  }, [month]);

  const nowDate = new Date();
  const isCurrentMonth = month.getFullYear() === nowDate.getFullYear() && month.getMonth() === nowDate.getMonth();

  const weekYmds = useMemo(() => weekDates(selectedDay), [selectedDay]);

  const jumpToday = () => {
    const d = new Date();
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelectedDay(today);
  };

  const stepCalendar = (dir: -1 | 1) => {
    if (calView === 'week') {
      const nextDay = shiftWeekYmd(selectedDay, dir);
      setSelectedDay(nextDay);
      const [y, m] = nextDay.split('-').map(Number);
      if (y && m) setMonth(new Date(y, m - 1, 1));
    } else {
      setMonth((m) => new Date(m.getFullYear(), m.getMonth() + dir, 1));
    }
  };

  const openNewEntry = (kind: EntryKind = 'event', dateYmd = selectedDay) => {
    setEntryKind(kind);
    setETitle('');
    setEDate(dateYmd);
    setEAllDay(false);
    setEStart('14:00');
    setEEnd('14:45');
    setEBlockKind('custom');
    setERepeat('none');
    setERepeatEvery(2);
    setERepeatUnit('weeks');
    setERepeatEndMode('count');
    setERepeatCount(8);
    setERepeatUntil(addDaysYmd(dateYmd, 56));
    setESeriesScope('single');
    setECourseId('');
    setEDeckId('');
    setESkillId('');
    setEExamTime('');
    setEExamScope({ deckIds: [] });
    setEExamSkillIds([]);
    setEMinutes('25');
    setENote('');
    setEntryModal({ open: true });
  };

  const openEditBlock = (b: StudyBlock) => {
    setEntryKind('event');
    setETitle(b.title);
    setEDate(b.date);
    const fullDay = b.startMin === 0 && b.endMin >= 23 * 60 + 50;
    setEAllDay(fullDay);
    setEStart(fullDay ? '09:00' : fmtMin(b.startMin));
    setEEnd(fullDay ? '10:00' : fmtMin(b.endMin));
    setEBlockKind(b.kind);
    setERepeat(b.repeat ?? 'none');
    setESeriesScope('single');
    setECourseId(b.courseId ?? '');
    setEDeckId(b.deckId ?? '');
    setESkillId(b.skillId ?? '');
    setEExamTime(fullDay ? '' : fmtMin(b.startMin));
    setEExamScope({
      deckIds: b.deckId ? [b.deckId] : [],
      ...(b.courseId ? { courseIds: [b.courseId] } : {}),
    });
    setEExamSkillIds(b.skillId ? [b.skillId] : []);
    setEMinutes(fullDay ? '25' : String(Math.max(15, Math.min(180, b.endMin - b.startMin))));
    setENote(b.note ?? '');
    setEntryModal({ open: true, editingBlockId: b.id, editingSeriesId: b.seriesId });
  };

  const openEditExam = (ex: Exam) => {
    setEntryKind('exam');
    setETitle(ex.title);
    setEDate(ex.date);
    setEAllDay(!ex.time);
    const exStart = ex.time || '09:00';
    setEStart(exStart);
    setEEnd(fmtMin(Math.min(23 * 60 + 55, parseHmToMin(exStart, 9 * 60) + 60)));
    setEBlockKind('custom');
    setERepeat('none');
    setESeriesScope('single');
    setECourseId(ex.courseIds?.[0] ?? '');
    setEDeckId(ex.deckIds?.[0] ?? '');
    setESkillId(ex.skillIds?.[0] ?? '');
    setEExamTime(ex.time ?? '');
    setEExamScope({ deckIds: ex.deckIds ?? [], courseIds: ex.courseIds, folderIds: ex.folderIds });
    setEExamSkillIds(ex.skillIds ?? []);
    setEMinutes('45');
    setENote(ex.note ?? '');
    setEntryModal({ open: true, editingExamId: ex.id });
  };

  const openEditTodo = (td: Todo) => {
    setEntryKind('todo');
    setETitle(td.text);
    setEDate(td.due ?? selectedDay);
    const dur = Math.max(15, Math.min(180, td.minutes ?? 30));
    setEAllDay(false);
    setEStart('14:00');
    setEEnd(fmtMin(Math.min(23 * 60 + 55, 14 * 60 + dur)));
    setEBlockKind('custom');
    setERepeat('none');
    setESeriesScope('single');
    setECourseId('');
    setEDeckId('');
    setESkillId('');
    setEExamTime('');
    setEExamScope({ deckIds: [] });
    setEExamSkillIds([]);
    setEMinutes(td.minutes ? String(td.minutes) : '25');
    setENote(td.note ?? '');
    setEntryModal({ open: true, editingTodoId: td.id });
  };

  const openEditHw = (hw: HomeworkDoc) => {
    setEntryKind('hw');
    setETitle(hw.title);
    setEDate(hw.dueDate ?? selectedDay);
    setEAllDay(false);
    setEStart('14:00');
    setEEnd('14:45');
    setEBlockKind('custom');
    setERepeat('none');
    setESeriesScope('single');
    setECourseId(hw.courseId ?? '');
    setEDeckId('');
    setESkillId('');
    setEExamTime('');
    setEExamScope({ deckIds: [], ...(hw.courseId ? { courseIds: [hw.courseId] } : {}) });
    setEExamSkillIds([]);
    setEMinutes('45');
    setENote(hw.notes ?? '');
    setEntryModal({ open: true, editingHwId: hw.id });
  };

  const switchEntryKind = (nextKind: EntryKind) => {
    if (nextKind === entryKind) return;
    if (entryKind === 'event' && nextKind === 'exam' && !eAllDay && eStart) {
      setEExamTime(eStart);
    } else if (entryKind === 'exam' && nextKind === 'event' && eExamTime) {
      setEAllDay(false);
      setEStart(eExamTime);
      setEEnd(fmtMin(Math.min(23 * 60 + 55, parseHmToMin(eExamTime, 9 * 60) + 60)));
    }
    setEntryKind(nextKind);
  };

  const deleteHw = (hw: HomeworkDoc) => {
    undoable(`Aufgabe „${hw.title}“ gelöscht`, () => deleteHomeworkDoc(hw.id));
  };

  const deleteCurrentEntry = () => {
    const name = eTitle.trim() || 'Eintrag';
    if (entryModal.editingBlockId) {
      const id = entryModal.editingBlockId;
      setEntryModal({ open: false });
      undoable(`Termin „${name}“ gelöscht`, () => deleteStudyBlock(id));
    } else if (entryModal.editingExamId) {
      const id = entryModal.editingExamId;
      setEntryModal({ open: false });
      undoable(`Prüfung „${name}“ gelöscht`, () => deleteExam(id));
    } else if (entryModal.editingTodoId) {
      const id = entryModal.editingTodoId;
      setEntryModal({ open: false });
      undoable(`To-do „${name}“ gelöscht`, () => deleteTodo(id));
    } else if (entryModal.editingHwId) {
      const id = entryModal.editingHwId;
      setEntryModal({ open: false });
      undoable(`Aufgabe „${name}“ gelöscht`, () => deleteHomeworkDoc(id));
    }
  };

  const saveEntry = () => {
    const title = eTitle.trim();
    if (!title || !eDate) return;

    const originalKind: EntryKind | null = entryModal.editingBlockId
      ? 'event'
      : entryModal.editingExamId
        ? 'exam'
        : entryModal.editingTodoId
          ? 'todo'
          : entryModal.editingHwId
            ? 'hw'
            : null;
    const isConverting = originalKind !== null && originalKind !== entryKind;
    const removeOriginal = () => {
      if (entryModal.editingBlockId) deleteStudyBlock(entryModal.editingBlockId);
      else if (entryModal.editingExamId) deleteExam(entryModal.editingExamId);
      else if (entryModal.editingTodoId) deleteTodo(entryModal.editingTodoId);
      else if (entryModal.editingHwId) deleteHomeworkDoc(entryModal.editingHwId);
    };

    if (entryKind === 'event') {
      const startMin = eAllDay ? 0 : parseHmToMin(eStart, 14 * 60);
      const rawEnd = eAllDay ? 23 * 60 + 59 : parseHmToMin(eEnd, startMin + 45);
      const endMin = Math.max(startMin + 15, rawEnd);
      const derivedKind: StudyBlockKind = eDeckId ? 'deck' : eSkillId ? 'skill' : eBlockKind;
      const payload: Omit<StudyBlock, 'id' | 'updatedAt'> = {
        title,
        date: eDate,
        startMin,
        endMin,
        kind: derivedKind,
        ...(eCourseId ? { courseId: eCourseId } : {}),
        ...(eDeckId ? { deckId: eDeckId } : {}),
        ...(eSkillId ? { skillId: eSkillId } : {}),
        ...(eNote.trim() ? { note: eNote.trim() } : {}),
      };
      if (!isConverting && entryModal.editingBlockId) {
        if (entryModal.editingSeriesId && eSeriesScope === 'series') {
          const { date: _ignoreDate, ...seriesPatch } = payload;
          updateStudyBlockSeries(entryModal.editingSeriesId, seriesPatch);
          notify(`Serie „${title}“ aktualisiert`);
        } else {
          updateStudyBlock(entryModal.editingBlockId, payload);
          notify(`Termin „${title}“ aktualisiert`);
        }
      } else if (!isConverting && eRepeat !== 'none') {
        const expanded = expandRecurringBlockPayloads(payload, eRepeat, eRepeatCount, undefined, {
          every: eRepeat === 'custom' ? eRepeatEvery : undefined,
          unit: eRepeat === 'custom' ? eRepeatUnit : undefined,
          untilDate: eRepeatEndMode === 'until' ? eRepeatUntil : undefined,
        });
        if (expanded.length > 1) {
          addStudyBlocks(expanded);
          notify(`${expanded.length} wiederkehrende Termine „${title}“ eingetragen`);
        } else {
          addStudyBlock(payload);
          notify(`Termin „${title}“ im Kalender eingetragen`);
        }
      } else {
        addStudyBlock(payload);
        if (isConverting) {
          removeOriginal();
          notify(`„${title}“ in Termin umgewandelt`);
        } else {
          notify(`Termin „${title}“ im Kalender eingetragen`);
        }
      }
      setSelectedDay(eDate);
      setEntryModal({ open: false });
      return;
    }

    if (entryKind === 'exam') {
      const patch = {
        title,
        date: eDate,
        time: eExamTime || undefined,
        note: eNote.trim() || undefined,
        deckIds: eExamScope.deckIds,
        courseIds: eExamScope.courseIds?.length ? eExamScope.courseIds : undefined,
        folderIds: eExamScope.folderIds?.length ? eExamScope.folderIds : undefined,
        skillIds: eExamSkillIds.length ? eExamSkillIds : undefined,
      };
      if (!isConverting && entryModal.editingExamId) {
        updateExam(entryModal.editingExamId, patch);
        notify(`Prüfung „${title}“ aktualisiert`);
      } else {
        addExam(patch);
        if (isConverting) {
          removeOriginal();
          notify(`„${title}“ in Prüfung umgewandelt`);
        } else {
          notify(`Prüfung „${title}“ im Kalender eingetragen`);
        }
      }
      setSelectedDay(eDate);
      setEntryModal({ open: false });
      return;
    }

    if (entryKind === 'todo') {
      const mins = Number(eMinutes);
      const patch = {
        text: title,
        due: eDate,
        minutes: Number.isFinite(mins) && mins > 0 ? Math.round(mins) : undefined,
        note: eNote.trim() || undefined,
      };
      if (!isConverting && entryModal.editingTodoId) {
        updateTodo(entryModal.editingTodoId, patch);
        notify(`To-do „${title}“ aktualisiert`);
      } else {
        addTodo(patch);
        if (isConverting) {
          removeOriginal();
          notify(`„${title}“ in To-do umgewandelt`);
        } else {
          notify(`To-do „${title}“ für ${eDate} gespeichert`);
        }
      }
      setSelectedDay(eDate);
      setEntryModal({ open: false });
      return;
    }

    if (entryKind === 'hw') {
      const now = Date.now();
      if (!isConverting && entryModal.editingHwId) {
        const id = entryModal.editingHwId;
        persistHw((prev) =>
          prev.map((h) =>
            h.id === id
              ? {
                  ...h,
                  title,
                  dueDate: eDate,
                  courseId: eCourseId || undefined,
                  notes: eNote.trim() || undefined,
                  updatedAt: now,
                }
              : h,
          ),
        );
        notify(`Aufgabe „${title}“ aktualisiert`);
        setSelectedDay(eDate);
        setEntryModal({ open: false });
        return;
      }
      const doc: HomeworkDoc = {
        id: uid(),
        title,
        fileName: `${title}.txt`,
        kind: 'task',
        status: 'open',
        dueDate: eDate,
        ...(eCourseId ? { courseId: eCourseId } : {}),
        ...(eNote.trim() ? { notes: eNote.trim() } : {}),
        pageCount: 0,
        pageTexts: {},
        annotations: {},
        chat: [],
        createdAt: now,
        updatedAt: now,
      };
      persistHw((prev) => [doc, ...prev]);
      if (isConverting) {
        removeOriginal();
        notify(`„${title}“ in Aufgabe umgewandelt`);
      } else {
        notify(`Hausaufgabe „${title}“ eingetragen`);
      }
      setSelectedDay(eDate);
      setEntryModal({ open: false });
    }
  };

  const openIcsFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseIcsText(text, 16);
      if (!parsed.length) {
        notify('Keine Termine in dieser .ics-Datei gefunden.');
        return;
      }
      setIcsImport({
        fileName: file.name,
        items: parsed.map((it) => ({ ...it, checked: true, kind: it.suggestedType })),
      });
    } catch {
      notify('Die .ics-Datei konnte nicht gelesen werden.');
    }
  };

  const commitIcsImport = () => {
    if (!icsImport) return;
    const chosen = icsImport.items.filter((x) => x.checked);
    if (!chosen.length) return;
    const blocks: Omit<StudyBlock, 'id' | 'updatedAt'>[] = [];
    let examCount = 0;
    for (const it of chosen) {
      const note = [it.location, it.description].filter(Boolean).join(' · ').slice(0, 260) || undefined;
      if (it.kind === 'exam') {
        addExam({
          title: it.title,
          date: it.date,
          time: it.allDay ? undefined : fmtMin(it.startMin),
          note,
          deckIds: [],
        });
        examCount += 1;
      } else {
        blocks.push({
          title: it.title,
          date: it.date,
          startMin: it.allDay ? 0 : it.startMin,
          endMin: it.allDay ? 23 * 60 + 59 : Math.max(it.startMin + 15, it.endMin),
          kind: 'custom',
          ...(it.seriesId ? { seriesId: it.seriesId, repeat: 'weekly' as const } : {}),
          ...(note ? { note } : {}),
        });
      }
    }
    if (blocks.length) addStudyBlocks(blocks);
    const firstDate = chosen[0]?.date;
    if (firstDate) {
      setSelectedDay(firstDate);
      const [y, m] = firstDate.split('-').map(Number);
      if (y && m) setMonth(new Date(y, m - 1, 1));
    }
    notify(
      `${blocks.length ? `${blocks.length} Termin${blocks.length === 1 ? '' : 'e'}` : ''}${blocks.length && examCount ? ' & ' : ''}${examCount ? `${examCount} Prüfung${examCount === 1 ? '' : 'en'}` : ''} importiert`,
    );
    setIcsImport(null);
  };

  const moveCalItemToDay = (payload: { kind: 'event' | 'exam' | 'todo' | 'hw'; id: string; fromDate: string; title: string }, targetYmd: string) => {
    if (!targetYmd || payload.fromDate === targetYmd) return;
    const niceTarget = new Date(`${targetYmd}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
    if (payload.kind === 'event') {
      undoable(`„${payload.title}“ auf ${niceTarget} verschoben`, () => updateStudyBlock(payload.id, { date: targetYmd }));
    } else if (payload.kind === 'exam') {
      undoable(`Prüfung „${payload.title}“ auf ${niceTarget} verschoben`, () => updateExam(payload.id, { date: targetYmd }));
    } else if (payload.kind === 'todo') {
      undoable(`To-do „${payload.title}“ auf ${niceTarget} verschoben`, () => updateTodo(payload.id, { due: targetYmd }));
    } else if (payload.kind === 'hw') {
      undoable(`Aufgabe „${payload.title}“ auf ${niceTarget} verschoben`, () =>
        persistHw((list) => list.map((h) => (h.id === payload.id ? { ...h, dueDate: targetYmd, updatedAt: Date.now() } : h))),
      );
    }
    setSelectedDay(targetYmd);
  };

  const startExamPractice = (e: Exam) => {
    const now = Date.now();
    const items = examDecks(data, e)
      .filter((d) => !d.archived)
      .flatMap((d) =>
        d.cards
          .filter((c) => !c.suspended)
          .map((c) => ({ deckId: d.id, cardId: c.id, due: c.srs.due, ease: c.srs.ease, learned: levelOf(c.srs) === 'mastered' })),
      );
    setPractice({
      title: `Üben für „${e.title}“`,
      items: weakestFirst(items, now).slice(0, Math.max(20, dailyPlan(data, e).left)),
    });
  };

  const startExamMockAll = (e: Exam) => {
    const now = Date.now();
    const items = examDecks(data, e)
      .filter((d) => !d.archived)
      .flatMap((d) =>
        d.cards
          .filter((c) => !c.suspended)
          .map((c) => ({ deckId: d.id, cardId: c.id, due: c.srs.due, ease: c.srs.ease, learned: levelOf(c.srs) === 'mastered' })),
      );
    if (!items.length) return;
    setPractice({
      title: `Probe-Durchlauf: „${e.title}“`,
      items: weakestFirst(items, now).slice(0, 40),
    });
  };

  useEffect(() => {
    const practiceExamId = params.get('practiceExam');
    if (!practiceExamId) return;
    const ex = data.exams.find((x) => x.id === practiceExamId);
    const next = new URLSearchParams(params);
    next.delete('practiceExam');
    setParams(next, { replace: true });
    if (ex) {
      const hasCards = examDecks(data, ex).some((d) => !d.archived && d.cards.some((c) => !c.suspended));
      if (hasCards) startExamPractice(ex);
      else {
        const sk = examSkills(data, ex)[0];
        if (sk) navigate(`/skills/${sk.id}`);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const startBlockTimer = (b: StudyBlock) => {
    const dur = Math.max(15, Math.min(180, b.endMin - b.startMin));
    pomodoro.setActiveTodo(b.todoId ?? null);
    pomodoro.startDuration(dur, b.title, blockSound);
    if (b.examId) {
      const ex = data.exams.find((x) => x.id === b.examId);
      if (ex) {
        const hasCards = examDecks(data, ex).some((d) => !d.archived && d.cards.some((c) => !c.suspended));
        if (hasCards) {
          startExamPractice(ex);
          return;
        }
        const exSkill = examSkills(data, ex)[0];
        if (exSkill) {
          navigate(`/skills/${exSkill.id}`);
          return;
        }
      }
    }
    if (b.deckId) {
      const dk = data.decks.find((x) => x.id === b.deckId);
      if (dk) {
        navigate(deckUrl(data, dk, 'learn'));
        return;
      }
    }
    if (b.skillId) {
      navigate(`/skills/${b.skillId}`);
      return;
    }
    if (b.homeworkId) {
      navigate(`/homework?doc=${encodeURIComponent(b.homeworkId)}`);
      return;
    }
    if (b.courseId) {
      const c = courseMap.get(b.courseId);
      const w = c && data.workspaces.find((ws) => ws.id === c.workspaceId);
      if (c && w) {
        navigate(`/library/${w.slug}/${c.slug}`);
        return;
      }
    }
    notify(`Timer gestartet (${dur} Min.): ${b.title}`);
  };

  const weekPlanAnchor = weekDates(selectedDay)[6] < today ? today : selectedDay;
  const weekPlanBlocks = useMemo(
    () =>
      weekPlanOpen
        ? autoScheduleWeek(data, hwDocs, weekPlanAnchor, {
            maxBlocksPerDay: wpMaxPerDay,
            blockMinutes: wpBlockMin,
            includeWeekend: wpIncludeWeekend,
          })
        : [],
    [weekPlanOpen, data, hwDocs, weekPlanAnchor, wpMaxPerDay, wpBlockMin, wpIncludeWeekend],
  );

  const commitWeekPlan = () => {
    const chosen = weekPlanBlocks.filter((b) => !wpExcluded.has(b.id));
    if (!chosen.length) return;
    addStudyBlocks(
      chosen.map(({ id: _id, updatedAt: _u, ...rest }) => {
        void _id;
        void _u;
        return rest;
      }),
    );
    notify(`${chosen.length} Lernblock${chosen.length === 1 ? '' : 's'} für die Woche in den Kalender übernommen`);
    setWeekPlanOpen(false);
  };

  if (practice) {
    return (
      <div className="page">
        <StudySession title={practice.title} items={practice.items} onExit={() => setPractice(null)} />
      </div>
    );
  }

  const showType = (k: Exclude<CalFilter, 'all'>) => filter === 'all' || filter === k;

  const selExams = showType('exam') ? examsByDay.get(selectedDay) ?? [] : [];
  const selBlocks = showType('event') ? blocksByDay.get(selectedDay) ?? [] : [];
  const selTodos = showType('todo') ? todosByDay.get(selectedDay) ?? [] : [];
  const selHws = showType('hw') ? hwByDay.get(selectedDay) ?? [] : [];
  const selDue = selectedDay >= today ? dueByDay.get(selectedDay) ?? 0 : 0;
  const selLabel = new Date(`${selectedDay}T12:00:00`).toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="pl-cal">
      <div className="pl-cal-toolbar">
        <div className="pl-cal-nav">
          <button
            type="button"
            className="icon-btn flip"
            aria-label={calView === 'week' ? 'Vorherige Woche' : 'Vorheriger Monat'}
            onClick={() => stepCalendar(-1)}
          >
            <IconChevron size={16} />
          </button>
          <b className="pl-cal-month-title">
            {calView === 'week'
              ? weekRangeLabel(weekYmds, locale)
              : month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
          </b>
          <button
            type="button"
            className="icon-btn"
            aria-label={calView === 'week' ? 'Nächste Woche' : 'Nächster Monat'}
            onClick={() => stepCalendar(1)}
          >
            <IconChevron size={16} />
          </button>
          <div className="seg compact" role="radiogroup" aria-label="Kalenderansicht">
            <button
              type="button"
              role="radio"
              aria-checked={calView === 'month'}
              className={calView === 'month' ? 'on' : ''}
              onClick={() => setCalView('month')}
            >
              Monat
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={calView === 'week'}
              className={calView === 'week' ? 'on' : ''}
              onClick={() => setCalView('week')}
            >
              Woche
            </button>
          </div>
          {(!isCurrentMonth || selectedDay !== today) && (
            <button type="button" className="btn ghost sm" onClick={jumpToday}>
              Heute
            </button>
          )}
        </div>

        <div className="pl-cal-filters" role="group" aria-label="Kalender-Einträge filtern">
          {(
            [
              ['all', 'Alle'],
              ['exam', 'Prüfungen'],
              ['event', 'Termine'],
              ['todo', 'To-dos'],
              ['hw', 'Hausaufgaben'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip sm${filter === id ? ' on' : ''}`}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="pl-cal-actions">
          <input
            ref={icsInputRef}
            type="file"
            accept=".ics,text/calendar"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void openIcsFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="btn outline sm"
            title="Freie Zeitfenster dieser Woche automatisch mit Lernblöcken füllen"
            onClick={() => {
              setWpExcluded(new Set());
              setWeekPlanOpen(true);
            }}
          >
            <IconCalendar size={14} /> Woche planen
          </button>
          <button
            type="button"
            className="btn outline sm"
            title="Aufgaben automatisch mit Pausen als Lernblöcke für den Tag planen"
            onClick={() => setAutoPlanOpen(true)}
          >
            <IconSparkle size={14} /> Tag automatisch planen
          </button>
          <button
            type="button"
            className="btn outline sm"
            title="Uni-Stundenplan, Moodle oder Kalender als .ics importieren"
            onClick={() => icsInputRef.current?.click()}
          >
            <IconUpload size={14} /> .ics Import
          </button>
          {data.exams.length > 0 && (
            <button
              type="button"
              className="btn outline sm"
              onClick={() => download('merkora-pruefungen.ics', toIcs(data.exams, data.decks), 'text/calendar')}
            >
              <IconDownload size={14} /> .ics Export
            </button>
          )}
          <button type="button" className="btn primary sm" onClick={() => openNewEntry('event', selectedDay)}>
            <IconPlus size={14} /> Neuer Eintrag
          </button>
        </div>
      </div>

      <div className="pl-cal-layout">
        <section
          className={`pl-cal-card${icsFileOver ? ' ics-drop' : ''}`}
          aria-label="Monatskalender"
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('Files')) {
              e.preventDefault();
              setIcsFileOver(true);
            }
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setIcsFileOver(false);
          }}
          onDrop={(e) => {
            setIcsFileOver(false);
            const file = Array.from(e.dataTransfer.files ?? []).find((f) => /\.ics$/i.test(f.name) || f.type === 'text/calendar');
            if (file) {
              e.preventDefault();
              void openIcsFile(file);
            }
          }}
        >
          {calView === 'week' ? (
            <div className="pl-cal-week-strip" role="listbox" aria-label="Wochenleiste">
              {weekYmds.map((ymd, idx) => {
                const dt = new Date(`${ymd}T12:00:00`);
                const exN = showType('exam') ? (examsByDay.get(ymd) ?? []).length : 0;
                const blkN = showType('event') ? (blocksByDay.get(ymd) ?? []).length : 0;
                const tdN = showType('todo') ? (todosByDay.get(ymd) ?? []).filter((t) => !t.doneAt).length : 0;
                const hwN = showType('hw') ? (hwByDay.get(ymd) ?? []).filter((h) => h.status !== 'done').length : 0;
                return (
                  <button
                    key={ymd}
                    type="button"
                    role="option"
                    aria-selected={selectedDay === ymd}
                    className={`pl-cal-wday${ymd === today ? ' today' : ''}${selectedDay === ymd ? ' selected' : ''}`}
                    onClick={() => {
                      if (selectedDay === ymd) openNewEntry('event', ymd);
                      else setSelectedDay(ymd);
                    }}
                  >
                    <small>{WEEKDAYS[idx]}</small>
                    <b>{dt.getDate()}</b>
                    <span className="pl-cal-wdots" aria-hidden="true">
                      {exN > 0 && <i className="ev-exam" />}
                      {blkN > 0 && <i className="ev-event" />}
                      {tdN > 0 && <i className="ev-todo" />}
                      {hwN > 0 && <i className="ev-hw" />}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="pl-cal-weekdays">
                {WEEKDAYS.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>
              <div className="pl-cal-grid">
            {cells.map((cell) => {
              const ymd = cell.ymd;
              const exs = showType('exam') ? examsByDay.get(ymd) ?? [] : [];
              const blks = showType('event') ? blocksByDay.get(ymd) ?? [] : [];
              const tds = showType('todo') ? (todosByDay.get(ymd) ?? []).filter((t) => !t.doneAt) : [];
              const hws = showType('hw') ? (hwByDay.get(ymd) ?? []).filter((h) => h.status !== 'done') : [];
              const dueN = ymd >= today ? dueByDay.get(ymd) ?? 0 : 0;

              type Chip = {
                key: string;
                cls: string;
                label: string;
                drag: { kind: 'event' | 'exam' | 'todo' | 'hw'; id: string; fromDate: string; title: string };
                onOpen: () => void;
              };
              const chips: Chip[] = [
                ...exs.map((e) => ({
                  key: 'e-' + e.id,
                  cls: 'ev-exam',
                  label: `${e.time ? `${e.time} ` : ''}${e.title}`,
                  drag: { kind: 'exam' as const, id: e.id, fromDate: ymd, title: e.title },
                  onOpen: () => openEditExam(e),
                })),
                ...blks.map((b) => ({
                  key: 'b-' + b.id,
                  cls: `ev-event${b.doneAt ? ' done' : ''}`,
                  label: `${b.startMin === 0 && b.endMin >= 1430 ? '' : `${fmtMin(b.startMin)} `}${b.title}`,
                  drag: { kind: 'event' as const, id: b.id, fromDate: ymd, title: b.title },
                  onOpen: () => openEditBlock(b),
                })),
                ...tds.map((t) => ({
                  key: 't-' + t.id,
                  cls: 'ev-todo',
                  label: t.text,
                  drag: { kind: 'todo' as const, id: t.id, fromDate: ymd, title: t.text },
                  onOpen: () => openEditTodo(t),
                })),
                ...hws.map((h) => ({
                  key: 'h-' + h.id,
                  cls: 'ev-hw',
                  label: h.title,
                  drag: { kind: 'hw' as const, id: h.id, fromDate: ymd, title: h.title },
                  onOpen: () => openEditHw(h),
                })),
              ];
              const maxShow = 3;
              const hasEntries = chips.length > 0;
              const handleDayActivate = () => {
                const alreadySelected = selectedDay === ymd;
                setSelectedDay(ymd);
                if (!cell.inMonth) setMonth(new Date(cell.date.getFullYear(), cell.date.getMonth(), 1));
                if (!hasEntries || alreadySelected) {
                  openNewEntry('event', ymd);
                }
              };

              return (
                <div
                  key={ymd}
                  role="button"
                  tabIndex={0}
                  aria-label={`Datum ${ymd}${chips.length ? `, ${chips.length} Einträge` : ', klicken zum Eintragen'}`}
                  className={`pl-cal-day${cell.inMonth ? '' : ' outside'}${ymd === today ? ' today' : ''}${selectedDay === ymd ? ' selected' : ''}${dropDay === ymd ? ' drop-over' : ''}`}
                  onClick={handleDayActivate}
                  onDoubleClick={() => openNewEntry('event', ymd)}
                  onDragOver={(e) => {
                    if (e.dataTransfer.types.includes('application/x-merkora-cal')) {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dropDay !== ymd) setDropDay(ymd);
                    }
                  }}
                  onDragLeave={() => {
                    if (dropDay === ymd) setDropDay(null);
                  }}
                  onDrop={(e) => {
                    const raw = e.dataTransfer.getData('application/x-merkora-cal');
                    setDropDay(null);
                    if (!raw) return;
                    e.preventDefault();
                    e.stopPropagation();
                    try {
                      moveCalItemToDay(JSON.parse(raw), ymd);
                    } catch {
                      /* ignore malformed drag */
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleDayActivate();
                    }
                  }}
                >
                  <div className="pl-cal-day-head">
                    <span className="pl-cal-day-num">{cell.date.getDate()}</span>
                    <div className="pl-cal-day-tools">
                      {dueN > 0 && (
                        <span className="pl-cal-due" title={`${dueN} fällige Karten`}>
                          {dueN}
                        </span>
                      )}
                      <button
                        type="button"
                        className="pl-cal-day-add"
                        title={`Termin oder Prüfung am ${ymd} eintragen`}
                        aria-label={`Eintrag am ${ymd} hinzufügen`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDay(ymd);
                          if (!cell.inMonth) setMonth(new Date(cell.date.getFullYear(), cell.date.getMonth(), 1));
                          openNewEntry('event', ymd);
                        }}
                      >
                        <IconPlus size={11} />
                      </button>
                    </div>
                  </div>
                  {chips.slice(0, maxShow).map((ch) => (
                    <span
                      key={ch.key}
                      draggable
                      title={`${ch.label} — klicken zum Bearbeiten/Löschen, ziehen zum Verschieben`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDay(ymd);
                        ch.onOpen();
                      }}
                      onDoubleClick={(e) => e.stopPropagation()}
                      onDragStart={(e) => {
                        e.stopPropagation();
                        e.dataTransfer.setData('application/x-merkora-cal', JSON.stringify(ch.drag));
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragEnd={() => setDropDay(null)}
                      className={`pl-cal-ev ${ch.cls}`}
                    >
                      {ch.label}
                    </span>
                  ))}
                  {chips.length > maxShow && <span className="pl-cal-more">+{chips.length - maxShow} weitere</span>}
                </div>
              );
            })}
              </div>
            </>
          )}
        </section>

        <aside className="pl-cal-panel" aria-label="Tagesübersicht">
          <div className="pl-cal-panel-head">
            <div>
              <small className="muted">Ausgewählter Tag</small>
              <h3 style={{ margin: '2px 0 0' }}>{selLabel}</h3>
              {selDue > 0 && (
                <small className="muted">{selDue} {selDue === 1 ? 'Karte' : 'Karten'} zur Wiederholung fällig</small>
              )}
            </div>
          </div>

          {!selExams.length && !selBlocks.length && !selTodos.length && !selHws.length ? (
            <p className="muted small" style={{ margin: '4px 0 0' }}>
              Noch keine Einträge an diesem Tag. Klicke im Kalender direkt auf ein Datumsfeld, um einen Termin, eine Prüfung oder eine Aufgabe anzulegen.
            </p>
          ) : (
            <div className="pl-cal-item-list">
              {selExams.map((e) => {
                const linked = examDecks(data, e).filter((d) => !d.archived);
                return (
                  <div key={e.id} className="pl-cal-item">
                    <span className="pl-cal-item-dot ev-exam" aria-hidden="true" />
                    <div className="min0 grow">
                      <b className="ellipsis-line">{e.title}</b>
                      <small className="muted">Prüfung{e.time ? ` · ${e.time} Uhr` : ''}</small>
                    </div>
                    <div className="pl-cal-item-acts">
                      {linked.length === 1 && (
                        <Link to={`${deckUrl(data, linked[0], 'exam')}&examId=${encodeURIComponent(e.id)}`} className="icon-btn sm" title="Probeprüfung">
                          <IconTarget size={13} />
                        </Link>
                      )}
                      {linked.length > 1 && (
                        <div className="add-wrap">
                          <button
                            type="button"
                            className="icon-btn sm"
                            title={`Probeprüfung (${linked.length} Decks)`}
                            aria-label={`Probeprüfung für ${e.title}`}
                            aria-expanded={mockMenuExamId === e.id}
                            aria-haspopup="menu"
                            onClick={() => setMockMenuExamId((cur) => (cur === e.id ? null : e.id))}
                          >
                            <IconTarget size={13} />
                          </button>
                          {mockMenuExamId === e.id && (
                            <PortalMenu className="cards-popover-menu exam-mock-menu" align="right" onClose={() => setMockMenuExamId(null)}>
                              <div className="exam-mock-menu-head">
                                <small className="muted">{linked.length} Prüfungs-Decks</small>
                              </div>
                              <button
                                type="button"
                                role="menuitem"
                                className="nav-c1"
                                onClick={() => {
                                  setMockMenuExamId(null);
                                  startExamMockAll(e);
                                }}
                              >
                                <IconPlay size={13} /> Kombi-Prüfung (alle {linked.length} Decks)
                              </button>
                              <div className="cards-menu-sep" />
                              {linked.map((d) => (
                                <button
                                  key={d.id}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setMockMenuExamId(null);
                                    navigate(`${deckUrl(data, d, 'exam')}&examId=${encodeURIComponent(e.id)}`);
                                  }}
                                >
                                  <IconTarget size={13} /> {d.name} ({d.cards.length})
                                </button>
                              ))}
                            </PortalMenu>
                          )}
                        </div>
                      )}
                      <button type="button" className="icon-btn sm" aria-label="Prüfung bearbeiten" onClick={() => openEditExam(e)}>
                        <IconEdit size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn sm"
                        aria-label="Prüfung löschen"
                        onClick={() => undoable(`Prüfung „${e.title}“ gelöscht`, () => deleteExam(e.id))}
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {selBlocks.map((b) => {
                const fullDay = b.startMin === 0 && b.endMin >= 1430;
                const dur = Math.max(15, b.endMin - b.startMin);
                return (
                  <div key={b.id} className={`pl-cal-item${b.doneAt ? ' done' : ''}`}>
                    <button
                      type="button"
                      className="todo-check"
                      aria-label={b.doneAt ? `${b.title} wieder öffnen` : `${b.title} abhaken`}
                      onClick={() => toggleStudyBlockDone(b.id)}
                    >
                      {b.doneAt ? <IconCheck size={11} /> : null}
                    </button>
                    <span className="pl-cal-item-dot ev-event" aria-hidden="true" />
                    <div className="min0 grow">
                      <b className="ellipsis-line">{b.title}</b>
                      <small className="muted">
                        {fullDay ? 'Ganztägig' : `${fmtMin(b.startMin)}–${fmtMin(b.endMin)}`} · {STUDY_BLOCK_KIND_LABEL[b.kind]}
                        {b.seriesId ? ' · Serie' : ''}
                      </small>
                    </div>
                    <div className="pl-cal-item-acts">
                      {!b.doneAt && (
                        <button
                          type="button"
                          className="icon-btn sm"
                          title={`Timer starten (${dur} Min.)`}
                          aria-label={`${b.title} starten`}
                          onClick={() => startBlockTimer(b)}
                        >
                          <IconPlay size={13} />
                        </button>
                      )}
                      <button type="button" className="icon-btn sm" aria-label="Termin bearbeiten" onClick={() => openEditBlock(b)}>
                        <IconEdit size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn sm"
                        aria-label="Termin löschen"
                        onClick={() => undoable(`Termin „${b.title}“ gelöscht`, () => deleteStudyBlock(b.id))}
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {selTodos.map((t) => (
                <div key={t.id} className={`pl-cal-item${t.doneAt ? ' done' : ''}`}>
                  <button
                    type="button"
                    className="todo-check"
                    aria-label={t.doneAt ? `${t.text} wieder öffnen` : `${t.text} abhaken`}
                    onClick={() => toggleTodo(t.id)}
                  >
                    {t.doneAt ? <IconCheck size={11} /> : null}
                  </button>
                  <span className="pl-cal-item-dot ev-todo" aria-hidden="true" />
                  <div className="min0 grow">
                    <b className="ellipsis-line">{t.text}</b>
                    <small className="muted">To-do{t.minutes ? ` · ${t.minutes} Min.` : ''}</small>
                  </div>
                  <div className="pl-cal-item-acts">
                    <button type="button" className="icon-btn sm" aria-label="To-do bearbeiten" onClick={() => openEditTodo(t)}>
                      <IconEdit size={13} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn sm"
                      aria-label="To-do löschen"
                      onClick={() => undoable(`To-do „${t.text}“ gelöscht`, () => deleteTodo(t.id))}
                    >
                      <IconTrash size={13} />
                    </button>
                  </div>
                </div>
              ))}

              {selHws.map((h) => {
                const cName = h.courseId ? courseMap.get(h.courseId)?.name : undefined;
                return (
                  <div key={h.id} className={`pl-cal-item${h.status === 'done' ? ' done' : ''}`}>
                    <button
                      type="button"
                      className="todo-check"
                      aria-label={`${h.title} abhaken`}
                      onClick={() =>
                        persistHw((list) =>
                          list.map((x) => (x.id === h.id ? { ...x, status: x.status === 'done' ? 'open' : 'done', updatedAt: Date.now() } : x)),
                        )
                      }
                    >
                      {h.status === 'done' ? <IconCheck size={11} /> : null}
                    </button>
                    <span className="pl-cal-item-dot ev-hw" aria-hidden="true" />
                    <div className="min0 grow">
                      <b className="ellipsis-line">{h.title}</b>
                      <small className="muted">Hausaufgabe{cName ? ` · ${cName}` : ''}</small>
                    </div>
                    <div className="pl-cal-item-acts">
                      <Link to={`/homework?doc=${encodeURIComponent(h.id)}`} className="btn ghost sm">
                        Öffnen
                      </Link>
                      <button type="button" className="icon-btn sm" aria-label="Aufgabe bearbeiten" onClick={() => openEditHw(h)}>
                        <IconEdit size={13} />
                      </button>
                      <button type="button" className="icon-btn sm" aria-label="Aufgabe löschen" onClick={() => deleteHw(h)}>
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {selBlocks.some((b) => !b.doneAt) && (
                <label className="check-row small" style={{ marginTop: 4 }}>
                  <input type="checkbox" checked={blockSound} onChange={(e) => setBlockSound(e.target.checked)} />
                  <span>Beim Starten Lernklänge aktivieren</span>
                </label>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Exams section directly integrated below the calendar */}
      <section className="panel exam-list">
        <div className="panel-head">
          <div>
            <h2>Anstehende Prüfungen</h2>
            <p className="muted small">Alle Klausuren im Blick – klicke im Kalender auf ein Datum, um neue Termine oder Prüfungen einzutragen.</p>
          </div>
        </div>

        {upcoming.length === 0 ? (
          <div className="empty">
            <Mascot mood="think" size={76} />
            <b>Keine Prüfungen eingetragen</b>
            <p className="muted">Trag deine Prüfungstermine ein und verknüpfe Kurse oder Decks.</p>
          </div>
        ) : (
          upcoming.map((e) => (
            <ExamCard
              key={e.id}
              exam={e}
              onEdit={() => openEditExam(e)}
              onDelete={() => undoable(`Prüfung „${e.title}“ gelöscht`, () => deleteExam(e.id))}
              onPractice={() => startExamPractice(e)}
              onMockAll={() => startExamMockAll(e)}
            />
          ))
        )}

        {past.length > 0 && (
          <>
            <button type="button" className="link-btn" onClick={() => setShowPast((v) => !v)}>
              {showPast ? 'Vergangene Prüfungen ausblenden' : `Vergangene Prüfungen anzeigen (${past.length})`}
            </button>
            {showPast &&
              past.map((e) => (
                <div key={e.id} className="exam-past">
                  <span>
                    {new Date(examAt(e)).toLocaleDateString(locale)} · <b>{e.title}</b> · {examCards(data, e).length} Karten
                  </span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Löschen"
                    onClick={() => undoable(`Prüfung „${e.title}“ gelöscht`, () => deleteExam(e.id))}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              ))}
          </>
        )}
      </section>

      {entryModal.open && (() => {
        const isEditing = Boolean(
          entryModal.editingBlockId || entryModal.editingExamId || entryModal.editingTodoId || entryModal.editingHwId,
        );
        const optionalCount =
          (eNote.trim() ? 1 : 0) +
          (entryKind === 'event' ? (eCourseId ? 1 : 0) + (eDeckId ? 1 : 0) + (eSkillId ? 1 : 0) : 0) +
          (entryKind === 'hw' ? (eCourseId ? 1 : 0) : 0) +
          (entryKind === 'exam'
            ? eExamScope.deckIds.length +
              (eExamScope.courseIds?.length ?? 0) +
              (eExamScope.folderIds?.length ?? 0) +
              eExamSkillIds.length
            : 0);
        const startMinVal = parseHmToMin(eStart, 14 * 60);
        const endMinVal = parseHmToMin(eEnd, startMinVal + 45);
        const activeDur = Math.max(0, endMinVal - startMinVal);
        const setDurationFromStart = (mins: number) => {
          const nextEnd = Math.min(23 * 60 + 55, startMinVal + mins);
          setEEnd(fmtMin(nextEnd));
        };
        const originalKind: EntryKind | null = entryModal.editingBlockId
          ? 'event'
          : entryModal.editingExamId
            ? 'exam'
            : entryModal.editingTodoId
              ? 'todo'
              : entryModal.editingHwId
                ? 'hw'
                : null;
        const isConverting = originalKind !== null && originalKind !== entryKind;
        const modalTitle = isConverting
          ? entryKind === 'exam'
            ? 'In Prüfung umwandeln'
            : entryKind === 'todo'
              ? 'In To-do umwandeln'
              : entryKind === 'hw'
                ? 'In Aufgabe umwandeln'
                : 'In Termin umwandeln'
          : entryModal.editingBlockId
            ? 'Termin bearbeiten'
            : entryModal.editingExamId
              ? 'Prüfung bearbeiten'
              : entryModal.editingTodoId
                ? 'To-do bearbeiten'
                : entryModal.editingHwId
                  ? 'Aufgabe bearbeiten'
                  : 'Neuer Kalendereintrag';

        return (
          <Modal
            className="pl-entry-modal"
            backdropClassName="pl-entry-backdrop"
            title={modalTitle}
            onClose={() => setEntryModal({ open: false })}
            footer={
              <>
                {isEditing && (
                  <div className="pl-entry-del-group">
                    <button type="button" className="btn ghost danger sm" onClick={deleteCurrentEntry}>
                      <IconTrash size={13} /> Löschen
                    </button>
                    {entryModal.editingSeriesId && (
                      <button
                        type="button"
                        className="btn ghost danger sm"
                        onClick={() => {
                          const sid = entryModal.editingSeriesId!;
                          const name = eTitle.trim() || 'Termin';
                          setEntryModal({ open: false });
                          undoable(`Termin-Serie „${name}“ gelöscht`, () => deleteStudyBlockSeries(sid));
                        }}
                      >
                        Ganze Serie
                      </button>
                    )}
                  </div>
                )}
                <button type="button" className="btn ghost" onClick={() => setEntryModal({ open: false })}>
                  Abbrechen
                </button>
                <button type="button" className="btn primary" disabled={!eTitle.trim()} onClick={saveEntry}>
                  <IconCheck size={14} /> Speichern
                </button>
              </>
            }
          >
            <div className="pl-entry-form">
              <div className="pl-entry-seg" role="tablist" aria-label="Eintragstyp wählen">
                {(
                  [
                    ['event', 'Termin', 'ev-event'],
                    ['exam', 'Prüfung', 'ev-exam'],
                    ['todo', 'To-do', 'ev-todo'],
                    ['hw', 'Aufgabe', 'ev-hw'],
                  ] as const
                ).map(([k, label, dotCls]) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={entryKind === k}
                    className={`pl-entry-seg-btn ${dotCls}${entryKind === k ? ' on' : ''}`}
                    onClick={() => switchEntryKind(k)}
                  >
                    <span className={`pl-cal-item-dot ${dotCls}`} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <label className="pl-entry-field">
                <span className="pl-entry-label">Titel</span>
                <input
                  className="input pl-entry-title-input"
                  autoFocus
                  placeholder={
                    entryKind === 'exam'
                      ? 'z. B. Klausur PR-Forschung'
                      : entryKind === 'todo'
                        ? 'z. B. Kapitel 4 wiederholen'
                        : entryKind === 'hw'
                          ? 'z. B. Übungsblatt 5 abgeben'
                          : 'z. B. Mathe-Lerngruppe, Vorlesung …'
                  }
                  value={eTitle}
                  onChange={(e) => setETitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && eTitle.trim()) {
                      e.preventDefault();
                      saveEntry();
                    }
                  }}
                />
              </label>

              <div className="pl-entry-dt-card">
                {entryKind === 'exam' ? (
                  <div className="pl-entry-grid-2">
                    <div className="pl-entry-field">
                      <span className="pl-entry-label">Datum</span>
                      <DatePicker value={eDate} onChange={setEDate} clearable={false} ariaLabel="Prüfungsdatum" className="pl-entry-picker" />
                    </div>
                    <div className="pl-entry-field">
                      <span className="pl-entry-label">Uhrzeit (optional)</span>
                      <TimePicker value={eExamTime} onChange={setEExamTime} placeholder="Optional" ariaLabel="Uhrzeit" className="pl-entry-picker" />
                    </div>
                  </div>
                ) : (
                  <div className={`pl-entry-dt-row${entryKind === 'event' ? ' with-toggle' : ''}`}>
                    <div className="pl-entry-field">
                      <span className="pl-entry-label">{entryKind === 'event' ? 'Datum' : 'Fällig am'}</span>
                      <DatePicker value={eDate} onChange={setEDate} clearable={false} className="pl-entry-picker" />
                    </div>
                    {entryKind === 'event' && (
                      <label className="pl-entry-allday">
                        <input type="checkbox" checked={eAllDay} onChange={(e) => setEAllDay(e.target.checked)} />
                        <span>Ganztägig</span>
                      </label>
                    )}
                  </div>
                )}

                {entryKind === 'event' && !eAllDay && (
                  <>
                    <div className="pl-entry-time-row">
                      <div className="pl-entry-field">
                        <span className="pl-entry-label">Von</span>
                        <TimePicker value={eStart} onChange={setEStart} clearable={false} className="pl-entry-picker" />
                      </div>
                      <span className="pl-entry-time-sep" aria-hidden="true">–</span>
                      <div className="pl-entry-field">
                        <span className="pl-entry-label">Bis</span>
                        <TimePicker value={eEnd} onChange={setEEnd} clearable={false} className="pl-entry-picker" />
                      </div>
                    </div>
                    <div className="pl-entry-dur-row" role="group" aria-label="Dauer schnell wählen">
                      {[30, 45, 60, 90].map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={`chip sm${activeDur === m ? ' on' : ''}`}
                          onClick={() => setDurationFromStart(m)}
                        >
                          {m} Min.
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {entryKind === 'event' && !isEditing && (() => {
                  const previewCount =
                    eRepeat === 'none'
                      ? 1
                      : expandRecurringBlockPayloads(
                          { title: 'x', date: eDate, startMin: 0, endMin: 60, kind: 'custom' },
                          eRepeat,
                          eRepeatCount,
                          'preview',
                          {
                            every: eRepeat === 'custom' ? eRepeatEvery : undefined,
                            unit: eRepeat === 'custom' ? eRepeatUnit : undefined,
                            untilDate: eRepeatEndMode === 'until' ? eRepeatUntil : undefined,
                          },
                        ).length;

                  return (
                    <div className="pl-entry-repeat-box">
                      <span className="pl-entry-label">Wiederholung</span>
                      <div className="pl-entry-dur-row" role="group" aria-label="Wiederholung">
                        {(
                          [
                            ['none', 'Einmalig'],
                            ['daily', 'Täglich'],
                            ['weekly', 'Wöchentlich'],
                            ['monthly', 'Monatlich'],
                            ['custom', 'Eigene'],
                          ] as const
                        ).map(([val, label]) => (
                          <button
                            key={val}
                            type="button"
                            className={`chip sm${eRepeat === val ? ' on' : ''}`}
                            onClick={() => setERepeat(val)}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      {eRepeat === 'custom' && (
                        <div className="pl-entry-repeat-custom">
                          <span className="pl-entry-label">Alle</span>
                          <input
                            type="number"
                            className="input pl-entry-num"
                            min={1}
                            max={30}
                            aria-label="Wiederholungsintervall"
                            value={eRepeatEvery}
                            onChange={(e) => setERepeatEvery(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                          />
                          <SelectMenu
                            compact
                            ariaLabel="Einheit"
                            value={eRepeatUnit}
                            onChange={(v) => setERepeatUnit(v as StudyBlockRepeatUnit)}
                            options={[
                              { value: 'days', label: eRepeatEvery === 1 ? 'Tag' : 'Tage' },
                              { value: 'weeks', label: eRepeatEvery === 1 ? 'Woche' : 'Wochen' },
                              { value: 'months', label: eRepeatEvery === 1 ? 'Monat' : 'Monate' },
                            ]}
                          />
                        </div>
                      )}

                      {eRepeat !== 'none' && (
                        <div className="pl-entry-repeat-end">
                          <div className="pl-entry-dur-row" role="group" aria-label="Ende der Wiederholung">
                            <button
                              type="button"
                              className={`chip sm${eRepeatEndMode === 'count' ? ' on' : ''}`}
                              onClick={() => setERepeatEndMode('count')}
                            >
                              Anzahl festlegen
                            </button>
                            <button
                              type="button"
                              className={`chip sm${eRepeatEndMode === 'until' ? ' on' : ''}`}
                              onClick={() => setERepeatEndMode('until')}
                            >
                              Bis Datum
                            </button>
                            <span className="pl-entry-repeat-badge">→ {previewCount} Termine</span>
                          </div>

                          {eRepeatEndMode === 'count' ? (
                            <div className="pl-entry-repeat-count-row">
                              <input
                                type="number"
                                className="input pl-entry-num"
                                min={2}
                                max={60}
                                aria-label="Anzahl Wiederholungen"
                                value={eRepeatCount}
                                onChange={(e) => setERepeatCount(Math.min(60, Math.max(2, Number(e.target.value) || 2)))}
                              />
                              <span className="pl-entry-label">Mal</span>
                              {[4, 8, 12, 16].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  className={`chip sm${eRepeatCount === n ? ' on' : ''}`}
                                  onClick={() => setERepeatCount(n)}
                                >
                                  {n}×
                                </button>
                              ))}
                            </div>
                          ) : (
                            <DatePicker
                              value={eRepeatUntil || addDaysYmd(eDate, 56)}
                              onChange={setERepeatUntil}
                              clearable={false}
                              ariaLabel="Wiederholen bis Datum"
                              className="pl-entry-picker"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {entryKind === 'event' && entryModal.editingSeriesId && (
                  <div className="pl-entry-dur-row" role="group" aria-label="Änderung anwenden auf">
                    <button
                      type="button"
                      className={`chip sm${eSeriesScope === 'single' ? ' on' : ''}`}
                      onClick={() => setESeriesScope('single')}
                    >
                      Nur diesen Termin
                    </button>
                    <button
                      type="button"
                      className={`chip sm${eSeriesScope === 'series' ? ' on' : ''}`}
                      onClick={() => setESeriesScope('series')}
                    >
                      Alle Termine der Serie
                    </button>
                  </div>
                )}

                {entryKind === 'todo' && (
                  <div className="pl-entry-field">
                    <span className="pl-entry-label">Geschätzte Dauer</span>
                    <div className="pl-entry-dur-row">
                      {[15, 25, 45, 60].map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={`chip sm${Number(eMinutes) === m ? ' on' : ''}`}
                          onClick={() => setEMinutes(String(m))}
                        >
                          {m} Min.
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <details
                key={`${entryModal.editingBlockId ?? entryModal.editingExamId ?? entryModal.editingTodoId ?? entryModal.editingHwId ?? 'new'}-${entryKind}`}
                className="pl-entry-more"
                open={optionalCount > 0}
              >
                <summary>
                  <span>{entryKind === 'exam' ? 'Stoff, Skills & Notiz' : 'Notiz & Verknüpfungen'}</span>
                  <small className="muted">{optionalCount > 0 ? `${optionalCount} gesetzt` : 'optional'}</small>
                </summary>
                <div className="pl-entry-more-body">
                  <label className="pl-entry-field">
                    <span className="pl-entry-label">Notiz</span>
                    <input
                      className="input"
                      placeholder={entryKind === 'exam' ? 'Raum, Hilfsmittel …' : 'Raum, Thema, Link oder Hinweis …'}
                      value={eNote}
                      onChange={(e) => setENote(e.target.value)}
                    />
                  </label>

                  {entryKind === 'exam' && (
                    <>
                      <div className="pl-entry-field">
                        <span className="pl-entry-label">Was kommt dran?</span>
                        <ScopePicker value={eExamScope} onChange={setEExamScope} whole />
                      </div>
                      {allSkills.length > 0 && (
                        <div className="pl-entry-field">
                          <span className="pl-entry-label">Verknüpfte Skills</span>
                          <div className="exam-skill-picker">
                            {allSkills.map((sk) => {
                              const active = eExamSkillIds.includes(sk.id);
                              return (
                                <button
                                  key={sk.id}
                                  type="button"
                                  role="checkbox"
                                  aria-checked={active}
                                  className={`chip sm${active ? ' on' : ''}`}
                                  onClick={() =>
                                    setEExamSkillIds((prev) => (prev.includes(sk.id) ? prev.filter((x) => x !== sk.id) : [...prev, sk.id]))
                                  }
                                >
                                  {active ? '✓ ' : '+ '}
                                  {sk.title}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      <p className="muted small" style={{ margin: 0 }}>
                        Karten verknüpfter Decks werden automatisch vor der Prüfung eingeplant.
                      </p>
                    </>
                  )}

                  {(entryKind === 'event' || entryKind === 'hw') && (
                    <div className="pl-entry-grid-2">
                      <div className="pl-entry-field">
                        <span className="pl-entry-label">Kurs</span>
                        <SelectMenu
                          ariaLabel="Kurs"
                          value={eCourseId}
                          onChange={setECourseId}
                          options={[{ value: '', label: 'Keiner' }, ...activeCourses.map((c) => ({ value: c.id, label: c.name }))]}
                        />
                      </div>
                      {entryKind === 'event' && (
                        <>
                          <div className="pl-entry-field">
                            <span className="pl-entry-label">Deck</span>
                            <SelectMenu
                              ariaLabel="Deck"
                              value={eDeckId}
                              onChange={setEDeckId}
                              options={[{ value: '', label: 'Keines' }, ...activeDecks.map((d) => ({ value: d.id, label: d.name }))]}
                            />
                          </div>
                          <div className="pl-entry-field">
                            <span className="pl-entry-label">Skill</span>
                            <SelectMenu
                              ariaLabel="Skill"
                              value={eSkillId}
                              onChange={setESkillId}
                              options={[{ value: '', label: 'Keiner' }, ...activeSkills.map((s) => ({ value: s.id, label: s.title }))]}
                            />
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </details>
            </div>
          </Modal>
        );
      })()}

      {weekPlanOpen && (() => {
        const chosenCount = weekPlanBlocks.filter((b) => !wpExcluded.has(b.id)).length;
        const allChecked = weekPlanBlocks.length > 0 && chosenCount === weekPlanBlocks.length;
        return (
          <Modal
            className="pl-entry-modal"
            backdropClassName="pl-entry-backdrop"
            title="Woche automatisch planen"
            onClose={() => setWeekPlanOpen(false)}
            footer={
              <>
                <button type="button" className="btn ghost" onClick={() => setWeekPlanOpen(false)}>
                  Abbrechen
                </button>
                <button type="button" className="btn primary" disabled={chosenCount === 0} onClick={commitWeekPlan}>
                  <IconCheck size={14} /> {chosenCount} {chosenCount === 1 ? 'Lernblock' : 'Lernblöcke'} übernehmen
                </button>
              </>
            }
          >
            <div className="pl-weekplan-modal">
              <p className="muted small" style={{ margin: 0 }}>
                Freie Lücken für <b>{weekRangeLabel(weekDates(weekPlanAnchor), locale)}</b> (ohne Konflikte mit Stundenplan &amp; bestehenden Terminen).
              </p>
              <div className="pl-weekplan-opts">
                <div className="pl-entry-field">
                  <span className="pl-entry-label">Max. Blöcke / Tag</span>
                  <div className="pl-entry-dur-row">
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`chip sm${wpMaxPerDay === n ? ' on' : ''}`}
                        onClick={() => {
                          setWpMaxPerDay(n);
                          setWpExcluded(new Set());
                        }}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pl-entry-field">
                  <span className="pl-entry-label">Blocklänge</span>
                  <div className="pl-entry-dur-row">
                    {[30, 45, 60].map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`chip sm${wpBlockMin === m ? ' on' : ''}`}
                        onClick={() => {
                          setWpBlockMin(m);
                          setWpExcluded(new Set());
                        }}
                      >
                        {m} Min.
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <label className="check-row small">
                <input
                  type="checkbox"
                  checked={wpIncludeWeekend}
                  onChange={(e) => {
                    setWpIncludeWeekend(e.target.checked);
                    setWpExcluded(new Set());
                  }}
                />
                <span>Wochenende (Sa/So) einbeziehen</span>
              </label>

              {weekPlanBlocks.length === 0 ? (
                <div className="pl-weekplan-empty">
                  <p className="muted small" style={{ margin: 0 }}>
                    Keine neuen Lernblöcke vorgeschlagen – entweder sind alle Tage dieser Woche schon ausgeplant oder es stehen gerade keine offenen Prüfungen, fälligen Decks, Skills, Hausaufgaben oder To-dos an.
                  </p>
                </div>
              ) : (
                <>
                  <div className="pl-ics-head">
                    <small className="muted">
                      {chosenCount} von {weekPlanBlocks.length} Vorschlägen ausgewählt
                    </small>
                    <button
                      type="button"
                      className="link-btn small"
                      onClick={() =>
                        setWpExcluded(allChecked ? new Set(weekPlanBlocks.map((b) => b.id)) : new Set())
                      }
                    >
                      {allChecked ? 'Alle abwählen' : 'Alle wählen'}
                    </button>
                  </div>
                  <div className="pl-ics-list pl-weekplan-list">
                    {weekPlanBlocks.map((b) => {
                      const checked = !wpExcluded.has(b.id);
                      const dt = new Date(`${b.date}T12:00:00`).toLocaleDateString(locale, {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                      });
                      return (
                        <label key={b.id} className={`pl-ics-row${checked ? '' : ' off'}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            aria-label={`${b.title} übernehmen`}
                            onChange={() =>
                              setWpExcluded((prev) => {
                                const next = new Set(prev);
                                if (next.has(b.id)) next.delete(b.id);
                                else next.add(b.id);
                                return next;
                              })
                            }
                          />
                          <div className="min0 grow">
                            <b className="ellipsis-line">{b.title}</b>
                            <small className="muted">
                              {dt} · {fmtMin(b.startMin)}–{fmtMin(b.endMin)}
                              {b.note ? ` · ${b.note}` : ''}
                            </small>
                          </div>
                          <span className="badge soft">{STUDY_BLOCK_KIND_LABEL[b.kind]}</span>
                        </label>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </Modal>
        );
      })()}

      {autoPlanOpen && (
        <Modal
          wide
          title="Tag automatisch planen"
          onClose={() => setAutoPlanOpen(false)}
        >
          <WorkPlanner
            defaultDate={selectedDay}
            onApplied={(date) => {
              setSelectedDay(date);
              const [y, m] = date.split('-').map(Number);
              if (y && m) setMonth(new Date(y, m - 1, 1));
              setAutoPlanOpen(false);
            }}
          />
        </Modal>
      )}

      {icsImport && (() => {
        const selectedCount = icsImport.items.filter((x) => x.checked).length;
        const allChecked = selectedCount === icsImport.items.length;
        return (
          <Modal
            className="pl-entry-modal"
            backdropClassName="pl-entry-backdrop"
            title={`.ics Import · ${icsImport.fileName}`}
            onClose={() => setIcsImport(null)}
            footer={
              <>
                <button type="button" className="btn ghost" onClick={() => setIcsImport(null)}>
                  Abbrechen
                </button>
                <button type="button" className="btn primary" disabled={selectedCount === 0} onClick={commitIcsImport}>
                  <IconCheck size={14} /> {selectedCount} {selectedCount === 1 ? 'Eintrag' : 'Einträge'} importieren
                </button>
              </>
            }
          >
            <div className="pl-ics-modal">
              <div className="pl-ics-head">
                <small className="muted">
                  {icsImport.items.length} Einträge erkannt – wähle aus, was als Termin oder Prüfung übernommen wird.
                </small>
                <button
                  type="button"
                  className="link-btn small"
                  onClick={() =>
                    setIcsImport((prev) =>
                      prev ? { ...prev, items: prev.items.map((x) => ({ ...x, checked: !allChecked })) } : prev,
                    )
                  }
                >
                  {allChecked ? 'Alle abwählen' : 'Alle wählen'}
                </button>
              </div>
              <div className="pl-ics-list">
                {icsImport.items.map((it, idx) => (
                  <div key={`${it.uid}-${idx}`} className={`pl-ics-row${it.checked ? '' : ' off'}`}>
                    <input
                      type="checkbox"
                      checked={it.checked}
                      aria-label={`${it.title} importieren`}
                      onChange={() =>
                        setIcsImport((prev) =>
                          prev
                            ? {
                                ...prev,
                                items: prev.items.map((x, i) => (i === idx ? { ...x, checked: !x.checked } : x)),
                              }
                            : prev,
                        )
                      }
                    />
                    <div className="min0 grow">
                      <b className="ellipsis-line">{it.title}</b>
                      <small className="muted">
                        {it.date} · {it.allDay ? 'Ganztägig' : `${fmtMin(it.startMin)}–${fmtMin(it.endMin)}`}
                        {it.location ? ` · ${it.location}` : ''}
                      </small>
                    </div>
                    <button
                      type="button"
                      className={`chip sm${it.kind === 'exam' ? ' on' : ''}`}
                      onClick={() =>
                        setIcsImport((prev) =>
                          prev
                            ? {
                                ...prev,
                                items: prev.items.map((x, i) =>
                                  i === idx ? { ...x, kind: x.kind === 'exam' ? 'event' : 'exam' } : x,
                                ),
                              }
                            : prev,
                        )
                      }
                    >
                      {it.kind === 'exam' ? 'Prüfung' : 'Termin'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}
