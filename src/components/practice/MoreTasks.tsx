import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { CardContent, sanitizeDiagramSvg } from '../CardContent';
import { completeJson, hasKey, LANG_RULE } from '../../lib/ai';
import { PALETTES, renderDiagram } from '../../lib/diagram';
import { CODE_LANG_LABEL, detectCodeLang, highlightCode } from '../../lib/javaHighlight';
import {
  canInsertCellRef,
  cellName,
  cellPos,
  extractFormulaRefs,
  formatCellRange,
  isErr,
  shiftFormula,
  showValue,
  toggleRefAbsoluteAt,
} from '../../lib/sheet';
import {
  caseGradePrompt,
  checkEstimate,
  checkLabels,
  checkSheet,
  explainAsCase,
  parseCaseGrade,
  roleplayAsCase,
  roleplayReplyPrompt,
  scenarioMax,
  scenarioPassed,
  scenarioWalk,
  shuffled,
  type CaseGrade,
  type ChatLine,
  type EstimateTask,
  type ExplainTask,
  type LabelTask,
  type RoleplayTask,
  type ScenarioTask,
  type SheetTask,
  type SpotErrorTask,
} from '../../lib/tasks';
import { useResolvedTheme } from '../../lib/theme';
import { playUi } from '../../lib/uiSound';
import { IconCheck, IconClose, IconSend } from '../Icons';
import { CheckButton, Hints, TaskFooter, Verdict, type TaskCtx } from './TaskPrimitives';

const seedOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const num = (n: number) => String(Math.round(n * 1000) / 1000).replace('.', ',');
const pts = (n: number) => String(n).replace('.', ',');
const Explain = ({ text }: { text?: string }) => (text ? <CardContent text={text} className="practice-explain" /> : null);
const hintsOf = (ctx: TaskCtx, hints: string[]) => <Hints hints={hints} used={ctx.prog.hints} onMore={() => ctx.host.progress(ctx.i, { hints: ctx.prog.hints + 1 })} />;

/** Points per criterion of an AI grading (case, role play). */
export function GradeBox({ grade }: { grade: CaseGrade }) {
  return (
    <div className="case-grade">
      <p>
        <b>
          {pts(grade.total)} von {pts(grade.max)} Punkten
        </b>{' '}
        · {grade.summary}
      </p>
      <ul>
        {grade.criteria.map((c, k) => (
          <li key={k} className={c.points >= c.max ? 'ok' : c.points > 0 ? 'part' : 'bad'}>
            <span className="case-points">
              {pts(c.points)}/{pts(c.max)}
            </span>
            <span>
              <b>{c.criterion}</b>
              {c.feedback && (
                <>
                  {' '}
                  – <CardContent text={c.feedback} className="inline" />
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- estimate ----------
export function EstimateTaskView({ ctx, task }: { ctx: TaskCtx; task: EstimateTask }) {
  const { prog, host, i } = ctx;
  const [value, setValue] = useState(() => (prog.solved ? task.answer : Math.round((task.min + task.max) / 2 / task.step) * task.step));
  const [result, setResult] = useState<'right' | 'close' | 'far' | null>(prog.solved ? 'right' : null);
  const check = () => {
    const r = checkEstimate(task, value);
    setResult(r);
    host.progress(i, { tries: prog.tries + 1, ...(r === 'right' ? { solved: true } : { last: `geschätzt: ${num(value)} ${task.unit}`.trim() }) });
  };
  const at = (v: number) => `${((v - task.min) / (task.max - task.min)) * 100}%`;
  return (
    <div className="practice-task">
      <CardContent text={task.prompt} className="practice-problem" />
      <div className="estimate">
        <output className="estimate-value">
          {num(value)}
          {task.unit && <small> {task.unit}</small>}
        </output>
        <div className="estimate-track">
          <input
            type="range"
            min={task.min}
            max={task.max}
            step={task.step}
            value={value}
            onChange={(e) => (setValue(Number(e.target.value)), result !== 'right' && setResult(null))}
            disabled={result === 'right'}
            aria-label="Dein Schätzwert"
          />
          {result === 'right' && (
            <span className="estimate-answer" style={{ left: at(task.answer) }} title={`Richtig: ${num(task.answer)} ${task.unit}`}>
              <i />
            </span>
          )}
        </div>
        <div className="estimate-scale">
          <small>
            {num(task.min)} {task.unit}
          </small>
          <small>
            {num(task.max)} {task.unit}
          </small>
        </div>
      </div>
      {result !== 'right' && (
        <div className="row-gap">
          <CheckButton ctx={ctx} right={false} onCheck={check} />
        </div>
      )}
      <Verdict
        ok={result === null ? null : result === 'right'}
        ctx={ctx}
        text={
          result === 'right'
            ? `Richtig: ${num(task.answer)} ${task.unit}`.trim()
            : result === 'close'
              ? `Nah dran – etwas ${value > task.answer ? 'zu hoch' : 'zu niedrig'}.`
              : result === 'far'
                ? `Noch weit weg – deutlich ${value > task.answer ? 'zu hoch' : 'zu niedrig'}.`
                : ''
        }
        explain={result === 'right' ? task.explain : undefined}
      />
      {hintsOf(ctx, task.hints)}
      <TaskFooter noNext ctx={ctx} solution={<p className="practice-steps">{`${num(task.answer)} ${task.unit}`}</p>} card={() => [task.prompt, `${num(task.answer)} ${task.unit}${task.explain ? '\n\n' + task.explain : ''}`]} />
    </div>
  );
}

// ---------- label a graphic ----------
export function LabelTaskView({ ctx, task }: { ctx: TaskCtx; task: LabelTask }) {
  const { prog, host, i } = ctx;
  const theme = useResolvedTheme();
  const terms = useMemo(() => shuffled(task.labels, seedOf(ctx.set.id) + i), [task, ctx.set.id, i]);
  const [given, setGiven] = useState<string[]>(() => (prog.solved ? task.labels : task.labels.map(() => '')));
  const [marks, setMarks] = useState<boolean[] | null>(prog.solved ? task.labels.map(() => true) : null);
  const right = !!marks && marks.every(Boolean);
  // drag & drop: a term is dragged (ghost under the pointer) or picked by a tap/keyboard and then put on a box
  const [pick, setPick] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ term: string; x: number; y: number } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const justDragged = useRef(false);
  const svg = useMemo(
    () => renderDiagram(task.diagram, PALETTES[theme], right ? undefined : { hideMany: task.hide, filled: given, marks: marks ?? undefined }),
    [task, theme, right, given, marks],
  );
  const bank = terms.filter((t) => !given.includes(t));
  /** Puts a term on box k; one already there goes to where the term came from (or back to the bank). */
  const place = (term: string, k: number) => {
    playUi('step');
    setGiven((g) => {
      const n = [...g];
      const from = n.indexOf(term);
      const prev = n[k];
      if (from >= 0) n[from] = prev && from !== k ? prev : '';
      n[k] = term;
      return n;
    });
    setMarks(null);
    setPick(null);
  };
  const unplace = (k: number) => (playUi('step'), setGiven((g) => g.map((x, j) => (j === k ? '' : x))), setMarks(null));
  const slotAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest('[data-slot]');
    return el && boxRef.current?.contains(el) ? Number(el.getAttribute('data-slot')) : null;
  };
  /** Dragging with mouse or finger (pointer events); a short tap is left to the click (pick / send back). */
  const startDrag = (e: ReactPointerEvent, term: string, from?: number) => {
    if (right || e.button > 0) return;
    const sx = e.clientX,
      sy = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      moved = true;
      setDrag({ term, x: ev.clientX, y: ev.clientY });
      setOver(slotAt(ev.clientX, ev.clientY));
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (moved) {
        const k = slotAt(ev.clientX, ev.clientY);
        if (k !== null) place(term, k);
        else if (from !== undefined) unplace(from);
        justDragged.current = true;
        setTimeout(() => (justDragged.current = false), 50);
      }
      setDrag(null);
      setOver(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  // a box: drag its term away, or (tap) put the picked term on it / send its term back
  const slotOf = (t: EventTarget | null) => {
    const el = (t as Element | null)?.closest?.('[data-slot]');
    return el ? Number(el.getAttribute('data-slot')) : null;
  };
  const onBoxDown = (e: ReactPointerEvent) => {
    const k = slotOf(e.target);
    if (k !== null && given[k]) startDrag(e, given[k], k);
  };
  const tapSlot = (k: number) => {
    if (right || justDragged.current) return;
    if (pick) place(pick, k);
    else if (given[k]) unplace(k);
  };
  // highlight the box under the dragged term
  useEffect(() => {
    boxRef.current?.querySelectorAll('[data-slot]').forEach((n) => n.toggleAttribute('data-over', Number(n.getAttribute('data-slot')) === over));
  }, [over, svg]);
  // keyboard: with a picked term, 1–9 puts it on that box; Esc lets go
  useEffect(() => {
    if (!pick) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= task.labels.length) (e.preventDefault(), place(pick, n - 1));
      else if (e.key === 'Escape') setPick(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pick]);
  const check = () => {
    const r = checkLabels(task, given);
    setMarks(r.places);
    host.progress(i, { tries: prog.tries + 1, ...(r.right ? { solved: true } : { last: given.map((g, k) => `${k + 1}: ${g || '(leer)'}`).join('; ') }) });
  };
  return (
    <div className="practice-task">
      <CardContent text={task.prompt} className="practice-problem" />
      {/* our own SVG with escaped labels – safe to insert; the covered boxes are drop targets */}
      <div
        ref={boxRef}
        className={'diagram label-diagram dnd' + (pick || drag ? ' picking' : '')}
        onPointerDown={onBoxDown}
        onClick={(e) => {
          const k = slotOf(e.target);
          if (k !== null) tapSlot(k);
        }}
        dangerouslySetInnerHTML={{ __html: sanitizeDiagramSvg(svg) }}
      />
      <div className="sr-only">
        {task.labels.map((_, k) => (
          <button key={k} type="button" onClick={() => tapSlot(k)}>
            Kasten {k + 1}: {given[k] || 'leer'}
          </button>
        ))}
      </div>
      {!right && (
        <div className="label-bank" aria-label="Begriffe">
          {bank.map((t) => (
            <button
              key={t}
              type="button"
              className={'label-chip' + (pick === t ? ' picked' : '')}
              aria-pressed={pick === t}
              onPointerDown={(e) => startDrag(e, t)}
              onClick={() => !justDragged.current && setPick((p) => (p === t ? null : t))}
            >
              {t}
            </button>
          ))}
          {!bank.length && <small className="muted">Alle Begriffe verteilt – tippe auf einen Kasten, um einen Begriff zurückzulegen.</small>}
        </div>
      )}
      {!right && (
        <small className="muted label-help">
          {pick ? `Tippe auf einen Kasten (oder drücke 1–${task.labels.length}), um „${pick}“ dort abzulegen.` : 'Zieh die Begriffe auf die Kästen – oder tippe erst einen Begriff, dann einen Kasten an.'}
        </small>
      )}
      {drag &&
        createPortal(
          <div className="label-ghost" style={{ left: drag.x, top: drag.y }}>
            {drag.term}
          </div>,
          document.body,
        )}
      {!right && (
        <div className="row-gap">
          <CheckButton ctx={ctx} right={false} onCheck={check} disabled={given.some((g) => !g)} />
        </div>
      )}
      <Verdict ok={marks ? right : null} ctx={ctx} text={marks && !right ? `${marks.filter(Boolean).length} von ${marks.length} richtig beschriftet.` : ''} explain={right ? task.explain : undefined} />
      {hintsOf(ctx, task.hints)}
      <TaskFooter noNext ctx={ctx} solution={<ol className="practice-steps">{task.labels.map((l) => <li key={l}>{l}</li>)}</ol>} card={() => [task.prompt, task.labels.map((l, k) => `${k + 1}. ${l}`).join('\n')]} />
    </div>
  );
}

// ---------- small spreadsheet ----------
export function SheetTaskView({ ctx, task }: { ctx: TaskCtx; task: SheetTask }) {
  const { prog, host, i } = ctx;
  const toFill = useMemo(() => Object.keys(task.expect), [task.expect]);
  const toFillSet = useMemo(() => new Set(toFill), [toFill]);
  const [given, setGiven] = useState<Record<string, string>>(() => (prog.solved ? { ...task.expect } : {}));
  const [marks, setMarks] = useState<Record<string, boolean> | null>(prog.solved ? Object.fromEntries(toFill.map((k) => [k, true])) : null);
  const [focus, setFocus] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [fillPreview, setFillPreview] = useState<{ source: string; targets: string[] } | null>(null);
  const cellRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const givenRef = useRef(given);
  givenRef.current = given;
  const lastPickRef = useRef<{ cell: string; start: number; end: number; anchor: string; text: string } | null>(null);

  const r = useMemo(() => checkSheet(task, given), [task, given]);
  const right = !!marks && Object.values(marks).every(Boolean);
  const check = () => {
    setMarks(r.cells);
    host.progress(i, { tries: prog.tries + 1, ...(r.right ? { solved: true } : { last: toFill.map((k) => `${k}: ${given[k] || '(leer)'}`).join('; ') }) });
  };
  const width = task.rows[0]?.length ?? 0;
  const activeCell = focus ?? selected;
  const activeVal = focus ? (given[focus] ?? '') : '';
  const formulaPickMode = !right && !!focus && activeVal.trimStart().startsWith('=');
  const refHighlights = useMemo(
    () => new Set(formulaPickMode ? extractFormulaRefs(activeVal) : []),
    [formulaPickMode, activeVal],
  );

  const startCellPick = (targetName: string, e: ReactPointerEvent<HTMLElement>) => {
    if (!focus || right || targetName === focus) return;
    const inp = cellRefs.current[focus];
    const curVal = givenRef.current[focus] ?? '';
    if (!curVal.trimStart().startsWith('=')) return;
    const selStart = inp?.selectionStart ?? curVal.length;
    const selEnd = inp?.selectionEnd ?? curVal.length;
    const prevPick = lastPickRef.current;
    const canReplacePrev =
      prevPick &&
      prevPick.cell === focus &&
      selStart === prevPick.end &&
      selEnd === prevPick.end &&
      curVal.slice(prevPick.start, prevPick.end) === prevPick.text;
    const canInsertNow = canInsertCellRef(curVal, selStart);
    if (!canInsertNow && !canReplacePrev) return;

    e.preventDefault();
    const spanStart = canReplacePrev ? prevPick.start : selStart;
    const spanEnd = canReplacePrev ? prevPick.end : selEnd;
    const focusCell = focus;

    const applyRefText = (refText: string, prevEnd: number) => {
      const latest = givenRef.current[focusCell] ?? '';
      const updated = latest.slice(0, spanStart) + refText + latest.slice(prevEnd);
      const nextEnd = spanStart + refText.length;
      lastPickRef.current = { cell: focusCell, start: spanStart, end: nextEnd, anchor: targetName, text: refText };
      givenRef.current = { ...givenRef.current, [focusCell]: updated };
      setGiven((g) => ({ ...g, [focusCell]: updated }));
      setMarks(null);
      window.requestAnimationFrame(() => {
        const el = cellRefs.current[focusCell];
        if (el) {
          el.focus();
          el.setSelectionRange(nextEnd, nextEnd);
        }
      });
    };

    applyRefText(targetName, spanEnd);

    const onMove = (ev: PointerEvent) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const hover = el?.closest?.('[data-cell]')?.getAttribute('data-cell');
      if (!hover || hover === focusCell || !lastPickRef.current) return;
      const nextTxt = formatCellRange(targetName, hover);
      if (nextTxt !== lastPickRef.current.text) {
        applyRefText(nextTxt, lastPickRef.current.end);
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startFillDrag = (sourceName: string, e: ReactPointerEvent<HTMLSpanElement>) => {
    if (right) return;
    const srcPos = cellPos(sourceName);
    const srcVal = givenRef.current[sourceName] ?? '';
    if (!srcPos || !srcVal.trim()) return;
    e.preventDefault();
    e.stopPropagation();
    const [sc, sr] = srcPos;
    let latestTargets: string[] = [];
    setFillPreview({ source: sourceName, targets: [] });

    const onMove = (ev: PointerEvent) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const hover = el?.closest?.('[data-cell]')?.getAttribute('data-cell');
      const hp = hover ? cellPos(hover) : null;
      if (!hp) return;
      const [hc, hr] = hp;
      const next: string[] = [];
      if (Math.abs(hr - sr) >= Math.abs(hc - sc)) {
        const step = hr >= sr ? 1 : -1;
        for (let row = sr + step; step > 0 ? row <= hr : row >= hr; row += step) {
          const cn = cellName(sc, row);
          if (toFillSet.has(cn)) next.push(cn);
        }
      } else {
        const step = hc >= sc ? 1 : -1;
        for (let col = sc + step; step > 0 ? col <= hc : col >= hc; col += step) {
          const cn = cellName(col, sr);
          if (toFillSet.has(cn)) next.push(cn);
        }
      }
      latestTargets = next;
      setFillPreview({ source: sourceName, targets: next });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (latestTargets.length > 0) {
        const patch: Record<string, string> = {};
        for (const tName of latestTargets) {
          const tp = cellPos(tName);
          if (!tp) continue;
          patch[tName] = shiftFormula(srcVal, tp[0] - sc, tp[1] - sr, { cols: width, rows: task.rows.length });
        }
        setGiven((g) => ({ ...g, ...patch }));
        setMarks(null);
        const lastCell = latestTargets[latestTargets.length - 1];
        setSelected(lastCell);
        window.requestAnimationFrame(() => cellRefs.current[lastCell]?.focus());
      }
      setFillPreview(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  return (
    <div className="practice-task">
      <CardContent text={task.prompt} className="practice-problem" />
      <div className="sheet-wrap">
        <table className={`sheet-grid${formulaPickMode ? ' is-formula-pick' : ''}${fillPreview ? ' is-fill-dragging' : ''}`}>
          <thead>
            <tr>
              <th />
              {Array.from({ length: width }, (_, c) => (
                <th key={c}>{String.fromCharCode(65 + c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {task.rows.map((row, ri) => (
              <tr key={ri}>
                <th>{ri + 1}</th>
                {row.map((cell, ci) => {
                  const name = cellName(ci, ri);
                  const isRefHi = refHighlights.has(name);
                  if (!toFillSet.has(name)) {
                    const v = r.values[ri][ci];
                    return (
                      <td
                        key={ci}
                        data-cell={name}
                        className={[
                          typeof v === 'number' ? 'num' : '',
                          formulaPickMode ? 'sheet-pickable' : '',
                          isRefHi ? 'sheet-ref-hi' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onPointerDown={(e) => startCellPick(name, e)}
                      >
                        {cell.startsWith('=') ? showValue(v) : cell}
                      </td>
                    );
                  }
                  const v = r.values[ri][ci];
                  const editing = focus === name;
                  const isFillTarget = !!fillPreview?.targets.includes(name);
                  const showHandle = !right && activeCell === name && Boolean((given[name] ?? '').trim());
                  return (
                    <td
                      key={ci}
                      data-cell={name}
                      className={[
                        'fill',
                        marks ? (marks[name] ? 'ok' : 'bad') : '',
                        formulaPickMode && !editing ? 'sheet-pickable' : '',
                        isRefHi ? 'sheet-ref-hi' : '',
                        isFillTarget ? 'sheet-fill-preview' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <input
                        ref={(el) => {
                          cellRefs.current[name] = el;
                        }}
                        value={editing || !given[name]?.startsWith('=') ? (given[name] ?? '') : isErr(v) ? v.error : showValue(v)}
                        onPointerDown={(e) => startCellPick(name, e)}
                        onFocus={() => {
                          setFocus(name);
                          setSelected(name);
                        }}
                        onBlur={() => {
                          setFocus((cur) => (cur === name ? null : cur));
                          lastPickRef.current = null;
                        }}
                        onChange={(e) => {
                          lastPickRef.current = null;
                          setGiven((g) => ({ ...g, [name]: e.target.value }));
                          setMarks(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'F4' && !right) {
                            const inp = cellRefs.current[name];
                            const pos = inp?.selectionStart ?? (given[name] ?? '').length;
                            const toggled = toggleRefAbsoluteAt(given[name] ?? '', pos);
                            if (toggled) {
                              e.preventDefault();
                              lastPickRef.current = null;
                              setGiven((g) => ({ ...g, [name]: toggled.value }));
                              setMarks(null);
                              window.requestAnimationFrame(() => inp?.setSelectionRange(toggled.cursor, toggled.cursor));
                            }
                            return;
                          }
                          if (e.key !== 'Enter') return;
                          e.preventDefault();
                          if (right) {
                            if (!ctx.isLast) ctx.onNext();
                            return;
                          }
                          if (e.ctrlKey || e.metaKey) {
                            check();
                            return;
                          }
                          const curIdx = toFill.indexOf(name);
                          const nextCell =
                            toFill.slice(curIdx + 1).find((k) => !given[k]?.trim()) ??
                            (curIdx >= 0 && curIdx < toFill.length - 1 ? toFill[curIdx + 1] : undefined);
                          if (nextCell && !toFill.every((k) => given[k]?.trim())) {
                            cellRefs.current[nextCell]?.focus();
                            return;
                          }
                          check();
                        }}
                        placeholder="?"
                        aria-label={`Zelle ${name}`}
                        disabled={right}
                        spellCheck={false}
                      />
                      {showHandle && (
                        <span
                          className="sheet-fill-handle"
                          role="button"
                          aria-label={`Formel aus ${name} auf Nachbarzellen ziehen`}
                          title="Ziehen, um Formel wie in Excel auf Nachbarzellen zu übernehmen (Tipp: F4 fixiert Zellen mit $)"
                          onPointerDown={(e) => startFillDrag(name, e)}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Zahl oder Formel eingeben (z. B. <code>=B2/10</code> oder <code>=SUMME(C2:C5)</code>). Tipp: Nach <code>=</code> kannst du Zellen anklicken oder Bereiche ziehen – und am Quadrat rechts unten wie in Excel runterziehen.
      </p>
      {!right && (
        <div className="row-gap">
          <CheckButton ctx={ctx} right={false} onCheck={check} disabled={toFill.every((k) => !given[k]?.trim())} />
        </div>
      )}
      <Verdict
        ok={marks ? right : null}
        ctx={ctx}
        text={
          marks && !right
            ? Object.values(r.cheated).some(Boolean) && r.cheatHint
              ? r.cheatHint
              : `${Object.values(marks).filter(Boolean).length} von ${toFill.length} Zellen richtig.`
            : ''
        }
        explain={right ? task.explain : undefined}
      />
      {hintsOf(ctx, task.hints)}
      <TaskFooter
        noNext
        ctx={ctx}
        solution={
          <ul className="practice-steps">
            {toFill.map((k) => (
              <li key={k}>
                <b>{k}</b>: {task.expect[k]}
              </li>
            ))}
          </ul>
        }
        card={() => [task.prompt, toFill.map((k) => `${k}: ${task.expect[k]}`).join('\n')]}
      />
    </div>
  );
}

// ---------- decision scenario ----------
export function ScenarioTaskView({ ctx, task }: { ctx: TaskCtx; task: ScenarioTask }) {
  const { prog, host, i } = ctx;
  const [picks, setPicks] = useState<number[]>([]);
  const [shown, setShown] = useState<number | null>(null);
  const walk = scenarioWalk(task, picks);
  const max = scenarioMax(task);
  const last = walk.steps[walk.steps.length - 1];
  const ended = walk.done && shown === null;
  const passed = scenarioPassed(task, walk.score);

  const meterState = useMemo(() => {
    if (!task.meters?.length) return [];
    return task.meters.map((m) => {
      const min = m.min ?? 0;
      const maxVal = m.max ?? 100;
      let val = m.init;
      for (const s of walk.steps) {
        const eff = s.choice.effects?.[m.id];
        if (typeof eff === 'number' && Number.isFinite(eff)) {
          val = Math.max(min, Math.min(maxVal, val + eff));
        }
      }
      const lastEff = last?.choice.effects?.[m.id];
      const delta = typeof lastEff === 'number' && Number.isFinite(lastEff) ? lastEff : 0;
      const pct = maxVal > min ? Math.max(0, Math.min(100, ((val - min) / (maxVal - min)) * 100)) : 0;
      const tone = pct >= 60 ? 'ok' : pct >= 30 ? 'warn' : 'bad';
      return { ...m, min, max: maxVal, val, delta, pct, tone };
    });
  }, [task.meters, walk.steps, last]);

  const jumpTo = (k: number) => {
    playUi('step');
    setPicks((cur) => cur.slice(0, k));
    setShown(null);
  };

  const choose = (k: number) => {
    const next = [...picks, k];
    setPicks(next);
    setShown(k);
    const w = scenarioWalk(task, next);
    if (w.done) host.progress(i, { tries: prog.tries + 1, ...(scenarioPassed(task, w.score) ? { solved: true } : { last: w.steps.map((s) => s.choice.text).join(' → ') }) });
  };
  useEffect(() => {
    if (ended || shown !== null || !walk.here) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest?.('input, textarea, select, [contenteditable="true"], .cheat-sheet, .modal-backdrop')) return;
      if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < walk.here!.choices.length) {
          e.preventDefault();
          choose(idx);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended, shown, walk.here]);
  return (
    <div className="practice-task scenario">
      <CardContent text={task.prompt} className="practice-problem" />
      {meterState.length > 0 && (
        <div className="sc-meters" aria-label="Konsequenz-Anzeigen">
          {meterState.map((m) => (
            <div key={m.id} className="sc-meter">
              <div className="sc-meter-head">
                <span>{m.label}</span>
                <span className="sc-meter-val">
                  <strong>
                    {num(m.val)}
                    {m.unit ? ` ${m.unit}` : ''}
                  </strong>
                  {m.delta !== 0 && (
                    <span
                      key={`${m.id}-${walk.steps.length}`}
                      className={'sc-meter-delta ' + (m.delta > 0 ? 'pos' : 'neg')}
                    >
                      {m.delta > 0 ? `+${num(m.delta)}` : `−${num(Math.abs(m.delta))}`}
                      {m.unit ? ` ${m.unit}` : ''}
                    </span>
                  )}
                </span>
              </div>
              <div className="sc-meter-bar">
                <div className={`sc-meter-fill ${m.tone}`} style={{ width: `${m.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {shown !== null && last ? (
        <div className={'scenario-feedback ' + (last.choice.score >= 2 ? 'ok' : last.choice.score === 1 ? 'part' : 'bad')}>
          <p className="muted small">
            Du hast gewählt: <CardContent text={last.choice.text} className="inline" />
          </p>
          {last.choice.feedback && <CardContent text={last.choice.feedback} />}
          <button type="button" className="btn primary sm" data-primary onClick={() => setShown(null)}>
            {walk.done ? 'Zum Ergebnis' : 'Weiter'}
          </button>
        </div>
      ) : ended ? (
        <div className="scenario-end">
          {walk.here && <CardContent text={walk.here.text} className="scenario-text" />}
          <ol className="scenario-path">
            {walk.steps.map((s, k) => (
              <li key={k} className={s.choice.score >= 2 ? 'ok' : s.choice.score === 1 ? 'part' : 'bad'}>
                <button
                  type="button"
                  className="scenario-jump-btn"
                  onClick={() => jumpTo(k)}
                  title="Ab hier anders entscheiden (1-Klick-Zeitsprung)"
                >
                  <span className="grow">{s.choice.text}</span>
                  <span className="scenario-jump-tag">↺ Ab hier anders entscheiden</span>
                </button>
              </li>
            ))}
          </ol>
          {!passed && (
            <div className="row-gap">
              <button type="button" className="btn outline" onClick={() => (setPicks([]), setShown(null))}>
                Nochmal von vorn
              </button>
            </div>
          )}
        </div>
      ) : (
        walk.here && (
          <div className="scenario-node">
            {walk.steps.length > 0 && (
              <ol className="scenario-path scenario-path-live" aria-label="Bisherige Entscheidungen (Zeitsprung möglich)">
                {walk.steps.map((s, k) => (
                  <li key={k} className={s.choice.score >= 2 ? 'ok' : s.choice.score === 1 ? 'part' : 'bad'}>
                    <button
                      type="button"
                      className="scenario-jump-btn"
                      onClick={() => jumpTo(k)}
                      title="Ab hier anders entscheiden"
                    >
                      <span className="grow">{s.choice.text}</span>
                      <span className="scenario-jump-tag">↺ Ab hier</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
            <CardContent text={walk.here.text} className="scenario-text" />
            <div className="choice-grid">
              {walk.here.choices.map((c, k) => (
                <button key={k} type="button" className="choice-card scenario-choice" onClick={() => choose(k)}>
                  <span className="choice-key">{k + 1}</span>
                  <span className="grow">
                    <CardContent text={c.text} className="inline" />
                  </span>
                </button>
              ))}
            </div>
            <small className="muted">Entscheidung {walk.steps.length + 1} · Tasten 1–{walk.here.choices.length}</small>
          </div>
        )
      )}
      <Verdict
        ok={ended ? passed : null}
        ctx={ctx}
        text={
          ended
            ? `${walk.score} von ${max} Punkten ${passed ? '– gut entschieden!' : '– da geht noch mehr. Probier einen anderen Weg.'}`
            : ''
        }
        explain={ended && passed ? task.explain : undefined}
      />
      {hintsOf(ctx, task.hints)}
      <TaskFooter
        noNext={passed && ended}
        ctx={ctx}
        canShow={walk.done}
        solution={
          <p className="practice-steps">
            Bester Weg: {max} Punkte.{task.explain ? <> <CardContent text={task.explain} className="inline" /></> : null}
          </p>
        }
        card={() => [task.prompt, task.explain ?? walk.steps.map((s) => `${s.choice.text}: ${s.choice.feedback}`).join('\n')]}
      />
    </div>
  );
}

// ---------- role play ----------
export function RoleplayTaskView({ ctx, task }: { ctx: TaskCtx; task: RoleplayTask }) {
  const { prog, host, i } = ctx;
  const [chat, setChat] = useState<ChatLine[]>(() => prog.chat ?? [{ me: false, text: task.opening }]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [grade, setGrade] = useState<CaseGrade | null>(null);
  const mine = chat.filter((l) => l.me).length;
  const over = mine >= task.turns;
  const save = (c: ChatLine[]) => (setChat(c), host.progress(i, { chat: c }));
  const send = async () => {
    const text = draft.trim();
    if (!text || busy || over) return;
    const next = [...chat, { me: true, text }];
    save(next);
    setDraft('');
    if (next.filter((l) => l.me).length >= task.turns) return;
    setBusy(true);
    setError('');
    try {
      const p = roleplayReplyPrompt(task, next, LANG_RULE);
      const r = (await completeJson(p.system, p.user, 600)) as { reply?: unknown };
      const reply = typeof r?.reply === 'string' && r.reply.trim() ? r.reply.trim() : '…';
      save([...next, { me: false, text: reply }]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const finish = async () => {
    setBusy(true);
    setError('');
    try {
      const c = roleplayAsCase(task, chat);
      const p = caseGradePrompt(c, '(siehe Gespräch im Sachverhalt)', LANG_RULE);
      const g = parseCaseGrade(c, await completeJson(p.system, p.user, 2500));
      setGrade(g);
      host.progress(i, { tries: prog.tries + 1, ...(g.total / g.max >= 0.6 ? { solved: true } : { last: chat.filter((l) => l.me).map((l) => l.text).join(' / ') }) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const restart = () => (save([{ me: false, text: task.opening }]), setGrade(null));
  const passed = !!grade && grade.max > 0 && grade.total / grade.max >= 0.6;
  const verdictOk: boolean | null = grade ? passed : prog.solved ? true : null;
  return (
    <div className="practice-task roleplay">
      <CardContent text={task.prompt} className="practice-problem" />
      <div className="case-facts">
        <b>Situation</b>
        <CardContent text={task.scenario} />
        <p className="small">
          <b>Dein Ziel:</b> <CardContent text={task.goal} className="inline" />
        </p>
      </div>
      <div className="rp-chat" aria-live="polite">
        {chat.map((l, k) => (
          <div key={k} className={'rp-line ' + (l.me ? 'me' : 'them')}>
            <CardContent text={l.text} />
          </div>
        ))}
        {busy && !grade && <div className="rp-line them typing">…</div>}
      </div>
      {!grade && (
        <>
          {!over ? (
            <div className="rp-input">
              <textarea
                className="input"
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), void send())}
                placeholder="Deine Antwort … (Enter senden, Umschalt+Enter neue Zeile)"
                disabled={busy}
              />
              <button type="button" className="btn primary" onClick={() => void send()} disabled={busy || !draft.trim()} aria-label="Senden">
                <IconSend size={16} />
              </button>
            </div>
          ) : (
            <p className="muted small">Das Gespräch ist zu Ende – lass es jetzt bewerten.</p>
          )}
          <div className="row-gap">
            <span className="muted small">
              {mine} von {task.turns} Beiträgen
            </span>
            <button type="button" className={over ? 'btn primary' : 'btn ghost sm'} onClick={() => void finish()} disabled={busy || mine < 2}>
              {busy && over ? 'Wird bewertet …' : 'Gespräch beenden & bewerten'}
            </button>
          </div>
        </>
      )}
      {error && <p className="form-error">{error}</p>}
      {grade && (
        <>
          <GradeBox grade={grade} />
          <div className="row-gap">
            <button type="button" className="btn outline" onClick={restart}>
              Neues Gespräch
            </button>
          </div>
        </>
      )}
      <Verdict
        ok={verdictOk}
        ctx={ctx}
        text={
          grade
            ? passed
              ? 'Gespräch erfolgreich gemeistert!'
              : 'Unter 60 % – starte ein neues Gespräch und baue die fehlenden Punkte ein.'
            : prog.solved
              ? 'Rollenspiel bereits gelöst.'
              : ''
        }
      />
      {hintsOf(ctx, task.hints)}
      <TaskFooter
        noNext={verdictOk === true}
        ctx={ctx}
        canShow={!!grade || prog.tries >= 1}
        solution={task.solution ? <CardContent text={task.solution} className="case-solution" /> : undefined}
        card={() => [`${task.scenario}\n\nZiel: ${task.goal}`, task.solution || task.rubric.map((r) => r.criterion).join('\n')]}
      />
    </div>
  );
}

const TWIST_META: Record<NonNullable<ExplainTask['twist']>, { label: string; tip: string; cls: string }> = {
  taboo: {
    label: '🚫 Tabu-Challenge',
    tip: 'Erkläre den Kern komplett ohne die verbotenen Wörter – umschreibe clever mit eigenen Bildern!',
    cls: 'twist-taboo',
  },
  pitch: {
    label: '⏱️ 30-Sek.-Pitch',
    tip: 'Bring das Wichtigste ultrakompakt und glasklar auf den Punkt – jedes Wort zählt!',
    cls: 'twist-pitch',
  },
  devil: {
    label: '😈 Advocatus Diaboli',
    tip: 'Stell dir vor, jemand widerspricht dir skeptisch – entkräfte den Einwand überzeugend!',
    cls: 'twist-devil',
  },
  eli5: {
    label: '💡 Einfach erklärt',
    tip: 'Erkläre es so anschaulich wie einem neugierigen Zehnjährigen – ohne trockenen Fachjargon.',
    cls: 'twist-eli5',
  },
};

const normTaboo = (s: string) => s.toLowerCase().replace(/ß/g, 'ss');

/** „Erklär es mir“: explain a concept in your own words; AI checks the key points, or offline 0-token self-check checklist. */
export function ExplainTaskView({ ctx, task }: { ctx: TaskCtx; task: ExplainTask }) {
  const { prog, host, i } = ctx;
  const key = `merkora.explain.${ctx.set.id}.${i}`;
  const aiOk = hasKey();
  const [answer, setAnswer] = useState(() => {
    try {
      return localStorage.getItem(key) ?? '';
    } catch {
      return '';
    }
  });
  const [grade, setGrade] = useState<CaseGrade | null>(null);
  const [selfOpen, setSelfOpen] = useState(false);
  const [checkedPts, setCheckedPts] = useState<boolean[]>(() => task.keyPoints.map(() => false));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const prevHitCountRef = useRef(0);
  useEffect(() => {
    setGrade(null);
    setSelfOpen(false);
    setCheckedPts(task.keyPoints.map(() => false));
    setError('');
    prevHitCountRef.current = 0;
  }, [ctx.set.id, i, task.keyPoints]);
  const words = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const forbidden = task.forbiddenWords ?? [];
  const hitForbidden = useMemo(() => {
    if (!forbidden.length || !answer.trim()) return [];
    const hay = normTaboo(answer);
    return forbidden.filter((w) => {
      const needle = normTaboo(w.trim());
      return needle.length > 0 && hay.includes(needle);
    });
  }, [forbidden, answer]);

  useEffect(() => {
    if (hitForbidden.length > prevHitCountRef.current) {
      playUi('wrong');
    }
    prevHitCountRef.current = hitForbidden.length;
  }, [hitForbidden.length]);

  const overMaxWords = Boolean(task.maxWords && words > task.maxWords);
  const nearMaxWords = Boolean(task.maxWords && !overMaxWords && words >= Math.ceil(task.maxWords * 0.85));
  const minAiWords = task.maxWords ? Math.min(15, Math.max(5, Math.floor(task.maxWords * 0.3))) : 15;
  const minSelfWords = task.maxWords ? Math.min(5, Math.max(3, Math.floor(task.maxWords * 0.2))) : 5;
  const twistMeta = task.twist ? TWIST_META[task.twist] : null;
  const write = (v: string) => {
    setAnswer(v);
    try {
      localStorage.setItem(key, v);
    } catch {
      /* no storage */
    }
  };
  const submit = async () => {
    if (hitForbidden.length > 0) return;
    setBusy(true);
    setError('');
    try {
      const asCase = explainAsCase(task);
      const p = caseGradePrompt(asCase, answer, LANG_RULE);
      const g = parseCaseGrade(asCase, await completeJson(p.system, p.user, 2000));
      setGrade(g);
      setSelfOpen(false);
      const right = g.total / g.max >= 0.6;
      host.progress(i, { tries: prog.tries + 1, ...(right ? { solved: true } : { last: answer.slice(0, 600) }) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const selfMax = task.keyPoints.reduce((a, kp) => a + kp.points, 0);
  const selfTotal = task.keyPoints.reduce((a, kp, idx) => a + (checkedPts[idx] ? kp.points : 0), 0);
  const selfPct = selfMax > 0 ? Math.round((selfTotal / selfMax) * 100) : 0;
  const finishSelfCheck = () => {
    const right = selfMax > 0 && selfTotal / selfMax >= 0.6;
    const g: CaseGrade = {
      total: selfTotal,
      max: selfMax,
      summary: right
        ? 'Im Selbstcheck bestanden – stark erklärt!'
        : 'Noch unter 60 % – ergänze die fehlenden Kernpunkte und prüf nochmal.',
      criteria: task.keyPoints.map((kp, idx) => ({
        criterion: kp.criterion,
        max: kp.points,
        points: checkedPts[idx] ? kp.points : 0,
        feedback: checkedPts[idx] ? 'Selbst abgehakt' : 'Fehlt noch',
      })),
    };
    setGrade(g);
    setSelfOpen(false);
    host.progress(i, { tries: prog.tries + 1, ...(right ? { solved: true } : { last: answer.slice(0, 600) }) });
  };
  const passed = !!grade && grade.max > 0 && grade.total / grade.max >= 0.6;
  const verdictOk: boolean | null = grade ? passed : prog.solved ? true : null;
  return (
    <div className="practice-task explain-task">
      <div className="explain-head">
        <span className="explain-badge">Erklär es mir</span>
        {twistMeta && <span className={`explain-twist-badge ${twistMeta.cls}`}>{twistMeta.label}</span>}
        <b className="explain-concept">{task.concept}</b>
      </div>
      <CardContent text={task.prompt} className="practice-problem" />
      <p className="muted small explain-tip">
        {twistMeta
          ? twistMeta.tip
          : `Schreib so, als würdest du es ${task.audience ?? 'einem Freund ohne Vorwissen'} erklären – einfache Worte, gern mit eigenem Beispiel.`}
      </p>
      {forbidden.length > 0 && (
        <div className="explain-taboo-bar" role="region" aria-label="Verbotene Tabu-Wörter">
          <small className="muted">Tabu-Wörter (nicht verwenden):</small>
          <div className="explain-taboo-chips">
            {forbidden.map((w) => {
              const isHit = hitForbidden.includes(w);
              return (
                <span key={w} className={'explain-taboo-chip' + (isHit ? ' hit' : '')}>
                  {isHit ? '🚫 ' : ''}
                  {w}
                </span>
              );
            })}
          </div>
          {hitForbidden.length > 0 && (
            <p className="explain-taboo-alert" role="alert">
              Tabu-Alarm! Bitte umschreibe ohne: <b>{hitForbidden.join(', ')}</b>
            </p>
          )}
        </div>
      )}
      <textarea className="input explain-answer" rows={6} value={answer} onChange={(e) => write(e.target.value)} placeholder="Also, stell dir vor …" aria-label={`Erklärung zu ${task.concept}`} />
      <div className="row-gap" style={{ flexWrap: 'wrap' }}>
        {aiOk ? (
          <>
            <button
              type="button"
              className="btn primary"
              onClick={() => void submit()}
              disabled={busy || words < minAiWords || hitForbidden.length > 0 || (passed && prog.solved)}
              title={hitForbidden.length > 0 ? 'Entferne zuerst die rot markierten Tabu-Wörter' : undefined}
            >
              {busy ? 'Pip liest …' : grade ? (passed ? 'Bestanden' : 'Verbesserte Erklärung prüfen') : 'Mit KI prüfen lassen'}
            </button>
            <button
              type="button"
              className="btn outline"
              onClick={() => setSelfOpen((o) => !o)}
              disabled={busy || words < minSelfWords || hitForbidden.length > 0}
              title={
                hitForbidden.length > 0
                  ? 'Entferne zuerst die rot markierten Tabu-Wörter'
                  : 'Musterlösung aufdecken und Kernpunkte selbst abhaken – ganz ohne KI-Tokens'
              }
            >
              {selfOpen ? 'Selbstcheck schließen' : 'Selbstcheck (0 Token)'}
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn primary"
            onClick={() => setSelfOpen((o) => !o)}
            disabled={words < minSelfWords || hitForbidden.length > 0}
          >
            {selfOpen ? 'Selbstcheck schließen' : 'Musterlösung & Selbstcheck starten'}
          </button>
        )}
        <span className="muted small">
          {task.maxWords ? (
            <span className={'explain-word-counter' + (overMaxWords ? ' over' : nearMaxWords ? ' near' : '')}>
              {words} / {task.maxWords} Wörter{overMaxWords ? ' (etwas kürzer!)' : ''}
            </span>
          ) : (
            <>
              {words} Wörter{words < (aiOk ? minAiWords : minSelfWords) ? ' – erklär noch etwas mehr' : ''}
            </>
          )}{' '}
          · {task.keyPoints.length} Kernpunkte{!aiOk ? ' · Offline-Selbstcheck' : ''}
        </span>
      </div>
      {selfOpen && (
        <div className="self-check-box">
          <div className="self-check-sol">
            <b>Musterlösung zum Vergleichen</b>
            <CardContent text={task.solution} />
          </div>
          <div className="self-check-list" role="group" aria-label="Kernpunkte abhaken">
            <b>Hake ehrlich ab, was in deiner Erklärung vorkommt (ab 60 % gelöst):</b>
            {task.keyPoints.map((kp, idx) => (
              <label key={idx} className={`self-check-item${checkedPts[idx] ? ' on' : ''}`}>
                <input
                  type="checkbox"
                  checked={!!checkedPts[idx]}
                  onChange={() => setCheckedPts((cur) => cur.map((v, j) => (j === idx ? !v : v)))}
                />
                <span className="grow">
                  <CardContent text={kp.criterion} className="inline" />
                </span>
                <span className="self-check-pts">+{pts(kp.points)} Pkt.</span>
              </label>
            ))}
          </div>
          <div className="row-gap" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn primary sm" onClick={finishSelfCheck}>
              Selbstcheck abschließen ({pts(selfTotal)}/{pts(selfMax)} Pkt. · {selfPct} %)
            </button>
            <small className="muted">{selfPct >= 60 ? 'Bestanden (≥ 60 %)' : 'Noch unter 60 %'}</small>
          </div>
        </div>
      )}
      {error && <p className="form-error">{error}</p>}
      {grade && <GradeBox grade={grade} />}
      <Verdict
        ok={verdictOk}
        ctx={ctx}
        text={
          grade
            ? passed
              ? 'Stark erklärt – Kernpunkte getroffen!'
              : 'Ergänze die fehlenden Punkte direkt im Text oben und prüfe sie nochmal.'
            : prog.solved
              ? 'Schon gut erklärt.'
              : ''
        }
      />
      {hintsOf(ctx, task.hints)}
      <TaskFooter noNext={verdictOk === true} ctx={ctx} solution={<CardContent text={task.solution} className="case-solution" />} card={() => [`Erkläre: ${task.concept}`, task.solution]} />
    </div>
  );
}

/** „Finde den Fehler“ (Error Analysis): pick the faulty step/line, then optionally pick the right fix/reason. */
export function SpotErrorTaskView({ ctx, task }: { ctx: TaskCtx; task: SpotErrorTask }) {
  const { prog, host, i } = ctx;
  const hasFixes = Boolean(task.fixes && task.fixes.length >= 2 && task.correctFix !== undefined);
  const [wrongSteps, setWrongSteps] = useState<number[]>([]);
  const [stepFound, setStepFound] = useState(() => Boolean(prog.solved));
  const [fixPick, setFixPick] = useState<number | null>(() => (prog.solved && hasFixes ? (task.correctFix ?? null) : null));
  const [wrongFixes, setWrongFixes] = useState<number[]>([]);

  const detectedLang = useMemo(() => detectCodeLang(task.steps.join('\n')), [task.steps]);
  const isCodeLike = detectedLang !== 'plain' || task.steps.some((st) => /\b(def|return|if|elif|else|for|while|SELECT|class|function)\b|=>|;\s*$/.test(st));
  const unitWord = isCodeLike ? 'Zeile' : 'Schritt';

  const pickStep = (idx: number) => {
    if (prog.solved || stepFound) return;
    if (idx === task.errorIndex) {
      setStepFound(true);
      if (!hasFixes) {
        host.progress(i, { tries: prog.tries + 1, solved: true });
      } else {
        playUi('tick');
      }
    } else {
      if (!wrongSteps.includes(idx)) setWrongSteps((w) => [...w, idx]);
      host.progress(i, { tries: prog.tries + 1, last: `Schritt ${idx + 1}: ${task.steps[idx]}` });
    }
  };

  const pickFix = (idx: number) => {
    if (prog.solved || !hasFixes || !stepFound) return;
    setFixPick(idx);
    if (idx === task.correctFix) {
      host.progress(i, { tries: prog.tries + 1, solved: true });
    } else {
      if (!wrongFixes.includes(idx)) setWrongFixes((w) => [...w, idx]);
      host.progress(i, { tries: prog.tries + 1, last: task.fixes?.[idx] });
    }
  };

  useEffect(() => {
    if (prog.solved) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.closest?.('input, textarea, select, [contenteditable="true"], .cheat-sheet, .modal-backdrop')) return;
      if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (!stepFound && idx >= 0 && idx < task.steps.length) {
          e.preventDefault();
          pickStep(idx);
        } else if (hasFixes && stepFound && idx >= 0 && idx < (task.fixes?.length ?? 0)) {
          e.preventDefault();
          pickFix(idx);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prog.solved, stepFound, hasFixes, task.steps.length, task.fixes?.length]);

  return (
    <div className="practice-task spot-task">
      <CardContent text={task.prompt} className="practice-problem" />
      {task.context && <CardContent text={task.context} className="spot-context" />}
      {!prog.solved && !stepFound && (
        <p className="muted small spot-instruction">
          {hasFixes
            ? `Schritt 1 von 2: Klicke auf die fehlerhafte ${isCodeLike ? 'Code-Zeile' : 'Stelle'}.`
            : `Klicke auf ${isCodeLike ? 'die fehlerhafte Code-Zeile' : 'den fehlerhaften Schritt'}.`}
        </p>
      )}
      {isCodeLike ? (
        <div className="rich-code spot-code" role="group" aria-label="Code zur Fehlersuche – fehlerhafte Zeile anklicken">
          <div className="rich-code-head">
            <span className="rich-code-lang">{CODE_LANG_LABEL[detectedLang] ?? 'Code'}</span>
            {!prog.solved && !stepFound && <span className="spot-code-hint">Zeile anklicken</span>}
          </div>
          <div className="spot-code-lines">
            {task.steps.map((st, idx) => {
              const isRight = (stepFound || prog.solved) && idx === task.errorIndex;
              const isWrong = wrongSteps.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`spot-code-row${isRight ? ' right' : isWrong ? ' wrong' : ''}`}
                  disabled={prog.solved || stepFound}
                  onClick={() => pickStep(idx)}
                  aria-label={`Zeile ${idx + 1}: ${st}`}
                >
                  <span className="spot-code-ln" aria-hidden="true">
                    {isRight ? <IconCheck size={12} /> : idx + 1}
                  </span>
                  <span
                    className="spot-code-text"
                    dangerouslySetInnerHTML={{ __html: st ? highlightCode(st, detectedLang) : '&nbsp;' }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="spot-steps" role="group" aria-label="Schritte zur Fehlersuche">
          {task.steps.map((st, idx) => {
            const isRight = (stepFound || prog.solved) && idx === task.errorIndex;
            const isWrong = wrongSteps.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                className={`spot-step${isRight ? ' right' : isWrong ? ' wrong' : ''}`}
                disabled={prog.solved || stepFound}
                onClick={() => pickStep(idx)}
              >
                <span className="spot-step-no">{isRight ? <IconCheck size={12} /> : idx + 1}</span>
                <span className="spot-step-text">
                  <CardContent text={st} className="inline" />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {hasFixes && stepFound && (
        <div className="spot-fixes">
          <p className="muted small" style={{ margin: '2px 0 6px' }}>
            <b>{unitWord} {task.errorIndex + 1}</b> erkannt — warum ist {isCodeLike ? 'sie' : 'er'} falsch bzw. wie behebst du {isCodeLike ? 'sie' : 'ihn'}?
          </p>
          <div className="choice-grid">
            {task.fixes!.map((fx, idx) => {
              const isRight = (prog.solved || fixPick === task.correctFix) && idx === task.correctFix;
              const isWrong = wrongFixes.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`choice-card spot-fix-btn${isRight ? ' right' : isWrong ? ' wrong' : ''}`}
                  disabled={prog.solved || fixPick === task.correctFix || isWrong}
                  onClick={() => pickFix(idx)}
                >
                  <span className="choice-key">{idx + 1}</span>
                  <span className="grow">
                    <CardContent text={fx} className="inline" />
                  </span>
                  {isRight && <IconCheck size={15} className="choice-state-ico" />}
                  {isWrong && <IconClose size={15} className="choice-state-ico" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <Verdict
        ok={
          prog.solved
            ? true
            : (!stepFound && wrongSteps.length > 0) || (stepFound && wrongFixes.length > 0)
              ? false
              : null
        }
        ctx={ctx}
        text={
          prog.solved
            ? 'Fehler gefunden & verstanden!'
            : !stepFound && wrongSteps.length > 0
              ? `${unitWord} ${wrongSteps[wrongSteps.length - 1] + 1} ist korrekt – schau genau nach dem eigentlichen Fehler.`
              : stepFound && wrongFixes.length > 0
                ? 'Das trifft die Ursache noch nicht ganz – prüf die anderen Optionen.'
                : ''
        }
        explain={prog.solved ? task.explain : undefined}
      />
      {hintsOf(ctx, task.hints)}
      <TaskFooter
        noNext
        ctx={ctx}
        solution={
          <div className="practice-steps">
            <p>
              <b>Fehler in Schritt {task.errorIndex + 1}:</b> <CardContent text={task.steps[task.errorIndex]} className="inline" />
            </p>
            {hasFixes && task.fixes![task.correctFix!] && (
              <p>
                <b>Korrektur:</b> <CardContent text={task.fixes![task.correctFix!]} className="inline" />
              </p>
            )}
            <Explain text={task.explain} />
          </div>
        }
        card={() => [
          `${task.prompt}\n\nFehlerhaft: ${task.steps[task.errorIndex]}`,
          `${hasFixes && task.fixes![task.correctFix!] ? task.fixes![task.correctFix!] : ''}${task.explain ? `\n\n${task.explain}` : ''}`.trim() || task.steps[task.errorIndex],
        ]}
      />
    </div>
  );
}
