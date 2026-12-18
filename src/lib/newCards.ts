/**
 * New cards are spread over the days (like Anki): per deck only a limited number of new cards
 * is due per day; cards already learned are always due when their time has come.
 * Pure functions – tested in scripts/test-srs.mts.
 */
import type { Srs } from './srs';
import { dayKey } from './util';

type WithSrs = { srs: Srs; suspended?: boolean; buriedUntil?: string };

export const DEFAULT_NEW_PER_DAY = 20;

const isBuried = (c: WithSrs, today: string) => !!c.buriedUntil && c.buriedUntil >= today;

/** New cards of this deck that were learned for the first time today. */
export const introducedToday = (cards: WithSrs[], now = Date.now()) => {
  const today = dayKey(now);
  return cards.filter((c) => c.srs.introduced !== undefined && dayKey(c.srs.introduced) === today).length;
};

/** How many new cards may still be started today. */
export function newLeft(cards: WithSrs[], now: number, perDay: number, boost = 0): number {
  return Math.max(0, perDay + boost - introducedToday(cards, now));
}

/** Due cards: all active (non-suspended, non-buried) learned cards whose time has come, plus at most `left` active new cards (in deck order). */
export function pickDue<T extends WithSrs>(cards: T[], now: number, left: number): T[] {
  const today = dayKey(now);
  const active = cards.filter((c) => !c.suspended && !isBuried(c, today));
  const learned = active.filter((c) => c.srs.last !== undefined && c.srs.due <= now);
  const fresh = left > 0 ? active.filter((c) => c.srs.last === undefined).slice(0, left) : [];
  return [...learned, ...fresh];
}

/** Active new cards that have never been studied. */
export const unseenCount = (cards: WithSrs[], now = Date.now()) => {
  const today = dayKey(now);
  return cards.filter((c) => !c.suspended && !isBuried(c, today) && c.srs.last === undefined).length;
};

/**
 * Daily new cards for a whole course (like the parent deck limit in Anki): the course gets `perDay`
 * new cards, plus any extra a deck asked for today ("10 neue Karten"). Decks that asked for extra are
 * reserved first, the rest goes to the decks in course order. Returns how many new cards each deck may start today.
 */
export function planNewForCourse(
  decks: { id: string; cards: WithSrs[]; boost?: number }[],
  now: number,
  perDay: number,
): Map<string, number> {
  const plan = new Map<string, number>();
  const started = decks.reduce((n, d) => n + introducedToday(d.cards, now), 0);
  const extra = decks.reduce((n, d) => n + (d.boost ?? 0), 0);
  let left = Math.max(0, perDay + extra - started);
  // extra cards a deck asked for are reserved for that deck first (minus what it already started today)
  for (const d of decks) {
    if (!d.boost) continue;
    const take = Math.min(left, unseenCount(d.cards, now), Math.max(0, d.boost - introducedToday(d.cards, now)));
    plan.set(d.id, take);
    left -= take;
  }
  // the rest goes to the decks in course order
  for (const d of decks) {
    const has = plan.get(d.id) ?? 0;
    const take = Math.min(left, unseenCount(d.cards, now) - has);
    plan.set(d.id, has + take);
    left -= take;
  }
  return plan;
}

/** The review list without exactly one entry (deck, card and time) – for "Rückgängig". */
export function withoutReview<T extends { deckId: string; cardId: string; at: number }>(reviews: T[], deckId: string, cardId: string, at: number): T[] {
  let i = reviews.length - 1;
  while (i >= 0 && !(reviews[i].deckId === deckId && reviews[i].cardId === cardId && reviews[i].at === at)) i--;
  return i < 0 ? reviews : [...reviews.slice(0, i), ...reviews.slice(i + 1)];
}
