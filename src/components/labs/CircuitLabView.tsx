import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  CIRCUIT_PRESETS,
  checkCircuitGoal,
  createCircuitTemplate,
  solveCircuit,
  type CircuitComponent,
  type CircuitGoal,
  type CircuitPresetMission,
  type CircuitSolution,
  type CircuitSpec,
  type CircuitTemplate,
} from '../../lib/circuitSim';
import { IconBulb, IconCheck, IconFlame, IconRefresh, IconTarget } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type CircuitLabViewProps = {
  compact?: boolean;
  template?: CircuitTemplate;
  voltage?: number;
  editableParts?: Partial<Record<string, number>>;
  goal?: CircuitGoal;
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

type ProbeSelection =
  | { kind: 'component'; id: string }
  | { kind: 'node'; id: string };

type WireSegment = {
  id: string;
  d: string;
  current: number;
};

type NodeCoord = {
  id: string;
  x: number;
  y: number;
  labelDx?: number;
  labelDy?: number;
  isGround?: boolean;
};

type CompLayout = {
  id: string;
  x: number;
  y: number;
  orientation: 'h' | 'v';
  probeA: [number, number];
  probeB: [number, number];
};

type TemplateGeometry = {
  nodes: NodeCoord[];
  components: Record<string, CompLayout>;
  wires: WireSegment[];
  groundPos: [number, number];
};

const TEMPLATE_META: { id: CircuitTemplate; label: string }[] = [
  { id: 'series', label: 'Reihe' },
  { id: 'parallel', label: 'Parallel' },
  { id: 'divider', label: 'Spannungsteiler' },
  { id: 'mixed', label: 'Gemischt' },
];

function fmtDe(v: number, digits = 2): string {
  return v.toFixed(digits).replace('.', ',');
}

function fmtVoltage(v: number): string {
  const abs = Math.abs(v);
  if (abs > 0 && abs < 0.05) return `${fmtDe(v * 1000, 1)} mV`;
  return `${fmtDe(v, 2)} V`;
}

function fmtCurrent(a: number): string {
  const abs = Math.abs(a);
  if (abs === 0) return '0,0 mA';
  if (abs < 1) return `${fmtDe(a * 1000, 1)} mA`;
  return `${fmtDe(a, 3)} A`;
}

function fmtPower(w: number): string {
  const abs = Math.abs(w);
  if (abs === 0) return '0,00 W';
  if (abs < 0.1) return `${fmtDe(w * 1000, 1)} mW`;
  return `${fmtDe(w, 2)} W`;
}

function fmtResistance(r: number | null): string {
  if (r === null || !Number.isFinite(r)) return '∞ Ω';
  if (r >= 1000) return `${fmtDe(r / 1000, 2)} kΩ`;
  return `${fmtDe(r, r < 10 ? 1 : 0)} Ω`;
}

function getGeometry(template: CircuitTemplate, sol: CircuitSolution): TemplateGeometry {
  const cur = (id: string) => sol.components[id]?.current ?? 0;

  if (template === 'series') {
    const iMain = cur('R1');
    return {
      groundPos: [76, 256],
      nodes: [
        { id: 'N1', x: 76, y: 66, labelDx: -16, labelDy: -12 },
        { id: 'N2', x: 256, y: 66, labelDx: 0, labelDy: -14 },
        { id: 'N3', x: 516, y: 66, labelDx: 16, labelDy: -12 },
        { id: 'GND', x: 76, y: 256, labelDx: -22, labelDy: 16, isGround: true },
      ],
      components: {
        V1: { id: 'V1', x: 76, y: 161, orientation: 'v', probeA: [76, 126], probeB: [76, 196] },
        S1: { id: 'S1', x: 166, y: 66, orientation: 'h', probeA: [132, 66], probeB: [200, 66] },
        R1: { id: 'R1', x: 386, y: 66, orientation: 'h', probeA: [350, 66], probeB: [422, 66] },
        R2: { id: 'R2', x: 516, y: 161, orientation: 'v', probeA: [516, 125], probeB: [516, 197] },
      },
      wires: [
        { id: 'w-v1-top', d: 'M 76 126 L 76 66 L 132 66', current: iMain },
        { id: 'w-s1-r1', d: 'M 200 66 L 350 66', current: iMain },
        { id: 'w-r1-r2', d: 'M 422 66 L 516 66 L 516 125', current: iMain },
        { id: 'w-gnd', d: 'M 516 197 L 516 256 L 76 256 L 76 196', current: iMain },
      ],
    };
  }

  if (template === 'parallel') {
    const iTot = sol.totalCurrent;
    const i1 = cur('R1');
    const i2 = cur('R2');
    return {
      groundPos: [72, 260],
      nodes: [
        { id: 'N1', x: 72, y: 62, labelDx: -16, labelDy: -12 },
        { id: 'N2', x: 266, y: 62, labelDx: 0, labelDy: -14 },
        { id: 'NA', x: 320, y: 146, labelDx: -22, labelDy: 4 },
        { id: 'NB', x: 496, y: 146, labelDx: 22, labelDy: 4 },
        { id: 'GND', x: 72, y: 260, labelDx: -22, labelDy: 16, isGround: true },
      ],
      components: {
        V1: { id: 'V1', x: 72, y: 161, orientation: 'v', probeA: [72, 126], probeB: [72, 196] },
        S0: { id: 'S0', x: 168, y: 62, orientation: 'h', probeA: [134, 62], probeB: [202, 62] },
        S1: { id: 'S1', x: 320, y: 104, orientation: 'v', probeA: [320, 74], probeB: [320, 134] },
        R1: { id: 'R1', x: 320, y: 202, orientation: 'v', probeA: [320, 168], probeB: [320, 236] },
        S2: { id: 'S2', x: 496, y: 104, orientation: 'v', probeA: [496, 74], probeB: [496, 134] },
        R2: { id: 'R2', x: 496, y: 202, orientation: 'v', probeA: [496, 168], probeB: [496, 236] },
      },
      wires: [
        { id: 'w-v1-s0', d: 'M 72 126 L 72 62 L 134 62', current: iTot },
        { id: 'w-s0-n2', d: 'M 202 62 L 266 62', current: iTot },
        { id: 'w-n2-a', d: 'M 266 62 L 320 62 L 320 74', current: i1 },
        { id: 'w-a-mid', d: 'M 320 134 L 320 168', current: i1 },
        { id: 'w-a-gnd', d: 'M 320 236 L 320 260', current: i1 },
        { id: 'w-n2-b', d: 'M 266 62 L 496 62 L 496 74', current: i2 },
        { id: 'w-b-mid', d: 'M 496 134 L 496 168', current: i2 },
        { id: 'w-b-gnd', d: 'M 496 236 L 496 260 L 320 260', current: i2 },
        { id: 'w-gnd-main', d: 'M 320 260 L 72 260 L 72 196', current: iTot },
      ],
    };
  }

  if (template === 'divider') {
    const i1 = cur('R1');
    const i2 = cur('R2');
    const iL = cur('RL');
    return {
      groundPos: [76, 260],
      nodes: [
        { id: 'N1', x: 76, y: 62, labelDx: -16, labelDy: -12 },
        { id: 'OUT', x: 266, y: 160, labelDx: -28, labelDy: -10 },
        { id: 'NL', x: 484, y: 160, labelDx: 20, labelDy: -10 },
        { id: 'GND', x: 76, y: 260, labelDx: -22, labelDy: 16, isGround: true },
      ],
      components: {
        V1: { id: 'V1', x: 76, y: 161, orientation: 'v', probeA: [76, 126], probeB: [76, 196] },
        R1: { id: 'R1', x: 266, y: 110, orientation: 'v', probeA: [266, 78], probeB: [266, 142] },
        R2: { id: 'R2', x: 266, y: 210, orientation: 'v', probeA: [266, 178], probeB: [266, 242] },
        S1: { id: 'S1', x: 374, y: 160, orientation: 'h', probeA: [340, 160], probeB: [408, 160] },
        RL: { id: 'RL', x: 484, y: 210, orientation: 'v', probeA: [484, 176], probeB: [484, 244] },
      },
      wires: [
        { id: 'w-v1-r1', d: 'M 76 126 L 76 62 L 266 62 L 266 78', current: i1 },
        { id: 'w-r1-out', d: 'M 266 142 L 266 160', current: i1 },
        { id: 'w-out-r2', d: 'M 266 160 L 266 178', current: i2 },
        { id: 'w-r2-gnd', d: 'M 266 242 L 266 260', current: i2 },
        { id: 'w-out-s1', d: 'M 266 160 L 340 160', current: iL },
        { id: 'w-s1-rl', d: 'M 408 160 L 484 160 L 484 176', current: iL },
        { id: 'w-rl-gnd', d: 'M 484 244 L 484 260 L 266 260', current: iL },
        { id: 'w-gnd-main', d: 'M 266 260 L 76 260 L 76 196', current: i1 },
      ],
    };
  }

  // 'mixed'
  const iMain = cur('R1');
  const i2 = cur('R2');
  const i3 = cur('R3');
  return {
    groundPos: [68, 260],
    nodes: [
      { id: 'N1', x: 68, y: 64, labelDx: -16, labelDy: -12 },
      { id: 'N2', x: 204, y: 64, labelDx: 0, labelDy: -14 },
      { id: 'N3', x: 356, y: 64, labelDx: 0, labelDy: -14 },
      { id: 'N4', x: 504, y: 146, labelDx: 22, labelDy: 4 },
      { id: 'GND', x: 68, y: 260, labelDx: -22, labelDy: 16, isGround: true },
    ],
    components: {
      V1: { id: 'V1', x: 68, y: 162, orientation: 'v', probeA: [68, 127], probeB: [68, 197] },
      S1: { id: 'S1', x: 136, y: 64, orientation: 'h', probeA: [104, 64], probeB: [168, 64] },
      R1: { id: 'R1', x: 280, y: 64, orientation: 'h', probeA: [246, 64], probeB: [314, 64] },
      R2: { id: 'R2', x: 356, y: 162, orientation: 'v', probeA: [356, 126], probeB: [356, 198] },
      S2: { id: 'S2', x: 504, y: 105, orientation: 'v', probeA: [504, 76], probeB: [504, 134] },
      R3: { id: 'R3', x: 504, y: 202, orientation: 'v', probeA: [504, 168], probeB: [504, 236] },
    },
    wires: [
      { id: 'w-v1-s1', d: 'M 68 127 L 68 64 L 104 64', current: iMain },
      { id: 'w-s1-r1', d: 'M 168 64 L 246 64', current: iMain },
      { id: 'w-r1-n3', d: 'M 314 64 L 356 64', current: iMain },
      { id: 'w-n3-r2', d: 'M 356 64 L 356 126', current: i2 },
      { id: 'w-r2-gnd', d: 'M 356 198 L 356 260', current: i2 },
      { id: 'w-n3-s2', d: 'M 356 64 L 504 64 L 504 76', current: i3 },
      { id: 'w-s2-r3', d: 'M 504 134 L 504 168', current: i3 },
      { id: 'w-r3-gnd', d: 'M 504 236 L 504 260 L 356 260', current: i3 },
      { id: 'w-gnd-main', d: 'M 356 260 L 68 260 L 68 197', current: iMain },
    ],
  };
}

function CircuitBoardSvg({
  spec,
  solution,
  probe,
  onSelectProbe,
  onToggleSwitch,
}: {
  spec: CircuitSpec;
  solution: CircuitSolution;
  probe: ProbeSelection;
  onSelectProbe: (next: ProbeSelection) => void;
  onToggleSwitch: (compId: string) => void;
}) {
  const geom = useMemo(() => getGeometry(spec.template, solution), [spec.template, solution]);
  const wireRefs = useRef<Record<string, SVGPathElement | null>>({});
  const wireCurrentsRef = useRef<Record<string, number>>({});
  const wireOffsetsRef = useRef<Record<string, number>>({});

  // Sync latest wire currents into ref without restarting RAF loop
  useEffect(() => {
    const map: Record<string, number> = {};
    for (const w of geom.wires) map[w.id] = w.current;
    wireCurrentsRef.current = map;
  }, [geom.wires]);

  // 60fps zero-rerender current dot animation strictly proportional to |I|
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const currents = wireCurrentsRef.current;
      const offsets = wireOffsetsRef.current;

      for (const id of Object.keys(currents)) {
        const el = wireRefs.current[id];
        if (!el) continue;
        const i = currents[id];
        const absI = Math.abs(i);
        if (absI > 1e-4) {
          // Speed in px/s strictly proportional to |I| (clamped only against aliasing at extreme shorts)
          const speedPx = Math.min(260, absI * 340);
          const dir = i >= 0 ? -1 : 1; // negative dashoffset moves dots forward along path
          const prev = offsets[id] ?? 0;
          const next = (prev + dir * speedPx * dt) % 180;
          offsets[id] = next;
          el.style.strokeDashoffset = `${next.toFixed(2)}`;
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Probe pin positions
  const probePins = useMemo(() => {
    if (probe.kind === 'component') {
      const layout = geom.components[probe.id];
      if (layout) return { red: layout.probeA, black: layout.probeB };
    } else {
      const node = geom.nodes.find((n) => n.id === probe.id);
      if (node) return { red: [node.x, node.y] as [number, number], black: geom.groundPos };
    }
    return null;
  }, [geom, probe]);

  const renderComponent = (comp: CircuitComponent) => {
    const layout = geom.components[comp.id];
    const res = solution.components[comp.id];
    if (!layout || !res) return null;

    const isSelected = probe.kind === 'component' && probe.id === comp.id;
    const isVert = layout.orientation === 'v';
    const strokeHighlight = res.overloaded
      ? 'var(--bad, #dc2626)'
      : isSelected
        ? 'var(--primary)'
        : 'var(--ink)';

    if (comp.kind === 'source') {
      return (
        <g
          key={comp.id}
          transform={`translate(${layout.x}, ${layout.y})`}
          onClick={() => onSelectProbe({ kind: 'component', id: comp.id })}
          style={{ cursor: 'pointer' }}
        >
          <circle
            r={28}
            fill="var(--surface)"
            stroke={strokeHighlight}
            strokeWidth={isSelected ? 2.6 : 1.9}
          />
          <line x1={-12} y1={-8} x2={12} y2={-8} stroke="var(--bad, #dc2626)" strokeWidth={2.8} strokeLinecap="round" />
          <line x1={-7} y1={8} x2={7} y2={8} stroke="var(--ink)" strokeWidth={2.2} strokeLinecap="round" />
          <text x={15} y={-11} fontSize={12} fontWeight={800} fill="var(--bad, #dc2626)">+</text>
          <text x={15} y={16} fontSize={12} fontWeight={800} fill="var(--muted)">−</text>
          <line x1={0} y1={-35} x2={0} y2={-28} stroke="var(--ink)" strokeWidth={2.4} />
          <line x1={0} y1={28} x2={0} y2={35} stroke="var(--ink)" strokeWidth={2.4} />
          <text x={35} y={-4} fontSize={11.5} fontWeight={700} fill="var(--ink)">
            {fmtDe(comp.voltage ?? 0, 1)} V
          </text>
          <text x={35} y={11} fontSize={10} fill="var(--muted)">
            {fmtCurrent(res.current)}
          </text>
        </g>
      );
    }

    if (comp.kind === 'switch') {
      const closed = Boolean(comp.closed);
      return (
        <g
          key={comp.id}
          transform={`translate(${layout.x}, ${layout.y})${isVert ? ' rotate(90)' : ''}`}
          onClick={() => {
            onToggleSwitch(comp.id);
            onSelectProbe({ kind: 'component', id: comp.id });
          }}
          style={{ cursor: 'pointer' }}
        >
          <title>{`${comp.label}: Klicken zum ${closed ? 'Öffnen' : 'Schließen'}`}</title>
          <rect
            x={-34}
            y={-18}
            width={68}
            height={36}
            rx={8}
            fill={isSelected ? 'var(--primary-soft)' : 'transparent'}
            stroke={isSelected ? 'var(--primary)' : 'transparent'}
            strokeWidth={1.2}
          />
          <line x1={-34} y1={0} x2={-18} y2={0} stroke="var(--ink)" strokeWidth={2.4} />
          <line x1={18} y1={0} x2={34} y2={0} stroke="var(--ink)" strokeWidth={2.4} />
          <circle cx={-18} cy={0} r={4} fill="var(--surface)" stroke={strokeHighlight} strokeWidth={2} />
          <circle cx={18} cy={0} r={4} fill="var(--surface)" stroke={strokeHighlight} strokeWidth={2} />
          <line
            x1={-15}
            y1={0}
            x2={closed ? 15 : 12}
            y2={closed ? 0 : -15}
            stroke={closed ? 'var(--ok, #16a34a)' : 'var(--warn, #d97706)'}
            strokeWidth={3}
            strokeLinecap="round"
            style={{ transition: 'all 180ms ease' }}
          />
          <g transform={isVert ? 'rotate(-90)' : undefined}>
            <text
              x={isVert ? 24 : 0}
              y={isVert ? 4 : -19}
              textAnchor={isVert ? 'start' : 'middle'}
              fontSize={10.5}
              fontWeight={700}
              fill={closed ? 'var(--ok-ink, #15803d)' : 'var(--warn-ink, #b45309)'}
            >
              {comp.id} ({closed ? 'ZU' : 'AUF'})
            </text>
          </g>
        </g>
      );
    }

    if (comp.kind === 'lamp') {
      const b = res.brightness;
      const glowRadius = 24 + b * 24;
      const glowOpacity = res.overloaded ? 0.65 : b * 0.62;
      const bulbFill = res.overloaded
        ? 'rgba(239, 68, 68, 0.35)'
        : b > 0.02
          ? `rgba(250, 204, 21, ${(0.18 + b * 0.72).toFixed(2)})`
          : 'var(--surface)';

      return (
        <g
          key={comp.id}
          transform={`translate(${layout.x}, ${layout.y})`}
          onClick={() => onSelectProbe({ kind: 'component', id: comp.id })}
          style={{ cursor: 'pointer' }}
        >
          <title>{`${comp.label}: ${fmtVoltage(res.voltage)}, ${fmtCurrent(res.current)}, ${fmtPower(res.power)}`}</title>
          {(b > 0.02 || res.overloaded) && (
            <circle
              r={glowRadius}
              fill={res.overloaded ? 'rgba(239, 68, 68, 0.45)' : 'rgba(250, 204, 21, 0.5)'}
              opacity={glowOpacity}
            />
          )}
          {isVert ? (
            <>
              <line x1={0} y1={-36} x2={0} y2={-22} stroke="var(--ink)" strokeWidth={2.4} />
              <line x1={0} y1={22} x2={0} y2={36} stroke="var(--ink)" strokeWidth={2.4} />
            </>
          ) : (
            <>
              <line x1={-36} y1={0} x2={-22} y2={0} stroke="var(--ink)" strokeWidth={2.4} />
              <line x1={22} y1={0} x2={36} y2={0} stroke="var(--ink)" strokeWidth={2.4} />
            </>
          )}
          <circle
            r={21}
            fill={bulbFill}
            stroke={strokeHighlight}
            strokeWidth={isSelected || res.overloaded ? 2.8 : 2}
          />
          {/* Standard IEC lamp cross */}
          <line x1={-12} y1={-12} x2={12} y2={12} stroke={res.overloaded ? '#b91c1c' : 'var(--ink)'} strokeWidth={1.8} />
          <line x1={12} y1={-12} x2={-12} y2={12} stroke={res.overloaded ? '#b91c1c' : 'var(--ink)'} strokeWidth={1.8} />

          {/* Label */}
          <text
            x={isVert ? 27 : 0}
            y={isVert ? -6 : -27}
            textAnchor={isVert ? 'start' : 'middle'}
            fontSize={11}
            fontWeight={700}
            fill="var(--ink)"
          >
            {comp.id} · {fmtResistance(res.resistance)}
          </text>
          <text
            x={isVert ? 27 : 0}
            y={isVert ? 9 : 34}
            textAnchor={isVert ? 'start' : 'middle'}
            fontSize={10}
            fontWeight={600}
            fill={res.overloaded ? 'var(--bad, #dc2626)' : 'var(--muted)'}
          >
            {res.overloaded ? '⚠ Überlast!' : `${fmtVoltage(res.voltage)} · ${fmtPower(res.power)}`}
          </text>
        </g>
      );
    }

    // Resistor (IEC rectangle)
    return (
      <g
        key={comp.id}
        transform={`translate(${layout.x}, ${layout.y})`}
        onClick={() => onSelectProbe({ kind: 'component', id: comp.id })}
        style={{ cursor: 'pointer' }}
      >
        <title>{`${comp.label}: ${fmtResistance(res.resistance)}, ${fmtVoltage(res.voltage)}, ${fmtCurrent(res.current)}`}</title>
        {isVert ? (
          <>
            <line x1={0} y1={-32} x2={0} y2={-22} stroke="var(--ink)" strokeWidth={2.4} />
            <line x1={0} y1={22} x2={0} y2={32} stroke="var(--ink)" strokeWidth={2.4} />
            <rect
              x={-13}
              y={-22}
              width={26}
              height={44}
              rx={5}
              fill={res.overloaded ? 'var(--bad-soft)' : isSelected ? 'var(--primary-soft)' : 'var(--surface)'}
              stroke={strokeHighlight}
              strokeWidth={isSelected || res.overloaded ? 2.6 : 2}
            />
            <text x={20} y={-4} fontSize={11} fontWeight={700} fill="var(--ink)">
              {comp.id} · {fmtResistance(res.resistance)}
            </text>
            <text x={20} y={10} fontSize={10} fill={res.overloaded ? 'var(--bad, #dc2626)' : 'var(--muted)'}>
              {res.overloaded ? '⚠ Überlast!' : fmtVoltage(res.voltage)}
            </text>
          </>
        ) : (
          <>
            <line x1={-34} y1={0} x2={-24} y2={0} stroke="var(--ink)" strokeWidth={2.4} />
            <line x1={24} y1={0} x2={34} y2={0} stroke="var(--ink)" strokeWidth={2.4} />
            <rect
              x={-24}
              y={-13}
              width={48}
              height={26}
              rx={5}
              fill={res.overloaded ? 'var(--bad-soft)' : isSelected ? 'var(--primary-soft)' : 'var(--surface)'}
              stroke={strokeHighlight}
              strokeWidth={isSelected || res.overloaded ? 2.6 : 2}
            />
            <text x={0} y={-19} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">
              {comp.id} · {fmtResistance(res.resistance)}
            </text>
            <text x={0} y={26} textAnchor="middle" fontSize={10} fill={res.overloaded ? 'var(--bad, #dc2626)' : 'var(--muted)'}>
              {res.overloaded ? '⚠ Überlast!' : fmtVoltage(res.voltage)}
            </text>
          </>
        )}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 600 302"
      role="img"
      aria-label={`Interaktives Stromkreis-Steckbrett: ${spec.title}`}
      style={{
        width: '100%',
        height: 'auto',
        display: 'block',
        borderRadius: 10,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        userSelect: 'none',
      }}
    >
      <defs>
        <pattern id="merkora-breadboard-dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1.2" fill="var(--muted)" fillOpacity="0.22" />
        </pattern>
      </defs>

      {/* Breadboard dot matrix background */}
      <rect x={0} y={0} width={600} height={302} fill="url(#merkora-breadboard-dots)" />

      {/* Ground symbol */}
      <g transform={`translate(${geom.groundPos[0]}, ${geom.groundPos[1] + 6})`} opacity={0.8}>
        <line x1={0} y1={-6} x2={0} y2={6} stroke="var(--muted)" strokeWidth={2} />
        <line x1={-11} y1={6} x2={11} y2={6} stroke="var(--muted)" strokeWidth={2} />
        <line x1={-7} y1={11} x2={7} y2={11} stroke="var(--muted)" strokeWidth={1.8} />
        <line x1={-3} y1={16} x2={3} y2={16} stroke="var(--muted)" strokeWidth={1.6} />
      </g>

      {/* Base Wires */}
      {geom.wires.map((w) => (
        <g key={w.id}>
          <path
            d={w.d}
            fill="none"
            stroke="var(--ink)"
            strokeOpacity={0.34}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Animated current flow dots proportional to |I| */}
          <path
            ref={(el) => {
              wireRefs.current[w.id] = el;
            }}
            d={w.d}
            fill="none"
            stroke={Math.abs(w.current) > 1e-4 ? 'var(--primary)' : 'var(--muted)'}
            strokeOpacity={Math.abs(w.current) > 1e-4 ? 0.92 : 0.2}
            strokeWidth={Math.abs(w.current) > 1e-4 ? 5.2 : 3}
            strokeDasharray="0.1 18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* Components */}
      {spec.components.map(renderComponent)}

      {/* Divider U_out callout badge */}
      {spec.template === 'divider' && solution.outputVoltage !== null && (
        <g
          transform="translate(266, 160)"
          onClick={() => onSelectProbe({ kind: 'node', id: 'OUT' })}
          style={{ cursor: 'pointer' }}
        >
          <rect
            x={-112}
            y={-14}
            width={88}
            height={26}
            rx={13}
            fill="var(--primary-soft)"
            stroke="var(--primary)"
            strokeWidth={1.4}
          />
          <text x={-68} y={3} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--primary-ink)">
            U_out {fmtDe(solution.outputVoltage, 2)} V
          </text>
        </g>
      )}

      {/* Clickable Nodes */}
      {geom.nodes.map((node) => {
        const selected = probe.kind === 'node' && probe.id === node.id;
        const potential = solution.nodeVoltages[node.id] ?? 0;
        return (
          <g
            key={node.id}
            transform={`translate(${node.x}, ${node.y})`}
            onClick={() => onSelectProbe({ kind: 'node', id: node.id })}
            style={{ cursor: 'pointer' }}
          >
            <title>{`Knoten ${node.id}: Potenzial φ = ${fmtVoltage(potential)} (gegen GND)`}</title>
            <circle
              r={selected ? 8 : 5.5}
              fill={selected ? 'var(--primary)' : node.isGround ? 'var(--muted)' : 'var(--surface)'}
              stroke={selected ? 'var(--surface)' : 'var(--ink)'}
              strokeWidth={2}
            />
            <text
              x={node.labelDx ?? 0}
              y={node.labelDy ?? -12}
              textAnchor="middle"
              fontSize={9.5}
              fontWeight={700}
              fill={selected ? 'var(--primary)' : 'var(--muted)'}
            >
              {node.id}
            </text>
          </g>
        );
      })}

      {/* Movable Multimeter Probe Tips */}
      {probePins && (
        <g pointerEvents="none">
          {/* Red (+) probe tip */}
          <g transform={`translate(${probePins.red[0]}, ${probePins.red[1]})`}>
            <circle r={9.5} fill="none" stroke="#ef4444" strokeWidth={2} strokeDasharray="3 2" />
            <circle cx={7} cy={-9} r={5} fill="#ef4444" stroke="#fff" strokeWidth={1.4} />
            <text x={7} y={-6} textAnchor="middle" fontSize={8} fontWeight={900} fill="#fff">+</text>
          </g>
          {/* Black (-) COM probe tip */}
          <g transform={`translate(${probePins.black[0]}, ${probePins.black[1]})`}>
            <circle r={9.5} fill="none" stroke="#334155" strokeWidth={2} strokeDasharray="3 2" />
            <circle cx={-7} cy={9} r={5} fill="#1e293b" stroke="#fff" strokeWidth={1.4} />
            <text x={-7} y={11.5} textAnchor="middle" fontSize={8} fontWeight={900} fill="#fff">−</text>
          </g>
        </g>
      )}
    </svg>
  );
}

export function CircuitLabView({
  compact = false,
  template = 'series',
  voltage = 12,
  editableParts,
  goal,
  ask,
  onSolved,
  defaultCourseId,
}: CircuitLabViewProps) {
  const [activeTemplate, setActiveTemplate] = useState<CircuitTemplate>(template);
  const [spec, setSpec] = useState<CircuitSpec>(() => createCircuitTemplate(template, voltage, editableParts));
  const [probe, setProbe] = useState<ProbeSelection>(() => ({
    kind: 'component',
    id: template === 'divider' ? 'R2' : 'R1',
  }));
  const [activePreset, setActivePreset] = useState<CircuitPresetMission | null>(null);
  const [showHint, setShowHint] = useState(false);
  const solvedFiredRef = useRef<string | null>(null);

  const editableKey = useMemo(() => JSON.stringify(editableParts ?? {}), [editableParts]);

  // Sync if parent passes new task props
  useEffect(() => {
    setActiveTemplate(template);
    setSpec(createCircuitTemplate(template, voltage, editableParts));
    setProbe(template === 'divider' ? { kind: 'node', id: 'OUT' } : { kind: 'component', id: 'R1' });
    setActivePreset(null);
    setShowHint(false);
    solvedFiredRef.current = null;
  }, [template, voltage, editableKey]);

  const solution = useMemo(() => solveCircuit(spec), [spec]);

  const effectiveGoal = goal ?? activePreset?.goal;
  const effectiveAsk =
    ask ??
    activePreset?.ask ??
    'Klicke auf Bauteile oder Knoten für die Multimeter-Sonde, schalte Schalter per Klick und verstelle Spannung & Widerstände.';

  const goalCheck = useMemo(
    () => (effectiveGoal ? checkCircuitGoal(solution, effectiveGoal) : null),
    [solution, effectiveGoal],
  );

  // Fire onSolved once per achieved goal
  useEffect(() => {
    if (!goalCheck?.met || !effectiveGoal) return;
    const key = `${spec.template}:${effectiveGoal.target}:${effectiveGoal.metric}:${effectiveGoal.value}`;
    if (solvedFiredRef.current !== key) {
      solvedFiredRef.current = key;
      onSolved?.();
    }
  }, [goalCheck?.met, effectiveGoal, spec.template, onSolved]);

  const switchTemplate = (next: CircuitTemplate) => {
    setActiveTemplate(next);
    setActivePreset(null);
    setShowHint(false);
    setSpec(createCircuitTemplate(next, solution.sourceVoltage || 12));
    setProbe(next === 'divider' ? { kind: 'node', id: 'OUT' } : { kind: 'component', id: 'R1' });
  };

  const loadPreset = (preset: CircuitPresetMission) => {
    setActiveTemplate(preset.template);
    setActivePreset(preset);
    setShowHint(false);
    solvedFiredRef.current = null;
    setSpec(createCircuitTemplate(preset.template, preset.voltage, preset.editableParts));
    setProbe(
      preset.goal.target === 'OUT'
        ? { kind: 'node', id: 'OUT' }
        : preset.goal.target === 'total'
          ? { kind: 'component', id: 'V1' }
          : { kind: 'component', id: preset.goal.target },
    );
  };

  const handleReset = () => {
    if (activePreset) {
      loadPreset(activePreset);
    } else {
      setSpec(createCircuitTemplate(activeTemplate, voltage, editableParts));
    }
  };

  const updateVoltage = (nextV: number) => {
    setSpec((prev) => ({
      ...prev,
      components: prev.components.map((c) => (c.kind === 'source' ? { ...c, voltage: nextV } : c)),
    }));
  };

  const updateResistance = (compId: string, nextR: number) => {
    setSpec((prev) => ({
      ...prev,
      components: prev.components.map((c) => (c.id === compId ? { ...c, resistance: nextR } : c)),
    }));
  };

  const toggleSwitch = (compId: string) => {
    setSpec((prev) => ({
      ...prev,
      components: prev.components.map((c) => (c.id === compId ? { ...c, closed: !c.closed } : c)),
    }));
  };

  const probedComp = probe.kind === 'component' ? solution.components[probe.id] : null;
  const probedNodeV = probe.kind === 'node' ? (solution.nodeVoltages[probe.id] ?? 0) : null;

  const resistorsAndLamps = spec.components.filter((c) => c.kind === 'resistor' || c.kind === 'lamp');
  const switches = spec.components.filter((c) => c.kind === 'switch');

  const cardPayload = useMemo(() => {
    const partsText = spec.components
      .filter((c) => c.kind === 'resistor' || c.kind === 'lamp')
      .map((c) => `${c.id} = ${c.resistance} Ω`)
      .join(', ');
    const front = effectiveGoal
      ? `${spec.title}: ${effectiveAsk}`
      : `${spec.title} (${fmtDe(solution.sourceVoltage, 1)} V; ${partsText}): Wie groß sind I_ges, R_ges und die Kirchhoff-Beziehungen?`;
    const back = [
      `Gesamtstrom I_ges = ${fmtCurrent(solution.totalCurrent)}, Gesamtwiderstand R_ges = ${fmtResistance(solution.equivalentResistance)}, Leistung P_ges = ${fmtPower(solution.totalPower)}.`,
      `Maschenregel (∑U = 0): ${solution.kirchhoff.kvlSummary}`,
      `Knotenregel (∑I = 0): ${solution.kirchhoff.kclSummary}`,
      ...(solution.outputVoltage !== null && spec.template === 'divider'
        ? [`Ausgangsspannung U_out = ${fmtVoltage(solution.outputVoltage)}.`]
        : []),
    ].join('\n');
    return {
      front,
      back,
      hint: 'Ohmsches Gesetz U = R · I, Leistung P = U · I, Kirchhoffsche Regeln ∑U = 0 & ∑I = 0.',
    };
  }, [spec, solution, effectiveGoal, effectiveAsk]);

  const boxStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: compact ? 10 : 14,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 9 : 12,
    color: 'var(--text)',
  };

  return (
    <div style={boxStyle}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <strong style={{ fontSize: 14.5, color: 'var(--ink)' }}>Stromkreis- &amp; Kirchhoff-Steckbrett</strong>
          <div className="muted" style={{ fontSize: 12 }}>
            {effectiveAsk}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn ghost sm" onClick={handleReset} title="Schaltung zurücksetzen">
            <IconRefresh size={14} /> Reset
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

      {/* Template Tabs & Built-in Missions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {TEMPLATE_META.map((t) => (
            <button
              key={t.id}
              type="button"
              className={activeTemplate === t.id ? 'btn primary sm' : 'btn ghost sm'}
              onClick={() => switchTemplate(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {!goal && (
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {CIRCUIT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={activePreset?.id === p.id ? 'btn sm' : 'btn ghost sm'}
                style={
                  activePreset?.id === p.id
                    ? { borderColor: 'var(--primary)', color: 'var(--primary-ink)', background: 'var(--primary-soft)' }
                    : undefined
                }
                onClick={() => loadPreset(p)}
                title={p.ask}
              >
                <IconTarget size={13} /> {p.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Overload Warning */}
      {solution.anyOverloaded && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 11px',
            borderRadius: 9,
            background: 'var(--bad-soft)',
            border: '1px solid var(--bad, #dc2626)',
            color: 'var(--bad-ink, #991b1b)',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <IconFlame size={16} />
          <span>Überlast-Warnung! Leistung P überschreitet die Nennleistung eines Bauteils — erhöhe R oder senke U₀!</span>
        </div>
      )}

      {/* Goal Banner */}
      {goalCheck && effectiveGoal && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '8px 11px',
            borderRadius: 9,
            background: goalCheck.met ? 'var(--ok-soft)' : 'var(--primary-soft)',
            border: `1px solid ${goalCheck.met ? 'var(--ok)' : 'var(--primary)'}`,
            color: goalCheck.met ? 'var(--ok-ink)' : 'var(--primary-ink)',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {goalCheck.met ? <IconCheck size={15} /> : <IconTarget size={15} />}
            {goalCheck.message}
          </span>
          {activePreset?.hint && !goalCheck.met && (
            <button type="button" className="btn ghost sm" onClick={() => setShowHint((h) => !h)}>
              <IconBulb size={13} /> {showHint ? 'Tipp ausblenden' : 'Tipp'}
            </button>
          )}
        </div>
      )}
      {showHint && activePreset?.hint && (
        <div
          style={{
            padding: '7px 10px',
            borderRadius: 8,
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            fontSize: 12,
            color: 'var(--muted)',
          }}
        >
          {activePreset.hint}
        </div>
      )}

      {/* Main Split: Breadboard SVG + Digital Multimeter */}
      <div className={`cir-split${compact ? ' is-compact' : ''}`}>
        {/* Interactive SVG Circuit */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <CircuitBoardSvg
            spec={spec}
            solution={solution}
            probe={probe}
            onSelectProbe={setProbe}
            onToggleSwitch={toggleSwitch}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11, color: 'var(--muted)' }}>
            <span>
              <strong>U₀:</strong> {fmtVoltage(solution.sourceVoltage)}
            </span>
            <span>·</span>
            <span>
              <strong>I_ges:</strong> {fmtCurrent(solution.totalCurrent)}
            </span>
            <span>·</span>
            <span>
              <strong>R_ges:</strong> {fmtResistance(solution.equivalentResistance)}
            </span>
            <span>·</span>
            <span>
              <strong>P_ges:</strong> {fmtPower(solution.totalPower)}
            </span>
            {spec.template === 'divider' && solution.outputVoltage !== null && (
              <>
                <span>·</span>
                <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                  U_out: {fmtVoltage(solution.outputVoltage)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Digital Multimeter + Kirchhoff Check */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'space-between' }}>
          <div
            style={{
              background: '#0f172a',
              color: '#e2e8f0',
              borderRadius: 10,
              padding: '10px 12px',
              border: '1px solid rgba(148,163,184,0.28)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
              <span style={{ color: '#94a3b8', fontWeight: 700, letterSpacing: '0.04em' }}>MULTIMETER-SONDE</span>
              <span
                style={{
                  background: 'rgba(56, 189, 248, 0.16)',
                  color: '#38bdf8',
                  padding: '2px 7px',
                  borderRadius: 99,
                  fontWeight: 700,
                }}
              >
                {probedComp ? probedComp.label : `Knoten ${probe.id} → GND`}
              </span>
            </div>

            {probedComp ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                <div style={{ background: 'rgba(15,23,42,0.75)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 7, padding: '6px 8px' }}>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>Spannung U</div>
                  <div style={{ fontSize: 16, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: '#38bdf8' }}>
                    {fmtVoltage(probedComp.voltage)}
                  </div>
                </div>
                <div style={{ background: 'rgba(15,23,42,0.75)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 7, padding: '6px 8px' }}>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>Strom I</div>
                  <div style={{ fontSize: 16, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: '#4ade80' }}>
                    {fmtCurrent(probedComp.current)}
                  </div>
                </div>
                <div style={{ background: 'rgba(15,23,42,0.75)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 7, padding: '6px 8px' }}>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>Leistung P = U·I</div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      fontVariantNumeric: 'tabular-nums',
                      color: probedComp.overloaded ? '#f87171' : '#facc15',
                    }}
                  >
                    {fmtPower(probedComp.power)}
                  </div>
                </div>
                <div style={{ background: 'rgba(15,23,42,0.75)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 7, padding: '6px 8px' }}>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>Widerstand R</div>
                  <div style={{ fontSize: 15, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: '#e2e8f0' }}>
                    {probedComp.kind === 'switch'
                      ? probedComp.closed
                        ? '0 Ω (ZU)'
                        : '∞ (AUF)'
                      : probedComp.kind === 'source'
                        ? 'Ideal'
                        : fmtResistance(probedComp.resistance)}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ fontSize: 10.5, color: '#94a3b8' }}>Knotenpotenzial gegen Masse (GND = 0 V)</div>
                <div style={{ fontSize: 22, fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: '#38bdf8' }}>
                  φ({probe.id}) = {fmtVoltage(probedNodeV ?? 0)}
                </div>
              </div>
            )}
          </div>

          {/* Kirchhoff Check Panel */}
          <div
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '9px 11px',
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
              fontSize: 11.5,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: 'var(--ink)' }}>Kirchhoff-Check</strong>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: solution.kirchhoff.valid ? 'var(--ok-ink)' : 'var(--bad-ink)',
                  background: solution.kirchhoff.valid ? 'var(--ok-soft)' : 'var(--bad-soft)',
                  padding: '1px 7px',
                  borderRadius: 99,
                }}
              >
                {solution.kirchhoff.valid ? '✓ ∑U = 0 · ∑I = 0' : 'Fehler'}
              </span>
            </div>
            <div style={{ color: 'var(--text)', lineHeight: 1.35 }}>
              <span className="muted">Masche: </span>
              {solution.kirchhoff.kvlSummary}
            </div>
            <div style={{ color: 'var(--text)', lineHeight: 1.35 }}>
              <span className="muted">Knoten: </span>
              {solution.kirchhoff.kclSummary}
            </div>
          </div>
        </div>
      </div>

      {/* Controls: Voltage, Resistors/Lamps & Switches */}
      <div
        style={{
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: compact ? '8px 10px' : '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compact ? '1fr' : 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 10,
          }}
        >
          {/* Source Voltage Slider */}
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
              <span>Quellspannung U₀</span>
              <strong style={{ color: 'var(--primary)', fontVariantNumeric: 'tabular-nums' }}>
                {fmtDe(solution.sourceVoltage, 1)} V
              </strong>
            </span>
            <input
              type="range"
              min={1.5}
              max={24}
              step={0.5}
              value={solution.sourceVoltage}
              onChange={(e) => updateVoltage(Number(e.target.value))}
            />
          </label>

          {/* Resistor & Lamp Sliders */}
          {resistorsAndLamps.map((comp) => {
            const val = comp.resistance ?? 100;
            const res = solution.components[comp.id];
            return (
              <label key={comp.id} style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                  <span>{comp.label}</span>
                  <strong
                    style={{
                      color: res?.overloaded ? 'var(--bad, #dc2626)' : 'var(--ink)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {val} Ω
                  </strong>
                </span>
                <input
                  type="range"
                  min={10}
                  max={1000}
                  step={10}
                  value={val}
                  onChange={(e) => updateResistance(comp.id, Number(e.target.value))}
                />
              </label>
            );
          })}
        </div>

        {/* Switch Quick Toggles */}
        {switches.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', paddingTop: 2 }}>
            <span className="muted" style={{ fontSize: 11.5, fontWeight: 600 }}>Schalter:</span>
            {switches.map((sw) => (
              <button
                key={sw.id}
                type="button"
                className="btn sm"
                style={{
                  background: sw.closed ? 'var(--ok-soft)' : 'var(--surface)',
                  borderColor: sw.closed ? 'var(--ok)' : 'var(--border)',
                  color: sw.closed ? 'var(--ok-ink)' : 'var(--text)',
                }}
                onClick={() => toggleSwitch(sw.id)}
              >
                {sw.label}: {sw.closed ? 'Geschlossen (EIN)' : 'Offen (AUS)'}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
