/**
 * Safe scientific calculator evaluator & unit converter for Merkora Tools (100% offline, no eval).
 * Pure – tested in scripts/test-srs.mts.
 */

export type AngleMode = 'deg' | 'rad';

const FUNCS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'abs', 'ln', 'log', 'exp', 'floor', 'ceil', 'round']);

type Tok = { kind: 'num'; val: number } | { kind: 'id'; val: string } | { kind: 'op'; val: string };

function tokenize(raw: string): Tok[] | null {
  const s = raw
    .trim()
    .replace(/,/g, '.')
    .replace(/×|·/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/−|–/g, '-')
    .replace(/π/g, 'pi')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[\d.]/.test(ch)) {
      const m = /^\d*(?:\.\d+)?(?:e[+-]?\d+)?/i.exec(s.slice(i));
      if (!m || !m[0] || m[0] === '.') return null;
      const n = Number(m[0]);
      if (!Number.isFinite(n)) return null;
      out.push({ kind: 'num', val: n });
      i += m[0].length;
      continue;
    }
    if (/[a-z]/i.test(ch)) {
      const m = /^[a-z]+/i.exec(s.slice(i))!;
      out.push({ kind: 'id', val: m[0].toLowerCase() });
      i += m[0].length;
      continue;
    }
    if ('+-*/^%()!'.includes(ch)) {
      out.push({ kind: 'op', val: ch });
      i++;
      continue;
    }
    return null;
  }
  // Insert implicit multiplication: 2pi, 2(3+4), (2)(3), 3sin(30), pi(2)
  const expanded: Tok[] = [];
  for (let k = 0; k < out.length; k++) {
    const cur = out[k];
    const prev = expanded[expanded.length - 1];
    if (prev) {
      const prevVal = prev.kind === 'num' || (prev.kind === 'id' && !FUNCS.has(prev.val)) || (prev.kind === 'op' && (prev.val === ')' || prev.val === '!'));
      const curStart = cur.kind === 'num' || cur.kind === 'id' || (cur.kind === 'op' && cur.val === '(');
      if (prevVal && curStart) expanded.push({ kind: 'op', val: '*' });
    }
    expanded.push(cur);
  }
  return expanded;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/** Evaluates a scientific math expression safely (returns NaN on invalid input). */
export function evalCalcExpr(raw: string, angle: AngleMode = 'deg', vars?: Record<string, number>): number {
  const toks = tokenize(raw);
  if (!toks || !toks.length) return NaN;
  let pos = 0;
  const peek = () => toks[pos];
  const take = () => toks[pos++];
  const toRad = (v: number) => (angle === 'deg' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angle === 'deg' ? (v * 180) / Math.PI : v);

  function parseAdd(): number {
    let v = parseMul();
    while (peek()?.kind === 'op' && (peek()!.val === '+' || peek()!.val === '-')) {
      const op = take().val;
      const r = parseMul();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  function parseMul(): number {
    let v = parsePow();
    while (peek()?.kind === 'op' && (peek()!.val === '*' || peek()!.val === '/' || peek()!.val === '%')) {
      const op = take().val;
      const r = parsePow();
      v = op === '*' ? v * r : op === '/' ? v / r : v % r;
    }
    return v;
  }
  function parsePow(): number {
    const base = parseUnary();
    if (peek()?.kind === 'op' && peek()!.val === '^') {
      take();
      return Math.pow(base, parsePow());
    }
    return base;
  }
  function parseUnary(): number {
    if (peek()?.kind === 'op' && (peek()!.val === '+' || peek()!.val === '-')) {
      const op = take().val;
      const v = parseUnary();
      return op === '-' ? -v : v;
    }
    return parsePostfix();
  }
  function parsePostfix(): number {
    let v = parsePrimary();
    while (peek()?.kind === 'op') {
      if (peek()!.val === '!') {
        take();
        v = factorial(v);
        continue;
      }
      if (peek()!.val === '%') {
        const after = toks![pos + 1];
        const isBinaryMod =
          after &&
          (after.kind === 'num' || after.kind === 'id' || (after.kind === 'op' && after.val === '('));
        if (!isBinaryMod) {
          take();
          v = v / 100;
          continue;
        }
      }
      break;
    }
    return v;
  }
  function parsePrimary(): number {
    const t = peek();
    if (!t) return NaN;
    if (t.kind === 'num') {
      take();
      return t.val;
    }
    if (t.kind === 'id') {
      take();
      if (t.val === 'pi') return Math.PI;
      if (t.val === 'e') return Math.E;
      if (vars && Object.prototype.hasOwnProperty.call(vars, t.val)) return vars[t.val];
      if (FUNCS.has(t.val)) {
        let arg: number;
        if (peek()?.kind === 'op' && peek()!.val === '(') {
          take();
          arg = parseAdd();
          if (peek()?.kind !== 'op' || peek()!.val !== ')') return NaN;
          take();
        } else {
          arg = parseUnary();
        }
        switch (t.val) {
          case 'sin': return Math.sin(toRad(arg));
          case 'cos': return Math.cos(toRad(arg));
          case 'tan': return Math.tan(toRad(arg));
          case 'asin': return fromRad(Math.asin(arg));
          case 'acos': return fromRad(Math.acos(arg));
          case 'atan': return fromRad(Math.atan(arg));
          case 'sqrt': return Math.sqrt(arg);
          case 'abs': return Math.abs(arg);
          case 'ln': return Math.log(arg);
          case 'log': return Math.log10(arg);
          case 'exp': return Math.exp(arg);
          case 'floor': return Math.floor(arg);
          case 'ceil': return Math.ceil(arg);
          case 'round': return Math.round(arg);
        }
      }
      return NaN;
    }
    if (t.kind === 'op' && t.val === '(') {
      take();
      const v = parseAdd();
      if (peek()?.kind !== 'op' || peek()!.val !== ')') return NaN;
      take();
      return v;
    }
    return NaN;
  }

  const res = parseAdd();
  if (pos !== toks.length || !Number.isFinite(res)) return NaN;
  return Math.abs(res) < 1e-12 ? 0 : res;
}

/** Formats a number cleanly in German style (trimmed trailing zeros). */
export function fmtCalc(n: number): string {
  if (!Number.isFinite(n)) return 'Fehler';
  if (Math.abs(n) >= 1e12 || (n !== 0 && Math.abs(n) < 1e-7)) return n.toExponential(6).replace('.', ',');
  const rounded = Math.round(n * 1e10) / 1e10;
  return String(rounded).replace('.', ',');
}

/** Approximates a decimal as a clean reduced fraction (denominator <= 100) if exact enough. */
export function toFraction(n: number): string | null {
  if (!Number.isFinite(n) || Number.isInteger(n) || Math.abs(n) > 1e5) return null;
  const sign = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  let bestNum = 0, bestDen = 1, bestErr = Infinity;
  for (let d = 2; d <= 100; d++) {
    const num = Math.round(abs * d);
    const err = Math.abs(abs - num / d);
    if (err < bestErr) {
      bestErr = err;
      bestNum = num;
      bestDen = d;
    }
  }
  if (bestErr > 1e-6 || bestNum === 0) return null;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(bestNum, bestDen);
  return `${sign}${bestNum / g}/${bestDen / g}`;
}

// ---------- Unit Converter ----------
export type UnitDef = { id: string; label: string; toBase: (v: number) => number; fromBase: (v: number) => number };
export type UnitCategory = { id: string; label: string; units: UnitDef[] };

const lin = (id: string, label: string, factor: number): UnitDef => ({
  id,
  label,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    label: 'Länge',
    units: [
      lin('mm', 'Millimeter (mm)', 0.001),
      lin('cm', 'Zentimeter (cm)', 0.01),
      lin('m', 'Meter (m)', 1),
      lin('km', 'Kilometer (km)', 1000),
      lin('in', 'Zoll (in)', 0.0254),
      lin('ft', 'Fuß (ft)', 0.3048),
      lin('mi', 'Meile (mi)', 1609.344),
    ],
  },
  {
    id: 'mass',
    label: 'Masse',
    units: [
      lin('mg', 'Milligramm (mg)', 1e-6),
      lin('g', 'Gramm (g)', 0.001),
      lin('kg', 'Kilogramm (kg)', 1),
      lin('t', 'Tonne (t)', 1000),
      lin('lb', 'Pfund (lb)', 0.45359237),
    ],
  },
  {
    id: 'time',
    label: 'Zeit',
    units: [
      lin('ms', 'Millisekunde (ms)', 0.001),
      lin('s', 'Sekunde (s)', 1),
      lin('min', 'Minute (min)', 60),
      lin('h', 'Stunde (h)', 3600),
      lin('d', 'Tag (d)', 86400),
    ],
  },
  {
    id: 'speed',
    label: 'Geschwindigkeit',
    units: [
      lin('ms', 'm/s', 1),
      lin('kmh', 'km/h', 1 / 3.6),
      lin('mph', 'mph', 0.44704),
      lin('kn', 'Knoten (kn)', 0.514444),
    ],
  },
  {
    id: 'temp',
    label: 'Temperatur',
    units: [
      { id: 'c', label: 'Celsius (°C)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'k', label: 'Kelvin (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
      { id: 'f', label: 'Fahrenheit (°F)', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
    ],
  },
  {
    id: 'energy',
    label: 'Energie',
    units: [
      lin('j', 'Joule (J)', 1),
      lin('kj', 'Kilojoule (kJ)', 1000),
      lin('cal', 'Kalorie (cal)', 4.184),
      lin('kcal', 'Kilokalorie (kcal)', 4184),
      lin('wh', 'Wattstunde (Wh)', 3600),
      lin('kwh', 'Kilowattstunde (kWh)', 3_600_000),
    ],
  },
  {
    id: 'data',
    label: 'Datenmengen',
    units: [
      lin('bit', 'Bit (b)', 0.125),
      lin('b', 'Byte (B)', 1),
      lin('kb', 'Kilobyte (KB)', 1024),
      lin('mb', 'Megabyte (MB)', 1024 ** 2),
      lin('gb', 'Gigabyte (GB)', 1024 ** 3),
      lin('tb', 'Terabyte (TB)', 1024 ** 4),
    ],
  },
  {
    id: 'angle',
    label: 'Winkel',
    units: [
      lin('deg', 'Grad (°)', 1),
      lin('rad', 'Radiant (rad)', 180 / Math.PI),
      lin('gon', 'Gon (gon)', 0.9),
    ],
  },
];

export function convertUnit(value: number, categoryId: string, fromId: string, toId: string): number {
  if (!Number.isFinite(value)) return NaN;
  const cat = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!cat) return NaN;
  const from = cat.units.find((u) => u.id === fromId);
  const to = cat.units.find((u) => u.id === toId);
  if (!from || !to) return NaN;
  return to.fromBase(from.toBase(value));
}

// ---------- Calculator 2.0: Variables, 2D Function Plotter & Equation Solvers ----------

const RESERVED_IDS = new Set([...FUNCS, 'pi', 'e', 'x']);

/** Parses variable assignments like `a = sqrt(2) * 5`. Rejects reserved constants/functions. */
export function parseAssignment(raw: string): { name: string; expr: string } | null {
  const m = /^\s*([a-z]+)\s*=\s*(.+)$/i.exec(raw);
  if (!m) return null;
  const name = m[1].toLowerCase();
  if (RESERVED_IDS.has(name)) return null;
  const expr = m[2].trim();
  if (!expr) return null;
  return { name, expr };
}

export interface PlotPoint {
  x: number;
  y: number | null;
}

/** Evaluates `expr` across `[xMin, xMax]` with `x` bound; asymptotes become `null` breaks. */
export function samplePlot(
  expr: string,
  xMin: number,
  xMax: number,
  samples = 240,
  angle: AngleMode = 'rad',
  vars?: Record<string, number>,
): PlotPoint[] {
  if (!expr.trim() || !Number.isFinite(xMin) || !Number.isFinite(xMax) || xMax <= xMin) return [];
  const n = Math.max(24, Math.min(800, Math.round(samples)));
  const span = xMax - xMin;
  const out: PlotPoint[] = [];
  let prevY: number | null = null;
  const maxJump = Math.max(50, span * 12);
  for (let i = 0; i <= n; i++) {
    const x = xMin + (span * i) / n;
    const y = evalCalcExpr(expr, angle, { ...(vars ?? {}), x });
    if (!Number.isFinite(y) || Math.abs(y) > 1e6) {
      out.push({ x, y: null });
      prevY = null;
    } else if (prevY !== null && Math.abs(y - prevY) > maxJump) {
      out.push({ x, y: null });
      prevY = y;
    } else {
      out.push({ x, y });
      prevY = y;
    }
  }
  return out;
}

/** Central difference numerical derivative f'(x). */
export function numericDerivative(
  expr: string,
  x: number,
  angle: AngleMode = 'rad',
  vars?: Record<string, number>,
): number {
  const h = 1e-5;
  const baseVars = vars ?? {};
  const y1 = evalCalcExpr(expr, angle, { ...baseVars, x: x + h });
  const y0 = evalCalcExpr(expr, angle, { ...baseVars, x: x - h });
  if (!Number.isFinite(y1) || !Number.isFinite(y0)) return NaN;
  const d = (y1 - y0) / (2 * h);
  return Math.abs(d) < 1e-10 ? 0 : d;
}

/** Approximates real roots of f(x) = 0 on `[xMin, xMax]` using sampling + bisection. */
export function findRoots(
  expr: string,
  xMin: number,
  xMax: number,
  angle: AngleMode = 'rad',
  vars?: Record<string, number>,
): number[] {
  if (!expr.trim() || xMax <= xMin) return [];
  const steps = 260;
  const span = xMax - xMin;
  const f = (vx: number) => evalCalcExpr(expr, angle, { ...(vars ?? {}), x: vx });
  const roots: number[] = [];

  const pushRoot = (r: number) => {
    const clean = Math.abs(r) < 1e-7 ? 0 : Math.round(r * 1e6) / 1e6;
    if (!roots.some((prev) => Math.abs(prev - clean) < 1e-3)) roots.push(clean);
  };

  let px = xMin;
  let py = f(px);
  for (let i = 1; i <= steps; i++) {
    const cx = xMin + (span * i) / steps;
    const cy = f(cx);
    if (Number.isFinite(py) && Math.abs(py) < 1e-7) pushRoot(px);
    if (Number.isFinite(py) && Number.isFinite(cy) && py * cy < 0 && Math.abs(py - cy) < span * 20) {
      let lo = px;
      let hi = cx;
      let flo = py;
      for (let k = 0; k < 32; k++) {
        const mid = (lo + hi) / 2;
        const fmid = f(mid);
        if (!Number.isFinite(fmid)) break;
        if (Math.abs(fmid) < 1e-10) {
          lo = hi = mid;
          break;
        }
        if (flo * fmid <= 0) {
          hi = mid;
        } else {
          lo = mid;
          flo = fmid;
        }
      }
      const rx = (lo + hi) / 2;
      if (Math.abs(f(rx)) < 1e-2) pushRoot(rx);
    }
    px = cx;
    py = cy;
    if (roots.length >= 12) break;
  }
  if (Number.isFinite(py) && Math.abs(py) < 1e-7) pushRoot(px);
  return roots;
}

export interface QuadraticSolution {
  kind: 'linear' | 'two' | 'one' | 'complex' | 'none';
  roots: number[];
  discriminant: number;
  vertexX?: number;
  vertexY?: number;
  note: string;
}

/** Solves ax^2 + bx + c = 0 cleanly (with linear fallback if a = 0 and vertex info). */
export function solveQuadratic(a: number, b: number, c: number): QuadraticSolution {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
    return { kind: 'none', roots: [], discriminant: NaN, note: 'Ungültige Koeffizienten.' };
  }
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) {
      return {
        kind: 'none',
        roots: [],
        discriminant: 0,
        note: Math.abs(c) < 1e-12 ? '0 = 0 (unendlich viele Lösungen).' : `${fmtCalc(c)} = 0 (keine Lösung).`,
      };
    }
    const r = -c / b;
    return {
      kind: 'linear',
      roots: [Math.abs(r) < 1e-12 ? 0 : r],
      discriminant: b * b,
      note: `Lineare Gleichung: x = ${fmtCalc(r)}`,
    };
  }
  const d = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;
  if (d > 1e-12) {
    const sq = Math.sqrt(d);
    const x1 = (-b - sq) / (2 * a);
    const x2 = (-b + sq) / (2 * a);
    const sorted = [x1, x2].sort((u, v) => u - v);
    return {
      kind: 'two',
      roots: sorted,
      discriminant: d,
      vertexX: vx,
      vertexY: vy,
      note: `Zwei reelle Nullstellen (D = ${fmtCalc(d)})`,
    };
  }
  if (Math.abs(d) <= 1e-12) {
    return {
      kind: 'one',
      roots: [Math.abs(vx) < 1e-12 ? 0 : vx],
      discriminant: 0,
      vertexX: vx,
      vertexY: vy,
      note: `Doppelte Nullstelle bei x = ${fmtCalc(vx)}`,
    };
  }
  const imag = Math.sqrt(-d) / (2 * Math.abs(a));
  return {
    kind: 'complex',
    roots: [],
    discriminant: d,
    vertexX: vx,
    vertexY: vy,
    note: `Keine reelle Lösung (D < 0): ${fmtCalc(vx)} ± ${fmtCalc(imag)}·i`,
  };
}

export interface LinearSystemSolution {
  status: 'unique' | 'infinite' | 'inconsistent' | 'invalid';
  solution: number[];
  det?: number;
  note: string;
}

/** Solves an n x n linear system A*x = b using Gaussian elimination with partial pivoting. */
export function solveLinearSystem(matrix: number[][], rhs: number[]): LinearSystemSolution {
  const n = matrix.length;
  if (n === 0 || rhs.length !== n || matrix.some((row) => row.length !== n)) {
    return { status: 'invalid', solution: [], note: 'Ungültige Matrixgröße.' };
  }
  const aug = matrix.map((row, i) => [...row, rhs[i]]);
  if (aug.some((row) => row.some((v) => !Number.isFinite(v)))) {
    return { status: 'invalid', solution: [], note: 'Bitte gültige Zahlen eingeben.' };
  }

  let detSign = 1;
  let det = 1;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
    }
    if (pivot !== col) {
      [aug[col], aug[pivot]] = [aug[pivot], aug[col]];
      detSign = -detSign;
    }
    const diag = aug[col][col];
    det *= diag;
    if (Math.abs(diag) < 1e-11) {
      det = 0;
      continue;
    }
    for (let r = col + 1; r < n; r++) {
      const factor = aug[r][col] / diag;
      for (let c = col; c <= n; c++) aug[r][c] -= factor * aug[col][c];
    }
  }
  det *= detSign;

  // Check singular/inconsistent rows
  let singular = false;
  for (let r = 0; r < n; r++) {
    const rowZero = aug[r].slice(0, n).every((v) => Math.abs(v) < 1e-9);
    if (rowZero) {
      if (Math.abs(aug[r][n]) > 1e-7) {
        return { status: 'inconsistent', solution: [], det: 0, note: 'Widerspruch: System hat keine Lösung.' };
      }
      singular = true;
    }
  }
  if (singular || Math.abs(det) < 1e-11) {
    return { status: 'infinite', solution: [], det: 0, note: 'Determinante = 0: Unendlich viele Lösungen (abhängige Gleichungen).' };
  }

  const sol = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = aug[r][n];
    for (let c = r + 1; c < n; c++) sum -= aug[r][c] * sol[c];
    const val = sum / aug[r][r];
    sol[r] = Math.abs(val) < 1e-12 ? 0 : val;
  }
  return { status: 'unique', solution: sol, det, note: `Eindeutige Lösung (det = ${fmtCalc(det)})` };
}
