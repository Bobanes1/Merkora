export type BossCardLite = {
  id: string;
  front: string;
  back: string;
  lapses?: number;
  due?: number;
};

export type BossPhase = {
  phase: 1 | 2 | 3;
  name: string;
  tagline: string;
};

export const BOSS_PHASES: BossPhase[] = [
  { phase: 1, name: 'Grundlagen-Wächter', tagline: 'Warm werden und erste Schwachstellen aufdecken' },
  { phase: 2, name: 'Wissens-Ritter', tagline: 'Jetzt wird’s ernst – halte deine Kombo oben!' },
  { phase: 3, name: 'Prüfungs-Endgegner', tagline: 'Finale Phase – bring das Thema sicher ins Ziel!' },
];

export type BossRushState = {
  cards: BossCardLite[];
  index: number;
  bossMaxHp: number;
  bossHp: number;
  hearts: number;
  maxHearts: number;
  combo: number;
  bestCombo: number;
  hits: number;
  misses: BossCardLite[];
  lastEvent: { kind: 'hit' | 'crit' | 'miss'; dmg: number; text: string } | null;
  status: 'playing' | 'won' | 'lost';
};

/** Selects up to `limit` highest-priority cards (leeches/lapses & due cards first) for a 5-minute Boss Rush. */
export function pickBossCards<T extends BossCardLite>(cards: T[], now = Date.now(), limit = 10): T[] {
  const usable = cards.filter((c) => c.front.trim().length > 0 && c.back.trim().length > 0);
  const scored = [...usable].sort((a, b) => {
    const aDue = (a.due ?? Infinity) <= now ? 1 : 0;
    const bDue = (b.due ?? Infinity) <= now ? 1 : 0;
    if (aDue !== bDue) return bDue - aDue;
    return (b.lapses ?? 0) - (a.lapses ?? 0);
  });
  return scored.slice(0, Math.max(1, Math.min(limit, scored.length)));
}

export function createBossRush(cards: BossCardLite[], maxHearts = 3): BossRushState {
  const bossMaxHp = Math.max(60, cards.length * 20);
  return {
    cards,
    index: 0,
    bossMaxHp,
    bossHp: bossMaxHp,
    hearts: maxHearts,
    maxHearts,
    combo: 0,
    bestCombo: 0,
    hits: 0,
    misses: [],
    lastEvent: null,
    status: 'playing',
  };
}

export function bossPhaseOf(state: BossRushState): BossPhase {
  const pct = state.bossMaxHp > 0 ? state.bossHp / state.bossMaxHp : 0;
  if (pct > 0.66) return BOSS_PHASES[0];
  if (pct > 0.33) return BOSS_PHASES[1];
  return BOSS_PHASES[2];
}

/** Applies one card answer (`correct` + elapsed `ms` for speed critical hits) and returns the next immutable BossRushState. */
export function answerBossCard(state: BossRushState, correct: boolean, elapsedMs: number): BossRushState {
  if (state.status !== 'playing') return state;
  const cur = state.cards[state.index];
  if (!cur) return { ...state, status: state.bossHp <= 0 ? 'won' : 'lost' };

  if (correct) {
    const nextCombo = state.combo + 1;
    const crit = elapsedMs > 0 && elapsedMs <= 4500;
    const dmg = 20 + Math.min(15, (nextCombo - 1) * 4) + (crit ? 8 : 0);
    const nextHp = Math.max(0, state.bossHp - dmg);
    const nextIdx = (state.index + 1) % state.cards.length;
    const won = nextHp <= 0;
    return {
      ...state,
      index: nextIdx,
      bossHp: nextHp,
      combo: nextCombo,
      bestCombo: Math.max(state.bestCombo, nextCombo),
      hits: state.hits + 1,
      lastEvent: {
        kind: crit ? 'crit' : 'hit',
        dmg,
        text: crit ? `Kritischer Treffer! -${dmg} HP (${nextCombo}× Kombo)` : `Treffer! -${dmg} HP`,
      },
      status: won ? 'won' : 'playing',
    };
  }

  const nextHearts = Math.max(0, state.hearts - 1);
  const misses = state.misses.some((m) => m.id === cur.id) ? state.misses : [...state.misses, cur];
  const nextIdx = (state.index + 1) % state.cards.length;
  return {
    ...state,
    index: nextIdx,
    hearts: nextHearts,
    combo: 0,
    misses,
    lastEvent: {
      kind: 'miss',
      dmg: 0,
      text: 'Daneben – diese Karte landet direkt im Nacharbeiten-Stapel!',
    },
    status: nextHearts <= 0 ? 'lost' : 'playing',
  };
}
