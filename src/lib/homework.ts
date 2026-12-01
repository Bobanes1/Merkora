/**
 * Merkora Hausaufgaben-Studio data model, local persistence (IndexedDB / localStorage)
 * and AI Homework Tutor prompt builders.
 * Pure helpers (`collectPageAnswers`, `homeworkTutorMessages`) are tested in scripts/test-srs.mts.
 */
import { kvGet, kvSet } from './db';
import type { ExportAnnotation } from './pdfExport';
import type { ChatMsg } from './store';

export type HomeworkKind = 'pdf' | 'image' | 'docx' | 'text';
export type HomeworkStatus = 'open' | 'progress' | 'done';
export type SheetAnnotation = ExportAnnotation;

export type HomeworkChatMsg = {
  role: 'user' | 'assistant';
  text: string;
  at: number;
};

export type HomeworkDoc = {
  id: string;
  title: string;
  fileName: string;
  kind: HomeworkKind;
  /** Media storage ID in `db.ts` (`mediaPutMany` / `mediaGet`) for PDF or Image binary. */
  mediaId?: string;
  status: HomeworkStatus;
  courseId?: string;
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

export async function loadHomeworkDocs(): Promise<HomeworkDoc[]> {
  try {
    const docs = await kvGet<HomeworkDoc[]>(KV_KEY);
    if (Array.isArray(docs)) return docs;
  } catch {
    /* fallback to localStorage */
  }
  try {
    const raw = JSON.parse(localStorage.getItem(KV_KEY) ?? '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export async function saveHomeworkDocs(docs: HomeworkDoc[]): Promise<void> {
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
    doc.kind === 'docx' || doc.kind === 'text'
      ? stripHtmlToPlain(doc.docHtml ?? '').slice(0, 6000)
      : (doc.pageTexts[pageNo] ?? '').slice(0, 5000);
  const myAnswers = doc.kind === 'pdf' || doc.kind === 'image' ? collectPageAnswers(doc, pageNo) : '';

  const system =
    'Du bist ein geduldiger, klar strukturierter Hausaufgaben-Tutor in Merkora. ' +
    'Antworte auf Deutsch, klar, freundlich und prägnant (Markdown, Mathe-Formeln in $…$ bzw. $$…$$). ' +
    'Bei „Erklären“ und „Tipp“ hilfst du beim Verstehen statt einfach alles fertig vorzugeben; ' +
    'bei „Prüfen“ gibst du konkretes Feedback zu den eingetragenen Antworten (was richtig ist und wo noch ein Denkfehler steckt); ' +
    'bei „Musterlösung“ zeigst du einen sauberen, nachvollziehbaren Schritt-für-Schritt-Lösungsweg.';

  const contextParts = [
    `Dokument: „${doc.title}“ (${doc.kind.toUpperCase()}${doc.pageCount > 1 ? `, Seite ${pageNo} von ${doc.pageCount}` : ''})`,
  ];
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
