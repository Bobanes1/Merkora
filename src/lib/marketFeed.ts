import { inTauri, netFetch } from './desktop';
import type { AssetKind, AssetSector } from './tradingEngine';

export type MarketAsset = {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: AssetSector;
  assetType: AssetKind;
  basePrice: number;
  /** Daily volatility roughly in fraction per simulated bar */
  vol: number;
  desc: string;
};

export const DEFAULT_ASSETS: MarketAsset[] = [
  { symbol: 'AAPL', tvSymbol: 'NASDAQ:AAPL', name: 'Apple Inc.', sector: 'Tech', assetType: 'stock', basePrice: 225, vol: 0.016, desc: 'Hardware, Ökosystem & Services (US Tech).' },
  { symbol: 'MSFT', tvSymbol: 'NASDAQ:MSFT', name: 'Microsoft Corp.', sector: 'Tech', assetType: 'stock', basePrice: 420, vol: 0.015, desc: 'Cloud (Azure), Office & KI-Infrastruktur.' },
  { symbol: 'NVDA', tvSymbol: 'NASDAQ:NVDA', name: 'NVIDIA Corp.', sector: 'Tech', assetType: 'stock', basePrice: 135, vol: 0.028, desc: 'KI-Chips & Rechenzentren — höhere Schwankung.' },
  { symbol: 'TSLA', tvSymbol: 'NASDAQ:TSLA', name: 'Tesla Inc.', sector: 'Tech', assetType: 'stock', basePrice: 260, vol: 0.032, desc: 'Elektroautos & Energie — sehr volatiler Wachstumswert.' },
  { symbol: 'AMZN', tvSymbol: 'NASDAQ:AMZN', name: 'Amazon.com', sector: 'Tech', assetType: 'stock', basePrice: 205, vol: 0.018, desc: 'E-Commerce & AWS Cloud.' },
  { symbol: 'NESN.SW', tvSymbol: 'SIX:NESN', name: 'Nestlé S.A.', sector: 'Schweiz & Europa', assetType: 'stock', basePrice: 82, vol: 0.009, desc: 'Defensiver Schweizer Konsumgüter-Konzern.' },
  { symbol: 'NOVN.SW', tvSymbol: 'SIX:NOVN', name: 'Novartis AG', sector: 'Schweiz & Europa', assetType: 'stock', basePrice: 94, vol: 0.011, desc: 'Basler Pharma-Riese — stabiler Gesundheitssektor.' },
  { symbol: 'SAP.DE', tvSymbol: 'XETR:SAP', name: 'SAP SE', sector: 'Schweiz & Europa', assetType: 'stock', basePrice: 215, vol: 0.015, desc: 'Größter europäischer Unternehmenssoftware-Konzern (DAX).' },
  { symbol: 'SIE.DE', tvSymbol: 'XETR:SIE', name: 'Siemens AG', sector: 'Schweiz & Europa', assetType: 'stock', basePrice: 185, vol: 0.016, desc: 'Industrie, Automatisierung & Infrastruktur.' },
  { symbol: 'URTH', tvSymbol: 'NYSEARCA:URTH', name: 'iShares MSCI World ETF', sector: 'ETF / Index', assetType: 'etf', basePrice: 155, vol: 0.009, desc: 'Über 1.400 Aktien aus 23 Industrieländern in einem ETF.' },
  { symbol: 'SPY', tvSymbol: 'AMEX:SPY', name: 'SPDR S&P 500 ETF', sector: 'ETF / Index', assetType: 'etf', basePrice: 590, vol: 0.01, desc: 'Die 500 größten US-Unternehmen — Klassiker als Benchmark.' },
  { symbol: 'QQQ', tvSymbol: 'NASDAQ:QQQ', name: 'Invesco Nasdaq 100 ETF', sector: 'ETF / Index', assetType: 'etf', basePrice: 505, vol: 0.014, desc: 'Die 100 größten Nasdaq-Werte mit starkem Tech-Fokus.' },
  { symbol: 'GLD', tvSymbol: 'AMEX:GLD', name: 'SPDR Gold Shares ETF', sector: 'Rohstoffe', assetType: 'etf', basePrice: 245, vol: 0.008, desc: 'Physisch besichertes Gold als Krisen- & Inflationspuffer.' },
  { symbol: 'BTC-USD', tvSymbol: 'BINANCE:BTCUSDT', name: 'Bitcoin', sector: 'Krypto', assetType: 'crypto', basePrice: 92_000, vol: 0.038, desc: 'Kryptowährung — handelt 24/7 mit extremen Ausschlägen.' },
];

export type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type Quote = {
  symbol: string;
  price: number;
  prevClose: number;
  change: number;
  changePct: number;
  currency: string;
  marketState: 'REGULAR' | 'CLOSED' | 'PRE' | 'POST' | 'SIM';
  source: 'yahoo' | 'finnhub' | 'sim';
  updatedAt: number;
};

export type LiveRange = '1d' | '5d' | '1mo' | '3mo' | '1y';

export type SymbolSearchHit = {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: AssetSector;
  assetType: AssetKind;
  exchange: string;
};

const ROUND2 = (n: number) => Math.round(n * 100) / 100;

export function getAssetMeta(symbol: string): MarketAsset {
  return (
    DEFAULT_ASSETS.find((a) => a.symbol === symbol) ?? {
      symbol,
      tvSymbol: symbol.endsWith('.SW')
        ? `SIX:${symbol.replace('.SW', '')}`
        : symbol.endsWith('.DE')
          ? `XETR:${symbol.replace('.DE', '')}`
          : symbol.endsWith('-USD')
            ? `BINANCE:${symbol.replace('-USD', 'USDT')}`
            : symbol,
      name: symbol,
      sector: 'Sonstige',
      assetType: symbol.endsWith('-USD') ? 'crypto' : 'stock',
      basePrice: 100,
      vol: 0.018,
      desc: 'Benutzerdefiniertes Wertpapier aus der Live-Suche.',
    }
  );
}

// ---------- Live market fetching (Tauri netFetch / Dev proxy / optional Finnhub) ----------
const RANGE_SPEC: Record<LiveRange, { interval: string; ttlMs: number }> = {
  '1d': { interval: '5m', ttlMs: 25_000 },
  '5d': { interval: '30m', ttlMs: 45_000 },
  '1mo': { interval: '1d', ttlMs: 120_000 },
  '3mo': { interval: '1d', ttlMs: 180_000 },
  '1y': { interval: '1wk', ttlMs: 300_000 },
};

const chartCache = new Map<string, { at: number; data: { quote: Quote; candles: Candle[] } }>();

export function canFetchYahooDirectly(): boolean {
  return inTauri || Boolean(import.meta.env?.DEV);
}

async function yahooFetch(path: string, timeoutMs = 8000): Promise<Response | null> {
  if (!inTauri && !import.meta.env?.DEV) return null;
  const url = inTauri ? `https://query1.finance.yahoo.com${path}` : `/api/market${path}`;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : undefined;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : undefined;
  try {
    const res = await (inTauri ? netFetch(url, { signal: ctrl?.signal }) : fetch(url, { signal: ctrl?.signal }));
    return res.ok ? res : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchLiveChart(
  symbol: string,
  range: LiveRange = '1mo',
  finnhubKey?: string,
): Promise<{ quote: Quote; candles: Candle[] } | null> {
  const key = `${symbol}|${range}`;
  const spec = RANGE_SPEC[range];
  const cached = chartCache.get(key);
  if (cached && Date.now() - cached.at < spec.ttlMs) return cached.data;

  const res = await yahooFetch(
    `/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${spec.interval}`,
  );
  if (res) {
    try {
      const json = (await res.json()) as {
        chart?: {
          result?: Array<{
            meta?: {
              regularMarketPrice?: number;
              chartPreviousClose?: number;
              previousClose?: number;
              currency?: string;
              marketState?: string;
            };
            timestamp?: number[];
            indicators?: {
              quote?: Array<{
                open?: Array<number | null>;
                high?: Array<number | null>;
                low?: Array<number | null>;
                close?: Array<number | null>;
                volume?: Array<number | null>;
              }>;
            };
          }>;
        };
      };
      const r = json.chart?.result?.[0];
      if (r?.meta) {
        const ts = r.timestamp ?? [];
        const q = r.indicators?.quote?.[0];
        const candles: Candle[] = [];
        for (let i = 0; i < ts.length; i++) {
          const o = q?.open?.[i];
          const h = q?.high?.[i];
          const l = q?.low?.[i];
          const c = q?.close?.[i];
          if (
            typeof o === 'number' &&
            typeof h === 'number' &&
            typeof l === 'number' &&
            typeof c === 'number' &&
            Number.isFinite(c) &&
            c > 0
          ) {
            candles.push({
              time: ts[i] * 1000,
              open: ROUND2(o),
              high: ROUND2(h),
              low: ROUND2(l),
              close: ROUND2(c),
              volume: Math.max(0, Math.round(q?.volume?.[i] ?? 0)),
            });
          }
        }
        const price = ROUND2(r.meta.regularMarketPrice ?? candles[candles.length - 1]?.close ?? 0);
        const prev = ROUND2(r.meta.previousClose ?? r.meta.chartPreviousClose ?? candles[0]?.open ?? price);
        if (price > 0) {
          const rawState = (r.meta.marketState ?? 'CLOSED').toUpperCase();
          const marketState: Quote['marketState'] =
            rawState === 'REGULAR' || rawState === 'PRE' || rawState === 'POST' ? rawState : 'CLOSED';
          const out = {
            quote: {
              symbol,
              price,
              prevClose: prev,
              change: ROUND2(price - prev),
              changePct: prev > 0 ? ROUND2(((price - prev) / prev) * 100) : 0,
              currency: r.meta.currency ?? 'USD',
              marketState,
              source: 'yahoo' as const,
              updatedAt: Date.now(),
            },
            candles,
          };
          chartCache.set(key, { at: Date.now(), data: out });
          return out;
        }
      }
    } catch {
      /* fall through */
    }
  }

  // Optional static-web fallback via Finnhub (CORS-friendly) if user supplied a free key
  if (finnhubKey && finnhubKey.trim()) {
    try {
      const fRes = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(finnhubKey.trim())}`,
      );
      if (fRes.ok) {
        const q = (await fRes.json()) as { c?: number; pc?: number; d?: number; dp?: number };
        if (typeof q.c === 'number' && q.c > 0) {
          const prev = typeof q.pc === 'number' && q.pc > 0 ? ROUND2(q.pc) : ROUND2(q.c);
          const price = ROUND2(q.c);
          const out = {
            quote: {
              symbol,
              price,
              prevClose: prev,
              change: ROUND2(q.d ?? price - prev),
              changePct: ROUND2(q.dp ?? (prev > 0 ? ((price - prev) / prev) * 100 : 0)),
              currency: symbol.endsWith('.SW') ? 'CHF' : symbol.endsWith('.DE') ? 'EUR' : 'USD',
              marketState: 'REGULAR' as const,
              source: 'finnhub' as const,
              updatedAt: Date.now(),
            },
            candles: [],
          };
          chartCache.set(key, { at: Date.now(), data: out });
          return out;
        }
      }
    } catch {
      /* offline */
    }
  }

  return null;
}

export async function searchLiveSymbols(query: string): Promise<SymbolSearchHit[]> {
  const q = query.trim();
  if (!q) {
    return DEFAULT_ASSETS.map((a) => ({
      symbol: a.symbol,
      tvSymbol: a.tvSymbol,
      name: a.name,
      sector: a.sector,
      assetType: a.assetType,
      exchange: a.tvSymbol.split(':')[0] ?? 'Börse',
    }));
  }

  const localHits: SymbolSearchHit[] = DEFAULT_ASSETS.filter(
    (a) => a.symbol.toLowerCase().includes(q.toLowerCase()) || a.name.toLowerCase().includes(q.toLowerCase()),
  ).map((a) => ({
    symbol: a.symbol,
    tvSymbol: a.tvSymbol,
    name: a.name,
    sector: a.sector,
    assetType: a.assetType,
    exchange: a.tvSymbol.split(':')[0] ?? 'Börse',
  }));

  const res = await yahooFetch(`/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0`, 5000);
  if (!res) return localHits;
  try {
    const json = (await res.json()) as {
      quotes?: Array<{
        symbol?: string;
        shortname?: string;
        longname?: string;
        quoteType?: string;
        exchDisp?: string;
      }>;
    };
    const seen = new Set<string>();
    const hits: SymbolSearchHit[] = [];
    for (const item of json.quotes ?? []) {
      const sym = item.symbol?.trim();
      if (!sym || seen.has(sym)) continue;
      if (item.quoteType && !['EQUITY', 'ETF', 'CRYPTOCURRENCY', 'INDEX'].includes(item.quoteType)) continue;
      seen.add(sym);
      const known = DEFAULT_ASSETS.find((a) => a.symbol === sym);
      hits.push({
        symbol: sym,
        tvSymbol: known?.tvSymbol ?? getAssetMeta(sym).tvSymbol,
        name: known?.name ?? item.shortname ?? item.longname ?? sym,
        sector: known?.sector ?? (item.quoteType === 'ETF' ? 'ETF / Index' : item.quoteType === 'CRYPTOCURRENCY' ? 'Krypto' : 'Sonstige'),
        assetType: known?.assetType ?? (item.quoteType === 'ETF' ? 'etf' : item.quoteType === 'CRYPTOCURRENCY' ? 'crypto' : 'stock'),
        exchange: item.exchDisp ?? (known?.tvSymbol.split(':')[0] ?? 'Börse'),
      });
    }
    return hits.length ? hits : localHits;
  } catch {
    return localHits;
  }
}

// ---------- Offline Training Scenario Engine (deterministic & 100% offline) ----------
export type SimScenarioId = 'bull' | 'earnings' | 'crash' | 'sideways';

export type SimNews = {
  step: number;
  headline: string;
  impact: string;
  sector?: AssetSector;
  shock: number;
};

export type SimScenario = {
  id: SimScenarioId;
  label: string;
  desc: string;
  drift: number;
  volScale: number;
  news: SimNews[];
};

export const SIM_SCENARIOS: SimScenario[] = [
  {
    id: 'bull',
    label: 'Ruhiger Aufwärtstrend',
    desc: 'Freundlicher Markt mit gesunden Rücksetzern — ideal für Einsteiger & ETF-Strategien.',
    drift: 0.0018,
    volScale: 0.85,
    news: [
      { step: 45, headline: 'Solide Wirtschaftsdaten in den USA & Europa', impact: 'Breite Nachfrage stützt Aktien & Indizes.', shock: 0.015 },
      { step: 54, headline: 'Tech-Konzerne melden steigende Cloud-Umsätze', impact: 'Tech-Sektor legt spürbar zu.', sector: 'Tech', shock: 0.028 },
      { step: 64, headline: 'Kurze Gewinnmitnahmen nach Rekordhoch', impact: 'Gesunder Rücksetzer — Chance für Limit-Orders.', shock: -0.014 },
    ],
  },
  {
    id: 'earnings',
    label: 'Tech-Quartalszahlen',
    desc: 'Starke Schwankungen rund um Bilanz-Meldungen — ideal zum Testen von Limit-Orders.',
    drift: 0.0008,
    volScale: 1.55,
    news: [
      { step: 44, headline: 'NVIDIA übertrifft Erwartungen deutlich', impact: 'Halbleiter & Tech springen stark nach oben.', sector: 'Tech', shock: 0.055 },
      { step: 52, headline: 'Ausblick einzelner Tech-Firmen vorsichtiger', impact: 'Volatilität steigt, Tech korrigiert.', sector: 'Tech', shock: -0.045 },
      { step: 60, headline: 'Defensive Werte & Gold gefragt', impact: 'Umschichtung in Schweiz/Europa und Rohstoffe.', sector: 'Schweiz & Europa', shock: 0.025 },
    ],
  },
  {
    id: 'crash',
    label: 'Zinsschock & Crash',
    desc: 'Plötzlicher Markteinbruch mit anschließender Erholung — teste Stop-Loss & Nerven.',
    drift: -0.0005,
    volScale: 1.45,
    news: [
      { step: 43, headline: 'Unerwartet hohe Inflation schockt die Märkte', impact: 'Zinsangst drückt Wachstumsaktien stark ins Minus.', sector: 'Tech', shock: -0.065 },
      { step: 48, headline: 'Breiter Abverkauf: Panik an den Börsen', impact: 'Aktien fallen weiter — Gold hält sich stabil.', shock: -0.05 },
      { step: 55, headline: 'Notenbank signalisiert Beruhigung', impact: 'Bodenbildung setzt ein — erste Käufer kehren zurück.', shock: 0.042 },
      { step: 63, headline: 'Starke Gegenbewegung nach Übertreibung', impact: 'Qualitätsaktien und ETFs erholen sich deutlich.', shock: 0.038 },
    ],
  },
  {
    id: 'sideways',
    label: 'Seitwärtsmarkt',
    desc: 'Kurse pendeln in einer Spanne — ideal, um günstig per Limit zu kaufen & Gewinne mitzunehmen.',
    drift: 0.0002,
    volScale: 1.0,
    news: [
      { step: 46, headline: 'Ruhige Handelswoche ohne große Impulse', impact: 'Märkte testen obere Widerstandszone.', shock: 0.012 },
      { step: 54, headline: 'Leichte Skepsis vor Konjunkturbericht', impact: 'Kurse geben innerhalb der Spanne wieder nach.', shock: -0.015 },
    ],
  },
];

export type SimMarketState = {
  scenarioId: SimScenarioId;
  step: number;
  seed: number;
  candles: Record<string, Candle[]>;
  openPrices: Record<string, number>;
  feedNews: SimNews[];
};

/** Fast seeded PRNG (Mulberry32) for reproducible offline scenarios & unit tests. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function nextGaussian(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function buildBar(prevClose: number, basePrice: number, vol: number, drift: number, shock: number, rng: () => number, time: number): Candle {
  // Subtle mean-reversion keeps prices plausible over long runs
  const meanPull = Math.log(basePrice / Math.max(0.5, prevClose)) * 0.03;
  const ret = drift + meanPull + shock + vol * nextGaussian(rng);
  const clampedRet = Math.max(-0.22, Math.min(0.22, ret));
  const open = prevClose;
  const close = Math.max(0.5, ROUND2(open * Math.exp(clampedRet)));
  const wickUp = Math.abs(nextGaussian(rng)) * vol * 0.65;
  const wickDown = Math.abs(nextGaussian(rng)) * vol * 0.65;
  const high = ROUND2(Math.max(open, close) * (1 + wickUp));
  const low = Math.max(0.5, ROUND2(Math.min(open, close) * (1 - wickDown)));
  const volume = Math.round((50_000 + rng() * 180_000) * (1 + Math.abs(clampedRet) * 14));
  return { time, open, high, low, close, volume };
}

export function createSimState(scenarioId: SimScenarioId = 'bull', seed = 1337, startTime = Date.now() - 40 * 86_400_000): SimMarketState {
  const scenario = SIM_SCENARIOS.find((s) => s.id === scenarioId) ?? SIM_SCENARIOS[0];
  let curSeed = seed;
  const candles: Record<string, Candle[]> = {};
  const openPrices: Record<string, number> = {};

  for (const asset of DEFAULT_ASSETS) {
    const rng = mulberry32(++curSeed * 977);
    const list: Candle[] = [];
    let px = asset.basePrice;
    for (let i = 0; i < 40; i++) {
      const bar = buildBar(px, asset.basePrice, asset.vol * 0.85, 0.0005, 0, rng, startTime + i * 86_400_000);
      list.push(bar);
      px = bar.close;
    }
    candles[asset.symbol] = list;
    openPrices[asset.symbol] = list[0]?.close ?? asset.basePrice;
  }

  return {
    scenarioId: scenario.id,
    step: 40,
    seed: curSeed,
    candles,
    openPrices,
    feedNews: [],
  };
}

export function stepSimulatedMarket(sim: SimMarketState): SimMarketState {
  const scenario = SIM_SCENARIOS.find((s) => s.id === sim.scenarioId) ?? SIM_SCENARIOS[0];
  const nextStep = sim.step + 1;
  const hitNews = scenario.news.filter((n) => n.step === nextStep);
  const nextCandles: Record<string, Candle[]> = {};
  let curSeed = sim.seed + nextStep * 31;

  for (const asset of DEFAULT_ASSETS) {
    const prevList = sim.candles[asset.symbol] ?? [];
    const last = prevList[prevList.length - 1];
    const prevClose = last?.close ?? asset.basePrice;
    const prevTime = last?.time ?? Date.now();
    const rng = mulberry32(++curSeed);

    let shock = 0;
    for (const n of hitNews) {
      if (!n.sector || n.sector === asset.sector) shock += n.shock;
      else if (asset.sector === 'ETF / Index') shock += n.shock * 0.45;
      else if (asset.symbol === 'GLD') shock -= n.shock * 0.35; // Gold moves inversely in risk-off shocks
    }

    const bar = buildBar(
      prevClose,
      asset.basePrice,
      asset.vol * scenario.volScale,
      scenario.drift,
      shock,
      rng,
      prevTime + 86_400_000,
    );
    nextCandles[asset.symbol] = [...prevList.slice(-119), bar];
  }

  return {
    ...sim,
    step: nextStep,
    seed: curSeed,
    candles: nextCandles,
    feedNews: hitNews.length ? [...hitNews, ...sim.feedNews].slice(0, 12) : sim.feedNews,
  };
}

export function extractSimQuotes(sim: SimMarketState, now = Date.now()): Record<string, Quote> {
  const out: Record<string, Quote> = {};
  for (const asset of DEFAULT_ASSETS) {
    const list = sim.candles[asset.symbol] ?? [];
    const last = list[list.length - 1];
    const prev = list[list.length - 2] ?? last;
    const price = last?.close ?? asset.basePrice;
    const prevClose = prev?.close ?? price;
    out[asset.symbol] = {
      symbol: asset.symbol,
      price,
      prevClose,
      change: ROUND2(price - prevClose),
      changePct: prevClose > 0 ? ROUND2(((price - prevClose) / prevClose) * 100) : 0,
      currency: asset.symbol.endsWith('.SW') ? 'CHF' : asset.symbol.endsWith('.DE') ? 'EUR' : 'USD',
      marketState: 'SIM',
      source: 'sim',
      updatedAt: now,
    };
  }
  return out;
}
