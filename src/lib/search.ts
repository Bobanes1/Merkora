import { unifiedCourseMaterials } from './courseDocs';
import { collectSkillReferences, type Skill } from './skills';
import { TOOL_CATALOG, TOOL_GROUPS, TOOL_SUB_SHORTCUTS } from './toolsCatalog';
import { quickLinkSubtitle, type QuickLinkKind } from './quickLinks';

/**
 * Global search (Strg+K): courses, decks, skills, homework, exams, to-dos, quicklinks, tools, files, course materials and cards in one list.
 * Pure – tested in scripts/test-srs.mts.
 */
type SCourseMaterial = { id: string; name: string; size: number; addedAt: number; type?: string; text: string; isFile?: boolean };
type SCourse = { id: string; name: string; workspaceId: string; folders?: { id: string; name: string }[]; materials?: SCourseMaterial[] };
type SDeck = {
  id: string;
  name: string;
  courseId: string;
  folderId?: string;
  source?: string;
  cards: { id: string; front: string; back: string; hint?: string; tags?: string[] }[];
  files?: { id: string; name: string; size?: number; type?: string; text?: string }[];
};
type SSkill = {
  id: string;
  title: string;
  topic: string;
  mini?: boolean;
  stages?: Skill['stages'];
  uiHotspots?: Skill['uiHotspots'];
};
type SExam = { id: string; title: string; date: string; note?: string };
type STodo = { id: string; text: string; due?: string; doneAt?: number };
type SHw = { id: string; title: string; notes?: string; courseId?: string; dueDate?: string; status: string };
type SNote = { id: string; courseId: string; title: string; body?: string; cues?: string; summary?: string; tags?: string[] };
type SQuickLink = { id: string; kind?: QuickLinkKind; title: string; url: string; courseId?: string };

export type SearchToolItem = { id: string; title: string; sub: string; keywords: string; route: string };

export const SEARCHABLE_SETTINGS: { id: string; title: string; sub: string; keywords: string; route: string }[] = [
  { id: 'ki', title: 'KI-Anbieter & API-Key', sub: 'Einstellungen · KI', keywords: 'api key openai claude gemini openrouter custom modell ki denkaufwand reasoning thinking subq', route: '/settings#ki' },
  { id: 'local-ai', title: 'Lokale KI (Offline GGUF)', sub: 'Einstellungen · KI', keywords: 'lokal offline gguf llama qwen gemma ram gpu ki', route: '/settings#ki' },
  { id: 'lernen', title: 'FSRS, Lernziele & Streak-Schutz', sub: 'Einstellungen · Lernen', keywords: 'fsrs tagesziel neue karten erinnerung streak schutz lernen', route: '/settings#lernen' },
  { id: 'darstellung', title: 'Sprache, Design & Farbwelt', sub: 'Einstellungen · Darstellung', keywords: 'sprache deutsch englisch französisch dark hell theme farbe pip', route: '/settings#darstellung' },
  { id: 'daten', title: 'Speicher-Gesundheit, Backups & Sync', sub: 'Einstellungen · Daten & Sync', keywords: 'speicher medien aufräumen backup snapshot sync export reset', route: '/settings#daten' },
  { id: 'addons', title: 'Extra-Apps & Inhaltspakete', sub: 'Einstellungen · Extra-Apps', keywords: 'clavea sketchcraft keyflow chesslab addons extra apps', route: '/settings#addons' },
  { id: 'shortcuts', title: 'Tastenkürzel-Übersicht', sub: 'Einstellungen · Über die App', keywords: 'tastenkürzel shortcuts hotkeys hilfe', route: '/settings#shortcuts' },
];

const GROUP_NAME = Object.fromEntries(TOOL_GROUPS.map((g) => [g.id, g.label]));

const PARENT_GROUP = Object.fromEntries(TOOL_CATALOG.map((t) => [t.id, t.group]));

export const SEARCHABLE_TOOLS: SearchToolItem[] = [
  { id: 'planner', title: 'Planer · Kalender & Termine', sub: 'Planer', keywords: 'kalender termin prüfung klausur lernblock ics', route: '/planner?tab=calendar' },
  { id: 'planner-semester', title: 'Planer · Semester & Module', sub: 'Planer', keywords: 'semester ects module kurse zielnote', route: '/planner?tab=semester' },
  { id: 'planner-todos', title: 'Planer · To-dos & Aufgaben', sub: 'Planer', keywords: 'aufgaben todos arbeitsplanung abgaben hausaufgaben', route: '/planner' },
  { id: 'planner-grades', title: 'Planer · Noten & Prognose', sub: 'Planer', keywords: 'noten notenrechner ects schnitt pluspunkte was wäre wenn simulator', route: '/planner?tab=grades' },
  ...TOOL_CATALOG.map((t) => ({
    id: t.id,
    title: t.label,
    sub: `Werkzeuge · ${GROUP_NAME[t.group] ?? t.group}`,
    keywords: `${t.desc} ${t.keywords}`,
    route: `/tools?tab=${t.id}`,
  })),
  ...TOOL_SUB_SHORTCUTS.map((s) => ({
    id: s.id,
    title: s.title,
    sub: `Werkzeuge · ${GROUP_NAME[PARENT_GROUP[s.parentId]] ?? 'Studio'}`,
    keywords: `${s.desc} ${s.keywords}`,
    route: s.route,
  })),
];

export type SearchHit =
  | { kind: 'course'; id: string; title: string; sub: string }
  | { kind: 'deck'; id: string; title: string; sub: string }
  | { kind: 'link'; id: string; linkKind?: QuickLinkKind; title: string; sub: string; url: string }
  | { kind: 'homework'; id: string; title: string; sub: string; courseId?: string }
  | { kind: 'note'; id: string; courseId: string; title: string; sub: string; snippet: string; term: string }
  | { kind: 'skill'; id: string; title: string; sub: string }
  | { kind: 'shortcut'; id: string; skillId: string; title: string; value: string; refKind: 'shortcut' | 'command' | 'panel'; sub: string }
  | { kind: 'exam'; id: string; title: string; sub: string }
  | { kind: 'todo'; id: string; title: string; sub: string }
  | { kind: 'setting'; id: string; title: string; sub: string; route: string }
  | { kind: 'tool'; id: string; title: string; sub: string; route: string }
  | { kind: 'file'; id: string; deckId?: string; courseId?: string; materialKey?: string; title: string; sub: string; snippet?: string; term?: string }
  | { kind: 'card'; id: string; deckId: string; title: string; sub: string; snippet: string; term: string };

const plain = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{\{([^{}]+?)(?:::[^{}]+?)?\}\}/g, '$1')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([?.!,;:])/g, '$1')
    .trim();
/** Lower case (also Ä → ä), so "osmose" finds "Osmose". */
const norm = (s: string) => s.toLocaleLowerCase('de');

/** A short piece of text around the first match. */
export function snippetAround(text: string, word: string, size = 70): string {
  const i = norm(text).indexOf(norm(word));
  if (i < 0) return text.length > size ? text.slice(0, size).trimEnd() + ' …' : text;
  const start = Math.max(0, i - Math.round(size / 3));
  const out = text.slice(start, start + size).trim();
  return (start > 0 ? '… ' : '') + out + (start + size < text.length ? ' …' : '');
}

/**
 * Everything that contains all words of the query. Courses, decks, skills, exams, open to-dos, tools, files
 * and cards (front, back, tags, hint – a match in the question ranks first).
 */
export function searchAll(
  data: { courses: SCourse[]; decks: SDeck[]; skills?: SSkill[]; exams?: SExam[]; todos?: STodo[]; homework?: SHw[]; courseNotes?: SNote[]; quickLinks?: SQuickLink[] },
  query: string,
  max: { cards: number; other: number } = { cards: 20, other: 6 },
): SearchHit[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const all = (s: string) => {
    const n = norm(s);
    return words.every((w) => n.includes(w));
  };
  const courseName = new Map(data.courses.map((c) => [c.id, c.name]));
  const term = words.reduce((a, w) => (w.length > a.length ? w : a), '');
  const courses: SearchHit[] = data.courses
    .filter((c) => all(c.name))
    .slice(0, max.other)
    .map((c) => ({ kind: 'course', id: c.id, title: c.name, sub: `${data.decks.filter((d) => d.courseId === c.id).length} Decks` }));
  const decks: SearchHit[] = data.decks
    .filter((d) => all(d.name))
    .slice(0, max.other)
    .map((d) => ({ kind: 'deck', id: d.id, title: d.name, sub: `${courseName.get(d.courseId) ?? ''} · ${d.cards.length} Karten` }));
  const links: SearchHit[] = (data.quickLinks ?? [])
    .filter((ql) => all(`${ql.title} ${ql.url} ${courseName.get(ql.courseId ?? '') ?? ''}`))
    .slice(0, max.other)
    .map((ql) => {
      const subLabel = quickLinkSubtitle(ql);
      const cName = ql.courseId ? courseName.get(ql.courseId) : undefined;
      return {
        kind: 'link',
        id: ql.id,
        ...(ql.kind === 'app' ? { linkKind: 'app' as const } : {}),
        title: ql.title,
        sub: cName ? `${subLabel} · ${cName}` : subLabel,
        url: ql.url,
      };
    });
  const homework: SearchHit[] = (data.homework ?? [])
    .filter((h) => h.status !== 'done' && all(`${h.title} ${h.notes ?? ''} ${courseName.get(h.courseId ?? '') ?? ''}`))
    .slice(0, max.other)
    .map((h) => {
      const cName = h.courseId ? courseName.get(h.courseId) : undefined;
      const parts = [cName, h.dueDate ? `fällig ${h.dueDate}` : undefined].filter(Boolean);
      return {
        kind: 'homework',
        id: h.id,
        title: h.title,
        sub: parts.length ? parts.join(' · ') : 'Hausaufgabe',
        ...(h.courseId ? { courseId: h.courseId } : {}),
      };
    });
  const notes: SearchHit[] = (data.courseNotes ?? [])
    .filter((n) => all(`${n.title} ${n.body ?? ''} ${n.cues ?? ''} ${n.summary ?? ''} ${(n.tags ?? []).join(' ')}`))
    .slice(0, max.other)
    .map((n) => {
      const src = plain([n.summary, n.body, n.cues].filter(Boolean).join(' '));
      return {
        kind: 'note',
        id: n.id,
        courseId: n.courseId,
        title: n.title || 'Kurs-Notiz',
        sub: courseName.get(n.courseId) ? `Notiz · ${courseName.get(n.courseId)}` : 'Kurs-Notiz',
        snippet: src ? snippetAround(src, term) : '',
        term,
      };
    });
  const skills: SearchHit[] = (data.skills ?? [])
    .filter((s) => all(`${s.title} ${s.topic}`))
    .slice(0, max.other)
    .map((s) => ({ kind: 'skill', id: s.id, title: s.title, sub: s.mini ? 'Mini-Skill' : 'Skill' }));
  const shortcuts: SearchHit[] = [];
  for (const s of data.skills ?? []) {
    if (!s.stages?.length && !s.uiHotspots?.length) continue;
    const refs = collectSkillReferences(s as Skill);
    for (let rIdx = 0; rIdx < refs.length; rIdx++) {
      const r = refs[rIdx];
      if (!all(`${r.label} ${r.value} ${r.macValue ?? ''} ${r.note ?? ''} ${s.title} ${r.lessonTitle}`)) continue;
      shortcuts.push({
        kind: 'shortcut',
        id: `${s.id}::${r.kind}::${rIdx}`,
        skillId: s.id,
        title: r.label,
        value: r.value,
        refKind: r.kind,
        sub: `${s.title} · ${r.lessonTitle}`,
      });
      if (shortcuts.length >= max.other) break;
    }
    if (shortcuts.length >= max.other) break;
  }
  const exams: SearchHit[] = (data.exams ?? [])
    .filter((e) => all(`${e.title} ${e.note ?? ''} ${e.date}`))
    .slice(0, max.other)
    .map((e) => ({ kind: 'exam', id: e.id, title: e.title, sub: `Prüfung am ${e.date}` }));
  const todos: SearchHit[] = (data.todos ?? [])
    .filter((t) => !t.doneAt && all(t.text))
    .slice(0, max.other)
    .map((t) => ({ kind: 'todo', id: t.id, title: t.text, sub: t.due ? `To-do · fällig ${t.due}` : 'Offenes To-do' }));
  const settingsHits: SearchHit[] = SEARCHABLE_SETTINGS.filter((st) => all(`${st.title} ${st.sub} ${st.keywords}`))
    .slice(0, 4)
    .map((st) => ({ kind: 'setting', id: st.id, title: st.title, sub: st.sub, route: st.route }));
  const tools: SearchHit[] = SEARCHABLE_TOOLS.filter((t) => all(`${t.title} ${t.sub} ${t.keywords}`))
    .slice(0, 4)
    .map((t) => ({ kind: 'tool', id: t.id, title: t.title, sub: t.sub, route: t.route }));
  const files: SearchHit[] = [];
  const seenFileKeys = new Set<string>();
  const docDecks = data.decks.map((d) => ({
    id: d.id,
    name: d.name,
    courseId: d.courseId,
    folderId: d.folderId,
    source: d.source,
    files: (d.files ?? []).map((f) => ({ id: f.id, name: f.name, size: f.size ?? 0, type: f.type, text: f.text })),
  }));
  for (const c of data.courses) {
    const mats = unifiedCourseMaterials(c, docDecks);
    for (const m of mats) {
      if (files.length >= max.other) break;
      const hay = `${m.name} ${m.text ?? ''} ${c.name} ${m.deckName ?? ''}`;
      if (!all(hay)) continue;
      const dedupKey = m.deckId ? `deck:${m.deckId}:${m.id}` : `mat:${c.id}:${m.id}`;
      if (seenFileKeys.has(dedupKey)) continue;
      seenFileKeys.add(dedupKey);
      const src = m.text ? plain(m.text) : '';
      const subParts = [m.origin === 'course' ? `Material · ${c.name}` : (m.deckName ?? c.name)];
      files.push({
        kind: 'file',
        id: m.id,
        ...(m.deckId ? { deckId: m.deckId } : {}),
        courseId: c.id,
        materialKey: m.key,
        title: m.name,
        sub: subParts.join(' · '),
        ...(src && !all(m.name) ? { snippet: snippetAround(src, term), term } : {}),
      });
    }
    if (files.length >= max.other) break;
  }
  if (files.length < max.other) {
    for (const d of data.decks) {
      for (const f of d.files ?? []) {
        if (files.length >= max.other) break;
        const dedupKey = `deck:${d.id}:${f.id}`;
        if (seenFileKeys.has(dedupKey)) continue;
        if (!all(`${f.name} ${f.text ?? ''}`)) continue;
        seenFileKeys.add(dedupKey);
        files.push({ kind: 'file', id: f.id, deckId: d.id, courseId: d.courseId, title: f.name, sub: d.name });
      }
      if (files.length >= max.other) break;
    }
  }
  const cards: { hit: SearchHit; rank: number; i: number }[] = [];
  let i = 0;
  for (const d of data.decks)
    for (const c of d.cards) {
      const f = plain(c.front);
      const b = plain(c.back);
      const extra = [c.hint ? plain(c.hint) : '', ...(c.tags ?? [])].filter(Boolean).join(' ');
      const rank = all(f) ? 0 : all(`${f} ${b} ${extra}`) ? 1 : -1;
      if (rank < 0) continue;
      const snippetSrc = all(b) || !extra ? b : `${b}${extra ? ` · ${extra}` : ''}`;
      cards.push({ hit: { kind: 'card', id: c.id, deckId: d.id, title: f, sub: d.name, snippet: snippetAround(snippetSrc, term), term }, rank, i: i++ });
    }
  cards.sort((a, b) => a.rank - b.rank || a.i - b.i);
  return [...courses, ...decks, ...links, ...notes, ...homework, ...skills, ...shortcuts, ...exams, ...todos, ...tools, ...settingsHits, ...files, ...cards.slice(0, max.cards).map((x) => x.hit)];
}
