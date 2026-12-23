/**
 * Pure-TS statistics, regression, hypothesis testing, CSV parsing, classification & mission-goal engine
 * for Merkora's interactive Data & Regression Lab (ENG-STEM-01 + TOOL-04).
 * 100 % offline, zero DOM/React dependencies.
 */

export type DataPoint = {
  id?: string;
  x: number;
  y: number;
  cls?: 0 | 1;
  label?: string;
};

export type DataLabMode = 'regression' | 'outliers' | 'classify' | 'analyzer';

export type LinearBoundary = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type DescriptiveStats = {
  n: number;
  mean: number;
  median: number;
  sd: number;
  sampleSd: number;
  variance: number;
  sampleVariance: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  outliers: number[];
};

export type LinearRegressionResult = {
  n: number;
  slope: number;
  intercept: number;
  r: number;
  r2: number;
  sse: number;
  sst: number;
  rmse: number;
  residuals: number[];
  predict: (x: number) => number;
};

export type ExponentialRegressionResult = {
  valid: boolean;
  n: number;
  a: number;
  b: number;
  r2: number;
  sse: number;
  predict: (x: number) => number;
};

export type WelchTTestResult = {
  valid: boolean;
  t: number;
  df: number;
  p: number;
  meanA: number;
  meanB: number;
  sdA: number;
  sdB: number;
  nA: number;
  nB: number;
  diff: number;
  significant: boolean;
};

export type ChiSquareResult = {
  valid: boolean;
  chi2: number;
  df: number;
  p: number;
  observed: number[];
  expected: number[];
  significant: boolean;
};

export type ParsedCsvDataset = {
  headers: string[];
  rows: number[][];
  textRows: string[][];
  numericColumns: number[];
  delimiter: string;
  warnings: string[];
};

export type HistogramBin = {
  from: number;
  to: number;
  count: number;
  freq: number;
};

export type ClassificationResult = {
  accuracy: number;
  correct: number;
  total: number;
  misclassifiedIndices: number[];
  flipped: boolean;
  sideOf: (x: number, y: number) => 0 | 1;
};

export type DataLabGoal = {
  metric: 'r' | 'r2' | 'sse' | 'meanDiff' | 'accuracy';
  op: '>=' | '<=' | 'between';
  target: number;
  maxTarget?: number;
  minPoints?: number;
  description?: string;
};

export type DataLabGoalCheck = {
  met: boolean;
  value: number;
  targetLabel: string;
  summary: string;
  detail?: string;
};

export type DataSamplePreset = {
  id: string;
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  csv: string;
  recommendedMode: DataLabMode;
  recommendedReg: 'linear' | 'exp';
};

/* ---------- descriptive statistics ---------- */

function quantileSorted(sorted: number[], q: number): number {
  const n = sorted.length;
  if (n === 0) return 0;
  if (n === 1) return sorted[0];
  const pos = q * (n - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  const frac = pos - lo;
  return sorted[lo] * (1 - frac) + sorted[hi] * frac;
}

export function computeDescriptive(values: number[]): DescriptiveStats {
  const clean = values.filter((v) => Number.isFinite(v));
  const n = clean.length;
  if (n === 0) {
    return {
      n: 0,
      mean: 0,
      median: 0,
      sd: 0,
      sampleSd: 0,
      variance: 0,
      sampleVariance: 0,
      min: 0,
      max: 0,
      q1: 0,
      q3: 0,
      iqr: 0,
      lowerFence: 0,
      upperFence: 0,
      outliers: [],
    };
  }
  const sorted = [...clean].sort((a, b) => a - b);
  const mean = clean.reduce((s, v) => s + v, 0) / n;
  const median = quantileSorted(sorted, 0.5);
  const q1 = quantileSorted(sorted, 0.25);
  const q3 = quantileSorted(sorted, 0.75);
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const sumSq = clean.reduce((s, v) => s + (v - mean) ** 2, 0);
  const variance = sumSq / n;
  const sampleVariance = n > 1 ? sumSq / (n - 1) : 0;
  const outliers = sorted.filter((v) => v < lowerFence || v > upperFence);

  return {
    n,
    mean,
    median,
    sd: Math.sqrt(variance),
    sampleSd: Math.sqrt(sampleVariance),
    variance,
    sampleVariance,
    min: sorted[0],
    max: sorted[n - 1],
    q1,
    q3,
    iqr,
    lowerFence,
    upperFence,
    outliers,
  };
}

export function computeHistogram(values: number[], binCount?: number): HistogramBin[] {
  const clean = values.filter((v) => Number.isFinite(v));
  if (clean.length === 0) return [];
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const k = Math.max(
    2,
    Math.min(20, Math.round(binCount ?? Math.max(4, Math.min(12, Math.ceil(Math.log2(clean.length) + 1))))),
  );
  if (Math.abs(max - min) < 1e-12) {
    return [{ from: min - 0.5, to: max + 0.5, count: clean.length, freq: 1 }];
  }
  const width = (max - min) / k;
  const bins: HistogramBin[] = Array.from({ length: k }, (_, i) => ({
    from: min + i * width,
    to: min + (i + 1) * width,
    count: 0,
    freq: 0,
  }));
  for (const v of clean) {
    const idx = Math.min(k - 1, Math.max(0, Math.floor((v - min) / width)));
    bins[idx].count += 1;
  }
  for (const b of bins) b.freq = b.count / clean.length;
  return bins;
}

/* ---------- regression ---------- */

export function linearRegression(points: DataPoint[]): LinearRegressionResult {
  const clean = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const n = clean.length;
  if (n === 0) {
    return {
      n: 0,
      slope: 0,
      intercept: 0,
      r: 0,
      r2: 0,
      sse: 0,
      sst: 0,
      rmse: 0,
      residuals: [],
      predict: () => 0,
    };
  }
  const meanX = clean.reduce((s, p) => s + p.x, 0) / n;
  const meanY = clean.reduce((s, p) => s + p.y, 0) / n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of clean) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }
  const slope = sxx > 1e-12 ? sxy / sxx : 0;
  const intercept = meanY - slope * meanX;
  const predict = (x: number) => slope * x + intercept;
  const residuals = clean.map((p) => p.y - predict(p.x));
  const sse = residuals.reduce((s, e) => s + e * e, 0);
  const sst = syy;
  const rRaw = sxx > 1e-12 && syy > 1e-12 ? sxy / Math.sqrt(sxx * syy) : 0;
  const r = Math.max(-1, Math.min(1, rRaw));
  const r2 = sst > 1e-12 ? Math.max(0, Math.min(1, 1 - sse / sst)) : r * r;
  const rmse = Math.sqrt(sse / n);

  return { n, slope, intercept, r, r2, sse, sst, rmse, residuals, predict };
}

export function exponentialRegression(points: DataPoint[]): ExponentialRegressionResult {
  const pos = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && p.y > 0);
  const n = pos.length;
  if (n < 2) {
    return { valid: false, n, a: 1, b: 0, r2: 0, sse: 0, predict: () => 0 };
  }
  const logPts: DataPoint[] = pos.map((p) => ({ x: p.x, y: Math.log(p.y) }));
  const lin = linearRegression(logPts);
  const a = Math.exp(lin.intercept);
  const b = lin.slope;
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return { valid: false, n, a: 1, b: 0, r2: 0, sse: 0, predict: () => 0 };
  }
  const predict = (x: number) => a * Math.exp(b * x);
  const meanY = pos.reduce((s, p) => s + p.y, 0) / n;
  let sse = 0;
  let sst = 0;
  for (const p of pos) {
    const pred = predict(p.x);
    sse += (p.y - pred) ** 2;
    sst += (p.y - meanY) ** 2;
  }
  const r2 = sst > 1e-12 ? Math.max(0, Math.min(1, 1 - sse / sst)) : lin.r2;
  return { valid: true, n, a, b, r2, sse, predict };
}

/* ---------- special functions for offline hypothesis tests ---------- */

function logGamma(z: number): number {
  const cof = [
    76.18009172947146,
    -86.50532032941677,
    24.01409824083091,
    -1.231739572450155,
    0.001208650973866179,
    -0.000005395239384953,
  ];
  let x = z;
  let y = z;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) {
    y += 1;
    ser += cof[j] / y;
  }
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}

function betacf(a: number, b: number, x: number): number {
  const MAXIT = 200;
  const EPS = 3e-12;
  const FPMIN = 1e-30;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

function regIncompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

function regUpperGamma(a: number, x: number): number {
  if (x <= 0) return 1;
  if (a <= 0) return 0;
  const gln = logGamma(a);
  if (x < a + 1) {
    // Series representation for P(a, x), then return 1 - P
    let ap = a;
    let sum = 1 / a;
    let del = sum;
    for (let n = 1; n <= 200; n++) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 3e-12) break;
    }
    const p = sum * Math.exp(-x + a * Math.log(x) - gln);
    return Math.max(0, Math.min(1, 1 - p));
  }
  // Continued fraction for Q(a, x)
  const FPMIN = 1e-30;
  let b = x + 1 - a;
  let c = 1 / FPMIN;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 200; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 3e-12) break;
  }
  return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - gln) * h));
}

/* ---------- hypothesis tests (100 % offline) ---------- */

export function welchTTest(groupA: number[], groupB: number[]): WelchTTestResult {
  const a = groupA.filter((v) => Number.isFinite(v));
  const b = groupB.filter((v) => Number.isFinite(v));
  const nA = a.length;
  const nB = b.length;
  const sA = computeDescriptive(a);
  const sB = computeDescriptive(b);
  if (nA < 2 || nB < 2) {
    return {
      valid: false,
      t: 0,
      df: 0,
      p: 1,
      meanA: sA.mean,
      meanB: sB.mean,
      sdA: sA.sampleSd,
      sdB: sB.sampleSd,
      nA,
      nB,
      diff: sA.mean - sB.mean,
      significant: false,
    };
  }
  const vA = sA.sampleVariance / nA;
  const vB = sB.sampleVariance / nB;
  const se = Math.sqrt(vA + vB);
  if (se < 1e-12) {
    const same = Math.abs(sA.mean - sB.mean) < 1e-12;
    return {
      valid: true,
      t: same ? 0 : sA.mean > sB.mean ? 99 : -99,
      df: nA + nB - 2,
      p: same ? 1 : 0,
      meanA: sA.mean,
      meanB: sB.mean,
      sdA: sA.sampleSd,
      sdB: sB.sampleSd,
      nA,
      nB,
      diff: sA.mean - sB.mean,
      significant: !same,
    };
  }
  const t = (sA.mean - sB.mean) / se;
  const dfNum = (vA + vB) ** 2;
  const dfDen = (vA * vA) / (nA - 1) + (vB * vB) / (nB - 1);
  const df = dfDen > 0 ? dfNum / dfDen : nA + nB - 2;
  const x = df / (df + t * t);
  const p = Math.max(0, Math.min(1, regIncompleteBeta(x, df / 2, 0.5)));

  return {
    valid: true,
    t,
    df,
    p,
    meanA: sA.mean,
    meanB: sB.mean,
    sdA: sA.sampleSd,
    sdB: sB.sampleSd,
    nA,
    nB,
    diff: sA.mean - sB.mean,
    significant: p < 0.05,
  };
}

export function chiSquareGoodnessOfFit(observed: number[], expected?: number[]): ChiSquareResult {
  const obs = observed.filter((v) => Number.isFinite(v) && v >= 0);
  const k = obs.length;
  const total = obs.reduce((s, v) => s + v, 0);
  if (k < 2 || total <= 0) {
    return { valid: false, chi2: 0, df: 0, p: 1, observed: obs, expected: [], significant: false };
  }
  const exp =
    expected && expected.length === k
      ? expected.map((v) => Math.max(1e-9, v))
      : Array.from({ length: k }, () => total / k);
  let chi2 = 0;
  for (let i = 0; i < k; i++) {
    chi2 += (obs[i] - exp[i]) ** 2 / exp[i];
  }
  const df = k - 1;
  const p = regUpperGamma(df / 2, chi2 / 2);
  return {
    valid: true,
    chi2,
    df,
    p,
    observed: obs,
    expected: exp,
    significant: p < 0.05,
  };
}

/* ---------- CSV / TSV parsing with German decimal support ---------- */

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export function parseLocalizedNumber(raw: string): number {
  const cleaned = raw.trim().replace(/^["']|["']$/g, '').replace(/\s+/g, '');
  if (!cleaned) return Number.NaN;
  // Handle German thousands + decimal comma: e.g. 1.234,56
  if (/^-?\d{1,3}(\.\d{3})+,\d+$/.test(cleaned)) {
    return Number(cleaned.replace(/\./g, '').replace(',', '.'));
  }
  // Handle German decimal comma: e.g. 3,14 or -0,5
  if (/^-?\d+,\d+$/.test(cleaned)) {
    return Number(cleaned.replace(',', '.'));
  }
  // Standard number
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : Number.NaN;
}

function detectDelimiter(lines: string[]): string {
  const sample = lines.slice(0, Math.min(8, lines.length));
  const candidates = ['\t', ';', ','];
  let best = ';';
  let bestScore = -1;
  for (const delim of candidates) {
    const counts = sample.map((l) => splitDelimitedLine(l, delim).length);
    const minCols = Math.min(...counts);
    const maxCols = Math.max(...counts);
    if (maxCols <= 1) continue;
    const consistency = minCols === maxCols ? 2 : 1;
    // Slight preference for tab/semicolon over comma when German decimals exist
    const bonus = delim === '\t' ? 0.4 : delim === ';' ? 0.3 : 0;
    const score = minCols * consistency + bonus;
    if (score > bestScore) {
      bestScore = score;
      best = delim;
    }
  }
  return bestScore > 0 ? best : ',';
}

export function parseCsvData(raw: string): ParsedCsvDataset {
  const warnings: string[] = [];
  const lines = raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  if (lines.length === 0) {
    return { headers: [], rows: [], textRows: [], numericColumns: [], delimiter: ';', warnings: ['Keine Daten vorhanden.'] };
  }

  const delimiter = detectDelimiter(lines);
  const parsed = lines.map((l) => splitDelimitedLine(l, delimiter));
  const colCount = Math.max(...parsed.map((r) => r.length));
  const normalized = parsed.map((r) => {
    const copy = [...r];
    while (copy.length < colCount) copy.push('');
    return copy;
  });

  // Detect if first row is header
  const firstNums = normalized[0].map(parseLocalizedNumber);
  const firstNumericCount = firstNums.filter((n) => Number.isFinite(n)).length;
  const secondNumericCount =
    normalized.length > 1 ? normalized[1].map(parseLocalizedNumber).filter((n) => Number.isFinite(n)).length : 0;
  const hasHeader = normalized.length > 1 && firstNumericCount < Math.max(1, secondNumericCount);

  const headers = hasHeader
    ? normalized[0].map((h, i) => h || `Spalte ${i + 1}`)
    : Array.from({ length: colCount }, (_, i) => (i === 0 ? 'X' : i === 1 ? 'Y' : `Spalte ${i + 1}`));
  const textRows = hasHeader ? normalized.slice(1) : normalized;
  const rows = textRows.map((r) => r.map(parseLocalizedNumber));

  const numericColumns: number[] = [];
  for (let c = 0; c < colCount; c++) {
    const validCount = rows.filter((r) => Number.isFinite(r[c])).length;
    if (validCount >= Math.max(1, Math.ceil(rows.length * 0.5))) {
      numericColumns.push(c);
    }
  }

  if (numericColumns.length === 0) {
    warnings.push('Keine numerischen Spalten erkannt. Trenne Werte mit Semikolon (;), Tab oder Komma.');
  }

  return { headers, rows, textRows, numericColumns, delimiter, warnings };
}

/* ---------- linear classification ---------- */

export function evaluateClassification(points: DataPoint[], boundary: LinearBoundary): ClassificationResult {
  const labeled = points.map((p, idx) => ({ p, idx })).filter((item) => item.p.cls === 0 || item.p.cls === 1);
  const dx = boundary.x2 - boundary.x1;
  const dy = boundary.y2 - boundary.y1;

  const rawSide = (x: number, y: number): 0 | 1 => {
    const cross = dx * (y - boundary.y1) - dy * (x - boundary.x1);
    return cross >= 0 ? 1 : 0;
  };

  if (labeled.length === 0) {
    return {
      accuracy: 1,
      correct: 0,
      total: 0,
      misclassifiedIndices: [],
      flipped: false,
      sideOf: rawSide,
    };
  }

  let matchNormal = 0;
  for (const { p } of labeled) {
    if (rawSide(p.x, p.y) === p.cls) matchNormal++;
  }
  const matchFlipped = labeled.length - matchNormal;
  const flipped = matchFlipped > matchNormal;
  const sideOf = (x: number, y: number): 0 | 1 => {
    const s = rawSide(x, y);
    return flipped ? (s === 1 ? 0 : 1) : s;
  };

  const misclassifiedIndices: number[] = [];
  for (const { p, idx } of labeled) {
    if (sideOf(p.x, p.y) !== p.cls) misclassifiedIndices.push(idx);
  }
  const correct = labeled.length - misclassifiedIndices.length;
  return {
    accuracy: correct / labeled.length,
    correct,
    total: labeled.length,
    misclassifiedIndices,
    flipped,
    sideOf,
  };
}

/* ---------- mission goal checking ---------- */

export function checkDataLabGoal(
  points: DataPoint[],
  mode: DataLabMode,
  goal: DataLabGoal,
  boundary?: LinearBoundary,
): DataLabGoalCheck {
  const minPts = goal.minPoints ?? 2;
  const reg = linearRegression(points);
  const yStats = computeDescriptive(points.map((p) => p.y));

  let value = 0;
  let metricName = '';
  let formattedValue = '';

  switch (goal.metric) {
    case 'r':
      value = reg.r;
      metricName = 'Korrelation r';
      formattedValue = value.toFixed(3);
      break;
    case 'r2':
      value = reg.r2;
      metricName = 'Bestimmtheitsmaß R²';
      formattedValue = value.toFixed(3);
      break;
    case 'sse':
      value = reg.sse;
      metricName = 'Fehlerquadratsumme SSE';
      formattedValue = value.toFixed(2);
      break;
    case 'meanDiff':
      value = Math.abs(yStats.mean - yStats.median);
      metricName = '|Mittelwert − Median|';
      formattedValue = value.toFixed(2);
      break;
    case 'accuracy': {
      const b = boundary ?? { x1: 0, y1: 5, x2: 10, y2: 5 };
      const cls = evaluateClassification(points, b);
      value = cls.accuracy;
      metricName = 'Trefferquote (Accuracy)';
      formattedValue = `${Math.round(value * 100)} %`;
      break;
    }
  }

  // Normalize accuracy targets if passed as percentage (e.g. 90 instead of 0.9)
  const normTarget = goal.metric === 'accuracy' && goal.target > 1 ? goal.target / 100 : goal.target;
  const normMax =
    goal.maxTarget !== undefined
      ? goal.metric === 'accuracy' && goal.maxTarget > 1
        ? goal.maxTarget / 100
        : goal.maxTarget
      : undefined;

  const fmtTarget = (v: number) => (goal.metric === 'accuracy' ? `${Math.round(v * 100)} %` : v.toFixed(2));
  const targetLabel =
    goal.op === '>='
      ? `≥ ${fmtTarget(normTarget)}`
      : goal.op === '<='
        ? `≤ ${fmtTarget(normTarget)}`
        : `${fmtTarget(normTarget)} … ${fmtTarget(normMax ?? normTarget)}`;

  const enoughPoints = points.length >= minPts;
  let cond = false;
  if (enoughPoints) {
    if (goal.op === '>=') cond = value >= normTarget - 1e-9;
    else if (goal.op === '<=') cond = value <= normTarget + 1e-9;
    else cond = value >= normTarget - 1e-9 && value <= (normMax ?? normTarget) + 1e-9;
  }

  const summary = !enoughPoints
    ? `Mindestens ${minPts} Datenpunkte benötigt (aktuell ${points.length}).`
    : cond
      ? `Ziel erreicht: ${metricName} = ${formattedValue} (${targetLabel}).`
      : `${metricName} = ${formattedValue} · Ziel: ${targetLabel}`;

  return {
    met: cond,
    value,
    targetLabel,
    summary,
    detail: `Modus: ${mode} · n = ${points.length}`,
  };
}

/* ---------- markdown export helper ---------- */

export function formatMarkdownTable(headers: string[], rows: (string | number)[][]): string {
  if (headers.length === 0) return '';
  const esc = (v: string | number) => String(v).replace(/\|/g, '\\|');
  const head = `| ${headers.map(esc).join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((r) => `| ${headers.map((_, i) => esc(r[i] ?? '')).join(' | ')} |`);
  return [head, sep, ...body].join('\n');
}

/* ---------- default starter point clouds & presets ---------- */

export const DEFAULT_REGRESSION_POINTS: DataPoint[] = [
  { id: 'p1', x: 1.2, y: 2.4 },
  { id: 'p2', x: 2.5, y: 3.3 },
  { id: 'p3', x: 3.8, y: 4.9 },
  { id: 'p4', x: 5.1, y: 5.6 },
  { id: 'p5', x: 6.4, y: 7.4 },
  { id: 'p6', x: 7.9, y: 7.9 },
  { id: 'p7', x: 9.0, y: 9.2 },
];

export const DEFAULT_OUTLIER_POINTS: DataPoint[] = [
  { id: 'o1', x: 1.5, y: 4.1 },
  { id: 'o2', x: 2.6, y: 4.6 },
  { id: 'o3', x: 3.7, y: 4.9 },
  { id: 'o4', x: 4.8, y: 5.1 },
  { id: 'o5', x: 6.0, y: 4.8 },
  { id: 'o6', x: 7.1, y: 5.3 },
  { id: 'o7', x: 8.5, y: 5.0 },
];

export const DEFAULT_CLASSIFY_POINTS: DataPoint[] = [
  { id: 'c1', x: 1.6, y: 7.6, cls: 0 },
  { id: 'c2', x: 2.3, y: 6.8, cls: 0 },
  { id: 'c3', x: 2.9, y: 8.2, cls: 0 },
  { id: 'c4', x: 3.7, y: 7.1, cls: 0 },
  { id: 'c5', x: 4.2, y: 6.0, cls: 0 },
  { id: 'c6', x: 1.9, y: 5.7, cls: 0 },
  { id: 'c7', x: 5.8, y: 3.6, cls: 1 },
  { id: 'c8', x: 6.5, y: 4.4, cls: 1 },
  { id: 'c9', x: 7.2, y: 2.9, cls: 1 },
  { id: 'c10', x: 8.1, y: 3.8, cls: 1 },
  { id: 'c11', x: 8.6, y: 2.2, cls: 1 },
  { id: 'c12', x: 6.2, y: 2.1, cls: 1 },
];

export const DATA_LAB_PRESETS: DataSamplePreset[] = [
  {
    id: 'pendulum',
    title: 'Physik-Pendel',
    subtitle: 'Fadenlänge L (cm), Periodendauer T (s) & T² (s²)',
    xLabel: 'Fadenlänge L (cm)',
    yLabel: 'Periodendauer T (s)',
    recommendedMode: 'analyzer',
    recommendedReg: 'exp',
    csv: [
      'L_cm;T_s;T2_s2',
      '20;0,90;0,81',
      '40;1,27;1,61',
      '60;1,55;2,40',
      '80;1,79;3,20',
      '100;2,01;4,04',
      '120;2,20;4,84',
      '140;2,38;5,66',
      '160;2,54;6,45',
    ].join('\n'),
  },
  {
    id: 'study_grades',
    title: 'Lernzeit vs. Note',
    subtitle: 'Wöchentliche Lernstunden vs. Klausurpunkte (inkl. Ausreißer)',
    xLabel: 'Lernzeit (h / Woche)',
    yLabel: 'Klausurpunkte (0–100)',
    recommendedMode: 'analyzer',
    recommendedReg: 'linear',
    csv: [
      'Lernzeit_h;Punkte',
      '2,0;48',
      '3,5;55',
      '4,5;62',
      '5,0;66',
      '6,5;74',
      '7,5;79',
      '8,0;84',
      '9,5;91',
      '11,0;95',
      '12,0;42',
    ].join('\n'),
  },
  {
    id: 'survey_groups',
    title: 'Umfrage-Gruppen',
    subtitle: 'Active Recall (Gruppe A) vs. Nur Lesen (Gruppe B) — ideal für t-Test',
    xLabel: 'Gruppe A: Karteikarten (%)',
    yLabel: 'Gruppe B: Nur Lesen (%)',
    recommendedMode: 'analyzer',
    recommendedReg: 'linear',
    csv: [
      'Gruppe_A_Recall;Gruppe_B_Lesen',
      '84;68',
      '88;71',
      '79;63',
      '92;74',
      '86;69',
      '90;66',
      '81;72',
      '87;65',
      '94;70',
      '83;67',
    ].join('\n'),
  },
];
