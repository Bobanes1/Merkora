/**
 * Local AI token & cost log (stored only in localStorage, last 90 days / max 500 entries).
 * Helps students keep an eye on monthly API usage, estimated Euro costs, and optional monthly budget.
 * Pure – tested in scripts/test-srs.mts.
 */
import { knownOpenRouterPrices } from './ai';
import { priceFor } from './costs';
import type { Provider } from './store';

export type AiUsageEntry = {
  at: number;
  purpose: 'gen' | 'chat';
  provider: Provider | string;
  model: string;
  inTokens: number;
  outTokens: number;
  estCostUsd: number;
};

const KEY = 'merkora.ai.usage.v1';
const BUDGET_KEY = 'merkora.ai.monthlyBudgetEur.v1';
const MAX_ENTRIES = 500;
const RETENTION_MS = 90 * 86_400_000;

/** Approximate USD → EUR conversion factor for realistic student-friendly Euro estimates. */
export const USD_TO_EUR = 0.92;
export const usdToEur = (usd: number): number => Math.max(0, usd) * USD_TO_EUR;

/** Formats an estimated Euro amount clearly in Cent (< 1 €) or Euro (>= 1 €). */
export function formatEurCost(eur: number): string {
  if (eur <= 0) return '0 €';
  if (eur < 0.001) return '< 0,1 ct';
  if (eur < 0.1) return `${(eur * 100).toFixed(1).replace('.', ',')} ct`;
  if (eur < 1) return `${Math.round(eur * 100)} ct`;
  return `${eur.toFixed(2).replace('.', ',')} €`;
}

/** Formats an estimated Euro cost range ("0,4–1,2 ct" or "0,02–0,05 €"). */
export function formatEurRange(lowEur: number, highEur?: number): string {
  if (highEur === undefined) return formatEurCost(lowEur);
  const a = formatEurCost(lowEur);
  const b = formatEurCost(highEur);
  if (a === b) return a;
  if (lowEur <= 0) return `bis ${b}`;
  if (a.endsWith(' ct') && b.endsWith(' ct')) return `${a.slice(0, -3)}–${b}`;
  if (a.endsWith(' €') && b.endsWith(' €')) return `${a.slice(0, -2)}–${b}`;
  return `${a}–${b}`;
}

/** Formats a monthly budget or spend summary cleanly in Euro (e.g. "0,42 €", "5,00 €"). */
export function formatEurAmount(eur: number): string {
  return `${Math.max(0, eur).toFixed(2).replace('.', ',')} €`;
}

/** True when the provider/model is local or a free endpoint that must always be billed at 0 €. */
export function isFreeOrLocalModel(provider: string, model: string): boolean {
  const m = model.trim().toLowerCase();
  return provider === 'local' || m.endsWith(':free') || m === 'openrouter/free';
}

/** Approximate USD price per 1M tokens [input, output] using live OpenRouter prices & `priceFor()` first, with sensible fallbacks. */
export function approxPricePer1M(provider: string, model: string): [number, number] {
  if (provider === 'custom' || isFreeOrLocalModel(provider, model)) return [0, 0];
  const live = provider === 'openrouter' ? knownOpenRouterPrices() : undefined;
  const known = priceFor(model, live ? { live } : {});
  if (known) return [known.in, known.out];
  const m = model.toLowerCase();
  if (/fable/.test(m)) return [8, 40];
  if (/haiku/.test(m)) return [0.1, 0.5];
  if (/opus/.test(m)) return [4, 20];
  if (/sonnet|claude/.test(m)) return [2, 10];
  if (/gpt-6-luna|gpt-4o-mini|gpt-4\.1-mini|nano|flash-lite/.test(m)) return [0.15, 0.6];
  if (/gpt-6\.3|astra/.test(m)) return [5, 20];
  if (/gpt-6|gpt-5|gpt-4o|gpt-4\.1/.test(m)) return [2, 8];
  if (/flash/.test(m)) return [0.2, 1.2];
  if (/pro/.test(m)) return [1.25, 10];
  return [0.5, 1.5];
}

export function loadAiUsage(storage?: Storage): AiUsageEntry[] {
  const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!s) return [];
  try {
    const raw = JSON.parse(s.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveAiUsage(list: AiUsageEntry[], storage?: Storage) {
  const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!s) return;
  try {
    s.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

/** Reads the user's optional monthly AI budget limit in Euro (null = no limit configured). */
export function getMonthlyBudgetEur(storage?: Storage): number | null {
  const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!s) return null;
  try {
    const raw = s.getItem(BUDGET_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/** Sets or clears (`null`) the optional monthly AI budget limit in Euro. */
export function setMonthlyBudgetEur(eur: number | null, storage?: Storage): void {
  const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!s) return;
  try {
    if (eur === null || !Number.isFinite(eur) || eur <= 0) {
      s.removeItem(BUDGET_KEY);
    } else {
      s.setItem(BUDGET_KEY, String(Math.round(eur * 100) / 100));
    }
  } catch {
    /* ignore */
  }
}

export function recordAiUsage(
  input: {
    purpose: 'gen' | 'chat';
    provider: string;
    model: string;
    inTokens: number;
    outTokens: number;
    priceIn?: number;
    priceOut?: number;
    at?: number;
  },
  storage?: Storage,
): AiUsageEntry {
  const now = input.at ?? Date.now();
  const freeOrLocal = isFreeOrLocalModel(input.provider, input.model);
  const [defIn, defOut] = freeOrLocal ? [0, 0] : approxPricePer1M(input.provider, input.model);
  const pIn = freeOrLocal ? 0 : (input.priceIn ?? defIn);
  const pOut = freeOrLocal ? 0 : (input.priceOut ?? defOut);
  const estCostUsd = freeOrLocal ? 0 : (Math.max(0, input.inTokens) * pIn + Math.max(0, input.outTokens) * pOut) / 1_000_000;
  const entry: AiUsageEntry = {
    at: now,
    purpose: input.purpose,
    provider: input.provider,
    model: input.model,
    inTokens: Math.max(0, Math.round(input.inTokens)),
    outTokens: Math.max(0, Math.round(input.outTokens)),
    estCostUsd,
  };
  const cutoff = now - RETENTION_MS;
  const prev = loadAiUsage(storage).filter((e) => e.at >= cutoff);
  const next = [...prev, entry].slice(-MAX_ENTRIES);
  saveAiUsage(next, storage);
  return entry;
}

export function monthlyAiUsage(now = Date.now(), storage?: Storage): {
  requests: number;
  inTokens: number;
  outTokens: number;
  estCostUsd: number;
  estCostEur: number;
} {
  const d = new Date(now);
  const monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const list = loadAiUsage(storage).filter((e) => e.at >= monthStart && e.at <= now);
  const totals = list.reduce(
    (acc, e) => ({
      requests: acc.requests + 1,
      inTokens: acc.inTokens + e.inTokens,
      outTokens: acc.outTokens + e.outTokens,
      estCostUsd: acc.estCostUsd + e.estCostUsd,
    }),
    { requests: 0, inTokens: 0, outTokens: 0, estCostUsd: 0 },
  );
  return { ...totals, estCostEur: usdToEur(totals.estCostUsd) };
}

export function clearAiUsage(storage?: Storage) {
  saveAiUsage([], storage);
}
