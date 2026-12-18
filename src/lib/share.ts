/**
 * Share a deck with friends as a small file (.merkora): the cards (including embedded images/audio),
 * optionally the mock exam (so everyone writes the same exam) and the sender's grade to compare with.
 * No server needed. The learning progress is never included. Pure parts are tested in scripts/test-srs.mts.
 */
import { mediaGet, mediaPutMany } from './db';
import { fromBase64, toBase64 } from './desktop';
import type { Deck, MockExam } from './store';
import { uid } from './util';

export type ShareMediaItem = { id: string; name: string; type: string; b64: string };
export type SharedCard = {
  front: string;
  back: string;
  hint?: string;
  html?: boolean;
  tags?: string[];
  styleId?: string;
  cardClass?: string;
  marked?: boolean;
  siblingGroup?: string;
};
export type SharedExam = Pick<MockExam, 'title' | 'instructions' | 'level' | 'detail' | 'minutes' | 'scale' | 'questions'>;
export type SharePack = {
  format: 'merkora-share';
  v: 1;
  from: string;
  at: number;
  deck: {
    name: string;
    source: string;
    cards: SharedCard[];
    styles?: Record<string, string>;
    frontLang?: string;
    backLang?: string;
  };
  /** Embedded card media (images, occlusion graphics, audio) encoded as Base64. */
  media?: ShareMediaItem[];
  exam?: SharedExam;
  /** The sender's result in that exam. */
  result?: { grade: string; percent: number; passed: boolean; scale: string };
};

export const SHARE_EXT = '.merkora';

const MEDIA_REF_RE = /data-media=["']([^"']+)["']/g;

/** Collects all referenced `data-media` IDs from a deck's cards. */
export function extractShareMediaIds(deck: Pick<Deck, 'cards'>): string[] {
  const ids = new Set<string>();
  for (const c of deck.cards) {
    for (const m of (c.front + c.back).matchAll(MEDIA_REF_RE)) {
      if (m[1]) ids.add(m[1]);
    }
  }
  return [...ids];
}

export function buildShare(
  deck: Deck,
  from: string,
  o: { exam: boolean; result: boolean },
  now = Date.now(),
  media: ShareMediaItem[] = [],
): SharePack {
  const ex = deck.mockExam;
  const hasExam = !!ex && ex.questions.length > 0;
  return {
    format: 'merkora-share',
    v: 1,
    from: from.trim() || 'Jemand',
    at: now,
    deck: {
      name: deck.name,
      source: deck.source,
      cards: deck.cards.map((c) => ({
        front: c.front,
        back: c.back,
        ...(c.hint ? { hint: c.hint } : {}),
        ...(c.html ? { html: true } : {}),
        ...(c.tags?.length ? { tags: c.tags } : {}),
        ...(c.styleId ? { styleId: c.styleId } : {}),
        ...(c.cardClass ? { cardClass: c.cardClass } : {}),
        ...(c.marked ? { marked: true } : {}),
        ...(c.siblingGroup ? { siblingGroup: c.siblingGroup } : {}),
      })),
      ...(deck.styles ? { styles: deck.styles } : {}),
      ...(deck.frontLang ? { frontLang: deck.frontLang } : {}),
      ...(deck.backLang ? { backLang: deck.backLang } : {}),
    },
    ...(media.length ? { media } : {}),
    ...(o.exam && hasExam
      ? {
          exam: {
            title: ex!.title,
            instructions: ex!.instructions,
            level: ex!.level,
            detail: ex!.detail,
            minutes: ex!.minutes,
            scale: ex!.scale,
            questions: ex!.questions,
          },
        }
      : {}),
    ...(o.exam && o.result && hasExam && ex!.result
      ? { result: { grade: ex!.result.grade, percent: ex!.result.percent, passed: ex!.result.passed, scale: ex!.scale } }
      : {}),
  };
}

/** Async export helper: loads referenced images & audio from media storage and embeds them as Base64. */
export async function buildShareWithMedia(
  deck: Deck,
  from: string,
  o: { exam: boolean; result: boolean },
  now = Date.now(),
): Promise<SharePack> {
  const ids = extractShareMediaIds(deck);
  const media: ShareMediaItem[] = [];
  if (ids.length) {
    const records = await Promise.all(ids.map(async (id) => ({ id, rec: await mediaGet(id).catch(() => undefined) })));
    for (const { id, rec } of records) {
      if (!rec) continue;
      const bytes = new Uint8Array(await rec.blob.arrayBuffer());
      media.push({ id, name: rec.name, type: rec.type, b64: toBase64(bytes) });
    }
  }
  return buildShare(deck, from, o, now, media);
}

/**
 * Restores embedded media items from a `SharePack` into local media storage (via `mediaPutMany`)
 * with freshly generated IDs to avoid collisions, and returns the remapped cards ready for `addCards`.
 */
export async function restoreShareMedia(pack: SharePack): Promise<SharedCard[]> {
  if (!pack.media?.length) return pack.deck.cards;
  const mediaMap = new Map<string, string>();
  const toStore: { id: string; rec: { blob: Blob; name: string; type: string } }[] = [];
  for (const m of pack.media) {
    if (!m?.id || !m.b64) continue;
    const nextId = uid();
    mediaMap.set(m.id, nextId);
    const bytes = fromBase64(m.b64);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: m.type || 'application/octet-stream' });
    toStore.push({ id: nextId, rec: { blob, name: m.name || nextId, type: m.type || 'application/octet-stream' } });
  }
  if (toStore.length) {
    await mediaPutMany(toStore);
  }
  if (!mediaMap.size) return pack.deck.cards;
  const remap = (text: string) =>
    text.replace(MEDIA_REF_RE, (full, oldId: string) => (mediaMap.has(oldId) ? `data-media="${mediaMap.get(oldId)}"` : full));
  return pack.deck.cards.map((c) => ({
    ...c,
    front: remap(c.front),
    back: remap(c.back),
  }));
}

/** Reads a shared file; throws a readable message if it is not one. */
export function parseShare(text: string): SharePack {
  let raw: Partial<SharePack>;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Die Datei ist keine Merkora-Datei.');
  }
  if (raw?.format !== 'merkora-share' || !raw.deck || !Array.isArray(raw.deck.cards)) throw new Error('Die Datei ist keine Merkora-Datei.');
  const cards = raw.deck.cards.filter((c) => c && typeof c.front === 'string' && typeof c.back === 'string');
  const exam = raw.exam && Array.isArray(raw.exam.questions) && raw.exam.questions.length ? raw.exam : undefined;
  if (!cards.length && !exam) throw new Error('In der Datei sind keine Karten.');
  const media: ShareMediaItem[] | undefined = Array.isArray(raw.media)
    ? raw.media.filter(
        (m): m is ShareMediaItem =>
          !!m && typeof m.id === 'string' && typeof m.b64 === 'string' && typeof m.name === 'string' && typeof m.type === 'string',
      )
    : undefined;
  return {
    format: 'merkora-share',
    v: 1,
    from: String(raw.from || 'Jemand').slice(0, 60),
    at: Number(raw.at) || Date.now(),
    deck: {
      name: String(raw.deck.name || 'Geteiltes Deck').slice(0, 120),
      source: String(raw.deck.source ?? ''),
      cards,
      styles: raw.deck.styles,
      ...(typeof raw.deck.frontLang === 'string' ? { frontLang: raw.deck.frontLang } : {}),
      ...(typeof raw.deck.backLang === 'string' ? { backLang: raw.deck.backLang } : {}),
    },
    ...(media?.length ? { media } : {}),
    ...(exam ? { exam } : {}),
    ...(exam && raw.result ? { result: raw.result } : {}),
  };
}

/** Who did better in the same exam (by percent – works across grading scales). */
export function compareResult(mine: number, theirs: number): 'better' | 'same' | 'worse' {
  return mine > theirs ? 'better' : mine < theirs ? 'worse' : 'same';
}
