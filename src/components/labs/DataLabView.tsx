import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import {
  DATA_LAB_PRESETS,
  DEFAULT_CLASSIFY_POINTS,
  DEFAULT_OUTLIER_POINTS,
  DEFAULT_REGRESSION_POINTS,
  checkDataLabGoal,
  chiSquareGoodnessOfFit,
  computeDescriptive,
  computeHistogram,
  evaluateClassification,
  exponentialRegression,
  formatMarkdownTable,
  linearRegression,
  parseCsvData,
  welchTTest,
  type DataLabGoal,
  type DataLabMode,
  type DataPoint,
  type DescriptiveStats,
  type LinearBoundary,
} from '../../lib/dataLab';
import { IconCheck, IconCopy, IconPlus, IconRefresh, IconTrash } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type DataLabViewProps = {
  compact?: boolean;
  initialMode?: DataLabMode;
  xLabel?: string;
  yLabel?: string;
  initialPoints?: { x: number; y: number; cls?: 0 | 1 }[];
  goal?: DataLabGoal;
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

type AnalyzerChartKind = 'scatter' | 'boxplot' | 'histogram';

type DragTarget =
  | { kind: 'point'; index: number; startClientX: number; startClientY: number; moved: boolean }
  | { kind: 'handle'; which: 1 | 2 };

const W = 600;
const H_FULL = 320;
const H_COMPACT = 250;
const PAD_L = 48;
const PAD_R = 22;
const PAD_T = 20;
const PAD_B = 40;

function fmtNum(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return '–';
  if (Math.abs(v) < 1e-9) return '0';
  return v.toFixed(digits).replace(/\.00$/, '');
}

function fmtP(p: number): string {
  if (!Number.isFinite(p)) return '–';
  if (p < 0.0001) return '< 0.0001';
  return p.toFixed(4);
}

function seedPointsForMode(mode: DataLabMode, initial?: { x: number; y: number; cls?: 0 | 1 }[]): DataPoint[] {
  if (initial && initial.length > 0) {
    return initial.map((p, i) => ({ id: `init-${i}`, x: p.x, y: p.y, cls: p.cls }));
  }
  if (mode === 'outliers') return DEFAULT_OUTLIER_POINTS.map((p) => ({ ...p }));
  if (mode === 'classify') return DEFAULT_CLASSIFY_POINTS.map((p) => ({ ...p }));
  return DEFAULT_REGRESSION_POINTS.map((p) => ({ ...p }));
}

function computeDomain(points: DataPoint[], lockDefaultRange: boolean): { xMin: number; xMax: number; yMin: number; yMax: number } {
  if (points.length === 0) return { xMin: 0, xMax: 10, yMin: 0, yMax: 10 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  let xMin = Math.min(...xs);
  let xMax = Math.max(...xs);
  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);

  if (lockDefaultRange && xMin >= 0 && xMax <= 10 && yMin >= 0 && yMax <= 10) {
    return { xMin: 0, xMax: 10, yMin: 0, yMax: 10 };
  }

  const dx = Math.max(1, xMax - xMin);
  const dy = Math.max(1, yMax - yMin);
  xMin = Math.floor((xMin - dx * 0.12) * 10) / 10;
  xMax = Math.ceil((xMax + dx * 0.12) * 10) / 10;
  yMin = Math.floor((yMin - dy * 0.15) * 10) / 10;
  yMax = Math.ceil((yMax + dy * 0.15) * 10) / 10;
  if (xMin >= 0 && xMin < dx * 0.25) xMin = 0;
  if (yMin >= 0 && yMin < dy * 0.25) yMin = 0;
  return { xMin, xMax, yMin, yMax };
}

function makeTicks(min: number, max: number, count = 5): number[] {
  const span = max - min;
  if (span <= 0) return [min];
  const step = span / count;
  return Array.from({ length: count + 1 }, (_, i) => min + i * step);
}

/** Clip an infinite line through (x1,y1)-(x2,y2) to rectangle [0..w] x [0..h] in SVG coordinates. */
function extendLineToBox(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
): [number, number, number, number] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.hypot(dx, dy) < 1e-6) return [minX, y1, maxX, y1];
  const pts: [number, number][] = [];
  if (Math.abs(dx) > 1e-6) {
    for (const bx of [minX, maxX]) {
      const t = (bx - x1) / dx;
      const y = y1 + t * dy;
      if (y >= minY - 1 && y <= maxY + 1) pts.push([bx, Math.max(minY, Math.min(maxY, y))]);
    }
  }
  if (Math.abs(dy) > 1e-6) {
    for (const by of [minY, maxY]) {
      const t = (by - y1) / dy;
      const x = x1 + t * dx;
      if (x >= minX - 1 && x <= maxX + 1) pts.push([Math.max(minX, Math.min(maxX, x)), by]);
    }
  }
  if (pts.length < 2) return [x1, y1, x2, y2];
  // Deduplicate close corners
  const uniq: [number, number][] = [];
  for (const p of pts) {
    if (!uniq.some((u) => Math.hypot(u[0] - p[0], u[1] - p[1]) < 1)) uniq.push(p);
  }
  if (uniq.length < 2) return [x1, y1, x2, y2];
  return [uniq[0][0], uniq[0][1], uniq[1][0], uniq[1][1]];
}

/* ---------- compact SVG Boxplot sub-component ---------- */

function BoxplotSvg({
  series,
  title,
}: {
  series: { label: string; values: number[]; stats: DescriptiveStats; color: string }[];
  title?: string;
}) {
  const allVals = series.flatMap((s) => s.values).filter((v) => Number.isFinite(v));
  if (allVals.length === 0) {
    return <div className="muted" style={{ padding: 12, fontSize: 13 }}>Keine Werte für Boxplot vorhanden.</div>;
  }
  const minV = Math.min(...allVals);
  const maxV = Math.max(...allVals);
  const span = Math.max(1e-6, maxV - minV);
  const lo = minV - span * 0.08;
  const hi = maxV + span * 0.08;
  const bw = 600;
  const rowH = 54;
  const bh = 36 + series.length * rowH + 22;
  const sx = (v: number) => 92 + ((v - lo) / (hi - lo)) * (bw - 116);
  const ticks = makeTicks(lo, hi, 5);

  return (
    <svg
      viewBox={`0 0 ${bw} ${bh}`}
      role="img"
      aria-label={title ?? 'Boxplot'}
      style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: 'var(--surface-2)' }}
    >
      {title && (
        <text x={14} y={18} fontSize={11.5} fontWeight={700} fill="var(--muted)">
          {title}
        </text>
      )}
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={sx(t)} y1={26} x2={sx(t)} y2={bh - 24} stroke="var(--border)" strokeDasharray="3 3" />
          <text x={sx(t)} y={bh - 8} textAnchor="middle" fontSize={10.5} fill="var(--muted)">
            {fmtNum(t, 1)}
          </text>
        </g>
      ))}
      {series.map((s, idx) => {
        const cy = 36 + idx * rowH + rowH / 2;
        const st = s.stats;
        const nonOutliers = s.values.filter((v) => v >= st.lowerFence && v <= st.upperFence);
        const wMin = nonOutliers.length ? Math.min(...nonOutliers) : st.min;
        const wMax = nonOutliers.length ? Math.max(...nonOutliers) : st.max;

        return (
          <g key={s.label}>
            <text x={12} y={cy + 4} fontSize={11.5} fontWeight={600} fill="var(--text)">
              {s.label.slice(0, 11)}
            </text>
            {/* Whiskers */}
            <line x1={sx(wMin)} y1={cy} x2={sx(wMax)} y2={cy} stroke={s.color} strokeWidth={2} />
            <line x1={sx(wMin)} y1={cy - 10} x2={sx(wMin)} y2={cy + 10} stroke={s.color} strokeWidth={2} />
            <line x1={sx(wMax)} y1={cy - 10} x2={sx(wMax)} y2={cy + 10} stroke={s.color} strokeWidth={2} />
            {/* Box Q1..Q3 */}
            <rect
              x={sx(st.q1)}
              y={cy - 14}
              width={Math.max(3, sx(st.q3) - sx(st.q1))}
              height={28}
              rx={4}
              fill={s.color}
              fillOpacity={0.22}
              stroke={s.color}
              strokeWidth={2}
            />
            {/* Median line */}
            <line x1={sx(st.median)} y1={cy - 14} x2={sx(st.median)} y2={cy + 14} stroke={s.color} strokeWidth={3} />
            {/* Mean diamond */}
            <polygon
              points={`${sx(st.mean)},${cy - 7} ${sx(st.mean) + 6},${cy} ${sx(st.mean)},${cy + 7} ${sx(st.mean) - 6},${cy}`}
              fill="var(--warn, var(--warn-ink))"
              stroke="var(--surface)"
              strokeWidth={1.5}
            />
            {/* Outliers */}
            {st.outliers.map((o, oi) => (
              <circle
                key={oi}
                cx={sx(o)}
                cy={cy}
                r={5}
                fill="var(--bad, var(--danger))"
                stroke="var(--surface)"
                strokeWidth={1.5}
              />
            ))}
          </g>
        );
      })}
      {/* Legend */}
      <g transform={`translate(${bw - 255}, 14)`}>
        <line x1={0} y1={0} x2={12} y2={0} stroke="var(--primary)" strokeWidth={3} />
        <text x={16} y={4} fontSize={10.5} fill="var(--muted)">Median</text>
        <polygon points="68,-5 73,0 68,5 63,0" fill="var(--warn, var(--warn-ink))" />
        <text x={78} y={4} fontSize={10.5} fill="var(--muted)">Mittelwert</text>
        <circle cx={146} cy={0} r={4} fill="var(--bad, var(--danger))" />
        <text x={154} y={4} fontSize={10.5} fill="var(--muted)">Ausreißer (1,5·IQR)</text>
      </g>
    </svg>
  );
}

/* ---------- compact SVG Histogram sub-component ---------- */

function HistogramSvg({ values, binCount, label }: { values: number[]; binCount: number; label: string }) {
  const bins = useMemo(() => computeHistogram(values, binCount), [values, binCount]);
  if (bins.length === 0) {
    return <div className="muted" style={{ padding: 12, fontSize: 13 }}>Keine Werte für Histogramm.</div>;
  }
  const maxC = Math.max(1, ...bins.map((b) => b.count));
  const hw = 600;
  const hh = 230;
  const plotW = hw - PAD_L - PAD_R;
  const plotH = hh - PAD_T - PAD_B;
  const barW = plotW / bins.length;

  return (
    <svg
      viewBox={`0 0 ${hw} ${hh}`}
      role="img"
      aria-label={`Histogramm ${label}`}
      style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 10, background: 'var(--surface-2)' }}
    >
      <line x1={PAD_L} y1={hh - PAD_B} x2={hw - PAD_R} y2={hh - PAD_B} stroke="var(--border)" strokeWidth={1.5} />
      <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={hh - PAD_B} stroke="var(--border)" strokeWidth={1.5} />
      {bins.map((b, i) => {
        const barH = (b.count / maxC) * plotH;
        const x = PAD_L + i * barW;
        const y = hh - PAD_B - barH;
        return (
          <g key={i}>
            <rect
              x={x + 2}
              y={y}
              width={Math.max(4, barW - 4)}
              height={Math.max(0, barH)}
              rx={4}
              fill="var(--primary)"
              fillOpacity={0.72}
              stroke="var(--primary-deep)"
              strokeWidth={1}
            />
            {b.count > 0 && (
              <text x={x + barW / 2} y={Math.max(PAD_T + 10, y - 5)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--text)">
                {b.count}
              </text>
            )}
            <text x={x + barW / 2} y={hh - PAD_B + 15} textAnchor="middle" fontSize={9.5} fill="var(--muted)">
              {fmtNum(b.from, 1)}
            </text>
          </g>
        );
      })}
      <text x={hw / 2} y={hh - 6} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--muted)">
        {label} ({bins.length} Klassen)
      </text>
    </svg>
  );
}

/* ---------- Main DataLabView ---------- */

export function DataLabView({
  compact = false,
  initialMode = 'regression',
  xLabel: propXLabel,
  yLabel: propYLabel,
  initialPoints,
  goal,
  ask,
  onSolved,
  defaultCourseId,
}: DataLabViewProps) {
  const [mode, setMode] = useState<DataLabMode>(initialMode);
  const [points, setPoints] = useState<DataPoint[]>(() => seedPointsForMode(initialMode, initialPoints));
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showSse, setShowSse] = useState<boolean>(initialMode === 'regression');
  const [showLinear, setShowLinear] = useState<boolean>(true);
  const [showExp, setShowExp] = useState<boolean>(false);
  const [showMeanMedian, setShowMeanMedian] = useState<boolean>(initialMode === 'outliers');
  const [activeClass, setActiveClass] = useState<0 | 1>(0);
  const [boundary, setBoundary] = useState<LinearBoundary>({ x1: 2.0, y1: 2.0, x2: 8.0, y2: 8.0 });

  // Analyzer mode state
  const [csvText, setCsvText] = useState<string>(DATA_LAB_PRESETS[1].csv);
  const [xCol, setXCol] = useState<number>(0);
  const [yCol, setYCol] = useState<number>(1);
  const [analyzerChart, setAnalyzerChart] = useState<AnalyzerChartKind>('scatter');
  const [histBins, setHistBins] = useState<number>(6);
  const [chiObsInput, setChiObsInput] = useState<string>('18, 24, 15, 29, 14');
  const [copiedMd, setCopiedMd] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<DragTarget | null>(null);
  const solvedFiredRef = useRef(false);

  // Sync if initialMode or initialPoints change externally (e.g. next skill stage)
  useEffect(() => {
    setMode(initialMode);
    setPoints(seedPointsForMode(initialMode, initialPoints));
    setShowSse(initialMode === 'regression');
    setShowMeanMedian(initialMode === 'outliers');
    setSelectedIdx(null);
    solvedFiredRef.current = false;
  }, [initialMode, initialPoints]);

  // CSV parsing for analyzer
  const parsedCsv = useMemo(() => parseCsvData(csvText), [csvText]);

  useEffect(() => {
    if (parsedCsv.numericColumns.length >= 2) {
      if (!parsedCsv.numericColumns.includes(xCol)) setXCol(parsedCsv.numericColumns[0]);
      if (!parsedCsv.numericColumns.includes(yCol)) setYCol(parsedCsv.numericColumns[1]);
    } else if (parsedCsv.numericColumns.length === 1) {
      setXCol(parsedCsv.numericColumns[0]);
      setYCol(parsedCsv.numericColumns[0]);
    }
  }, [parsedCsv, xCol, yCol]);

  const analyzerPoints = useMemo<DataPoint[]>(() => {
    const pts: DataPoint[] = [];
    parsedCsv.rows.forEach((row, idx) => {
      const xv = row[xCol];
      const yv = row[yCol];
      if (Number.isFinite(xv) && Number.isFinite(yv)) {
        pts.push({ id: `csv-${idx}`, x: xv, y: yv });
      }
    });
    return pts;
  }, [parsedCsv, xCol, yCol]);

  const activePoints = mode === 'analyzer' ? analyzerPoints : points;
  const xLabel =
    mode === 'analyzer'
      ? parsedCsv.headers[xCol] ?? 'X'
      : propXLabel ?? (mode === 'classify' ? 'Merkmal X₁' : 'X-Wert');
  const yLabel =
    mode === 'analyzer'
      ? parsedCsv.headers[yCol] ?? 'Y'
      : propYLabel ?? (mode === 'classify' ? 'Merkmal X₂' : 'Y-Wert');

  const reg = useMemo(() => linearRegression(activePoints), [activePoints]);
  const expReg = useMemo(() => exponentialRegression(activePoints), [activePoints]);
  const xStats = useMemo(() => computeDescriptive(activePoints.map((p) => p.x)), [activePoints]);
  const yStats = useMemo(() => computeDescriptive(activePoints.map((p) => p.y)), [activePoints]);
  const clsEval = useMemo(() => evaluateClassification(activePoints, boundary), [activePoints, boundary]);

  // Offline hypothesis tests (analyzer)
  const tTest = useMemo(() => {
    const colA = parsedCsv.rows.map((r) => r[xCol]).filter((v) => Number.isFinite(v));
    const colB = parsedCsv.rows.map((r) => r[yCol]).filter((v) => Number.isFinite(v));
    return welchTTest(colA, colB);
  }, [parsedCsv, xCol, yCol]);

  const chiObs = useMemo(
    () =>
      chiObsInput
        .split(/[;,\s]+/)
        .map((s) => Number(s.replace(',', '.')))
        .filter((n) => Number.isFinite(n) && n >= 0),
    [chiObsInput],
  );
  const chiRes = useMemo(() => chiSquareGoodnessOfFit(chiObs), [chiObs]);

  // Mission goal check
  const goalCheck = useMemo(
    () => (goal ? checkDataLabGoal(activePoints, mode, goal, boundary) : null),
    [goal, activePoints, mode, boundary],
  );

  useEffect(() => {
    if (goalCheck?.met && !solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved?.();
    }
  }, [goalCheck, onSolved]);

  // SVG Coordinate projection
  const svgH = compact ? H_COMPACT : H_FULL;
  const domain = useMemo(() => computeDomain(activePoints, mode !== 'analyzer'), [activePoints, mode]);
  const plotW = W - PAD_L - PAD_R;
  const plotH = svgH - PAD_T - PAD_B;
  const sx = (x: number) => PAD_L + ((x - domain.xMin) / (domain.xMax - domain.xMin || 1)) * plotW;
  const sy = (y: number) => svgH - PAD_B - ((y - domain.yMin) / (domain.yMax - domain.yMin || 1)) * plotH;
  const invX = (px: number) => domain.xMin + ((px - PAD_L) / plotW) * (domain.xMax - domain.xMin);
  const invY = (py: number) => domain.yMin + ((svgH - PAD_B - py) / plotH) * (domain.yMax - domain.yMin);

  const clientToSvg = (clientX: number, clientY: number): [number, number] | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return [((clientX - rect.left) / rect.width) * W, ((clientY - rect.top) / rect.height) * svgH];
  };

  const clampData = (x: number, y: number): [number, number] => [
    Math.round(Math.max(domain.xMin, Math.min(domain.xMax, x)) * 20) / 20,
    Math.round(Math.max(domain.yMin, Math.min(domain.yMax, y)) * 20) / 20,
  ];

  const handlePointPointerDown = (e: ReactPointerEvent<SVGCircleElement>, index: number) => {
    if (mode === 'analyzer' || e.button === 2) return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    setSelectedIdx(index);
    dragRef.current = { kind: 'point', index, startClientX: e.clientX, startClientY: e.clientY, moved: false };
  };

  const handleBoundaryPointerDown = (e: ReactPointerEvent<SVGCircleElement>, which: 1 | 2) => {
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = { kind: 'handle', which };
  };

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const pos = clientToSvg(e.clientX, e.clientY);
    if (!pos) return;
    const [dx, dy] = clampData(invX(pos[0]), invY(pos[1]));

    if (drag.kind === 'point') {
      if (Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) > 3) {
        drag.moved = true;
      }
      setPoints((prev) => prev.map((p, i) => (i === drag.index ? { ...p, x: dx, y: dy } : p)));
    } else {
      setBoundary((prev) => (drag.which === 1 ? { ...prev, x1: dx, y1: dy } : { ...prev, x2: dx, y2: dy }));
    }
  };

  const handleSvgPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (dragRef.current) {
      try {
        svgRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if not captured
      }
      dragRef.current = null;
    }
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (mode === 'analyzer') return;
    if ((e.target as Element).getAttribute('data-interactive') === '1') return;
    const pos = clientToSvg(e.clientX, e.clientY);
    if (!pos) return;
    const [px, py] = pos;
    if (px < PAD_L || px > W - PAD_R || py < PAD_T || py > svgH - PAD_B) return;
    const [dx, dy] = clampData(invX(px), invY(py));
    setPoints((prev) => [
      ...prev,
      { id: `pt-${Date.now()}-${prev.length}`, x: dx, y: dy, ...(mode === 'classify' ? { cls: activeClass } : {}) },
    ]);
    setSelectedIdx(points.length);
  };

  const deletePoint = (index: number) => {
    if (mode === 'analyzer') return;
    setPoints((prev) => prev.filter((_, i) => i !== index));
    setSelectedIdx(null);
  };

  const addOutlier = () => {
    const outY = Math.min(domain.yMax, Math.max(9.4, yStats.q3 + Math.max(3, yStats.iqr * 3)));
    const outX = 8.8;
    setPoints((prev) => [...prev, { id: `out-${Date.now()}`, x: outX, y: Math.round(outY * 10) / 10 }]);
  };

  const switchMode = (next: DataLabMode) => {
    setMode(next);
    setSelectedIdx(null);
    if (next === 'outliers') {
      setShowMeanMedian(true);
      if (!initialPoints) setPoints(DEFAULT_OUTLIER_POINTS.map((p) => ({ ...p })));
    } else if (next === 'classify') {
      if (!initialPoints) setPoints(DEFAULT_CLASSIFY_POINTS.map((p) => ({ ...p })));
      setBoundary({ x1: 2.0, y1: 2.0, x2: 8.0, y2: 8.0 });
    } else if (next === 'regression') {
      setShowSse(true);
      if (!initialPoints) setPoints(DEFAULT_REGRESSION_POINTS.map((p) => ({ ...p })));
    }
  };

  const resetCurrent = () => {
    solvedFiredRef.current = false;
    setSelectedIdx(null);
    if (mode === 'analyzer') {
      setCsvText(DATA_LAB_PRESETS[1].csv);
      return;
    }
    setPoints(seedPointsForMode(mode, initialPoints));
    if (mode === 'classify') setBoundary({ x1: 2.0, y1: 2.0, x2: 8.0, y2: 8.0 });
  };

  const handleCopyMarkdown = () => {
    const mdTable = formatMarkdownTable(parsedCsv.headers, parsedCsv.textRows.slice(0, 30));
    const summaryBlock = [
      mdTable,
      '',
      `**Auswertung (${xLabel} vs. ${yLabel}, n = ${activePoints.length})**`,
      `- Lineare Regression: y = ${fmtNum(reg.slope, 3)}·x + ${fmtNum(reg.intercept, 3)} (r = ${fmtNum(reg.r, 3)}, R² = ${fmtNum(reg.r2, 3)})`,
      expReg.valid ? `- Exponentielle Regression: y = ${fmtNum(expReg.a, 3)}·e^(${fmtNum(expReg.b, 3)}·x) (R² = ${fmtNum(expReg.r2, 3)})` : '',
      `- Y-Statistik: Mittelwert = ${fmtNum(yStats.mean, 2)}, Median = ${fmtNum(yStats.median, 2)}, SD = ${fmtNum(yStats.sampleSd, 2)}, IQR = ${fmtNum(yStats.iqr, 2)}`,
      tTest.valid ? `- Welch-t-Test (${xLabel} vs. ${yLabel}): t = ${fmtNum(tTest.t, 2)}, df = ${fmtNum(tTest.df, 1)}, p = ${fmtP(tTest.p)}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    navigator.clipboard?.writeText(summaryBlock).catch(() => {});
    setCopiedMd(true);
    window.setTimeout(() => setCopiedMd(false), 1800);
  };

  // Dynamic flashcard text for SaveCardButton
  const cardPayload = useMemo(() => {
    if (mode === 'outliers') {
      return {
        front: `Warum weichen Mittelwert (${fmtNum(yStats.mean, 2)}) und Median (${fmtNum(yStats.median, 2)}) bei Ausreißern stark voneinander ab?`,
        back: `Der Mittelwert berücksichtigt jeden Zahlenwert direkt und wird von Ausreißern (1,5·IQR-Regel: ${yStats.outliers.length} erkannt) stark verzogen. Der Median teilt nur die geordnete Datenreihe in der Mitte und ist daher robust (aktueller Abstand: ${fmtNum(Math.abs(yStats.mean - yStats.median), 2)}).`,
        hint: 'IQR = Q3 − Q1; Ausreißer liegen außerhalb [Q1 − 1,5·IQR; Q3 + 1,5·IQR].',
      };
    }
    if (mode === 'classify') {
      return {
        front: `Was beschreibt eine lineare Entscheidungsgrenze bei binärer Klassifikation (hier Accuracy ${Math.round(clsEval.accuracy * 100)} %)?`,
        back: `Eine Gerade teilt den Merkmalsraum in zwei Halbebenen für Gruppe A und Gruppe B. Punkte auf der falschen Seite sind Fehlklassifikationen (${clsEval.misclassifiedIndices.length} von ${clsEval.total}). Accuracy = korrekt klassifizierte Punkte / Gesamtanzahl.`,
        hint: 'Lineare Trennbarkeit prüft, ob eine Gerade beide Klassen sauber scheiden kann.',
      };
    }
    return {
      front: `Lineare Regression (${xLabel} → ${yLabel}): Was bedeuten r = ${fmtNum(reg.r, 3)}, R² = ${fmtNum(reg.r2, 3)} und SSE = ${fmtNum(reg.sse, 2)}?`,
      back: `Ausgleichsgerade: y = ${fmtNum(reg.slope, 3)}·x + ${fmtNum(reg.intercept, 3)}.\n• Korrelation r misst Richtung & Stärke des linearen Zusammenhangs (−1 bis +1).\n• Bestimmtheitsmaß R² = ${Math.round(reg.r2 * 100)} % erklärt den Varianzanteil von ${yLabel}.\n• OLS minimiert die Summe der quadrierten Residuen (SSE).`,
      hint: 'Kleinste-Quadrate-Methode (OLS): min Σ(yᵢ − ŷᵢ)².',
    };
  }, [mode, yStats, clsEval, reg, xLabel, yLabel]);

  // Exponential curve SVG path
  const expPath = useMemo(() => {
    if (!showExp || !expReg.valid) return '';
    const steps = 48;
    const segs: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const xv = domain.xMin + (i / steps) * (domain.xMax - domain.xMin);
      const yv = expReg.predict(xv);
      if (!Number.isFinite(yv)) continue;
      if (yv < domain.yMin - (domain.yMax - domain.yMin) || yv > domain.yMax + (domain.yMax - domain.yMin)) continue;
      const clampedY = Math.max(domain.yMin, Math.min(domain.yMax, yv));
      segs.push(`${segs.length === 0 ? 'M' : 'L'}${sx(xv).toFixed(1)},${sy(clampedY).toFixed(1)}`);
    }
    return segs.join(' ');
  }, [showExp, expReg, domain, svgH]);

  // Extended classification line & half-plane polygons
  const boundarySvg = useMemo(() => {
    const bx1 = sx(boundary.x1);
    const by1 = sy(boundary.y1);
    const bx2 = sx(boundary.x2);
    const by2 = sy(boundary.y2);
    const [ex1, ey1, ex2, ey2] = extendLineToBox(bx1, by1, bx2, by2, PAD_L, W - PAD_R, PAD_T, svgH - PAD_B);
    return { bx1, by1, bx2, by2, ex1, ey1, ex2, ey2 };
  }, [boundary, domain, svgH]);

  const xTicks = makeTicks(domain.xMin, domain.xMax, 5);
  const yTicks = makeTicks(domain.yMin, domain.yMax, 4);
  const misSet = useMemo(() => new Set(clsEval.misclassifiedIndices), [clsEval]);

  const cardStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: compact ? 10 : 14,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 8 : 12,
    color: 'var(--text)',
  };

  const kpiBox: CSSProperties = {
    background: 'var(--surface-2)',
    border: '1px solid var(--border)',
    borderRadius: 9,
    padding: compact ? '6px 9px' : '8px 11px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    minWidth: 0,
  };

  const renderScatterSvg = () => (
    <div style={{ position: 'relative' }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${svgH}`}
        role="img"
        aria-label="Interaktiver Daten-Scatterplot"
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handleSvgPointerUp}
        onPointerCancel={handleSvgPointerUp}
        onClick={handleSvgClick}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          borderRadius: 10,
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          touchAction: 'none',
          cursor: mode === 'analyzer' ? 'default' : 'crosshair',
          userSelect: 'none',
        }}
      >
        <defs>
          <clipPath id="merkora-dl-plot-clip">
            <rect x={PAD_L} y={PAD_T} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Gridlines & ticks */}
        {xTicks.map((t, i) => (
          <g key={`x-${i}`}>
            <line x1={sx(t)} y1={PAD_T} x2={sx(t)} y2={svgH - PAD_B} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={sx(t)} y={svgH - PAD_B + 15} textAnchor="middle" fontSize={10.5} fill="var(--muted)">
              {fmtNum(t, 1)}
            </text>
          </g>
        ))}
        {yTicks.map((t, i) => (
          <g key={`y-${i}`}>
            <line x1={PAD_L} y1={sy(t)} x2={W - PAD_R} y2={sy(t)} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={PAD_L - 8} y={sy(t) + 4} textAnchor="end" fontSize={10.5} fill="var(--muted)">
              {fmtNum(t, 1)}
            </text>
          </g>
        ))}

        {/* Axes */}
        <line x1={PAD_L} y1={svgH - PAD_B} x2={W - PAD_R} y2={svgH - PAD_B} stroke="var(--muted)" strokeWidth={1.3} />
        <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={svgH - PAD_B} stroke="var(--muted)" strokeWidth={1.3} />
        <text x={PAD_L + plotW / 2} y={svgH - 6} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--muted)">
          {xLabel}
        </text>
        <text
          x={14}
          y={PAD_T + plotH / 2}
          textAnchor="middle"
          fontSize={11}
          fontWeight={600}
          fill="var(--muted)"
          transform={`rotate(-90 14 ${PAD_T + plotH / 2})`}
        >
          {yLabel}
        </text>

        <g clipPath="url(#merkora-dl-plot-clip)">
          {/* Mean vs Median reference lines */}
          {(showMeanMedian || mode === 'outliers') && activePoints.length > 0 && (
            <g>
              <line
                x1={PAD_L}
                y1={sy(yStats.mean)}
                x2={W - PAD_R}
                y2={sy(yStats.mean)}
                stroke="var(--warn, var(--warn-ink))"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              <rect x={W - PAD_R - 122} y={Math.max(PAD_T + 2, sy(yStats.mean) - 18)} width={118} height={16} rx={4} fill="var(--warn-soft)" />
              <text x={W - PAD_R - 63} y={Math.max(PAD_T + 13, sy(yStats.mean) - 7)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--warn-ink)">
                Mittelwert: {fmtNum(yStats.mean, 2)}
              </text>

              <line
                x1={PAD_L}
                y1={sy(yStats.median)}
                x2={W - PAD_R}
                y2={sy(yStats.median)}
                stroke="var(--primary)"
                strokeWidth={2}
              />
              <rect x={PAD_L + 4} y={Math.max(PAD_T + 2, sy(yStats.median) - 18)} width={104} height={16} rx={4} fill="var(--primary-soft)" />
              <text x={PAD_L + 56} y={Math.max(PAD_T + 13, sy(yStats.median) - 7)} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--primary-ink)">
                Median: {fmtNum(yStats.median, 2)}
              </text>
            </g>
          )}

          {/* Glowing SSE Error Squares */}
          {mode !== 'classify' && showSse && showLinear && activePoints.length >= 2 && (
            <g>
              {activePoints.map((p, i) => {
                const predY = reg.predict(p.x);
                const py1 = sy(p.y);
                const py2 = sy(predY);
                const px = sx(p.x);
                const side = Math.abs(py1 - py2);
                if (side < 1) return null;
                const top = Math.min(py1, py2);
                const goLeft = px + side > W - PAD_R - 4;
                const rx = goLeft ? px - side : px;
                return (
                  <g key={`sse-${i}`}>
                    <rect
                      x={rx}
                      y={top}
                      width={side}
                      height={side}
                      fill="var(--bad, var(--danger))"
                      fillOpacity={0.14}
                      stroke="var(--bad, var(--danger))"
                      strokeOpacity={0.55}
                      strokeWidth={1.2}
                      strokeDasharray="3 2"
                    />
                    <line x1={px} y1={py1} x2={px} y2={py2} stroke="var(--bad, var(--danger))" strokeWidth={1.8} />
                  </g>
                );
              })}
            </g>
          )}

          {/* Linear OLS Regression line */}
          {mode !== 'classify' && showLinear && activePoints.length >= 2 && (
            <line
              x1={sx(domain.xMin)}
              y1={sy(reg.predict(domain.xMin))}
              x2={sx(domain.xMax)}
              y2={sy(reg.predict(domain.xMax))}
              stroke="var(--primary)"
              strokeWidth={2.6}
            />
          )}

          {/* Exponential Regression curve */}
          {mode !== 'classify' && showExp && expPath && (
            <path d={expPath} fill="none" stroke="var(--c3, #7445d6)" strokeWidth={2.4} strokeDasharray="7 4" />
          )}

          {/* Classification decision boundary */}
          {mode === 'classify' && (
            <g>
              <line
                x1={boundarySvg.ex1}
                y1={boundarySvg.ey1}
                x2={boundarySvg.ex2}
                y2={boundarySvg.ey2}
                stroke="var(--ink)"
                strokeWidth={2.4}
                strokeDasharray="7 4"
              />
            </g>
          )}

          {/* Data Points */}
          {activePoints.map((p, idx) => {
            const cx = sx(p.x);
            const cy = sy(p.y);
            const isOutlier =
              mode === 'outliers' && (p.y < yStats.lowerFence || p.y > yStats.upperFence);
            const isMis = mode === 'classify' && misSet.has(idx);
            const isSelected = selectedIdx === idx;
            const fill =
              mode === 'classify'
                ? p.cls === 1
                  ? 'var(--c1, #d63d4a)'
                  : 'var(--primary)'
                : isOutlier
                  ? 'var(--bad, var(--danger))'
                  : 'var(--primary)';

            return (
              <g key={p.id ?? idx}>
                {isMis && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={12}
                    fill="none"
                    stroke="var(--bad, var(--danger))"
                    strokeWidth={2.5}
                    className="merkora-dl-blink"
                  />
                )}
                {isSelected && (
                  <circle cx={cx} cy={cy} r={10.5} fill="none" stroke="var(--primary)" strokeWidth={2} strokeDasharray="3 2" />
                )}
                <circle
                  data-interactive="1"
                  cx={cx}
                  cy={cy}
                  r={compact ? 6.5 : 7.5}
                  fill={fill}
                  stroke="var(--surface)"
                  strokeWidth={2}
                  style={{ cursor: mode === 'analyzer' ? 'default' : 'grab' }}
                  onPointerDown={(e) => handlePointPointerDown(e, idx)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    deletePoint(idx);
                  }}
                >
                  <title>{`(${fmtNum(p.x, 2)}, ${fmtNum(p.y, 2)})${mode !== 'analyzer' ? ' — Ziehen zum Verschieben, Rechtsklick zum Löschen' : ''}`}</title>
                </circle>
              </g>
            );
          })}

          {/* Classification draggable boundary handles */}
          {mode === 'classify' && (
            <g>
              {([1, 2] as const).map((which) => {
                const hx = which === 1 ? boundarySvg.bx1 : boundarySvg.bx2;
                const hy = which === 1 ? boundarySvg.by1 : boundarySvg.by2;
                return (
                  <g key={which}>
                    <circle
                      data-interactive="1"
                      cx={hx}
                      cy={hy}
                      r={10}
                      fill="var(--warn, var(--warn-ink))"
                      stroke="var(--surface)"
                      strokeWidth={2.5}
                      style={{ cursor: 'grab' }}
                      onPointerDown={(e) => handleBoundaryPointerDown(e, which)}
                    >
                      <title>Griffpunkt ziehen, um die Trennlinie zu drehen / verschieben</title>
                    </circle>
                    <circle cx={hx} cy={hy} r={3} fill="var(--surface)" pointerEvents="none" />
                  </g>
                );
              })}
            </g>
          )}
        </g>
      </svg>
    </div>
  );

  return (
    <div style={cardStyle}>
      <style>{`
        @keyframes merkora-dl-pulse {
          0%, 100% { opacity: 1; stroke-width: 2.8; }
          50% { opacity: 0.25; stroke-width: 1.4; }
        }
        .merkora-dl-blink { animation: merkora-dl-pulse 0.9s ease-in-out infinite; }
      `}</style>

      {/* Top Mode Bar + Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(
            [
              ['regression', 'Regression'],
              ['outliers', 'Ausreißer'],
              ['classify', 'Klassifikation'],
              ['analyzer', 'CSV-Auswerter'],
            ] as [DataLabMode, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`btn sm ${mode === id ? 'primary' : 'outline'}`}
              onClick={() => switchMode(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn ghost sm" onClick={resetCurrent} title="Zurücksetzen">
            <IconRefresh size={14} />
            <span>Reset</span>
          </button>
          <SaveCardButton
            front={cardPayload.front}
            back={cardPayload.back}
            hint={cardPayload.hint}
            defaultCourseId={defaultCourseId}
            compact
          />
        </div>
      </div>

      {/* Mission / Goal Banner */}
      {(ask || goalCheck) && (
        <div
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            border: `1px solid ${goalCheck?.met ? 'var(--ok)' : 'var(--border)'}`,
            background: goalCheck?.met ? 'var(--ok-soft)' : 'var(--surface-2)',
            color: goalCheck?.met ? 'var(--ok-ink)' : 'var(--text)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
            {goalCheck?.met && <IconCheck size={16} />}
            <span>{ask ?? goal?.description ?? 'Interaktive Daten-Mission'}</span>
          </div>
          {goalCheck && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: goalCheck.met ? 'var(--ok)' : 'var(--surface)',
                color: goalCheck.met ? '#fff' : 'var(--muted)',
                border: goalCheck.met ? 'none' : '1px solid var(--border)',
              }}
            >
              {goalCheck.summary}
            </span>
          )}
        </div>
      )}

      {/* Mode-specific controls */}
      {mode === 'regression' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, fontSize: 12.5 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
            <input type="checkbox" checked={showLinear} onChange={(e) => setShowLinear(e.target.checked)} />
            Ausgleichsgerade (OLS)
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
            <input type="checkbox" checked={showSse} onChange={(e) => setShowSse(e.target.checked)} />
            Fehlerquadrate (SSE)
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
            <input type="checkbox" checked={showExp} onChange={(e) => setShowExp(e.target.checked)} />
            Exponentieller Fit
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
            <input type="checkbox" checked={showMeanMedian} onChange={(e) => setShowMeanMedian(e.target.checked)} />
            Mittelwert / Median
          </label>
          {selectedIdx !== null && points[selectedIdx] && (
            <button type="button" className="btn ghost sm" style={{ color: 'var(--bad, var(--danger))' }} onClick={() => deletePoint(selectedIdx)}>
              <IconTrash size={14} /> Punkt löschen
            </button>
          )}
          <span className="muted" style={{ marginLeft: 'auto', fontSize: 11.5 }}>
            Klick: Punkt setzen · Ziehen: bewegen · Rechtsklick: löschen
          </span>
        </div>
      )}

      {mode === 'outliers' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
          <button type="button" className="btn outline sm" onClick={addOutlier}>
            <IconPlus size={14} /> Ausreißer hinzufügen
          </button>
          {selectedIdx !== null && points[selectedIdx] && (
            <button type="button" className="btn ghost sm" style={{ color: 'var(--bad, var(--danger))' }} onClick={() => deletePoint(selectedIdx)}>
              <IconTrash size={14} /> Gewählten Punkt löschen
            </button>
          )}
          <span className="muted" style={{ marginLeft: 'auto', fontSize: 11.5 }}>
            Ziehe einen Punkt weit nach oben und beobachte Mittelwert vs. Median!
          </span>
        </div>
      )}

      {mode === 'classify' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
          <span className="muted">Neuer Klick fügt hinzu:</span>
          <button
            type="button"
            className={`btn sm ${activeClass === 0 ? 'primary' : 'outline'}`}
            onClick={() => setActiveClass(0)}
          >
            ● Gruppe A
          </button>
          <button
            type="button"
            className={`btn sm ${activeClass === 1 ? 'primary' : 'outline'}`}
            style={activeClass === 1 ? { background: 'var(--c1, #d63d4a)', borderColor: 'var(--c1, #d63d4a)' } : undefined}
            onClick={() => setActiveClass(1)}
          >
            ● Gruppe B
          </button>
          {selectedIdx !== null && points[selectedIdx] && (
            <button type="button" className="btn ghost sm" style={{ color: 'var(--bad, var(--danger))' }} onClick={() => deletePoint(selectedIdx)}>
              <IconTrash size={14} /> Punkt löschen
            </button>
          )}
          <span className="muted" style={{ marginLeft: 'auto', fontSize: 11.5 }}>
            Ziehe die beiden orangen Griffpunkte der Trennlinie!
          </span>
        </div>
      )}

      {/* CSV Analyzer Input + Presets */}
      {mode === 'analyzer' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>Beispieldatensätze:</span>
            {DATA_LAB_PRESETS.map((pr) => (
              <button
                key={pr.id}
                type="button"
                className="btn outline sm"
                onClick={() => {
                  setCsvText(pr.csv);
                  setXCol(0);
                  setYCol(1);
                  setShowExp(pr.recommendedReg === 'exp');
                }}
                title={pr.subtitle}
              >
                {pr.title}
              </button>
            ))}
            <button type="button" className="btn ghost sm" onClick={handleCopyMarkdown} style={{ marginLeft: 'auto' }}>
              {copiedMd ? <IconCheck size={14} /> : <IconCopy size={14} />}
              <span>{copiedMd ? 'Markdown kopiert' : 'Als Markdown kopieren'}</span>
            </button>
          </div>

          <textarea
            className="input"
            rows={compact ? 4 : 5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="CSV / TSV einfügen (Komma, Semikolon oder Tab; deutsche Dezimalkommas wie 3,14 werden unterstützt)…"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12, resize: 'vertical' }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="muted">X / Gruppe A:</span>
              <select className="input" style={{ padding: '4px 8px', width: 'auto' }} value={xCol} onChange={(e) => setXCol(Number(e.target.value))}>
                {parsedCsv.headers.map((h, i) => (
                  <option key={i} value={i}>{h}</option>
                ))}
              </select>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="muted">Y / Gruppe B:</span>
              <select className="input" style={{ padding: '4px 8px', width: 'auto' }} value={yCol} onChange={(e) => setYCol(Number(e.target.value))}>
                {parsedCsv.headers.map((h, i) => (
                  <option key={i} value={i}>{h}</option>
                ))}
              </select>
            </label>
            <div style={{ display: 'inline-flex', gap: 4, marginLeft: 'auto' }}>
              {(
                [
                  ['scatter', 'Scatterplot'],
                  ['boxplot', 'Boxplot'],
                  ['histogram', 'Histogramm'],
                ] as [AnalyzerChartKind, string][]
              ).map(([ck, lbl]) => (
                <button
                  key={ck}
                  type="button"
                  className={`btn sm ${analyzerChart === ck ? 'primary' : 'outline'}`}
                  onClick={() => setAnalyzerChart(ck)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {analyzerChart === 'scatter' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12.5 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input type="checkbox" checked={showLinear} onChange={(e) => setShowLinear(e.target.checked)} />
                Linear (R² = {fmtNum(reg.r2, 3)})
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input type="checkbox" checked={showExp} onChange={(e) => setShowExp(e.target.checked)} />
                Exponentiell {expReg.valid ? `(R² = ${fmtNum(expReg.r2, 3)})` : '(nur y > 0)'}
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <input type="checkbox" checked={showSse} onChange={(e) => setShowSse(e.target.checked)} />
                Fehlerquadrate
              </label>
            </div>
          )}

          {analyzerChart === 'histogram' && (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
              <span className="muted">Klassen (Bins): <b>{histBins}</b></span>
              <input type="range" min={3} max={14} step={1} value={histBins} onChange={(e) => setHistBins(Number(e.target.value))} />
            </label>
          )}
        </div>
      )}

      {/* Main Visualization */}
      {mode !== 'analyzer' || analyzerChart === 'scatter' ? renderScatterSvg() : null}

      {mode === 'analyzer' && analyzerChart === 'boxplot' && (
        <BoxplotSvg
          title={`Boxplot-Vergleich: ${xLabel} vs. ${yLabel}`}
          series={[
            { label: xLabel, values: activePoints.map((p) => p.x), stats: xStats, color: 'var(--primary)' },
            ...(xCol !== yCol
              ? [{ label: yLabel, values: activePoints.map((p) => p.y), stats: yStats, color: 'var(--c2, #1d68b6)' }]
              : []),
          ]}
        />
      )}

      {mode === 'analyzer' && analyzerChart === 'histogram' && (
        <HistogramSvg values={activePoints.map((p) => p.y)} binCount={histBins} label={yLabel} />
      )}

      {/* Synced Boxplot in Outliers Mode */}
      {mode === 'outliers' && (
        <BoxplotSvg
          title={`Live-Boxplot (${yLabel}) — Ausreißer ab < ${fmtNum(yStats.lowerFence, 2)} oder > ${fmtNum(yStats.upperFence, 2)}`}
          series={[{ label: yLabel, values: activePoints.map((p) => p.y), stats: yStats, color: 'var(--primary)' }]}
        />
      )}

      {/* Live Metrics Grid */}
      {mode === 'classify' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 8 }}>
          <div style={kpiBox}>
            <span className="muted" style={{ fontSize: 11 }}>Trefferquote (Accuracy)</span>
            <strong style={{ fontSize: 18, color: clsEval.accuracy >= 0.9 ? 'var(--ok)' : 'var(--text)' }}>
              {Math.round(clsEval.accuracy * 100)} %
            </strong>
          </div>
          <div style={kpiBox}>
            <span className="muted" style={{ fontSize: 11 }}>Korrekt klassifiziert</span>
            <strong style={{ fontSize: 18, color: 'var(--ok)' }}>{clsEval.correct} / {clsEval.total}</strong>
          </div>
          <div style={kpiBox}>
            <span className="muted" style={{ fontSize: 11 }}>Fehlklassifikationen</span>
            <strong style={{ fontSize: 18, color: clsEval.misclassifiedIndices.length > 0 ? 'var(--bad, var(--danger))' : 'var(--ok)' }}>
              {clsEval.misclassifiedIndices.length}
            </strong>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
          <div style={kpiBox}>
            <span className="muted" style={{ fontSize: 11 }}>Korrelation r</span>
            <strong style={{ fontSize: 16, color: 'var(--primary)' }}>{fmtNum(reg.r, 3)}</strong>
            <span className="muted" style={{ fontSize: 10.5 }}>R² = {fmtNum(reg.r2, 3)}</span>
          </div>
          <div style={kpiBox}>
            <span className="muted" style={{ fontSize: 11 }}>Gerade (OLS)</span>
            <strong style={{ fontSize: 13.5 }}>y = {fmtNum(reg.slope, 2)}x {reg.intercept >= 0 ? '+' : '−'} {fmtNum(Math.abs(reg.intercept), 2)}</strong>
            <span className="muted" style={{ fontSize: 10.5 }}>SSE = {fmtNum(reg.sse, 2)}</span>
          </div>
          <div style={kpiBox}>
            <span className="muted" style={{ fontSize: 11 }}>Mittelwert vs. Median (Y)</span>
            <strong style={{ fontSize: 14 }}>
              <span style={{ color: 'var(--warn, var(--warn-ink))' }}>{fmtNum(yStats.mean, 2)}</span>
              {' / '}
              <span style={{ color: 'var(--primary)' }}>{fmtNum(yStats.median, 2)}</span>
            </strong>
            <span className="muted" style={{ fontSize: 10.5 }}>Δ = {fmtNum(Math.abs(yStats.mean - yStats.median), 2)}</span>
          </div>
          <div style={kpiBox}>
            <span className="muted" style={{ fontSize: 11 }}>Streuung & Ausreißer</span>
            <strong style={{ fontSize: 14 }}>SD = {fmtNum(yStats.sampleSd, 2)}</strong>
            <span className="muted" style={{ fontSize: 10.5 }}>
              IQR = {fmtNum(yStats.iqr, 2)} · Ausreißer: {yStats.outliers.length}
            </span>
          </div>
        </div>
      )}

      {/* Offline Hypothesis Tests Panel (Analyzer Mode) */}
      {mode === 'analyzer' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
          {/* Welch t-Test */}
          <div style={{ ...kpiBox, gap: 6, padding: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <strong style={{ fontSize: 13 }}>Welch-t-Test (2 Stichproben)</strong>
              {tTest.valid && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: tTest.significant ? 'var(--ok-soft)' : 'var(--surface)',
                    color: tTest.significant ? 'var(--ok-ink)' : 'var(--muted)',
                  }}
                >
                  {tTest.significant ? 'p < 0,05 (signifikant)' : 'nicht signifikant'}
                </span>
              )}
            </div>
            {tTest.valid ? (
              <div style={{ fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div>
                  <b>{xLabel}</b> (x̄ = {fmtNum(tTest.meanA, 2)}, n={tTest.nA}) vs. <b>{yLabel}</b> (x̄ = {fmtNum(tTest.meanB, 2)}, n={tTest.nB})
                </div>
                <div className="muted">
                  t = <b>{fmtNum(tTest.t, 3)}</b> · df = <b>{fmtNum(tTest.df, 1)}</b> · p = <b>{fmtP(tTest.p)}</b>
                </div>
              </div>
            ) : (
              <div className="muted" style={{ fontSize: 12 }}>Mindestens 2 Werte in beiden Spalten benötigt.</div>
            )}
          </div>

          {/* Chi-Square Goodness-of-Fit */}
          <div style={{ ...kpiBox, gap: 6, padding: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <strong style={{ fontSize: 13 }}>χ²-Anpassungstest (Gleichverteilung)</strong>
              {chiRes.valid && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: chiRes.significant ? 'var(--warn-soft)' : 'var(--surface)',
                    color: chiRes.significant ? 'var(--warn-ink)' : 'var(--muted)',
                  }}
                >
                  {chiRes.significant ? 'Abweichung (p < 0,05)' : 'vereinbar mit H₀'}
                </span>
              )}
            </div>
            <input
              className="input"
              style={{ fontSize: 12, padding: '4px 8px' }}
              value={chiObsInput}
              onChange={(e) => setChiObsInput(e.target.value)}
              placeholder="Beobachtete Häufigkeiten, z. B. 18, 24, 15, 29, 14"
              aria-label="Beobachtete Häufigkeiten für Chi-Quadrat-Test"
            />
            {chiRes.valid ? (
              <div className="muted" style={{ fontSize: 12.5 }}>
                χ² = <b>{fmtNum(chiRes.chi2, 3)}</b> · df = <b>{chiRes.df}</b> · p = <b>{fmtP(chiRes.p)}</b>
              </div>
            ) : (
              <div className="muted" style={{ fontSize: 12 }}>Gib mindestens 2 positive Häufigkeiten ein.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
