import DOMPurify from 'dompurify';
import { unzipSync } from 'fflate';
import { mediaPutMany } from './db';
import { openPdf } from './files';
import { uidHomework, type HomeworkDoc, type HomeworkKind } from './homework';
import { docxHtml } from './officeHtml';

export const ACCEPT_HOMEWORK_FILES = '.pdf,.png,.jpg,.jpeg,.webp,.docx,.txt,.md';

function plainToHtml(text: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return text
    .split(/\r?\n\r?\n/)
    .map((p) => `<p>${esc(p.trim()).replace(/\r?\n/g, '<br>')}</p>`)
    .join('\n');
}

export type ImportedHomeworkPayload = {
  fileName: string;
  title: string;
  kind: Exclude<HomeworkKind, 'task'>;
  mediaId?: string;
  pageCount: number;
  pageTexts: Record<number, string>;
  docHtml?: string;
};

/** Parses and persists media for a PDF, Image, Word (.docx), or Text/Markdown homework file. */
export async function parseHomeworkFile(file: File, id = uidHomework()): Promise<ImportedHomeworkPayload> {
  const lower = file.name.toLowerCase();
  const title = file.name.replace(/\.[^.]+$/, '');
  let kind: Exclude<HomeworkKind, 'task'> = 'text';
  let mediaId: string | undefined;
  let pageCount = 1;
  let docHtml: string | undefined;
  const pageTexts: Record<number, string> = {};

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    kind = 'pdf';
    mediaId = `hwm_${id}`;
    await mediaPutMany([{ id: mediaId, rec: { blob: file, name: file.name, type: file.type || 'application/pdf' } }]);
    const opened = await openPdf(file);
    pageCount = opened.pages;
    try {
      const items = await opened.getPageTextItems(1).catch(() => []);
      const t1 = items.map((s) => s.str).join(' ').replace(/\s+/g, ' ').trim();
      if (t1) pageTexts[1] = t1;
    } finally {
      opened.close();
    }
  } else if (/\.(png|jpe?g|webp)$/i.test(lower) || file.type.startsWith('image/')) {
    kind = 'image';
    mediaId = `hwm_${id}`;
    await mediaPutMany([{ id: mediaId, rec: { blob: file, name: file.name, type: file.type || 'image/png' } }]);
  } else if (lower.endsWith('.docx')) {
    kind = 'docx';
    const bytes = new Uint8Array(await file.arrayBuffer());
    const unzipped = unzipSync(bytes);
    docHtml = DOMPurify.sanitize(docxHtml(unzipped));
  } else {
    kind = 'text';
    const txt = await file.text();
    docHtml = plainToHtml(txt);
  }

  return { fileName: file.name, title, kind, mediaId, pageCount, pageTexts, docHtml };
}

/** Creates a brand-new `HomeworkDoc` from an uploaded file, optionally linked to a course & due date. */
export async function importHomeworkFile(
  file: File,
  opts?: { courseId?: string; dueDate?: string; notes?: string },
): Promise<HomeworkDoc> {
  const id = uidHomework();
  const parsed = await parseHomeworkFile(file, id);
  const now = Date.now();
  return {
    id,
    title: parsed.title,
    fileName: parsed.fileName,
    kind: parsed.kind,
    ...(parsed.mediaId ? { mediaId: parsed.mediaId } : {}),
    status: 'open',
    ...(opts?.courseId ? { courseId: opts.courseId } : {}),
    ...(opts?.dueDate ? { dueDate: opts.dueDate } : {}),
    ...(opts?.notes?.trim() ? { notes: opts.notes.trim() } : {}),
    pageCount: parsed.pageCount,
    pageTexts: parsed.pageTexts,
    annotations: {},
    ...(parsed.docHtml !== undefined ? { docHtml: parsed.docHtml } : {}),
    chat: [],
    createdAt: now,
    updatedAt: now,
  };
}
