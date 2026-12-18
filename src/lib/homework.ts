/**
 * Merkora Hausaufgaben data model, local persistence (IndexedDB / localStorage),
 * due-date sorting/bucketing helpers, reactive event bus, and AI Homework Tutor prompt builders.
 * Pure helpers are tested in scripts/test-srs.mts.
 */
import { kvGet, kvSet } from './db';
import type { ExportAnnotation } from './pdfExport';
import { setHomeworkDocs, type ChatMsg } from './store';

export type HomeworkKind = 'task' | 'pdf' | 'image' | 'docx' | 'text';
export type HomeworkStatus = 'open' | 'progress' | 'done';
export type HomeworkRepeat = 'none' | 'weekly' | 'biweekly';
export type HomeworkDueBucket = 'overdue' | 'today' | 'week' | 'later' | 'nodate' | 'done';
export type SheetAnnotation = ExportAnnotation;

export type HomeworkChatMsg = {
  role: 'user' | 'assistant';
  text: string;
  at: number;
};

export type HomeworkSubtask = {
  id: string;
  text: string;
  done: boolean;
};

export type HomeworkDoc = {
  id: string;
  title: string;
  fileName: string;
  kind: HomeworkKind;
  /** Media storage ID in `db.ts` (`mediaPutMany` / `mediaGet`) for PDF or Image binary. */
  mediaId?: string;
  status: HomeworkStatus;
  /** Linked course / subject ID from the Library. */
  courseId?: string;
  /** Optional due date in `YYYY-MM-DD` format. */
  dueDate?: string;
  /** Optional recurrence schedule for weekly / biweekly exercise sheets. */
  repeat?: HomeworkRepeat;
  seriesId?: string;
  seriesNumber?: number;
  /** Short task description / notes (e.g. "S. 42 Nr. 1–4"). */
  notes?: string;
  /** Optional checklist subtasks for multi-step homework assignments. */
  checklist?: HomeworkSubtask[];
  pageCount: number;
  /** Extracted plain text per 1-based page (for PDF/OCR/text AI context). */
  pageTexts: Record<number, string>;
  /** Normalized 0..1 visual annotations per 1-based page (for PDF & Image sheets). */
  annotations: Record<number, SheetAnnotation[]>;
  /** Editable HTML content (for Word `.docx`, `.txt`, `.md`, or blank worksheets). */
  docHtml?: string;
  chat: HomeworkChatMsg[];
  createdAt: number;
  updatedAt: number;
};

const KV_KEY = 'merkora.homework.docs.v1';

type HomeworkListener = (docs: HomeworkDoc[]) => void;
const listeners = new Set<HomeworkListener>();
let cache: HomeworkDoc[] | null = null;

export function subscribeHomework(fn: HomeworkListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function emitHomework(docs: HomeworkDoc[]) {
  cache = docs;
  for (const fn of listeners) {
    try {
      fn(docs);
    } catch {
      /* ignore subscriber errors */
    }
  }
}

export function getCachedHomeworkDocs(): HomeworkDoc[] | null {
  return cache;
}

export async function loadHomeworkDocs(): Promise<HomeworkDoc[]> {
  if (cache) return cache;
  try {
    const docs = await kvGet<HomeworkDoc[]>(KV_KEY);
    if (Array.isArray(docs)) {
      cache = docs;
      return docs;
    }
  } catch {
    /* fallback to localStorage */
  }
  try {
    const raw = JSON.parse(localStorage.getItem(KV_KEY) ?? '[]');
    const list = Array.isArray(raw) ? (raw as HomeworkDoc[]) : [];
    cache = list;
    return list;
  } catch {
    cache = [];
    return [];
  }
}

export async function saveHomeworkDocs(docs: HomeworkDoc[]): Promise<void> {
  emitHomework(docs);
  try {
    await kvSet(KV_KEY, docs);
  } catch {
    try {
      localStorage.setItem(KV_KEY, JSON.stringify(docs));
    } catch {
      /* ignore quota */
    }
  }
}

export async function updateHomeworkDocs(updater: (prev: HomeworkDoc[]) => HomeworkDoc[]): Promise<HomeworkDoc[]> {
  let next: HomeworkDoc[] = [];
  setHomeworkDocs((prev) => {
    next = updater(prev);
    return next;
  });
  emitHomework(next);
  return next;
}

export function uidHomework(): string {
  return `hw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Returns done/total subtask counts for a homework doc's optional checklist. Pure – tested. */
export function homeworkChecklistProgress(doc: Pick<HomeworkDoc, 'checklist'>): { done: number; total: number } {
  const list = doc.checklist ?? [];
  return { done: list.filter((s) => s.done).length, total: list.length };
}

export function createTaskHomework(input: {
  title: string;
  courseId?: string;
  dueDate?: string;
  notes?: string;
  repeat?: HomeworkRepeat;
}): HomeworkDoc {
  const now = Date.now();
  const rep = input.repeat && input.repeat !== 'none' ? input.repeat : undefined;
  return {
    id: uidHomework(),
    title: input.title.trim() || 'Neue Hausaufgabe',
    fileName: '',
    kind: 'task',
    status: 'open',
    ...(input.courseId ? { courseId: input.courseId } : {}),
    ...(input.dueDate ? { dueDate: input.dueDate } : {}),
    ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
    ...(rep ? { repeat: rep, seriesId: `series_${now.toString(36)}`, seriesNumber: 1 } : {}),
    pageCount: 1,
    pageTexts: {},
    annotations: {},
    chat: [],
    createdAt: now,
    updatedAt: now,
  };
}

function addDaysYmd(ymd: string, days: number): string {
  const dt = new Date(`${ymd}T12:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

/**
 * Generates the follow-up exercise sheet when a recurring homework item is completed.
 * Increments `#N` (or `N`) in the title and advances `dueDate` by 7 or 14 days.
 */
export function nextRecurringHomework(doc: HomeworkDoc, now = Date.now()): HomeworkDoc | null {
  if (!doc.repeat || doc.repeat === 'none') return null;
  const days = doc.repeat === 'biweekly' ? 14 : 7;
  const curNum = doc.seriesNumber ?? (/(\d+)\s*$/.exec(doc.title)?.[1] ? Number(/(\d+)\s*$/.exec(doc.title)![1]) : 1);
  const nextNum = curNum + 1;
  const nextTitle = /(?:^|\s)#?\d+\s*$/.test(doc.title)
    ? doc.title.replace(/(#?)(\d+)(\s*)$/, (_m, hash: string, _d: string, sp: string) => `${hash || ''}${nextNum}${sp}`)
    : `${doc.title.trim()} #${nextNum}`;
  const baseDate = doc.dueDate || new Date(now).toISOString().slice(0, 10);
  const seriesId = doc.seriesId || `series_${doc.id}`;
  return {
    id: uidHomework(),
    title: nextTitle,
    fileName: '',
    kind: doc.kind === 'docx' ? 'docx' : 'task',
    status: 'open',
    ...(doc.courseId ? { courseId: doc.courseId } : {}),
    dueDate: addDaysYmd(baseDate, days),
    repeat: doc.repeat,
    seriesId,
    seriesNumber: nextNum,
    ...(doc.notes ? { notes: doc.notes } : {}),
    pageCount: 1,
    pageTexts: {},
    annotations: {},
    ...(doc.kind === 'docx' ? { docHtml: `<h2>${nextTitle}</h2><p><span class="hw-ans">Antwort: </span></p>` } : {}),
    chat: [],
    createdAt: now,
    updatedAt: now,
  };
}

/** Difference in calendar days (`a - b`) for `YYYY-MM-DD` strings. */
export function dayDiff(dateA: string, dateB: string): number {
  const a = new Date(`${dateA}T12:00:00`).getTime();
  const b = new Date(`${dateB}T12:00:00`).getTime();
  return Math.round((a - b) / 86_400_000);
}

/** Classifies a homework item into a due-date urgency bucket. */
export function dueBucket(doc: Pick<HomeworkDoc, 'status' | 'dueDate'>, todayKey: string): HomeworkDueBucket {
  if (doc.status === 'done') return 'done';
  if (!doc.dueDate) return 'nodate';
  const diff = dayDiff(doc.dueDate, todayKey);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'today';
  if (diff <= 7) return 'week';
  return 'later';
}

/** Human-friendly German due-date badge label. */
export function formatDueLabel(dueDate: string | undefined, todayKey: string): { text: string; tone: 'bad' | 'warn' | 'ok' | 'muted' } | null {
  if (!dueDate) return null;
  const diff = dayDiff(dueDate, todayKey);
  if (diff < -1) return { text: `Überfällig (${Math.abs(diff)} T.)`, tone: 'bad' };
  if (diff === -1) return { text: 'Gestern fällig', tone: 'bad' };
  if (diff === 0) return { text: 'Heute fällig', tone: 'warn' };
  if (diff === 1) return { text: 'Morgen', tone: 'warn' };
  if (diff <= 6) {
    const wd = new Date(`${dueDate}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
    return { text: `${wd} (${diff} T.)`, tone: 'ok' };
  }
  const fmt = new Date(`${dueDate}T12:00:00`).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
  return { text: fmt, tone: 'muted' };
}

/** Sorts homework: open/progress first (by dueDate ascending, undated next), done last (most recent first). */
export function sortHomeworkDocs(docs: HomeworkDoc[], todayKey: string): HomeworkDoc[] {
  const bucketRank: Record<HomeworkDueBucket, number> = {
    overdue: 0,
    today: 1,
    week: 2,
    later: 3,
    nodate: 4,
    done: 5,
  };
  return [...docs].sort((a, b) => {
    const ra = bucketRank[dueBucket(a, todayKey)];
    const rb = bucketRank[dueBucket(b, todayKey)];
    if (ra !== rb) return ra - rb;
    if (a.status !== 'done' && b.status !== 'done' && a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
      return a.dueDate.localeCompare(b.dueDate);
    }
    return b.updatedAt - a.updatedAt;
  });
}

export function cycleHomeworkStatus(status: HomeworkStatus): HomeworkStatus {
  if (status === 'open') return 'progress';
  if (status === 'progress') return 'done';
  return 'open';
}

export function stripHtmlToPlain(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|h[1-6]|li|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Collects all text answers the student has written on `pageNo` (or in the document editor). */
export function collectPageAnswers(doc: HomeworkDoc, pageNo: number): string {
  if (doc.kind === 'task') {
    return (doc.notes ?? '').trim().slice(0, 5000);
  }
  if (doc.kind === 'docx' || doc.kind === 'text') {
    return stripHtmlToPlain(doc.docHtml ?? '').slice(0, 5000);
  }
  const anns = doc.annotations[pageNo] ?? [];
  const texts = anns
    .filter((a): a is Extract<SheetAnnotation, { kind: 'text' }> => a.kind === 'text' && Boolean(a.text.trim()))
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((a, idx) => `${idx + 1}. ${a.text.trim()}`);
  return texts.join('\n');
}

export type TutorAction = 'explain' | 'hint' | 'check' | 'solution' | 'chat';

/** Builds focused, helpful German tutor prompt ({ system, messages }) for the active homework page / document. */
export function homeworkTutorMessages(
  doc: HomeworkDoc,
  pageNo: number,
  action: TutorAction,
  userQuestion = '',
  pageImageUrl?: string,
): { system: string; messages: ChatMsg[] } {
  const pageText =
    doc.kind === 'task'
      ? (doc.notes ?? '').slice(0, 6000)
      : doc.kind === 'docx' || doc.kind === 'text'
        ? stripHtmlToPlain(doc.docHtml ?? '').slice(0, 6000)
        : (doc.pageTexts[pageNo] ?? '').slice(0, 5000);
  const myAnswers = doc.kind === 'pdf' || doc.kind === 'image' ? collectPageAnswers(doc, pageNo) : '';

  const system =
    'Du bist ein geduldiger, klar strukturierter Hausaufgaben-Tutor in Merkora. ' +
    'Antworte auf Deutsch, klar, freundlich und prägnant (Markdown, Mathe-Formeln in $…$ bzw. $$…$$). ' +
    'Bei „Erklären“ und „Tipp“ hilfst du beim Verstehen statt einfach alles fertig vorzugeben; ' +
    'bei „Prüfen“ gibst du konkretes Feedback zu den eingetragenen Antworten (was richtig ist und wo noch ein Denkfehler steckt); ' +
    'bei „Musterlösung“ zeigst du einen sauberen, nachvollziehbaren Schritt-für-Schritt-Lösungsweg.';

  const kindLabel = doc.kind === 'task' ? 'Aufgabe' : doc.kind.toUpperCase();
  const contextParts = [
    `Hausaufgabe: „${doc.title}“ (${kindLabel}${doc.pageCount > 1 ? `, Seite ${pageNo} von ${doc.pageCount}` : ''}${doc.dueDate ? `, fällig am ${doc.dueDate}` : ''})`,
  ];
  if (doc.notes && doc.kind !== 'task') contextParts.push(`Aufgabenbeschreibung:\n${doc.notes}`);
  if (pageText) contextParts.push(`Inhalt / Aufgabenstellung:\n${pageText}`);
  if (myAnswers) contextParts.push(`Bisher eingetragene Antworten auf dieser Seite:\n${myAnswers}`);

  const actionPrompt: Record<TutorAction, string> = {
    explain: 'Erkläre mir bitte verständlich, worum es bei den Aufgaben auf dieser Seite geht und welche Konzepte/Formeln ich dafür brauche (noch ohne die fertige Lösung vorwegzunehmen).',
    hint: 'Gib mir bitte einen hilfreichen nächsten Tipp bzw. Denkanstoß, damit ich die Aufgabe selbstständig lösen kann.',
    check: 'Bitte prüfe meine bisherigen Antworten/Notizen auf dieser Seite: Was stimmt schon, was fehlt noch und wo ist eventuell ein Fehler?',
    solution: 'Zeige mir bitte einen klaren, nachvollziehbaren Schritt-für-Schritt-Lösungsweg zum Vergleichen.',
    chat: userQuestion.trim() || 'Hilf mir bitte bei dieser Aufgabe.',
  };

  const recentHistory: ChatMsg[] = doc.chat.slice(-6).map((m) => ({
    role: m.role,
    content: m.text,
  }));

  const userBody = `${contextParts.join('\n\n')}\n\nWunsch: ${actionPrompt[action]}`;
  const lastMsg: ChatMsg = pageImageUrl
    ? { role: 'user', content: userBody, images: [pageImageUrl] }
    : { role: 'user', content: userBody };

  return { system, messages: [...recentHistory, lastMsg] };
}
