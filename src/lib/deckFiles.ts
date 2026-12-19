/** The original material files of decks, skills, and courses (PDF, Word, PowerPoint, text …): stored once in media store, linkable everywhere without duplicating blobs. */
import { mediaGet, mediaPutMany } from './db';
import type { ModuleMaterialItem } from './courseDocs';
import { fileKind, mimeOf } from './fileKind';
import { readFileText } from './files';
import { addCourseMaterials, collectMediaGarbage, updateDeck, updateSkill, type CourseMaterial, type DeckFile } from './store';
import { uid } from './util';

/** Stores the material files with the deck (a file with the same name replaces the older one). Returns how many. */
export async function attachFiles(deckId: string, files: File[], textsByName?: Record<string, string>): Promise<number> {
  const keep = files.filter((f) => fileKind(f.name, f.type) !== 'other');
  if (!keep.length) return 0;
  const recs = keep.map((f) => ({ id: 'mat-' + uid(), f, type: mimeOf(f.name, f.type) }));
  await mediaPutMany(recs.map(({ id, f, type }) => ({ id, rec: { blob: f, name: f.name, type } })));
  const added: DeckFile[] = recs.map(({ id, f, type }) => {
    const txt = textsByName?.[f.name]?.trim();
    return { id, name: f.name, size: f.size, addedAt: Date.now(), type, ...(txt ? { text: txt } : {}) };
  });
  // a replaced file is cleaned up later (not now: pictures of cards being made may not be saved on a card yet)
  updateDeck(deckId, (d) => ({ files: [...(d.files ?? []).filter((x) => !added.some((a) => a.name === x.name)), ...added] }));
  return added.length;
}
/** @deprecated older name – all material files are kept now */
export const attachPdfs = attachFiles;

/** Links already-stored media files to a deck without copying the binary blobs. */
export function linkExistingFilesToDeck(deckId: string, files: DeckFile[]) {
  if (!files.length) return;
  updateDeck(deckId, (d) => {
    const existing = d.files ?? [];
    const next = [...existing];
    for (const f of files) {
      if (next.some((x) => x.id === f.id || x.name === f.name)) continue;
      next.push(f);
    }
    return { files: next };
  });
}

/** PDFs of a deck (for the slide view and slide pictures on cards). */
export const pdfFiles = (files: DeckFile[] = []) => files.filter((f) => fileKind(f.name, f.type ?? 'application/pdf') === 'pdf');

/** Removes a file from the deck (the text taken from it stays in the material). */
export function removeDeckFile(deckId: string, id: string) {
  updateDeck(deckId, (d) => ({ files: (d.files ?? []).filter((x) => x.id !== id) }));
  void collectMediaGarbage();
}

/** The stored file, or null if it is missing (e.g. not synced to this device yet). */
export async function deckFileBlob(id: string): Promise<Blob | null> {
  const r = await mediaGet(id).catch(() => undefined);
  return r?.blob ?? null;
}

/**
 * Resolves exact per-file extracted text for any Materialbox item that currently lacks isolated text
 * (e.g. legacy multi-file decks) by reading its single binary blob and caching `file.text` back onto the deck.
 */
export async function resolveMaterialItemsText<T extends ModuleMaterialItem>(items: readonly T[]): Promise<T[]> {
  const resolved: T[] = [];
  for (const it of items) {
    if (it.text.trim() || !it.isFile) {
      resolved.push(it);
      continue;
    }
    try {
      const blob = await deckFileBlob(it.id);
      if (!blob) {
        resolved.push(it);
        continue;
      }
      const file = new File([blob], it.name, { type: it.type || blob.type || 'application/octet-stream' });
      const text = (await readFileText(file)).trim();
      const refs = it.deckRefs?.length ? it.deckRefs : it.deckId ? [{ deckId: it.deckId, fileId: it.id }] : [];
      if (text) {
        for (const ref of refs) {
          updateDeck(ref.deckId, (d) => ({
            files: (d.files ?? []).map((f) => (f.id === ref.fileId ? { ...f, text } : f)),
          }));
        }
      }
      resolved.push({ ...it, text, sharedSource: false });
    } catch {
      resolved.push(it);
    }
  }
  return resolved;
}

/** Stores the material files of a skill (same as for decks; a file with the same name replaces the older one). */
export async function attachSkillFiles(skillId: string, files: File[]): Promise<number> {
  const keep = files.filter((f) => fileKind(f.name, f.type) !== 'other');
  if (!keep.length) return 0;
  const recs = keep.map((f) => ({ id: 'mat-' + uid(), f, type: mimeOf(f.name, f.type) }));
  await mediaPutMany(recs.map(({ id, f, type }) => ({ id, rec: { blob: f, name: f.name, type } })));
  const added: DeckFile[] = recs.map(({ id, f, type }) => ({ id, name: f.name, size: f.size, addedAt: Date.now(), type }));
  updateSkill(skillId, (s) => ({ files: [...(s.files ?? []).filter((x) => !added.some((a) => a.name === x.name)), ...added] }));
  return added.length;
}

/** Links already-stored media files to a skill without copying the binary blobs. */
export function linkExistingFilesToSkill(skillId: string, files: DeckFile[]) {
  if (!files.length) return;
  updateSkill(skillId, (s) => {
    const existing = s.files ?? [];
    const next = [...existing];
    for (const f of files) {
      if (next.some((x) => x.id === f.id || x.name === f.name)) continue;
      next.push(f);
    }
    return { files: next };
  });
}

/** Removes a file from the skill (the text taken from it stays in the material). */
export function removeSkillFile(skillId: string, id: string) {
  updateSkill(skillId, (s) => ({ files: (s.files ?? []).filter((x) => x.id !== id) }));
  void collectMediaGarbage();
}

/**
 * Uploads any course file directly into a course/module Materialbox:
 * - Extracts text when possible (PDF, Word, PowerPoint, OpenDocument, images/OCR, Markdown, CSV, code/text)
 * - Stores ALL files (including audio recordings, videos, spreadsheets, archives, photos without text, etc.)
 *   directly in the media store so learners can keep every course resource in one place.
 */
export async function uploadCourseFiles(
  courseId: string,
  files: File[],
  onProgress?: (done: number, total: number, name: string, detail?: string) => void,
): Promise<{ added: CourseMaterial[]; failed: string[] }> {
  const added: CourseMaterial[] = [];
  const failed: string[] = [];
  const mediaBatch: { id: string; rec: { blob: Blob; name: string; type: string } }[] = [];

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    onProgress?.(i, files.length, f.name);
    const kind = fileKind(f.name, f.type);
    const type = mimeOf(f.name, f.type);
    let text = '';
    if (kind === 'text' || kind === 'markdown' || kind === 'csv' || kind === 'html') {
      try {
        if (f.size <= 1_000_000) {
          const raw = await f.text();
          text =
            kind === 'html'
              ? new DOMParser().parseFromString(raw, 'text/html').body.innerText.trim()
              : raw.trim();
        }
      } catch {
        text = '';
      }
    } else if (kind === 'pdf' || kind === 'word' || kind === 'powerpoint' || kind === 'odt' || kind === 'odp' || kind === 'image') {
      try {
        text = (await readFileText(f, (detail) => onProgress?.(i, files.length, f.name, detail))).trim();
      } catch {
        // Keep the original file even if no text/OCR was found (e.g., diagram photo or graphic-only PDF)
        text = '';
      }
    }
    const id = 'mat-' + uid();
    mediaBatch.push({ id, rec: { blob: f, name: f.name, type } });
    added.push({
      id,
      name: f.name,
      size: f.size,
      addedAt: Date.now(),
      type,
      text,
      isFile: true,
    });
  }

  if (mediaBatch.length) {
    await mediaPutMany(mediaBatch);
  }
  if (added.length) {
    addCourseMaterials(courseId, added);
  }
  return { added, failed };
}

/** Picks a clean file extension matching an audio blob's MIME type or original filename. */
export function audioExtFor(mime = '', originalName = ''): string {
  const fromName = (originalName.toLowerCase().match(/\.([a-z0-9]+)$/) ?? [])[1];
  if (fromName && /^(mp3|wav|m4a|webm|ogg|oga|opus|aac|flac)$/.test(fromName)) return fromName;
  const t = mime.toLowerCase();
  if (t.includes('mp4') || t.includes('m4a') || t.includes('aac')) return 'm4a';
  if (t.includes('mpeg') || t.includes('mp3')) return 'mp3';
  if (t.includes('wav')) return 'wav';
  if (t.includes('ogg')) return 'ogg';
  if (t.includes('flac')) return 'flac';
  return 'webm';
}

/**
 * Saves a recorded or uploaded lecture audio directly into a course's Materialbox
 * without requiring transcription (optional notes/transcript are stored alongside if provided).
 */
export async function saveCourseAudioRecording(
  courseId: string,
  blob: Blob,
  opts: { title?: string; originalName?: string; transcript?: string } = {},
): Promise<CourseMaterial> {
  const ext = audioExtFor(blob.type, opts.originalName);
  const rawTitle = (opts.title ?? '').trim() || (opts.originalName ? opts.originalName.replace(/\.[^.]+$/, '') : '') || 'Vorlesung-Aufnahme';
  const safeBase = rawTitle.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'Vorlesung-Aufnahme';
  const name = safeBase.toLowerCase().endsWith(`.${ext}`) ? safeBase : `${safeBase}.${ext}`;
  const type = mimeOf(name, blob.type);
  const id = 'mat-' + uid();
  await mediaPutMany([{ id, rec: { blob, name, type } }]);
  const item: CourseMaterial = {
    id,
    name,
    size: blob.size,
    addedAt: Date.now(),
    type,
    text: (opts.transcript ?? '').trim(),
    isFile: true,
  };
  addCourseMaterials(courseId, [item]);
  return item;
}

/** Saves a pasted text / lecture notes block into the course's Materialbox. */
export function addCourseTextNote(courseId: string, title: string, rawText: string): CourseMaterial | null {
  const text = rawText.trim();
  if (!text) return null;
  const item: CourseMaterial = {
    id: 'txt-' + uid(),
    name: title.trim() || 'Notizen',
    size: text.length,
    addedAt: Date.now(),
    type: 'text/plain',
    text,
    isFile: false,
  };
  addCourseMaterials(courseId, [item]);
  return item;
}

/** Converts a file-backed CourseMaterial into a DeckFile reference (reusing the same media ID). */
export function materialAsDeckFile(m: { id: string; name: string; size: number; addedAt?: number; type?: string; isFile?: boolean }): DeckFile | null {
  if (!m.isFile) return null;
  return { id: m.id, name: m.name, size: m.size, addedAt: m.addedAt ?? Date.now(), type: m.type };
}
