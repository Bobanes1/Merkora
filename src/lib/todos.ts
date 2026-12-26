/**
 * To-dos on the start page: grouping, sorting and merging copies from two devices.
 * Pure – tested in scripts/test-srs.mts.
 */
import { DAY, dayKey, startOfDay } from './util';

export type TodoPhase = 'start' | 'main' | 'end';

export type Todo = {
  id: string;
  text: string;
  /** YYYY-MM-DD (optional) */
  due?: string;
  /** YYYY-MM-DD when pinned to „Heute“ ("My Day"), independent of future due dates. */
  myDay?: string;
  deckId?: string;
  skillId?: string;
  examId?: string;
  /** Planned duration in minutes (e.g. from Arbeitsplanung). */
  minutes?: number;
  /** Role in a planned work session (Einstieg, Hauptteil, Abschluss). */
  phase?: TodoPhase;
  /** Short planning hint / reason. */
  note?: string;
  /** Explicit order within a day's plan. */
  order?: number;
  /** Checked off at (ms). */
  doneAt?: number;
  priority?: TodoPriority;
  /** Time of day HH:MM (with a due date). */
  time?: string;
  subtasks?: Subtask[];
  /** Checking it off makes the next one. */
  repeat?: TodoRepeat;
  createdAt: number;
  updatedAt?: number;
};

/** Total planned minutes across a list of open todos. */
export const groupMinutes = (items: Todo[]) => items.reduce((sum, t) => sum + (t.doneAt ? 0 : t.minutes ?? 0), 0);

export type TodoGroupId = 'overdue' | 'today' | 'soon' | 'nodate' | 'done';
export type TodoGroup = { id: TodoGroupId; label: string; items: Todo[] };

const LABELS: Record<TodoGroupId, string> = {
  overdue: 'Überfällig',
  today: 'Heute',
  soon: 'Demnächst',
  nodate: 'Ohne Datum',
  done: 'Erledigt',
};

/** True when the open to-do belongs to „Heute“ (either explicitly pinned via `myDay` or due today/overdue). */
export function isInToday(t: Todo, today = dayKey(Date.now())): boolean {
  if (t.doneAt) return false;
  return t.myDay === today || Boolean(t.due && t.due <= today);
}

export function todoGroup(t: Todo, now = Date.now()): TodoGroupId {
  if (t.doneAt) return 'done';
  const today = dayKey(now);
  if (t.due && t.due < today) return 'overdue';
  if (t.myDay === today || t.due === today) return 'today';
  if (t.due) return 'soon';
  return 'nodate';
}

/** Open to-dos by urgency (overdue, today, soon by date, without date), checked-off ones last – only non-empty groups. */
export function todoGroups(todos: Todo[], now = Date.now()): TodoGroup[] {
  const order: TodoGroupId[] = ['overdue', 'today', 'soon', 'nodate', 'done'];
  const by = new Map<TodoGroupId, Todo[]>(order.map((id) => [id, []]));
  for (const t of todos) by.get(todoGroup(t, now))!.push(t);
  const byOrder = (a: Todo, b: Todo) => (a.order ?? 1e9) - (b.order ?? 1e9);
  const byDate = (a: Todo, b: Todo) => (a.due ?? '').localeCompare(b.due ?? '') || byOrder(a, b) || a.createdAt - b.createdAt;
  by.get('overdue')!.sort(byDate);
  by.get('today')!.sort(byDate);
  by.get('soon')!.sort(byDate);
  by.get('nodate')!.sort((a, b) => byOrder(a, b) || a.createdAt - b.createdAt);
  by.get('done')!.sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0));
  return order.filter((id) => by.get(id)!.length).map((id) => ({ id, label: LABELS[id], items: by.get(id)! }));
}

/** Short date text: „heute“, „morgen“, „gestern“ or „Mo, 3. Mär“. */
export function dueText(due: string, now = Date.now()): string {
  const today = dayKey(now);
  if (due === today) return 'heute';
  if (due === dayKey(now + DAY)) return 'morgen';
  if (due === dayKey(now - DAY)) return 'gestern';
  const [y, m, d] = due.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Two copies (devices): deleted ones stay deleted, otherwise the later change wins. */
export function mergeTodos(a: Todo[], b: Todo[], isDel: (id: string) => boolean): Todo[] {
  const time = (t: Todo) => t.updatedAt ?? t.createdAt;
  const map = new Map<string, Todo>();
  for (const t of [...a, ...b]) {
    if (isDel(t.id)) continue;
    const x = map.get(t.id);
    if (!x || time(t) > time(x)) map.set(t.id, t);
  }
  return [...map.values()];
}

export type TodoIdea = { text: string; deckId?: string; examId?: string; due?: string };

/**
 * Gentle suggestions without AI: a mock exam when an exam is near (≤ 10 days),
 * improving problem cards when a deck has some. Ideas already on the list are left out; at most `max`.
 */
export function todoSuggestions(
  o: { exams: { id: string; title: string; date: string }[]; decks: { id: string; name: string; leeches: number }[]; todos: Todo[] },
  now = Date.now(),
  max = 2,
): TodoIdea[] {
  const have = new Set(o.todos.map((t) => t.text.trim().toLowerCase()));
  const today = dayKey(now);
  const out: TodoIdea[] = [];
  for (const e of [...o.exams].sort((a, b) => a.date.localeCompare(b.date))) {
    if (e.date < today) continue;
    const [y, m, d] = e.date.split('-').map(Number);
    const days = Math.round((new Date(y, m - 1, d).getTime() - startOfDay(now)) / DAY);
    if (days > 10) break;
    out.push({ text: `Probeprüfung für ${e.title} machen`, examId: e.id, due: dayKey(now + DAY) });
  }
  for (const d of [...o.decks].filter((x) => x.leeches > 0).sort((a, b) => b.leeches - a.leeches))
    out.push({ text: `Problemkarten in ${d.name} verbessern`, deckId: d.id });
  return out.filter((x) => !have.has(x.text.toLowerCase())).slice(0, max);
}

// ---------- the to-do page: quick entry, priority, repeating, sub-tasks ----------
export type TodoPriority = 'high' | 'mid' | 'low';
export type TodoRepeat = 'daily' | 'weekdays' | 'weekly' | 'monthly';
export type Subtask = { id: string; text: string; done?: boolean };
export const PRIORITY_LABEL: Record<TodoPriority, string> = { high: 'Hoch', mid: 'Mittel', low: 'Niedrig' };
export const REPEAT_LABEL: Record<TodoRepeat, string> = { daily: 'Täglich', weekdays: 'Werktags', weekly: 'Wöchentlich', monthly: 'Monatlich' };
const PRIO_RANK: Record<TodoPriority, number> = { high: 0, mid: 1, low: 2 };
export const prioRank = (t: { priority?: TodoPriority }) => (t.priority ? PRIO_RANK[t.priority] : 1.5);

const WEEKDAYS: Record<string, number> = { so: 0, sonntag: 0, mo: 1, montag: 1, di: 2, dienstag: 2, mi: 3, mittwoch: 3, do: 4, donnerstag: 4, fr: 5, freitag: 5, sa: 6, samstag: 6 };

/** YYYY-MM-DD of a local date. */
const keyOf = (d: Date) => dayKey(d.getTime());
const parseKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export type QuickTodo = { text: string; due?: string; time?: string; priority?: TodoPriority; deckId?: string; minutes?: number; repeat?: TodoRepeat };

/**
 * Quick entry: "Zusammenfassung schreiben morgen 14:00 !hoch #Biologie 30min jede Woche" →
 * text plus recognized date, time, priority, deck, duration and repeat. Unrecognized words stay in the text.
 * Pure – tested in scripts/test-srs.mts.
 */
export function parseQuickTodo(input: string, decks: { id: string; name: string }[] = [], now = Date.now()): QuickTodo {
  const out: QuickTodo = { text: '' };
  let t = ` ${input.trim()} `;
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => boolean | void) => {
    const m = t.match(re);
    if (m && fn(m) !== false) t = t.replace(m[0], ' ');
  };
  const base = new Date(now);
  base.setHours(0, 0, 0, 0);
  const plus = (days: number) => keyOf(new Date(base.getFullYear(), base.getMonth(), base.getDate() + days));
  // repeat (before weekdays: "jeden Montag" is weekly)
  take(/\s(jeden tag|täglich|taeglich)\s/i, () => void (out.repeat = 'daily'));
  take(/\s(werktags|jeden werktag)\s/i, () => void (out.repeat = 'weekdays'));
  take(/\s(jede woche|wöchentlich|woechentlich)\s/i, () => void (out.repeat = 'weekly'));
  take(/\s(jeden monat|monatlich)\s/i, () => void (out.repeat = 'monthly'));
  take(/\sjeden (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\s/i, (m) => {
    out.repeat = 'weekly';
    const wd = WEEKDAYS[m[1].toLowerCase()];
    out.due = plus(((wd - base.getDay() + 7) % 7) || 7);
  });
  // priority: !hoch, !!, !niedrig …
  take(/\s(!!!?|!hoch|!wichtig|!high)\s/i, () => void (out.priority = 'high'));
  take(/\s(!mittel|!normal)\s/i, () => void (out.priority = 'mid'));
  take(/\s(!niedrig|!low|!später)\s/i, () => void (out.priority = 'low'));
  // duration: 30min, 1h, 1,5 h, 90 Min.
  take(/\s(\d+(?:[.,]\d+)?)\s?(min\.?|minuten|h|std\.?|stunden?)(?=\s)/i, (m) => {
    const v = Number(m[1].replace(',', '.'));
    const mins = /^(h|std|stunde)/i.test(m[2]) ? v * 60 : v;
    if (!(mins >= 1 && mins <= 600)) return false;
    out.minutes = Math.round(mins);
  });
  // time: 14:00, 9 uhr, 14.30 uhr
  take(/\s(?:um\s)?(\d{1,2})(?:[:.](\d{2}))?\s?uhr\s|\s(\d{1,2}):(\d{2})\s/i, (m) => {
    const h = Number(m[1] ?? m[3]), mi = Number(m[2] ?? m[4] ?? 0);
    if (h > 23 || mi > 59) return false;
    out.time = `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
  });
  // date: heute, morgen, übermorgen, Wochentag, 24.12. / 24.12.2026, in 3 tagen, nächste woche
  if (!out.due) {
    take(/\s(heute)\s/i, () => void (out.due = plus(0)));
    take(/\s(übermorgen|uebermorgen)\s/i, () => void (out.due = plus(2)));
    take(/\s(morgen)\s/i, () => void (out.due = plus(1)));
    take(/\sin (\d{1,3}) tagen?\s/i, (m) => void (out.due = plus(Number(m[1]))));
    take(/\s(nächste|naechste) woche\s/i, () => void (out.due = plus(((8 - base.getDay()) % 7) || 7)));
    take(/\s(?:am\s)?(\d{1,2})\.(\d{1,2})\.(\d{2,4})?(?=\s)/, (m) => {
      const d = Number(m[1]), mo = Number(m[2]);
      if (d < 1 || d > 31 || mo < 1 || mo > 12) return false;
      let y = m[3] ? Number(m[3].length === 2 ? '20' + m[3] : m[3]) : base.getFullYear();
      let date = new Date(y, mo - 1, d);
      if (!m[3] && date < base) date = new Date(++y, mo - 1, d);
      out.due = keyOf(date);
    });
    take(/\s(?:am\s)?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|mo|di|mi|do|fr|sa|so)\.?(?=\s)/i, (m) => {
      const wd = WEEKDAYS[m[1].toLowerCase()];
      out.due = plus(((wd - base.getDay() + 7) % 7) || 7);
    });
  }
  // deck: #Name (also several words when a deck has that name)
  take(/\s#([^\s#!]+(?:\s[^\s#!]+){0,4})/, (m) => {
    const words = m[1].split(/\s+/);
    for (let n = words.length; n >= 1; n--) {
      const name = words.slice(0, n).join(' ').toLowerCase();
      const deck = decks.find((d) => d.name.toLowerCase() === name) ?? (n === 1 ? decks.find((d) => d.name.toLowerCase().startsWith(name)) : undefined);
      if (deck) {
        out.deckId = deck.id;
        t = t.replace('#' + words.slice(0, n).join(' '), ' ');
        return false;
      }
    }
    return false;
  });
  out.text = t.replace(/\s+/g, ' ').trim();
  return out;
}

/** The next date of a repeating to-do (from its due date, or from today). */
export function nextDue(due: string | undefined, repeat: TodoRepeat, now = Date.now()): string {
  const d = due ? parseKey(due) : new Date(new Date(now).setHours(0, 0, 0, 0));
  if (repeat === 'daily') d.setDate(d.getDate() + 1);
  else if (repeat === 'weekly') d.setDate(d.getDate() + 7);
  else if (repeat === 'weekdays') {
    do d.setDate(d.getDate() + 1);
    while (d.getDay() === 0 || d.getDay() === 6);
  } else {
    // monthly: the same day next month, or its last day (31.1. → 28./29.2.)
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + 1);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  }
  return keyOf(d);
}

/** Builds the fresh next instance when checking off a repeating to-do (omitting done state, order, and `myDay`). */
export function nextRecurringTodo(t: Todo, now = Date.now()): Omit<Todo, 'id' | 'createdAt'> {
  if (!t.repeat) throw new Error('Todo is not repeating');
  const { id: _id, createdAt: _c, doneAt: _d, updatedAt: _u, order: _o, myDay: _m, ...rest } = t;
  void _id, _c, _d, _u, _o, _m;
  return {
    ...rest,
    due: nextDue(t.due, t.repeat, now),
    subtasks: t.subtasks?.map((s) => ({ ...s, done: false })),
  };
}

/** "2/5" of the sub-tasks (null without sub-tasks). */
export function subtaskProgress(t: { subtasks?: Subtask[] }): { done: number; total: number } | null {
  const s = t.subtasks ?? [];
  return s.length ? { done: s.filter((x) => x.done).length, total: s.length } : null;
}

/** Sorting within a group: own order, then priority, then time of day, then creation. */
export function sortTodos<T extends { order?: number; priority?: TodoPriority; time?: string; createdAt: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || prioRank(a) - prioRank(b) || (a.time ?? '99').localeCompare(b.time ?? '99') || a.createdAt - b.createdAt);
}

/** The days of the next `days` days with their to-dos (for „Geplant“). */
export function plannedDays<T extends { due?: string; doneAt?: number }>(todos: T[], now = Date.now(), days = 14): { key: string; items: T[] }[] {
  const out: { key: string; items: T[] }[] = [];
  for (let i = 0; i < days; i++) {
    const key = dayKey(now + i * DAY);
    out.push({ key, items: todos.filter((t) => !t.doneAt && t.due === key) });
  }
  return out;
}

/**
 * The to-dos the Arbeitsplanung offers as a checklist: first today's and overdue ones, then the ones without
 * a date or for later. Done ones are left out. Pure – tested.
 */
export function planCandidates<T extends Pick<Todo, 'due' | 'myDay' | 'doneAt' | 'order' | 'priority' | 'createdAt'>>(todos: T[], now = Date.now()): { today: T[]; later: T[] } {
  const today = dayKey(now);
  const open = todos.filter((t) => !t.doneAt);
  const isToday = (t: T) => t.myDay === today || (!!t.due && t.due <= today);
  return {
    today: sortTodos(open.filter(isToday)),
    later: sortTodos(open.filter((t) => !isToday(t))),
  };
}

/**
 * Today's plan from the Arbeitsplanung (to-dos for today with a phase): how many are done and until when it runs.
 * Null when nothing is planned for today. Pure – tested.
 */
export function todayPlan<T extends Pick<Todo, 'due' | 'doneAt' | 'phase' | 'time' | 'minutes' | 'order' | 'priority' | 'createdAt'>>(
  todos: T[],
  now = Date.now(),
): { steps: T[]; done: number; total: number; endsAt?: string } | null {
  const today = dayKey(now);
  const dayStart = startOfDay(now);
  const steps = sortTodos(todos.filter((t) => t.phase && t.due === today && (!t.doneAt || t.doneAt >= dayStart)));
  if (!steps.length) return null;
  const done = steps.filter((t) => t.doneAt).length;
  // the end: the latest planned start plus its minutes
  let end = -1;
  for (const t of steps) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(t.time ?? '');
    if (m) end = Math.max(end, +m[1] * 60 + +m[2] + (t.minutes ?? 0));
  }
  const endsAt = end >= 0 ? `${String(Math.floor(Math.min(end, 1439) / 60)).padStart(2, '0')}:${String(Math.min(end, 1439) % 60).padStart(2, '0')}` : undefined;
  return { steps, done, total: steps.length, endsAt };
}

export type ParsedQuickEvent = {
  title: string;
  date: string;
  startMin: number;
  endMin: number;
  allDay: boolean;
  deckId?: string;
  isExamHint: boolean;
};

/** Parses natural-language quick event input like "Lerngruppe morgen 14:00-15:30" or "Statistik Fr 10:00 90min". */
export function parseQuickEvent(
  raw: string,
  decks: { id: string; name: string }[] = [],
  now = Date.now(),
): ParsedQuickEvent {
  let working = raw;
  let rangeStart: number | undefined;
  let rangeEnd: number | undefined;
  const rangeMatch = /\b(\d{1,2})(?::(\d{2}))?\s*[-–]\s*(\d{1,2})(?::(\d{2}))?\b/.exec(working);
  if (rangeMatch) {
    const sh = Math.min(23, Number(rangeMatch[1]));
    const sm = Math.min(59, Number(rangeMatch[2] ?? 0));
    const eh = Math.min(23, Number(rangeMatch[3]));
    const em = Math.min(59, Number(rangeMatch[4] ?? 0));
    if (eh * 60 + em > sh * 60 + sm) {
      rangeStart = sh * 60 + sm;
      rangeEnd = eh * 60 + em;
      working = working.replace(rangeMatch[0], ' ');
    }
  }
  const base = parseQuickTodo(working, decks, now);
  const date = base.due ?? dayKey(now);
  let startMin = 0;
  let endMin = 23 * 60 + 59;
  let allDay = true;

  if (rangeStart !== undefined && rangeEnd !== undefined) {
    startMin = rangeStart;
    endMin = rangeEnd;
    allDay = false;
  } else if (base.time) {
    const [hh, mm] = base.time.split(':').map(Number);
    startMin = Math.min(23 * 60 + 40, Math.max(0, hh * 60 + mm));
    endMin = Math.min(23 * 60 + 59, startMin + (base.minutes ?? 45));
    allDay = false;
  }

  const title = base.text || raw.trim();
  const isExamHint = /\b(klausur|pr[üu]fung|exam|testat|kolloquium)\b/i.test(title);
  return { title, date, startMin, endMin, allDay, deckId: base.deckId, isExamHint };
}

export type ClipboardSuggestion =
  | { kind: 'link'; url: string; title: string }
  | { kind: 'card'; front: string; back: string }
  | { kind: 'text'; text: string };

/** Inspects clipboard text and suggests a Quicklink, a Flashcard front/back split, or plain text. */
export function detectClipboardSuggestion(raw: string): ClipboardSuggestion {
  const clean = raw.trim();
  if (!clean) return { kind: 'text', text: '' };
  if (/^https?:\/\/\S+$/i.test(clean)) {
    try {
      const u = new URL(clean);
      const host = u.hostname.replace(/^www\./i, '');
      const label = host.split('.')[0];
      const title = label ? label[0].toUpperCase() + label.slice(1) : host;
      return { kind: 'link', url: u.href, title };
    } catch {
      /* fall through */
    }
  }
  const qaMatch = /^(?:frage|question|q)\s*:\s*([^\n]+)\n+(?:antwort|answer|a)\s*:\s*([\s\S]+)$/i.exec(clean);
  if (qaMatch) {
    return { kind: 'card', front: qaMatch[1].trim(), back: qaMatch[2].trim() };
  }
  const sepMatch = /^([^\n]{2,110}?)\s*(?:::|—|–|->|=>)\s*([\s\S]{3,})$/.exec(clean);
  if (sepMatch) {
    return { kind: 'card', front: sepMatch[1].trim(), back: sepMatch[2].trim() };
  }
  const lines = clean.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (lines.length >= 2 && lines.length <= 5 && lines[0].length <= 120) {
    return { kind: 'card', front: lines[0], back: lines.slice(1).join('\n') };
  }
  return { kind: 'text', text: clean };
}
