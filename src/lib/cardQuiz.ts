/**
 * Pure offline multiple-choice generator & session stats for flashcard rounds (0 API tokens).
 * Pure – tested in scripts/test-srs.mts.
 */
import { sidesFor } from './askSide';
import type { Card } from './store';

export type CardQuizChoices = { options: string[]; correctIdx: number };

export type CardSessionStats = {
  done: number;
  firstTry: number;
  accuracyPct: number;
  bestStreak: number;
  xpEarned: number;
};

const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

function cleanOptionText(raw: string, isHtml?: boolean): string {
  let s = raw.replace(/\{\{c\d+::([^:}]+)(?:::[^}]*)?\}\}/g, '$1');
  if (isHtml) {
    s = s
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<img[^>]*>/gi, ' [Bild] ')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&(?:nbsp|amp|lt|gt|quot|#39);/gi, (m) => ENTITIES[m.toLowerCase()] ?? ' ');
  }
  return s.replace(/\s+/g, ' ').trim();
}

function seededRand(seed: number) {
  let x = (seed >>> 0) || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 10000) / 10000;
  };
}

/** Builds 4 deterministic offline multiple-choice options for a flashcard using other cards from the same deck/pool. */
export function buildOfflineChoices(card: Card, pool: Card[], fromBack: boolean, seed = 1): CardQuizChoices | null {
  const { answer } = sidesFor(card, fromBack);
  const correct = cleanOptionText(answer, card.html);
  if (!correct || correct.length > 220 || correct === '[Bild]') return null;

  const correctNorm = correct.toLocaleLowerCase('de');
  const cardTags = new Set(card.tags ?? []);
  const rng = seededRand(seed);

  const seen = new Set<string>([correctNorm]);
  const candidates: { text: string; score: number }[] = [];

  for (const other of pool) {
    if (other.id === card.id || other.suspended) continue;
    const text = cleanOptionText(sidesFor(other, fromBack).answer, other.html);
    if (!text || text.length > 220 || text === '[Bild]') continue;
    const norm = text.toLocaleLowerCase('de');
    if (seen.has(norm)) continue;
    seen.add(norm);

    const sharedTags = (other.tags ?? []).filter((t) => cardTags.has(t)).length;
    const lenPenalty = Math.abs(text.length - correct.length) * 0.25;
    const score = sharedTags * 20 - lenPenalty + rng() * 6;
    candidates.push({ text, score });
  }

  if (candidates.length < 3) return null;
  candidates.sort((a, b) => b.score - a.score);
  const picked = [correct, ...candidates.slice(0, 3).map((c) => c.text)];

  // Deterministic Fisher-Yates shuffle
  const idxOrder = [0, 1, 2, 3];
  for (let i = idxOrder.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idxOrder[i], idxOrder[j]] = [idxOrder[j], idxOrder[i]];
  }
  const options = idxOrder.map((k) => picked[k]);
  return { options, correctIdx: idxOrder.indexOf(0) };
}

/** Summarizes completed cards, first-try accuracy, best streak, and XP for round completion. */
export function computeCardSessionStats(done: number, firstTry: number, bestStreak: number, xpEarned: number): CardSessionStats {
  const accuracyPct = done > 0 ? Math.min(100, Math.round((firstTry / done) * 100)) : 0;
  return { done, firstTry, accuracyPct, bestStreak, xpEarned };
}
