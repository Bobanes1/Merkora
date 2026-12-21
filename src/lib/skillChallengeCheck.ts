/**
 * Pure automated verifiers for inline Labor-Challenges inside Skills.
 * Uses the real lab engines (logicSim, tradingEngine) and Node-safe math/SQL/Python specs.
 */
import { buildTruthTable, simulateCircuit, type Bit, type LogicCircuit, type LogicNodeKind, type TruthTable } from './logicSim';
import {
  computePortfolioMetrics,
  createInitialTradingState,
  executeMarketOrder,
  placePendingOrder,
  processPriceTick,
  type AssetSector,
} from './tradingEngine';

export type LogicGateChoice = Extract<LogicNodeKind, 'XOR' | 'AND' | 'OR' | 'NAND' | 'NOR' | 'XNOR'>;

export function buildHalfAdderTestCircuit(sumGate: LogicGateChoice, carryGate: LogicGateChoice, bitA: Bit = 1, bitB: Bit = 1): LogicCircuit {
  return {
    id: 'ha-check',
    name: 'Halbaddierer-Prüfung',
    description: 'Halbaddierer mit SUM und CARRY',
    nodes: [
      { id: 'inA', kind: 'INPUT', label: 'A', x: 40, y: 40, state: bitA },
      { id: 'inB', kind: 'INPUT', label: 'B', x: 40, y: 140, state: bitB },
      { id: 'gSum', kind: sumGate, x: 200, y: 40 },
      { id: 'gCarry', kind: carryGate, x: 200, y: 140 },
      { id: 'outSum', kind: 'LED', label: 'SUM', x: 360, y: 40 },
      { id: 'outCarry', kind: 'LED', label: 'CARRY', x: 360, y: 140 },
    ],
    wires: [
      { id: 'w1', fromId: 'inA', fromPort: 0, toId: 'gSum', toPort: 0 },
      { id: 'w2', fromId: 'inB', fromPort: 0, toId: 'gSum', toPort: 1 },
      { id: 'w3', fromId: 'inA', fromPort: 0, toId: 'gCarry', toPort: 0 },
      { id: 'w4', fromId: 'inB', fromPort: 0, toId: 'gCarry', toPort: 1 },
      { id: 'w5', fromId: 'gSum', fromPort: 0, toId: 'outSum', toPort: 0 },
      { id: 'w6', fromId: 'gCarry', fromPort: 0, toId: 'outCarry', toPort: 0 },
    ],
  };
}

export function evalHalfAdderLive(sumGate: LogicGateChoice, carryGate: LogicGateChoice, a: Bit, b: Bit): { sum: Bit; carry: Bit } {
  const sim = simulateCircuit(buildHalfAdderTestCircuit(sumGate, carryGate, a, b));
  return {
    sum: sim.inputs.outSum?.[0] ?? 0,
    carry: sim.inputs.outCarry?.[0] ?? 0,
  };
}

/** Verifies the constructed Half-Adder against all 4 truth table rows (SUM = A XOR B, CARRY = A AND B). */
export function checkHalfAdderGates(
  sumGate: LogicGateChoice,
  carryGate: LogicGateChoice,
): { passed: boolean; table: TruthTable | null; feedback: string } {
  const circuit = buildHalfAdderTestCircuit(sumGate, carryGate);
  const table = buildTruthTable(circuit);
  if (!table) {
    return { passed: false, table: null, feedback: 'Wahrheitstabelle konnte nicht erstellt werden.' };
  }
  const expected: Record<string, [Bit, Bit]> = {
    '0,0': [0, 0],
    '0,1': [1, 0],
    '1,0': [1, 0],
    '1,1': [0, 1],
  };
  const allRight = table.rows.every((row) => {
    const exp = expected[`${row.ins[0]},${row.ins[1]}`];
    return exp && row.outs[0] === exp[0] && row.outs[1] === exp[1];
  });
  return {
    passed: allRight,
    table,
    feedback: allRight
      ? 'Alle 4 Zustände (inkl. 1 + 1 → SUM=0, CARRY=1) sind exakt korrekt!'
      : 'Noch nicht korrekt: Prüfe SUM (nur 1 wenn A ≠ B) und CARRY (nur 1 wenn A = 1 und B = 1).',
  };
}

/** Binomial PMF for inline SVG chart without network dependencies. */
export function binomialPmf(n: number, p: number): { k: number; prob: number }[] {
  const out: { k: number; prob: number }[] = [];
  let cNk = 1;
  for (let k = 0; k <= n; k++) {
    if (k > 0) cNk = (cNk * (n - k + 1)) / k;
    const prob = cNk * Math.pow(p, k) * Math.pow(1 - p, n - k);
    out.push({ k, prob });
  }
  return out;
}

/** Verifies E[X] = n·p, sigma = sqrt(n·p·(1-p)), and upper 2-sigma bound (mean + 2·sigma). */
export function checkBinomialChallenge(
  n: number,
  p: number,
  meanInput: number,
  sdInput: number,
  upper2SigmaInput: number,
): {
  passed: boolean;
  expected: { mean: number; sd: number; upper2: number };
  feedback: string;
} {
  const mean = n * p;
  const sd = Math.sqrt(n * p * (1 - p));
  const upper2 = mean + 2 * sd;
  const tol = 0.08;
  const okMean = Number.isFinite(meanInput) && Math.abs(meanInput - mean) <= tol;
  const okSd = Number.isFinite(sdInput) && Math.abs(sdInput - sd) <= tol;
  const okUp = Number.isFinite(upper2SigmaInput) && Math.abs(upper2SigmaInput - upper2) <= tol * 2;
  const passed = okMean && okSd && okUp;
  return {
    passed,
    expected: {
      mean: Math.round(mean * 100) / 100,
      sd: Math.round(sd * 100) / 100,
      upper2: Math.round(upper2 * 100) / 100,
    },
    feedback: passed
      ? `Perfekt berechnet! μ = ${mean.toFixed(2)}, σ ≈ ${sd.toFixed(2)}, Obergrenze μ+2σ ≈ ${upper2.toFixed(2)}.`
      : `Prüfe deine Werte: ${!okMean ? 'Erwartungswert n·p stimmt noch nicht. ' : ''}${!okSd ? 'Standardabweichung √(n·p·(1−p)) prüfen. ' : ''}${!okUp ? 'Obergrenze μ + 2·σ prüfen.' : ''}`,
  };
}

export type FinanceChallengeAsset = {
  symbol: string;
  name: string;
  price: number;
  assetType: 'etf' | 'stock';
  sector: AssetSector;
};

export const FINANCE_CHALLENGE_ASSETS: FinanceChallengeAsset[] = [
  { symbol: 'ACWI', name: 'MSCI World ETF', price: 100, assetType: 'etf', sector: 'ETF / Index' },
  { symbol: 'NVDA', name: 'TechCore AG', price: 120, assetType: 'stock', sector: 'Tech' },
  { symbol: 'ROCHE', name: 'Helvetia Pharma', price: 80, assetType: 'stock', sector: 'Schweiz & Europa' },
  { symbol: 'VESTA', name: 'SolarGrid ETF', price: 50, assetType: 'etf', sector: 'Rohstoffe' },
];

/** Runs the real TradingEngine through market buys, a Stop-Loss order, and a simulated -25% crash tick. */
export function checkFinanceCrashChallenge(
  sharesBySymbol: Record<string, number>,
  stopLossSymbol: string,
  stopLossTrigger: number,
): {
  passed: boolean;
  checks: { label: string; ok: boolean }[];
  equityAfterCrash: number;
  executedOrders: number;
  feedback: string;
} {
  let st = createInitialTradingState('EUR', 10_000, 1000);
  const priceMap: Record<string, number> = {};
  for (const a of FINANCE_CHALLENGE_ASSETS) {
    priceMap[a.symbol] = a.price;
    const qty = Math.max(0, Math.floor(sharesBySymbol[a.symbol] ?? 0));
    if (qty > 0) {
      const res = executeMarketOrder(
        st,
        { symbol: a.symbol, name: a.name, side: 'buy', shares: qty, assetType: a.assetType, sector: a.sector, mode: 'sim' },
        a.price,
        1001,
        'market',
        priceMap,
      );
      if (!res.ok) {
        return {
          passed: false,
          checks: [{ label: res.error, ok: false }],
          equityAfterCrash: st.cash,
          executedOrders: 0,
          feedback: res.error,
        };
      }
      st = res.state;
    }
  }

  const posList = Object.values(st.positions);
  const hasThreeAssets = posList.length >= 3;
  const hasEtf = posList.some((p) => p.assetType === 'etf');

  let stopPlaced = false;
  let stopTriggeredInCrash = false;
  const slPos = st.positions[stopLossSymbol];
  const slAsset = FINANCE_CHALLENGE_ASSETS.find((a) => a.symbol === stopLossSymbol);
  if (slPos && slAsset && stopLossTrigger > 0 && stopLossTrigger < slAsset.price) {
    const slRes = placePendingOrder(
      st,
      {
        symbol: slPos.symbol,
        name: slPos.name,
        sector: slPos.sector,
        assetType: slPos.assetType,
        side: 'sell',
        type: 'stop_loss',
        shares: slPos.shares,
        triggerPrice: stopLossTrigger,
      },
      1002,
      priceMap,
    );
    if (slRes.ok) {
      st = slRes.state;
      stopPlaced = true;
    }
  }

  // Simulate -25% crash across all assets
  const crashPrices: Record<string, number> = {};
  for (const [sym, px] of Object.entries(priceMap)) crashPrices[sym] = Math.round(px * 0.75 * 100) / 100;
  const tickRes = processPriceTick(st, crashPrices, 'sim', 2000);
  st = tickRes.state;
  stopTriggeredInCrash = tickRes.executed.some((tr) => tr.orderType === 'stop_loss');

  const metrics = computePortfolioMetrics(st, crashPrices);
  const checks = [
    { label: 'Mindestens 3 verschiedene Werte im Depot', ok: hasThreeAssets },
    { label: 'Mindestens 1 breit gestreuter ETF enthalten', ok: hasEtf },
    { label: 'Stop-Loss unter Einstiegskurs gesetzt', ok: stopPlaced },
    { label: 'Stop-Loss greift automatisch beim −25 %-Crash', ok: stopTriggeredInCrash },
  ];
  const passed = checks.every((c) => c.ok);
  return {
    passed,
    checks,
    equityAfterCrash: metrics.equity,
    executedOrders: tickRes.executed.length,
    feedback: passed
      ? `Depot übersteht den −25 %-Crash mit Stop-Loss (Restwert ${metrics.equity.toFixed(0)} €)!`
      : 'Noch nicht alle Kriterien erfüllt: Achte auf 3 Werte (inkl. ETF) und einen Stop-Loss zwischen 75 % und 99 % des Kaufkurses.',
  };
}

export const CODING_CHALLENGE_SPEC = {
  starterCode: `def filter_quadrat(nums):
    # TODO: Filter alle geraden Zahlen > 10 aus nums und gib ihre Quadrate als Liste zurück
    ergebnis = []
    return ergebnis
`,
  calls: ['filter_quadrat([4, 12, 15, 20])', 'filter_quadrat([2, 8, 10])', 'filter_quadrat([11, 14, 16, 3])'],
  expected: ['[144, 400]', '[]', '[196, 256]'],
};

export const SQL_CHALLENGE_SPEC = {
  schema: `CREATE TABLE abgaben (id INTEGER PRIMARY KEY, fach TEXT, punkte INTEGER);
INSERT INTO abgaben (fach, punkte) VALUES
  ('Mathe', 18),
  ('Mathe', 22),
  ('Info', 25),
  ('Info', 20),
  ('Physik', 15);`,
  starterQuery: `-- TODO: Summiere punkte pro fach als gesamt und sortiere absteigend nach gesamt
SELECT fach, punkte
FROM abgaben;`,
  expectedTable: {
    columns: ['fach', 'gesamt'],
    rows: [
      ['Info', 45],
      ['Mathe', 40],
      ['Physik', 15],
    ] as (string | number | null)[][],
  },
};
