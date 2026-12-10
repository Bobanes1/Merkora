import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  balanceEquation,
  titrationCurve,
} from '../lib/chemistryLab';
import {
  createMissionNetworkState,
  evalPhysicsMissionValue,
  markMissionSolved,
  MISSION_KIND_META,
  verifyChemistryMission,
  verifyLogicMission,
  verifyModel3DMission,
  verifyMusicMission,
  verifyNetworkMission,
  verifyPhysicsMission,
  type LabMissionSpec,
  type MissionCheckOutcome,
} from '../lib/labMissions';
import { buildTruthTable, type LogicCircuit, type LogicNodeKind } from '../lib/logicSim';
import { findModel3D, MODELS_3D } from '../lib/models3d';
import { simulateNetworkAction, type NetActionKind, type NetLink, type NetNode } from '../lib/netTopology';
import { simulatePendulum, simulateProjectile, thinLensSolve } from '../lib/physicsSim';
import { addCards, addXp, useStore } from '../lib/store';
import { playUi } from '../lib/uiSound';
import { notify } from '../lib/undo';
import { CardContent } from './CardContent';
import { IconCheck, IconPlay, IconRefresh, IconSparkle } from './Icons';

const LazyThreeViewport = lazy(() => import('./tools/Three3DViewport'));

type Props = {
  spec: LabMissionSpec;
  compact?: boolean;
  onSolved?: (attempts: number, usedHint: boolean) => void;
};

const PIANO_KEYS: { note: string; label: string; black?: boolean; freq: number }[] = [
  { note: 'C4', label: 'C', freq: 261.63 },
  { note: 'C#4', label: 'C#', black: true, freq: 277.18 },
  { note: 'D4', label: 'D', freq: 293.66 },
  { note: 'D#4', label: 'D#', black: true, freq: 311.13 },
  { note: 'E4', label: 'E', freq: 329.63 },
  { note: 'F4', label: 'F', freq: 349.23 },
  { note: 'F#4', label: 'F#', black: true, freq: 369.99 },
  { note: 'G4', label: 'G', freq: 392.0 },
  { note: 'G#4', label: 'G#', black: true, freq: 415.3 },
  { note: 'A4', label: 'A', freq: 440.0 },
  { note: 'A#4', label: 'A#', black: true, freq: 466.16 },
  { note: 'B4', label: 'H', freq: 493.88 },
  { note: 'C5', label: 'C5', freq: 523.25 },
];

function playTone(freq: number, delaySec = 0, dur = 0.42) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const t0 = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    osc2.frequency.setValueAtTime(freq * 2, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc2.start(t0);
    osc.stop(t0 + dur + 0.05);
    osc2.stop(t0 + dur + 0.05);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, (delaySec + dur + 0.2) * 1000);
  } catch {
    // Web Audio may be blocked without gesture
  }
}

function phColor(ph: number): string {
  if (ph < 3) return '#ef4444';
  if (ph < 5.5) return '#f59e0b';
  if (ph < 8.5) return '#10b981';
  if (ph < 10.5) return '#3b82f6';
  return '#8b5cf6';
}

export function LabMissionRunner({ spec, compact = false, onSolved }: Props) {
  const allDecks = useStore((s) => s.data.decks);
  const decks = useMemo(() => allDecks.filter((d) => !d.archived), [allDecks]);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [outcome, setOutcome] = useState<MissionCheckOutcome | null>(null);
  const [solvedNow, setSolvedNow] = useState(false);
  const [deckPickOpen, setDeckPickOpen] = useState(false);
  const [pickedDeckId, setPickedDeckId] = useState(decks[0]?.id ?? '');
  const solvedEmittedRef = useRef(false);

  // ---- Engine-specific states ----
  // Network
  const [netNodes, setNetNodes] = useState<NetNode[]>(() =>
    spec.kind === 'network' ? createMissionNetworkState(spec).nodes : [],
  );
  const [netLinks, setNetLinks] = useState<NetLink[]>(() =>
    spec.kind === 'network' ? createMissionNetworkState(spec).links : [],
  );
  const [netTrace, setNetTrace] = useState<string>('');

  // Physics
  const [physVals, setPhysVals] = useState<Record<string, number>>(() => {
    if (spec.kind !== 'physics') return {};
    return Object.fromEntries(spec.controls.map((c) => [c.key, c.initial]));
  });

  // Chemistry
  const balancedSpec = useMemo(
    () => (spec.kind === 'chemistry' && spec.mode === 'balance' && spec.equation ? balanceEquation(spec.equation) : null),
    [spec],
  );
  const [chemCoeffs, setChemCoeffs] = useState<number[]>(() => {
    if (!balancedSpec) return [];
    return new Array(balancedSpec.reactants.length + balancedSpec.products.length).fill(1);
  });
  const [baseVolMl, setBaseVolMl] = useState(0);

  // Logic
  const [logicGates, setLogicGates] = useState<LogicNodeKind[]>(() =>
    spec.kind === 'logic' ? (spec.singleGateOnly ? [spec.gateChoices[0] ?? 'AND'] : [spec.gateChoices[0] ?? 'XOR', spec.gateChoices[0] ?? 'AND']) : [],
  );

  // 3D Model
  const [foundHotspots, setFoundHotspots] = useState<string[]>([]);
  const [activeSpot, setActiveSpot] = useState<string | null>(null);
  const [clip3D, setClip3D] = useState(0);
  const [webglOk, setWebglOk] = useState(true);

  // Music
  const [musicNotes, setMusicNotes] = useState<string[]>([]);

  // Reset all engine state whenever `spec.id` switches
  useEffect(() => {
    setAttempts(0);
    setShowHint(false);
    setOutcome(null);
    setSolvedNow(false);
    setNetTrace('');
    solvedEmittedRef.current = false;
    if (spec.kind === 'network') {
      const st = createMissionNetworkState(spec);
      setNetNodes(st.nodes);
      setNetLinks(st.links);
    } else if (spec.kind === 'physics') {
      setPhysVals(Object.fromEntries(spec.controls.map((c) => [c.key, c.initial])));
    } else if (spec.kind === 'chemistry') {
      if (spec.mode === 'balance' && spec.equation) {
        const eq = balanceEquation(spec.equation);
        setChemCoeffs(new Array(eq.reactants.length + eq.products.length).fill(1));
      } else {
        setBaseVolMl(0);
      }
    } else if (spec.kind === 'logic') {
      setLogicGates(
        spec.singleGateOnly
          ? [spec.gateChoices[0] ?? 'AND']
          : [spec.gateChoices[0] ?? 'XOR', spec.gateChoices[1] ?? spec.gateChoices[0] ?? 'AND'],
      );
    } else if (spec.kind === 'model3d') {
      setFoundHotspots([]);
      setActiveSpot(null);
      setClip3D(0);
    } else if (spec.kind === 'music') {
      setMusicNotes([]);
    }
  }, [spec]);

  const resetCurrent = () => {
    setOutcome(null);
    setNetTrace('');
    if (spec.kind === 'network') {
      const st = createMissionNetworkState(spec);
      setNetNodes(st.nodes);
      setNetLinks(st.links);
    } else if (spec.kind === 'physics') {
      setPhysVals(Object.fromEntries(spec.controls.map((c) => [c.key, c.initial])));
    } else if (spec.kind === 'chemistry') {
      if (balancedSpec) {
        setChemCoeffs(new Array(balancedSpec.reactants.length + balancedSpec.products.length).fill(1));
      } else {
        setBaseVolMl(0);
      }
    } else if (spec.kind === 'logic') {
      setLogicGates(
        spec.singleGateOnly
          ? [spec.gateChoices[0] ?? 'AND']
          : [spec.gateChoices[0] ?? 'XOR', spec.gateChoices[1] ?? spec.gateChoices[0] ?? 'AND'],
      );
    } else if (spec.kind === 'model3d') {
      setFoundHotspots([]);
      setActiveSpot(null);
      setClip3D(0);
    } else if (spec.kind === 'music') {
      setMusicNotes([]);
    }
  };

  const runCheck = () => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    let res: MissionCheckOutcome;
    if (spec.kind === 'network') {
      res = verifyNetworkMission(spec, netNodes, netLinks);
    } else if (spec.kind === 'physics') {
      res = verifyPhysicsMission(spec, physVals);
    } else if (spec.kind === 'chemistry') {
      res = verifyChemistryMission(spec, { coeffs: chemCoeffs, baseVolumeMl: baseVolMl });
    } else if (spec.kind === 'logic') {
      res = verifyLogicMission(spec, logicGates);
    } else if (spec.kind === 'model3d') {
      res = verifyModel3DMission(spec, foundHotspots, clip3D);
    } else {
      res = verifyMusicMission(spec, musicNotes);
    }
    setOutcome(res);
    if (res.passed) {
      playUi('level');
      if (!solvedEmittedRef.current) {
        solvedEmittedRef.current = true;
        setSolvedNow(true);
        markMissionSolved(spec.id);
        addXp(25);
        onSolved?.(nextAttempts, showHint);
      }
    } else {
      playUi('tick');
    }
  };

  const saveAsActionCard = () => {
    const deckId = pickedDeckId || decks[0]?.id;
    if (!deckId) {
      notify('Lege zuerst ein Kartendeck an, um Action-Cards zu speichern.');
      return;
    }
    addCards(deckId, [
      {
        front: `Praxis-Mission: ${spec.title}`,
        back: `${spec.brief}\n\nTipp: ${spec.hint}`,
        tags: ['praxis', spec.kind],
        action: { type: 'mission', missionId: spec.id },
      },
    ]);
    setDeckPickOpen(false);
    notify('Als FSRS Action-Card ins Deck gespeichert!');
  };

  // ---- Derived visual computations ----
  const modelDef = useMemo(
    () => (spec.kind === 'model3d' ? findModel3D(spec.modelId) ?? MODELS_3D[0] : null),
    [spec],
  );
  const modelScene = useMemo(
    () => (modelDef && spec.kind === 'model3d' ? modelDef.build(0, spec.variantId) : null),
    [modelDef, spec],
  );

  const physSimRender = useMemo(() => {
    if (spec.kind !== 'physics') return null;
    const measured = evalPhysicsMissionValue(spec, physVals);
    if (spec.mode === 'projectile') {
      const sim = simulateProjectile({
        v0: physVals.v0 ?? 10,
        angleDeg: physVals.angleDeg ?? 45,
        g: spec.paramsFixed.g ?? 9.81,
        h0: spec.paramsFixed.h0 ?? 0,
        drag: spec.paramsFixed.drag ?? 0,
      });
      return { measured, kind: 'projectile' as const, points: sim.points, maxH: sim.maxHeight, range: sim.range };
    }
    if (spec.mode === 'lens') {
      const res = thinLensSolve({
        f: spec.paramsFixed.f ?? 20,
        g: physVals.g ?? 40,
        objH: spec.paramsFixed.objH ?? 10,
      });
      return { measured, kind: 'lens' as const, f: spec.paramsFixed.f ?? 20, g: physVals.g ?? 40, res };
    }
    const pend = simulatePendulum({
      mode: 'spring',
      k: physVals.k ?? 20,
      mass: spec.paramsFixed.mass ?? 1,
      initialDisp: spec.paramsFixed.initialDisp ?? 0.4,
      duration: 3,
    });
    return { measured, kind: 'pendulum' as const, points: pend.points, period: pend.period };
  }, [spec, physVals]);

  const titrCurve = useMemo(() => {
    if (spec.kind !== 'chemistry' || spec.mode !== 'titration') return null;
    return titrationCurve({
      strongAcid: spec.strongAcid ?? true,
      cAcid: spec.cAcid ?? 0.1,
      vAcidMl: spec.vAcidMl ?? 25,
      cBase: spec.cBase ?? 0.1,
      maxBaseMl: 50,
      steps: 100,
    });
  }, [spec]);

  const currentPh = useMemo(() => {
    if (!titrCurve) return 7;
    const nearest = titrCurve.points.reduce((best, p) =>
      Math.abs(p.vMl - baseVolMl) < Math.abs(best.vMl - baseVolMl) ? p : best,
    );
    return nearest.pH;
  }, [titrCurve, baseVolMl]);

  const logicPreviewTable = useMemo(() => {
    if (spec.kind !== 'logic') return null;
    const g1 = logicGates[0] ?? 'AND';
    const g2 = logicGates[1] ?? 'AND';
    const circuit: LogicCircuit = spec.singleGateOnly
      ? {
          id: spec.id,
          name: spec.title,
          description: spec.brief,
          nodes: [
            { id: 'inA', kind: 'INPUT', label: 'A', x: 40, y: 40, state: 0 },
            { id: 'inB', kind: 'INPUT', label: 'B', x: 40, y: 120, state: 0 },
            { id: 'g1', kind: g1, x: 190, y: 80 },
            { id: 'out0', kind: 'LED', label: spec.outNames[0], x: 340, y: 80 },
          ],
          wires: [
            { id: 'w1', fromId: 'inA', fromPort: 0, toId: 'g1', toPort: 0 },
            { id: 'w2', fromId: 'inB', fromPort: 0, toId: 'g1', toPort: 1 },
            { id: 'w3', fromId: 'g1', fromPort: 0, toId: 'out0', toPort: 0 },
          ],
        }
      : {
          id: spec.id,
          name: spec.title,
          description: spec.brief,
          nodes: [
            { id: 'inA', kind: 'INPUT', label: 'A', x: 40, y: 40, state: 0 },
            { id: 'inB', kind: 'INPUT', label: 'B', x: 40, y: 140, state: 0 },
            { id: 'g1', kind: g1, x: 190, y: 40 },
            { id: 'g2', kind: g2, x: 190, y: 140 },
            { id: 'out0', kind: 'LED', label: spec.outNames[0], x: 350, y: 40 },
            { id: 'out1', kind: 'LED', label: spec.outNames[1] ?? 'OUT2', x: 350, y: 140 },
          ],
          wires: [
            { id: 'w1', fromId: 'inA', fromPort: 0, toId: 'g1', toPort: 0 },
            { id: 'w2', fromId: 'inB', fromPort: 0, toId: 'g1', toPort: 1 },
            { id: 'w3', fromId: 'inA', fromPort: 0, toId: 'g2', toPort: 0 },
            { id: 'w4', fromId: 'inB', fromPort: 0, toId: 'g2', toPort: 1 },
            { id: 'w5', fromId: 'g1', fromPort: 0, toId: 'out0', toPort: 0 },
            { id: 'w6', fromId: 'g2', fromPort: 0, toId: 'out1', toPort: 0 },
          ],
        };
    return buildTruthTable(circuit);
  }, [spec, logicGates]);

  const kindMeta = MISSION_KIND_META[spec.kind];

  const runPacketProbe = (action: NetActionKind, from: string, to?: string) => {
    const res = simulateNetworkAction(netNodes, netLinks, action, from, to);
    setNetTrace(`${action.toUpperCase()}: ${res.summary}`);
    playUi('tick');
  };

  const toggleFirewallPort = (port: number) => {
    setNetNodes((prev) =>
      prev.map((n) => {
        if (n.kind !== 'firewall') return n;
        const cur = new Set(n.blockedPorts ?? []);
        if (cur.has(port)) cur.delete(port);
        else cur.add(port);
        return { ...n, blockedPorts: [...cur] };
      }),
    );
  };

  const toggleLink = (id: string) => {
    setNetLinks((prev) => prev.map((l) => (l.id === id ? { ...l, active: !l.active } : l)));
  };

  const toggleNodeOnline = (id: string) => {
    setNetNodes((prev) => prev.map((n) => (n.id === id ? { ...n, online: !n.online } : n)));
  };

  const recordSpot = (spotId: string) => {
    setActiveSpot(spotId);
    setFoundHotspots((prev) => (prev.includes(spotId) ? prev : [...prev, spotId]));
    playUi('tick');
  };

  const fwNode = netNodes.find((n) => n.kind === 'firewall');

  return (
    <div
      className={`mission-runner ${compact ? 'is-compact' : ''} ${solvedNow ? 'is-solved' : ''}`}
      style={{ '--mr-c': kindMeta.colorVar } as CSSProperties}
    >
      <div className="mr-head" style={{ position: 'relative' }}>
        {solvedNow && (
          <span key={`xp-${spec.id}`} className="xp-float-pop mr-xp-pop" aria-hidden="true">
            +25 XP · Mission gelöst!
          </span>
        )}
        <div className="min0">
          <div className="mr-badges">
            <span className="mr-badge-kind">{kindMeta.label}</span>
            <span className="mr-badge-diff">{spec.difficulty}</span>
            {solvedNow && <span className="mr-badge-solved">Gelöst · +25 XP</span>}
          </div>
          <h3 className="mr-title">{spec.title}</h3>
        </div>
        {!compact && decks.length > 0 && (
          <div className="mr-save-wrap">
            <button type="button" className="btn outline sm" onClick={() => setDeckPickOpen((v) => !v)}>
              <IconSparkle size={13} /> Als Action-Card
            </button>
            {deckPickOpen && (
              <div className="mr-save-pop">
                <label className="small muted" htmlFor={`mr-deck-${spec.id}`}>Zieldeck</label>
                <select
                  id={`mr-deck-${spec.id}`}
                  className="input sm"
                  value={pickedDeckId || decks[0]?.id}
                  onChange={(e) => setPickedDeckId(e.target.value)}
                >
                  {decks.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <button type="button" className="btn sm" onClick={saveAsActionCard}>
                  Speichern
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <CardContent text={spec.brief} className="mr-brief" />

      {/* ==================== ENGINE INTERACTION STAGE ==================== */}
      <div className="mr-stage">
        {spec.kind === 'network' && (
          <div className="mr-net">
            <svg viewBox="0 0 560 220" className="mr-net-svg" role="img" aria-label="Interaktiver Netzplan">
              {netLinks.map((l) => {
                const a = netNodes.find((n) => n.id === l.from);
                const b = netNodes.find((n) => n.id === l.to);
                if (!a || !b) return null;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g key={l.id} onClick={() => toggleLink(l.id)} className="mr-net-link">
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={l.active ? 'var(--c1)' : '#ef4444'}
                      strokeWidth={l.active ? 3.5 : 3}
                      strokeDasharray={l.active ? undefined : '7 5'}
                    />
                    <rect x={mx - 24} y={my - 10} width={48} height={20} rx={10} fill="var(--surface)" stroke={l.active ? 'var(--c1)' : '#ef4444'} strokeWidth={1.2} />
                    <text x={mx} y={my + 4} textAnchor="middle" fontSize={10} fill="var(--ink)">
                      {l.active ? `${l.latencyMs}ms` : 'GETRENNT'}
                    </text>
                  </g>
                );
              })}
              {netNodes.map((n) => (
                <g key={n.id} transform={`translate(${n.x},${n.y})`} onClick={() => toggleNodeOnline(n.id)} className="mr-net-node">
                  <rect
                    x={-34}
                    y={-22}
                    width={68}
                    height={44}
                    rx={12}
                    fill="var(--surface)"
                    stroke={n.online ? (n.kind === 'firewall' ? 'var(--c4)' : 'var(--c1)') : '#ef4444'}
                    strokeWidth={2}
                  />
                  <text y={-3} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">
                    {n.label.slice(0, 10)}
                  </text>
                  <text y={12} textAnchor="middle" fontSize={9} fill="var(--muted)">
                    {n.online ? n.ip : 'OFFLINE'}
                  </text>
                </g>
              ))}
            </svg>
            <div className="mr-net-controls">
              {fwNode && (
                <div className="mr-fw-box">
                  <span className="small muted">Firewall-Ports (anklicken = blockieren/freigeben):</span>
                  <div className="mr-chip-row">
                    {[22, 80, 443, 53].map((port) => {
                      const blocked = (fwNode.blockedPorts ?? []).includes(port);
                      return (
                        <button
                          key={port}
                          type="button"
                          className={`mr-port-btn ${blocked ? 'blocked' : 'open'}`}
                          onClick={() => toggleFirewallPort(port)}
                        >
                          Port {port} · {blocked ? 'BLOCKIERT' : 'OFFEN'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="mr-chip-row">
                <span className="small muted">Kabel im Plan anklicken zum Reparieren/Trennen · Paket testen:</span>
                {spec.checks.slice(0, 2).map((chk, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="btn outline sm"
                    onClick={() => runPacketProbe(chk.action, chk.from, chk.to)}
                  >
                    <IconPlay size={12} /> {chk.action.toUpperCase()} testen
                  </button>
                ))}
              </div>
              {netTrace && <div className="mr-trace">{netTrace}</div>}
            </div>
          </div>
        )}

        {spec.kind === 'physics' && physSimRender && (
          <div className="mr-phys">
            <div className="mr-phys-vis">
              {physSimRender.kind === 'projectile' && (
                <svg viewBox="0 0 400 150" className="mr-svg-plot" role="img" aria-label="Flugbahn-Vorschau">
                  <line x1="20" y1="130" x2="385" y2="130" stroke="var(--line)" strokeWidth="2" />
                  {(() => {
                    const maxX = Math.max(spec.targetValue * 1.3, physSimRender.range * 1.15, 20);
                    const maxY = Math.max(physSimRender.maxH * 1.25, 10);
                    const tx = 20 + (spec.targetValue / maxX) * 355;
                    const path = physSimRender.points
                      .map((p, i) => `${i === 0 ? 'M' : 'L'}${(20 + (p.x / maxX) * 355).toFixed(1)},${(130 - (p.y / maxY) * 108).toFixed(1)}`)
                      .join(' ');
                    return (
                      <>
                        <line x1={tx} y1="20" x2={tx} y2="130" stroke="var(--c4)" strokeDasharray="4 4" strokeWidth="1.5" />
                        <circle cx={tx} cy="130" r="5" fill="var(--c4)" />
                        <text x={tx} y="16" textAnchor="middle" fontSize="10" fill="var(--c4)">Ziel {spec.targetValue} {spec.unit}</text>
                        <path d={path} fill="none" stroke="var(--c1)" strokeWidth="2.8" />
                      </>
                    );
                  })()}
                </svg>
              )}
              {physSimRender.kind === 'lens' && (
                <svg viewBox="0 0 400 140" className="mr-svg-plot" role="img" aria-label="Linsen-Strahlengang">
                  <line x1="10" y1="70" x2="390" y2="70" stroke="var(--line)" strokeDasharray="4 4" />
                  <ellipse cx="200" cy="70" rx="7" ry="52" fill="rgba(59,130,246,0.22)" stroke="var(--c1)" strokeWidth="2" />
                  {(() => {
                    const gX = Math.max(25, 200 - Math.min(170, physSimRender.g * 2));
                    const bVal = physSimRender.res.b;
                    const bX = bVal && bVal > 0 ? Math.min(385, 200 + bVal * 1.5) : 340;
                    const imgH = Math.min(48, 22 * Math.abs(physSimRender.res.magnification ?? 1));
                    return (
                      <>
                        <line x1={gX} y1="70" x2={gX} y2="48" stroke="var(--c4)" strokeWidth="3" />
                        <polyline points={`${gX},48 200,48 ${bX},${70 + imgH}`} fill="none" stroke="var(--c1)" strokeWidth="1.6" />
                        <polyline points={`${gX},48 ${bX},${70 + imgH}`} fill="none" stroke="var(--c5)" strokeWidth="1.6" />
                        {bVal && bVal > 0 && <line x1={bX} y1="70" x2={bX} y2={70 + imgH} stroke="var(--c2)" strokeWidth="3" />}
                      </>
                    );
                  })()}
                </svg>
              )}
              {physSimRender.kind === 'pendulum' && (
                <svg viewBox="0 0 400 130" className="mr-svg-plot" role="img" aria-label="Federpendel-Schwingung">
                  <line x1="20" y1="65" x2="380" y2="65" stroke="var(--line)" strokeWidth="1.5" />
                  <path
                    d={physSimRender.points
                      .map((p, i) => `${i === 0 ? 'M' : 'L'}${(20 + (p.t / 3) * 360).toFixed(1)},${(65 - p.x * 110).toFixed(1)}`)
                      .join(' ')}
                    fill="none"
                    stroke="var(--c4)"
                    strokeWidth="2.5"
                  />
                </svg>
              )}
            </div>
            <div className="mr-readout-bar">
              <span>{spec.targetLabel}: <b>{Number.isFinite(physSimRender.measured) ? `${physSimRender.measured} ${spec.unit}` : 'Kein reelles Bild'}</b></span>
              <span className="muted">Ziel: {spec.targetValue} {spec.unit} (±{spec.tolerance})</span>
            </div>
            <div className="mr-sliders">
              {spec.controls.map((c) => {
                const v = physVals[c.key] ?? c.initial;
                return (
                  <label key={c.key} className="mr-slider-row">
                    <span>{c.label}: <b>{v} {c.unit}</b></span>
                    <input
                      type="range"
                      min={c.min}
                      max={c.max}
                      step={c.step}
                      value={v}
                      onChange={(e) => setPhysVals((p) => ({ ...p, [c.key]: Number(e.target.value) }))}
                    />
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {spec.kind === 'chemistry' && (
          <div className="mr-chem">
            {spec.mode === 'balance' && balancedSpec ? (
              <div className="mr-balance-wrap">
                <div className="mr-eq-line">
                  {balancedSpec.reactants.map((sp, i) => (
                    <div key={`r-${sp.formula}-${i}`} className="mr-coef-card">
                      {i > 0 && <span className="mr-op">+</span>}
                      <div className="mr-coef-ctrl">
                        <button
                          type="button"
                          className="btn outline sm"
                          aria-label={`${sp.formula} verringern`}
                          onClick={() => setChemCoeffs((arr) => arr.map((x, idx) => (idx === i ? Math.max(1, x - 1) : x)))}
                        >−</button>
                        <b className="mr-coef-num">{chemCoeffs[i] ?? 1}</b>
                        <button
                          type="button"
                          className="btn outline sm"
                          aria-label={`${sp.formula} erhöhen`}
                          onClick={() => setChemCoeffs((arr) => arr.map((x, idx) => (idx === i ? Math.min(15, x + 1) : x)))}
                        >+</button>
                      </div>
                      <span className="mr-formula">{sp.formula}</span>
                    </div>
                  ))}
                  <span className="mr-arrow">→</span>
                  {balancedSpec.products.map((sp, i) => {
                    const idxOffset = balancedSpec.reactants.length + i;
                    return (
                      <div key={`p-${sp.formula}-${i}`} className="mr-coef-card">
                        {i > 0 && <span className="mr-op">+</span>}
                        <div className="mr-coef-ctrl">
                          <button
                            type="button"
                            className="btn outline sm"
                            aria-label={`${sp.formula} verringern`}
                            onClick={() => setChemCoeffs((arr) => arr.map((x, idx) => (idx === idxOffset ? Math.max(1, x - 1) : x)))}
                          >−</button>
                          <b className="mr-coef-num">{chemCoeffs[idxOffset] ?? 1}</b>
                          <button
                            type="button"
                            className="btn outline sm"
                            aria-label={`${sp.formula} erhöhen`}
                            onClick={() => setChemCoeffs((arr) => arr.map((x, idx) => (idx === idxOffset ? Math.min(15, x + 1) : x)))}
                          >+</button>
                        </div>
                        <span className="mr-formula">{sp.formula}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mr-titration">
                <div className="mr-titr-visual">
                  <div className="mr-flask" style={{ '--flask-c': phColor(currentPh) } as CSSProperties}>
                    <div className="mr-flask-liquid" />
                    <span className="mr-flask-ph">pH {currentPh.toFixed(2)}</span>
                  </div>
                  {titrCurve && (
                    <svg viewBox="0 0 300 120" className="mr-svg-plot" role="img" aria-label="Titrationskurve">
                      <line x1="25" y1="100" x2="290" y2="100" stroke="var(--line)" />
                      <line x1="25" y1="12" x2="25" y2="100" stroke="var(--line)" />
                      <path
                        d={titrCurve.points
                          .map((p, i) => `${i === 0 ? 'M' : 'L'}${(25 + (p.vMl / 50) * 260).toFixed(1)},${(100 - (p.pH / 14) * 84).toFixed(1)}`)
                          .join(' ')}
                        fill="none"
                        stroke="var(--c5)"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx={25 + (baseVolMl / 50) * 260}
                        cy={100 - (currentPh / 14) * 84}
                        r="5"
                        fill={phColor(currentPh)}
                        stroke="#fff"
                        strokeWidth="1.5"
                      />
                    </svg>
                  )}
                </div>
                <label className="mr-slider-row">
                  <span>Zugegebene Natronlauge (0,1 M NaOH): <b>{baseVolMl.toFixed(1)} ml</b></span>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={0.5}
                    value={baseVolMl}
                    onChange={(e) => setBaseVolMl(Number(e.target.value))}
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {spec.kind === 'logic' && (
          <div className="mr-logic">
            <div className="mr-logic-slots">
              {spec.outNames.map((outName, slotIdx) => (
                <div key={outName} className="mr-logic-slot">
                  <span className="small muted">Gatter für Ausgang <b>{outName}</b>:</span>
                  <div className="mr-chip-row">
                    {spec.gateChoices.map((gate) => (
                      <button
                        key={gate}
                        type="button"
                        className={`mr-gate-btn ${logicGates[slotIdx] === gate ? 'on' : ''}`}
                        onClick={() => setLogicGates((prev) => prev.map((g, i) => (i === slotIdx ? gate : g)))}
                      >
                        {gate}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {logicPreviewTable && (
              <table className="mr-tt">
                <thead>
                  <tr>
                    <th>A</th>
                    <th>B</th>
                    {spec.outNames.map((n) => <th key={n}>{n} (aktuell / Ziel)</th>)}
                  </tr>
                </thead>
                <tbody>
                  {spec.targetRows.map((tr, rIdx) => {
                    const actualRow = logicPreviewTable.rows.find((r) => r.ins[0] === tr.ins[0] && r.ins[1] === tr.ins[1]);
                    return (
                      <tr key={rIdx}>
                        <td>{tr.ins[0]}</td>
                        <td>{tr.ins[1]}</td>
                        {tr.outs.map((exp, cIdx) => {
                          const act = actualRow?.outs[cIdx] ?? 0;
                          const ok = act === exp;
                          return (
                            <td key={cIdx} className={ok ? 'tt-ok' : 'tt-bad'}>
                              {act} / {exp}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {spec.kind === 'model3d' && modelDef && modelScene && (
          <div className="mr-3d">
            {webglOk ? (
              <div className="mr-3d-frame">
                <Suspense fallback={<div className="mr-3d-fallback">Lade 3D-Szene…</div>}>
                  <LazyThreeViewport
                    modelId={modelDef.id}
                    variantId={spec.variantId}
                    hiddenLayers={new Set()}
                    explode={0}
                    clip={clip3D}
                    xray={false}
                    spaceFilling={false}
                    autoSpin={false}
                    showLabels
                    activeSpot={activeSpot}
                    embed
                    onHotspotClick={recordSpot}
                    onWebglStatus={setWebglOk}
                  />
                </Suspense>
              </div>
            ) : (
              <div className="mr-3d-fallback">3D-Vorschau im Software-Modus – wähle die gesuchten Strukturen direkt über die Buttons unten aus.</div>
            )}
            {spec.requireClip && (
              <label className="mr-slider-row">
                <span>3D-Querschnitt öffnen: <b>{Math.round(clip3D * 100)} %</b></span>
                <input type="range" min={0} max={1} step={0.05} value={clip3D} onChange={(e) => setClip3D(Number(e.target.value))} />
              </label>
            )}
            <div className="mr-spot-list">
              <span className="small muted">Entdeckte 3D-Strukturen ({foundHotspots.length}/{modelScene.hotspots.length}):</span>
              <div className="mr-chip-row">
                {modelScene.hotspots.map((hs) => {
                  const seen = foundHotspots.includes(hs.id);
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      className={`mr-spot-chip ${seen ? 'seen' : ''}`}
                      onClick={() => recordSpot(hs.id)}
                    >
                      {seen ? '✓ ' : ''}{hs.label}
                    </button>
                  );
                })}
              </div>
              {activeSpot && (
                <div className="mr-spot-info">
                  <b>{modelScene.hotspots.find((h) => h.id === activeSpot)?.label}:</b>{' '}
                  {modelScene.hotspots.find((h) => h.id === activeSpot)?.note}
                </div>
              )}
            </div>
          </div>
        )}

        {spec.kind === 'music' && (
          <div className="mr-music">
            {spec.promptAudioNotes && spec.promptAudioNotes.length > 0 && (
              <div className="mr-music-listen">
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => {
                    spec.promptAudioNotes?.forEach((noteName, i) => {
                      const k = PIANO_KEYS.find((p) => p.note === noteName);
                      if (k) playTone(k.freq, i * 0.32, 0.55);
                    });
                  }}
                >
                  <IconPlay size={13} /> Klangbeispiel abspielen
                </button>
                <span className="small muted">Gewählte Töne: {musicNotes.length ? musicNotes.join(', ') : 'noch keine'}</span>
              </div>
            )}
            <div className="mr-piano" role="group" aria-label="Interaktives Klavier">
              {PIANO_KEYS.map((k) => {
                const picked = musicNotes.includes(k.note);
                return (
                  <button
                    key={k.note}
                    type="button"
                    className={`mr-key ${k.black ? 'black' : 'white'} ${picked ? 'picked' : ''}`}
                    onClick={() => {
                      playTone(k.freq, 0, 0.45);
                      setMusicNotes((prev) =>
                        prev.includes(k.note) ? prev.filter((x) => x !== k.note) : [...prev, k.note],
                      );
                    }}
                  >
                    <span>{k.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ==================== ACTION BAR & CHECKS ==================== */}
      <div className="mr-actions">
        <button type="button" className="btn" onClick={runCheck}>
          <IconCheck size={15} /> Lösung prüfen
        </button>
        <button type="button" className="btn outline sm" onClick={() => setShowHint((v) => !v)}>
          {showHint ? 'Tipp verbergen' : 'Tipp'}
        </button>
        <button type="button" className="btn ghost sm" onClick={resetCurrent}>
          <IconRefresh size={14} /> Zurücksetzen
        </button>
      </div>

      {showHint && <CardContent text={spec.hint} className="mr-hint" />}

      {outcome && (
        <div className={`mr-outcome ${outcome.passed ? 'ok' : 'fail'}`}>
          <div className="mr-outcome-msg">{outcome.feedback}</div>
          <ul className="mr-check-list">
            {outcome.checks.map((c, idx) => (
              <li key={idx} className={c.ok ? 'ok' : 'bad'}>
                <span>{c.ok ? '✓' : '✕'}</span>
                <div className="min0">
                  <b>{c.label}</b>
                  <small>{c.detail}</small>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
