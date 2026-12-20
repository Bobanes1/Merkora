/**
 * Rough estimate of AI tokens and costs before a task starts. Pure – tested in scripts/test-srs.mts.
 * Tokens are guessed from characters (German text ≈ 3.5 characters per token), output from the task.
 * Prices are US-$ per 1 million tokens (input / output).
 */
import { cardRange, CARD_MATERIAL_LIMIT, type CardDensity } from './cardCount';

/** `outputHigh`: when the AI decides the number itself, the output can only be given as a span. */
export type Estimate = { input: number; output: number; outputHigh?: number };
export type Price = { in: number; out: number; source: 'table' | 'live' | 'custom' };

/** Characters → tokens (German ≈ 3.5 characters per token). */
export const tokensOf = (chars: number) => Math.ceil(Math.max(0, chars) / 3.5);

/** One slide picture (800 px JPEG) as input tokens, roughly. */
export const IMAGE_INPUT = 800;

/** Limits the prompts apply to the material (see ai.ts). */
const MATERIAL_LIMIT = 36000; // materialFrom: 24k source + 12k cards

export const estimate = {
  /** count 0 = the AI decides: output as a span (few to many cards). */
  /**
   * `rulesChars`: the instructions actually sent (measured from the prompt itself, graphics rule included);
   * `images`: slide pictures sent along (≈ 800 tokens each).
   */
  cards: (chars: number, count: number, graphics = false, rulesChars = 1600, images = 0, density: CardDensity = 'compact'): Estimate => {
    const per = graphics ? 250 : 110; // a diagram is a short description, not SVG code
    const input = tokensOf(rulesChars) + 100 + tokensOf(Math.min(chars, CARD_MATERIAL_LIMIT)) + images * IMAGE_INPUT;
    if (count > 0) return { input, output: count * per };
    const r = cardRange(chars, density);
    return { input, output: r.low * per, outputHigh: r.high * per };
  },
  /** Several parts one after another; later parts also get the questions of the cards made before. */
  cardsParts: (lengths: number[], counts: number[], graphics = false, rulesChars = 1600, images: number[] = [], density: CardDensity = 'compact'): Estimate => {
    let made = 0;
    return lengths.reduce<Estimate>(
      (sum, len, i) => {
        const e = estimate.cards(len, counts[i] ?? 0, graphics, rulesChars, images[i] ?? 0, density);
        const avoid = i > 0 ? Math.min(1700, made * 15) : 0; // ≈ 6000 characters of earlier questions at most
        made += counts[i] || Math.round((cardRange(len, density).low + cardRange(len, density).high) / 2);
        const high = sum.outputHigh !== undefined || e.outputHigh !== undefined ? (sum.outputHigh ?? sum.output) + (e.outputHigh ?? e.output) : undefined;
        return { input: sum.input + e.input + avoid, output: sum.output + e.output, ...(high !== undefined ? { outputHigh: high } : {}) };
      },
      { input: 0, output: 0 },
    );
  },
  summary: (materialChars: number): Estimate => ({ input: 150 + tokensOf(Math.min(materialChars, MATERIAL_LIMIT)), output: 1500 }),
  mindmap: (materialChars: number): Estimate => ({ input: 350 + tokensOf(Math.min(materialChars, MATERIAL_LIMIT)), output: 700 }),
  quiz: (materialChars: number, count: number): Estimate => ({ input: 200 + tokensOf(Math.min(materialChars, MATERIAL_LIMIT)), output: count * 150 }),
  examCreate: (materialChars: number, tasks: number): Estimate => ({ input: 600 + tokensOf(Math.min(materialChars, 60000)), output: tasks * 250 }),
  /** Grading: questions, model answers and criteria in, feedback out (answers assumed ~400 characters each). */
  examGrade: (writtenTasks: number, answerChars = writtenTasks * 400): Estimate => ({
    input: 500 + writtenTasks * 220 + tokensOf(answerChars),
    output: 300 + writtenTasks * 90,
  }),
  chat: (materialChars: number, historyChars: number): Estimate => ({ input: 120 + tokensOf(Math.min(materialChars, MATERIAL_LIMIT) + historyChars), output: 400 }),
  podcast: (materialChars: number, minutes = 6): Estimate => ({
    input: 320 + tokensOf(Math.min(materialChars, 22000)),
    output: Math.round(minutes * 320),
  }),
  feynman: (contextChars: number, turns = 5): Estimate => ({
    input: turns * (280 + tokensOf(Math.min(contextChars, 5500)) + 260),
    output: turns * 220,
  }),
  transferBatch: (cardCount: number): Estimate => ({
    input: 220 + cardCount * 95,
    output: cardCount * 85,
  }),
  compareCards: (): Estimate => ({ input: 320, output: 240 }),
};

export const sumEstimates = (...e: Estimate[]): Estimate => e.reduce((a, b) => ({ input: a.input + b.input, output: a.output + b.output }), { input: 0, output: 0 });

/** Price list (US-$ per 1M tokens). Stand 12/2026; OpenRouter live prices override when loaded. */
export const PRICES: Record<string, { in: number; out: number }> = {
  'claude-fable-5-2': { in: 8, out: 40 },
  'claude-opus-5-5': { in: 4, out: 20 },
  'claude-opus-5.5': { in: 4, out: 20 },
  'claude-sonnet-5-5': { in: 2, out: 10 },
  'claude-sonnet-5.5': { in: 2, out: 10 },
  'claude-haiku-5-5': { in: 0.1, out: 0.5 },
  'claude-haiku-5.5': { in: 0.1, out: 0.5 },
  'claude-opus-4-6': { in: 5, out: 25 },
  'claude-sonnet-4-6': { in: 3, out: 15 },
  'claude-sonnet-4-5': { in: 3, out: 15 },
  'claude-sonnet-4.5': { in: 3, out: 15 },
  'claude-haiku-4-5': { in: 0.8, out: 4 },
  'gpt-6-luna': { in: 0.1, out: 0.4 },
  'gpt-6.1-sol': { in: 1.5, out: 6 },
  'gpt-6.1-terra': { in: 1.0, out: 4 },
  'gpt-6.2-sol': { in: 2.0, out: 8 },
  'gpt-6.3-astra': { in: 5, out: 20 },
  'gpt-5.4': { in: 2.5, out: 10 },
  'gpt-5.3-codex': { in: 1.5, out: 6 },
  'gpt-5': { in: 1.25, out: 10 },
  'gpt-5-mini': { in: 0.25, out: 2 },
  'gpt-5-nano': { in: 0.05, out: 0.4 },
  'o4-mini': { in: 1.1, out: 4.4 },
  'o3-mini': { in: 1.1, out: 4.4 },
  'o3': { in: 2, out: 8 },
  'gpt-4o-mini': { in: 0.15, out: 0.6 },
  'gpt-4o': { in: 2.5, out: 10 },
  'gpt-4.1': { in: 2, out: 8 },
  'gpt-4.1-mini': { in: 0.4, out: 1.6 },
  'gpt-4.1-nano': { in: 0.1, out: 0.4 },
  'gemini-3.8-flash': { in: 0.25, out: 1.5 },
  'gemini-3.6-flash': { in: 0.2, out: 1.2 },
  'gemini-3.5-flash': { in: 0.2, out: 1.2 },
  'gemini-3.5-flash-lite': { in: 0.08, out: 0.3 },
  'gemini-3.1-pro-preview': { in: 1.25, out: 10 },
  'gemini-3.1-flash-lite': { in: 0.08, out: 0.3 },
  'gemini-3-flash': { in: 0.2, out: 1.2 },
  'gemini-2.5-pro': { in: 1.25, out: 10 },
  'gemini-2.5-flash': { in: 0.3, out: 2.5 },
  'gemini-2.5-flash-lite': { in: 0.1, out: 0.4 },
  'gemini-2.0-flash': { in: 0.1, out: 0.4 },
  'deepseek-v4.1-flash': { in: 0.12, out: 0.4 },
  'deepseek-v4-flash': { in: 0.12, out: 0.4 },
  'mistral-5-nano': { in: 0.1, out: 0.3 },
  'mistral-large': { in: 2, out: 6 },
  'llama-4-scout': { in: 0.08, out: 0.3 },
  'llama-3.3-70b-instruct': { in: 0.12, out: 0.3 },
  'qwen-3.7-max': { in: 1.2, out: 4.8 },
  'grok-4': { in: 3, out: 15 },
};
export const PRICES_DATE = '12/2026';

/**
 * Price for a model: own price from the settings first, then live OpenRouter prices, then the table
 * (also for "openai/gpt-4o-mini"-style names). null = unknown.
 */
export function priceFor(
  model: string,
  o: { custom?: { in?: number; out?: number }; live?: Record<string, { in: number; out: number }> } = {},
): Price | null {
  if (o.custom && (o.custom.in ?? 0) + (o.custom.out ?? 0) > 0) return { in: o.custom.in ?? 0, out: o.custom.out ?? 0, source: 'custom' };
  const m = model.trim();
  if (o.live?.[m]) return { ...o.live[m], source: 'live' };
  const bare = m.toLowerCase().replace(/^[\w-]+\//, '').replace(/:.*$/, '');
  if (/:free$/i.test(m) || m.toLowerCase() === 'openrouter/free') return { in: 0, out: 0, source: 'table' };
  const hit = PRICES[bare] ?? Object.entries(PRICES).find(([k]) => bare.startsWith(k + '-'))?.[1];
  return hit ? { ...hit, source: 'table' } : null;
}

export const costOf = (e: Estimate, p: Price) => (e.input * p.in + e.output * p.out) / 1_000_000;

/**
 * "0,0034 $", "0,042 $", "1,25 $": below 1 $ with two significant digits (so a fraction of a cent is shown
 * as it is, not as "< 0,01 $"); from 1 $ on in cents.
 */
export function formatCost(usd: number): string {
  if (usd <= 0) return 'kostenlos';
  if (usd < 0.000001) return '< 0,000001 $';
  if (usd >= 1) return `${usd.toFixed(2).replace('.', ',')} $`;
  const decimals = Math.max(2, 1 - Math.floor(Math.log10(usd)));
  return `${Number(usd.toPrecision(2)).toFixed(decimals).replace('.', ',')} $`;
}
export const formatTokens = (n: number) => Math.round(n).toLocaleString('de-DE');

/** "0,10–0,25 $", or one amount when both ends look the same. */
export function formatCostRange(low: number, high?: number): string {
  if (high === undefined) return formatCost(low);
  const a = formatCost(low);
  const b = formatCost(high);
  if (a === b || low <= 0) return a === b ? a : `bis ${b}`;
  return `${a.replace(' $', '')}–${b}`;
}

function fmtPerMillion(n: number): string {
  if (n <= 0) return '0';
  if (n >= 10) return (Number.isInteger(n) ? n.toFixed(0) : n.toFixed(1)).replace('.', ',');
  if (n >= 0.01) return n.toFixed(2).replace('.', ',');
  if (n >= 0.001) return n.toFixed(3).replace('.', ',');
  return n.toFixed(4).replace('.', ',');
}

/** Compact per-1M-token API rate string, e.g. "0,10 / 0,50 $" (Input / Output) or "0 $". */
export function formatModelRate(p: Pick<Price, 'in' | 'out'>): string {
  if (p.in <= 0 && p.out <= 0) return '0 $';
  return `${fmtPerMillion(p.in)} / ${fmtPerMillion(p.out)} $`;
}
