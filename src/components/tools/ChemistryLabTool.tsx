import { useEffect, useMemo, useState } from 'react';
import {
  balanceEquation,
  molarMass,
  solveStoichiometry,
  titrationCurve,
  type BalancedEquation,
  type ChemistryLabTab,
} from '../../lib/chemistryLab';
import { SaveCardButton } from '../SaveCardButton';

const PRESET_EQUATIONS = [
  'Fe + O2 -> Fe2O3',
  'C6H12O6 + O2 -> CO2 + H2O',
  'Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O',
  'NH3 + O2 -> NO + H2O',
  'KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2',
];

function renderFormulaSub(f: string) {
  return f.split(/(\d+)/).map((part, i) =>
    /^\d+$/.test(part) ? <sub key={i}>{part}</sub> : <span key={i}>{part}</span>,
  );
}

export function ChemistryLabTool({
  compact = false,
  initialTab,
  initialEquation,
  initialFormula,
}: {
  compact?: boolean;
  initialTab?: ChemistryLabTab;
  initialEquation?: string;
  initialFormula?: string;
} = {}) {
  const [tab, setTab] = useState<ChemistryLabTab>(initialTab ?? 'balance');

  // 1. Balancer
  const [eqInput, setEqInput] = useState(initialEquation || 'Fe + O2 -> Fe2O3');
  const eqResult = useMemo<{ ok: true; data: BalancedEquation } | { ok: false; error: string }>(() => {
    try {
      return { ok: true, data: balanceEquation(eqInput) };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }, [eqInput]);

  // 2. Molar mass
  const [molarInput, setMolarInput] = useState(initialFormula || 'Ca(OH)2');
  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);
  useEffect(() => {
    if (initialEquation) setEqInput(initialEquation);
  }, [initialEquation]);
  useEffect(() => {
    if (initialFormula) setMolarInput(initialFormula);
  }, [initialFormula]);
  const molarResult = useMemo(() => {
    try {
      return { ok: true as const, data: molarMass(molarInput) };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [molarInput]);

  // 3. Stoichiometry & Concentration
  const [givenIdx, setGivenIdx] = useState(0);
  const [givenGrams, setGivenGrams] = useState('10');
  const [concMol, setConcMol] = useState('0.5');
  const [concVolL, setConcVolL] = useState('0.25');

  const stoich = useMemo(() => {
    if (!eqResult.ok) return null;
    const g = Math.max(0, Number(givenGrams.replace(',', '.')) || 0);
    return solveStoichiometry(eqResult.data, givenIdx, g);
  }, [eqResult, givenIdx, givenGrams]);

  // 4. Titration curve
  const [strongAcid, setStrongAcid] = useState(false);
  const [pKa, setPKa] = useState(4.76);
  const [cAcid, setCAcid] = useState(0.1);
  const [vAcid, setVAcid] = useState(25);
  const [cBase, setCBase] = useState(0.1);

  const titr = useMemo(
    () => titrationCurve({ strongAcid, pKa, cAcid, vAcidMl: vAcid, cBase, steps: 72 }),
    [strongAcid, pKa, cAcid, vAcid, cBase],
  );

  const concValue = (Number(concMol.replace(',', '.')) || 0) / Math.max(1e-6, Number(concVolL.replace(',', '.')) || 1);

  const Wrap = compact ? 'div' : 'section';
  return (
    <Wrap className={compact ? 'chem-tool compact' : 'panel chem-tool'}>
      {!compact && (
        <div className="panel-head">
          <div>
            <h2>Chemie-Labor &amp; Stöchiometrie</h2>
            <p className="muted small">
              Reaktionsgleichungen automatisch ausgleichen, molare Massen mit PSE berechnen &amp; pH-Titrationskurven simulieren.
            </p>
          </div>
        </div>
      )}

      <div className="seg" role="tablist" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        {[
          ['balance', 'Gleichungen ausgleichen'],
          ['molar', 'Molare Masse'],
          ['stoich', 'Stöchiometrie & c'],
          ['titration', 'pH & Titration'],
        ].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id as ChemistryLabTab)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'balance' && (
        <div className="chem-box">
          <div className="chips" style={{ marginBottom: 8 }}>
            {PRESET_EQUATIONS.map((p) => (
              <button key={p} type="button" className={'chip' + (eqInput === p ? ' on' : '')} onClick={() => setEqInput(p)}>
                {p}
              </button>
            ))}
          </div>
          <input
            className="input"
            placeholder="z. B. Fe + O2 -> Fe2O3 oder Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O"
            value={eqInput}
            onChange={(e) => setEqInput(e.target.value)}
            aria-label="Chemische Reaktionsgleichung"
          />
          {eqResult.ok ? (
            <div className="chem-balanced-card">
              <div className="chem-eq-display">
                {eqResult.data.reactants.map((r, i) => (
                  <span key={`r${i}`}>
                    {i > 0 && ' + '}
                    {r.coef > 1 && <b className="chem-coef">{r.coef} </b>}
                    {renderFormulaSub(r.formula)}
                  </span>
                ))}
                <span className="chem-arrow"> → </span>
                {eqResult.data.products.map((p, i) => (
                  <span key={`p${i}`}>
                    {i > 0 && ' + '}
                    {p.coef > 1 && <b className="chem-coef">{p.coef} </b>}
                    {renderFormulaSub(p.formula)}
                  </span>
                ))}
              </div>
              <small className="muted">Ausgeglichene Elemente: {eqResult.data.elements.join(', ')}</small>
              <div className="row-gap" style={{ marginTop: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn outline sm" onClick={() => setTab('stoich')}>
                  In Stöchiometrie übernehmen →
                </button>
                <SaveCardButton
                  compact
                  front={`Reaktionsgleichung ausgleichen: ${eqInput.trim()}`}
                  back={`${eqResult.data.formatted}\nElemente: ${eqResult.data.elements.join(', ')}`}
                />
              </div>
            </div>
          ) : (
            <div className="form-error" style={{ marginTop: 10 }}>{eqResult.error}</div>
          )}
        </div>
      )}

      {tab === 'molar' && (
        <div className="chem-box">
          <div className="chips" style={{ marginBottom: 8 }}>
            {['H2O', 'Ca(OH)2', 'C6H12O6', 'H2SO4', 'CuSO4·5H2O'].map((f) => (
              <button key={f} type="button" className={'chip' + (molarInput === f ? ' on' : '')} onClick={() => setMolarInput(f)}>
                {f}
              </button>
            ))}
          </div>
          <input className="input" value={molarInput} onChange={(e) => setMolarInput(e.target.value)} placeholder="Formel z. B. Ca(OH)2" />
          {molarResult.ok ? (
            <div style={{ marginTop: 12 }}>
              <div className="chem-mass-hero">
                <div>
                  <small className="muted">Molare Masse M</small>
                  <b>{molarResult.data.mass.toFixed(3)} g/mol</b>
                </div>
                <SaveCardButton
                  compact
                  front={`Molare Masse M von ${molarInput.trim()}?`}
                  back={`M(${molarInput.trim()}) = ${molarResult.data.mass.toFixed(3)} g/mol\n(${molarResult.data.breakdown.map((b) => `${b.count}× ${b.sym} = ${b.pct.toFixed(1)} %`).join(', ')})`}
                />
              </div>
              <table className="chem-table">
                <thead>
                  <tr>
                    <th>Element</th>
                    <th>Anzahl</th>
                    <th>Atommasse</th>
                    <th>Anteil</th>
                  </tr>
                </thead>
                <tbody>
                  {molarResult.data.breakdown.map((b) => (
                    <tr key={b.sym}>
                      <td><b>{b.sym}</b> ({b.name})</td>
                      <td>{b.count}</td>
                      <td>{b.atomicMass} g/mol</td>
                      <td>{b.pct.toFixed(1)} %</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="form-error" style={{ marginTop: 10 }}>{molarResult.error}</div>
          )}
        </div>
      )}

      {tab === 'stoich' && (
        <div className="chem-stoich-grid">
          <div className="chem-box">
            <h3>Reaktions-Umsatz (Basis: {eqResult.ok ? eqResult.data.formatted : 'Gleichung eingeben'})</h3>
            {eqResult.ok && stoich ? (
              <>
                <div className="input-row" style={{ margin: '8px 0 12px' }}>
                  <select className="input sm" value={givenIdx} onChange={(e) => setGivenIdx(Number(e.target.value))}>
                    {[...eqResult.data.reactants, ...eqResult.data.products].map((s, idx) => (
                      <option key={`${s.formula}-${idx}`} value={idx}>Gegeben: {s.formula}</option>
                    ))}
                  </select>
                  <input className="input sm" value={givenGrams} onChange={(e) => setGivenGrams(e.target.value)} aria-label="Masse in Gramm" />
                  <span>g</span>
                </div>
                <table className="chem-table">
                  <thead>
                    <tr>
                      <th>Stoff</th>
                      <th>Koeff.</th>
                      <th>Stoffmenge n</th>
                      <th>Masse m</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stoich.species.map((sp, i) => (
                      <tr key={i}>
                        <td>{sp.formula} <small className="muted">({sp.side === 'reactant' ? 'Edukt' : 'Produkt'})</small></td>
                        <td>{sp.coef}</td>
                        <td>{sp.mol.toFixed(4)} mol</td>
                        <td><b>{sp.grams.toFixed(2)} g</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <p className="muted small">Bitte zuerst im ersten Reiter eine gültige Gleichung ausgleichen.</p>
            )}
          </div>

          <div className="chem-box">
            <h3>Konzentration c = n / V</h3>
            <div className="form-grid" style={{ marginTop: 8 }}>
              <div>
                <label className="field-label">Stoffmenge n [mol]</label>
                <input className="input sm" value={concMol} onChange={(e) => setConcMol(e.target.value)} />
              </div>
              <div>
                <label className="field-label">Volumen V [L]</label>
                <input className="input sm" value={concVolL} onChange={(e) => setConcVolL(e.target.value)} />
              </div>
            </div>
            <div className="form-ok row-gap between" style={{ marginTop: 10, flexWrap: 'wrap' }}>
              <b>c = {concValue.toFixed(4)} mol/L</b>
              <SaveCardButton
                compact
                front={`Konzentration c für n = ${concMol} mol, V = ${concVolL} L?`}
                back={`c = n / V = ${concValue.toFixed(4)} mol/L`}
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'titration' && (
        <div className="phy-split">
          <div className="phy-canvas-wrap">
            <svg viewBox="0 0 600 260" className="phy-svg" aria-label="pH-Titrationskurve">
              <line x1="40" y1="228" x2="580" y2="228" stroke="var(--line-strong)" strokeWidth="1.5" />
              <line x1="40" y1="20" x2="40" y2="228" stroke="var(--line-strong)" strokeWidth="1.5" />
              <line x1="40" y1={228 - (7 / 14) * 200} x2="580" y2={228 - (7 / 14) * 200} stroke="var(--line)" strokeDasharray="4 4" />
              {(() => {
                const maxV = Math.max(10, titr.points[titr.points.length - 1]?.vMl ?? 50);
                const exX = 40 + (titr.eqVolumeMl / maxV) * 530;
                const exY = 228 - (titr.eqPh / 14) * 200;
                const dPath = titr.points
                  .map((pt, i) => {
                    const x = 40 + (pt.vMl / maxV) * 530;
                    const y = 228 - (pt.pH / 14) * 200;
                    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ');
                return (
                  <>
                    <path d={dPath} fill="none" stroke="var(--primary)" strokeWidth="2.8" />
                    <line x1={exX} y1="20" x2={exX} y2="228" stroke="#f59e0b" strokeDasharray="4 3" />
                    <circle cx={exX} cy={exY} r="5.5" fill="#f59e0b" />
                  </>
                );
              })()}
              <text x="12" y="28" fontSize="11" fill="var(--muted)">pH 14</text>
              <text x="12" y="130" fontSize="11" fill="var(--muted)">pH 7</text>
              <text x="575" y="246" textAnchor="end" fontSize="11" fill="var(--muted)">Base V [mL]</text>
            </svg>
            <div className="phy-metrics">
              <div className="phy-metric"><small>Äquivalenzpunkt V_eq</small><b>{titr.eqVolumeMl.toFixed(1)} mL</b></div>
              <div className="phy-metric"><small>pH am ÄP</small><b>{titr.eqPh.toFixed(2)}</b></div>
              <div className="phy-metric"><small>Indikator</small><b>{titr.indicator}</b></div>
            </div>
            <div className="row-gap" style={{ marginTop: 8 }}>
              <SaveCardButton
                compact
                front={`Titration (${strongAcid ? 'Starke Säure' : `Schwache Säure, pKs ${pKa.toFixed(2)}`}, c_S = ${cAcid.toFixed(2)} mol/L, V_S = ${vAcid} mL, c_B = ${cBase.toFixed(2)} mol/L)`}
                back={`Äquivalenzpunkt V_eq = ${titr.eqVolumeMl.toFixed(1)} mL · pH am ÄP = ${titr.eqPh.toFixed(2)} · Indikator: ${titr.indicator}`}
              />
            </div>
          </div>
          <div className="phy-controls">
            <div className="seg compact">
              <button type="button" className={strongAcid ? 'on' : ''} onClick={() => setStrongAcid(true)}>Starke Säure (HCl)</button>
              <button type="button" className={!strongAcid ? 'on' : ''} onClick={() => setStrongAcid(false)}>Schwache Säure</button>
            </div>
            {!strongAcid && (
              <>
                <label className="field-label">pKs-Wert: {pKa.toFixed(2)}</label>
                <input type="range" min={1.5} max={8} step={0.1} value={pKa} onChange={(e) => setPKa(Number(e.target.value))} />
              </>
            )}
            <label className="field-label">Säure-Konz. c_S: {cAcid.toFixed(2)} mol/L</label>
            <input type="range" min={0.02} max={0.5} step={0.02} value={cAcid} onChange={(e) => setCAcid(Number(e.target.value))} />
            <label className="field-label">Säure-Volumen V_S: {vAcid} mL</label>
            <input type="range" min={10} max={50} step={5} value={vAcid} onChange={(e) => setVAcid(Number(e.target.value))} />
            <label className="field-label">Basen-Konz. c_B (NaOH): {cBase.toFixed(2)} mol/L</label>
            <input type="range" min={0.02} max={0.5} step={0.02} value={cBase} onChange={(e) => setCBase(Number(e.target.value))} />
          </div>
        </div>
      )}
    </Wrap>
  );
}
