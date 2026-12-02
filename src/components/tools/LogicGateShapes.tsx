import { NODE_SPECS, SEVEN_SEG_MAP, type Bit, type LogicNodeKind } from '../../lib/logicSim';

export type GateNotation = 'ansi' | 'iec';

const IEC_SYMBOL: Partial<Record<LogicNodeKind, string>> = {
  NOT: '1',
  AND: '&',
  NAND: '&',
  OR: '≥1',
  NOR: '≥1',
  XOR: '=1',
  XNOR: '=1',
};

const NEGATED_GATES = new Set<LogicNodeKind>(['NOT', 'NAND', 'NOR', 'XNOR']);
const CURVED_BACK_GATES = new Set<LogicNodeKind>(['OR', 'NOR', 'XOR', 'XNOR']);

type NodeVisualProps = {
  kind: LogicNodeKind;
  w: number;
  h: number;
  notation: GateNotation;
  inVals: Bit[];
  outVals: Bit[];
  active?: boolean;
  segVal?: number;
  ghost?: boolean;
};

/** Computes exact horizontal x where input/output lead stubs meet the gate body. */
function gateLeadAnchors(kind: LogicNodeKind, w: number, notation: GateNotation): { inEnd: number; outStart: number; bubbleX?: number } {
  const negated = NEGATED_GATES.has(kind);
  if (notation === 'iec') {
    const bodyRight = negated ? w - 19 : w - 12;
    return {
      inEnd: 12,
      outStart: negated ? bodyRight + 9 : bodyRight,
      ...(negated ? { bubbleX: bodyRight + 4.5 } : {}),
    };
  }
  switch (kind) {
    case 'NOT':
      return { inEnd: 12, outStart: 59.5, bubbleX: 55 };
    case 'AND':
      return { inEnd: 12, outStart: 56 };
    case 'NAND':
      return { inEnd: 12, outStart: 63, bubbleX: 58.5 };
    case 'OR':
      return { inEnd: 15.5, outStart: 60 };
    case 'NOR':
      return { inEnd: 15, outStart: 63, bubbleX: 58.5 };
    case 'XOR':
      return { inEnd: 13.5, outStart: 60 };
    case 'XNOR':
      return { inEnd: 13.5, outStart: 64.5, bubbleX: 60 };
    default:
      return { inEnd: 10, outStart: w - 10 };
  }
}

/** Official Logisim ANSI/MIL-STD path strings sized cleanly to `NODE_SPECS[kind]`. */
function ansiGatePath(kind: LogicNodeKind): { body: string; xorArc?: string; labelX: number } {
  switch (kind) {
    case 'NOT':
      return { body: 'M 12 6 L 50 22 L 12 38 Z', labelX: 26 };
    case 'AND':
      return { body: 'M 12 6 L 37 6 A 19 19 0 0 1 37 44 L 12 44 Z', labelX: 31 };
    case 'NAND':
      return { body: 'M 12 6 L 35 6 A 19 19 0 0 1 35 44 L 12 44 Z', labelX: 30 };
    case 'OR':
      return { body: 'M 10 6 C 24 6, 44 6, 60 25 C 44 44, 24 44, 10 44 Q 21 25, 10 6 Z', labelX: 34 };
    case 'NOR':
      return { body: 'M 10 6 C 22 6, 40 6, 54 25 C 40 44, 22 44, 10 44 Q 20 25, 10 6 Z', labelX: 32 };
    case 'XOR':
      return {
        body: 'M 13 6 C 25 6, 44 6, 60 25 C 44 44, 25 44, 13 44 Q 23 25, 13 6 Z',
        xorArc: 'M 7 6 Q 17 25, 7 44',
        labelX: 36,
      };
    case 'XNOR':
      return {
        body: 'M 13 6 C 24 6, 41 6, 55 25 C 41 44, 24 44, 13 44 Q 22 25, 13 6 Z',
        xorArc: 'M 7 6 Q 17 25, 7 44',
        labelX: 34,
      };
    default:
      return { body: 'M 12 6 H 60 V 44 H 12 Z', labelX: 36 };
  }
}

/** 7-segment LED display inside local `(0..w, 0..h)` node bounds. */
function SevenSegBody({ val }: { val: number }) {
  const segs = SEVEN_SEG_MAP[val & 0xf] ?? SEVEN_SEG_MAP[0];
  const on = '#22c55e';
  const off = 'rgba(148,163,184,0.18)';
  const ox = 18;
  const oy = 13;
  return (
    <g>
      <rect x={10} y={4} width={56} height={84} rx={8} className="logic-gate-body kind-io" />
      <rect x={ox - 4} y={oy - 4} width={42} height={63} rx={6} fill="#0f172a" stroke="rgba(148,163,184,0.35)" strokeWidth={1} />
      <rect x={ox + 5} y={oy} width={24} height={5} rx={2.5} fill={segs[0] ? on : off} />
      <rect x={ox + 29} y={oy + 5} width={5} height={21} rx={2.5} fill={segs[1] ? on : off} />
      <rect x={ox + 29} y={oy + 29} width={5} height={21} rx={2.5} fill={segs[2] ? on : off} />
      <rect x={ox + 5} y={oy + 50} width={24} height={5} rx={2.5} fill={segs[3] ? on : off} />
      <rect x={ox} y={oy + 29} width={5} height={21} rx={2.5} fill={segs[4] ? on : off} />
      <rect x={ox} y={oy + 5} width={5} height={21} rx={2.5} fill={segs[5] ? on : off} />
      <rect x={ox + 5} y={oy + 25} width={24} height={5} rx={2.5} fill={segs[6] ? on : off} />
      <text x={ox + 17} y={oy + 70} textAnchor="middle" fontSize={10} fontWeight={700} fill="currentColor" opacity={0.82}>
        = {val}
      </text>
    </g>
  );
}

/**
 * Renders an official Logisim-style SVG symbol (ANSI/MIL-STD or DIN/IEC) for any LogicNodeKind
 * inside local `(0..w, 0..h)` coordinates matching `NODE_SPECS`.
 */
export function LogicNodeVisual({
  kind,
  w,
  h,
  notation,
  inVals,
  outVals,
  active = false,
  segVal = 0,
  ghost = false,
}: NodeVisualProps) {
  const spec = NODE_SPECS[kind];
  const inStep = h / (spec.inPorts.length + 1);
  const outStep = h / (spec.outPorts.length + 1);
  const ghostCls = ghost ? ' ghost' : '';

  const renderLeads = (inEnd: number, outStart: number) => (
    <>
      {spec.inPorts.map((_, i) => {
        const py = inStep * (i + 1);
        const hi = !ghost && inVals[i] === 1;
        return <line key={`il-${i}`} x1={0} y1={py} x2={inEnd} y2={py} className={`logic-lead${hi ? ' high' : ''}`} />;
      })}
      {spec.outPorts.map((_, i) => {
        const py = outStep * (i + 1);
        const hi = !ghost && outVals[i] === 1;
        return <line key={`ol-${i}`} x1={outStart} y1={py} x2={w} y2={py} className={`logic-lead${hi ? ' high' : ''}`} />;
      })}
    </>
  );

  // ---------- I/O Nodes ----------
  if (kind === 'INPUT') {
    const swOn = active;
    return (
      <g className={`logic-sym${ghostCls}`}>
        {renderLeads(0, 44)}
        <rect x={2} y={3} width={42} height={36} rx={7} className={`logic-gate-body kind-io${swOn ? ' on' : ''}`} />
        <rect x={7} y={8} width={32} height={26} rx={5} className={`logic-io-well${swOn ? ' on' : ''}`} />
        <text x={23} y={26} textAnchor="middle" fontSize={14} fontWeight={800} className={swOn ? 'logic-val on' : 'logic-val'}>
          {swOn ? '1' : '0'}
        </text>
      </g>
    );
  }

  if (kind === 'CLOCK') {
    const swOn = active;
    return (
      <g className={`logic-sym${ghostCls}`}>
        {renderLeads(0, 50)}
        <rect x={2} y={3} width={48} height={36} rx={7} className={`logic-gate-body kind-io${swOn ? ' on' : ''}`} />
        <path
          d="M 11 26 H 17 V 14 H 25 V 26 H 33 V 14 H 40"
          fill="none"
          className={swOn ? 'logic-clk-wave on' : 'logic-clk-wave'}
        />
        <text x={26} y={35} textAnchor="middle" fontSize={7.8} fontWeight={700} className="logic-sub-tag">
          CLK {swOn ? '1' : '0'}
        </text>
      </g>
    );
  }

  if (kind === 'LED') {
    const ledOn = active;
    return (
      <g className={`logic-sym${ghostCls}`}>
        {renderLeads(15, w)}
        <circle cx={33} cy={21} r={16} className={`logic-gate-body kind-io${ledOn ? ' on' : ''}`} />
        <circle
          cx={33}
          cy={21}
          r={11.5}
          fill={ledOn ? '#22c55e' : 'rgba(148,163,184,0.2)'}
          stroke={ledOn ? '#86efac' : 'rgba(148,163,184,0.45)'}
          strokeWidth={1.6}
          filter={ledOn && !ghost ? 'url(#logic-led-glow)' : undefined}
        />
        {ledOn && <circle cx={29} cy={17} r={3} fill="#dcfce7" opacity={0.65} />}
        <text x={33} y={25} textAnchor="middle" fontSize={10.5} fontWeight={800} fill={ledOn ? '#052e16' : 'currentColor'}>
          {ledOn ? '1' : '0'}
        </text>
      </g>
    );
  }

  if (kind === 'SEVENSEG') {
    return (
      <g className={`logic-sym${ghostCls}`}>
        {renderLeads(10, w)}
        <SevenSegBody val={segVal} />
      </g>
    );
  }

  // ---------- Standard Logic Gates (ANSI Logisim shapes vs DIN/IEC boxes) ----------
  if (spec.group === 'gate') {
    const { inEnd, outStart, bubbleX } = gateLeadAnchors(kind, w, notation);
    const anyOutHigh = !ghost && outVals[0] === 1;

    if (notation === 'iec') {
      const boxW = bubbleX ? w - 31 : w - 24;
      return (
        <g className={`logic-sym${ghostCls}`}>
          {renderLeads(inEnd, outStart)}
          <rect x={12} y={5} width={boxW} height={h - 10} rx={4} className={`logic-gate-body kind-gate${anyOutHigh ? ' on' : ''}`} />
          {bubbleX && <circle cx={bubbleX} cy={h / 2} r={4.5} className={`logic-bubble${anyOutHigh ? ' on' : ''}`} />}
          <text x={12 + boxW / 2} y={h / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={800} className="logic-gate-glyph">
            {IEC_SYMBOL[kind] ?? spec.short}
          </text>
        </g>
      );
    }

    const { body, xorArc, labelX } = ansiGatePath(kind);
    return (
      <g className={`logic-sym${ghostCls}`}>
        {renderLeads(inEnd, outStart)}
        {CURVED_BACK_GATES.has(kind) && (
          // Short horizontal bridges so leads meet the curved OR/XOR input arc cleanly
          <>
            <line x1={10} y1={inStep * 1} x2={inEnd} y2={inStep * 1} className={`logic-lead${!ghost && inVals[0] === 1 ? ' high' : ''}`} />
            <line x1={10} y1={inStep * 2} x2={inEnd} y2={inStep * 2} className={`logic-lead${!ghost && inVals[1] === 1 ? ' high' : ''}`} />
          </>
        )}
        {xorArc && <path d={xorArc} fill="none" className={`logic-xor-arc${anyOutHigh ? ' on' : ''}`} />}
        <path d={body} className={`logic-gate-body kind-gate${anyOutHigh ? ' on' : ''}`} />
        {bubbleX && <circle cx={bubbleX} cy={h / 2} r={4.5} className={`logic-bubble${anyOutHigh ? ' on' : ''}`} />}
        {kind !== 'NOT' && (
          <text x={labelX} y={h / 2 + 3.5} textAnchor="middle" fontSize={8.5} fontWeight={700} className="logic-gate-tag">
            {spec.short}
          </text>
        )}
      </g>
    );
  }

  // ---------- Complex Building Blocks ----------
  const anyHigh = !ghost && outVals.some((v) => v === 1);
  if (kind === 'MUX2') {
    return (
      <g className={`logic-sym${ghostCls}`}>
        {renderLeads(10, w - 10)}
        <path
          d={`M 10 4 L ${w - 10} 15 L ${w - 10} ${h - 15} L 10 ${h - 4} Z`}
          className={`logic-gate-body kind-block${anyHigh ? ' on' : ''}`}
        />
        <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fontSize={10.5} fontWeight={800} className="logic-gate-glyph">
          MUX
        </text>
      </g>
    );
  }

  // IC Blocks (HALF_ADDER, FULL_ADDER, SR_LATCH, D_FF)
  const isDff = kind === 'D_FF';
  const clkY = isDff ? inStep * 2 : 0;
  return (
    <g className={`logic-sym${ghostCls}`}>
      {renderLeads(10, w - 10)}
      <rect x={10} y={3} width={w - 20} height={h - 6} rx={7} className={`logic-gate-body kind-block${anyHigh ? ' on' : ''}`} />
      <rect x={10} y={3} width={w - 20} height={16} rx={6} className="logic-ic-head" />
      <text x={w / 2} y={14} textAnchor="middle" fontSize={9.5} fontWeight={800} className="logic-ic-title">
        {spec.short}
      </text>
      {isDff && (
        <path
          d={`M 10 ${clkY - 4.5} L 17 ${clkY} L 10 ${clkY + 4.5}`}
          fill="none"
          className="logic-clk-tri"
        />
      )}
    </g>
  );
}

/** Crisp miniature preview of the real Logisim/IEC symbol for the left component palette. */
export function PaletteSymbolIcon({ kind, notation }: { kind: LogicNodeKind; notation: GateNotation }) {
  const spec = NODE_SPECS[kind];
  return (
    <svg
      className="logic-pal-sym"
      viewBox={`0 0 ${spec.w} ${spec.h}`}
      aria-hidden="true"
    >
      <LogicNodeVisual
        kind={kind}
        w={spec.w}
        h={spec.h}
        notation={notation}
        inVals={[]}
        outVals={[]}
        active={false}
        segVal={8}
      />
    </svg>
  );
}
