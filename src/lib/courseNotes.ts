/**
 * Course Notebook / Second Brain (Markdown & Cornell Note-Taking, [[Wiki-Links]], Backlinks,
 * and 0-token Cornell -> Flashcards conversion). Pure & Node-safe.
 */

export type CourseNoteMode = 'markdown' | 'cornell';

export type CourseNote = {
  id: string;
  courseId: string;
  title: string;
  mode: CourseNoteMode;
  body: string;
  /** Cornell left-column cue questions / keywords (one per line or block). */
  cues: string;
  /** Cornell bottom summary section. */
  summary: string;
  tags?: string[];
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
};

export type WikiLinkRef = {
  raw: string;
  target: string;
  page?: number;
  kind: 'note' | 'deck' | 'pdf' | 'unknown';
  targetId?: string;
};

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

/** Extracts all unique `[[...]]` link targets from note text (`body`, `cues`, `summary`). */
export function extractWikiLinks(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const re = /\[\[([^\[\]\n]{1,120})\]\]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const clean = m[1].trim();
    if (!clean) continue;
    const k = norm(clean);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(clean);
    }
  }
  return out;
}

/** Resolves all `[[Wiki-Links]]` inside a note to sibling notes, decks, or course PDFs/materials. */
export function resolveWikiLinks(
  note: CourseNote,
  allNotes: CourseNote[],
  decks: { id: string; name: string; courseId: string }[],
  materials: { id: string; name: string }[],
): WikiLinkRef[] {
  const rawLinks = extractWikiLinks([note.cues, note.body, note.summary].filter(Boolean).join('\n'));
  const courseDecks = decks.filter((d) => d.courseId === note.courseId);

  return rawLinks.map((raw) => {
    const hashPage = /^(.*?)#(?:p|s|page|seite)\s*(\d+)\s*$/i.exec(raw);
    const spacePage = !hashPage ? /^(.*?)\s+(?:s\.|seite|p\.|page)\s*(\d+)\s*$/i.exec(raw) : null;
    const pageMatch = hashPage ?? spacePage;
    const target = (pageMatch ? pageMatch[1] : raw).trim();
    const page = pageMatch ? Number(pageMatch[2]) : undefined;
    const tNorm = norm(target);

    if (page !== undefined && (!tNorm || tNorm === 'pdf' || tNorm === 'skript')) {
      const firstPdf = materials.find((m) => /\.pdf$/i.test(m.name)) ?? materials[0];
      return { raw, target: target || 'PDF', page, kind: 'pdf', targetId: firstPdf?.id };
    }

    const noteHit =
      allNotes.find((n) => n.id !== note.id && norm(n.title) === tNorm) ??
      allNotes.find((n) => n.id !== note.id && n.courseId === note.courseId && norm(n.title).includes(tNorm));
    if (noteHit) return { raw, target, ...(page !== undefined ? { page } : {}), kind: 'note', targetId: noteHit.id };

    const deckHit =
      courseDecks.find((d) => norm(d.name) === tNorm) ??
      decks.find((d) => norm(d.name) === tNorm) ??
      courseDecks.find((d) => norm(d.name).includes(tNorm));
    if (deckHit) return { raw, target, kind: 'deck', targetId: deckHit.id };

    const matHit = materials.find((m) => norm(m.name) === tNorm || norm(m.name).includes(tNorm));
    if (matHit) return { raw, target, ...(page !== undefined ? { page } : {}), kind: 'pdf', targetId: matHit.id };

    if (page !== undefined) return { raw, target, page, kind: 'pdf' };
    return { raw, target, kind: 'unknown' };
  });
}

/** Finds all other notes whose `[[Wiki-Links]]` reference `targetNote.title`. */
export function findBacklinks(targetNote: CourseNote, allNotes: CourseNote[]): CourseNote[] {
  const targetNorm = norm(targetNote.title);
  if (!targetNorm) return [];
  return allNotes.filter((n) => {
    if (n.id === targetNote.id) return false;
    const links = extractWikiLinks([n.cues, n.body, n.summary].filter(Boolean).join('\n'));
    return links.some((raw) => {
      const clean = norm(raw.replace(/(?:#(?:p|s|page|seite)\s*\d+|\s+(?:s\.|seite|p\.|page)\s*\d+)\s*$/i, ''));
      return clean === targetNorm;
    });
  });
}

/** Converts Cornell cue questions + aligned body sections/bullets into Q&A flashcards offline. */
export function cornellToFlashcards(note: CourseNote): { front: string; back: string; tags: string[] }[] {
  const cueLines = note.cues
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length >= 2);
  if (!cueLines.length) return [];

  // Prefer paragraph blocks (`\n\n`) if multiple exist; else individual non-empty lines
  const paraBlocks = note.body
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const lineBlocks = note.body
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean);
  const segments = paraBlocks.length >= cueLines.length ? paraBlocks : lineBlocks.length ? lineBlocks : paraBlocks;

  const fallbackBack = (note.summary || note.body).trim();
  const baseTag = note.title.trim() ? [note.title.trim()] : [];
  const tags = [...new Set([...baseTag, ...(note.tags ?? [])])].slice(0, 4);

  const cards: { front: string; back: string; tags: string[] }[] = [];
  for (let i = 0; i < cueLines.length; i++) {
    const front = cueLines[i].endsWith('?') || cueLines[i].endsWith(':') ? cueLines[i] : `${cueLines[i]}?`;
    const matched = segments[i] || fallbackBack;
    if (!matched) continue;
    cards.push({ front, back: matched, tags });
  }
  return cards;
}

export type NoteSlashCommand = {
  id: string;
  label: string;
  hint: string;
  insert: string;
  openLinkPicker?: boolean;
};

export const NOTE_SLASH_COMMANDS: NoteSlashCommand[] = [
  { id: 'h2', label: 'Überschrift', hint: '## Abschnitt', insert: '## ' },
  { id: 'check', label: 'Checkliste', hint: '- [ ] Punkt', insert: '- [ ] ' },
  { id: 'callout', label: 'Merkbox', hint: '> Merksatz', insert: '> **Merke:** ' },
  { id: 'math', label: 'Formel (LaTeX)', hint: '$$ a^2 + b^2 = c^2 $$', insert: '$$\n\n$$' },
  { id: 'code', label: 'Codeblock', hint: '```code```', insert: '```\n\n```' },
  { id: 'table', label: 'Tabelle', hint: '2 Spalten', insert: '| Begriff | Erklärung |\n| --- | --- |\n|  |  |' },
  { id: 'link', label: 'Verknüpfung [[…]]', hint: 'Notiz, Deck oder PDF', insert: '', openLinkPicker: true },
];

const CHECKLIST_LINE_RE = /^(\s*[-*]\s+)\[([ xX])\](\s+.*)$/;

/** Toggles the N-th Markdown checklist item (`- [ ]` <-> `- [x]`) in `text`. */
export function toggleMarkdownChecklistAt(text: string, checkboxIndex: number): string {
  const lines = text.split('\n');
  let seen = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = CHECKLIST_LINE_RE.exec(lines[i]);
    if (!m) continue;
    if (seen === checkboxIndex) {
      const nextMark = m[2] === ' ' ? 'x' : ' ';
      lines[i] = `${m[1]}[${nextMark}]${m[3]}`;
      return lines.join('\n');
    }
    seen += 1;
  }
  return text;
}
