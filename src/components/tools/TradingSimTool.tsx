import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DEFAULT_ASSETS,
  SIM_SCENARIOS,
  canFetchYahooDirectly,
  createSimState,
  extractSimQuotes,
  fetchLiveChart,
  getAssetMeta,
  searchLiveSymbols,
  stepSimulatedMarket,
  type Candle,
  type LiveRange,
  type Quote,
  type SimMarketState,
  type SimScenarioId,
  type SymbolSearchHit,
} from '../../lib/marketFeed';
import {
  addCards,
  addCourse,
  addDeck,
  deckUrl,
  getState,
  setTradingState,
  useData,
} from '../../lib/store';
import {
  ACADEMY_FLASHCARDS,
  ACADEMY_LESSONS,
  TRADING_MISSIONS,
  type AcademyLesson,
} from '../../lib/tradingAcademy';
import {
  applySpread,
  calculateFee,
  cancelPendingOrder,
  computePortfolioMetrics,
  createInitialTradingState,
  evaluateMissions,
  executeMarketOrder,
  placePendingOrder,
  processPriceTick,
  type TradingCurrency,
  type TradingState,
} from '../../lib/tradingEngine';
import {
  IconBulb,
  IconChart,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconFlame,
  IconPause,
  IconPlay,
  IconRefresh,
  IconSearch,
  IconSparkle,
  IconTrash,
  IconTrend,
  IconTrophy,
} from '../Icons';
import { EmptyState } from '../EmptyState';
import { Markdown } from '../Markdown';
import { MerkoraCandleChart } from './MerkoraCandleChart';
import { TradingViewWidget } from './TradingViewWidget';

type MainTab = 'trade' | 'portfolio' | 'academy';
type MarketMode = 'live' | 'sim';
type ChartKind = 'tv' | 'merkora';
type SimSpeed = 0 | 1 | 5 | 20;

const CURRENCY_SYM: Record<TradingCurrency, string> = {
  CHF: 'CHF',
  EUR: '€',
  USD: '$',
};

const fmtMoney = (n: number, cur: string) =>
  `${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur}`;

const fmtPct = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)} %`;

const SPEED_MS: Record<Exclude<SimSpeed, 0>, number> = {
  1: 2200,
  5: 700,
  20: 250,
};

const RANGES: { id: LiveRange; label: string; tv: '15' | '60' | 'D' | 'W' }[] = [
  { id: '1d', label: '1T', tv: '15' },
  { id: '5d', label: '5T', tv: '60' },
  { id: '1mo', label: '1M', tv: 'D' },
  { id: '3mo', label: '3M', tv: 'D' },
  { id: '1y', label: '1J', tv: 'W' },
];

/** Small inline SVG equity performance curve compared to starting capital. */
function EquityCurve({
  points,
  baseline,
  currency,
}: {
  points: { at: number; value: number }[];
  baseline: number;
  currency: TradingCurrency;
}) {
  if (points.length < 2) {
    return (
      <div className="ts-eq-empty muted small">
        Sobald du erste Trades ausführst, erscheint hier deine Depot-Wertentwicklung gegenüber{' '}
        {fmtMoney(baseline, currency)}.
      </div>
    );
  }
  const vals = points.map((p) => p.value);
  const min = Math.min(baseline, ...vals);
  const max = Math.max(baseline, ...vals);
  const pad = Math.max(20, (max - min) * 0.14);
  const lo = min - pad;
  const hi = max + pad;
  const w = 520;
  const h = 136;
  const xOf = (i: number) => 12 + (i / (points.length - 1)) * (w - 24);
  const yOf = (v: number) => 12 + ((hi - v) / Math.max(1, hi - lo)) * (h - 24);
  const poly = points.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.value).toFixed(1)}`).join(' ');
  const latest = points[points.length - 1].value;
  const up = latest >= baseline;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="ts-eq-svg" role="img" aria-label="Depotwert-Verlauf">
      <line x1={12} y1={yOf(baseline)} x2={w - 12} y2={yOf(baseline)} className="ts-eq-base" />
      <polyline points={poly} fill="none" className={up ? 'ts-eq-line up' : 'ts-eq-line down'} />
      <circle
        cx={xOf(points.length - 1)}
        cy={yOf(latest)}
        r={4}
        className={up ? 'ts-eq-dot up' : 'ts-eq-dot down'}
      />
    </svg>
  );
}

/** Interactive Bid/Ask spread mini orderbook embedded inside Academy lesson #2. */
function MiniOrderbookDemo() {
  const [size, setSize] = useState(10);
  const asks = [
    { px: 225.45, vol: 40 },
    { px: 225.25, vol: 24 },
    { px: 225.10, vol: 12 },
  ];
  const bids = [
    { px: 225.00, vol: 18 },
    { px: 224.85, vol: 32 },
    { px: 224.60, vol: 55 },
  ];
  const spread = +(asks[2].px - bids[0].px).toFixed(2);
  const fillPx = size <= 12 ? 225.10 : 225.25;

  return (
    <div className="ts-orderbook-demo">
      <div className="ts-ob-head">
        <b>Interaktives Mini-Orderbuch (Beispiel)</b>
        <span className="ts-pill muted">Spread: {spread.toFixed(2)} $</span>
      </div>
      <div className="ts-ob-grid">
        <div className="ts-ob-side">
          <small className="ts-up">Käufer (Bid)</small>
          {bids.map((b) => (
            <div key={b.px} className="ts-ob-row bid">
              <span>{b.px.toFixed(2)} $</span>
              <span className="muted">{b.vol} Stk.</span>
            </div>
          ))}
        </div>
        <div className="ts-ob-side">
          <small className="ts-down">Verkäufer (Ask)</small>
          {asks.map((a) => (
            <div key={a.px} className="ts-ob-row ask">
              <span>{a.px.toFixed(2)} $</span>
              <span className="muted">{a.vol} Stk.</span>
            </div>
          ))}
        </div>
      </div>
      <div className="ts-ob-sim">
        <label className="small">
          Test-Kaufgröße (Market): <b>{size} Stück</b>
        </label>
        <input
          type="range"
          min={2}
          max={25}
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
        />
        <p className="muted small" style={{ margin: 0 }}>
          {size <= 12
            ? `Alle ${size} Stück passen ins erste Ask-Paket → Ø-Ausführung bei ${fillPx.toFixed(2)} $.`
            : `${size} Stück schöpfen das erste Ask-Paket (12 Stk.) leer und greifen ins nächste bei 225.25 $ → kleine Aufträge sind oft günstiger!`}
        </p>
      </div>
    </div>
  );
}

/** Merkora Börsen- & Trading-Simulator: Real market quotes + TradingView + Offline training scenarios + Academy. */
export function TradingSimTool() {
  const data = useData();
  const trading: TradingState = useMemo(
    () => data.trading ?? createInitialTradingState(),
    [data.trading],
  );
  const curLabel = CURRENCY_SYM[trading.currency];

  const [tab, setTab] = useState<MainTab>('trade');
  const [mode, setMode] = useState<MarketMode>(() =>
    canFetchYahooDirectly() || trading.finnhubKey ? 'live' : 'sim',
  );
  const [chartKind, setChartKind] = useState<ChartKind>(() =>
    canFetchYahooDirectly() ? 'tv' : 'merkora',
  );
  const [selectedSymbol, setSelectedSymbol] = useState<string>(
    trading.watchlist[0] ?? 'AAPL',
  );
  const [liveRange, setLiveRange] = useState<LiveRange>('1mo');
  const [showSma, setShowSma] = useState(true);

  // Live quotes + candles state
  const [liveQuotes, setLiveQuotes] = useState<Record<string, Quote>>({});
  const [liveCandles, setLiveCandles] = useState<Record<string, Candle[]>>({});
  const [liveBusy, setLiveBusy] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  // Watchlist search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHits, setSearchHits] = useState<SymbolSearchHit[]>([]);
  const [customAssets, setCustomAssets] = useState<Record<string, SymbolSearchHit>>({});

  // Offline scenario state
  const [scenarioId, setScenarioId] = useState<SimScenarioId>('bull');
  const [simSpeed, setSimSpeed] = useState<SimSpeed>(1);
  const [simState, setSimState] = useState<SimMarketState>(() => createSimState('bull', 1337));
  const [playedCrash, setPlayedCrash] = useState(false);

  // Order ticket state
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'market' | 'limit' | 'stop_loss'>('market');
  const [sharesInput, setSharesInput] = useState('5');
  const [triggerInput, setTriggerInput] = useState('');
  const [tradeNote, setTradeNote] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Portfolio settings & reset confirm
  const [resetOpen, setResetOpen] = useState(false);
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [resetCur, setResetCur] = useState<TradingCurrency>(trading.currency);
  const [resetCash, setResetCash] = useState(String(trading.startingCash));
  const [finnhubDraft, setFinnhubDraft] = useState(trading.finnhubKey ?? '');

  // Academy state
  const [activeLessonId, setActiveLessonId] = useState<string>(ACADEMY_LESSONS[0].id);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [createdDeckUrl, setCreatedDeckUrl] = useState<string | null>(null);

  // Keep latest ref of trading state for tick callbacks without resetting timers
  const tradingRef = useRef(trading);
  tradingRef.current = trading;

  const simQuotes = useMemo(() => extractSimQuotes(simState), [simState]);

  // Price map merging current mode quotes + fallback base prices
  const activePrices = useMemo(() => {
    const out: Record<string, number> = {};
    for (const a of DEFAULT_ASSETS) out[a.symbol] = a.basePrice;
    if (mode === 'sim') {
      for (const [sym, q] of Object.entries(simQuotes)) out[sym] = q.price;
    } else {
      for (const [sym, q] of Object.entries(liveQuotes)) out[sym] = q.price;
    }
    return out;
  }, [mode, simQuotes, liveQuotes]);

  const metrics = useMemo(
    () => computePortfolioMetrics(trading, activePrices),
    [trading, activePrices],
  );

  // Resolve metadata for selected asset or custom search symbol
  const selectedMeta = useMemo(() => {
    const base = getAssetMeta(selectedSymbol);
    const custom = customAssets[selectedSymbol];
    if (custom && base.sector === 'Sonstige') {
      return {
        ...base,
        name: custom.name,
        tvSymbol: custom.tvSymbol,
        sector: custom.sector,
        assetType: custom.assetType,
      };
    }
    return base;
  }, [selectedSymbol, customAssets]);

  const selectedQuote: Quote | undefined =
    mode === 'live' ? liveQuotes[selectedSymbol] : simQuotes[selectedSymbol];
  const currentPrice = selectedQuote?.price ?? selectedMeta.basePrice;
  const currentPosition = trading.positions[selectedSymbol];
  const assetPendingOrders = trading.pendingOrders.filter((o) => o.symbol === selectedSymbol);
  const displayedCandles =
    mode === 'live'
      ? liveCandles[selectedSymbol] ?? simState.candles[selectedSymbol] ?? []
      : simState.candles[selectedSymbol] ?? [];

  // Process pending limit / stop-loss orders whenever activePrices advance
  const runTickOrders = (prices: Record<string, number>, tickMode: MarketMode) => {
    const cur = tradingRef.current;
    if (!cur.pendingOrders.length) return;
    const { state: next, executed } = processPriceTick(cur, prices, tickMode);
    if (executed.length > 0) {
      setTradingState(next);
      const last = executed[0];
      setFeedback({
        kind: 'ok',
        text: `${last.orderType === 'stop_loss' ? 'Stop-Loss' : 'Limit-Order'} ausgelöst: ${
          last.side === 'buy' ? 'Kauf' : 'Verkauf'
        } ${last.shares}× ${last.symbol} zu ${last.price.toFixed(2)}.`,
      });
    }
  };

  // Load selected symbol + refresh watchlist in live mode
  const refreshLiveSymbol = async (sym: string, range: LiveRange) => {
    setLiveBusy(true);
    setLiveError(null);
    const res = await fetchLiveChart(sym, range, trading.finnhubKey);
    setLiveBusy(false);
    if (!res) {
      setLiveError(
        'Echte Börsenkurse konnten gerade nicht geladen werden. Nutze jederzeit den Trainings-Markt oder prüfe deine Verbindung.',
      );
      return;
    }
    setLiveQuotes((prev) => {
      const next = { ...prev, [sym]: res.quote };
      const map: Record<string, number> = {};
      for (const [k, v] of Object.entries(next)) map[k] = v.price;
      runTickOrders(map, 'live');
      return next;
    });
    if (res.candles.length) {
      setLiveCandles((prev) => ({ ...prev, [sym]: res.candles }));
    }
  };

  useEffect(() => {
    if (mode !== 'live') return;
    void refreshLiveSymbol(selectedSymbol, liveRange);
    // Refresh watchlist quotes gently for visible symbols missing quotes
    const missing = trading.watchlist.filter((s) => s !== selectedSymbol && !liveQuotes[s]).slice(0, 6);
    if (missing.length) {
      void Promise.allSettled(
        missing.map(async (sym) => {
          const r = await fetchLiveChart(sym, '1mo', trading.finnhubKey);
          if (r) {
            setLiveQuotes((prev) => ({ ...prev, [sym]: r.quote }));
            if (r.candles.length) setLiveCandles((prev) => ({ ...prev, [sym]: r.candles }));
          }
        }),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedSymbol, liveRange, trading.finnhubKey]);

  // Offline scenario timer
  useEffect(() => {
    if (mode !== 'sim' || simSpeed === 0) return;
    const ms = SPEED_MS[simSpeed];
    const id = setInterval(() => {
      setSimState((prev) => {
        const next = stepSimulatedMarket(prev);
        const q = extractSimQuotes(next);
        const map: Record<string, number> = {};
        for (const [k, v] of Object.entries(q)) map[k] = v.price;
        runTickOrders(map, 'sim');
        return next;
      });
    }, ms);
    return () => clearInterval(id);
  }, [mode, simSpeed]);

  // Debounced live symbol search
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchHits([]);
      return;
    }
    const timer = setTimeout(() => {
      void searchLiveSymbols(q).then(setSearchHits);
    }, 260);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Helper: prefill a smart trigger price when switching to Limit / Stop-Loss
  useEffect(() => {
    if (orderType === 'market') {
      setTriggerInput('');
      return;
    }
    const factor = orderType === 'stop_loss' ? 0.92 : side === 'buy' ? 0.96 : 1.05;
    setTriggerInput((currentPrice * factor).toFixed(2));
  }, [orderType, side, selectedSymbol]); // eslint-disable-line react-hooks/exhaustive-deps

  const switchScenario = (id: SimScenarioId) => {
    setScenarioId(id);
    setSimState(createSimState(id, Date.now() % 100_000));
    if (id === 'crash') setPlayedCrash(true);
    setFeedback(null);
  };

  const applyPresetPct = (pct: number) => {
    if (currentPrice <= 0) return;
    if (side === 'buy') {
      const budget = trading.cash * pct;
      const estShares = budget / (currentPrice * (trading.realisticFees ? 1.002 : 1));
      setSharesInput(estShares >= 1 ? String(Math.floor(estShares * 100) / 100) : estShares.toFixed(3));
    } else if (currentPosition) {
      const sh = currentPosition.shares * pct;
      setSharesInput(pct >= 1 ? String(currentPosition.shares) : String(Math.round(sh * 1000) / 1000));
    }
  };

  const submitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const shares = Number(sharesInput.replace(',', '.'));
    if (orderType === 'market') {
      const res = executeMarketOrder(
        trading,
        {
          symbol: selectedSymbol,
          name: selectedMeta.name,
          sector: selectedMeta.sector,
          assetType: selectedMeta.assetType,
          side,
          shares,
          note: tradeNote,
          mode,
        },
        currentPrice,
        Date.now(),
        'market',
        activePrices,
      );
      if (!res.ok) {
        setFeedback({ kind: 'err', text: res.error });
        return;
      }
      const nextState = playedCrash
        ? { ...res.state, completedMissions: evaluateMissions(res.state, activePrices, { playedCrash }) }
        : res.state;
      setTradingState(nextState);
      setTradeNote('');
      setFeedback({
        kind: 'ok',
        text: `${side === 'buy' ? 'Gekauft' : 'Verkauft'}: ${res.trade.shares}× ${res.trade.symbol} zu ${res.trade.price.toFixed(2)} ${selectedQuote?.currency ?? curLabel}.`,
      });
      return;
    }

    const triggerPrice = Number(triggerInput.replace(',', '.'));
    const res = placePendingOrder(
      trading,
      {
        symbol: selectedSymbol,
        name: selectedMeta.name,
        sector: selectedMeta.sector,
        assetType: selectedMeta.assetType,
        side,
        type: orderType,
        shares,
        triggerPrice,
        note: tradeNote,
      },
      Date.now(),
      activePrices,
    );
    if (!res.ok) {
      setFeedback({ kind: 'err', text: res.error });
      return;
    }
    setTradingState(res.state);
    setTradeNote('');
    setFeedback({
      kind: 'ok',
      text: `${orderType === 'stop_loss' ? 'Stop-Loss' : 'Limit-Order'} platziert (${shares}× ${selectedSymbol} @ ${triggerPrice.toFixed(2)}).`,
    });
  };

  const selectAsset = (symbol: string, custom?: SymbolSearchHit) => {
    if (custom) setCustomAssets((p) => ({ ...p, [symbol]: custom }));
    if (!trading.watchlist.includes(symbol)) {
      setTradingState((prev) => {
        const cur = prev ?? createInitialTradingState();
        return { ...cur, watchlist: [symbol, ...cur.watchlist].slice(0, 20), updatedAt: Date.now() };
      });
    }
    setSelectedSymbol(symbol);
    setSearchQuery('');
    setSearchHits([]);
    setFeedback(null);
  };

  const toggleLessonDone = (lesson: AcademyLesson) => {
    setTradingState((prev) => {
      const cur = prev ?? createInitialTradingState();
      const exists = cur.completedLessons.includes(lesson.id);
      return {
        ...cur,
        completedLessons: exists
          ? cur.completedLessons.filter((id) => id !== lesson.id)
          : [...cur.completedLessons, lesson.id],
        updatedAt: Date.now(),
      };
    });
  };

  const saveAcademyAsDeck = () => {
    const ws = data.workspaces[0];
    if (!ws) return;
    let course = data.courses.find((c) => c.workspaceId === ws.id && c.name === 'Finanzen & Börse');
    if (!course) course = addCourse(ws.id, 'Finanzen & Börse');
    const existing = data.decks.find((d) => d.courseId === course.id && d.name === 'Börsen-Basiswissen');
    if (existing) {
      setCreatedDeckUrl(deckUrl(getState().data, existing));
      return;
    }
    const deck = addDeck(course.id, 'Börsen-Basiswissen');
    addCards(
      deck.id,
      ACADEMY_FLASHCARDS.map((c) => ({ front: c.front, back: c.back, tags: ['boerse'] })),
    );
    setCreatedDeckUrl(deckUrl(getState().data, deck));
  };

  // Order calculation preview
  const sharesNum = Math.max(0, Number(sharesInput.replace(',', '.')) || 0);
  const estExecPx =
    orderType === 'market'
      ? applySpread(currentPrice, side, trading.realisticFees)
      : Number(triggerInput.replace(',', '.')) || currentPrice;
  const estNotional = sharesNum * estExecPx;
  const estFee = calculateFee(estNotional, trading.realisticFees);
  const estTotal = side === 'buy' ? estNotional + estFee : Math.max(0, estNotional - estFee);
  const concentrationAfterBuy =
    side === 'buy' && metrics.equity > 0
      ? ((((currentPosition?.shares ?? 0) * currentPrice + estNotional) / metrics.equity) * 100)
      : 0;

  const activeScenario = SIM_SCENARIOS.find((s) => s.id === scenarioId) ?? SIM_SCENARIOS[0];
  const activeLesson = ACADEMY_LESSONS.find((l) => l.id === activeLessonId) ?? ACADEMY_LESSONS[0];
  const activeRangeSpec = RANGES.find((r) => r.id === liveRange) ?? RANGES[2];

  return (
    <div
      className="ts-page"
      style={{
        ['--c3' as string]: 'var(--primary)',
        ['--c3-soft' as string]: 'var(--primary-soft)',
        ['--c3-ink' as string]: 'var(--primary-ink)',
      }}
    >
      {/* Top Hero Header */}
      <header className="panel ts-head">
        <div className="ts-head-title">
          <span
            className="ts-head-ico"
            style={{ background: 'var(--primary-soft)', color: 'var(--primary-ink)' }}
            aria-hidden="true"
          >
            <IconTrend size={18} />
          </span>
          <div>
            <div className="ts-title-row">
              <h1>Börsen-Simulator</h1>
              <span className="ts-badge">Virtuelles Geld · Lern-Simulator</span>
            </div>
            <p className="muted small">
              Aktienmarkt verstehen, Strategien ohne Risiko testen — an echten Börsenkursen (TradingView) oder im Offline-Trainingsmarkt.
            </p>
          </div>
        </div>

        <div className="ts-head-right">
          <div className="seg compact" style={{ margin: 0 }} role="group" aria-label="Marktmodus wählen">
            <button
              type="button"
              className={mode === 'live' ? 'on' : ''}
              onClick={() => setMode('live')}
            >
              Echte Börse
            </button>
            <button
              type="button"
              className={mode === 'sim' ? 'on' : ''}
              onClick={() => {
                setMode('sim');
                setChartKind('merkora');
              }}
            >
              Trainings-Markt
            </button>
          </div>

          <div className="ts-equity-chip" title="Aktueller virtueller Depotwert inkl. Bargeld">
            <small className="muted">Depotwert</small>
            <b>{fmtMoney(metrics.equity, curLabel)}</b>
            <span className={metrics.totalPnl >= 0 ? 'ts-up' : 'ts-down'}>
              {fmtPct(metrics.totalPnlPct)}
            </span>
          </div>
        </div>
      </header>

      {/* Main Navigation Tabs (Standard Merkora .tabs) */}
      <div className="ts-tabs-bar">
        <div className="tabs" style={{ margin: 0 }} role="tablist" aria-label="Simulator-Bereiche">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'trade'}
            className={`tab${tab === 'trade' ? ' on' : ''}`}
            onClick={() => setTab('trade')}
          >
            <IconTrend size={15} /> Handeln
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'portfolio'}
            className={`tab${tab === 'portfolio' ? ' on' : ''}`}
            onClick={() => setTab('portfolio')}
          >
            <IconChart size={15} /> Depot &amp; Journal
            {Object.keys(trading.positions).length > 0 && (
              <span className="tab-badge">{Object.keys(trading.positions).length}</span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'academy'}
            className={`tab${tab === 'academy' ? ' on' : ''}`}
            onClick={() => setTab('academy')}
          >
            <IconBulb size={15} /> Börsen-Akademie
            <span className="tab-badge">
              {trading.completedLessons.length}/{ACADEMY_LESSONS.length}
            </span>
          </button>
        </div>

        <div className="ts-cash-mini muted small">
          Verfügbar: <b>{fmtMoney(trading.cash, curLabel)}</b>
        </div>
      </div>

      {/* TAB 1: HANDELN */}
      {tab === 'trade' && (
        <div className="ts-trade-grid">
          {/* Left: Watchlist & Ticker Search */}
          <aside className="panel ts-panel ts-watchlist">
            <div className="ts-panel-head">
              <b>Watchlist</b>
              {mode === 'live' && (
                <button
                  type="button"
                  className="icon-btn"
                  title="Kurse aktualisieren"
                  onClick={() => void refreshLiveSymbol(selectedSymbol, liveRange)}
                >
                  <IconRefresh size={14} className={liveBusy ? 'ts-spin' : ''} />
                </button>
              )}
            </div>

            <div className="ts-search-box">
              <IconSearch size={14} />
              <input
                className="input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={mode === 'live' ? 'Aktie / ETF suchen (z. B. NVDA) …' : 'Watchlist filtern …'}
                aria-label="Symbol suchen"
              />
              {searchQuery && (
                <button type="button" className="icon-btn" onClick={() => setSearchQuery('')} aria-label="Suche leeren">
                  <IconClose size={12} />
                </button>
              )}
            </div>

            {searchQuery.trim() && searchHits.length > 0 && (
              <div className="ts-search-hits">
                {searchHits.map((hit) => (
                  <button
                    key={hit.symbol}
                    type="button"
                    className="ts-hit-row"
                    onClick={() => selectAsset(hit.symbol, hit)}
                  >
                    <div>
                      <b>{hit.symbol}</b>
                      <small className="muted">{hit.name}</small>
                    </div>
                    <span className="ts-pill muted">{hit.exchange}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="ts-watch-list">
              {trading.watchlist.map((sym) => {
                const meta = customAssets[sym] ?? getAssetMeta(sym);
                const q = mode === 'live' ? liveQuotes[sym] : simQuotes[sym];
                const held = trading.positions[sym];
                const isSel = selectedSymbol === sym;
                return (
                  <button
                    key={sym}
                    type="button"
                    className={isSel ? 'ts-watch-item active' : 'ts-watch-item'}
                    onClick={() => selectAsset(sym)}
                  >
                    <div className="ts-watch-left">
                      <span className="ts-sym">{sym}</span>
                      <span className="ts-name">{meta.name}</span>
                    </div>
                    <div className="ts-watch-right">
                      {q ? (
                        <>
                          <b>{q.price.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
                          <small className={q.changePct >= 0 ? 'ts-up' : 'ts-down'}>
                            {fmtPct(q.changePct)}
                          </small>
                        </>
                      ) : (
                        <small className="muted">
                          {held ? `${held.shares} Stk.` : 'Laden …'}
                        </small>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Center: Chart & Mode Controls */}
          <section className="panel ts-panel ts-chart-panel">
            <div className="ts-asset-head">
              <div>
                <div className="ts-asset-title">
                  <h2>{selectedMeta.name}</h2>
                  <span className="ts-pill">{selectedSymbol}</span>
                  <span className="ts-pill muted">{selectedMeta.sector}</span>
                </div>
                <p className="muted small" style={{ margin: '2px 0 0' }}>
                  {selectedMeta.desc}
                </p>
              </div>

              <div className="ts-price-hero">
                <b>
                  {currentPrice.toLocaleString('de-DE', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  <small>{selectedQuote?.currency ?? curLabel}</small>
                </b>
                {selectedQuote && (
                  <span className={selectedQuote.change >= 0 ? 'ts-up small' : 'ts-down small'}>
                    {selectedQuote.change >= 0 ? '+' : ''}
                    {selectedQuote.change.toFixed(2)} ({fmtPct(selectedQuote.changePct)}) ·{' '}
                    {selectedQuote.marketState === 'SIM'
                      ? 'Trainings-Markt'
                      : selectedQuote.marketState === 'REGULAR'
                        ? 'Börse offen'
                        : 'Börse geschlossen'}
                  </span>
                )}
              </div>
            </div>

            {mode === 'live' ? (
              <div className="ts-chart-toolbar">
                <div className="seg compact" style={{ margin: 0 }}>
                  <button
                    type="button"
                    className={chartKind === 'tv' ? 'on' : ''}
                    onClick={() => setChartKind('tv')}
                  >
                    TradingView
                  </button>
                  <button
                    type="button"
                    className={chartKind === 'merkora' ? 'on' : ''}
                    onClick={() => setChartKind('merkora')}
                  >
                    Analyse-Chart
                  </button>
                </div>

                <div className="ts-range-group">
                  {RANGES.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className={liveRange === r.id ? 'chip sm on' : 'chip sm'}
                      onClick={() => setLiveRange(r.id)}
                    >
                      {r.label}
                    </button>
                  ))}
                  {chartKind === 'merkora' && (
                    <button
                      type="button"
                      className={showSma ? 'chip sm on' : 'chip sm'}
                      onClick={() => setShowSma((s) => !s)}
                    >
                      SMA-20
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="ts-sim-toolbar">
                <div className="ts-sim-scenarios">
                  <label className="small muted" htmlFor="ts-scen-sel">
                    Szenario:
                  </label>
                  <select
                    id="ts-scen-sel"
                    className="input ts-scen-select"
                    value={scenarioId}
                    onChange={(e) => switchScenario(e.target.value as SimScenarioId)}
                  >
                    {SIM_SCENARIOS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ts-sim-speed">
                  {([0, 1, 5, 20] as SimSpeed[]).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      className={simSpeed === sp ? 'chip sm on' : 'chip sm'}
                      onClick={() => setSimSpeed(sp)}
                      title={sp === 0 ? 'Pause' : `Zeitraffer ${sp}×`}
                    >
                      {sp === 0 ? (
                        <>
                          <IconPause size={11} /> Pause
                        </>
                      ) : (
                        <>
                          <IconPlay size={11} /> {sp}×
                        </>
                      )}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn outline small"
                    onClick={() =>
                      setSimState((prev) => {
                        const next = stepSimulatedMarket(prev);
                        const q = extractSimQuotes(next);
                        const map: Record<string, number> = {};
                        for (const [k, v] of Object.entries(q)) map[k] = v.price;
                        runTickOrders(map, 'sim');
                        return next;
                      })
                    }
                  >
                    +1 Tag
                  </button>
                </div>
              </div>
            )}

            {liveError && mode === 'live' && (
              <div className="ts-alert">
                <span>{liveError}</span>
                <button
                  type="button"
                  className="btn outline small"
                  onClick={() => {
                    setMode('sim');
                    setChartKind('merkora');
                  }}
                >
                  Zum Trainings-Markt
                </button>
              </div>
            )}

            {mode === 'live' && chartKind === 'tv' ? (
              <TradingViewWidget
                tvSymbol={selectedMeta.tvSymbol}
                interval={activeRangeSpec.tv}
                onSwitchFallback={() => setChartKind('merkora')}
              />
            ) : (
              <MerkoraCandleChart
                candles={displayedCandles}
                avgEntry={currentPosition?.avgPrice}
                pendingOrders={assetPendingOrders}
                showSma={showSma}
                currency={selectedQuote?.currency ?? curLabel}
              />
            )}

            {mode === 'sim' && (
              <div className="ts-news-box">
                <div className="ts-news-head">
                  <small className="muted">
                    <b>{activeScenario.label}:</b> {activeScenario.desc}
                  </small>
                  <span className="ts-pill muted">Tag {simState.step - 40}</span>
                </div>
                {simState.feedNews.length > 0 && (
                  <div className="ts-news-ticker">
                    {simState.feedNews.slice(0, 2).map((n, idx) => (
                      <div key={`${n.step}-${idx}`} className="ts-news-item">
                        <span className={n.shock >= 0 ? 'ts-up' : 'ts-down'}>
                          {n.shock >= 0 ? '▲' : '▼'}
                        </span>
                        <div>
                          <b>{n.headline}</b>
                          <small className="muted"> — {n.impact}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Right: Order Ticket */}
          <aside className="panel ts-panel ts-ticket">
            <div className="ts-panel-head">
              <b>Order aufgeben</b>
              {currentPosition && (
                <span className="ts-pill">Im Depot: {currentPosition.shares} Stk.</span>
              )}
            </div>

            <form className="ts-order-form" onSubmit={submitOrder}>
              <div className="ts-side-tabs">
                <button
                  type="button"
                  className={side === 'buy' ? 'ts-side buy active' : 'ts-side'}
                  onClick={() => setSide('buy')}
                >
                  Kaufen
                </button>
                <button
                  type="button"
                  className={side === 'sell' ? 'ts-side sell active' : 'ts-side'}
                  onClick={() => setSide('sell')}
                >
                  Verkaufen
                </button>
              </div>

              <div className="ts-type-row">
                {(
                  [
                    ['market', 'Market'],
                    ['limit', 'Limit'],
                    ['stop_loss', 'Stop-Loss'],
                  ] as const
                )
                  .filter(([id]) => !(id === 'stop_loss' && side === 'buy'))
                  .map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={orderType === id ? 'chip sm on' : 'chip sm'}
                      onClick={() => setOrderType(id)}
                    >
                      {label}
                    </button>
                  ))}
              </div>

              <label className="ts-field">
                <span>Stückzahl</span>
                <input
                  className="input"
                  type="number"
                  step="any"
                  min="0.0001"
                  value={sharesInput}
                  onChange={(e) => setSharesInput(e.target.value)}
                />
              </label>

              <div className="ts-presets">
                {[0.1, 0.25, 0.5, 1].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="ts-preset-btn"
                    onClick={() => applyPresetPct(p)}
                  >
                    {p === 1 ? 'Max' : `${p * 100}%`}
                  </button>
                ))}
              </div>

              {orderType !== 'market' && (
                <label className="ts-field">
                  <span>
                    {orderType === 'stop_loss' ? 'Auslöse-Kurs (Stop-Loss)' : 'Wunsch-Kurs (Limit)'}
                  </span>
                  <input
                    className="input"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={triggerInput}
                    onChange={(e) => setTriggerInput(e.target.value)}
                  />
                </label>
              )}

              <label className="ts-field">
                <span>Warum mache ich diesen Trade? (optional)</span>
                <input
                  className="input"
                  value={tradeNote}
                  onChange={(e) => setTradeNote(e.target.value)}
                  placeholder="z. B. Langfristiger ETF-Sparplan / Stop-Absicherung …"
                />
              </label>

              <label className="ts-check-row small">
                <input
                  type="checkbox"
                  checked={trading.realisticFees}
                  onChange={(e) =>
                    setTradingState((prev) => ({
                      ...(prev ?? createInitialTradingState()),
                      realisticFees: e.target.checked,
                      updatedAt: Date.now(),
                    }))
                  }
                />
                <span>Realistische Gebühren (0,1 % + 0,05 % Spread)</span>
              </label>

              <div className="ts-summary">
                <div>
                  <span className="muted">Geschätzter Kurs</span>
                  <b>{estExecPx.toFixed(2)}</b>
                </div>
                {trading.realisticFees && (
                  <div>
                    <span className="muted">Ordergebühr</span>
                    <span>{fmtMoney(estFee, curLabel)}</span>
                  </div>
                )}
                <div className="ts-sum-total">
                  <span>{side === 'buy' ? 'Gesamtkosten' : 'Erlös'}</span>
                  <b>{fmtMoney(estTotal, curLabel)}</b>
                </div>
              </div>

              {concentrationAfterBuy > 35 && sharesNum > 0 && (
                <div className="ts-warn small">
                  Klumpenrisiko-Hinweis: Nach diesem Kauf würden {concentrationAfterBuy.toFixed(0)} % deines Depots in {selectedSymbol} liegen.
                </div>
              )}

              {feedback && (
                <div className={feedback.kind === 'ok' ? 'ts-fb ok' : 'ts-fb err'}>
                  {feedback.text}
                </div>
              )}

              <button
                type="submit"
                className={`btn ${side === 'buy' ? 'primary' : 'danger'} ts-submit-btn`}
              >
                {orderType === 'market'
                  ? `${selectedSymbol} jetzt ${side === 'buy' ? 'kaufen' : 'verkaufen'}`
                  : `${orderType === 'stop_loss' ? 'Stop-Loss' : 'Limit-Order'} setzen`}
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* TAB 2: DEPOT & JOURNAL */}
      {tab === 'portfolio' && (
        <div className="ts-portfolio-wrap">
          <div className="ts-kpi-grid">
            <div className="ts-kpi">
              <small className="muted">Gesamtwert</small>
              <b>{fmtMoney(metrics.equity, curLabel)}</b>
              <span className={metrics.totalPnl >= 0 ? 'ts-up small' : 'ts-down small'}>
                {metrics.totalPnl >= 0 ? '+' : ''}
                {fmtMoney(metrics.totalPnl, curLabel)} ({fmtPct(metrics.totalPnlPct)})
              </span>
            </div>
            <div className="ts-kpi">
              <small className="muted">Bargeld verfügbar</small>
              <b>{fmtMoney(metrics.cash, curLabel)}</b>
              <span className="muted small">
                {metrics.equity > 0 ? `${Math.round((metrics.cash / metrics.equity) * 100)} % Cash-Quote` : '100 % Cash'}
              </span>
            </div>
            <div className="ts-kpi">
              <small className="muted">Realisierter G/V</small>
              <b className={metrics.realizedPnl >= 0 ? 'ts-up' : 'ts-down'}>
                {metrics.realizedPnl >= 0 ? '+' : ''}
                {fmtMoney(metrics.realizedPnl, curLabel)}
              </b>
              <span className="muted small">
                Unrealisiert: {metrics.unrealizedPnl >= 0 ? '+' : ''}
                {fmtMoney(metrics.unrealizedPnl, curLabel)}
              </span>
            </div>
            <div className="ts-kpi">
              <small className="muted">Diversifikation</small>
              <b>{metrics.diversificationScore} / 100</b>
              <span className="muted small">
                {metrics.sectorWeights.length}{' '}
                {metrics.sectorWeights.length === 1 ? 'Sektor' : 'Sektoren'} abgedeckt
              </span>
            </div>
          </div>

          <div className="ts-two-col">
            <section className="panel ts-panel">
              <div className="ts-panel-head">
                <b>Depot-Entwicklung</b>
                <span className="muted small">Start: {fmtMoney(trading.startingCash, curLabel)}</span>
              </div>
              <EquityCurve
                points={trading.equityHistory}
                baseline={trading.startingCash}
                currency={trading.currency}
              />
            </section>

            <section className="panel ts-panel">
              <div className="ts-panel-head">
                <b>Branchen-Verteilung</b>
                {metrics.largestPositionPct > 35 && (
                  <span className="ts-pill warn">Klumpen: {metrics.largestPositionPct.toFixed(0)} %</span>
                )}
              </div>
              {metrics.sectorWeights.length === 0 ? (
                <p className="muted small">Noch keine offenen Positionen im Depot.</p>
              ) : (
                <div className="ts-sector-list">
                  {metrics.sectorWeights.map((s) => (
                    <div key={s.sector} className="ts-sector-row">
                      <div className="ts-sector-top">
                        <span>{s.sector}</span>
                        <b>{s.pct.toFixed(0)} %</b>
                      </div>
                      <div className="ts-sector-bar">
                        <span style={{ width: `${s.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Open Positions */}
          <section className="panel ts-panel">
            <div className="ts-panel-head">
              <b>Offene Positionen ({Object.keys(trading.positions).length})</b>
            </div>
            {Object.keys(trading.positions).length === 0 ? (
              <EmptyState
                icon={<IconTrend size={20} />}
                title="Dein Depot ist noch leer"
                text="Starte im Reiter „Handeln“ deinen ersten virtuellen Kauf – völlig ohne Risiko."
                action={
                  <button type="button" className="btn primary sm" onClick={() => setTab('trade')}>
                    Zum Handel
                  </button>
                }
              />
            ) : (
              <div className="ts-table-wrap">
                <table className="ts-table">
                  <thead>
                    <tr>
                      <th>Titel</th>
                      <th>Bestand</th>
                      <th>Ø Einstieg</th>
                      <th>Aktuell</th>
                      <th>Wert</th>
                      <th>G/V</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(trading.positions).map((pos) => {
                      const px = activePrices[pos.symbol] ?? pos.avgPrice;
                      const val = pos.shares * px;
                      const pnl = (px - pos.avgPrice) * pos.shares;
                      const pnlPct = pos.avgPrice > 0 ? ((px - pos.avgPrice) / pos.avgPrice) * 100 : 0;
                      return (
                        <tr key={pos.symbol}>
                          <td>
                            <b>{pos.symbol}</b> <small className="muted">{pos.name}</small>
                          </td>
                          <td>{pos.shares}</td>
                          <td>{pos.avgPrice.toFixed(2)}</td>
                          <td>{px.toFixed(2)}</td>
                          <td>{fmtMoney(val, curLabel)}</td>
                          <td className={pnl >= 0 ? 'ts-up' : 'ts-down'}>
                            {pnl >= 0 ? '+' : ''}
                            {pnl.toFixed(2)} ({fmtPct(pnlPct)})
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn outline small"
                              onClick={() => {
                                setSelectedSymbol(pos.symbol);
                                setSide('sell');
                                setTab('trade');
                              }}
                            >
                              Handeln
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Pending Orders & Journal */}
          <div className="ts-two-col">
            <section className="panel ts-panel">
              <div className="ts-panel-head">
                <b>Offene Limit- &amp; Stop-Orders ({trading.pendingOrders.length})</b>
              </div>
              {trading.pendingOrders.length === 0 ? (
                <p className="muted small">Keine wartenden Orders aktiv.</p>
              ) : (
                <ul className="ts-order-list">
                  {trading.pendingOrders.map((o) => (
                    <li key={o.id}>
                      <div>
                        <b>
                          {o.type === 'stop_loss' ? 'Stop-Loss' : 'Limit'}{' '}
                          {o.side === 'buy' ? 'Kauf' : 'Verkauf'} · {o.symbol}
                        </b>
                        <small className="muted">
                          {o.shares} Stk. @ {o.triggerPrice.toFixed(2)}
                          {o.note ? ` · „${o.note}“` : ''}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Order stornieren"
                        onClick={() => setTradingState(cancelPendingOrder(trading, o.id))}
                      >
                        <IconTrash size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel ts-panel">
              <div className="ts-panel-head">
                <b>Trade-Journal ({trading.trades.length})</b>
              </div>
              {trading.trades.length === 0 ? (
                <p className="muted small">Noch keine ausgeführten Trades.</p>
              ) : (
                <ul className="ts-journal-list">
                  {trading.trades.slice(0, 15).map((t) => (
                    <li key={t.id}>
                      <div className="ts-j-top">
                        <span className={t.side === 'buy' ? 'ts-pill buy' : 'ts-pill sell'}>
                          {t.side === 'buy' ? 'KAUF' : 'VERKAUF'}
                        </span>
                        <b>{t.symbol}</b>
                        <span className="muted small">
                          {t.shares}× @ {t.price.toFixed(2)}
                        </span>
                        <span className="grow" />
                        {typeof t.realizedPnl === 'number' && (
                          <span className={t.realizedPnl >= 0 ? 'ts-up small' : 'ts-down small'}>
                            {t.realizedPnl >= 0 ? '+' : ''}
                            {t.realizedPnl.toFixed(2)}
                          </span>
                        )}
                      </div>
                      {t.note && <p className="ts-j-note small muted">„{t.note}“</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Depot Settings & 2-Step Safe Reset */}
          <section className="panel ts-panel ts-settings-panel">
            <div className="ts-panel-head">
              <b>Einstellungen &amp; Depot zurücksetzen</b>
            </div>
            <div className="ts-settings-row">
              <label className="ts-field">
                <span>Optionaler Finnhub-API-Key (für reine Web-Nutzung ohne Tauri)</span>
                <div className="ts-inline">
                  <input
                    className="input"
                    type="password"
                    value={finnhubDraft}
                    onChange={(e) => setFinnhubDraft(e.target.value)}
                    placeholder="Kostenlos unter finnhub.io (optional) …"
                  />
                  <button
                    type="button"
                    className="btn outline small"
                    onClick={() =>
                      setTradingState((prev) => ({
                        ...(prev ?? createInitialTradingState()),
                        finnhubKey: finnhubDraft.trim() || undefined,
                        updatedAt: Date.now(),
                      }))
                    }
                  >
                    Speichern
                  </button>
                </div>
              </label>

              <div className="ts-reset-box">
                {!resetOpen ? (
                  <button
                    type="button"
                    className="btn outline small"
                    onClick={() => {
                      setResetOpen(true);
                      setResetStep(1);
                    }}
                  >
                    <IconRefresh size={14} /> Depot neu starten
                  </button>
                ) : (
                  <div className="ts-reset-form">
                    <select
                      className="input"
                      value={resetCur}
                      onChange={(e) => setResetCur(e.target.value as TradingCurrency)}
                      aria-label="Währung"
                    >
                      <option value="CHF">CHF</option>
                      <option value="EUR">EUR</option>
                      <option value="USD">USD</option>
                    </select>
                    <input
                      className="input"
                      type="number"
                      min={500}
                      step={500}
                      value={resetCash}
                      onChange={(e) => setResetCash(e.target.value)}
                      aria-label="Startkapital"
                    />
                    {resetStep === 1 ? (
                      <button type="button" className="btn danger small" onClick={() => setResetStep(2)}>
                        Wirklich zurücksetzen?
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn danger small"
                        onClick={() => {
                          const fresh = createInitialTradingState(resetCur, Number(resetCash) || 10_000);
                          setTradingState({
                            ...fresh,
                            completedLessons: trading.completedLessons,
                            finnhubKey: trading.finnhubKey,
                          });
                          setResetOpen(false);
                          setResetStep(0);
                          setFeedback({ kind: 'ok', text: 'Depot sauber auf Startkapital zurückgesetzt.' });
                        }}
                      >
                        Jetzt bestätigen
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn ghost small"
                      onClick={() => {
                        setResetOpen(false);
                        setResetStep(0);
                      }}
                    >
                      Abbrechen
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: BÖRSEN-AKADEMIE */}
      {tab === 'academy' && (
        <div className="ts-academy-wrap">
          <div className="panel ts-academy-banner ts-panel">
            <div>
              <b>Börsen-Akademie &amp; Lernmissionen</b>
              <p className="muted small" style={{ margin: '2px 0 0' }}>
                {trading.completedLessons.length} von {ACADEMY_LESSONS.length} Modulen abgeschlossen ·{' '}
                {trading.completedMissions.length} von {TRADING_MISSIONS.length} Praxis-Missionen erledigt
              </p>
            </div>
            <div className="ts-academy-actions">
              {createdDeckUrl ? (
                <Link to={createdDeckUrl} className="btn primary small">
                  <IconCheck size={14} /> Deck „Börsen-Basiswissen“ öffnen
                </Link>
              ) : (
                <button type="button" className="btn outline small" onClick={saveAcademyAsDeck}>
                  <IconSparkle size={14} /> {ACADEMY_FLASHCARDS.length} Lernkarten als Deck speichern
                </button>
              )}
            </div>
          </div>

          <div className="ts-academy-grid">
            {/* Module Sidebar List */}
            <aside className="panel ts-panel ts-lesson-nav">
              {ACADEMY_LESSONS.map((l, idx) => {
                const done = trading.completedLessons.includes(l.id);
                return (
                  <button
                    key={l.id}
                    type="button"
                    className={l.id === activeLesson.id ? 'ts-lesson-btn active' : 'ts-lesson-btn'}
                    onClick={() => setActiveLessonId(l.id)}
                  >
                    <span className={done ? 'ts-l-num done' : 'ts-l-num'}>
                      {done ? <IconCheck size={12} /> : idx + 1}
                    </span>
                    <div className="ts-l-text">
                      <b>{l.title}</b>
                      <small className="muted">{l.durationMin} Min. Lesezeit</small>
                    </div>
                    <IconChevronDown size={14} className="ts-l-chev" />
                  </button>
                );
              })}

              <div className="ts-missions-box">
                <div className="ts-panel-head">
                  <b>
                    <IconTrophy size={14} /> Praxis-Missionen
                  </b>
                  <span className="ts-pill">
                    {trading.completedMissions.length}/{TRADING_MISSIONS.length}
                  </span>
                </div>
                <ul className="ts-mission-list">
                  {TRADING_MISSIONS.map((m) => {
                    const ok = trading.completedMissions.includes(m.id);
                    return (
                      <li key={m.id} className={ok ? 'done' : ''}>
                        <span className="ts-m-check">{ok ? <IconCheck size={11} /> : <IconFlame size={11} />}</span>
                        <div>
                          <b>{m.title}</b>
                          <div className="muted small">
                            <Markdown text={m.desc} />
                          </div>
                        </div>
                        {!ok && (
                          <button
                            type="button"
                            className="btn ghost small"
                            onClick={() => setTab(m.actionTab)}
                          >
                            Testen
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            {/* Active Lesson Content */}
            <article className="panel ts-panel ts-lesson-body">
              <div className="ts-lesson-head">
                <div>
                  <h2>{activeLesson.title}</h2>
                  <p className="muted small">{activeLesson.subtitle}</p>
                </div>
                <button
                  type="button"
                  className={
                    trading.completedLessons.includes(activeLesson.id)
                      ? 'btn outline small'
                      : 'btn primary small'
                  }
                  onClick={() => toggleLessonDone(activeLesson)}
                >
                  <IconCheck size={14} />
                  {trading.completedLessons.includes(activeLesson.id)
                    ? 'Als erledigt markiert'
                    : 'Modul abschließen'}
                </button>
              </div>

              <div className="ts-takeaway">
                <b>Merksatz:</b> {activeLesson.keyTakeaway}
              </div>

              {activeLesson.sections.map((sec) => (
                <div key={sec.heading} className="ts-section">
                  <h3>{sec.heading}</h3>
                  <Markdown text={sec.body} />
                  {sec.tip && (
                    <div className="ts-tip small">
                      <Markdown text={`**Tipp:** ${sec.tip}`} />
                    </div>
                  )}
                </div>
              ))}

              {activeLesson.interactiveOrderbook && <MiniOrderbookDemo />}

              {activeLesson.quiz.map((q, qi) => {
                const key = `${activeLesson.id}-${qi}`;
                const picked = quizAnswers[key];
                const answered = picked !== undefined;
                return (
                  <div key={key} className="ts-quiz-card">
                    <b>Kurz-Check: {q.q}</b>
                    <div className="ts-quiz-opts">
                      {q.options.map((opt, oi) => {
                        const cls =
                          answered && oi === q.answer
                            ? 'ts-quiz-opt ok'
                            : answered && oi === picked
                              ? 'ts-quiz-opt bad'
                              : picked === oi
                                ? 'ts-quiz-opt on'
                                : 'ts-quiz-opt';
                        return (
                          <button
                            key={oi}
                            type="button"
                            className={cls}
                            onClick={() => setQuizAnswers((p) => ({ ...p, [key]: oi }))}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <p className={picked === q.answer ? 'ts-up small' : 'ts-down small'} style={{ margin: '6px 0 0' }}>
                        {q.explain}
                      </p>
                    )}
                  </div>
                );
              })}
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
