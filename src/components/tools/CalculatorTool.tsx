import { useMemo, useState } from 'react';
import { convertUnit, evalCalcExpr, fmtCalc, toFraction, UNIT_CATEGORIES, type AngleMode } from '../../lib/calc';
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
  { label: '√(x)', val: 'sqrt(' },
  { label: 'x²', val: '^2' },
  { label: '10ˣ', val: '10^' },
  { label: 'log₁₀', val: 'log(' },
  { label: 'ln', val: 'ln(' },
  { label: '|x|', val: 'abs(' },
];

/** Scientific calculator (2-column studio on desktop, compact in floating popup) + 8-category unit converter. */
export function CalculatorTool({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<'calc' | 'unit'>('calc');
  const [expr, setExpr] = useState('');
  const [angle, setAngle] = useState<AngleMode>('deg');
  const [history, setHistory] = useState<{ expr: string; res: string }[]>([]);
  const [copied, setCopied] = useState(false);

  const [catId, setCatId] = useState(UNIT_CATEGORIES[0].id);
  const cat = UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0];
  const [fromU, setFromU] = useState(cat.units[2]?.id ?? cat.units[0].id);
  const [toU, setToU] = useState(cat.units[3]?.id ?? cat.units[1].id);
  const [unitIn, setUnitIn] = useState('1');

  const liveVal = useMemo(() => (expr.trim() ? evalCalcExpr(expr, angle) : NaN), [expr, angle]);
  const frac = Number.isFinite(liveVal) ? toFraction(liveVal) : null;

  const commit = () => {
    if (!expr.trim() || !Number.isFinite(liveVal)) return;
    const formatted = fmtCalc(liveVal);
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

  const keypadBlock = (
    <div className="calc-core">
      <div className="calc-display">
        <input
          className="input mono calc-input"
          placeholder="z. B. sqrt(2) * 5 oder sin(30) + 1/4"
          aria-label="Rechenausdruck"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
        />
        <div className="calc-result" aria-live="polite">
          <b>{expr.trim() ? (formattedLive ? `= ${formattedLive}` : '…') : '= 0'}</b>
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
            <h2>Rechner &amp; Einheiten</h2>
            <p className="muted small">
              Wissenschaftlicher Taschenrechner (mit Brüchen &amp; DEG/RAD) und Einheiten-Umrechner – 100 % offline.
            </p>
          </div>
          <div className="calc-top">
            <div className="seg compact">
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
                className="chip on"
                onClick={() => setAngle((a) => (a === 'deg' ? 'rad' : 'deg'))}
                title="Winkelmaß für sin/cos/tan umschalten"
              >
                {angle === 'deg' ? 'DEG (°)' : 'RAD'}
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

      {mode === 'calc' ? (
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
                  <b>Schnell-Bausteine</b>
                </div>
                <div className="chips">
                  {QUICK_SNIPPETS.map((s) => (
                    <button key={s.label} type="button" className="chip" onClick={() => setExpr((e) => e + s.val)}>
                      {s.label}
                    </button>
                  ))}
                </div>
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
      ) : (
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
