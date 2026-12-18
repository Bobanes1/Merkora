/**
 * Pure offline Physics simulation engines, formula solver, and SI unit converter (Node-safe).
 */

export const GRAVITY_PRESETS = [
  { id: 'earth', label: 'Erde (9,81 m/s²)', g: 9.81 },
  { id: 'moon', label: 'Mond (1,62 m/s²)', g: 1.62 },
  { id: 'mars', label: 'Mars (3,72 m/s²)', g: 3.72 },
  { id: 'jupiter', label: 'Jupiter (24,79 m/s²)', g: 24.79 },
] as const;

export type ProjectilePoint = { t: number; x: number; y: number; vx: number; vy: number };

export function simulateProjectile(opts: {
  v0: number;
  angleDeg: number;
  h0?: number;
  g?: number;
  drag?: number;
}): {
  points: ProjectilePoint[];
  maxHeight: number;
  range: number;
  flightTime: number;
  impactSpeed: number;
} {
  const v0 = Math.max(0.5, opts.v0);
  const rad = (opts.angleDeg * Math.PI) / 180;
  const h0 = Math.max(0, opts.h0 ?? 0);
  const g = Math.max(0.1, opts.g ?? 9.81);
  const drag = Math.max(0, opts.drag ?? 0);

  let x = 0;
  let y = h0;
  let vx = v0 * Math.cos(rad);
  let vy = v0 * Math.sin(rad);
  let t = 0;
  let maxHeight = y;
  const dt = 0.01;
  const points: ProjectilePoint[] = [{ t, x, y, vx, vy }];

  for (let step = 0; step < 30_000; step++) {
    const speed = Math.hypot(vx, vy);
    const ax = -drag * speed * vx;
    const ay = -g - drag * speed * vy;
    const nx = x + vx * dt + 0.5 * ax * dt * dt;
    const ny = y + vy * dt + 0.5 * ay * dt * dt;
    const nvx = vx + ax * dt;
    const nvy = vy + ay * dt;
    const nt = t + dt;

    if (ny > maxHeight) maxHeight = ny;
    if (ny <= 0 && step > 0) {
      // Linear interpolation back to ground y = 0
      const frac = y / Math.max(1e-9, y - ny);
      const gx = x + (nx - x) * frac;
      const gt = t + dt * frac;
      const gvx = vx + (nvx - vx) * frac;
      const gvy = vy + (nvy - vy) * frac;
      points.push({ t: gt, x: gx, y: 0, vx: gvx, vy: gvy });
      return {
        points,
        maxHeight,
        range: gx,
        flightTime: gt,
        impactSpeed: Math.hypot(gvx, gvy),
      };
    }

    x = nx;
    y = ny;
    vx = nvx;
    vy = nvy;
    t = nt;
    if (step % 2 === 0) points.push({ t, x, y, vx, vy });
  }

  return {
    points,
    maxHeight,
    range: x,
    flightTime: t,
    impactSpeed: Math.hypot(vx, vy),
  };
}

export type PendulumPoint = { t: number; x: number; v: number; eKin: number; ePot: number; eTot: number };

export function simulatePendulum(opts: {
  mode: 'string' | 'spring';
  length?: number;
  k?: number;
  mass?: number;
  initialDisp: number;
  damping?: number;
  duration?: number;
  dt?: number;
  g?: number;
}): { points: PendulumPoint[]; period: number } {
  const mode = opts.mode;
  const length = Math.max(0.2, opts.length ?? 1.5);
  const k = Math.max(1, opts.k ?? 20);
  const mass = Math.max(0.1, opts.mass ?? 1);
  const damping = Math.max(0, opts.damping ?? 0);
  const duration = Math.max(1, Math.min(20, opts.duration ?? 8));
  const dt = Math.max(0.005, Math.min(0.05, opts.dt ?? 0.02));
  const g = opts.g ?? 9.81;

  // Initial state: for string pendulum `initialDisp` is angle in deg; for spring it's displacement in m
  let x = mode === 'string' ? (opts.initialDisp * Math.PI) / 180 : opts.initialDisp;
  let v = 0;

  const accel = (pos: number, vel: number) =>
    mode === 'string' ? -(g / length) * Math.sin(pos) - damping * vel : -(k / mass) * pos - damping * vel;

  const energies = (pos: number, vel: number) => {
    if (mode === 'string') {
      const ePot = mass * g * length * (1 - Math.cos(pos));
      const eKin = 0.5 * mass * (length * vel) ** 2;
      return { eKin, ePot, eTot: eKin + ePot };
    }
    const ePot = 0.5 * k * pos * pos;
    const eKin = 0.5 * mass * vel * vel;
    return { eKin, ePot, eTot: eKin + ePot };
  };

  const points: PendulumPoint[] = [{ t: 0, x, v, ...energies(x, v) }];
  const steps = Math.round(duration / dt);
  for (let i = 1; i <= steps; i++) {
    // RK4 integration for near-exact energy conservation
    const k1v = accel(x, v);
    const k1x = v;
    const k2v = accel(x + 0.5 * dt * k1x, v + 0.5 * dt * k1v);
    const k2x = v + 0.5 * dt * k1v;
    const k3v = accel(x + 0.5 * dt * k2x, v + 0.5 * dt * k2v);
    const k3x = v + 0.5 * dt * k2v;
    const k4v = accel(x + dt * k3x, v + dt * k3v);
    const k4x = v + dt * k3v;

    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    points.push({ t: i * dt, x, v, ...energies(x, v) });
  }

  const period = mode === 'string' ? 2 * Math.PI * Math.sqrt(length / g) : 2 * Math.PI * Math.sqrt(mass / k);
  return { points, period };
}

export function sampleWaves(opts: {
  a1: number;
  f1: number;
  phi1Deg?: number;
  a2: number;
  f2: number;
  phi2Deg?: number;
  t: number;
  standing?: boolean;
  samples?: number;
  length?: number;
}): { xs: number[]; y1: number[]; y2: number[]; sum: number[] } {
  const N = opts.samples ?? 120;
  const L = opts.length ?? 10;
  const phi1 = ((opts.phi1Deg ?? 0) * Math.PI) / 180;
  const phi2 = ((opts.phi2Deg ?? 0) * Math.PI) / 180;
  const k1 = (2 * Math.PI * opts.f1) / 4;
  const w1 = 2 * Math.PI * opts.f1;
  const k2 = (2 * Math.PI * opts.f2) / 4;
  const w2 = 2 * Math.PI * opts.f2;

  const xs: number[] = [];
  const y1: number[] = [];
  const y2: number[] = [];
  const sum: number[] = [];

  for (let i = 0; i <= N; i++) {
    const x = (i / N) * L;
    const v1 = opts.a1 * Math.sin(k1 * x - w1 * opts.t + phi1);
    const dir = opts.standing ? 1 : -1;
    const v2 = opts.a2 * Math.sin(k2 * x + dir * w2 * opts.t + phi2);
    xs.push(x);
    y1.push(v1);
    y2.push(v2);
    sum.push(v1 + v2);
  }
  return { xs, y1, y2, sum };
}

/** Solves the thin lens equation `1/f = 1/g + 1/b`. */
export function thinLensSolve(opts: { f: number; g: number; objH: number }): {
  b: number | null;
  magnification: number | null;
  imgH: number | null;
  real: boolean;
  inverted: boolean;
} {
  const { f, g, objH } = opts;
  if (Math.abs(g - f) < 1e-6 || Math.abs(f) < 1e-6) {
    return { b: null, magnification: null, imgH: null, real: false, inverted: false };
  }
  const b = (f * g) / (g - f);
  const magnification = -b / g;
  const imgH = objH * magnification;
  return {
    b,
    magnification,
    imgH,
    real: b > 0,
    inverted: magnification < 0,
  };
}

export type PhysicsVar = { sym: string; label: string; unit: string };
export type PhysicsFormulaDef = {
  id: string;
  cat: 'Mechanik' | 'Elektrik' | 'Energie' | 'Optik';
  title: string;
  equation: string;
  vars: PhysicsVar[];
  solve: (known: Record<string, number | undefined>) => { target: string; value: number; note: string } | null;
};

export const PHYSICS_FORMULAS: PhysicsFormulaDef[] = [
  {
    id: 'newton2',
    cat: 'Mechanik',
    title: '2. Newtonsches Gesetz',
    equation: 'F = m · a',
    vars: [
      { sym: 'F', label: 'Kraft', unit: 'N' },
      { sym: 'm', label: 'Masse', unit: 'kg' },
      { sym: 'a', label: 'Beschleunigung', unit: 'm/s²' },
    ],
    solve: ({ F, m, a }) => {
      if (F === undefined && m !== undefined && a !== undefined) return { target: 'F', value: m * a, note: `${m} · ${a}` };
      if (m === undefined && F !== undefined && a) return { target: 'm', value: F / a, note: `${F} / ${a}` };
      if (a === undefined && F !== undefined && m) return { target: 'a', value: F / m, note: `${F} / ${m}` };
      return null;
    },
  },
  {
    id: 'ekin',
    cat: 'Energie',
    title: 'Kinetische Energie',
    equation: 'E = ½ · m · v²',
    vars: [
      { sym: 'E', label: 'Energie', unit: 'J' },
      { sym: 'm', label: 'Masse', unit: 'kg' },
      { sym: 'v', label: 'Geschwindigkeit', unit: 'm/s' },
    ],
    solve: ({ E, m, v }) => {
      if (E === undefined && m !== undefined && v !== undefined) return { target: 'E', value: 0.5 * m * v * v, note: `0.5 · ${m} · ${v}²` };
      if (m === undefined && E !== undefined && v) return { target: 'm', value: (2 * E) / (v * v), note: `2·${E} / ${v}²` };
      if (v === undefined && E !== undefined && m && (2 * E) / m >= 0) return { target: 'v', value: Math.sqrt((2 * E) / m), note: `√(2·${E} / ${m})` };
      return null;
    },
  },
  {
    id: 'ohm',
    cat: 'Elektrik',
    title: 'Ohmsches Gesetz',
    equation: 'U = R · I',
    vars: [
      { sym: 'U', label: 'Spannung', unit: 'V' },
      { sym: 'R', label: 'Widerstand', unit: 'Ω' },
      { sym: 'I', label: 'Stromstärke', unit: 'A' },
    ],
    solve: ({ U, R, I }) => {
      if (U === undefined && R !== undefined && I !== undefined) return { target: 'U', value: R * I, note: `${R} · ${I}` };
      if (R === undefined && U !== undefined && I) return { target: 'R', value: U / I, note: `${U} / ${I}` };
      if (I === undefined && U !== undefined && R) return { target: 'I', value: U / R, note: `${U} / ${R}` };
      return null;
    },
  },
  {
    id: 'power_el',
    cat: 'Elektrik',
    title: 'Elektrische Leistung',
    equation: 'P = U · I',
    vars: [
      { sym: 'P', label: 'Leistung', unit: 'W' },
      { sym: 'U', label: 'Spannung', unit: 'V' },
      { sym: 'I', label: 'Stromstärke', unit: 'A' },
    ],
    solve: ({ P, U, I }) => {
      if (P === undefined && U !== undefined && I !== undefined) return { target: 'P', value: U * I, note: `${U} · ${I}` };
      if (U === undefined && P !== undefined && I) return { target: 'U', value: P / I, note: `${P} / ${I}` };
      if (I === undefined && P !== undefined && U) return { target: 'I', value: P / U, note: `${P} / ${U}` };
      return null;
    },
  },
  {
    id: 'wave',
    cat: 'Optik',
    title: 'Wellengleichung',
    equation: 'c = λ · f',
    vars: [
      { sym: 'c', label: 'Ausbreitungsgeschw.', unit: 'm/s' },
      { sym: 'λ', label: 'Wellenlänge', unit: 'm' },
      { sym: 'f', label: 'Frequenz', unit: 'Hz' },
    ],
    solve: ({ c, λ, f }) => {
      if (c === undefined && λ !== undefined && f !== undefined) return { target: 'c', value: λ * f, note: `${λ} · ${f}` };
      if (λ === undefined && c !== undefined && f) return { target: 'λ', value: c / f, note: `${c} / ${f}` };
      if (f === undefined && c !== undefined && λ) return { target: 'f', value: c / λ, note: `${c} / ${λ}` };
      return null;
    },
  },
  {
    id: 'lens',
    cat: 'Optik',
    title: 'Linsengleichung',
    equation: '1/f = 1/g + 1/b',
    vars: [
      { sym: 'f', label: 'Brennweite', unit: 'm' },
      { sym: 'g', label: 'Gegenstandsweite', unit: 'm' },
      { sym: 'b', label: 'Bildweite', unit: 'm' },
    ],
    solve: ({ f, g, b }) => {
      if (f === undefined && g && b && 1 / g + 1 / b !== 0) return { target: 'f', value: 1 / (1 / g + 1 / b), note: `1 / (1/${g} + 1/${b})` };
      if (g === undefined && f && b && 1 / f - 1 / b !== 0) return { target: 'g', value: 1 / (1 / f - 1 / b), note: `1 / (1/${f} - 1/${b})` };
      if (b === undefined && f && g && 1 / f - 1 / g !== 0) return { target: 'b', value: 1 / (1 / f - 1 / g), note: `1 / (1/${f} - 1/${g})` };
      return null;
    },
  },
];

export const UNIT_CATEGORIES: Record<string, { units: Record<string, number> }> = {
  Länge: { units: { m: 1, cm: 0.01, mm: 0.001, km: 1000, nm: 1e-9, Meile: 1609.344 } },
  Geschwindigkeit: { units: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, Knoten: 0.514444 } },
  Energie: { units: { J: 1, kJ: 1000, kcal: 4184, kWh: 3_600_000, eV: 1.602176634e-19 } },
  Druck: { units: { Pa: 1, kPa: 1000, hPa: 100, bar: 100_000, atm: 101_325 } },
  Leistung: { units: { W: 1, kW: 1000, MW: 1_000_000, PS: 735.49875 } },
};

export function convertUnit(category: string, value: number, from: string, to: string): number {
  if (category === 'Temperatur') {
    const toK = (v: number, u: string) => (u === '°C' ? v + 273.15 : u === '°F' ? ((v - 32) * 5) / 9 + 273.15 : v);
    const fromK = (k: number, u: string) => (u === '°C' ? k - 273.15 : u === '°F' ? ((k - 273.15) * 9) / 5 + 32 : k);
    return fromK(toK(value, from), to);
  }
  const tbl = UNIT_CATEGORIES[category]?.units;
  if (!tbl || !(from in tbl) || !(to in tbl)) return value;
  return (value * tbl[from]) / tbl[to];
}

export type PhysicsLabTab = 'projectile' | 'pendulum' | 'waves' | 'optics' | 'formulas';

/** Automatically matches a physics lab preset tab for a skill/practice lesson topic. Pure – tested. */
export function matchPhysicsLabForTopic(topic: string, domain?: string): { tab: PhysicsLabTab; ask: string } | null {
  if (domain && domain !== 'general' && domain !== 'math') return null;
  const t = topic.toLowerCase();
  if (/\b(schiefer\s+wurf|waagerechter\s+wurf|wurfparabel|flugbahn|ballistik|freier\s+fall|kinematik)\b/.test(t)) {
    return { tab: 'projectile', ask: 'Variiere Abwurfgeschwindigkeit, Winkel und Luftwiderstand und beobachte Flugbahn, Reichweite und Scheitelhöhe.' };
  }
  if (/\b(pendel|federpendel|fadenpendel|harmonische\s+schwingung|hooke|federkonstante|energieerhaltung)\b/.test(t)) {
    return { tab: 'pendulum', ask: 'Verfolge die Schwingung und vergleiche potentielle Energie, kinetische Energie und Dämpfung.' };
  }
  if (/\b(interferenz|stehende\s+welle|wellenlänge|wellenausbreitung|schallwelle|doppler)\b/.test(t)) {
    return { tab: 'waves', ask: 'Überlagere zwei Wellen und teste Phasenverschiebung sowie stehende Wellen.' };
  }
  if (/\b(linsengleichung|sammellinse|zerstreuungslinse|strahlenoptik|brennweite|lichtbrechung|bildweite|gegenstandsweite)\b/.test(t)) {
    return { tab: 'optics', ask: 'Verschiebe Gegenstandsweite g und Brennweite f und prüfe den Strahlenverlauf sowie die Bildgröße.' };
  }
  if (/\b(newtonsche|ohmsches\s+gesetz|si[- ]?einheit|physik.*formel)\b/.test(t)) {
    return { tab: 'formulas', ask: 'Löse physikalische Gleichungen nach jeder gesuchten Größe und rechne SI-Einheiten um.' };
  }
  return null;
}
