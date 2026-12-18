/**
 * Chemistry equation balancer (exact BigInt rational Gauss-Jordan elimination),
 * formula parser, molar mass calculator (via periodicTable.ts), stoichiometry & titration simulator.
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */
import { ELEMENTS, type ChemElement } from './periodicTable';

const BY_SYM = new Map<string, ChemElement>(ELEMENTS.map((e) => [e.sym, e]));

function mergeCounts(target: Record<string, number>, src: Record<string, number>, mult = 1) {
  for (const [k, v] of Object.entries(src)) {
    target[k] = (target[k] ?? 0) + v * mult;
  }
}

/** Parses chemical formulas including parentheses `Ca(OH)2`, brackets `[Fe(CN)6]`, and hydrates `CuSO4·5H2O`. */
export function parseFormula(raw: string): Record<string, number> {
  const clean = raw.trim().replace(/\s+/g, '');
  if (!clean) throw new Error('Leere chemische Formel.');

  const total: Record<string, number> = {};
  const parts = clean.split(/[·*•]/);
  for (const part of parts) {
    if (!part) throw new Error(`Ungültiger Hydrat-Ausdruck in „${raw}“.`);
    const leadNum = /^(\d+)(.+)$/.exec(part);
    const mult = leadNum ? Number(leadNum[1]) : 1;
    const body = leadNum ? leadNum[2] : part;
    mergeCounts(total, parseSimpleFormula(body), mult);
  }
  if (Object.keys(total).length === 0) throw new Error(`Keine gültigen Elemente in „${raw}“.`);
  return total;
}

function parseSimpleFormula(expr: string): Record<string, number> {
  let i = 0;

  function parseGroup(stopChar?: string): Record<string, number> {
    const counts: Record<string, number> = {};
    while (i < expr.length) {
      const ch = expr[i];
      if (stopChar && ch === stopChar) {
        i++;
        return counts;
      }
      if (ch === '(' || ch === '[') {
        const close = ch === '(' ? ')' : ']';
        i++;
        const inner = parseGroup(close);
        const mult = readNumber();
        mergeCounts(counts, inner, mult);
        continue;
      }
      if (/[A-Z]/.test(ch)) {
        let sym = ch;
        i++;
        if (i < expr.length && /[a-z]/.test(expr[i])) {
          sym += expr[i];
          i++;
        }
        if (!BY_SYM.has(sym)) {
          throw new Error(`Unbekanntes Elementsymbol „${sym}“.`);
        }
        const n = readNumber();
        counts[sym] = (counts[sym] ?? 0) + n;
        continue;
      }
      throw new Error(`Unerwartetes Zeichen „${ch}“ in Formel „${expr}“.`);
    }
    if (stopChar) throw new Error(`Fehlende schließende Klammer „${stopChar}“ in „${expr}“.`);
    return counts;
  }

  function readNumber(): number {
    const start = i;
    while (i < expr.length && /\d/.test(expr[i])) i++;
    return i > start ? Math.max(1, Number(expr.slice(start, i))) : 1;
  }

  return parseGroup();
}

export type MolarBreakdownItem = {
  sym: string;
  name: string;
  count: number;
  atomicMass: number;
  totalMass: number;
  pct: number;
};

export function molarMass(formula: string): { mass: number; breakdown: MolarBreakdownItem[] } {
  const counts = parseFormula(formula);
  let total = 0;
  const rows: Omit<MolarBreakdownItem, 'pct'>[] = [];
  for (const [sym, count] of Object.entries(counts)) {
    const el = BY_SYM.get(sym)!;
    const partMass = el.mass * count;
    total += partMass;
    rows.push({ sym, name: el.name, count, atomicMass: el.mass, totalMass: partMass });
  }
  return {
    mass: Math.round(total * 1000) / 1000,
    breakdown: rows.map((r) => ({
      ...r,
      totalMass: Math.round(r.totalMass * 1000) / 1000,
      pct: total > 0 ? Math.round((r.totalMass / total) * 1000) / 10 : 0,
    })),
  };
}

// ---------- Exact BigInt Rational arithmetic for chemical equation balancing ----------
type Frac = { n: bigint; d: bigint };

const bigAbs = (a: bigint) => (a < 0n ? -a : a);
function gcdBig(a: bigint, b: bigint): bigint {
  let x = bigAbs(a);
  let y = bigAbs(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}
function normFrac(n: bigint, d: bigint): Frac {
  if (d === 0n) throw new Error('Division durch Null.');
  if (n === 0n) return { n: 0n, d: 1n };
  const sign = d < 0n ? -1n : 1n;
  const g = gcdBig(n, d);
  return { n: (n * sign) / g, d: (d * sign) / g };
}
const addFrac = (a: Frac, b: Frac) => normFrac(a.n * b.d + b.n * a.d, a.d * b.d);
const subFrac = (a: Frac, b: Frac) => normFrac(a.n * b.d - b.n * a.d, a.d * b.d);
const mulFrac = (a: Frac, b: Frac) => normFrac(a.n * b.n, a.d * b.d);
const divFrac = (a: Frac, b: Frac) => normFrac(a.n * b.d, a.d * b.n);
const ZERO: Frac = { n: 0n, d: 1n };
const ONE: Frac = { n: 1n, d: 1n };

export type BalancedSpecies = {
  coef: number;
  formula: string;
  mass: number;
};

export type BalancedEquation = {
  reactants: BalancedSpecies[];
  products: BalancedSpecies[];
  formatted: string;
  elements: string[];
};

/**
 * Balances chemical equations like `"Fe + O2 -> Fe2O3"` into minimal positive integers.
 */
export function balanceEquation(rawInput: string): BalancedEquation {
  const arrowSplit = rawInput.split(/\s*(?:->|=>|→|=)\s*/);
  if (arrowSplit.length !== 2 || !arrowSplit[0].trim() || !arrowSplit[1].trim()) {
    throw new Error('Bitte Reaktionspfeil angeben, z. B. "Fe + O2 -> Fe2O3".');
  }
  const cleanSide = (side: string) =>
    side
      .split(/\s*\+\s*/)
      .map((s) => s.trim().replace(/^\d+\s+/, ''))
      .filter(Boolean);

  const leftFormulas = cleanSide(arrowSplit[0]);
  const rightFormulas = cleanSide(arrowSplit[1]);
  if (!leftFormulas.length || !rightFormulas.length) {
    throw new Error('Auf beiden Seiten wird mindestens ein Stoff benötigt.');
  }

  const allParsed = [...leftFormulas.map(parseFormula), ...rightFormulas.map(parseFormula)];
  const elements = [...new Set(allParsed.flatMap((c) => Object.keys(c)))];
  const cols = allParsed.length;
  const rows = elements.length;

  // Matrix A: reactants positive, products negative
  const M: Frac[][] = elements.map((el) =>
    allParsed.map((counts, cIdx) => {
      const val = BigInt(counts[el] ?? 0);
      return cIdx < leftFormulas.length ? { n: val, d: 1n } : { n: -val, d: 1n };
    }),
  );

  // Reduced Row Echelon Form (RREF)
  const pivots: number[] = [];
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    let piv = r;
    while (piv < rows && M[piv][c].n === 0n) piv++;
    if (piv === rows) continue;
    [M[r], M[piv]] = [M[piv], M[r]];
    const pv = M[r][c];
    for (let j = c; j < cols; j++) M[r][j] = divFrac(M[r][j], pv);
    for (let i = 0; i < rows; i++) {
      if (i === r || M[i][c].n === 0n) continue;
      const factor = M[i][c];
      for (let j = c; j < cols; j++) {
        M[i][j] = subFrac(M[i][j], mulFrac(factor, M[r][j]));
      }
    }
    pivots.push(c);
    r++;
  }

  const pivotSet = new Set(pivots);
  const freeCols = Array.from({ length: cols }, (_, idx) => idx).filter((c) => !pivotSet.has(c));
  if (freeCols.length !== 1) {
    throw new Error('Gleichung hat keine eindeutige Stöchiometrie (Elemente links/rechts prüfen).');
  }

  const freeCol = freeCols[0];
  const vec: Frac[] = Array.from({ length: cols }, () => ZERO);
  vec[freeCol] = ONE;
  for (let pr = 0; pr < pivots.length; pr++) {
    const pc = pivots[pr];
    vec[pc] = subFrac(ZERO, M[pr][freeCol]);
  }

  // Scale to minimal integers via LCM of denominators, then divide by GCD
  let lcm = 1n;
  for (const f of vec) {
    lcm = (lcm * f.d) / gcdBig(lcm, f.d);
  }
  let ints = vec.map((f) => f.n * (lcm / f.d));
  if (ints[0] < 0n) ints = ints.map((x) => -x);
  if (ints.some((x) => x <= 0n)) {
    throw new Error('Ungültige Reaktionsgleichung (mindestens ein Koeffizient wäre <= 0).');
  }
  let gAll = ints[0];
  for (const x of ints.slice(1)) gAll = gcdBig(gAll, x);
  const nums = ints.map((x) => Number(x / gAll));

  // Verify exact atom conservation
  for (const el of elements) {
    let sum = 0;
    for (let i = 0; i < cols; i++) {
      const sign = i < leftFormulas.length ? 1 : -1;
      sum += sign * nums[i] * (allParsed[i][el] ?? 0);
    }
    if (sum !== 0) throw new Error('Elementbilanz fehlgeschlagen.');
  }

  const reactants = leftFormulas.map((formula, i) => ({
    coef: nums[i],
    formula,
    mass: molarMass(formula).mass,
  }));
  const products = rightFormulas.map((formula, i) => ({
    coef: nums[leftFormulas.length + i],
    formula,
    mass: molarMass(formula).mass,
  }));

  const fmtSide = (list: BalancedSpecies[]) => list.map((s) => `${s.coef > 1 ? s.coef + ' ' : ''}${s.formula}`).join(' + ');
  return {
    reactants,
    products,
    formatted: `${fmtSide(reactants)} → ${fmtSide(products)}`,
    elements,
  };
}

/** Computes theoretical stoichiometry for every species from `givenIndex` (in combined reactants+products list). */
export function solveStoichiometry(
  eq: BalancedEquation,
  givenIndex: number,
  givenGrams: number,
): { species: { formula: string; side: 'reactant' | 'product'; coef: number; mol: number; grams: number }[] } {
  const all = [
    ...eq.reactants.map((r) => ({ ...r, side: 'reactant' as const })),
    ...eq.products.map((p) => ({ ...p, side: 'product' as const })),
  ];
  const ref = all[givenIndex];
  if (!ref || ref.mass <= 0) return { species: [] };
  const refMol = Math.max(0, givenGrams) / ref.mass;
  const extent = refMol / ref.coef;
  return {
    species: all.map((s) => {
      const mol = extent * s.coef;
      return {
        formula: s.formula,
        side: s.side,
        coef: s.coef,
        mol: Math.round(mol * 10000) / 10000,
        grams: Math.round(mol * s.mass * 1000) / 1000,
      };
    }),
  };
}

/**
 * Generates an exact titration pH curve (H+ solved from charge balance including Kw = 1e-14).
 */
export function titrationCurve(opts: {
  strongAcid: boolean;
  pKa?: number;
  cAcid: number;
  vAcidMl: number;
  cBase: number;
  maxBaseMl?: number;
  steps?: number;
}): {
  points: { vMl: number; pH: number }[];
  eqVolumeMl: number;
  eqPh: number;
  indicator: string;
} {
  const cAcid = Math.max(0.001, opts.cAcid);
  const vAcidMl = Math.max(1, opts.vAcidMl);
  const cBase = Math.max(0.001, opts.cBase);
  const eqVolumeMl = (cAcid * vAcidMl) / cBase;
  const maxBaseMl = Math.max(eqVolumeMl * 2, opts.maxBaseMl ?? eqVolumeMl * 2);
  const steps = Math.max(20, opts.steps ?? 80);
  const Kw = 1e-14;
  const Ka = opts.strongAcid ? 1e6 : Math.pow(10, -(opts.pKa ?? 4.76));

  const solvePh = (vBaseMl: number): number => {
    const vTot = vAcidMl + vBaseMl;
    const ca = (cAcid * vAcidMl) / vTot;
    const cb = (cBase * vBaseMl) / vTot;
    // Binary search on pH in [0, 14] via charge balance:
    // Strong acid: [H+] + cb = Kw/[H+] + ca  => f(h) = h + cb - Kw/h - ca = 0
    // Weak acid: [H+] + cb = Kw/[H+] + ca * Ka / ([H+] + Ka)
    let lo = 0;
    let hi = 14;
    for (let it = 0; it < 50; it++) {
      const mid = (lo + hi) * 0.5;
      const h = Math.pow(10, -mid);
      const aMinus = opts.strongAcid ? ca : ca * (Ka / (h + Ka));
      const balance = h + cb - Kw / h - aMinus;
      // As pH increases, h decreases, balance becomes negative -> move hi or lo
      if (balance > 0) lo = mid;
      else hi = mid;
    }
    return Math.round(((lo + hi) * 0.5) * 100) / 100;
  };

  const points: { vMl: number; pH: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const vMl = Math.round(((i / steps) * maxBaseMl) * 100) / 100;
    points.push({ vMl, pH: solvePh(vMl) });
  }
  const eqPh = solvePh(eqVolumeMl);
  const indicator = eqPh < 6 ? 'Methylorange (pH 3,1–4,4)' : eqPh > 8 ? 'Phenolphthalein (pH 8,2–10,0)' : 'Bromthymolblau (pH 6,0–7,6)';
  return {
    points,
    eqVolumeMl: Math.round(eqVolumeMl * 100) / 100,
    eqPh,
    indicator,
  };
}

export type ChemistryLabTab = 'balance' | 'molar' | 'stoich' | 'titration';

/** Automatically matches a chemistry lab tab (titration, stoichiometry, molar mass, balancer) for a topic. Pure – tested. */
export function matchChemistryLabForTopic(topic: string, domain?: string): { tab: ChemistryLabTab; equation?: string; formula?: string; ask: string } | null {
  if (domain && domain !== 'general' && domain !== 'math') return null;
  const t = topic.toLowerCase();
  if (/\b(titration|titrationskurve|ph[- ]?wert|säure[- ]?base|pufferlösung|pks|pka|neutralisation|äquivalenzpunkt)\b/.test(t)) {
    return { tab: 'titration', ask: 'Verändere pKs-Wert und Konzentrationen und beobachte Äquivalenzpunkt sowie Pufferbereich.' };
  }
  if (/\b(stöchiometrie|stoffmenge|molare\s+konzentration|molarität|reaktionsausbeute)\b/.test(t)) {
    return { tab: 'stoich', equation: 'C6H12O6 + O2 -> CO2 + H2O', ask: 'Berechne aus einer gegebenen Masse direkt Stoffmengen und Ausbeuten aller Reaktionspartner.' };
  }
  if (/\b(molmasse|molare\s+masse|periodensystem|atommasse|summenformel|avogadro)\b/.test(t)) {
    return { tab: 'molar', formula: 'Ca(OH)2', ask: 'Prüfe beliebige Summenformeln und vergleiche molare Masse sowie Element-Zusammensetzung.' };
  }
  if (/\b(reaktionsgleichung|redoxreaktion|chemische[rn]?\s+reaktion|reaktionen\s+ausgleichen)\b/.test(t)) {
    return { tab: 'balance', equation: 'Fe + O2 -> Fe2O3', ask: 'Teste eigene Reaktionsgleichungen und prüfe die exakt ausgeglichenen Koeffizienten.' };
  }
  return null;
}
