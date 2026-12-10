/** Matching game: question and answer tiles to pair up as fast as possible. Pure – tested in scripts/test-srs.mts. */

export type MatchCandidate = { id: string; front: string; back: string; due: number; leech: boolean; media: boolean };
export type MatchPair = { id: string; front: string; back: string };
export type Tile = { key: string; pairId: string; side: 'front' | 'back'; text: string };

/** Longest side text originally allowed for quick sprint mode. */
export const MATCH_MAX = 90;
/** Longest side text shown on a tile after condensing long flashcards. */
export const MATCH_CONDENSED_MAX = 130;

const fits = (s: string) => s.trim().length > 0 && s.trim().length <= MATCH_MAX;

function shuffle<T>(a: T[], rnd: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Condenses any card side cleanly to fit a match tile without losing key phrasing. */
export function summarizeMatchSide(raw: string, maxChars = MATCH_CONDENSED_MAX): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars - 1);
  const cut = slice.lastIndexOf(' ');
  return (cut >= maxChars * 0.45 ? slice.slice(0, cut) : slice).trimEnd() + '…';
}

/** Counts every card that has both a question and an answer (all cards can be practiced in Zuordnen). */
export const playableMatchCount = (cards: Pick<MatchCandidate, 'front' | 'back'>[]): number =>
  cards.filter((c) => c.front.trim().length > 0 && c.back.trim().length > 0).length;

/**
 * Splits ALL playable flashcards (including longer answers or cards with media) into non-colliding
 * rounds of up to `perRound` pairs, prioritizing due/leech cards first and balancing the tail round.
 */
export function buildMatchRounds(
  cards: MatchCandidate[],
  perRound = 6,
  now = Date.now(),
  rnd = Math.random,
): MatchPair[][] {
  const playable = cards
    .map((c) => ({
      ...c,
      frontClean: summarizeMatchSide(c.front),
      backClean: summarizeMatchSide(c.back),
    }))
    .filter((c) => c.frontClean.length > 0 && c.backClean.length > 0);
  if (!playable.length) return [];

  const urgent = shuffle(playable.filter((c) => c.leech || c.due <= now), rnd);
  const rest = shuffle(playable.filter((c) => !(c.leech || c.due <= now)), rnd);
  const queue = [...urgent, ...rest];
  const rounds: MatchPair[][] = [];

  while (queue.length > 0) {
    const round: MatchPair[] = [];
    const fronts = new Set<string>();
    const backs = new Set<string>();
    for (let i = 0; i < queue.length && round.length < perRound; ) {
      const c = queue[i];
      const f = c.frontClean.toLowerCase();
      const b = c.backClean.toLowerCase();
      if (fronts.has(f) || backs.has(b) || fronts.has(b) || backs.has(f)) {
        i++;
        continue;
      }
      fronts.add(f);
      backs.add(b);
      round.push({ id: c.id, front: c.frontClean, back: c.backClean });
      queue.splice(i, 1);
    }
    if (!round.length) {
      // Edge case: only identical self-colliding texts remain (front === back) -> emit single pair per round
      const c = queue.shift()!;
      round.push({ id: c.id, front: c.frontClean, back: c.backClean });
    }
    rounds.push(round);
  }

  // Balance a tiny trailing round (e.g. 6 + 2 -> 4 + 4) when pairs remain collision-free
  if (rounds.length >= 2) {
    const last = rounds[rounds.length - 1];
    const prev = rounds[rounds.length - 2];
    if (last.length < 3 && prev.length >= 5) {
      const lastTexts = new Set(last.flatMap((p) => [p.front.toLowerCase(), p.back.toLowerCase()]));
      const need = Math.floor((prev.length + last.length) / 2) - last.length;
      for (let k = 0; k < need && prev.length > 3; k++) {
        const idx = prev.findIndex((p) => !lastTexts.has(p.front.toLowerCase()) && !lastTexts.has(p.back.toLowerCase()));
        if (idx < 0) break;
        const [moved] = prev.splice(idx, 1);
        last.unshift(moved);
        lastTexts.add(moved.front.toLowerCase());
        lastTexts.add(moved.back.toLowerCase());
      }
    }
  }
  return rounds;
}

/**
 * Up to `n` cards for one quick sprint round: short text only (no pictures), no two with the same answer or question,
 * due cards and problem cards first.
 */
export function pickMatchCards(cards: MatchCandidate[], n = 6, now = Date.now(), rnd = Math.random): MatchPair[] {
  const ok = cards.filter((c) => !c.media && fits(c.front) && fits(c.back));
  const urgent = shuffle(ok.filter((c) => c.leech || c.due <= now), rnd);
  const rest = shuffle(ok.filter((c) => !(c.leech || c.due <= now)), rnd);
  const fronts = new Set<string>();
  const backs = new Set<string>();
  const out: MatchPair[] = [];
  for (const c of [...urgent, ...rest]) {
    const f = c.front.trim().toLowerCase(), b = c.back.trim().toLowerCase();
    if (fronts.has(f) || backs.has(b) || fronts.has(b) || backs.has(f)) continue;
    fronts.add(f);
    backs.add(b);
    out.push({ id: c.id, front: c.front.trim(), back: c.back.trim() });
    if (out.length >= n) break;
  }
  return out;
}

/** The tiles of a round, mixed. */
export const makeTiles = (pairs: MatchPair[], rnd = Math.random): Tile[] =>
  shuffle(
    pairs.flatMap((p) => [
      { key: p.id + ':f', pairId: p.id, side: 'front' as const, text: p.front },
      { key: p.id + ':b', pairId: p.id, side: 'back' as const, text: p.back },
    ]),
    rnd,
  );

/** Two tiles belong together: same card, one question and one answer. */
export const isPair = (a: Tile, b: Tile) => a.pairId === b.pairId && a.side !== b.side;

/** Time shown: seconds with one decimal, e.g. "23,4 s". */
export const formatTime = (ms: number) => (Math.round(ms / 100) / 10).toFixed(1).replace('.', ',') + ' s';

/** How many cards fit the short sprint filter (<= 90 chars, no pictures). */
export const matchableCount = (cards: Pick<MatchCandidate, 'front' | 'back' | 'media'>[]) => cards.filter((c) => !c.media && fits(c.front) && fits(c.back)).length;
