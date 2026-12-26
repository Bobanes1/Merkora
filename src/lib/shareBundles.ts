/**
 * Export and import helpers for full courses (`.merkora-course`) and skills (`.merkora-skill`).
 * Strips personal SRS/progress by default so classmates/study buddies start fresh.
 * Pure bundle builders tested in scripts/test-srs.mts.
 */
import { fromBase64, toBase64 } from './desktop';
import { mediaGet, mediaPutMany } from './db';
import { parseDiagram } from './diagram';
import { newSrs } from './srs';
import type { CourseNote } from './courseNotes';
import type { Skill } from './skills';
import type { Card, Course, CourseMaterial, Data, Deck, Exam } from './store';
import { uid, uniqueSlug } from './util';

export type BundleMediaItem = { id: string; name: string; type: string; b64: string };

export type BundledCourseMaterial = {
  name: string;
  size: number;
  addedAt: number;
  type?: string;
  text: string;
};

export type BundledCourseNote = {
  title: string;
  mode: CourseNote['mode'];
  body: string;
  cues: string;
  summary: string;
  tags?: string[];
  pinned?: boolean;
  createdAt?: number;
  updatedAt?: number;
};

export type CourseBundle = {
  format: 'merkora-course';
  version: 1;
  exportedAt: number;
  course: {
    name: string;
    folders?: { id: string; name: string }[];
    materials?: BundledCourseMaterial[];
    color?: number;
    icon?: Course['icon'];
    ects?: number;
    semester?: string;
  };
  decks: {
    name: string;
    folderId?: string;
    source: string;
    summary?: string;
    cards: Pick<Card, 'front' | 'back' | 'hint' | 'html' | 'tags' | 'styleId' | 'cardClass' | 'srs'>[];
    styles?: Record<string, string>;
    cover?: Deck['cover'];
  }[];
  exams?: { title: string; date: string; time?: string; note?: string; deckIndexes: number[] }[];
  courseNotes?: BundledCourseNote[];
  media?: BundleMediaItem[];
};

export type SkillBundle = {
  format: 'merkora-skill';
  version: 1;
  exportedAt: number;
  skill: Skill;
};

const MEDIA_REF_RE = /data-media=["']([^"']+)["']/g;

function extractCardMediaIds(decks: Deck[]): string[] {
  const ids = new Set<string>();
  for (const d of decks) {
    for (const c of d.cards) {
      if (!c.html) continue;
      for (const m of (c.front + c.back).matchAll(MEDIA_REF_RE)) {
        if (m[1]) ids.add(m[1]);
      }
    }
  }
  return [...ids];
}

export function buildCourseBundle(
  data: Pick<Data, 'courses' | 'decks' | 'exams'> & { courseNotes?: CourseNote[] },
  courseId: string,
  includeProgress = false,
  media: BundleMediaItem[] = [],
  now = Date.now(),
): CourseBundle {
  const course = data.courses.find((c) => c.id === courseId);
  if (!course) throw new Error('Fach nicht gefunden.');
  const decks = data.decks.filter((d) => d.courseId === courseId && !d.archived);
  const deckIdx = new Map(decks.map((d, i) => [d.id, i]));
  const exams = data.exams
    .filter((e) => (e.courseIds ?? []).includes(courseId) || e.deckIds.some((id) => deckIdx.has(id)))
    .map((e) => ({
      title: e.title,
      date: e.date,
      ...(e.time ? { time: e.time } : {}),
      ...(e.note ? { note: e.note } : {}),
      deckIndexes: e.deckIds.map((id) => deckIdx.get(id)).filter((i): i is number => i !== undefined),
    }));

  const materials: BundledCourseMaterial[] = (course.materials ?? [])
    .filter((m) => !!m && typeof m.name === 'string')
    .map((m) => ({
      name: m.name,
      size: typeof m.size === 'number' && Number.isFinite(m.size) ? m.size : 0,
      addedAt: typeof m.addedAt === 'number' && Number.isFinite(m.addedAt) ? m.addedAt : now,
      ...(m.type ? { type: m.type } : {}),
      text: typeof m.text === 'string' ? m.text : '',
    }));

  const courseNotes: BundledCourseNote[] = (data.courseNotes ?? [])
    .filter((n) => n.courseId === courseId)
    .map((n) => ({
      title: n.title,
      mode: n.mode === 'cornell' ? 'cornell' : 'markdown',
      body: n.body ?? '',
      cues: n.cues ?? '',
      summary: n.summary ?? '',
      ...(n.tags?.length ? { tags: [...n.tags] } : {}),
      ...(n.pinned ? { pinned: true } : {}),
      ...(typeof n.createdAt === 'number' ? { createdAt: n.createdAt } : {}),
      ...(typeof n.updatedAt === 'number' ? { updatedAt: n.updatedAt } : {}),
    }));

  return {
    format: 'merkora-course',
    version: 1,
    exportedAt: now,
    course: {
      name: course.name,
      ...(course.folders?.length ? { folders: course.folders } : {}),
      ...(materials.length ? { materials } : {}),
      ...(typeof course.color === 'number' ? { color: course.color } : {}),
      ...(course.icon ? { icon: course.icon } : {}),
      ...(typeof course.ects === 'number' ? { ects: course.ects } : {}),
      ...(course.semester ? { semester: course.semester } : {}),
    },
    decks: decks.map((d) => ({
      name: d.name,
      ...(d.folderId ? { folderId: d.folderId } : {}),
      source: d.source,
      ...(d.summary ? { summary: d.summary } : {}),
      ...(d.styles ? { styles: d.styles } : {}),
      ...(d.cover ? { cover: d.cover } : {}),
      cards: d.cards.map((c) => ({
        front: c.front,
        back: c.back,
        ...(c.hint ? { hint: c.hint } : {}),
        ...(c.html ? { html: true } : {}),
        ...(c.tags?.length ? { tags: [...c.tags] } : {}),
        ...(c.styleId ? { styleId: c.styleId } : {}),
        ...(c.cardClass ? { cardClass: c.cardClass } : {}),
        srs: includeProgress ? { ...c.srs } : newSrs(now),
      })),
    })),
    ...(exams.length ? { exams } : {}),
    ...(courseNotes.length ? { courseNotes } : {}),
    ...(media.length ? { media } : {}),
  };
}

export async function exportCourseBundle(
  data: Pick<Data, 'courses' | 'decks' | 'exams'> & { courseNotes?: CourseNote[] },
  courseId: string,
  includeProgress = false,
): Promise<CourseBundle> {
  const decks = data.decks.filter((d) => d.courseId === courseId && !d.archived);
  const ids = extractCardMediaIds(decks);
  const media: BundleMediaItem[] = [];
  if (ids.length) {
    const records = await Promise.all(ids.map(async (id) => ({ id, rec: await mediaGet(id) })));
    for (const { id, rec } of records) {
      if (!rec) continue;
      const bytes = new Uint8Array(await rec.blob.arrayBuffer());
      media.push({ id, name: rec.name, type: rec.type, b64: toBase64(bytes) });
    }
  }
  return buildCourseBundle(data, courseId, includeProgress, media);
}

/** Pure converter: takes a parsed `.merkora-course` payload and produces fresh Course, Decks, Exams & CourseNotes ready to merge into Data. */
export function materializeCourseBundle(
  raw: unknown,
  workspaceId: string,
  existingCourses: Course[],
  now = Date.now(),
): { course: Course; decks: Deck[]; exams: Exam[]; courseNotes: CourseNote[]; media: BundleMediaItem[] } {
  const b = raw as Partial<CourseBundle>;
  if (!b || b.format !== 'merkora-course' || !b.course?.name || !Array.isArray(b.decks)) {
    throw new Error('Ungültiges Fach-Paket (.merkora-course).');
  }
  const cid = uid();
  const folderMap = new Map<string, string>();
  const folders = (b.course.folders ?? []).map((f) => {
    const nf = uid();
    folderMap.set(f.id, nf);
    return { id: nf, name: f.name };
  });
  const materials: CourseMaterial[] = Array.isArray(b.course.materials)
    ? b.course.materials
        .filter((m): m is BundledCourseMaterial => !!m && typeof m.name === 'string' && m.name.trim().length > 0)
        .map((m) => ({
          id: uid(),
          name: m.name.trim().slice(0, 240),
          size: typeof m.size === 'number' && Number.isFinite(m.size) && m.size >= 0 ? m.size : 0,
          addedAt: typeof m.addedAt === 'number' && Number.isFinite(m.addedAt) ? m.addedAt : now,
          ...(typeof m.type === 'string' && m.type.trim() ? { type: m.type.trim().slice(0, 120) } : {}),
          text: typeof m.text === 'string' ? m.text : '',
          isFile: false,
        }))
    : [];
  const slug = uniqueSlug(
    b.course.name,
    existingCourses.filter((c) => c.workspaceId === workspaceId).map((c) => c.slug),
  );
  const course: Course = {
    id: cid,
    workspaceId,
    name: b.course.name,
    slug,
    ...(folders.length ? { folders } : {}),
    ...(materials.length ? { materials } : {}),
    ...(typeof b.course.color === 'number' ? { color: b.course.color } : {}),
    ...(b.course.icon ? { icon: b.course.icon } : {}),
    ...(typeof b.course.ects === 'number' && Number.isFinite(b.course.ects) ? { ects: b.course.ects } : {}),
    ...(typeof b.course.semester === 'string' && b.course.semester.trim() ? { semester: b.course.semester.trim() } : {}),
  };

  // Remap media IDs to prevent collisions with local cards
  const mediaMap = new Map<string, string>();
  const media: BundleMediaItem[] = (b.media ?? []).map((m) => {
    const nid = uid();
    mediaMap.set(m.id, nid);
    return { ...m, id: nid };
  });
  const remapMedia = (html: string) =>
    mediaMap.size ? html.replace(MEDIA_REF_RE, (full, oldId: string) => (mediaMap.has(oldId) ? `data-media="${mediaMap.get(oldId)}"` : full)) : html;

  const deckSlugs: string[] = [];
  const decks: Deck[] = b.decks.map((d) => {
    const did = uid();
    const dslug = uniqueSlug(d.name, deckSlugs);
    deckSlugs.push(dslug);
    return {
      id: did,
      courseId: cid,
      name: d.name,
      slug: dslug,
      createdAt: now,
      updatedAt: now,
      source: d.source ?? '',
      chat: [],
      ...(d.folderId && folderMap.has(d.folderId) ? { folderId: folderMap.get(d.folderId) } : {}),
      ...(d.summary ? { summary: d.summary } : {}),
      ...(d.styles ? { styles: d.styles } : {}),
      ...(d.cover ? { cover: d.cover } : {}),
      cards: (d.cards ?? []).map((c) => ({
        id: uid(),
        front: c.html ? remapMedia(c.front) : c.front,
        back: c.html ? remapMedia(c.back) : c.back,
        ...(c.hint ? { hint: c.hint } : {}),
        ...(c.html ? { html: true } : {}),
        ...(c.tags?.length ? { tags: [...c.tags] } : {}),
        ...(c.styleId ? { styleId: c.styleId } : {}),
        ...(c.cardClass ? { cardClass: c.cardClass } : {}),
        createdAt: now,
        srs: c.srs ? { ...c.srs } : newSrs(now),
      })),
    };
  });

  const exams: Exam[] = (b.exams ?? []).map((e) => ({
    id: uid(),
    title: e.title,
    date: e.date,
    ...(e.time ? { time: e.time } : {}),
    ...(e.note ? { note: e.note } : {}),
    courseIds: [cid],
    deckIds: e.deckIndexes.map((idx) => decks[idx]?.id).filter(Boolean),
    createdAt: now,
  }));

  const courseNotes: CourseNote[] = Array.isArray(b.courseNotes)
    ? b.courseNotes
        .filter((n): n is BundledCourseNote => !!n && typeof n.title === 'string')
        .map((n) => ({
          id: uid(),
          courseId: cid,
          title: n.title.trim().slice(0, 200) || 'Notiz',
          mode: n.mode === 'cornell' ? 'cornell' : 'markdown',
          body: typeof n.body === 'string' ? n.body : '',
          cues: typeof n.cues === 'string' ? n.cues : '',
          summary: typeof n.summary === 'string' ? n.summary : '',
          ...(Array.isArray(n.tags)
            ? { tags: n.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 20) }
            : {}),
          ...(n.pinned ? { pinned: true } : {}),
          createdAt: typeof n.createdAt === 'number' && Number.isFinite(n.createdAt) ? n.createdAt : now,
          updatedAt: typeof n.updatedAt === 'number' && Number.isFinite(n.updatedAt) ? n.updatedAt : now,
        }))
    : [];

  return { course, decks, exams, courseNotes, media };
}

export async function importCourseBundleMedia(media: BundleMediaItem[]) {
  if (!media.length) return;
  await mediaPutMany(
    media.map((m) => ({
      id: m.id,
      rec: { blob: new Blob([fromBase64(m.b64)], { type: m.type || 'application/octet-stream' }), name: m.name, type: m.type || 'application/octet-stream' },
    })),
  );
}

/** Strips progress from a Skill (unless `includeProgress` is true) into a portable `.merkora-skill` bundle. */
export function buildSkillBundle(skill: Skill, includeProgress = false, now = Date.now()): SkillBundle {
  const cloned: Skill = JSON.parse(JSON.stringify(skill)) as Skill;
  if (!includeProgress) {
    cloned.activity = {};
    cloned.celebrated = undefined;
    cloned.completedChallenges = [];
    for (const st of cloned.stages) {
      st.passed = false;
      if (st.test) st.test = { ...st.test, progress: st.test.progress.map(() => ({ tries: 0, hints: 0 })) };
      if (st.project) {
        st.project = { ...st.project, submission: undefined, grade: undefined, done: false };
      }
      for (const l of st.lessons) {
        l.known = false;
        l.doneAt = undefined;
        l.minutes = undefined;
        if (l.set) l.set = { ...l.set, progress: l.set.progress.map(() => ({ tries: 0, hints: 0 })) };
      }
    }
  }
  return {
    format: 'merkora-skill',
    version: 1,
    exportedAt: now,
    skill: cloned,
  };
}

/** Recursively re-validates all `diagram` / `figures` payloads in an imported skill, dropping invalid or malicious diagrams. */
function sanitizeDiagramsDeep(node: unknown): unknown {
  if (Array.isArray(node)) {
    return node.map(sanitizeDiagramsDeep);
  }
  if (!node || typeof node !== 'object') return node;
  const obj = node as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'diagram') {
      const clean = parseDiagram(v);
      if (clean) out[k] = clean;
    } else if (k === 'figures' && Array.isArray(v)) {
      const cleanFigs = v
        .map((f): Record<string, unknown> | null => {
          if (!f || typeof f !== 'object') return null;
          const fig = f as Record<string, unknown>;
          const cleanDiag = parseDiagram(fig.diagram);
          if (!cleanDiag) return null;
          return { ...(sanitizeDiagramsDeep(fig) as Record<string, unknown>), diagram: cleanDiag };
        })
        .filter((f): f is Record<string, unknown> => f !== null);
      out[k] = cleanFigs;
    } else {
      out[k] = sanitizeDiagramsDeep(v);
    }
  }
  return out;
}

export function materializeSkillBundle(raw: unknown, now = Date.now()): Skill {
  const b = raw as Partial<SkillBundle>;
  if (!b || b.format !== 'merkora-skill' || !b.skill?.title || !Array.isArray(b.skill.stages)) {
    throw new Error('Ungültiges Skill-Paket (.merkora-skill).');
  }
  const cleanSkill = sanitizeDiagramsDeep(b.skill) as Skill;
  return {
    ...cleanSkill,
    id: uid(),
    status: 'active',
    createdAt: now,
    updatedAt: now,
    courseId: undefined,
  };
}
