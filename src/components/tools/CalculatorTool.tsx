import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  convertUnit,
  evalCalcExpr,
  findRoots,
  fmtCalc,
  numericDerivative,
  parseAssignment,
  samplePlot,
  solveLinearSystem,
  solveQuadratic,
  toFraction,
  UNIT_CATEGORIES,
  type AngleMode,
} from '../../lib/calc';
import { IconCheck, IconCopy, IconRefresh, IconTrash } from '../Icons';

const KEYS = [
  ['sin(', 'cos(', 'tan(', 'sqrt(', '(', ')'],
  ['7', '8', '9', '/', 'ln(', '^'],
  ['4', '5', '6', '*', 'log(', 'pi'],
  ['1', '2', '3', '-', 'abs(', '!'],
  ['0', ',', '%', '+', 'C', '='],
];

const QUICK_SNIPPETS = [
  { label: 'π', val: 'pi' },
  { label: 'e', val: 'e' },
  { label: 'ans', val: 'ans' },
  { label: '√(x)', val: 'sqrt(' },
  { label: 'x²', val: '^2' },
  { label: '10ˣ', val: '10^' },
  { label: 'log₁₀', val: 'log(' },
  { label: 'ln', val: 'ln(' },
  { label: '|x|', val: 'abs(' },
];

const PLOT_COLORS = ['var(--primary)', 'var(--c4, #f59e0b)', 'var(--c3, #6366f1)'] as const;

const PLOT_PRESETS = [
  { label: 'Parabel & Gerade', fns: ['x^2 - 4', '2*x - 1', ''], xMin: -6, xMax: 6 },
  { label: 'Sinus & Cosinus', fns: ['sin(x)', 'cos(x)', 'sin(2*x)/2'], xMin: -6.5, xMax: 6.5 },
  { label: 'Exponential', fns: ['exp(x/2) - 2', 'ln(x)', ''], xMin: -3, xMax: 6 },
  { label: 'Kubisch', fns: ['x^3 - 3*x', '3*x^2 - 3', ''], xMin: -3.5, xMax: 3.5 },
];

type CalcMode = 'calc' | 'plot' | 'solve' | 'unit';

/** Scientific calculator 2.0: named variables + ans, 2D function plotter with roots & derivative cursor, quadratic/LGS solver & unit converter. */
export function CalculatorTool({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<CalcMode>('calc');
  const [expr, setExpr] = useState('');
  const [angle, setAngle] = useState<AngleMode>('deg');
  const [vars, setVars] = useState<Record<string, number>>({});
  const [history, setHistory] = useState<{ expr: string; res: string }[]>([]);
  const [copied, setCopied] = useState(false);

  // Plotter state
  const [plotExprs, setPlotExprs] = useState<string[]>(['x^2 - 4', '2*x - 1', '']);
  const [plotAngle, setPlotAngle] = useState<AngleMode>('rad');
  const [xMinStr, setXMinStr] = useState('-6');
  const [xMaxStr, setXMaxStr] = useState('6');
  const [yMinStr, setYMinStr] = useState('-6');
  const [yMaxStr, setYMaxStr] = useState('8');
  const [hoverX, setHoverX] = useState<number | null>(null);
  const plotSvgRef = useRef<SVGSVGElement>(null);

  // Equation solver state
  const [solveTab, setSolveTab] = useState<'quad' | 'lgs'>('quad');
  const [quadA, setQuadA] = useState('1');
  const [quadB, setQuadB] = useState('-3');
  const [quadC, setQuadC] = useState('2');
  const [lgsSize, setLgsSize] = useState<2 | 3>(2);
  const [lgsMat, setLgsMat] = useState<string[][]>([
    ['2', '1', '0'],
    ['1', '-1', '0'],
    ['0', '1', '1'],
  ]);
  const [lgsRhs, setLgsRhs] = useState<string[]>(['5', '1', '4']);

  // Unit converter state
  const [catId, setCatId] = useState(UNIT_CATEGORIES[0].id);
  const cat = UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0];
  const [fromU, setFromU] = useState(cat.units[2]?.id ?? cat.units[0].id);
  const [toU, setToU] = useState(cat.units[3]?.id ?? cat.units[1].id);
  const [unitIn, setUnitIn] = useState('1');

  const parsedAssign = useMemo(() => parseAssignment(expr), [expr]);
  const liveVal = useMemo(() => {
    const targetExpr = parsedAssign ? parsedAssign.expr : expr;
    return targetExpr.trim() ? evalCalcExpr(targetExpr, angle, vars) : NaN;
  }, [expr, parsedAssign, angle, vars]);
  const frac = Number.isFinite(liveVal) ? toFraction(liveVal) : null;

  const commit = () => {
    if (!expr.trim() || !Number.isFinite(liveVal)) return;
    const formatted = fmtCalc(liveVal);
    if (parsedAssign) {
      setVars((prev) => ({ ...prev, [parsedAssign.name]: liveVal, ans: liveVal }));
      setHistory((h) => [{ expr: `${parsedAssign.name} = ${parsedAssign.expr}`, res: formatted }, ...h.slice(0, 11)]);
      setExpr('');
      return;
    }
    setVars((prev) => ({ ...prev, ans: liveVal }));
    setHistory((h) => [{ expr: expr.trim(), res: formatted }, ...h.slice(0, 11)]);
    setExpr(formatted);
  };

  const press = (k: string) => {
    if (k === 'C') return setExpr('');
    if (k === '=') return commit();
    setExpr((e) => e + k);
  };

  const copyText = async (val: string) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard blocked */
    }
  };

  const selectCat = (id: string) => {
    setCatId(id);
    const next = UNIT_CATEGORIES.find((c) => c.id === id) ?? UNIT_CATEGORIES[0];
    setFromU(next.units[0].id);
    setToU(next.units[1]?.id ?? next.units[0].id);
  };

  const numIn = Number(unitIn.replace(',', '.'));
  const unitOut = Number.isFinite(numIn) ? convertUnit(numIn, cat.id, fromU, toU) : NaN;
  const formattedLive = expr.trim() && Number.isFinite(liveVal) ? fmtCalc(liveVal) : '';

  // Plotter computation
  const plotBounds = useMemo(() => {
    const xMin = Number(xMinStr.replace(',', '.'));
    const xMax = Number(xMaxStr.replace(',', '.'));
    const yMin = Number(yMinStr.replace(',', '.'));
    const yMax = Number(yMaxStr.replace(',', '.'));
    return {
      xMin: Number.isFinite(xMin) ? xMin : -6,
      xMax: Number.isFinite(xMax) && xMax > (Number.isFinite(xMin) ? xMin : -6) ? xMax : 6,
      yMin: Number.isFinite(yMin) ? yMin : -6,
      yMax: Number.isFinite(yMax) && yMax > (Number.isFinite(yMin) ? yMin : -6) ? yMax : 8,
    };
  }, [xMinStr, xMaxStr, yMinStr, yMaxStr]);

  const PLOT_W = 640;
  const PLOT_H = 340;
  const toPlotX = (x: number) => ((x - plotBounds.xMin) / (plotBounds.xMax - plotBounds.xMin)) * PLOT_W;
  const toPlotY = (y: number) => PLOT_H - ((y - plotBounds.yMin) / (plotBounds.yMax - plotBounds.yMin)) * PLOT_H;

  const plotCurves = useMemo(() => {
    return plotExprs.map((raw, idx) => {
      const trimmed = raw.trim();
      if (!trimmed) return { idx, raw: '', path: '', color: PLOT_COLORS[idx] };
      const pts = samplePlot(trimmed, plotBounds.xMin, plotBounds.xMax, 280, plotAngle, vars);
      let d = '';
      let penUp = true;
      for (const pt of pts) {
        if (pt.y === null || pt.y < plotBounds.yMin - 40 || pt.y > plotBounds.yMax + 40) {
          penUp = true;
          continue;
        }
        const sx = toPlotX(pt.x).toFixed(2);
        const sy = toPlotY(pt.y).toFixed(2);
        d += penUp ? `M ${sx} ${sy} ` : `L ${sx} ${sy} `;
        penUp = false;
      }
      return { idx, raw: trimmed, path: d.trim(), color: PLOT_COLORS[idx] };
    });
  }, [plotExprs, plotBounds, plotAngle, vars]);

  const primaryRoots = useMemo(
    () => (plotExprs[0]?.trim() ? findRoots(plotExprs[0], plotBounds.xMin, plotBounds.xMax, plotAngle, vars) : []),
    [plotExprs, plotBounds.xMin, plotBounds.xMax, plotAngle, vars],
  );

  const hoverStats = useMemo(() => {
    if (hoverX === null || !plotExprs[0]?.trim()) return null;
    const fx = evalCalcExpr(plotExprs[0], plotAngle, { ...vars, x: hoverX });
    const dfx = numericDerivative(plotExprs[0], hoverX, plotAngle, vars);
    return { x: hoverX, fx, dfx };
  }, [hoverX, plotExprs, plotAngle, vars]);

  const onPlotMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = plotSvgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const rel = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    setHoverX(plotBounds.xMin + rel * (plotBounds.xMax - plotBounds.xMin));
  };

  // Solver computation
  const quadSolution = useMemo(
    () =>
      solveQuadratic(
        Number(quadA.replace(',', '.')),
        Number(quadB.replace(',', '.')),
        Number(quadC.replace(',', '.')),
      ),
    [quadA, quadB, quadC],
  );

  const lgsSolution = useMemo(() => {
    const mat = lgsMat.slice(0, lgsSize).map((row) => row.slice(0, lgsSize).map((v) => Number(v.replace(',', '.'))));
    const rhs = lgsRhs.slice(0, lgsSize).map((v) => Number(v.replace(',', '.')));
    return solveLinearSystem(mat, rhs);
  }, [lgsMat, lgsRhs, lgsSize]);

  const keypadBlock = (
    <div className="calc-core">
      <div className="calc-display">
        <input
          className="input mono calc-input"
          placeholder="z. B. a = sqrt(2)*5 oder 2*a + sin(30)"
          aria-label="Rechenausdruck"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
        />
        <div className="calc-result" aria-live="polite">
          <b>
            {expr.trim()
              ? formattedLive
                ? `${parsedAssign ? `${parsedAssign.name} = ` : '= '}${formattedLive}`
                : '…'
              : '= 0'}
          </b>
          <div className="calc-result-meta">
            {frac && <span className="badge ok">Bruch: {frac}</span>}
            {!compact && formattedLive && (
              <button
                type="button"
                className="btn ghost sm"
                title="Ergebnis kopieren"
                onClick={() => copyText(formattedLive)}
              >
                {copied ? <IconCheck size={13} /> : <IconCopy size={13} />} {copied ? 'Kopiert' : 'Kopieren'}
              </button>
            )}
          </div>
        </div>
      </div>

      {Object.keys(vars).length > 0 && (
        <div className="calc-vars-row">
          <small className="muted">Variablen:</small>
          {Object.entries(vars).map(([k, v]) => (
            <span key={k} className="calc-var-pill">
              <button type="button" className="calc-var-use" onClick={() => setExpr((e) => e + k)}>
                <code>{k}</code> = {fmtCalc(v)}
              </button>
              {k !== 'ans' && (
                <button
                  type="button"
                  className="calc-var-del"
                  aria-label={`Variable ${k} löschen`}
                  onClick={() =>
                    setVars((prev) => {
                      const next = { ...prev };
                      delete next[k];
                      return next;
                    })
                  }
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      <div className="calc-pad">
        {KEYS.flat().map((k) => {
          const isOp = ['/', '*', '-', '+', '^', '%'].includes(k);
          return (
            <button
              key={k}
              type="button"
              className={
                'calc-key' +
                (k === '=' ? ' primary' : k === 'C' ? ' danger' : /^[0-9,]$/.test(k) ? ' num' : isOp ? ' op' : '')
              }
              onClick={() => press(k)}
            >
              {k}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className={`calc-tool ${compact ? 'compact' : ''}`}>
      {!compact && (
        <div className="panel-head">
          <div>
            <h2>Rechner 2.0, Plotter &amp; Gleichungslöser</h2>
            <p className="muted small">
              Variablen (`a = …`, `ans`), 2D-Funktionsplotter mit Nullstellen &amp; Ableitung, Gleichungen/LGS und Einheiten – 100 % offline.
            </p>
          </div>
          <div className="calc-top">
            <div className="seg compact wrap">
              <button type="button" className={mode === 'calc' ? 'on' : ''} onClick={() => setMode('calc')}>
                Rechner
              </button>
              <button type="button" className={mode === 'plot' ? 'on' : ''} onClick={() => setMode('plot')}>
                Plotter
              </button>
              <button type="button" className={mode === 'solve' ? 'on' : ''} onClick={() => setMode('solve')}>
                Gleichungen
              </button>
              <button type="button" className={mode === 'unit' ? 'on' : ''} onClick={() => setMode('unit')}>
                Einheiten
              </button>
            </div>
            {(mode === 'calc' || mode === 'plot') && (
              <button
                type="button"
                className="chip on"
                onClick={() =>
                  mode === 'calc'
                    ? setAngle((a) => (a === 'deg' ? 'rad' : 'deg'))
                    : setPlotAngle((a) => (a === 'deg' ? 'rad' : 'deg'))
                }
                title="Winkelmaß für sin/cos/tan umschalten"
              >
                {(mode === 'calc' ? angle : plotAngle) === 'deg' ? 'DEG (°)' : 'RAD'}
              </button>
            )}
          </div>
        </div>
      )}

      {compact && (
        <div className="calc-top">
          <div className="seg">
            <button type="button" className={mode === 'calc' ? 'on' : ''} onClick={() => setMode('calc')}>
              Rechner
            </button>
            <button type="button" className={mode === 'unit' ? 'on' : ''} onClick={() => setMode('unit')}>
              Einheiten
            </button>
          </div>
          {mode === 'calc' && (
            <button
              type="button"
              className="chip"
              onClick={() => setAngle((a) => (a === 'deg' ? 'rad' : 'deg'))}
              title="Winkelmaß für sin/cos/tan umschalten"
            >
              {angle === 'deg' ? 'DEG (°)' : 'RAD'}
            </button>
          )}
        </div>
      )}

      {mode === 'calc' && (
        compact ? (
          <>
            {keypadBlock}
            {history.length > 0 && (
              <div className="calc-history">
                <small className="muted">Verlauf (klicken zum Übernehmen)</small>
                <ul>
                  {history.slice(0, 3).map((h, i) => (
                    <li key={i}>
                      <button type="button" className="link-btn small" onClick={() => setExpr(h.expr)}>
                        <code>{h.expr}</code> = <b>{h.res}</b>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <div className="calc-studio">
            {keypadBlock}

            <aside className="calc-side">
              <div className="calc-side-card">
                <div className="calc-side-head">
                  <b>Schnell-Bausteine &amp; Variablen</b>
                </div>
                <div className="chips">
                  {QUICK_SNIPPETS.map((s) => (
                    <button key={s.label} type="button" className="chip" onClick={() => setExpr((e) => e + s.val)}>
                      {s.label}
                    </button>
                  ))}
                </div>
                <small className="muted" style={{ display: 'block', marginTop: 8 }}>
                  Tipp: Mit <code>a = 2*pi</code> speicherst du eigene Variablen. <code>ans</code> merkt sich immer das letzte Ergebnis.
                </small>
              </div>

              <div className="calc-side-card calc-history">
                <div className="calc-side-head">
                  <b>Rechenverlauf</b>
                  {history.length > 0 && (
                    <button type="button" className="icon-btn sm" title="Verlauf leeren" aria-label="Verlauf leeren" onClick={() => setHistory([])}>
                      <IconTrash size={13} />
                    </button>
                  )}
                </div>
                {history.length > 0 ? (
                  <ul>
                    {history.slice(0, 10).map((h, i) => (
                      <li key={i}>
                        <button type="button" className="calc-hist-item" onClick={() => setExpr(h.expr)}>
                          <code>{h.expr}</code>
                          <b>= {h.res}</b>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted small" style={{ margin: 0 }}>
                    Drücke <kbd>Enter</kbd> oder <b>=</b>, um Ergebnisse hier im Verlauf zu sichern.
                  </p>
                )}
              </div>
            </aside>
          </div>
        )
      )}

      {mode === 'plot' && !compact && (
        <div className="calc-plotter">
          <div className="chips">
            {PLOT_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="chip"
                onClick={() => {
                  setPlotExprs(p.fns);
                  setXMinStr(String(p.xMin));
                  setXMaxStr(String(p.xMax));
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="calc-plot-inputs">
            {(['f(x)', 'g(x)', 'h(x)'] as const).map((label, idx) => (
              <label key={label} className="calc-plot-fn">
                <span className="calc-fn-dot" style={{ background: PLOT_COLORS[idx] }}>{label} =</span>
                <input
                  className="input sm mono"
                  value={plotExprs[idx]}
                  onChange={(e) =>
                    setPlotExprs((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                  placeholder={idx === 0 ? 'z. B. x^2 - 4' : 'optional …'}
                />
              </label>
            ))}
          </div>

          <div className="calc-plot-bounds">
            <label className="small muted">x min <input className="input sm mono" style={{ width: 64 }} value={xMinStr} onChange={(e) => setXMinStr(e.target.value)} /></label>
            <label className="small muted">x max <input className="input sm mono" style={{ width: 64 }} value={xMaxStr} onChange={(e) => setXMaxStr(e.target.value)} /></label>
            <label className="small muted">y min <input className="input sm mono" style={{ width: 64 }} value={yMinStr} onChange={(e) => setYMinStr(e.target.value)} /></label>
            <label className="small muted">y max <input className="input sm mono" style={{ width: 64 }} value={yMaxStr} onChange={(e) => setYMaxStr(e.target.value)} /></label>
          </div>

          <div className="calc-plot-svg-wrap">
            <svg
              ref={plotSvgRef}
              className="calc-plot-svg"
              viewBox={`0 0 ${PLOT_W} ${PLOT_H}`}
              onPointerMove={onPlotMove}
              onPointerLeave={() => setHoverX(null)}
            >
              {/* Grid lines */}
              {Array.from({ length: 11 }).map((_, i) => {
                const gx = (PLOT_W / 10) * i;
                const gy = (PLOT_H / 8) * i;
                return (
                  <g key={i} opacity={0.12}>
                    <line x1={gx} y1={0} x2={gx} y2={PLOT_H} stroke="currentColor" />
                    {i <= 8 && <line x1={0} y1={gy} x2={PLOT_W} y2={gy} stroke="currentColor" />}
                  </g>
                );
              })}

              {/* Axes x=0 and y=0 if inside viewport */}
              {plotBounds.yMin <= 0 && plotBounds.yMax >= 0 && (
                <line x1={0} y1={toPlotY(0)} x2={PLOT_W} y2={toPlotY(0)} stroke="currentColor" opacity={0.45} strokeWidth={1.3} />
              )}
              {plotBounds.xMin <= 0 && plotBounds.xMax >= 0 && (
                <line x1={toPlotX(0)} y1={0} x2={toPlotX(0)} y2={PLOT_H} stroke="currentColor" opacity={0.45} strokeWidth={1.3} />
              )}

              {/* Function curves */}
              {plotCurves.map(
                (c) =>
                  c.path && (
                    <path
                      key={c.idx}
                      d={c.path}
                      fill="none"
                      stroke={c.color}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                    />
                  ),
              )}

              {/* Root markers for f(x) */}
              {plotBounds.yMin <= 0 &&
                plotBounds.yMax >= 0 &&
                primaryRoots.map((rx) => (
                  <circle
                    key={rx}
                    cx={toPlotX(rx)}
                    cy={toPlotY(0)}
                    r={4.5}
                    fill="var(--primary)"
                    stroke="var(--white)"
                    strokeWidth={1.5}
                  />
                ))}

              {/* Crosshair */}
              {hoverStats && Number.isFinite(hoverStats.fx) && (
                <g pointerEvents="none">
                  <line
                    x1={toPlotX(hoverStats.x)}
                    y1={0}
                    x2={toPlotX(hoverStats.x)}
                    y2={PLOT_H}
                    stroke="currentColor"
                    strokeDasharray="4 3"
                    opacity={0.45}
                  />
                  {hoverStats.fx >= plotBounds.yMin && hoverStats.fx <= plotBounds.yMax && (
                    <circle cx={toPlotX(hoverStats.x)} cy={toPlotY(hoverStats.fx)} r={5} fill="var(--primary)" />
                  )}
                </g>
              )}
            </svg>
          </div>

          <div className="calc-plot-meta">
            <div>
              <b>Nullstellen von f(x):</b>{' '}
              {primaryRoots.length > 0 ? (
                primaryRoots.map((r) => (
                  <span key={r} className="badge ok" style={{ marginRight: 6 }}>
                    x = {fmtCalc(r)}
                  </span>
                ))
              ) : (
                <span className="muted small">keine im Intervall gefunden</span>
              )}
            </div>
            {hoverStats && (
              <div className="mono small">
                x = <b>{fmtCalc(hoverStats.x)}</b> · f(x) = <b>{fmtCalc(hoverStats.fx)}</b> · f&apos;(x) ={' '}
                <b>{fmtCalc(hoverStats.dfx)}</b>
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'solve' && !compact && (
        <div className="calc-solver">
          <div className="seg compact">
            <button type="button" className={solveTab === 'quad' ? 'on' : ''} onClick={() => setSolveTab('quad')}>
              Quadratisch (ax² + bx + c = 0)
            </button>
            <button type="button" className={solveTab === 'lgs' ? 'on' : ''} onClick={() => setSolveTab('lgs')}>
              Lineares Gleichungssystem (LGS)
            </button>
          </div>

          {solveTab === 'quad' ? (
            <div className="calc-solver-card">
              <div className="calc-quad-inputs">
                <label>a = <input className="input sm mono" value={quadA} onChange={(e) => setQuadA(e.target.value)} /></label>
                <label>b = <input className="input sm mono" value={quadB} onChange={(e) => setQuadB(e.target.value)} /></label>
                <label>c = <input className="input sm mono" value={quadC} onChange={(e) => setQuadC(e.target.value)} /></label>
              </div>
              <div className="calc-solver-out">
                <p><b>Ergebnis:</b> {quadSolution.note}</p>
                {quadSolution.roots.length > 0 && (
                  <div className="row-gap">
                    {quadSolution.roots.map((r, i) => (
                      <span key={i} className="badge ok mono">
                        x{i + 1} = {fmtCalc(r)}
                      </span>
                    ))}
                  </div>
                )}
                {quadSolution.vertexX !== undefined && quadSolution.vertexY !== undefined && (
                  <small className="muted">
                    Scheitelpunkt S({fmtCalc(quadSolution.vertexX)} | {fmtCalc(quadSolution.vertexY)}) · Diskriminante D = {fmtCalc(quadSolution.discriminant)}
                  </small>
                )}
              </div>
            </div>
          ) : (
            <div className="calc-solver-card">
              <div className="row-gap" style={{ marginBottom: 10 }}>
                <div className="seg compact">
                  <button type="button" className={lgsSize === 2 ? 'on' : ''} onClick={() => setLgsSize(2)}>2×2 System</button>
                  <button type="button" className={lgsSize === 3 ? 'on' : ''} onClick={() => setLgsSize(3)}>3×3 System</button>
                </div>
                <button
                  type="button"
                  className="chip"
                  onClick={() => {
                    if (lgsSize === 2) {
                      setLgsMat([['2', '1', '0'], ['1', '-1', '0'], ['0', '1', '1']]);
                      setLgsRhs(['5', '1', '4']);
                    } else {
                      setLgsMat([['1', '1', '1'], ['2', '-1', '1'], ['1', '2', '-1']]);
                      setLgsRhs(['6', '3', '2']);
                    }
                  }}
                >
                  Beispiel laden
                </button>
              </div>

              <div className="calc-lgs-grid">
                {Array.from({ length: lgsSize }).map((_, r) => (
                  <div key={r} className="calc-lgs-row">
                    {Array.from({ length: lgsSize }).map((__, c) => (
                      <span key={c} className="calc-lgs-cell">
                        <input
                          className="input sm mono"
                          aria-label={`A[${r + 1},${c + 1}]`}
                          value={lgsMat[r][c]}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLgsMat((prev) =>
                              prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row)),
                            );
                          }}
                        />
                        <span className="muted small">x{c + 1}{c < lgsSize - 1 ? ' +' : ' ='}</span>
                      </span>
                    ))}
                    <input
                      className="input sm mono"
                      aria-label={`b[${r + 1}]`}
                      value={lgsRhs[r]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLgsRhs((prev) => prev.map((v, ri) => (ri === r ? val : v)));
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="calc-solver-out">
                <p><b>Gauß-Verfahren:</b> {lgsSolution.note}</p>
                {lgsSolution.status === 'unique' && (
                  <div className="row-gap">
                    {lgsSolution.solution.map((val, i) => (
                      <span key={i} className="badge ok mono">
                        x{i + 1} = {fmtCalc(val)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'unit' && (
        <div className="unit-conv">
          <div className="chips">
            {UNIT_CATEGORIES.map((c) => (
              <button key={c.id} type="button" className={'chip' + (c.id === cat.id ? ' on' : '')} onClick={() => selectCat(c.id)}>
                {c.label}
              </button>
            ))}
          </div>

          <div className={compact ? 'unit-stack' : 'unit-cards'}>
            <div className="unit-card">
              <small className="muted">Eingabe</small>
              <div className="unit-row">
                <input className="input mono" value={unitIn} onChange={(e) => setUnitIn(e.target.value)} aria-label="Wert" />
                <select className="input" value={fromU} onChange={(e) => setFromU(e.target.value)} aria-label="Ausgangseinheit">
                  {cat.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="unit-swap-row">
              <button type="button" className="btn outline sm" onClick={() => (setFromU(toU), setToU(fromU))}>
                <IconRefresh size={13} /> Tauschen
              </button>
            </div>

            <div className="unit-card out">
              <div className="unit-card-head">
                <small className="muted">Ergebnis</small>
                {!compact && Number.isFinite(unitOut) && (
                  <button type="button" className="btn ghost sm" onClick={() => copyText(fmtCalc(unitOut))}>
                    {copied ? <IconCheck size={12} /> : <IconCopy size={12} />} {copied ? 'Kopiert' : 'Kopieren'}
                  </button>
                )}
              </div>
              <div className="unit-row">
                <div className="unit-out mono">{Number.isFinite(unitOut) ? fmtCalc(unitOut) : '–'}</div>
                <select className="input" value={toU} onChange={(e) => setToU(e.target.value)} aria-label="Zieleinheit">
                  {cat.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
