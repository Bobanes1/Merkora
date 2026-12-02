import { uid } from './util';

export type TradingCurrency = 'CHF' | 'EUR' | 'USD';

export type AssetSector =
  | 'Tech'
  | 'Schweiz & Europa'
  | 'ETF / Index'
  | 'Rohstoffe'
  | 'Krypto'
  | 'Sonstige';

export type AssetKind = 'stock' | 'etf' | 'crypto';

export type TradingPosition = {
  symbol: string;
  name: string;
  shares: number;
  avgPrice: number;
  sector: AssetSector;
  assetType: AssetKind;
};

export type PendingOrder = {
  id: string;
  symbol: string;
  name: string;
  sector: AssetSector;
  assetType: AssetKind;
  side: 'buy' | 'sell';
  type: 'limit' | 'stop_loss';
  shares: number;
  triggerPrice: number;
  createdAt: number;
  note?: string;
};

export type TradeRecord = {
  id: string;
  at: number;
  symbol: string;
  name: string;
  side: 'buy' | 'sell';
  orderType: 'market' | 'limit' | 'stop_loss';
  shares: number;
  price: number;
  fee: number;
  total: number;
  realizedPnl?: number;
  note?: string;
  mode: 'live' | 'sim';
};

export type EquityPoint = { at: number; value: number };

export type TradingState = {
  currency: TradingCurrency;
  startingCash: number;
  cash: number;
  realisticFees: boolean;
  finnhubKey?: string;
  positions: Record<string, TradingPosition>;
  pendingOrders: PendingOrder[];
  trades: TradeRecord[];
  equityHistory: EquityPoint[];
  completedLessons: string[];
  completedMissions: string[];
  watchlist: string[];
  updatedAt: number;
};

export type OrderRequest = {
  symbol: string;
  name: string;
  sector: AssetSector;
  assetType: AssetKind;
  side: 'buy' | 'sell';
  shares: number;
  note?: string;
  mode: 'live' | 'sim';
};

export type PendingOrderRequest = Omit<PendingOrder, 'id' | 'createdAt'>;

export const DEFAULT_WATCHLIST = [
  'AAPL',
  'NVDA',
  'MSFT',
  'NESN.SW',
  'SAP.DE',
  'URTH',
  'SPY',
  'GLD',
  'BTC-USD',
];

const round2 = (n: number) => Math.round(n * 100) / 100;
const round4 = (n: number) => Math.round(n * 10_000) / 10_000;

export function createInitialTradingState(
  currency: TradingCurrency = 'CHF',
  startingCash = 10_000,
  now = Date.now(),
): TradingState {
  const cash = Math.max(100, round2(startingCash));
  return {
    currency,
    startingCash: cash,
    cash,
    realisticFees: false,
    positions: {},
    pendingOrders: [],
    trades: [],
    equityHistory: [{ at: now, value: cash }],
    completedLessons: [],
    completedMissions: [],
    watchlist: [...DEFAULT_WATCHLIST],
    updatedAt: now,
  };
}

/** Ensures deserialized data from storage or cloud sync has valid defaults. */
export function normalizeTradingState(raw: unknown): TradingState {
  const base = createInitialTradingState();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<TradingState>;
  const currency: TradingCurrency = r.currency === 'EUR' || r.currency === 'USD' ? r.currency : 'CHF';
  const startingCash = typeof r.startingCash === 'number' && Number.isFinite(r.startingCash) && r.startingCash > 0 ? round2(r.startingCash) : 10_000;
  const cash = typeof r.cash === 'number' && Number.isFinite(r.cash) && r.cash >= 0 ? round2(r.cash) : startingCash;
  return {
    currency,
    startingCash,
    cash,
    realisticFees: Boolean(r.realisticFees),
    ...(typeof r.finnhubKey === 'string' && r.finnhubKey.trim() ? { finnhubKey: r.finnhubKey.trim() } : {}),
    positions: r.positions && typeof r.positions === 'object' ? r.positions : {},
    pendingOrders: Array.isArray(r.pendingOrders) ? r.pendingOrders : [],
    trades: Array.isArray(r.trades) ? r.trades.slice(0, 250) : [],
    equityHistory: Array.isArray(r.equityHistory) && r.equityHistory.length ? r.equityHistory.slice(-120) : [{ at: Date.now(), value: cash }],
    completedLessons: Array.isArray(r.completedLessons) ? [...new Set(r.completedLessons)] : [],
    completedMissions: Array.isArray(r.completedMissions) ? [...new Set(r.completedMissions)] : [],
    watchlist: Array.isArray(r.watchlist) && r.watchlist.length ? [...new Set(r.watchlist)] : [...DEFAULT_WATCHLIST],
    updatedAt: typeof r.updatedAt === 'number' && Number.isFinite(r.updatedAt) ? r.updatedAt : Date.now(),
  };
}

export function calculateFee(notional: number, realisticFees: boolean): number {
  if (!realisticFees || notional <= 0) return 0;
  return Math.max(1, round2(notional * 0.001));
}

export function applySpread(price: number, side: 'buy' | 'sell', realisticFees: boolean): number {
  if (!realisticFees || price <= 0) return price;
  return round4(price * (side === 'buy' ? 1.0005 : 0.9995));
}

function appendEquity(history: EquityPoint[], equity: number, now: number): EquityPoint[] {
  const rounded = round2(equity);
  const last = history[history.length - 1];
  if (last && now - last.at < 15_000) {
    return [...history.slice(0, -1), { at: now, value: rounded }].slice(-120);
  }
  return [...history, { at: now, value: rounded }].slice(-120);
}

/** Computes portfolio valuation, P&L breakdown, sector weights and diversification score (0-100). */
export function computePortfolioMetrics(state: TradingState, prices: Record<string, number>) {
  let invested = 0;
  let unrealizedPnl = 0;
  let largestVal = 0;
  const sectorValues: Partial<Record<AssetSector, number>> = {};

  for (const pos of Object.values(state.positions)) {
    const px = prices[pos.symbol] && prices[pos.symbol] > 0 ? prices[pos.symbol] : pos.avgPrice;
    const val = pos.shares * px;
    invested += val;
    unrealizedPnl += (px - pos.avgPrice) * pos.shares;
    if (val > largestVal) largestVal = val;
    sectorValues[pos.sector] = (sectorValues[pos.sector] ?? 0) + val;
  }

  const realizedPnl = state.trades.reduce((sum, t) => sum + (t.realizedPnl ?? 0), 0);
  const equity = round2(state.cash + invested);
  const totalPnl = round2(equity - state.startingCash);
  const totalPnlPct = state.startingCash > 0 ? round2((totalPnl / state.startingCash) * 100) : 0;
  const largestPositionPct = equity > 0 ? round2((largestVal / equity) * 100) : 0;

  const sectorWeights = Object.entries(sectorValues)
    .map(([sector, value]) => ({
      sector: sector as AssetSector,
      value: round2(value ?? 0),
      pct: invested > 0 ? round2(((value ?? 0) / invested) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);

  // Diversification score combines position count (HHI) & unique sector coverage
  let diversificationScore = 0;
  const positionsList = Object.values(state.positions);
  if (invested > 0 && positionsList.length > 0) {
    const hhi = positionsList.reduce((sum, pos) => {
      const px = prices[pos.symbol] && prices[pos.symbol] > 0 ? prices[pos.symbol] : pos.avgPrice;
      const w = (pos.shares * px) / invested;
      return sum + w * w;
    }, 0);
    const spreadFactor = Math.max(0, 1 - hhi); // 0 for single stock, approaches 1 as positions balance out
    const sectorBonus = Math.min(1, sectorWeights.length / 4) * 35;
    diversificationScore = Math.min(100, Math.round(spreadFactor * 75 + sectorBonus));
  }

  return {
    equity,
    cash: round2(state.cash),
    invested: round2(invested),
    totalPnl,
    totalPnlPct,
    realizedPnl: round2(realizedPnl),
    unrealizedPnl: round2(unrealizedPnl),
    sectorWeights,
    diversificationScore,
    largestPositionPct,
  };
}

/** Evaluates which practical simulator missions are completed and preserves prior completions. */
export function evaluateMissions(
  state: TradingState,
  prices: Record<string, number>,
  extra?: { playedCrash?: boolean },
): string[] {
  const done = new Set<string>(state.completedMissions);
  if (state.trades.length >= 1) done.add('first_trade');
  if (
    Object.values(state.positions).some((p) => p.assetType === 'etf') ||
    state.trades.some((t) => ['URTH', 'SPY', 'QQQ'].includes(t.symbol))
  ) {
    done.add('first_etf');
  }
  if (
    state.pendingOrders.some((o) => o.type === 'limit') ||
    state.trades.some((t) => t.orderType === 'limit')
  ) {
    done.add('limit_order');
  }
  if (
    state.pendingOrders.some((o) => o.type === 'stop_loss') ||
    state.trades.some((t) => t.orderType === 'stop_loss')
  ) {
    done.add('stop_loss');
  }
  const metrics = computePortfolioMetrics(state, prices);
  if (metrics.sectorWeights.length >= 3) done.add('diversify_3');
  if (
    state.trades.some((t) => (t.note ?? '').trim().length >= 5) ||
    state.pendingOrders.some((o) => (o.note ?? '').trim().length >= 5)
  ) {
    done.add('journal_note');
  }
  if (extra?.playedCrash) done.add('crash_drill');
  return [...done];
}

/** Executes a buy or sell immediately at the given market price (with optional spread & fee). */
export function executeMarketOrder(
  state: TradingState,
  req: OrderRequest,
  marketPrice: number,
  now = Date.now(),
  orderType: TradeRecord['orderType'] = 'market',
  pricesSnapshot: Record<string, number> = {},
): { ok: true; state: TradingState; trade: TradeRecord } | { ok: false; error: string } {
  const shares = round4(req.shares);
  if (!Number.isFinite(shares) || shares <= 0) return { ok: false, error: 'Bitte eine gültige Stückzahl > 0 eingeben.' };
  if (!Number.isFinite(marketPrice) || marketPrice <= 0) return { ok: false, error: 'Kein gültiger Kurs verfügbar.' };

  const execPrice = applySpread(marketPrice, req.side, state.realisticFees);
  const gross = round2(shares * execPrice);
  const fee = calculateFee(gross, state.realisticFees);
  const note = req.note?.trim() ? req.note.trim() : undefined;

  if (req.side === 'buy') {
    const totalCost = round2(gross + fee);
    if (totalCost > state.cash + 0.005) {
      return {
        ok: false,
        error: `Zu wenig Bargeld (${state.cash.toFixed(2)} ${state.currency} verfügbar, benötigt: ${totalCost.toFixed(2)}).`,
      };
    }
    const prev = state.positions[req.symbol];
    const nextShares = round4((prev?.shares ?? 0) + shares);
    const nextAvg = prev
      ? round4((prev.shares * prev.avgPrice + shares * execPrice) / nextShares)
      : execPrice;
    const nextPositions: Record<string, TradingPosition> = {
      ...state.positions,
      [req.symbol]: {
        symbol: req.symbol,
        name: req.name,
        shares: nextShares,
        avgPrice: nextAvg,
        sector: req.sector,
        assetType: req.assetType,
      },
    };
    const trade: TradeRecord = {
      id: uid(),
      at: now,
      symbol: req.symbol,
      name: req.name,
      side: 'buy',
      orderType,
      shares,
      price: execPrice,
      fee,
      total: totalCost,
      ...(note ? { note } : {}),
      mode: req.mode,
    };
    const nextCash = Math.max(0, round2(state.cash - totalCost));
    const draft: TradingState = {
      ...state,
      cash: nextCash,
      positions: nextPositions,
      trades: [trade, ...state.trades].slice(0, 250),
      updatedAt: now,
    };
    const mergedPrices = { ...pricesSnapshot, [req.symbol]: marketPrice };
    const equity = computePortfolioMetrics(draft, mergedPrices).equity;
    const completedMissions = evaluateMissions(draft, mergedPrices);
    return {
      ok: true,
      state: {
        ...draft,
        equityHistory: appendEquity(draft.equityHistory, equity, now),
        completedMissions,
      },
      trade,
    };
  }

  const existing = state.positions[req.symbol];
  if (!existing || existing.shares + 1e-6 < shares) {
    return { ok: false, error: 'Nicht genügend Anteile im Depot für diesen Verkauf.' };
  }
  const actualShares = Math.min(existing.shares, shares);
  const actualGross = round2(actualShares * execPrice);
  const actualFee = calculateFee(actualGross, state.realisticFees);
  const proceeds = Math.max(0, round2(actualGross - actualFee));
  const realizedPnl = round2((execPrice - existing.avgPrice) * actualShares - actualFee);

  const remainingShares = round4(existing.shares - actualShares);
  const nextPositions = { ...state.positions };
  if (remainingShares <= 1e-6) {
    delete nextPositions[req.symbol];
  } else {
    nextPositions[req.symbol] = { ...existing, shares: remainingShares };
  }

  const trade: TradeRecord = {
    id: uid(),
    at: now,
    symbol: req.symbol,
    name: req.name,
    side: 'sell',
    orderType,
    shares: actualShares,
    price: execPrice,
    fee: actualFee,
    total: proceeds,
    realizedPnl,
    ...(note ? { note } : {}),
    mode: req.mode,
  };
  const draft: TradingState = {
    ...state,
    cash: round2(state.cash + proceeds),
    positions: nextPositions,
    trades: [trade, ...state.trades].slice(0, 250),
    updatedAt: now,
  };
  const mergedPrices = { ...pricesSnapshot, [req.symbol]: marketPrice };
  const equity = computePortfolioMetrics(draft, mergedPrices).equity;
  const completedMissions = evaluateMissions(draft, mergedPrices);
  return {
    ok: true,
    state: {
      ...draft,
      equityHistory: appendEquity(draft.equityHistory, equity, now),
      completedMissions,
    },
    trade,
  };
}

/** Places a deferred Limit or Stop-Loss order after validating funds or holdings. */
export function placePendingOrder(
  state: TradingState,
  req: PendingOrderRequest,
  now = Date.now(),
  pricesSnapshot: Record<string, number> = {},
): { ok: true; state: TradingState; order: PendingOrder } | { ok: false; error: string } {
  const shares = round4(req.shares);
  const triggerPrice = round4(req.triggerPrice);
  if (!Number.isFinite(shares) || shares <= 0) return { ok: false, error: 'Stückzahl muss größer als 0 sein.' };
  if (!Number.isFinite(triggerPrice) || triggerPrice <= 0) return { ok: false, error: 'Zielkurs muss größer als 0 sein.' };
  if (req.type === 'stop_loss' && req.side !== 'sell') {
    return { ok: false, error: 'Stop-Loss gilt nur für Verkaufs-Absicherungen.' };
  }
  if (req.side === 'buy') {
    const estCost = round2(shares * triggerPrice + calculateFee(shares * triggerPrice, state.realisticFees));
    if (estCost > state.cash + 0.005) {
      return { ok: false, error: 'Bargeld reicht für diesen Limit-Kauf nicht aus.' };
    }
  } else {
    const pos = state.positions[req.symbol];
    if (!pos || pos.shares + 1e-6 < shares) {
      return { ok: false, error: 'Für diese Verkaufs-Order hast du zu wenige Anteile im Depot.' };
    }
  }

  const order: PendingOrder = {
    ...req,
    shares,
    triggerPrice,
    id: uid(),
    createdAt: now,
    ...(req.note?.trim() ? { note: req.note.trim() } : {}),
  };
  const draft: TradingState = {
    ...state,
    pendingOrders: [order, ...state.pendingOrders],
    updatedAt: now,
  };
  return {
    ok: true,
    order,
    state: { ...draft, completedMissions: evaluateMissions(draft, pricesSnapshot) },
  };
}

export function cancelPendingOrder(state: TradingState, orderId: string, now = Date.now()): TradingState {
  return {
    ...state,
    pendingOrders: state.pendingOrders.filter((o) => o.id !== orderId),
    updatedAt: now,
  };
}

/** Checks open Limit and Stop-Loss orders against live/simulated prices and fills triggered ones. */
export function processPriceTick(
  state: TradingState,
  prices: Record<string, number>,
  mode: 'live' | 'sim',
  now = Date.now(),
): { state: TradingState; executed: TradeRecord[] } {
  if (!state.pendingOrders.length) return { state, executed: [] };
  let cur = state;
  const executed: TradeRecord[] = [];
  const remaining: PendingOrder[] = [];

  for (const order of state.pendingOrders) {
    const px = prices[order.symbol];
    if (!px || !Number.isFinite(px) || px <= 0) {
      remaining.push(order);
      continue;
    }
    const triggered =
      (order.side === 'buy' && order.type === 'limit' && px <= order.triggerPrice) ||
      (order.side === 'sell' && order.type === 'limit' && px >= order.triggerPrice) ||
      (order.side === 'sell' && order.type === 'stop_loss' && px <= order.triggerPrice);

    if (!triggered) {
      remaining.push(order);
      continue;
    }

    const res = executeMarketOrder(
      cur,
      {
        symbol: order.symbol,
        name: order.name,
        sector: order.sector,
        assetType: order.assetType,
        side: order.side,
        shares: order.shares,
        note: order.note,
        mode,
      },
      px,
      now,
      order.type,
      prices,
    );
    if (res.ok) {
      cur = res.state;
      executed.push(res.trade);
    }
    // If invalid on trigger (e.g. cash spent elsewhere or position already sold), drop stale order
  }

  if (!executed.length && remaining.length === state.pendingOrders.length) {
    return { state, executed: [] };
  }

  return {
    state: {
      ...cur,
      pendingOrders: remaining,
      completedMissions: evaluateMissions({ ...cur, pendingOrders: remaining }, prices),
      updatedAt: now,
    },
    executed,
  };
}
