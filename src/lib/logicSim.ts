/**
 * Pure Digital Logic Circuit Simulator (Logisim-style) & Educational Fetch-Decode-Execute Mini-CPU.
 * Supports gates (NOT/AND/OR/NAND/NOR/XOR/XNOR), inputs, clock, LEDs, 7-segment display,
 * SR-Latch, rising-edge D-Flip-Flop, 2:1 MUX, Half-Adder, Full-Adder, automatic truth tables,
 * and a step-by-step CPU architecture simulator.
 * Pure – tested in scripts/test-srs.mts.
 */

export type Bit = 0 | 1;

export type LogicNodeKind =
  | 'INPUT'
  | 'CLOCK'
  | 'LED'
  | 'SEVENSEG'
  | 'NOT'
  | 'AND'
  | 'OR'
  | 'NAND'
  | 'NOR'
  | 'XOR'
  | 'XNOR'
  | 'MUX2'
  | 'HALF_ADDER'
  | 'FULL_ADDER'
  | 'SR_LATCH'
  | 'D_FF';

export type LogicNode = {
  id: string;
  kind: LogicNodeKind;
  x: number;
  y: number;
  label?: string;
  /** Output value for INPUT / CLOCK switches. */
  state?: Bit;
  /** Internal stored bit for SR_LATCH / D_FF. */
  mem?: Bit;
  /** Previous clock value for rising-edge detection on D_FF. */
  prevClk?: Bit;
};

export type LogicWire = {
  id: string;
  fromId: string;
  fromPort: number;
  toId: string;
  toPort: number;
};

export type LogicCircuit = {
  id: string;
  name: string;
  description: string;
  nodes: LogicNode[];
  wires: LogicWire[];
};

export type NodeSpec = {
  kind: LogicNodeKind;
  label: string;
  short: string;
  group: 'io' | 'gate' | 'block';
  inPorts: string[];
  outPorts: string[];
  w: number;
  h: number;
  tip: string;
};

export const NODE_SPECS: Record<LogicNodeKind, NodeSpec> = {
  INPUT: { kind: 'INPUT', label: 'Schalter (0/1)', short: 'IN', group: 'io', inPorts: [], outPorts: ['OUT'], w: 56, h: 42, tip: 'Klicken zum Umschalten zwischen 0 und 1' },
  CLOCK: { kind: 'CLOCK', label: 'Taktgeber (Clock)', short: 'CLK', group: 'io', inPorts: [], outPorts: ['CLK'], w: 62, h: 42, tip: 'Erzeugt regelmäßige 0/1-Taktsignale' },
  LED: { kind: 'LED', label: 'LED-Lampe', short: 'LED', group: 'io', inPorts: ['IN'], outPorts: [], w: 54, h: 42, tip: 'Leuchtet grün bei Signal 1' },
  SEVENSEG: { kind: 'SEVENSEG', label: '7-Segment (4 Bit)', short: '7-SEG', group: 'io', inPorts: ['8', '4', '2', '1'], outPorts: [], w: 68, h: 92, tip: 'Zeigt 4-Bit-Binärzahl als Hex-Ziffer 0–F' },
  NOT: { kind: 'NOT', label: 'NOT (Nicht)', short: 'NOT', group: 'gate', inPorts: ['A'], outPorts: ['Y'], w: 66, h: 44, tip: 'Kehrt 0 → 1 und 1 → 0 um' },
  AND: { kind: 'AND', label: 'AND (Und)', short: 'AND', group: 'gate', inPorts: ['A', 'B'], outPorts: ['Y'], w: 72, h: 50, tip: '1 nur wenn A und B beide 1 sind' },
  OR: { kind: 'OR', label: 'OR (Oder)', short: 'OR', group: 'gate', inPorts: ['A', 'B'], outPorts: ['Y'], w: 72, h: 50, tip: '1 wenn mindestens ein Eingang 1 ist' },
  NAND: { kind: 'NAND', label: 'NAND', short: 'NAND', group: 'gate', inPorts: ['A', 'B'], outPorts: ['Y'], w: 74, h: 50, tip: 'Invertiertes AND – Universal-Gatter' },
  NOR: { kind: 'NOR', label: 'NOR', short: 'NOR', group: 'gate', inPorts: ['A', 'B'], outPorts: ['Y'], w: 74, h: 50, tip: 'Invertiertes OR – Universal-Gatter' },
  XOR: { kind: 'XOR', label: 'XOR (Exklusiv-Oder)', short: 'XOR', group: 'gate', inPorts: ['A', 'B'], outPorts: ['Y'], w: 72, h: 50, tip: '1 nur wenn A und B unterschiedlich sind' },
  XNOR: { kind: 'XNOR', label: 'XNOR', short: 'XNOR', group: 'gate', inPorts: ['A', 'B'], outPorts: ['Y'], w: 76, h: 50, tip: '1 wenn A und B gleich sind' },
  HALF_ADDER: { kind: 'HALF_ADDER', label: 'Halbaddierer', short: 'HA', group: 'block', inPorts: ['A', 'B'], outPorts: ['S', 'C'], w: 86, h: 60, tip: 'Addiert A + B → Summe S & Übertrag C' },
  FULL_ADDER: { kind: 'FULL_ADDER', label: 'Volladdierer', short: 'FA', group: 'block', inPorts: ['A', 'B', 'Cin'], outPorts: ['S', 'Cout'], w: 88, h: 74, tip: 'Addiert A + B + Cin → Summe S & Cout' },
  MUX2: { kind: 'MUX2', label: '2:1 Multiplexer', short: 'MUX', group: 'block', inPorts: ['D0', 'D1', 'Sel'], outPorts: ['Y'], w: 84, h: 74, tip: 'Wählt D0 (Sel=0) oder D1 (Sel=1)' },
  SR_LATCH: { kind: 'SR_LATCH', label: 'SR-Speicher', short: 'SR', group: 'block', inPorts: ['S', 'R'], outPorts: ['Q', 'Q̄'], w: 84, h: 60, tip: '1-Bit-Speicher: S=1 setzt Q=1, R=1 löscht Q=0' },
  D_FF: { kind: 'D_FF', label: 'D-Flip-Flop', short: 'DFF', group: 'block', inPorts: ['D', 'CLK'], outPorts: ['Q', 'Q̄'], w: 84, h: 60, tip: 'Speichert D bei steigender Taktflanke (0→1)' },
};

export function portPosition(node: LogicNode, dir: 'in' | 'out', idx: number): { x: number; y: number } {
  const spec = NODE_SPECS[node.kind];
  const count = dir === 'in' ? spec.inPorts.length : spec.outPorts.length;
  const step = spec.h / (count + 1);
  return {
    x: dir === 'in' ? node.x : node.x + spec.w,
    y: node.y + step * (idx + 1),
  };
}

export type SimResult = {
  /** Output port values per node ID. */
  outputs: Record<string, Bit[]>;
  /** Input port values per node ID. */
  inputs: Record<string, Bit[]>;
  /** Updated memory state for stateful nodes (SR_LATCH, D_FF). */
  nextMem: Record<string, { mem: Bit; prevClk: Bit }>;
};

function evalNode(node: LogicNode, ins: Bit[], memState: { mem: Bit; prevClk: Bit }): { outs: Bit[]; mem: Bit; prevClk: Bit } {
  const a = ins[0] ?? 0;
  const b = ins[1] ?? 0;
  const c = ins[2] ?? 0;
  let mem = memState.mem;
  let prevClk = memState.prevClk;

  switch (node.kind) {
    case 'INPUT':
    case 'CLOCK':
      return { outs: [node.state ?? 0], mem, prevClk };
    case 'LED':
    case 'SEVENSEG':
      return { outs: [], mem, prevClk };
    case 'NOT':
      return { outs: [a ? 0 : 1], mem, prevClk };
    case 'AND':
      return { outs: [(a & b) as Bit], mem, prevClk };
    case 'OR':
      return { outs: [(a | b) as Bit], mem, prevClk };
    case 'NAND':
      return { outs: [(a & b ? 0 : 1) as Bit], mem, prevClk };
    case 'NOR':
      return { outs: [(a | b ? 0 : 1) as Bit], mem, prevClk };
    case 'XOR':
      return { outs: [(a ^ b) as Bit], mem, prevClk };
    case 'XNOR':
      return { outs: [(a ^ b ? 0 : 1) as Bit], mem, prevClk };
    case 'MUX2':
      return { outs: [c ? b : a], mem, prevClk };
    case 'HALF_ADDER':
      return { outs: [(a ^ b) as Bit, (a & b) as Bit], mem, prevClk };
    case 'FULL_ADDER': {
      const sum = a + b + c;
      return { outs: [(sum & 1) as Bit, (sum >= 2 ? 1 : 0) as Bit], mem, prevClk };
    }
    case 'SR_LATCH': {
      if (a === 1 && b === 0) mem = 1;
      else if (a === 0 && b === 1) mem = 0;
      return { outs: [mem, (mem ? 0 : 1) as Bit], mem, prevClk };
    }
    case 'D_FF': {
      // Rising-edge triggered: capture D when CLK transitions 0 -> 1
      if (b === 1 && prevClk === 0) mem = a;
      prevClk = b;
      return { outs: [mem, (mem ? 0 : 1) as Bit], mem, prevClk };
    }
  }
}

/** Propagates all signals through `circuit` until steady state (max 20 iterations). */
export function simulateCircuit(circuit: LogicCircuit): SimResult {
  const outputs: Record<string, Bit[]> = {};
  const inputs: Record<string, Bit[]> = {};
  const nextMem: Record<string, { mem: Bit; prevClk: Bit }> = {};

  for (const n of circuit.nodes) {
    const spec = NODE_SPECS[n.kind];
    outputs[n.id] = spec.outPorts.map((_, idx) => (n.kind === 'INPUT' || n.kind === 'CLOCK' ? (n.state ?? 0) : idx === 0 && (n.kind === 'SR_LATCH' || n.kind === 'D_FF') ? (n.mem ?? 0) : 0));
    inputs[n.id] = spec.inPorts.map(() => 0);
    nextMem[n.id] = { mem: n.mem ?? 0, prevClk: n.prevClk ?? 0 };
  }

  // Incoming wires grouped by target node
  const incoming = new Map<string, LogicWire[]>();
  for (const w of circuit.wires) {
    const arr = incoming.get(w.toId);
    if (arr) arr.push(w);
    else incoming.set(w.toId, [w]);
  }

  for (let round = 0; round < 20; round++) {
    let changed = false;
    for (const n of circuit.nodes) {
      const spec = NODE_SPECS[n.kind];
      const ins: Bit[] = spec.inPorts.map(() => 0);
      for (const w of incoming.get(n.id) ?? []) {
        const val = outputs[w.fromId]?.[w.fromPort] ?? 0;
        if (w.toPort >= 0 && w.toPort < ins.length && val === 1) ins[w.toPort] = 1;
      }
      inputs[n.id] = ins;
      const res = evalNode(n, ins, nextMem[n.id]);
      nextMem[n.id] = { mem: res.mem, prevClk: res.prevClk };
      const prev = outputs[n.id];
      if (res.outs.length !== prev.length || res.outs.some((v, idx) => v !== prev[idx])) {
        outputs[n.id] = res.outs;
        changed = true;
      }
    }
    if (!changed) break;
  }

  return { outputs, inputs, nextMem };
}

export type TruthTable = {
  inputLabels: string[];
  outputLabels: string[];
  rows: { ins: Bit[]; outs: Bit[]; active: boolean }[];
};

/** Generates a complete truth table for combinational circuits with 1–4 INPUT nodes and >= 1 LED output. */
export function buildTruthTable(circuit: LogicCircuit): TruthTable | null {
  const inNodes = circuit.nodes.filter((n) => n.kind === 'INPUT');
  const outNodes = circuit.nodes.filter((n) => n.kind === 'LED');
  if (inNodes.length < 1 || inNodes.length > 4 || outNodes.length < 1) return null;

  const inputLabels = inNodes.map((n, i) => n.label || `IN${i + 1}`);
  const outputLabels = outNodes.map((n, i) => n.label || `LED${i + 1}`);
  const currentBits = inNodes.map((n) => n.state ?? 0);
  const count = 1 << inNodes.length;
  const rows: TruthTable['rows'] = [];

  for (let mask = 0; mask < count; mask++) {
    const bits: Bit[] = inNodes.map((_, idx) => (((mask >> (inNodes.length - 1 - idx)) & 1) as Bit));
    const cloned: LogicCircuit = {
      ...circuit,
      nodes: circuit.nodes.map((n) => {
        const pos = inNodes.findIndex((x) => x.id === n.id);
        return pos >= 0 ? { ...n, state: bits[pos] } : n;
      }),
    };
    const sim = simulateCircuit(cloned);
    const outs: Bit[] = outNodes.map((n) => sim.inputs[n.id]?.[0] ?? 0);
    const active = bits.every((b, idx) => b === currentBits[idx]);
    rows.push({ ins: bits, outs, active });
  }

  return { inputLabels, outputLabels, rows };
}

/** 7-segment display bitmask for hex digits 0–F: [a(top), b(tr), c(br), d(bot), e(bl), f(tl), g(mid)]. */
export const SEVEN_SEG_MAP: number[][] = [
  [1, 1, 1, 1, 1, 1, 0], // 0
  [0, 1, 1, 0, 0, 0, 0], // 1
  [1, 1, 0, 1, 1, 0, 1], // 2
  [1, 1, 1, 1, 0, 0, 1], // 3
  [0, 1, 1, 0, 0, 1, 1], // 4
  [1, 0, 1, 1, 0, 1, 1], // 5
  [1, 0, 1, 1, 1, 1, 1], // 6
  [1, 1, 1, 0, 0, 0, 0], // 7
  [1, 1, 1, 1, 1, 1, 1], // 8
  [1, 1, 1, 1, 0, 1, 1], // 9
  [1, 1, 1, 0, 1, 1, 1], // A
  [0, 0, 1, 1, 1, 1, 1], // b
  [1, 0, 0, 1, 1, 1, 0], // C
  [0, 1, 1, 1, 1, 0, 1], // d
  [1, 0, 0, 1, 1, 1, 1], // E
  [1, 0, 0, 0, 1, 1, 1], // F
];

// ---------- Guided Learning Presets ----------
export const LOGIC_PRESETS: LogicCircuit[] = [
  {
    id: 'gates',
    name: 'Grundgatter (AND & XOR)',
    description: 'Schalte A und B um und beobachte, wie AND und XOR reagieren.',
    nodes: [
      { id: 'a', kind: 'INPUT', x: 40, y: 65, label: 'A', state: 1 },
      { id: 'b', kind: 'INPUT', x: 40, y: 175, label: 'B', state: 0 },
      { id: 'g1', kind: 'AND', x: 220, y: 55 },
      { id: 'g2', kind: 'XOR', x: 220, y: 165 },
      { id: 'l1', kind: 'LED', x: 400, y: 59, label: 'A ∧ B' },
      { id: 'l2', kind: 'LED', x: 400, y: 169, label: 'A ⊕ B' },
    ],
    wires: [
      { id: 'w1', fromId: 'a', fromPort: 0, toId: 'g1', toPort: 0 },
      { id: 'w2', fromId: 'b', fromPort: 0, toId: 'g1', toPort: 1 },
      { id: 'w3', fromId: 'a', fromPort: 0, toId: 'g2', toPort: 0 },
      { id: 'w4', fromId: 'b', fromPort: 0, toId: 'g2', toPort: 1 },
      { id: 'w5', fromId: 'g1', fromPort: 0, toId: 'l1', toPort: 0 },
      { id: 'w6', fromId: 'g2', fromPort: 0, toId: 'l2', toPort: 0 },
    ],
  },
  {
    id: 'half-adder',
    name: 'Halbaddierer (1 + 1)',
    description: 'So addiert ein Prozessor zwei Bits: XOR liefert die Summe S, AND den Übertrag C.',
    nodes: [
      { id: 'a', kind: 'INPUT', x: 40, y: 65, label: 'A', state: 1 },
      { id: 'b', kind: 'INPUT', x: 40, y: 175, label: 'B', state: 1 },
      { id: 'xor', kind: 'XOR', x: 220, y: 55 },
      { id: 'and', kind: 'AND', x: 220, y: 165 },
      { id: 'sum', kind: 'LED', x: 410, y: 59, label: 'Summe' },
      { id: 'cry', kind: 'LED', x: 410, y: 169, label: 'Übertrag' },
    ],
    wires: [
      { id: 'w1', fromId: 'a', fromPort: 0, toId: 'xor', toPort: 0 },
      { id: 'w2', fromId: 'b', fromPort: 0, toId: 'xor', toPort: 1 },
      { id: 'w3', fromId: 'a', fromPort: 0, toId: 'and', toPort: 0 },
      { id: 'w4', fromId: 'b', fromPort: 0, toId: 'and', toPort: 1 },
      { id: 'w5', fromId: 'xor', fromPort: 0, toId: 'sum', toPort: 0 },
      { id: 'w6', fromId: 'and', fromPort: 0, toId: 'cry', toPort: 0 },
    ],
  },
  {
    id: 'full-adder',
    name: 'Volladdierer (mit Cin)',
    description: 'Addiert A + B + eingehenden Übertrag Cin – die Grundlage jeder CPU-ALU.',
    nodes: [
      { id: 'a', kind: 'INPUT', x: 35, y: 40, label: 'A', state: 1 },
      { id: 'b', kind: 'INPUT', x: 35, y: 120, label: 'B', state: 1 },
      { id: 'cin', kind: 'INPUT', x: 35, y: 200, label: 'Cin', state: 1 },
      { id: 'fa', kind: 'FULL_ADDER', x: 220, y: 105 },
      { id: 's', kind: 'LED', x: 410, y: 80, label: 'Summe' },
      { id: 'co', kind: 'LED', x: 410, y: 165, label: 'Cout' },
    ],
    wires: [
      { id: 'w1', fromId: 'a', fromPort: 0, toId: 'fa', toPort: 0 },
      { id: 'w2', fromId: 'b', fromPort: 0, toId: 'fa', toPort: 1 },
      { id: 'w3', fromId: 'cin', fromPort: 0, toId: 'fa', toPort: 2 },
      { id: 'w4', fromId: 'fa', fromPort: 0, toId: 's', toPort: 0 },
      { id: 'w5', fromId: 'fa', fromPort: 1, toId: 'co', toPort: 0 },
    ],
  },
  {
    id: 'adder-7seg',
    name: '2-Bit-Addierer + 7-Segment',
    description: 'Addiert zwei 2-Bit-Zahlen (A1A0 + B1B0) und zeigt das Ergebnis direkt als Dezimalziffer 0–6.',
    nodes: [
      { id: 'a0', kind: 'INPUT', x: 25, y: 30, label: 'A0 (1)', state: 1 },
      { id: 'b0', kind: 'INPUT', x: 25, y: 90, label: 'B0 (1)', state: 1 },
      { id: 'a1', kind: 'INPUT', x: 25, y: 165, label: 'A1 (2)', state: 1 },
      { id: 'b1', kind: 'INPUT', x: 25, y: 225, label: 'B1 (2)', state: 0 },
      { id: 'ha', kind: 'HALF_ADDER', x: 175, y: 45 },
      { id: 'fa', kind: 'FULL_ADDER', x: 320, y: 160 },
      { id: 'seg', kind: 'SEVENSEG', x: 495, y: 95, label: 'Ergebnis' },
    ],
    wires: [
      { id: 'w1', fromId: 'a0', fromPort: 0, toId: 'ha', toPort: 0 },
      { id: 'w2', fromId: 'b0', fromPort: 0, toId: 'ha', toPort: 1 },
      { id: 'w3', fromId: 'a1', fromPort: 0, toId: 'fa', toPort: 0 },
      { id: 'w4', fromId: 'b1', fromPort: 0, toId: 'fa', toPort: 1 },
      { id: 'w5', fromId: 'ha', fromPort: 1, toId: 'fa', toPort: 2 },
      { id: 'w6', fromId: 'fa', fromPort: 1, toId: 'seg', toPort: 1 },
      { id: 'w7', fromId: 'fa', fromPort: 0, toId: 'seg', toPort: 2 },
      { id: 'w8', fromId: 'ha', fromPort: 0, toId: 'seg', toPort: 3 },
    ],
  },
  {
    id: 'memory',
    name: '1-Bit-Speicher (Flip-Flop)',
    description: 'So speichert ein Computer ein Bit: D setzen, dann Takt (CLK) von 0 auf 1 schalten – Q merkt sich den Wert!',
    nodes: [
      { id: 'd', kind: 'INPUT', x: 40, y: 75, label: 'Daten D', state: 1 },
      { id: 'clk', kind: 'CLOCK', x: 40, y: 170, label: 'Takt', state: 0 },
      { id: 'ff', kind: 'D_FF', x: 225, y: 110, mem: 0, prevClk: 0 },
      { id: 'q', kind: 'LED', x: 415, y: 82, label: 'Q (Bit)' },
      { id: 'qn', kind: 'LED', x: 415, y: 162, label: 'Q̄' },
    ],
    wires: [
      { id: 'w1', fromId: 'd', fromPort: 0, toId: 'ff', toPort: 0 },
      { id: 'w2', fromId: 'clk', fromPort: 0, toId: 'ff', toPort: 1 },
      { id: 'w3', fromId: 'ff', fromPort: 0, toId: 'q', toPort: 0 },
      { id: 'w4', fromId: 'ff', fromPort: 1, toId: 'qn', toPort: 0 },
    ],
  },
  {
    id: 'mux',
    name: '2:1 Multiplexer (Datenweiche)',
    description: 'Mit dem Steuerbit Sel wählt die CPU, ob Eingang D0 oder D1 an den Ausgang Y durchgeschaltet wird.',
    nodes: [
      { id: 'd0', kind: 'INPUT', x: 35, y: 40, label: 'D0', state: 1 },
      { id: 'd1', kind: 'INPUT', x: 35, y: 120, label: 'D1', state: 0 },
      { id: 'sel', kind: 'INPUT', x: 35, y: 200, label: 'Sel', state: 0 },
      { id: 'mux', kind: 'MUX2', x: 225, y: 105 },
      { id: 'y', kind: 'LED', x: 415, y: 121, label: 'Ausgang Y' },
    ],
    wires: [
      { id: 'w1', fromId: 'd0', fromPort: 0, toId: 'mux', toPort: 0 },
      { id: 'w2', fromId: 'd1', fromPort: 0, toId: 'mux', toPort: 1 },
      { id: 'w3', fromId: 'sel', fromPort: 0, toId: 'mux', toPort: 2 },
      { id: 'w4', fromId: 'mux', fromPort: 0, toId: 'y', toPort: 0 },
    ],
  },
];

// ---------- Educational Fetch-Decode-Execute Mini-CPU ----------
export type CpuPhase = 'FETCH' | 'DECODE' | 'EXECUTE' | 'HALT';

export type CpuProgram = {
  id: string;
  name: string;
  summary: string;
  /** 16 bytes of RAM: instructions in low addresses (0..9), data in high addresses (10..15). */
  ram: number[];
  /** Human-readable disassembly per address. */
  labels: Record<number, string>;
};

// Simple 8-bit instruction encoding: high nibble = opcode (0..7), low nibble = 4-bit address/operand (0..15)
// 1 = LOAD [addr] -> ACC
// 2 = ADD  [addr] -> ACC = ACC + RAM[addr]
// 3 = SUB  [addr] -> ACC = ACC - RAM[addr]
// 4 = STORE [addr] -> RAM[addr] = ACC
// 5 = JZ   addr   -> if ACC == 0: PC = addr
// 6 = JMP  addr   -> PC = addr
// 7 = HALT
const op = (code: number, arg: number) => ((code & 0xf) << 4) | (arg & 0xf);

export function decodeInstruction(byte: number): { mnemonic: string; opcode: number; arg: number } {
  const opcode = (byte >> 4) & 0xf;
  const arg = byte & 0xf;
  switch (opcode) {
    case 1: return { mnemonic: `LOAD [${arg}]`, opcode, arg };
    case 2: return { mnemonic: `ADD [${arg}]`, opcode, arg };
    case 3: return { mnemonic: `SUB [${arg}]`, opcode, arg };
    case 4: return { mnemonic: `STORE [${arg}]`, opcode, arg };
    case 5: return { mnemonic: `JZ ${arg}`, opcode, arg };
    case 6: return { mnemonic: `JMP ${arg}`, opcode, arg };
    case 7: return { mnemonic: 'HALT', opcode, arg };
    default: return { mnemonic: `DATA ${byte}`, opcode, arg };
  }
}

export const CPU_PROGRAMS: CpuProgram[] = [
  {
    id: 'add',
    name: 'Addition: 5 + 3 = 8',
    summary: 'Lädt 5 aus RAM[10], addiert 3 aus RAM[11] in der ALU und speichert das Ergebnis 8 in RAM[12].',
    ram: [op(1, 10), op(2, 11), op(4, 12), op(7, 0), 0, 0, 0, 0, 0, 0, 5, 3, 0, 0, 0, 0],
    labels: { 10: 'Zahl A = 5', 11: 'Zahl B = 3', 12: 'Ergebnis' },
  },
  {
    id: 'countdown',
    name: 'Countdown-Schleife (3 → 0)',
    summary: 'Zählt RAM[10] schrittweise herunter und prüft per Zero-Flag (JZ), ob die Schleife fertig ist.',
    ram: [op(1, 10), op(5, 5), op(3, 11), op(4, 10), op(6, 0), op(7, 0), 0, 0, 0, 0, 3, 1, 0, 0, 0, 0],
    labels: { 10: 'Zähler', 11: 'Schritt = 1' },
  },
  {
    id: 'mul',
    name: 'Multiplikation (3 × 4 = 12)',
    summary: 'Addiert 4 insgesamt 3-mal in RAM[12] – genau so rechnen einfache CPUs ohne Hardware-Multiplizierer.',
    ram: [op(1, 10), op(5, 8), op(3, 13), op(4, 10), op(1, 12), op(2, 11), op(4, 12), op(6, 0), op(7, 0), 0, 3, 4, 0, 1, 0, 0],
    labels: { 10: 'Zähler = 3', 11: 'Summand = 4', 12: 'Produkt', 13: 'Eins = 1' },
  },
];

export type CpuState = {
  programId: string;
  pc: number;
  ir: number;
  acc: number;
  zero: boolean;
  phase: CpuPhase;
  cycle: number;
  ram: number[];
  activeBus: 'none' | 'ram-ir' | 'ir-cu' | 'ram-alu' | 'alu-acc' | 'acc-ram' | 'cu-pc';
  lastRamAddr: number | null;
  narration: string;
};

export function createCpuState(programId = CPU_PROGRAMS[0].id): CpuState {
  const prog = CPU_PROGRAMS.find((p) => p.id === programId) ?? CPU_PROGRAMS[0];
  return {
    programId: prog.id,
    pc: 0,
    ir: 0,
    acc: 0,
    zero: true,
    phase: 'FETCH',
    cycle: 0,
    ram: [...prog.ram],
    activeBus: 'none',
    lastRamAddr: null,
    narration: 'Bereit! Klicke auf „Nächster Schritt“, um den ersten FETCH-Takt auszuführen.',
  };
}

/** Executes one micro-step (FETCH → DECODE → EXECUTE) of the educational CPU. */
export function stepCpu(s: CpuState): CpuState {
  if (s.phase === 'HALT') return s;

  if (s.phase === 'FETCH') {
    const addr = s.pc & 0xf;
    const ir = s.ram[addr] ?? 0;
    const dec = decodeInstruction(ir);
    return {
      ...s,
      ir,
      pc: (addr + 1) & 0xf,
      phase: 'DECODE',
      cycle: s.cycle + 1,
      activeBus: 'ram-ir',
      lastRamAddr: addr,
      narration: `FETCH: Steuerwerk holt Befehl „${dec.mnemonic}“ aus RAM[${addr}] ins Befehlsregister IR und erhöht PC auf ${(addr + 1) & 0xf}.`,
    };
  }

  if (s.phase === 'DECODE') {
    const dec = decodeInstruction(s.ir);
    const explain: Record<number, string> = {
      1: `Lade den Wert aus Speicherzelle RAM[${dec.arg}] in den Akkumulator ACC.`,
      2: `Addiere den Wert aus RAM[${dec.arg}] über die ALU zu ACC.`,
      3: `Subtrahiere den Wert aus RAM[${dec.arg}] über die ALU von ACC.`,
      4: `Schreibe den aktuellen Wert aus ACC in Speicherzelle RAM[${dec.arg}].`,
      5: `Wenn ACC == 0 (Zero-Flag aktiv), springe zu Adresse ${dec.arg}.`,
      6: `Springe unbedingt zu Programmadresse ${dec.arg}.`,
      7: 'Programm beenden (HALT).',
    };
    return {
      ...s,
      phase: 'EXECUTE',
      activeBus: 'ir-cu',
      lastRamAddr: null,
      narration: `DECODE: Steuerwerk entschlüsselt „${dec.mnemonic}“ → ${explain[dec.opcode] ?? 'Keine Operation.'}`,
    };
  }

  // EXECUTE
  const dec = decodeInstruction(s.ir);
  const ram = [...s.ram];
  switch (dec.opcode) {
    case 1: {
      const val = ram[dec.arg] ?? 0;
      return {
        ...s,
        acc: val,
        zero: val === 0,
        phase: 'FETCH',
        activeBus: 'ram-alu',
        lastRamAddr: dec.arg,
        narration: `EXECUTE: Wert ${val} aus RAM[${dec.arg}] wurde in ACC geladen (Zero-Flag = ${val === 0 ? 1 : 0}).`,
      };
    }
    case 2: {
      const rhs = ram[dec.arg] ?? 0;
      const next = (s.acc + rhs) & 0xff;
      return {
        ...s,
        acc: next,
        zero: next === 0,
        phase: 'FETCH',
        activeBus: 'alu-acc',
        lastRamAddr: dec.arg,
        narration: `EXECUTE: ALU rechnet ${s.acc} + ${rhs} = ${next} und legt das Ergebnis in ACC ab.`,
      };
    }
    case 3: {
      const rhs = ram[dec.arg] ?? 0;
      const next = Math.max(0, s.acc - rhs);
      return {
        ...s,
        acc: next,
        zero: next === 0,
        phase: 'FETCH',
        activeBus: 'alu-acc',
        lastRamAddr: dec.arg,
        narration: `EXECUTE: ALU rechnet ${s.acc} − ${rhs} = ${next} → ACC = ${next}, Zero-Flag = ${next === 0 ? 1 : 0}.`,
      };
    }
    case 4: {
      ram[dec.arg] = s.acc;
      return {
        ...s,
        ram,
        phase: 'FETCH',
        activeBus: 'acc-ram',
        lastRamAddr: dec.arg,
        narration: `EXECUTE: ACC (${s.acc}) wurde in Speicherzelle RAM[${dec.arg}] geschrieben.`,
      };
    }
    case 5: {
      const jump = s.zero;
      return {
        ...s,
        pc: jump ? dec.arg : s.pc,
        phase: 'FETCH',
        activeBus: 'cu-pc',
        lastRamAddr: null,
        narration: jump
          ? `EXECUTE: Zero-Flag ist 1 → Programmzähler PC springt auf Adresse ${dec.arg}.`
          : `EXECUTE: Zero-Flag ist 0 → kein Sprung, PC bleibt bei ${s.pc}.`,
      };
    }
    case 6:
      return {
        ...s,
        pc: dec.arg,
        phase: 'FETCH',
        activeBus: 'cu-pc',
        lastRamAddr: null,
        narration: `EXECUTE: Sprungbefehl setzt PC direkt auf Adresse ${dec.arg}.`,
      };
    case 7:
    default:
      return {
        ...s,
        phase: 'HALT',
        activeBus: 'none',
        lastRamAddr: null,
        narration: `HALT: Programm nach ${s.cycle} Takten beendet! Endergebnis in ACC = ${s.acc}.`,
      };
  }
}

/** Matches a skill/lesson topic to the most relevant Logisim preset or CPU mode for automatic embedding in Skills. */
export function matchLogicPresetForTopic(topic: string, domain?: string): { mode: 'circuit' | 'cpu'; preset?: string } | null {
  if (domain && domain !== 'general' && domain !== 'java' && domain !== 'math' && domain !== 'software') return null;
  const t = topic.toLowerCase();
  if (/\b(cpu|prozessor|mikroprozessor|von[- ]?neumann|fetch[- ]?decode|steuerwerk|rechnerarchitektur|maschinensprache|assembler)\b/.test(t)) {
    return { mode: 'cpu' };
  }
  if (/\b(flip[- ]?flop|sr[- ]?latch|d[- ]?latch|latch|schieberegister|schaltwerk|taktsignal|taktgeber)\b|sequentielle[rnms]?\s+(schalt|logik)/.test(t)) {
    return { mode: 'circuit', preset: 'memory' };
  }
  if (/\b(volladdierer|halbaddierer|addierer|binär[- ]?addition|alu|rechenwerk)\b/.test(t)) {
    return { mode: 'circuit', preset: 'full-adder' };
  }
  if (/\b(multiplexer|mux|demultiplexer|datenweiche)\b/.test(t)) {
    return { mode: 'circuit', preset: 'mux' };
  }
  if (/\b(logikgatter|schaltnetz|schaltalgebra|digitaltechnik|wahrheitstabelle|and[- ]?gatter|or[- ]?gatter|xor[- ]?gatter|nand[- ]?gatter|nor[- ]?gatter|nand)\b|boolesche[rnms]?\s+algebra/.test(t)) {
    return { mode: 'circuit', preset: 'gates' };
  }
  return null;
}
