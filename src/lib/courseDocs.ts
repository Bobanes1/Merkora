/**
 * The uploaded documents and module-level materials of a whole course.
 * Pure – tested in scripts/test-srs.mts.
 */
type DocDeck = { id: string; name: string; courseId: string; folderId?: string; source?: string; files?: { id: string; name: string; size: number; type?: string; text?: string }[] };
type CourseMatLike = { id: string; name: string; size: number; addedAt: number; type?: string; text: string; isFile?: boolean };

export type CourseDoc = { fileId: string; name: string; size: number; type?: string; text?: string; deckId: string; deckName: string; deckFileCount: number; folder?: string };
export type TextMaterial = { deckId: string; deckName: string; folder?: string; chars: number };

/** Unified selectable material item inside a course's Materialbox (module-level or deck-attached). */
export type ModuleMaterialItem = {
  /** Unique selection key ('mat:<id>' for course material, 'deck:<deckId>:<fileId>' or 'text:<deckId>'). */
  key: string;
  id: string;
  name: string;
  size: number;
  type?: string;
  text: string;
  isFile: boolean;
  origin: 'course' | 'deck';
  deckId?: string;
  deckName?: string;
  folder?: string;
  addedAt?: number;
  /** True when the file lives in a legacy multi-file deck whose combined source lacks per-file boundaries. */
  sharedSource?: boolean;
  /** All course-level Materialbox record IDs collapsed into this item (for complete deletion). */
  courseMaterialIds?: string[];
  /** All deck file references collapsed into this item (for complete deletion / caching). */
  deckRefs?: { deckId: string; fileId: string }[];
};

/**
 * Extracts only the text belonging to `fileName` from a deck's `source` string.
 * Legacy multi-file decks without `=== <filename> ===` section markers return `''`
 * so combined deck text is never mistakenly duplicated onto every individual file.
 */
export function extractFileTextFromSource(source: string, fileName: string, fileCount: number): string {
  const trimmed = source.trim();
  if (!trimmed) return '';
  if (fileCount <= 1) return trimmed;
  const target = fileName.trim().toLowerCase();
  const re = /^===\s+(.+?)\s+===\s*$/gm;
  const matches: { name: string; contentStart: number; headerStart: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(trimmed)) !== null) {
    matches.push({ name: m[1].trim().toLowerCase(), headerStart: m.index, contentStart: re.lastIndex });
  }
  if (!matches.length) return '';
  for (let i = 0; i < matches.length; i++) {
    if (matches[i].name !== target) continue;
    const end = i + 1 < matches.length ? matches[i + 1].headerStart : trimmed.length;
    return trimmed.slice(matches[i].contentStart, end).trim();
  }
  return '';
}

/** PDFs of all decks in the course (folders first in their order, then decks without a folder), and decks with only text material. */
export function courseDocs(course: { id: string; folders?: { id: string; name: string }[] }, decks: DocDeck[]): { files: CourseDoc[]; texts: TextMaterial[] } {
  const folders = course.folders ?? [];
  const mine = decks.filter((d) => d.courseId === course.id);
  const inFolder = (d: DocDeck) => folders.findIndex((f) => f.id === d.folderId);
  const ordered = [
    ...folders.flatMap((f) => mine.filter((d) => d.folderId === f.id)),
    ...mine.filter((d) => inFolder(d) < 0),
  ];
  const folderName = (d: DocDeck) => folders.find((f) => f.id === d.folderId)?.name;
  const files = ordered.flatMap((d) => {
    const dFiles = d.files ?? [];
    return dFiles.map((f) => ({
      fileId: f.id,
      name: f.name,
      size: f.size,
      type: f.type,
      text: f.text,
      deckId: d.id,
      deckName: d.name,
      deckFileCount: dFiles.length,
      folder: folderName(d),
    }));
  });
  const texts = ordered
    .filter((d) => !(d.files ?? []).length && (d.source ?? '').trim())
    .map((d) => ({ deckId: d.id, deckName: d.name, folder: folderName(d), chars: (d.source ?? '').trim().length }));
  return { files, texts };
}

const fileSig = (name: string, size: number) => `${name.trim().toLowerCase()}|${Math.max(0, Number(size) || 0)}`;

/**
 * Combines course-level materials (`course.materials`) with deck-attached files/texts,
 * deduplicating both shared file IDs and identical filename+size duplicates across course & decks.
 */
export function unifiedCourseMaterials(
  course: { id: string; folders?: { id: string; name: string }[]; materials?: CourseMatLike[] },
  decks: DocDeck[],
): ModuleMaterialItem[] {
  const out: ModuleMaterialItem[] = [];
  const byFileId = new Map<string, ModuleMaterialItem>();
  const bySig = new Map<string, ModuleMaterialItem>();

  for (const m of course.materials ?? []) {
    if (m.isFile) {
      const sig = fileSig(m.name, m.size);
      const existing = byFileId.get(m.id) ?? (m.name.trim() ? bySig.get(sig) : undefined);
      if (existing) {
        existing.courseMaterialIds = [...(existing.courseMaterialIds ?? []), m.id];
        if (!existing.text && m.text.trim()) existing.text = m.text.trim();
        byFileId.set(m.id, existing);
        continue;
      }
      const item: ModuleMaterialItem = {
        key: `mat:${m.id}`,
        id: m.id,
        name: m.name,
        size: m.size,
        type: m.type,
        text: m.text.trim(),
        isFile: true,
        origin: 'course',
        addedAt: m.addedAt,
        courseMaterialIds: [m.id],
      };
      out.push(item);
      byFileId.set(m.id, item);
      if (m.name.trim()) bySig.set(sig, item);
    } else {
      out.push({
        key: `mat:${m.id}`,
        id: m.id,
        name: m.name,
        size: m.size,
        type: m.type,
        text: m.text.trim(),
        isFile: false,
        origin: 'course',
        addedAt: m.addedAt,
        courseMaterialIds: [m.id],
      });
    }
  }

  const { files, texts } = courseDocs(course, decks);
  const deckById = new Map(decks.map((d) => [d.id, d]));

  for (const f of files) {
    const d = deckById.get(f.deckId);
    const sig = fileSig(f.name, f.size);
    const existing = byFileId.get(f.fileId) ?? (f.name.trim() ? bySig.get(sig) : undefined);
    const perFileText = (f.text ?? '').trim() || extractFileTextFromSource(d?.source ?? '', f.name, f.deckFileCount);

    if (existing) {
      existing.deckRefs = [...(existing.deckRefs ?? []), { deckId: f.deckId, fileId: f.fileId }];
      if (!existing.text && perFileText) existing.text = perFileText;
      if (existing.text) existing.sharedSource = false;
      byFileId.set(f.fileId, existing);
      continue;
    }

    const isLegacyMulti = !perFileText && f.deckFileCount > 1 && Boolean((d?.source ?? '').trim());
    const item: ModuleMaterialItem = {
      key: `deck:${f.deckId}:${f.fileId}`,
      id: f.fileId,
      name: f.name,
      size: f.size,
      type: f.type,
      text: perFileText,
      isFile: true,
      origin: 'deck',
      deckId: f.deckId,
      deckName: f.deckName,
      folder: f.folder,
      ...(isLegacyMulti ? { sharedSource: true } : {}),
      deckRefs: [{ deckId: f.deckId, fileId: f.fileId }],
    };
    out.push(item);
    byFileId.set(f.fileId, item);
    if (f.name.trim()) bySig.set(sig, item);
  }

  for (const t of texts) {
    const d = deckById.get(t.deckId);
    out.push({
      key: `text:${t.deckId}`,
      id: t.deckId,
      name: `${t.deckName} (Text)`,
      size: t.chars,
      type: 'text/plain',
      text: (d?.source ?? '').trim(),
      isFile: false,
      origin: 'deck',
      deckId: t.deckId,
      deckName: t.deckName,
      folder: t.folder,
    });
  }

  return out;
}

/** Strips file extensions for clean deck or skill titles ("VL01_Biologie.pdf" -> "VL01_Biologie"). */
export const stemOfName = (name: string) => name.replace(/\.[^.]{1,8}$/, '').trim() || name.trim();

/** Combines selected material items into one deduplicated text block for AI deck or skill generation. */
export function combineMaterialsText(items: readonly { name: string; text: string }[], maxChars?: number): string {
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const it of items) {
    const t = it.text.trim();
    if (!t || seen.has(t)) continue;
    seen.add(t);
    parts.push(items.length > 1 ? `=== ${it.name} ===\n${t}` : t);
  }
  const joined = parts.join('\n\n');
  return maxChars ? joined.slice(0, maxChars) : joined;
}

/** "2,4 MB" / "830 KB" */
export const fileSize = (bytes: number) => (bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);
