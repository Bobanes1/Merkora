/**
 * Pure-TypeScript Modified Nodal Analysis (MNA) DC circuit simulator.
 * Solves 2–12 node resistor / lamp / switch / voltage-source networks deterministically
 * via Gaussian elimination with partial pivoting.
 */

export type CircuitTemplate = 'series' | 'parallel' | 'divider' | 'mixed';

export type CircuitComponentKind = 'source' | 'resistor' | 'lamp' | 'switch';

export interface CircuitComponent {
  id: string;
  label: string;
  kind: CircuitComponentKind;
  /** Positive / start terminal node ID */
  nodeA: string;
  /** Negative / end terminal node ID */
  nodeB: string;
  /** DC voltage in V (for 'source') */
  voltage?: number;
  /** Resistance in Ohm (for 'resistor' | 'lamp') */
  resistance?: number;
  /** Switch state (for 'switch') */
  closed?: boolean;
  /** Maximum rated power in W before overload warning */
  maxPower?: number;
  /** Nominal power in W for full lamp glow */
  ratedPower?: number;
  /** Whether the user can adjust this part's value */
  editable?: boolean;
}

export interface CircuitSpec {
  template: CircuitTemplate;
  title: string;
  description: string;
  groundNode: string;
  nodes: string[];
  components: CircuitComponent[];
}

export interface ComponentResult {
  id: string;
  label: string;
  kind: CircuitComponentKind;
  nodeA: string;
  nodeB: string;
  /** Potential at nodeA (V) */
  va: number;
  /** Potential at nodeB (V) */
  vb: number;
  /** Voltage drop U = va - vb (V) */
  voltage: number;
  /** Current I from nodeA -> nodeB (A); for 'source', positive = delivered out of nodeA (+) */
  current: number;
  /** Electrical power P = |U * I| (W) */
  power: number;
  /** Effective resistance (Ohm), null for source or open switch */
  resistance: number | null;
  /** Lamp brightness normalized to 0..1 */
  brightness: number;
  /** True when P > maxPower or short-circuit current exceeds safe rating */
  overloaded: boolean;
  /** Switch closed state */
  closed?: boolean;
}

export interface KirchhoffCheck {
  /** Max voltage loop residual (V), ideally 0 */
  meshResidualV: number;
  /** Max KCL node current sum residual (A), ideally 0 */
  nodeResidualA: number;
  /** Readable KVL (Maschenregel) verification string */
  kvlSummary: string;
  /** Readable KCL (Knotenregel) verification string */
  kclSummary: string;
  /** True when KVL and KCL hold within numerical tolerance */
  valid: boolean;
}

export interface CircuitSolution {
  template: CircuitTemplate;
  valid: boolean;
  error?: string;
  nodeVoltages: Record<string, number>;
  components: Record<string, ComponentResult>;
  componentList: ComponentResult[];
  sourceVoltage: number;
  totalCurrent: number;
  equivalentResistance: number | null;
  totalPower: number;
  /** Output node voltage U_out (for divider or midpoint node), null if absent */
  outputVoltage: number | null;
  anyOverloaded: boolean;
  kirchhoff: KirchhoffCheck;
}

export type CircuitGoalMetric = 'V' | 'I' | 'P' | 'R_eq';

export interface CircuitGoal {
  /** Component ID (e.g. 'R1', 'R2', 'L1'), node ID (e.g. 'OUT'), or 'total' */
  target: string;
  metric: CircuitGoalMetric;
  value: number;
  /** Absolute tolerance (defaults to max(5% of |value|, 0.02)) */
  tol?: number;
}

export interface CircuitGoalCheck {
  met: boolean;
  actual: number | null;
  expected: number;
  tol: number;
  diff: number | null;
  unit: string;
  message: string;
}

export interface CircuitPresetMission {
  id: string;
  title: string;
  template: CircuitTemplate;
  voltage: number;
  editableParts?: Partial<Record<string, number>>;
  goal: CircuitGoal;
  ask: string;
  hint: string;
}

const R_SWITCH_CLOSED = 1e-5; // 10 µΩ contact resistance
const R_SWITCH_OPEN = 1e9; // 1 GΩ insulation resistance
const G_MIN = 1e-12; // SPICE-style shunt conductance to prevent singular floating islands
const MIN_RESISTANCE = 1e-3;
const CURRENT_ZERO_EPS = 1e-6;
const SHORT_CIRCUIT_CURRENT_A = 1.5;

/**
 * Solves A * x = b deterministically using Gaussian elimination with partial pivoting.
 * Returns null if the system is singular or malformed.
 */
export function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  if (n === 0 || b.length !== n) return null;

  // Build augmented matrix copy
  const M: number[][] = new Array(n);
  for (let i = 0; i < n; i++) {
    if (A[i].length !== n) return null;
    const row = new Array<number>(n + 1);
    for (let j = 0; j < n; j++) row[j] = A[i][j];
    row[n] = b[i];
    M[i] = row;
  }

  for (let col = 0; col < n; col++) {
    // Partial pivoting
    let pivotRow = col;
    let maxAbs = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(M[r][col]);
      if (val > maxAbs) {
        maxAbs = val;
        pivotRow = r;
      }
    }

    if (!Number.isFinite(maxAbs) || maxAbs < 1e-13) {
      return null;
    }

    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }

    const pivot = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      if (factor === 0) continue;
      M[r][col] = 0;
      for (let c = col + 1; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  // Back-substitution
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    const diag = M[i][i];
    if (!Number.isFinite(diag) || Math.abs(diag) < 1e-13) return null;
    x[i] = sum / diag;
    if (!Number.isFinite(x[i])) return null;
  }

  return x;
}

const COMPONENT_ALIASES: Record<string, string[]> = {
  R1: ['L1', 'LAMP1', 'LAMPE1'],
  R2: ['L2', 'LAMP2', 'LAMPE2'],
  R3: ['L3', 'LAMP3', 'LAMPE3'],
  RL: ['LOAD', 'LAST', 'L1'],
  V1: ['U', 'U0', 'U_GES', 'VCC', 'VS', 'SOURCE', 'QUELLE'],
  S1: ['SW1', 'SWITCH1'],
  S2: ['SW2', 'SWITCH2'],
  S0: ['SW0', 'MAIN', 'HAUPTSCHALTER'],
};

function resolveComponentKey(components: CircuitComponent[], rawKey: string): string | null {
  const norm = rawKey.trim().toUpperCase();
  const direct = components.find((c) => c.id.toUpperCase() === norm);
  if (direct) return direct.id;
  for (const c of components) {
    const aliases = COMPONENT_ALIASES[c.id.toUpperCase()] ?? [];
    if (aliases.includes(norm)) return c.id;
  }
  return null;
}

/**
 * Creates one of the 4 deterministic, pedagogical circuit templates.
 */
export function createCircuitTemplate(
  template: CircuitTemplate,
  voltage = 12,
  editableParts?: Partial<Record<string, number>>,
): CircuitSpec {
  const v = Math.max(1.5, Math.min(24, Number.isFinite(voltage) ? voltage : 12));
  let spec: CircuitSpec;

  switch (template) {
    case 'series':
      spec = {
        template: 'series',
        title: 'Reihenschaltung',
        description: 'Strom fließt nacheinander durch beide Verbraucher: gleicher Strom I, Spannungen addieren sich (U = U₁ + U₂).',
        groundNode: 'GND',
        nodes: ['GND', 'N1', 'N2', 'N3'],
        components: [
          { id: 'V1', label: 'Quelle U₀', kind: 'source', nodeA: 'N1', nodeB: 'GND', voltage: v, editable: true },
          { id: 'S1', label: 'Schalter S1', kind: 'switch', nodeA: 'N1', nodeB: 'N2', closed: true, editable: true },
          { id: 'R1', label: 'Lampe L1 (R1)', kind: 'lamp', nodeA: 'N2', nodeB: 'N3', resistance: 100, ratedPower: 0.6, maxPower: 2.2, editable: true },
          { id: 'R2', label: 'Lampe L2 (R2)', kind: 'lamp', nodeA: 'N3', nodeB: 'GND', resistance: 200, ratedPower: 0.6, maxPower: 2.2, editable: true },
        ],
      };
      break;

    case 'parallel':
      spec = {
        template: 'parallel',
        title: 'Parallelschaltung',
        description: 'Jeder Zweig liegt an der vollen Quellspannung U₀; der Gesamtstrom teilt sich am Knoten auf (I_ges = I₁ + I₂).',
        groundNode: 'GND',
        nodes: ['GND', 'N1', 'N2', 'NA', 'NB'],
        components: [
          { id: 'V1', label: 'Quelle U₀', kind: 'source', nodeA: 'N1', nodeB: 'GND', voltage: v, editable: true },
          { id: 'S0', label: 'Hauptschalter S0', kind: 'switch', nodeA: 'N1', nodeB: 'N2', closed: true, editable: true },
          { id: 'S1', label: 'Schalter S1', kind: 'switch', nodeA: 'N2', nodeB: 'NA', closed: true, editable: true },
          { id: 'R1', label: 'Zweig A · L1 (R1)', kind: 'lamp', nodeA: 'NA', nodeB: 'GND', resistance: 120, ratedPower: 1.4, maxPower: 3.5, editable: true },
          { id: 'S2', label: 'Schalter S2', kind: 'switch', nodeA: 'N2', nodeB: 'NB', closed: true, editable: true },
          { id: 'R2', label: 'Zweig B · L2 (R2)', kind: 'lamp', nodeA: 'NB', nodeB: 'GND', resistance: 240, ratedPower: 1.4, maxPower: 3.5, editable: true },
        ],
      };
      break;

    case 'divider':
      spec = {
        template: 'divider',
        title: 'Spannungsteiler',
        description: 'Teilt U₀ im Verhältnis R₂ / (R₁ + R₂) am Mittelabgriff OUT. Schließe S1, um den belasteten Spannungsteiler zu testen!',
        groundNode: 'GND',
        nodes: ['GND', 'N1', 'OUT', 'NL'],
        components: [
          { id: 'V1', label: 'Quelle U₀', kind: 'source', nodeA: 'N1', nodeB: 'GND', voltage: v, editable: true },
          { id: 'R1', label: 'Widerstand R1', kind: 'resistor', nodeA: 'N1', nodeB: 'OUT', resistance: 100, maxPower: 3.0, editable: true },
          { id: 'R2', label: 'Widerstand R2', kind: 'resistor', nodeA: 'OUT', nodeB: 'GND', resistance: 100, maxPower: 3.0, editable: true },
          { id: 'S1', label: 'Last-Schalter S1', kind: 'switch', nodeA: 'OUT', nodeB: 'NL', closed: false, editable: true },
          { id: 'RL', label: 'Last-Lampe RL', kind: 'lamp', nodeA: 'NL', nodeB: 'GND', resistance: 200, ratedPower: 0.5, maxPower: 2.5, editable: true },
        ],
      };
      break;

    case 'mixed':
      spec = {
        template: 'mixed',
        title: 'Gemischte Schaltung',
        description: 'Vorwiderstand R1 in Reihe mit zwei parallelen Lampen (L1 ∥ L2). Öffne S2 und beobachte, wie sich Spannung & Helligkeit ändern!',
        groundNode: 'GND',
        nodes: ['GND', 'N1', 'N2', 'N3', 'N4'],
        components: [
          { id: 'V1', label: 'Quelle U₀', kind: 'source', nodeA: 'N1', nodeB: 'GND', voltage: v, editable: true },
          { id: 'S1', label: 'Hauptschalter S1', kind: 'switch', nodeA: 'N1', nodeB: 'N2', closed: true, editable: true },
          { id: 'R1', label: 'Vorwiderstand R1', kind: 'resistor', nodeA: 'N2', nodeB: 'N3', resistance: 60, maxPower: 3.0, editable: true },
          { id: 'R2', label: 'Lampe L1 (R2)', kind: 'lamp', nodeA: 'N3', nodeB: 'GND', resistance: 120, ratedPower: 0.65, maxPower: 2.5, editable: true },
          { id: 'S2', label: 'Zweigschalter S2', kind: 'switch', nodeA: 'N3', nodeB: 'N4', closed: true, editable: true },
          { id: 'R3', label: 'Lampe L2 (R3)', kind: 'lamp', nodeA: 'N4', nodeB: 'GND', resistance: 120, ratedPower: 0.65, maxPower: 2.5, editable: true },
        ],
      };
      break;
  }

  if (editableParts) {
    for (const [rawKey, rawVal] of Object.entries(editableParts)) {
      if (typeof rawVal !== 'number' || !Number.isFinite(rawVal)) continue;
      const compId = resolveComponentKey(spec.components, rawKey);
      if (!compId) continue;
      const comp = spec.components.find((c) => c.id === compId);
      if (!comp) continue;
      if (comp.kind === 'source') {
        comp.voltage = Math.max(1.5, Math.min(24, rawVal));
      } else if (comp.kind === 'switch') {
        comp.closed = rawVal > 0;
      } else {
        comp.resistance = Math.max(10, Math.min(1000, rawVal));
      }
    }
  }

  return spec;
}

function fmtNum(v: number, digits = 2): string {
  return v.toFixed(digits).replace('.', ',');
}

function fmtCurrentShort(amps: number): string {
  const abs = Math.abs(amps);
  if (abs < 1) return `${fmtNum(amps * 1000, 1)} mA`;
  return `${fmtNum(amps, 3)} A`;
}

/**
 * Solves any 2–12 node DC circuit via Modified Nodal Analysis (MNA).
 */
export function solveCircuit(spec: CircuitSpec): CircuitSolution {
  const uniqueNodes = Array.from(new Set(spec.nodes));
  const ground = spec.groundNode || 'GND';
  if (!uniqueNodes.includes(ground)) uniqueNodes.unshift(ground);

  const nonGroundNodes = uniqueNodes.filter((n) => n !== ground);
  const nodeIndex = new Map<string, number>();
  nonGroundNodes.forEach((n, idx) => nodeIndex.set(n, idx));

  const sources = spec.components.filter((c) => c.kind === 'source');
  const n = nonGroundNodes.length;
  const m = sources.length;
  const dim = n + m;

  const emptySolution = (error: string): CircuitSolution => ({
    template: spec.template,
    valid: false,
    error,
    nodeVoltages: { [ground]: 0 },
    components: {},
    componentList: [],
    sourceVoltage: sources[0]?.voltage ?? 0,
    totalCurrent: 0,
    equivalentResistance: null,
    totalPower: 0,
    outputVoltage: null,
    anyOverloaded: false,
    kirchhoff: {
      meshResidualV: 0,
      nodeResidualA: 0,
      kvlSummary: 'Netzwerk nicht lösbar',
      kclSummary: 'Netzwerk nicht lösbar',
      valid: false,
    },
  });

  if (uniqueNodes.length < 2 || uniqueNodes.length > 12 || dim === 0) {
    return emptySolution('Schaltung muss zwischen 2 und 12 Knoten besitzen.');
  }

  const A: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0));
  const rhs: number[] = new Array<number>(dim).fill(0);

  // Tiny shunt conductance for numerical stability on open branches
  for (let i = 0; i < n; i++) {
    A[i][i] += G_MIN;
  }

  // Stamp resistive / lamp / switch elements
  for (const comp of spec.components) {
    if (comp.kind === 'source') continue;
    const effR =
      comp.kind === 'switch'
        ? comp.closed
          ? R_SWITCH_CLOSED
          : R_SWITCH_OPEN
        : Math.max(MIN_RESISTANCE, comp.resistance ?? 100);
    const g = 1 / effR;
    const ia = nodeIndex.get(comp.nodeA);
    const ib = nodeIndex.get(comp.nodeB);
    if (ia !== undefined) A[ia][ia] += g;
    if (ib !== undefined) A[ib][ib] += g;
    if (ia !== undefined && ib !== undefined) {
      A[ia][ib] -= g;
      A[ib][ia] -= g;
    }
  }

  // Stamp ideal voltage sources
  sources.forEach((src, k) => {
    const row = n + k;
    const ia = nodeIndex.get(src.nodeA);
    const ib = nodeIndex.get(src.nodeB);
    if (ia !== undefined) {
      A[ia][row] += 1;
      A[row][ia] += 1;
    }
    if (ib !== undefined) {
      A[ib][row] -= 1;
      A[row][ib] -= 1;
    }
    rhs[row] = src.voltage ?? 0;
  });

  const sol = solveLinearSystem(A, rhs);
  if (!sol) {
    return emptySolution('Singuläre Schaltung (z. B. Kurzschluss idealer Spannungsquellen).');
  }

  // Extract node potentials
  const nodeVoltages: Record<string, number> = { [ground]: 0 };
  nonGroundNodes.forEach((nodeId, i) => {
    const val = sol[i];
    nodeVoltages[nodeId] = Math.abs(val) < 1e-9 ? 0 : val;
  });

  // Extract component currents, voltages, powers, brightness & overload flags
  const sourceIdxById = new Map<string, number>();
  sources.forEach((s, k) => sourceIdxById.set(s.id, k));

  const componentsMap: Record<string, ComponentResult> = {};
  const componentList: ComponentResult[] = [];
  let anyOverloaded = false;

  for (const comp of spec.components) {
    const va = nodeVoltages[comp.nodeA] ?? 0;
    const vb = nodeVoltages[comp.nodeB] ?? 0;
    const voltage = va - vb;

    let current = 0;
    let resistance: number | null = null;
    let brightness = 0;
    let overloaded = false;

    if (comp.kind === 'source') {
      const k = sourceIdxById.get(comp.id) ?? 0;
      // MNA unknown x[n+k] enters positive terminal -> delivered current is -x[n+k]
      const rawI = -sol[n + k];
      current = Math.abs(rawI) < CURRENT_ZERO_EPS ? 0 : rawI;
      overloaded = Math.abs(current) > SHORT_CIRCUIT_CURRENT_A;
    } else if (comp.kind === 'switch') {
      const effR = comp.closed ? R_SWITCH_CLOSED : R_SWITCH_OPEN;
      const rawI = voltage / effR;
      current = comp.closed ? (Math.abs(rawI) < CURRENT_ZERO_EPS ? 0 : rawI) : 0;
      resistance = comp.closed ? 0 : null;
      overloaded = Boolean(comp.closed) && Math.abs(current) > SHORT_CIRCUIT_CURRENT_A;
    } else {
      const r = Math.max(MIN_RESISTANCE, comp.resistance ?? 100);
      const rawI = voltage / r;
      current = Math.abs(rawI) < CURRENT_ZERO_EPS ? 0 : rawI;
      resistance = r;
      const p = Math.abs(voltage * current);
      if (comp.kind === 'lamp') {
        const rated = Math.max(0.05, comp.ratedPower ?? 0.8);
        brightness = p <= 1e-5 ? 0 : Math.min(1, Math.pow(p / rated, 0.55));
      }
      const pMax = comp.maxPower ?? 3.0;
      overloaded = p > pMax || Math.abs(current) > SHORT_CIRCUIT_CURRENT_A;
    }

    const power = Math.abs(voltage * current);
    if (overloaded) anyOverloaded = true;

    const res: ComponentResult = {
      id: comp.id,
      label: comp.label,
      kind: comp.kind,
      nodeA: comp.nodeA,
      nodeB: comp.nodeB,
      va,
      vb,
      voltage: Math.abs(voltage) < 1e-6 ? 0 : voltage,
      current,
      power: power < 1e-8 ? 0 : power,
      resistance,
      brightness,
      overloaded,
      ...(comp.kind === 'switch' ? { closed: Boolean(comp.closed) } : {}),
    };
    componentsMap[comp.id] = res;
    componentList.push(res);
  }

  const mainSource = sources[0] ? componentsMap[sources[0].id] : undefined;
  const sourceVoltage = mainSource?.voltage ?? 0;
  const totalCurrent = mainSource?.current ?? 0;
  const totalPower = mainSource?.power ?? 0;
  const equivalentResistance =
    Math.abs(totalCurrent) > 1e-5 ? Math.abs(sourceVoltage / totalCurrent) : null;

  const outputVoltage =
    nodeVoltages['OUT'] !== undefined
      ? nodeVoltages['OUT']
      : nodeVoltages['N3'] !== undefined
        ? nodeVoltages['N3']
        : null;

  // Verify Kirchhoff's laws across all nodes and main loop
  let maxNodeResidual = 0;
  for (const nodeId of uniqueNodes) {
    let sumLeaving = 0;
    for (const c of componentList) {
      if (c.kind === 'source') {
        // Delivered current enters nodeA and leaves nodeB
        if (c.nodeA === nodeId) sumLeaving -= c.current;
        if (c.nodeB === nodeId) sumLeaving += c.current;
      } else {
        if (c.nodeA === nodeId) sumLeaving += c.current;
        if (c.nodeB === nodeId) sumLeaving -= c.current;
      }
    }
    maxNodeResidual = Math.max(maxNodeResidual, Math.abs(sumLeaving));
  }

  const kirchhoff = buildKirchhoffSummary(spec.template, componentsMap, sourceVoltage, totalCurrent, maxNodeResidual);

  return {
    template: spec.template,
    valid: true,
    nodeVoltages,
    components: componentsMap,
    componentList,
    sourceVoltage,
    totalCurrent,
    equivalentResistance,
    totalPower,
    outputVoltage,
    anyOverloaded,
    kirchhoff,
  };
}

function buildKirchhoffSummary(
  template: CircuitTemplate,
  comps: Record<string, ComponentResult>,
  uSrc: number,
  iTot: number,
  nodeResidualA: number,
): KirchhoffCheck {
  let meshResidualV = 0;
  let kvlSummary = '';
  let kclSummary = '';

  if (template === 'series') {
    const uS1 = comps.S1?.voltage ?? 0;
    const uR1 = comps.R1?.voltage ?? 0;
    const uR2 = comps.R2?.voltage ?? 0;
    meshResidualV = Math.abs(uSrc - uS1 - uR1 - uR2);
    kvlSummary =
      Math.abs(uS1) > 0.01
        ? `U₀ (${fmtNum(uSrc)} V) − U_S1 (${fmtNum(uS1)} V) − U₁ (${fmtNum(uR1)} V) − U₂ (${fmtNum(uR2)} V) = ${fmtNum(meshResidualV)} V`
        : `U₀ (${fmtNum(uSrc)} V) − U₁ (${fmtNum(uR1)} V) − U₂ (${fmtNum(uR2)} V) = ${fmtNum(meshResidualV)} V`;
    kclSummary = `I_ges = I₁ = I₂ = ${fmtCurrentShort(iTot)}`;
  } else if (template === 'parallel') {
    const uS0 = comps.S0?.voltage ?? 0;
    const uS1 = comps.S1?.voltage ?? 0;
    const uR1 = comps.R1?.voltage ?? 0;
    const i1 = comps.R1?.current ?? 0;
    const i2 = comps.R2?.current ?? 0;
    meshResidualV = Math.abs(uSrc - uS0 - uS1 - uR1);
    kvlSummary = `Masche A: U₀ (${fmtNum(uSrc)} V) = U_L1 (${fmtNum(uR1)} V)${Math.abs(uS0 + uS1) > 0.01 ? ` + U_Schalter (${fmtNum(uS0 + uS1)} V)` : ''}`;
    kclSummary = `Knoten N2: I_ges (${fmtCurrentShort(iTot)}) = I₁ (${fmtCurrentShort(i1)}) + I₂ (${fmtCurrentShort(i2)})`;
  } else if (template === 'divider') {
    const uR1 = comps.R1?.voltage ?? 0;
    const uR2 = comps.R2?.voltage ?? 0;
    const i1 = comps.R1?.current ?? 0;
    const i2 = comps.R2?.current ?? 0;
    const iL = comps.RL?.current ?? 0;
    meshResidualV = Math.abs(uSrc - uR1 - uR2);
    kvlSummary = `U₀ (${fmtNum(uSrc)} V) − U_R1 (${fmtNum(uR1)} V) − U_out (${fmtNum(uR2)} V) = ${fmtNum(meshResidualV)} V`;
    kclSummary = `Knoten OUT: I_R1 (${fmtCurrentShort(i1)}) = I_R2 (${fmtCurrentShort(i2)}) + I_Last (${fmtCurrentShort(iL)})`;
  } else {
    const uS1 = comps.S1?.voltage ?? 0;
    const uR1 = comps.R1?.voltage ?? 0;
    const uR2 = comps.R2?.voltage ?? 0;
    const i1 = comps.R1?.current ?? 0;
    const i2 = comps.R2?.current ?? 0;
    const i3 = comps.R3?.current ?? 0;
    meshResidualV = Math.abs(uSrc - uS1 - uR1 - uR2);
    kvlSummary = `U₀ (${fmtNum(uSrc)} V) − U_R1 (${fmtNum(uR1)} V) − U_L1 (${fmtNum(uR2)} V)${Math.abs(uS1) > 0.01 ? ` − U_S1 (${fmtNum(uS1)} V)` : ''} = ${fmtNum(meshResidualV)} V`;
    kclSummary = `Knoten N3: I_R1 (${fmtCurrentShort(i1)}) = I_L1 (${fmtCurrentShort(i2)}) + I_L2 (${fmtCurrentShort(i3)})`;
  }

  return {
    meshResidualV,
    nodeResidualA,
    kvlSummary,
    kclSummary,
    valid: meshResidualV < 1e-2 && nodeResidualA < 1e-3,
  };
}

function findComponentResult(solution: CircuitSolution, rawTarget: string): ComponentResult | null {
  const norm = rawTarget.trim().toUpperCase();
  const direct = solution.componentList.find((c) => c.id.toUpperCase() === norm);
  if (direct) return direct;
  for (const c of solution.componentList) {
    const aliases = COMPONENT_ALIASES[c.id.toUpperCase()] ?? [];
    if (aliases.includes(norm)) return c;
  }
  return null;
}

/**
 * Deterministic goal checker for interactive missions & AI-generated circuit tasks.
 */
export function checkCircuitGoal(solution: CircuitSolution, goal: CircuitGoal): CircuitGoalCheck {
  const tol = goal.tol !== undefined && goal.tol >= 0 ? goal.tol : Math.max(Math.abs(goal.value) * 0.05, 0.02);
  const unit = goal.metric === 'V' ? 'V' : goal.metric === 'I' ? 'A' : goal.metric === 'P' ? 'W' : 'Ω';

  if (!solution.valid) {
    return {
      met: false,
      actual: null,
      expected: goal.value,
      tol,
      diff: null,
      unit,
      message: solution.error ?? 'Schaltung ist ungültig.',
    };
  }

  const targetNorm = (goal.target || 'total').trim().toUpperCase();
  const isTotal = ['TOTAL', 'GES', 'CIRCUIT', 'EQ', 'R_EQ', 'R_GES', 'I_GES', 'P_GES', 'U_GES'].includes(targetNorm);
  const comp = findComponentResult(solution, targetNorm);

  let actual: number | null = null;

  switch (goal.metric) {
    case 'V': {
      if (['OUT', 'U_OUT', 'V_OUT', 'UOUT', 'VOUT'].includes(targetNorm)) {
        actual = solution.outputVoltage;
      } else if (comp) {
        actual = Math.abs(comp.voltage);
      } else {
        const nodeKey = Object.keys(solution.nodeVoltages).find((k) => k.toUpperCase() === targetNorm);
        if (nodeKey !== undefined) {
          actual = solution.nodeVoltages[nodeKey];
        } else if (isTotal) {
          actual = solution.sourceVoltage;
        }
      }
      break;
    }
    case 'I': {
      if (isTotal || targetNorm === 'V1') {
        actual = Math.abs(solution.totalCurrent);
      } else if (comp) {
        actual = Math.abs(comp.current);
      }
      break;
    }
    case 'P': {
      if (isTotal || targetNorm === 'V1') {
        actual = solution.totalPower;
      } else if (comp) {
        actual = comp.power;
      }
      break;
    }
    case 'R_eq': {
      if (isTotal || targetNorm === 'V1' || !comp) {
        actual = solution.equivalentResistance;
      } else {
        actual = comp.resistance;
      }
      break;
    }
  }

  if (actual === null || !Number.isFinite(actual)) {
    return {
      met: false,
      actual: null,
      expected: goal.value,
      tol,
      diff: null,
      unit,
      message: 'Messwert aktuell offen (Stromkreis unterbrochen oder Ziel nicht vorhanden).',
    };
  }

  const diff = Math.abs(actual - goal.value);
  const met = diff <= tol + 1e-9;

  return {
    met,
    actual,
    expected: goal.value,
    tol,
    diff,
    unit,
    message: met
      ? `Ziel erreicht! ${goal.metric}(${goal.target}) = ${fmtNum(actual, goal.metric === 'I' ? 3 : 2)} ${unit}`
      : `Aktuell ${fmtNum(actual, goal.metric === 'I' ? 3 : 2)} ${unit} — Ziel: ${fmtNum(goal.value, goal.metric === 'I' ? 3 : 2)} ${unit} (±${fmtNum(tol, goal.metric === 'I' ? 3 : 2)} ${unit})`,
  };
}

export const CIRCUIT_PRESETS: CircuitPresetMission[] = [
  {
    id: 'divider-4v',
    title: 'Spannungsteiler auf 4,0 V',
    template: 'divider',
    voltage: 12,
    editableParts: { R1: 100, R2: 100 },
    goal: { target: 'OUT', metric: 'V', value: 4.0, tol: 0.15 },
    ask: 'Stelle R1 und R2 so ein, dass am Ausgang OUT genau U_out = 4,0 V anliegen (unbelastet).',
    hint: 'Für U_out = 4 V bei 12 V Quelle muss R2 / (R1 + R2) = 1/3 sein, z. B. R1 = 200 Ω und R2 = 100 Ω.',
  },
  {
    id: 'series-current',
    title: 'Reihenstrom 60 mA einstellen',
    template: 'series',
    voltage: 12,
    editableParts: { R1: 100, R2: 200 },
    goal: { target: 'total', metric: 'I', value: 0.06, tol: 0.003 },
    ask: 'Regle die Widerstände oder die Spannung so, dass genau I_ges = 0,060 A (60 mA) fließen.',
    hint: 'Nach dem Ohmschen Gesetz gilt R_ges = U / I = 12 V / 0,06 A = 200 Ω (z. B. R1 = 100 Ω, R2 = 100 Ω).',
  },
  {
    id: 'parallel-req',
    title: 'Ersatzwiderstand 60 Ω',
    template: 'parallel',
    voltage: 12,
    editableParts: { R1: 120, R2: 240 },
    goal: { target: 'total', metric: 'R_eq', value: 60, tol: 2.5 },
    ask: 'Stelle beide Parallelzweige so ein, dass der Gesamtwiderstand R_ges = 60 Ω beträgt.',
    hint: 'Bei zwei gleichen Parallelwiderständen gilt R_ges = R / 2 → stelle R1 = 120 Ω und R2 = 120 Ω ein!',
  },
  {
    id: 'mixed-bright',
    title: 'Lampe L1 auf 0,75 W bringen',
    template: 'mixed',
    voltage: 12,
    editableParts: { R1: 60, R2: 120, R3: 120 },
    goal: { target: 'R2', metric: 'P', value: 0.75, tol: 0.06 },
    ask: 'Bringe Lampe L1 (R2) in der gemischten Schaltung auf eine Leistung von P ≈ 0,75 W — ohne Überlast!',
    hint: 'Tipp: Öffne Zweigschalter S2 oder verringere den Vorwiderstand R1, damit mehr Spannung an L1 abfällt.',
  },
];
