/**
 * Local AI token & cost log (stored only in localStorage, last 90 days / max 500 entries).
 * Helps students keep an eye on monthly API usage and estimated costs.
 * Pure – tested in scripts/test-srs.mts.
 */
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
const MAX_ENTRIES = 500;
const RETENTION_MS = 90 * 86_400_000;

/** Approximate USD price per 1M tokens [input, output] as sensible defaults when exact pricing isn't configured. */
export function approxPricePer1M(provider: string, model: string): [number, number] {
  if (provider === 'custom' || provider === 'local' || /:free$/i.test(model) || model.trim().toLowerCase() === 'openrouter/free') return [0, 0];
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
  const [defIn, defOut] = approxPricePer1M(input.provider, input.model);
  const pIn = input.priceIn ?? defIn;
  const pOut = input.priceOut ?? defOut;
  const estCostUsd = (Math.max(0, input.inTokens) * pIn + Math.max(0, input.outTokens) * pOut) / 1_000_000;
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
} {
  const d = new Date(now);
  const monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const list = loadAiUsage(storage).filter((e) => e.at >= monthStart && e.at <= now);
  return list.reduce(
    (acc, e) => ({
      requests: acc.requests + 1,
      inTokens: acc.inTokens + e.inTokens,
      outTokens: acc.outTokens + e.outTokens,
      estCostUsd: acc.estCostUsd + e.estCostUsd,
    }),
    { requests: 0, inTokens: 0, outTokens: 0, estCostUsd: 0 },
  );
}

export function clearAiUsage(storage?: Storage) {
  saveAiUsage([], storage);
}
