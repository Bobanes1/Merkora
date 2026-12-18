import { useEffect, useMemo, useState } from 'react';
import { IconPause, IconPlay, IconRefresh } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';
import {
  GRAVITY_PRESETS,
  PHYSICS_FORMULAS,
  UNIT_CATEGORIES,
  convertUnit,
  sampleWaves,
  simulatePendulum,
  simulateProjectile,
  thinLensSolve,
  type PhysicsLabTab,
} from '../../lib/physicsSim';

export function PhysicsLabTool({ compact = false, initialTab }: { compact?: boolean; initialTab?: PhysicsLabTab } = {}) {
  const [tab, setTab] = useState<PhysicsLabTab>(initialTab ?? 'projectile');
  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  // 1. Projectile
  const [v0, setV0] = useState(24);
  const [angle, setAngle] = useState(45);
  const [h0, setH0] = useState(0);
  const [gPreset, setGPreset] = useState<number>(9.81);
  const [drag, setDrag] = useState(0);
  const [projPlaying, setProjPlaying] = useState(false);
  const [projTime, setProjTime] = useState(0);

  const proj = useMemo(() => simulateProjectile({ v0, angleDeg: angle, h0, g: gPreset, drag }), [v0, angle, h0, gPreset, drag]);

  useEffect(() => {
    setProjTime(0);
    setProjPlaying(false);
  }, [v0, angle, h0, gPreset, drag]);

  useEffect(() => {
    if (!projPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProjTime((prev) => {
        const next = prev + dt;
        if (next >= proj.flightTime) {
          setProjPlaying(false);
          return proj.flightTime;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [projPlaying, proj.flightTime]);

  // 2. Pendulum
  const [pendMode, setPendMode] = useState<'string' | 'spring'>('string');
  const [pendLength, setPendLength] = useState(1.4);
  const [pendK, setPendK] = useState(20);
  const [pendMass, setPendMass] = useState(1.0);
  const [pendDisp, setPendDisp] = useState(25);
  const [pendDamp, setPendDamp] = useState(0.05);
  const [pendPlay, setPendPlay] = useState(true);
  const [pendStep, setPendStep] = useState(0);

  const pend = useMemo(
    () =>
      simulatePendulum({
        mode: pendMode,
        length: pendLength,
        k: pendK,
        mass: pendMass,
        initialDisp: pendMode === 'string' ? pendDisp : Math.min(1, pendDisp / 30),
        damping: pendDamp,
        duration: 10,
      }),
    [pendMode, pendLength, pendK, pendMass, pendDisp, pendDamp],
  );

  useEffect(() => {
    if (tab !== 'pendulum' || !pendPlay) return;
    const t = setInterval(() => setPendStep((s) => (s + 1) % pend.points.length), 25);
    return () => clearInterval(t);
  }, [tab, pendPlay, pend.points.length]);

  // 3. Waves
  const [a1, setA1] = useState(1.0);
  const [f1, setF1] = useState(1.2);
  const [a2, setA2] = useState(1.0);
  const [f2, setF2] = useState(1.2);
  const [phi2, setPhi2] = useState(0);
  const [standing, setStanding] = useState(false);
  const [wavePlay, setWavePlay] = useState(true);
  const [waveT, setWaveT] = useState(0);

  useEffect(() => {
    if (tab !== 'waves' || !wavePlay) return;
    const t = setInterval(() => setWaveT((v) => (v + 0.03) % 20), 30);
    return () => clearInterval(t);
  }, [tab, wavePlay]);

  const waves = useMemo(() => sampleWaves({ a1, f1, a2, f2, phi2Deg: phi2, t: waveT, standing }), [a1, f1, a2, f2, phi2, waveT, standing]);

  // 4. Thin Lens Optics
  const [focal, setFocal] = useState(40);
  const [objG, setObjG] = useState(100);
  const [objH, setObjH] = useState(28);
  const lens = useMemo(() => thinLensSolve({ f: focal, g: objG, objH }), [focal, objG, objH]);

  // 5. Formulas & Units
  const [formulaId, setFormulaId] = useState(PHYSICS_FORMULAS[0].id);
  const [varInputs, setVarInputs] = useState<Record<string, string>>({ m: '5', a: '3' });
  const curFormula = PHYSICS_FORMULAS.find((x) => x.id === formulaId) ?? PHYSICS_FORMULAS[0];
  const formulaSolved = useMemo(() => {
    const known: Record<string, number | undefined> = {};
    for (const v of curFormula.vars) {
      const raw = (varInputs[v.sym] ?? '').trim().replace(',', '.');
      known[v.sym] = raw === '' ? undefined : Number.isFinite(Number(raw)) ? Number(raw) : undefined;
    }
    return curFormula.solve(known);
  }, [curFormula, varInputs]);

  const [unitCat, setUnitCat] = useState('Geschwindigkeit');
  const unitKeys = unitCat === 'Temperatur' ? ['°C', 'K', '°F'] : Object.keys(UNIT_CATEGORIES[unitCat]?.units ?? {});
  const [unitVal, setUnitVal] = useState('100');
  const [unitFrom, setUnitFrom] = useState('km/h');
  const [unitTo, setUnitTo] = useState('m/s');
  const unitOut = convertUnit(unitCat, Number(unitVal.replace(',', '.')) || 0, unitFrom, unitTo);

  // SVG paths for projectile
  const maxX = Math.max(10, proj.range * 1.08);
  const maxY = Math.max(5, proj.maxHeight * 1.18);
  const curProjPt =
    proj.points.find((p) => p.t >= projTime) ?? proj.points[proj.points.length - 1] ?? { t: 0, x: 0, y: 0, vx: 0, vy: 0 };

  const curPendPt = pend.points[pendStep % pend.points.length] ?? pend.points[0];
  const eMax = Math.max(0.01, ...pend.points.map((p) => p.eTot));

  const Wrap = compact ? 'div' : 'section';
  return (
    <Wrap className={compact ? 'phy-tool compact' : 'panel phy-tool'}>
      {!compact && (
        <div className="panel-head">
          <div>
            <h2>Physik-Labor &amp; Simulationen</h2>
            <p className="muted small">Interaktive Experimente in Echtzeit plus Formel-Umsteller &amp; SI-Einheiten – 100 % offline.</p>
          </div>
        </div>
      )}

      <div className="seg" role="tablist" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        {[
          ['projectile', 'Schiefer Wurf'],
          ['pendulum', 'Pendel & Energie'],
          ['waves', 'Wellen & Interferenz'],
          ['optics', 'Strahlenoptik'],
          ['formulas', 'Formeln & Einheiten'],
        ].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id as PhysicsLabTab)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'projectile' && (
        <div className="phy-split">
          <div className="phy-canvas-wrap">
            <svg viewBox="0 0 600 280" className="phy-svg" aria-label="Flugbahn Schiefer Wurf">
              <line x1="32" y1="248" x2="584" y2="248" stroke="var(--line-strong)" strokeWidth="2" />
              <line x1="32" y1="20" x2="32" y2="248" stroke="var(--line-strong)" strokeWidth="1.5" />
              <path
                d={proj.points
                  .map((p, idx) => {
                    const sx = 32 + (p.x / maxX) * 536;
                    const sy = 248 - (p.y / maxY) * 212;
                    return `${idx === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
              {(() => {
                const bx = 32 + (curProjPt.x / maxX) * 536;
                const by = 248 - (curProjPt.y / maxY) * 212;
                return (
                  <>
                    <line
                      x1={bx}
                      y1={by}
                      x2={bx + Math.max(-45, Math.min(45, curProjPt.vx * 1.4))}
                      y2={by - Math.max(-45, Math.min(45, curProjPt.vy * 1.4))}
                      stroke="#f59e0b"
                      strokeWidth="2.5"
                    />
                    <circle cx={bx} cy={by} r="7" fill="var(--primary)" stroke="#fff" strokeWidth="2" />
                  </>
                );
              })()}
              <text x="580" y="266" textAnchor="end" fill="var(--muted)" fontSize="11">
                Weite: {maxX.toFixed(0)} m
              </text>
              <text x="38" y="28" fill="var(--muted)" fontSize="11">
                Höhe: {maxY.toFixed(0)} m
              </text>
            </svg>
            <div className="phy-metrics">
              <div className="phy-metric"><small>Wurfweite</small><b>{proj.range.toFixed(2)} m</b></div>
              <div className="phy-metric"><small>Max. Höhe</small><b>{proj.maxHeight.toFixed(2)} m</b></div>
              <div className="phy-metric"><small>Flugdauer</small><b>{proj.flightTime.toFixed(2)} s</b></div>
              <div className="phy-metric"><small>Aufprall v</small><b>{proj.impactSpeed.toFixed(2)} m/s</b></div>
            </div>
            <div className="row-gap" style={{ marginTop: 8 }}>
              <SaveCardButton
                compact
                front={`Schiefer Wurf (v₀ = ${v0} m/s, α = ${angle}°, h₀ = ${h0} m, g = ${gPreset} m/s²)`}
                back={`Wurfweite: ${proj.range.toFixed(2)} m · Max. Höhe: ${proj.maxHeight.toFixed(2)} m · Flugdauer: ${proj.flightTime.toFixed(2)} s · Aufprall v = ${proj.impactSpeed.toFixed(2)} m/s`}
              />
            </div>
          </div>

          <div className="phy-controls">
            <div className="row-gap">
              <button
                type="button"
                className="btn outline sm"
                onClick={() => {
                  if (projTime >= proj.flightTime) setProjTime(0);
                  setProjPlaying((p) => !p);
                }}
              >
                {projPlaying ? <IconPause size={14} /> : <IconPlay size={14} />} {projPlaying ? 'Pause' : 'Abwerfen'}
              </button>
              <button type="button" className="btn ghost sm" onClick={() => (setProjPlaying(false), setProjTime(0))}>
                <IconRefresh size={14} /> Reset
              </button>
            </div>
            <label className="field-label">Abwurfgeschwindigkeit: {v0} m/s</label>
            <input type="range" min={5} max={50} value={v0} onChange={(e) => setV0(Number(e.target.value))} />
            <label className="field-label">Winkel: {angle}°</label>
            <input type="range" min={5} max={85} value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
            <label className="field-label">Starthöhe: {h0} m</label>
            <input type="range" min={0} max={30} value={h0} onChange={(e) => setH0(Number(e.target.value))} />
            <label className="field-label">Luftwiderstand: {drag.toFixed(2)}</label>
            <input type="range" min={0} max={0.05} step={0.005} value={drag} onChange={(e) => setDrag(Number(e.target.value))} />
            <label className="field-label">Gravitation</label>
            <select className="input sm" value={gPreset} onChange={(e) => setGPreset(Number(e.target.value))}>
              {GRAVITY_PRESETS.map((gp) => (
                <option key={gp.id} value={gp.g}>{gp.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {tab === 'pendulum' && (
        <div className="phy-split">
          <div className="phy-canvas-wrap">
            <svg viewBox="0 0 600 260" className="phy-svg" aria-label="Pendel Simulation">
              {pendMode === 'string' ? (
                (() => {
                  const pivotX = 160;
                  const pivotY = 24;
                  const pxLen = 80 + pendLength * 45;
                  const bx = pivotX + pxLen * Math.sin(curPendPt.x);
                  const by = pivotY + pxLen * Math.cos(curPendPt.x);
                  return (
                    <>
                      <line x1="100" y1={pivotY} x2="220" y2={pivotY} stroke="var(--line-strong)" strokeWidth="4" />
                      <line x1={pivotX} y1={pivotY} x2={bx} y2={by} stroke="var(--ink)" strokeWidth="2.5" />
                      <circle cx={bx} cy={by} r={10 + pendMass * 3} fill="var(--primary)" />
                    </>
                  );
                })()
              ) : (
                (() => {
                  const eqY = 135;
                  const bobY = eqY + curPendPt.x * 75;
                  return (
                    <>
                      <line x1="100" y1="24" x2="220" y2="24" stroke="var(--line-strong)" strokeWidth="4" />
                      <line x1="160" y1="24" x2="160" y2={bobY} stroke="var(--primary)" strokeWidth="3" strokeDasharray="6 4" />
                      <rect x="136" y={bobY} width="48" height="28" rx="6" fill="var(--primary)" />
                    </>
                  );
                })()
              )}
              {/* Energy bars */}
              <text x="330" y="34" fontSize="12" fill="var(--muted)">E_kin</text>
              <rect x="330" y="42" width={Math.min(240, (curPendPt.eKin / eMax) * 240)} height="18" rx="4" fill="#3b82f6" />
              <text x="330" y="84" fontSize="12" fill="var(--muted)">E_pot</text>
              <rect x="330" y="92" width={Math.min(240, (curPendPt.ePot / eMax) * 240)} height="18" rx="4" fill="#10b981" />
              <text x="330" y="134" fontSize="12" fill="var(--muted)">
                Periodendauer T ≈ {pend.period.toFixed(2)} s · E_ges = {curPendPt.eTot.toFixed(2)} J
              </text>
              {/* Trace */}
              <path
                d={pend.points
                  .filter((_, idx) => idx % 2 === 0)
                  .map((p, i) => {
                    const sx = 330 + (p.t / 10) * 240;
                    const amp = pendMode === 'string' ? Math.max(0.1, (pendDisp * Math.PI) / 180) : Math.max(0.1, pendDisp / 30);
                    const sy = 205 - (p.x / amp) * 40;
                    return `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="var(--c3)"
                strokeWidth="2"
              />
            </svg>
            <div className="row-gap" style={{ marginTop: 8 }}>
              <SaveCardButton
                compact
                front={`${pendMode === 'string' ? `Fadenpendel (L = ${pendLength.toFixed(2)} m)` : `Federpendel (k = ${pendK} N/m, m = ${pendMass.toFixed(1)} kg)`} – Periodendauer T?`}
                back={`T ≈ ${pend.period.toFixed(2)} s · E_ges = ${curPendPt.eTot.toFixed(2)} J (${pendMode === 'string' ? 'T = 2π·√(L/g)' : 'T = 2π·√(m/k)'})`}
              />
            </div>
          </div>
          <div className="phy-controls">
            <div className="seg compact">
              <button type="button" className={pendMode === 'string' ? 'on' : ''} onClick={() => setPendMode('string')}>Fadenpendel</button>
              <button type="button" className={pendMode === 'spring' ? 'on' : ''} onClick={() => setPendMode('spring')}>Federpendel</button>
            </div>
            <button type="button" className="btn outline sm" onClick={() => setPendPlay((v) => !v)}>
              {pendPlay ? <IconPause size={14} /> : <IconPlay size={14} />} {pendPlay ? 'Pause' : 'Start'}
            </button>
            {pendMode === 'string' ? (
              <>
                <label className="field-label">Seillänge L: {pendLength.toFixed(2)} m</label>
                <input type="range" min={0.4} max={2.5} step={0.1} value={pendLength} onChange={(e) => setPendLength(Number(e.target.value))} />
              </>
            ) : (
              <>
                <label className="field-label">Federhärte k: {pendK} N/m</label>
                <input type="range" min={5} max={60} value={pendK} onChange={(e) => setPendK(Number(e.target.value))} />
              </>
            )}
            <label className="field-label">Masse m: {pendMass.toFixed(1)} kg</label>
            <input type="range" min={0.2} max={5} step={0.2} value={pendMass} onChange={(e) => setPendMass(Number(e.target.value))} />
            <label className="field-label">Startauslenkung: {pendDisp}°</label>
            <input type="range" min={5} max={45} value={pendDisp} onChange={(e) => setPendDisp(Number(e.target.value))} />
            <label className="field-label">Dämpfung: {pendDamp.toFixed(2)}</label>
            <input type="range" min={0} max={0.4} step={0.02} value={pendDamp} onChange={(e) => setPendDamp(Number(e.target.value))} />
          </div>
        </div>
      )}

      {tab === 'waves' && (
        <div className="phy-split">
          <div className="phy-canvas-wrap">
            <svg viewBox="0 0 600 240" className="phy-svg" aria-label="Wellenüberlagerung">
              <line x1="20" y1="120" x2="580" y2="120" stroke="var(--line)" strokeWidth="1" />
              {[
                { arr: waves.y1, color: '#60a5fa', dash: '4 3', w: 1.6 },
                { arr: waves.y2, color: '#f59e0b', dash: '4 3', w: 1.6 },
                { arr: waves.sum, color: 'var(--primary)', dash: '', w: 3 },
              ].map((cfg, k) => (
                <path
                  key={k}
                  d={waves.xs
                    .map((x, i) => {
                      const sx = 20 + (x / 10) * 560;
                      const sy = 120 - cfg.arr[i] * 38;
                      return `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke={cfg.color}
                  strokeWidth={cfg.w}
                  strokeDasharray={cfg.dash || undefined}
                />
              ))}
            </svg>
            <div className="row-gap between" style={{ flexWrap: 'wrap', marginTop: 6 }}>
              <p className="muted small" style={{ margin: 0 }}>Blau: Welle 1 · Gelb: Welle 2 · Grün: Überlagerung (y₁ + y₂)</p>
              <SaveCardButton
                compact
                front={`Wellenüberlagerung (${standing ? 'Stehende Welle' : 'Interferenz'}, f₁ = ${f1.toFixed(1)} Hz, f₂ = ${f2.toFixed(1)} Hz, Δφ = ${phi2}°)`}
                back={`Überlagerung nach Superpositionsprinzip: y(x,t) = y₁(x,t) + y₂(x,t) (A₁ = ${a1.toFixed(1)}, A₂ = ${a2.toFixed(1)})`}
              />
            </div>
          </div>
          <div className="phy-controls">
            <button type="button" className="btn outline sm" onClick={() => setWavePlay((p) => !p)}>
              {wavePlay ? <IconPause size={14} /> : <IconPlay size={14} />} {wavePlay ? 'Pause' : 'Start'}
            </button>
            <label className="check-row">
              <input type="checkbox" checked={standing} onChange={(e) => setStanding(e.target.checked)} />
              <span>Stehende Welle (gegenläufig)</span>
            </label>
            <label className="field-label">Amplitude 1: {a1.toFixed(1)} · f₁: {f1.toFixed(1)} Hz</label>
            <input type="range" min={0} max={2} step={0.1} value={a1} onChange={(e) => setA1(Number(e.target.value))} />
            <input type="range" min={0.4} max={3} step={0.1} value={f1} onChange={(e) => setF1(Number(e.target.value))} />
            <label className="field-label">Amplitude 2: {a2.toFixed(1)} · f₂: {f2.toFixed(1)} Hz</label>
            <input type="range" min={0} max={2} step={0.1} value={a2} onChange={(e) => setA2(Number(e.target.value))} />
            <input type="range" min={0.4} max={3} step={0.1} value={f2} onChange={(e) => setF2(Number(e.target.value))} />
            <label className="field-label">Phasenverschiebung φ₂: {phi2}°</label>
            <input type="range" min={0} max={360} step={15} value={phi2} onChange={(e) => setPhi2(Number(e.target.value))} />
          </div>
        </div>
      )}

      {tab === 'optics' && (
        <div className="phy-split">
          <div className="phy-canvas-wrap">
            <svg viewBox="0 0 600 240" className="phy-svg" aria-label="Strahlenoptik dünne Linse">
              <line x1="16" y1="120" x2="584" y2="120" stroke="var(--line-strong)" strokeWidth="1.5" />
              {/* Lens at x=300 */}
              <ellipse cx="300" cy="120" rx="8" ry="84" fill="color-mix(in srgb, var(--c2) 22%, transparent)" stroke="var(--c2)" strokeWidth="2" />
              {/* Focal markers */}
              <circle cx={300 - focal * 1.4} cy="120" r="3.5" fill="var(--ink)" />
              <circle cx={300 + focal * 1.4} cy="120" r="3.5" fill="var(--ink)" />
              {/* Object */}
              {(() => {
                const ox = 300 - objG * 1.4;
                const oy = 120 - objH;
                const b = lens.b;
                const ix = b !== null ? 300 + b * 1.4 : 580;
                const iy = lens.imgH !== null ? 120 - lens.imgH : 120;
                return (
                  <>
                    <line x1={ox} y1="120" x2={ox} y2={oy} stroke="var(--primary)" strokeWidth="3.5" />
                    <circle cx={ox} cy={oy} r="4" fill="var(--primary)" />
                    {/* Parallel + center ray */}
                    <line x1={ox} y1={oy} x2="300" y2={oy} stroke="#f59e0b" strokeWidth="1.5" />
                    <line x1="300" y1={oy} x2={ix} y2={iy} stroke="#f59e0b" strokeWidth="1.5" />
                    <line x1={ox} y1={oy} x2={ix} y2={iy} stroke="#60a5fa" strokeWidth="1.5" />
                    {b !== null && <line x1={ix} y1="120" x2={ix} y2={iy} stroke="var(--c3)" strokeWidth="3.5" />}
                  </>
                );
              })()}
            </svg>
            <div className="phy-metrics">
              <div className="phy-metric"><small>Bildweite b</small><b>{lens.b !== null ? `${lens.b.toFixed(1)} cm` : '∞ (Brennpunkt)'}</b></div>
              <div className="phy-metric"><small>Maßstab β</small><b>{lens.magnification !== null ? lens.magnification.toFixed(2) : '–'}</b></div>
              <div className="phy-metric"><small>Bildart</small><b>{lens.b === null ? 'Kein Bild' : `${lens.real ? 'Reell' : 'Virtuell'}, ${lens.inverted ? 'umgekehrt' : 'aufrecht'}`}</b></div>
            </div>
            <div className="row-gap" style={{ marginTop: 8 }}>
              <SaveCardButton
                compact
                front={`Dünne Linse (f = ${focal} cm, g = ${objG} cm) – Bildweite & Bildart?`}
                back={`1/f = 1/g + 1/b → b = ${lens.b !== null ? `${lens.b.toFixed(1)} cm` : '∞ (Brennpunkt)'} · β = ${lens.magnification !== null ? lens.magnification.toFixed(2) : '–'} · ${lens.b === null ? 'Kein Bild' : `${lens.real ? 'Reell' : 'Virtuell'}, ${lens.inverted ? 'umgekehrt' : 'aufrecht'}`}`}
              />
            </div>
          </div>
          <div className="phy-controls">
            <label className="field-label">Brennweite f: {focal} cm</label>
            <input type="range" min={-80} max={100} step={5} value={focal} onChange={(e) => setFocal(Number(e.target.value) || 10)} />
            <label className="field-label">Gegenstandsweite g: {objG} cm</label>
            <input type="range" min={15} max={180} step={5} value={objG} onChange={(e) => setObjG(Number(e.target.value))} />
            <label className="field-label">Gegenstandshöhe G: {objH} px</label>
            <input type="range" min={10} max={60} step={2} value={objH} onChange={(e) => setObjH(Number(e.target.value))} />
          </div>
        </div>
      )}

      {tab === 'formulas' && (
        <div className="phy-formulas-grid">
          <div className="phy-box">
            <h3>Formel-Umsteller</h3>
            <select
              className="input sm"
              value={formulaId}
              onChange={(e) => {
                setFormulaId(e.target.value);
                setVarInputs({});
              }}
            >
              {PHYSICS_FORMULAS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.cat}: {f.title} ({f.equation})
                </option>
              ))}
            </select>
            <p className="muted small" style={{ margin: '8px 0' }}>
              Gib genau {curFormula.vars.length - 1} Größen ein – das fehlende Feld wird automatisch berechnet:
            </p>
            <div className="form-grid">
              {curFormula.vars.map((v) => (
                <div key={v.sym}>
                  <label className="field-label">{v.label} ({v.sym}) [{v.unit}]</label>
                  <input
                    className="input sm"
                    placeholder="Leer = gesucht"
                    value={varInputs[v.sym] ?? ''}
                    onChange={(e) => setVarInputs((prev) => ({ ...prev, [v.sym]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
            {formulaSolved && (
              <div className="form-ok row-gap between" style={{ marginTop: 10, flexWrap: 'wrap' }}>
                <span>
                  <b>{formulaSolved.target} = {Number(formulaSolved.value.toPrecision(5))}</b>{' '}
                  <small>({formulaSolved.note})</small>
                </span>
                <SaveCardButton
                  compact
                  front={`${curFormula.title} (${curFormula.equation}) – gesucht: ${formulaSolved.target}`}
                  back={`${formulaSolved.target} = ${Number(formulaSolved.value.toPrecision(5))} (${formulaSolved.note})`}
                />
              </div>
            )}
          </div>

          <div className="phy-box">
            <h3>SI-Einheiten-Umrechner</h3>
            <select
              className="input sm"
              value={unitCat}
              onChange={(e) => {
                const cat = e.target.value;
                setUnitCat(cat);
                const ks = cat === 'Temperatur' ? ['°C', 'K', '°F'] : Object.keys(UNIT_CATEGORIES[cat].units);
                setUnitFrom(ks[0]);
                setUnitTo(ks[1] ?? ks[0]);
              }}
            >
              {[...Object.keys(UNIT_CATEGORIES), 'Temperatur'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <div className="input-row" style={{ marginTop: 10 }}>
              <input className="input sm" value={unitVal} onChange={(e) => setUnitVal(e.target.value)} aria-label="Wert" />
              <select className="input sm" value={unitFrom} onChange={(e) => setUnitFrom(e.target.value)}>
                {unitKeys.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
              <span>→</span>
              <select className="input sm" value={unitTo} onChange={(e) => setUnitTo(e.target.value)}>
                {unitKeys.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div className="form-ok" style={{ marginTop: 10 }}>
              <b>{Number(unitOut.toPrecision(6))} {unitTo}</b>
            </div>
          </div>
        </div>
      )}
    </Wrap>
  );
}
