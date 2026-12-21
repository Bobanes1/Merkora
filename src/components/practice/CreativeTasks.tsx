import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { pythonLoaded, runJs, runPython, sameOut, type WebRun } from '../../lib/codeRun';
import { CODE_LANG_LABEL, detectCodeLang, highlightCode } from '../../lib/javaHighlight';
import { compileExpr, sampleCurve } from '../../lib/plotExpr';
import type { BreakCodeTask, ConnectTask, TraceTask, TuneTask } from '../../lib/tasks';
import { playUi } from '../../lib/uiSound';
import { CardContent } from '../CardContent';
import { IconCheck, IconClose, IconPlay, IconRefresh } from '../Icons';
import { CheckButton, Hints, TaskFooter, Verdict, type TaskCtx } from './TaskPrimitives';

const fmtNum = (n: number, digits = 3): string => {
  if (!Number.isFinite(n)) return '–';
  const p = Math.pow(10, digits);
  return String(Math.round(n * p) / p).replace('.', ',');
};

const hintsOf = (ctx: TaskCtx, hints?: string[]) => (
  <Hints hints={hints ?? []} used={ctx.prog.hints} onMore={() => ctx.host.progress(ctx.i, { hints: ctx.prog.hints + 1 })} />
);

const Explain = ({ text }: { text?: string }) => (text ? <CardContent text={text} className="practice-explain" /> : null);

// ============================================================================
// 1. TASK-01: TuneTaskView – Interactive Formula / Parameter Mission
// ============================================================================

const MATH_FNS = new Set(['sin', 'cos', 'tan', 'exp', 'ln', 'log', 'sqrt', 'abs', 'min', 'max', 'pi']);

function substituteExpr(
  expr: string,
  vars: TuneTask['vars'],
  values: Record<string, number>,
  xVar?: string,
): string {
  const byName = new Map(vars.map((v) => [v.name, v]));
  const names = [...byName.keys()].sort((a, b) => b.length - a.length);
  if (!names.length) return expr;
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = new RegExp(`(?<![A-Za-z0-9_])(${escaped})(?![A-Za-z0-9_(])`, 'g');
  return expr.replace(re, (match) => {
    if (MATH_FNS.has(match.toLowerCase()) && !byName.has(match)) return match;
    if (xVar && match === xVar) return '(x)';
    const v = values[match] ?? byName.get(match)?.init ?? 0;
    return `(${v})`;
  });
}

function evalTuneValue(task: TuneTask, values: Record<string, number>): number | null {
  const fn = compileExpr(substituteExpr(task.expr, task.vars, values));
  if (!fn) return null;
  const v = fn(0);
  return Number.isFinite(v) ? v : null;
}

function evalTuneCurve(task: TuneTask, values: Record<string, number>) {
  if (!task.plot) return null;
  const xDef = task.vars.find((v) => v.name === task.plot!.xVar);
  if (!xDef) return null;
  const xMin = task.plot.min ?? xDef.min;
  const xMax = task.plot.max ?? xDef.max;
  if (!(xMax > xMin)) return null;
  const fn = compileExpr(substituteExpr(task.expr, task.vars, values, xDef.name));
  if (!fn) return null;
  return { xMin, xMax, xDef, pts: sampleCurve(fn, xMin, xMax, 96) };
}

function tuneTolerance(goal: TuneTask['goal']): number {
  if (typeof goal.tolerance === 'number' && Number.isFinite(goal.tolerance) && goal.tolerance > 0) {
    return goal.tolerance;
  }
  return Math.max(0.05, Math.abs(goal.value) * 0.05);
}

function checkTuneGoal(goal: TuneTask['goal'], val: number | null) {
  const tol = tuneTolerance(goal);
  if (val === null || !Number.isFinite(val)) {
    return { inZone: false, dist: Infinity, dir: 'nicht definiert', tol };
  }
  if (goal.kind === 'target') {
    const diff = val - goal.value;
    const inZone = Math.abs(diff) <= tol + 1e-9;
    return {
      inZone,
      dist: Math.max(0, Math.abs(diff) - tol),
      dir: inZone ? 'Perfekt in der Zielzone!' : diff > 0 ? 'zu hoch' : 'zu niedrig',
      tol,
    };
  }
  if (goal.kind === 'above') {
    const inZone = val >= goal.value - 1e-9;
    return {
      inZone,
      dist: Math.max(0, goal.value - val),
      dir: inZone ? 'Zielbereich erreicht!' : 'noch zu niedrig',
      tol,
    };
  }
  const inZone = val <= goal.value + 1e-9;
  return {
    inZone,
    dist: Math.max(0, val - goal.value),
    dir: inZone ? 'Zielbereich erreicht!' : 'noch zu hoch',
    tol,
  };
}

function formatGoalLabel(goal: TuneTask['goal'], unit?: string): string {
  const u = unit ? ` ${unit}` : '';
  const tol = tuneTolerance(goal);
  if (goal.kind === 'target') return `${fmtNum(goal.value)} ± ${fmtNum(tol)}${u}`;
  if (goal.kind === 'above') return `≥ ${fmtNum(goal.value)}${u}`;
  return `≤ ${fmtNum(goal.value)}${u}`;
}

export function TuneTaskView({ ctx, task }: { ctx: TaskCtx; task: TuneTask }) {
  const { prog, host, i } = ctx;
  const initValues = useMemo(
    () => Object.fromEntries(task.vars.map((v) => [v.name, v.init])),
    [task.vars],
  );
  const [values, setValues] = useState<Record<string, number>>(initValues);
  const [predicted, setPredicted] = useState<number | null>(() =>
    prog.solved && task.predictFirst ? task.predictFirst.correct : null,
  );
  const [checked, setChecked] = useState<boolean>(!!prog.solved);
  const [snapped, setSnapped] = useState(false);
  const wasInZoneRef = useRef(false);

  useEffect(() => {
    setValues(Object.fromEntries(task.vars.map((v) => [v.name, v.init])));
    setPredicted(prog.solved && task.predictFirst ? task.predictFirst.correct : null);
    setChecked(!!prog.solved);
    setSnapped(false);
    wasInZoneRef.current = false;
  }, [task, prog.solved]);

  const currentVal = useMemo(() => evalTuneValue(task, values), [task, values]);
  const goalState = useMemo(() => checkTuneGoal(task.goal, currentVal), [task.goal, currentVal]);
  const curve = useMemo(() => evalTuneCurve(task, values), [task, values]);

  // Estimate gauge range from slider corners & goal value so the live bar stays stable while dragging.
  const gaugeBounds = useMemo(() => {
    const samples: number[] = [task.goal.value, task.goal.value - goalState.tol * 2, task.goal.value + goalState.tol * 2];
    const baseVal = evalTuneValue(task, initValues);
    if (baseVal !== null) samples.push(baseVal);
    for (const v of task.vars) {
      for (const edge of [v.min, (v.min + v.max) / 2, v.max]) {
        const probe = evalTuneValue(task, { ...initValues, [v.name]: edge });
        if (probe !== null) samples.push(probe);
      }
    }
    if (currentVal !== null) samples.push(currentVal);
    const min = Math.min(...samples);
    const max = Math.max(...samples);
    const span = Math.max(1e-3, max - min);
    return { lo: min - span * 0.12, hi: max + span * 0.12 };
  }, [task, initValues, goalState.tol, currentVal]);

  const lockedByPredict = Boolean(task.predictFirst && predicted === null && !prog.solved);

  const onSlide = (name: string, nextNum: number) => {
    if (prog.solved || lockedByPredict) return;
    const nextVals = { ...values, [name]: nextNum };
    setValues(nextVals);
    setChecked(false);
    const nextRes = checkTuneGoal(task.goal, evalTuneValue(task, nextVals));
    if (nextRes.inZone && !wasInZoneRef.current) {
      playUi('tick');
      setSnapped(true);
      window.setTimeout(() => setSnapped(false), 650);
    }
    wasInZoneRef.current = nextRes.inZone;
  };

  const resetSliders = () => {
    if (prog.solved) return;
    setValues(initValues);
    setChecked(false);
    wasInZoneRef.current = false;
  };

  const check = () => {
    if (prog.solved || lockedByPredict) return;
    setChecked(true);
    const right = goalState.inZone;
    const summary = `${task.result.label} = ${fmtNum(currentVal ?? NaN)}${task.result.unit ? ` ${task.result.unit}` : ''} (${task.vars.map((v) => `${v.name}=${fmtNum(values[v.name])}`).join(', ')})`;
    host.progress(i, {
      tries: prog.tries + 1,
      ...(right ? { solved: true } : { last: summary }),
    });
  };

  const ok = prog.solved || (checked && goalState.inZone);
  const unitSuffix = task.result.unit ? ` ${task.result.unit}` : '';
  const goalLabel = formatGoalLabel(task.goal, task.result.unit);

  // Gauge percentages
  const gSpan = Math.max(1e-6, gaugeBounds.hi - gaugeBounds.lo);
  const pctOf = (v: number) => Math.max(0, Math.min(100, ((v - gaugeBounds.lo) / gSpan) * 100));
  const zoneLeft =
    task.goal.kind === 'below'
      ? 0
      : task.goal.kind === 'above'
        ? pctOf(task.goal.value)
        : pctOf(task.goal.value - goalState.tol);
  const zoneRight =
    task.goal.kind === 'above'
      ? 100
      : task.goal.kind === 'below'
        ? pctOf(task.goal.value)
        : pctOf(task.goal.value + goalState.tol);
  const markerPct = currentVal !== null ? pctOf(currentVal) : 50;

  // Chart geometry when `plot` is present
  const chart = useMemo(() => {
    if (!curve) return null;
    const W = 560, H = 220, PAD_L = 48, PAD_R = 18, PAD_T = 18, PAD_B = 34;
    const ys = curve.pts.filter((p): p is { x: number; y: number } => !!p).map((p) => p.y);
    ys.push(task.goal.value, task.goal.value - goalState.tol, task.goal.value + goalState.tol);
    if (currentVal !== null) ys.push(currentVal);
    const rawMin = Math.min(...ys);
    const rawMax = Math.max(...ys);
    const pad = Math.max(0.5, (rawMax - rawMin) * 0.14);
    const yMin = rawMin - pad;
    const yMax = rawMax + pad;
    const sx = (x: number) => PAD_L + ((x - curve.xMin) / (curve.xMax - curve.xMin || 1)) * (W - PAD_L - PAD_R);
    const sy = (y: number) => {
      const clamped = Math.max(yMin, Math.min(yMax, y));
      return H - PAD_B - ((clamped - yMin) / (yMax - yMin || 1)) * (H - PAD_T - PAD_B);
    };
    let d = '';
    let penDown = false;
    for (const pt of curve.pts) {
      if (!pt) {
        penDown = false;
        continue;
      }
      d += `${penDown ? 'L' : 'M'}${sx(pt.x).toFixed(1)},${sy(pt.y).toFixed(1)} `;
      penDown = true;
    }
    const zTop =
      task.goal.kind === 'above'
        ? PAD_T
        : task.goal.kind === 'below'
          ? sy(task.goal.value)
          : sy(task.goal.value + goalState.tol);
    const zBot =
      task.goal.kind === 'below'
        ? H - PAD_B
        : task.goal.kind === 'above'
          ? sy(task.goal.value)
          : sy(task.goal.value - goalState.tol);
    const curX = values[curve.xDef.name] ?? curve.xDef.init;
    return {
      W,
      H,
      PAD_L,
      PAD_R,
      PAD_T,
      PAD_B,
      yMin,
      yMax,
      d,
      zTop: Math.min(zTop, zBot),
      zHeight: Math.max(4, Math.abs(zBot - zTop)),
      targetY: sy(task.goal.value),
      dotX: sx(curX),
      dotY: currentVal !== null ? sy(currentVal) : null,
      xLabel: curve.xDef.label || curve.xDef.name,
      xMin: curve.xMin,
      xMax: curve.xMax,
    };
  }, [curve, task.goal, goalState.tol, currentVal, values]);

  return (
    <div className="practice-task tune-task">
      {task.goal.claim && (
        <div className="tune-claim-banner" role="note">
          <span className="tune-claim-tag">Brich die Behauptung!</span>
          <CardContent text={task.goal.claim} className="inline" />
        </div>
      )}

      <CardContent text={task.prompt} className="practice-problem" />

      {task.predictFirst && predicted === null && !prog.solved && (
        <div className="tune-predict">
          <div className="tune-predict-head">
            <span className="badge">Erst kurz schätzen!</span>
            <small className="muted">Tippe auf deine Vermutung, dann werden die Regler freigeschaltet.</small>
          </div>
          <CardContent text={task.predictFirst.q} />
          <div className="choice-grid">
            {task.predictFirst.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                className="choice-card"
                onClick={() => {
                  playUi('tick');
                  setPredicted(idx);
                }}
              >
                <span className="choice-key">{idx + 1}</span>
                <span className="grow">
                  <CardContent text={opt} className="inline" />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {task.predictFirst && predicted !== null && (
        <div className={'tune-predict-result ' + (predicted === task.predictFirst.correct ? 'ok' : 'info')}>
          {predicted === task.predictFirst.correct ? (
            <>
              <IconCheck size={14} /> <b>Gutes Bauchgefühl!</b> Prüfe deine Vermutung jetzt an den Reglern.
            </>
          ) : (
            <>
              <b>Spannende Vermutung!</b> Probier es jetzt live an den Reglern aus und schau, was passiert.
            </>
          )}
        </div>
      )}

      <div className={'tune-visual' + (lockedByPredict ? ' is-locked' : '')}>
        <div className={'tune-readout' + (goalState.inZone ? ' in-zone' : '') + (snapped ? ' snapped' : '')}>
          <div className="tune-readout-val">
            <small className="muted">{task.result.label}</small>
            <strong>
              {fmtNum(currentVal ?? NaN)}
              {unitSuffix}
            </strong>
          </div>
          <div className="tune-readout-goal">
            <span className="badge">Ziel: {goalLabel}</span>
            <small className="tune-readout-dist">
              {goalState.inZone
                ? '✓ In der Zielzone!'
                : Number.isFinite(goalState.dist)
                  ? `Abstand ${fmtNum(goalState.dist)}${unitSuffix} (${goalState.dir})`
                  : goalState.dir}
            </small>
          </div>
        </div>

        {chart && (
          <div className="tune-chart-wrap">
            <svg className="tune-svg" viewBox={`0 0 ${chart.W} ${chart.H}`} role="img" aria-label={`Live-Kurve für ${task.result.label}`}>
              <rect
                x={chart.PAD_L}
                y={chart.zTop}
                width={chart.W - chart.PAD_L - chart.PAD_R}
                height={chart.zHeight}
                className="tune-zone-band"
              />
              <line
                x1={chart.PAD_L}
                x2={chart.W - chart.PAD_R}
                y1={chart.targetY}
                y2={chart.targetY}
                className="tune-target-line"
              />
              <line x1={chart.PAD_L} x2={chart.W - chart.PAD_R} y1={chart.H - chart.PAD_B} y2={chart.H - chart.PAD_B} className="tune-axis" />
              <line x1={chart.PAD_L} x2={chart.PAD_L} y1={chart.PAD_T} y2={chart.H - chart.PAD_B} className="tune-axis" />
              {chart.d && <path d={chart.d} className="tune-curve" />}
              {chart.dotY !== null && (
                <>
                  <line x1={chart.dotX} x2={chart.dotX} y1={chart.dotY} y2={chart.H - chart.PAD_B} className="tune-crosshair" />
                  <line x1={chart.PAD_L} x2={chart.dotX} y1={chart.dotY} y2={chart.dotY} className="tune-crosshair" />
                  <circle
                    cx={chart.dotX}
                    cy={chart.dotY}
                    r={6.5}
                    className={'tune-point' + (goalState.inZone ? ' in-zone' : '')}
                  />
                </>
              )}
              <text x={chart.PAD_L} y={chart.H - 12} className="tune-tick" textAnchor="start">
                {fmtNum(chart.xMin, 2)}
              </text>
              <text x={(chart.PAD_L + chart.W - chart.PAD_R) / 2} y={chart.H - 10} className="tune-tick" textAnchor="middle">
                {chart.xLabel}
              </text>
              <text x={chart.W - chart.PAD_R} y={chart.H - 12} className="tune-tick" textAnchor="end">
                {fmtNum(chart.xMax, 2)}
              </text>
              <text x={chart.PAD_L - 6} y={chart.PAD_T + 8} className="tune-tick" textAnchor="end">
                {fmtNum(chart.yMax, 1)}
              </text>
              <text x={chart.PAD_L - 6} y={chart.H - chart.PAD_B} className="tune-tick" textAnchor="end">
                {fmtNum(chart.yMin, 1)}
              </text>
            </svg>
          </div>
        )}

        <div className="tune-gauge" aria-label="Zielbalken">
          <div className="tune-gauge-track">
            <div
              className="tune-gauge-zone"
              style={{ left: `${zoneLeft}%`, width: `${Math.max(2, zoneRight - zoneLeft)}%` }}
              title={`Zielzone: ${goalLabel}`}
            />
            <span
              className="tune-gauge-target"
              style={{ left: `${pctOf(task.goal.value)}%` }}
              title={`Zielwert: ${fmtNum(task.goal.value)}${unitSuffix}`}
            />
            <span
              className={'tune-gauge-marker' + (goalState.inZone ? ' in-zone' : '')}
              style={{ left: `${markerPct}%` }}
            />
          </div>
        </div>

        <div className="tune-sliders">
          {task.vars.map((v) => {
            const val = values[v.name] ?? v.init;
            const step = v.step && v.step > 0 ? v.step : (v.max - v.min) / 100;
            return (
              <label key={v.name} className="tune-slider-row">
                <div className="tune-slider-head">
                  <span>{v.label || v.name}</span>
                  <strong className="tune-slider-val">
                    {fmtNum(val)}
                    {v.unit ? ` ${v.unit}` : ''}
                  </strong>
                </div>
                <input
                  type="range"
                  min={v.min}
                  max={v.max}
                  step={step}
                  value={val}
                  disabled={!!prog.solved || lockedByPredict}
                  onChange={(e) => onSlide(v.name, Number(e.target.value))}
                />
                <div className="tune-slider-bounds">
                  <small className="muted">
                    {fmtNum(v.min)}
                    {v.unit ? ` ${v.unit}` : ''}
                  </small>
                  <small className="muted">
                    {fmtNum(v.max)}
                    {v.unit ? ` ${v.unit}` : ''}
                  </small>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <Verdict
        ok={prog.solved ? true : checked ? goalState.inZone : null}
        ctx={ctx}
        text={
          checked && !goalState.inZone
            ? `Aktuell ${fmtNum(currentVal ?? NaN)}${unitSuffix} – das ist noch ${goalState.dir}. Drehe an den Reglern, bis der Marker in der grünen Zielzone leuchtet.`
            : ok
              ? `Punktlandung: ${task.result.label} = ${fmtNum(currentVal ?? NaN)}${unitSuffix}!`
              : undefined
        }
        explain={ok ? task.explain : undefined}
      />

      {hintsOf(ctx, task.hints)}

      <div className="row-gap">
        <CheckButton ctx={ctx} right={ok} onCheck={check} disabled={lockedByPredict} />
        {!ok && !lockedByPredict && (
          <button type="button" className="btn ghost sm" onClick={resetSliders}>
            <IconRefresh size={14} /> Zurücksetzen
          </button>
        )}
      </div>

      <TaskFooter
        ctx={ctx}
        solution={
          <div>
            <p>
              <b>Ziel:</b> {task.result.label} {goalLabel} (Formel: <code>{task.expr}</code>)
            </p>
            <Explain text={task.explain} />
          </div>
        }
        card={() => [
          task.prompt,
          `Ziel: ${task.result.label} ${goalLabel}${task.explain ? `\n\n${task.explain}` : ''}`,
        ]}
      />
    </div>
  );
}

// ============================================================================
// 2. TASK-03a: TraceTaskView – Variablen-Orakel (Interactive Debugger Quiz)
// ============================================================================

function normTraceVal(raw: string): string {
  const s = raw.trim().replace(/^["'](.*)["']$/, '$1').trim();
  if (/^(true|false)$/i.test(s)) return s.toLowerCase();
  const n = Number(s.replace(',', '.'));
  if (s !== '' && Number.isFinite(n)) return String(n);
  return s.replace(/\s+/g, ' ').toLowerCase();
}

function parseExpectedLine(raw: string): number | null {
  const m = String(raw).match(/\d+/);
  return m ? Number(m[0]) : null;
}

export function TraceTaskView({ ctx, task }: { ctx: TaskCtx; task: TraceTask }) {
  const { prog, host, i } = ctx;
  const lines = useMemo(() => task.code.split('\n'), [task.code]);
  const lang = useMemo(() => detectCodeLang(task.code, task.lang), [task.code, task.lang]);
  const checkpoints = useMemo(
    () => [...task.checkpoints].sort((a, b) => a.stepIndex - b.stepIndex),
    [task.checkpoints],
  );

  const [cpIdx, setCpIdx] = useState<number>(() => (prog.solved ? checkpoints.length : 0));
  const [stepIdx, setStepIdx] = useState<number>(() =>
    prog.solved ? Math.max(0, task.steps.length - 1) : 0,
  );
  const [varInput, setVarInput] = useState('');
  const [wrongLine, setWrongLine] = useState<number | null>(null);
  const [hitLine, setHitLine] = useState<number | null>(null);
  const [wrongOpt, setWrongOpt] = useState<string | null>(null);
  const [inlineFb, setInlineFb] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    setCpIdx(prog.solved ? checkpoints.length : 0);
    setStepIdx(prog.solved ? Math.max(0, task.steps.length - 1) : 0);
    setVarInput('');
    setWrongLine(null);
    setHitLine(null);
    setWrongOpt(null);
    setInlineFb(null);
  }, [task, prog.solved, checkpoints.length]);

  const allDone = prog.solved || cpIdx >= checkpoints.length;
  const activeCp = !allDone ? checkpoints[cpIdx] : null;
  const targetStepIdx = activeCp
    ? Math.max(0, Math.min(task.steps.length - 1, activeCp.stepIndex))
    : Math.max(0, task.steps.length - 1);

  // Smoothly run the debugger forward until it reaches the current checkpoint (or end after final checkpoint).
  useEffect(() => {
    if (stepIdx >= targetStepIdx) return;
    const delay = targetStepIdx - stepIdx > 4 ? 260 : 420;
    const t = window.setTimeout(() => {
      setStepIdx((cur) => Math.min(targetStepIdx, cur + 1));
    }, delay);
    return () => window.clearTimeout(t);
  }, [stepIdx, targetStepIdx]);

  const frozenAtCp = Boolean(activeCp && stepIdx === targetStepIdx);
  const curStep = task.steps[Math.min(stepIdx, Math.max(0, task.steps.length - 1))];
  const prevStep = stepIdx > 0 ? task.steps[stepIdx - 1] : null;

  const consoleLines = useMemo(() => {
    const out: string[] = [];
    for (let k = 0; k <= stepIdx && k < task.steps.length; k++) {
      const o = task.steps[k]?.output;
      if (o) out.push(o);
    }
    return out;
  }, [task.steps, stepIdx]);

  const crackCheckpoint = (msg: string) => {
    const nextCp = cpIdx + 1;
    setWrongLine(null);
    setWrongOpt(null);
    setVarInput('');
    setInlineFb({ ok: true, msg });
    setCpIdx(nextCp);
    if (nextCp >= checkpoints.length) {
      host.progress(i, { tries: prog.tries + 1, solved: true });
    } else {
      playUi('tick');
    }
  };

  const failCheckpoint = (msg: string, lastVal: string) => {
    playUi('wrong');
    setInlineFb({ ok: false, msg });
    host.progress(i, { tries: prog.tries + 1, last: lastVal });
  };

  const onLineClick = (lineNo: number) => {
    if (!frozenAtCp || !activeCp || activeCp.ask !== 'nextLine') return;
    const expectedLine = parseExpectedLine(activeCp.expected);
    if (expectedLine !== null && lineNo === expectedLine) {
      setHitLine(lineNo);
      window.setTimeout(() => setHitLine(null), 700);
      crackCheckpoint(`Genau! Als Nächstes springt der Ablauf zu Zeile ${lineNo}.`);
    } else {
      setWrongLine(lineNo);
      failCheckpoint(
        `Zeile ${lineNo} ist noch nicht dran – schau dir die aktuellen Variablen und Bedingungen genau an.`,
        `Checkpoint ${cpIdx + 1}: Zeile ${lineNo}`,
      );
    }
  };

  const submitVarAnswer = (answerRaw: string) => {
    if (!frozenAtCp || !activeCp || activeCp.ask !== 'varValue') return;
    const trimmed = answerRaw.trim();
    if (!trimmed) return;
    if (normTraceVal(trimmed) === normTraceVal(activeCp.expected)) {
      crackCheckpoint(`Richtig! ${activeCp.varName ?? 'Wert'} = ${activeCp.expected}.`);
    } else {
      setWrongOpt(trimmed);
      failCheckpoint(
        `„${trimmed}“ passt noch nicht – verfolge die Berechnung Schritt für Schritt bis Zeile ${curStep?.line ?? '?'}.`,
        `Checkpoint ${cpIdx + 1}: ${activeCp.varName ?? 'Wert'}=${trimmed}`,
      );
    }
  };

  const maskedVar = frozenAtCp && activeCp?.ask === 'varValue' ? activeCp.varName : undefined;

  return (
    <div className="practice-task trace-task">
      <CardContent text={task.prompt} className="practice-problem" />

      {checkpoints.length > 0 && (
        <div className="trace-cp-bar" aria-label="Debugger-Checkpoints">
          {checkpoints.map((cp, idx) => {
            const done = allDone || idx < cpIdx;
            const now = !allDone && idx === cpIdx;
            return (
              <span key={idx} className={'trace-cp-pill' + (done ? ' done' : now ? ' now' : '')}>
                {done ? <IconCheck size={12} /> : idx + 1}
                <span>
                  {cp.ask === 'nextLine' ? 'Nächste Zeile' : `${cp.varName ?? 'Variable'} = ?`}
                </span>
              </span>
            );
          })}
        </div>
      )}

      <div className="trace-workbench">
        <div className="trace-code-panel">
          <div className="trace-code-head">
            <span className="badge">{CODE_LANG_LABEL[lang] ?? 'Code'}</span>
            {frozenAtCp && activeCp?.ask === 'nextLine' ? (
              <small className="trace-click-hint">Klicke die nächste ausgeführte Zeile an!</small>
            ) : stepIdx < targetStepIdx ? (
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setStepIdx(targetStepIdx)}
              >
                <IconPlay size={12} /> Direkt zum Checkpoint
              </button>
            ) : (
              <small className="muted">Schritt {stepIdx + 1} / {Math.max(1, task.steps.length)}</small>
            )}
          </div>
          <div className="trace-code-lines" role="group" aria-label="Code im Debugger">
            {lines.map((rawLine, idx) => {
              const ln = idx + 1;
              const isCurrent = curStep?.line === ln;
              const isClickable = frozenAtCp && activeCp?.ask === 'nextLine';
              const isWrong = wrongLine === ln;
              const isHit = hitLine === ln;
              const cls = [
                'trace-line',
                isCurrent ? 'is-current' : '',
                isClickable ? 'is-clickable' : '',
                isWrong ? 'is-wrong' : '',
                isHit ? 'is-hit' : '',
              ]
                .filter(Boolean)
                .join(' ');
              if (isClickable) {
                return (
                  <button
                    key={ln}
                    type="button"
                    className={cls}
                    onClick={() => onLineClick(ln)}
                    aria-label={`Zeile ${ln}: ${rawLine}`}
                  >
                    <span className="trace-ln">{ln}</span>
                    <span className="trace-cursor" aria-hidden="true">{isCurrent ? '▶' : ''}</span>
                    <code
                      className="trace-code-text"
                      dangerouslySetInnerHTML={{ __html: highlightCode(rawLine, lang) || '&nbsp;' }}
                    />
                  </button>
                );
              }
              return (
                <div key={ln} className={cls}>
                  <span className="trace-ln">{ln}</span>
                  <span className="trace-cursor" aria-hidden="true">{isCurrent ? '▶' : ''}</span>
                  <code
                    className="trace-code-text"
                    dangerouslySetInnerHTML={{ __html: highlightCode(rawLine, lang) || '&nbsp;' }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="trace-inspector">
          <div className="trace-step-bar">
            <span className="badge">Zeile {curStep?.line ?? '–'}</span>
            <small className="muted">
              Schritt {Math.min(stepIdx + 1, task.steps.length)} von {task.steps.length}
            </small>
          </div>
          {curStep?.note && <p className="trace-note small">{curStep.note}</p>}

          <div className="trace-vars-wrap">
            <small className="muted">Variablen-Speicher</small>
            {curStep && Object.keys(curStep.vars).length > 0 ? (
              <table className="trace-vars-table">
                <tbody>
                  {Object.entries(curStep.vars).map(([k, v]) => {
                    const isMasked = maskedVar !== undefined && k === maskedVar;
                    const changed = prevStep && String(prevStep.vars[k]) !== String(v);
                    return (
                      <tr
                        key={k}
                        className={
                          'trace-var-row' +
                          (isMasked ? ' is-masked' : changed ? ' is-changed' : '')
                        }
                      >
                        <th>{k}</th>
                        <td>{isMasked ? '???' : String(v)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <p className="muted small">Noch keine Variablen belegt.</p>
            )}
          </div>

          {consoleLines.length > 0 && (
            <div className="trace-console">
              <small className="muted">Konsole</small>
              <pre>{consoleLines.join('\n')}</pre>
            </div>
          )}
        </div>
      </div>

      {frozenAtCp && activeCp && (
        <div className="trace-oracle-box">
          <div className="trace-oracle-q">
            <span className="badge">Orakel {cpIdx + 1}/{checkpoints.length}</span>
            <strong>
              {activeCp.ask === 'nextLine'
                ? 'Welche Zeile wird als Nächstes ausgeführt? Klicke sie direkt im Code oben an.'
                : `Welchen Wert hat „${activeCp.varName ?? 'die Variable'}“ an dieser Stelle?`}
            </strong>
          </div>

          {activeCp.ask === 'nextLine' && activeCp.options && activeCp.options.length > 0 && (
            <div className="choice-grid">
              {activeCp.options.map((opt, idx) => {
                const ln = parseExpectedLine(opt);
                return (
                  <button
                    key={idx}
                    type="button"
                    className={'choice-card' + (ln !== null && wrongLine === ln ? ' wrong' : '')}
                    onClick={() => ln !== null && onLineClick(ln)}
                  >
                    <span className="choice-key">{idx + 1}</span>
                    <span className="grow">{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activeCp.ask === 'varValue' && (
            activeCp.options && activeCp.options.length > 0 ? (
              <div className="choice-grid">
                {activeCp.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={'choice-card' + (wrongOpt === opt ? ' wrong' : '')}
                    onClick={() => submitVarAnswer(opt)}
                  >
                    <span className="choice-key">{idx + 1}</span>
                    <span className="grow">
                      <code>{opt}</code>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="trace-oracle-input-row">
                <input
                  type="text"
                  className="input"
                  value={varInput}
                  onChange={(e) => {
                    setVarInput(e.target.value);
                    setWrongOpt(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      submitVarAnswer(varInput);
                    }
                  }}
                  placeholder={`Wert für ${activeCp.varName ?? 'Variable'} eingeben …`}
                  aria-label={`Vorhersage für ${activeCp.varName ?? 'Variable'}`}
                />
                <button
                  type="button"
                  className="btn primary"
                  disabled={!varInput.trim()}
                  onClick={() => submitVarAnswer(varInput)}
                >
                  Vorhersagen
                </button>
              </div>
            )
          )}
        </div>
      )}

      {inlineFb && !allDone && (
        <p className={'trace-inline-fb ' + (inlineFb.ok ? 'ok' : 'bad')}>{inlineFb.msg}</p>
      )}

      <Verdict
        ok={allDone ? true : inlineFb && !inlineFb.ok ? false : null}
        ctx={ctx}
        text={
          allDone
            ? `Alle ${checkpoints.length} Debugger-Checkpoints geknackt!`
            : inlineFb && !inlineFb.ok
              ? inlineFb.msg
              : undefined
        }
        explain={allDone ? task.explain : undefined}
      />

      {hintsOf(ctx, task.hints)}

      <TaskFooter
        ctx={ctx}
        solution={
          <div>
            <ol className="practice-steps">
              {checkpoints.map((cp, idx) => (
                <li key={idx}>
                  Schritt {cp.stepIndex + 1}:{' '}
                  {cp.ask === 'nextLine' ? (
                    <>Nächste Zeile = <b>Zeile {cp.expected}</b></>
                  ) : (
                    <><b>{cp.varName ?? 'Wert'}</b> = <code>{cp.expected}</code></>
                  )}
                </li>
              ))}
            </ol>
            <Explain text={task.explain} />
          </div>
        }
        card={() => [
          `${task.prompt}\n\n\`\`\`${lang}\n${task.code}\n\`\`\``,
          checkpoints
            .map((cp, idx) =>
              `${idx + 1}. ${cp.ask === 'nextLine' ? `Zeile ${cp.expected}` : `${cp.varName ?? 'Wert'} = ${cp.expected}`}`,
            )
            .join('\n') + (task.explain ? `\n\n${task.explain}` : ''),
        ]}
      />
    </div>
  );
}

// ============================================================================
// 3. TASK-03b: BreakCodeTaskView – Brich die Funktion!
// ============================================================================

function buildCallExpr(template: string, input: string): string {
  const t = template.trim();
  if (/\{\{\s*input\s*\}\}/i.test(t)) return t.replace(/\{\{\s*input\s*\}\}/gi, input);
  if (/\$\{\s*input\s*\}/i.test(t)) return t.replace(/\$\{\s*input\s*\}/gi, input);
  if (/\{\s*input\s*\}/i.test(t)) return t.replace(/\{\s*input\s*\}/gi, input);
  if (/\bINPUT\b/.test(t)) return t.replace(/\bINPUT\b/g, input);
  if (t.includes('()')) return t.replace('()', `(${input})`);
  return `${t}(${input})`;
}

type AttackOutcome = {
  input: string;
  call: string;
  buggyOut: string;
  expectedOut: string;
  broken: boolean;
  invalidInput?: string;
};

function describeRunResult(run: WebRun): { ok: boolean; display: string; compileError?: string } {
  if (run.timedOut) return { ok: false, display: '⏱ Zeitüberschreitung (Endlosschleife)' };
  if (run.compileError) return { ok: false, display: `Syntaxfehler: ${run.compileError}`, compileError: run.compileError };
  const first = run.results[0];
  if (!first) return { ok: false, display: 'Keine Ausgabe' };
  if (!first.ok) return { ok: false, display: `Fehler: ${first.error ?? 'Laufzeitfehler'}` };
  return { ok: true, display: first.v ?? 'undefined' };
}

export function BreakCodeTaskView({ ctx, task }: { ctx: TaskCtx; task: BreakCodeTask }) {
  const { prog, host, i } = ctx;
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [lastOutcome, setLastOutcome] = useState<AttackOutcome | null>(null);
  const [history, setHistory] = useState<AttackOutcome[]>([]);

  useEffect(() => {
    setInput('');
    setBusy(false);
    setError('');
    setLastOutcome(null);
    setHistory([]);
  }, [task]);

  const codeLines = useMemo(() => task.buggyCode.split('\n'), [task.buggyCode]);
  const callPreview = buildCallExpr(task.callTemplate, input.trim() || task.exampleInput || '…');

  const testAttack = async (raw = input) => {
    const trimmed = raw.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setError('');
    const call = buildCallExpr(task.callTemplate, trimmed);
    try {
      let bugRun: WebRun;
      let solRun: WebRun;
      if (task.lang === 'python') {
        // Sequential to avoid overwriting the shared Pyodide worker's onmessage handler.
        bugRun = await runPython(task.buggyCode, [call]);
        solRun = await runPython(task.solutionCode, [call]);
      } else {
        [bugRun, solRun] = await Promise.all([
          runJs(task.buggyCode, [call]),
          runJs(task.solutionCode, [call]),
        ]);
      }

      const bugDesc = describeRunResult(bugRun);
      const solDesc = describeRunResult(solRun);

      // If the reference solution itself rejects the expression syntax or times out, the user's input expression is malformed.
      if (solRun.compileError || solRun.timedOut) {
        const outcome: AttackOutcome = {
          input: trimmed,
          call,
          buggyOut: bugDesc.display,
          expectedOut: solDesc.display,
          broken: false,
          invalidInput: solRun.timedOut
            ? 'Deine Eingabe ist zu groß – probiere eine kompaktere Testeingabe.'
            : `Ungültige Eingabe-Syntax (${solRun.compileError}) – prüfe Klammern oder Anführungszeichen.`,
        };
        setLastOutcome(outcome);
        return;
      }

      // If solution threw an error on this input too, only count as broken if buggy behaved differently (e.g. returned a value instead of throwing).
      let broken = false;
      if (solDesc.ok && !bugDesc.ok) {
        broken = true;
      } else if (solDesc.ok && bugDesc.ok) {
        broken = !sameOut(solDesc.display, bugDesc.display);
      } else if (!solDesc.ok && bugDesc.ok) {
        broken = true;
      }

      const outcome: AttackOutcome = {
        input: trimmed,
        call,
        buggyOut: bugDesc.display,
        expectedOut: solDesc.display,
        broken,
      };
      setLastOutcome(outcome);
      setHistory((prev) => [outcome, ...prev.filter((h) => h.input !== trimmed)].slice(0, 6));

      if (!prog.solved) {
        host.progress(i, {
          tries: prog.tries + 1,
          ...(broken ? { solved: true } : { last: `${call} → ${bugDesc.display}` }),
        });
      }
    } catch (e) {
      setError((e as Error).message || 'Ausführung fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  const solved = Boolean(prog.solved || lastOutcome?.broken);

  return (
    <div className="practice-task break-task">
      <div className="break-banner">
        <span className="badge">Brich die Funktion!</span>
        <span>Finde eine Eingabe, bei der diese Funktion das falsche Ergebnis liefert.</span>
      </div>

      <CardContent text={task.prompt} className="practice-problem" />

      <div className="break-code-panel">
        <div className="trace-code-head">
          <span className="badge">{CODE_LANG_LABEL[task.lang] ?? task.lang}</span>
          <small className="muted">Verdächtiger Code</small>
        </div>
        <div className="trace-code-lines">
          {codeLines.map((line, idx) => (
            <div key={idx} className="trace-line">
              <span className="trace-ln">{idx + 1}</span>
              <code
                className="trace-code-text"
                dangerouslySetInnerHTML={{ __html: highlightCode(line, task.lang) || '&nbsp;' }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="break-attack-box">
        <div className="break-call-preview">
          <small className="muted">Testaufruf:</small>
          <code>{callPreview}</code>
        </div>
        <div className="break-input-row">
          <input
            type="text"
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void testAttack();
              }
            }}
            placeholder={task.inputHint || 'z. B. -5, "", [0] …'}
            disabled={busy}
            aria-label="Testeingabe zum Brechen der Funktion"
            spellCheck={false}
          />
          <button
            type="button"
            className="btn primary"
            disabled={busy || !input.trim()}
            onClick={() => void testAttack()}
          >
            <IconPlay size={14} />{' '}
            {busy ? (task.lang === 'python' && !pythonLoaded() ? 'Python lädt …' : 'Teste …') : 'Angriff testen'}
          </button>
        </div>
        {task.exampleInput && (
          <div className="row-gap" style={{ marginTop: 6 }}>
            <small className="muted">Beispiel-Format:</small>
            <button
              type="button"
              className="btn ghost sm"
              disabled={busy}
              onClick={() => {
                setInput(task.exampleInput!);
                void testAttack(task.exampleInput!);
              }}
            >
              <code>{task.exampleInput}</code> ausprobieren
            </button>
          </div>
        )}
      </div>

      {error && <p className="form-error">{error}</p>}

      {lastOutcome && (
        lastOutcome.invalidInput ? (
          <p className="form-error">{lastOutcome.invalidInput}</p>
        ) : (
          <div className="break-compare-wrap">
            {lastOutcome.broken && (
              <div className="break-victory">
                <IconCheck size={16} /> <b>Bug live überführt!</b> Mit <code>{lastOutcome.call}</code> liefert der Code das falsche Ergebnis.
              </div>
            )}
            <div className="break-compare">
              <div className={'break-card buggy ' + (lastOutcome.broken ? 'diff' : 'same')}>
                <small>Buggy-Ausgabe</small>
                <pre>{lastOutcome.buggyOut}</pre>
              </div>
              <div className={'break-card expected ' + (lastOutcome.broken ? 'diff' : 'same')}>
                <small>Erwartete Ausgabe</small>
                <pre>{lastOutcome.expectedOut}</pre>
              </div>
            </div>
          </div>
        )
      )}

      {history.length > 1 && (
        <div className="break-history">
          <small className="muted">Bisherige Angriffe:</small>
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            {history.map((h) => (
              <span key={h.input} className={'break-hist-item ' + (h.broken ? 'hit' : 'miss')}>
                <code>{h.input}</code> {h.broken ? '✓ Bug!' : '≡ gleich'}
              </span>
            ))}
          </div>
        </div>
      )}

      <Verdict
        ok={solved ? true : lastOutcome && !lastOutcome.invalidInput && !lastOutcome.broken ? false : null}
        ctx={ctx}
        text={
          solved
            ? 'Stark – Gegenbeispiel gefunden und den Bug ohne KI live bewiesen!'
            : lastOutcome && !lastOutcome.broken
              ? 'Bei dieser Eingabe stimmen beide Ergebnisse überein. Denk an Randfälle (0, negativ, leer, Duplikate, Grenzwerte)!'
              : undefined
        }
        explain={solved ? task.explain : undefined}
      />

      {hintsOf(ctx, task.hints)}

      <TaskFooter
        ctx={ctx}
        solution={
          <div>
            <p>
              <b>Korrekte Implementierung:</b>
            </p>
            <div className="break-code-panel">
              <div className="trace-code-lines">
                {task.solutionCode.split('\n').map((line, idx) => (
                  <div key={idx} className="trace-line">
                    <span className="trace-ln">{idx + 1}</span>
                    <code
                      className="trace-code-text"
                      dangerouslySetInnerHTML={{ __html: highlightCode(line, task.lang) || '&nbsp;' }}
                    />
                  </div>
                ))}
              </div>
            </div>
            <Explain text={task.explain} />
          </div>
        }
        card={() => [
          `${task.prompt}\n\n\`\`\`${task.lang}\n${task.buggyCode}\n\`\`\``,
          `\`\`\`${task.lang}\n${task.solutionCode}\n\`\`\`${task.explain ? `\n\n${task.explain}` : ''}`,
        ]}
      />
    </div>
  );
}

// ============================================================================
// 4. TASK-04: ConnectTaskView – 2D Cause-Effect & Relationship Pinboard
// ============================================================================

type UserEdge = { from: string; to: string; kind: string };

const edgeKey = (e: UserEdge) => `${e.from}→${e.to}::${e.kind}`;
const pairKey = (a: string, b: string) => [a, b].sort().join('|');

function layoutConnectNodes(nodes: ConnectTask['nodes']): { W: number; H: number; pos: Map<string, [number, number]> } {
  const n = nodes.length;
  const W = 580;
  const H = n <= 2 ? 210 : n === 3 ? 280 : n === 4 ? 295 : 350;
  const pos = new Map<string, [number, number]>();
  nodes.forEach((nd, k) => {
    let x = W / 2;
    let y = H / 2;
    if (n === 1) {
      x = W / 2;
      y = H / 2;
    } else if (n === 2) {
      x = k === 0 ? 135 : 445;
      y = H / 2;
    } else if (n === 3) {
      [x, y] = [
        [W / 2, 62],
        [125, 222],
        [455, 222],
      ][k];
    } else if (n === 4) {
      [x, y] = [
        [135, 76],
        [445, 76],
        [135, 222],
        [445, 222],
      ][k];
    } else {
      const angle = -Math.PI / 2 + (2 * Math.PI * k) / n;
      x = W / 2 + 205 * Math.cos(angle);
      y = H / 2 + 122 * Math.sin(angle);
    }
    pos.set(nd.id, [x, y]);
  });
  return { W, H, pos };
}

/** Clips a segment from node center to the rectangular boundary of a node card. */
function clipToBox(x1: number, y1: number, x2: number, y2: number, hw = 68, hh = 28): [number, number] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.abs(dx) < 1e-4 && Math.abs(dy) < 1e-4) return [x1, y1];
  const tx = Math.abs(dx) > 1e-4 ? hw / Math.abs(dx) : Infinity;
  const ty = Math.abs(dy) > 1e-4 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(tx, ty, 0.45);
  return [x1 + dx * t, y1 + dy * t];
}

function toneClassFor(kindIdx: number, tone?: string): string {
  const t = (tone ?? '').toLowerCase();
  if (t === 'ok' || t === 'pos' || t === 'positive' || t === 'green') return 'connect-tone-1';
  if (t === 'warn' || t === 'amber' || t === 'yellow') return 'connect-tone-2';
  if (t === 'bad' || t === 'neg' || t === 'negative' || t === 'red') return 'connect-tone-3';
  if (t === 'violet' || t === 'purple') return 'connect-tone-4';
  if (t === 'accent' || t === 'blue' || t === 'primary') return 'connect-tone-0';
  return `connect-tone-${kindIdx % 5}`;
}

function dominoOrder(edges: UserEdge[]): Map<string, number> {
  const incoming = new Map<string, number>();
  const outMap = new Map<string, UserEdge[]>();
  const nodes = new Set<string>();
  for (const e of edges) {
    nodes.add(e.from);
    nodes.add(e.to);
    incoming.set(e.to, (incoming.get(e.to) ?? 0) + 1);
    const list = outMap.get(e.from) ?? [];
    list.push(e);
    outMap.set(e.from, list);
  }
  const order = new Map<string, number>();
  const queue = [...nodes].filter((n) => !incoming.get(n));
  if (!queue.length && edges[0]) queue.push(edges[0].from);
  const visitedNodes = new Set<string>(queue);
  let step = 0;
  while (queue.length) {
    const cur = queue.shift()!;
    for (const e of outMap.get(cur) ?? []) {
      const k = edgeKey(e);
      if (!order.has(k)) {
        order.set(k, step++);
      }
      if (!visitedNodes.has(e.to)) {
        visitedNodes.add(e.to);
        queue.push(e.to);
      }
    }
  }
  for (const e of edges) {
    const k = edgeKey(e);
    if (!order.has(k)) order.set(k, step++);
  }
  return order;
}

export function ConnectTaskView({ ctx, task }: { ctx: TaskCtx; task: ConnectTask }) {
  const { prog, host, i } = ctx;
  const [activeKind, setActiveKind] = useState<string>(() => task.edgeKinds[0]?.id ?? '');
  const [edges, setEdges] = useState<UserEdge[]>(() => (prog.solved ? [...task.expected] : []));
  const [selectedFrom, setSelectedFrom] = useState<string | null>(null);
  const [hoverNode, setHoverNode] = useState<string | null>(null);
  const [dragLine, setDragLine] = useState<{ from: string; x: number; y: number } | null>(null);
  const [checked, setChecked] = useState<boolean>(!!prog.solved);
  const [pulseKey, setPulseKey] = useState(0);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const justDraggedRef = useRef(false);

  useEffect(() => {
    setActiveKind(task.edgeKinds[0]?.id ?? '');
    setEdges(prog.solved ? [...task.expected] : []);
    setSelectedFrom(null);
    setHoverNode(null);
    setDragLine(null);
    setChecked(!!prog.solved);
    setPulseKey(0);
  }, [task, prog.solved]);

  const layout = useMemo(() => layoutConnectNodes(task.nodes), [task.nodes]);
  const nodeById = useMemo(() => new Map(task.nodes.map((n) => [n.id, n])), [task.nodes]);
  const kindIndex = useMemo(() => new Map(task.edgeKinds.map((k, idx) => [k.id, idx])), [task.edgeKinds]);
  const kindById = useMemo(() => new Map(task.edgeKinds.map((k) => [k.id, k])), [task.edgeKinds]);

  const addEdge = (from: string, to: string) => {
    if (prog.solved || from === to || !activeKind) return;
    playUi('step');
    setChecked(false);
    setEdges((cur) => {
      const existsExact = cur.some((e) => e.from === from && e.to === to && e.kind === activeKind);
      if (existsExact) return cur;
      // Replace if same directed pair already exists with another kind, or append cleanly.
      const withoutSameDir = cur.filter((e) => !(e.from === from && e.to === to));
      return [...withoutSameDir, { from, to, kind: activeKind }];
    });
  };

  const removeEdge = (target: UserEdge) => {
    if (prog.solved) return;
    playUi('step');
    setChecked(false);
    setEdges((cur) => cur.filter((e) => edgeKey(e) !== edgeKey(target)));
  };

  const onNodeClick = (nodeId: string) => {
    if (prog.solved || justDraggedRef.current) return;
    if (!selectedFrom) {
      playUi('tick');
      setSelectedFrom(nodeId);
    } else if (selectedFrom === nodeId) {
      setSelectedFrom(null);
    } else {
      addEdge(selectedFrom, nodeId);
      setSelectedFrom(null);
    }
  };

  const clientToSvg = (clientX: number, clientY: number): [number, number] | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const mapped = pt.matrixTransform(ctm.inverse());
    return [mapped.x, mapped.y];
  };

  const onNodePointerDown = (nodeId: string, e: ReactPointerEvent<SVGGElement>) => {
    if (prog.solved || e.button > 0) return;
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
      moved = true;
      const svgPt = clientToSvg(ev.clientX, ev.clientY);
      if (svgPt) setDragLine({ from: nodeId, x: svgPt[0], y: svgPt[1] });
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-node-id]');
      const overId = el?.getAttribute('data-node-id') ?? null;
      setHoverNode(overId && overId !== nodeId ? overId : null);
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (moved) {
        const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-node-id]');
        const targetId = el?.getAttribute('data-node-id');
        if (targetId && targetId !== nodeId) {
          addEdge(nodeId, targetId);
          setSelectedFrom(null);
        }
        justDraggedRef.current = true;
        window.setTimeout(() => {
          justDraggedRef.current = false;
        }, 60);
      }
      setDragLine(null);
      setHoverNode(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Deterministic evaluation against task.expected
  const evaluation = useMemo(() => {
    const expSet = new Set(task.expected.map(edgeKey));
    const userSet = new Set(edges.map(edgeKey));
    const okEdges = edges.filter((e) => expSet.has(edgeKey(e)));
    const wrongEdges = edges.filter((e) => !expSet.has(edgeKey(e)));
    const missingEdges = task.expected.filter((e) => !userSet.has(edgeKey(e)));
    const right = wrongEdges.length === 0 && missingEdges.length === 0 && task.expected.length > 0;
    const domino = dominoOrder(okEdges);
    return { okEdges, wrongEdges, missingEdges, expSet, right, domino };
  }, [edges, task.expected]);

  const check = () => {
    if (prog.solved || edges.length === 0) return;
    setChecked(true);
    setPulseKey((k) => k + 1);
    const summary = edges
      .map((e) => `${nodeById.get(e.from)?.label ?? e.from} -[${kindById.get(e.kind)?.label ?? e.kind}]-> ${nodeById.get(e.to)?.label ?? e.to}`)
      .join('; ');
    host.progress(i, {
      tries: prog.tries + 1,
      ...(evaluation.right ? { solved: true } : { last: summary }),
    });
  };

  // Edges to draw: all user edges, plus missing expected edges when solution is shown/dunno
  const showMissingOnBoard = Boolean(checked && !evaluation.right && (prog.shown || prog.dunno));
  const renderedEdges: (UserEdge & { status: 'idle' | 'ok' | 'wrong' | 'missing' })[] = useMemo(() => {
    const list: (UserEdge & { status: 'idle' | 'ok' | 'wrong' | 'missing' })[] = edges.map((e) => ({
      ...e,
      status: checked ? (evaluation.expSet.has(edgeKey(e)) ? 'ok' : 'wrong') : 'idle',
    }));
    if (showMissingOnBoard) {
      for (const m of evaluation.missingEdges) {
        list.push({ ...m, status: 'missing' });
      }
    }
    return list;
  }, [edges, checked, evaluation.expSet, evaluation.missingEdges, showMissingOnBoard]);

  const pairCounts = new Map<string, number>();
  for (const e of renderedEdges) {
    const pk = pairKey(e.from, e.to);
    pairCounts.set(pk, (pairCounts.get(pk) ?? 0) + 1);
  }
  const pairSeen = new Map<string, number>();

  const solved = Boolean(prog.solved || (checked && evaluation.right));

  return (
    <div className="practice-task connect-task">
      <CardContent text={task.prompt} className="practice-problem" />

      <div className="connect-kind-bar" role="radiogroup" aria-label="Beziehungsart wählen">
        {task.edgeKinds.map((ek, idx) => {
          const toneCls = toneClassFor(idx, ek.tone);
          const active = activeKind === ek.id;
          return (
            <button
              key={ek.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={`connect-kind-pill ${toneCls}${active ? ' active' : ''}`}
              disabled={solved}
              onClick={() => {
                playUi('tick');
                setActiveKind(ek.id);
              }}
            >
              <span className="connect-kind-dot" aria-hidden="true" />
              <span>{ek.label}</span>
            </button>
          );
        })}
      </div>

      <small className="muted">
        {selectedFrom
          ? `Startknoten „${nodeById.get(selectedFrom)?.label ?? selectedFrom}“ gewählt – klicke jetzt auf den Zielknoten.`
          : 'Klicke Knoten A → Knoten B (oder ziehe eine Linie), um sie zu verbinden. Klick auf einen Pfeil entfernt ihn.'}
      </small>

      <div className="connect-board-wrap">
        <svg
          ref={svgRef}
          className="connect-svg"
          viewBox={`0 0 ${layout.W} ${layout.H}`}
          role="img"
          aria-label="Beziehungs-Steckbrett"
        >
          <defs>
            {['0', '1', '2', '3', '4', 'ok', 'wrong', 'missing', 'drag'].map((mk) => (
              <marker
                key={mk}
                id={`cn-arr-${i}-${mk}`}
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto"
              >
                <path d="M0 1.2 L9.5 5 L0 8.8 L2.2 5 z" className={`connect-arr-head tone-${mk}`} />
              </marker>
            ))}
          </defs>

          {renderedEdges.map((e) => {
            const p1 = layout.pos.get(e.from);
            const p2 = layout.pos.get(e.to);
            if (!p1 || !p2) return null;
            const pk = pairKey(e.from, e.to);
            const count = pairCounts.get(pk) ?? 1;
            const nth = pairSeen.get(pk) ?? 0;
            pairSeen.set(pk, nth + 1);
            const [sx, sy] = clipToBox(p1[0], p1[1], p2[0], p2[1]);
            const [ex, ey] = clipToBox(p2[0], p2[1], p1[0], p1[1]);
            const dx = ex - sx;
            const dy = ey - sy;
            const len = Math.hypot(dx, dy) || 1;
            const flip = e.from < e.to ? 1 : -1;
            const bend = count > 1 ? (nth - (count - 1) / 2) * 44 * flip : 18 * flip;
            const nx = (-dy / len) * bend;
            const ny = (dx / len) * bend;
            const cx = (sx + ex) / 2 + nx;
            const cy = (sy + ey) / 2 + ny;
            // Point on quadratic Bezier at t = 0.5
            const mx = 0.25 * sx + 0.5 * cx + 0.25 * ex;
            const my = 0.25 * sy + 0.5 * cy + 0.25 * ey;
            const kIdx = kindIndex.get(e.kind) ?? 0;
            const kObj = kindById.get(e.kind);
            const toneCls = toneClassFor(kIdx, kObj?.tone);
            const label = kObj?.label ?? e.kind;
            const pillW = Math.max(44, Math.min(130, label.length * 6.8 + 16));
            const markerSuffix =
              e.status === 'ok'
                ? 'ok'
                : e.status === 'wrong'
                  ? 'wrong'
                  : e.status === 'missing'
                    ? 'missing'
                    : toneCls.replace('connect-tone-', '');
            const dPath = `M${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
            const domStep = evaluation.domino.get(edgeKey(e)) ?? 0;
            const statusCls =
              e.status === 'ok'
                ? ' is-ok'
                : e.status === 'wrong'
                  ? ' is-wrong'
                  : e.status === 'missing'
                    ? ' is-missing'
                    : '';

            return (
              <g
                key={`${edgeKey(e)}-${e.status}`}
                className={`connect-edge ${toneCls}${statusCls}`}
                onClick={() => e.status !== 'missing' && removeEdge(e)}
                role={e.status !== 'missing' && !solved ? 'button' : undefined}
                aria-label={`${nodeById.get(e.from)?.label ?? e.from} ${label} ${nodeById.get(e.to)?.label ?? e.to}${!solved ? ' (Klick zum Entfernen)' : ''}`}
              >
                <title>{!solved && e.status !== 'missing' ? 'Klick zum Entfernen' : label}</title>
                <path d={dPath} className="connect-edge-hit" />
                <path d={dPath} className="connect-edge-path" markerEnd={`url(#cn-arr-${i}-${markerSuffix})`} />
                {e.status === 'ok' && (
                  <path
                    key={`pulse-${pulseKey}`}
                    d={dPath}
                    pathLength={100}
                    className="connect-domino-pulse"
                    style={{ animationDelay: `${(domStep * 0.22).toFixed(2)}s` }}
                  />
                )}
                <rect x={mx - pillW / 2} y={my - 10} width={pillW} height={20} rx={10} className="connect-edge-label-bg" />
                <text x={mx} y={my + 3.5} textAnchor="middle" className="connect-edge-label">
                  {label.length > 18 ? label.slice(0, 17) + '…' : label}
                </text>
              </g>
            );
          })}

          {dragLine && (() => {
            const p1 = layout.pos.get(dragLine.from);
            if (!p1) return null;
            const [sx, sy] = clipToBox(p1[0], p1[1], dragLine.x, dragLine.y);
            return (
              <line
                x1={sx}
                y1={sy}
                x2={dragLine.x}
                y2={dragLine.y}
                className="connect-drag-line"
                markerEnd={`url(#cn-arr-${i}-drag)`}
              />
            );
          })()}

          {task.nodes.map((nd) => {
            const pt = layout.pos.get(nd.id);
            if (!pt) return null;
            const isSel = selectedFrom === nd.id;
            const isHover = hoverNode === nd.id;
            return (
              <g
                key={nd.id}
                data-node-id={nd.id}
                className={'connect-node' + (isSel ? ' is-selected' : '') + (isHover ? ' is-hover' : '')}
                onPointerDown={(e) => onNodePointerDown(nd.id, e)}
                onClick={() => onNodeClick(nd.id)}
                role="button"
                tabIndex={solved ? -1 : 0}
                aria-label={`${nd.label}${nd.role ? ` (${nd.role})` : ''}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNodeClick(nd.id);
                  }
                }}
              >
                <rect x={pt[0] - 66} y={pt[1] - 26} width={132} height={52} rx={13} className="connect-node-rect" />
                <text x={pt[0]} y={pt[1] + (nd.role ? -2 : 4)} textAnchor="middle" className="connect-node-label">
                  {nd.label.length > 18 ? nd.label.slice(0, 17) + '…' : nd.label}
                </text>
                {nd.role && (
                  <text x={pt[0]} y={pt[1] + 15} textAnchor="middle" className="connect-node-role">
                    {nd.role.length > 20 ? nd.role.slice(0, 19) + '…' : nd.role}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {edges.length > 0 && (
        <div className="connect-edge-list" aria-label="Gesetzte Verbindungen">
          {edges.map((e) => {
            const status = checked ? (evaluation.expSet.has(edgeKey(e)) ? 'ok' : 'wrong') : '';
            return (
              <span key={edgeKey(e)} className={'connect-edge-chip' + (status ? ` ${status}` : '')}>
                <span>
                  {nodeById.get(e.from)?.label ?? e.from} <b>→ {kindById.get(e.kind)?.label ?? e.kind} →</b>{' '}
                  {nodeById.get(e.to)?.label ?? e.to}
                </span>
                {!solved && (
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Verbindung entfernen"
                    onClick={() => removeEdge(e)}
                  >
                    <IconClose size={12} />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}

      {checked && !solved && (
        <p className="connect-summary muted small">
          {evaluation.okEdges.length} von {task.expected.length} Verbindungen richtig
          {evaluation.missingEdges.length > 0 ? ` · ${evaluation.missingEdges.length} fehlen noch` : ''}
          {evaluation.wrongEdges.length > 0 ? ` · ${evaluation.wrongEdges.length} nicht passend (rot markiert)` : ''}
        </p>
      )}

      <Verdict
        ok={solved ? true : checked ? false : null}
        ctx={ctx}
        text={
          solved
            ? `Alle ${task.expected.length} Zusammenhänge perfekt verknüpft!`
            : checked
              ? `${evaluation.okEdges.length} von ${task.expected.length} richtig – prüfe die markierten Pfeile und fehlenden Verbindungen.`
              : undefined
        }
        explain={solved ? task.explain : undefined}
      />

      {hintsOf(ctx, task.hints)}

      <div className="row-gap">
        <CheckButton ctx={ctx} right={solved} onCheck={check} disabled={edges.length === 0} />
        {!solved && edges.length > 0 && (
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              setEdges([]);
              setSelectedFrom(null);
              setChecked(false);
            }}
          >
            Alle löschen
          </button>
        )}
      </div>

      <TaskFooter
        ctx={ctx}
        solution={
          <div>
            <ul className="practice-steps">
              {task.expected.map((e, idx) => (
                <li key={idx}>
                  <b>{nodeById.get(e.from)?.label ?? e.from}</b> — {kindById.get(e.kind)?.label ?? e.kind} →{' '}
                  <b>{nodeById.get(e.to)?.label ?? e.to}</b>
                </li>
              ))}
            </ul>
            <Explain text={task.explain} />
          </div>
        }
        card={() => [
          task.prompt,
          task.expected
            .map(
              (e) =>
                `${nodeById.get(e.from)?.label ?? e.from} —[${kindById.get(e.kind)?.label ?? e.kind}]→ ${nodeById.get(e.to)?.label ?? e.to}`,
            )
            .join('\n') + (task.explain ? `\n\n${task.explain}` : ''),
        ]}
      />
    </div>
  );
}
