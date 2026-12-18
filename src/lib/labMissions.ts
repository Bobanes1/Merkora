/**
 * Universal Lab Missions Engine (100% offline):
 * Turns Merkora's real simulation engines (Network, Physics, Chemistry, 3D, Logic, Music)
 * into interactive hands-on missions with objective live verification.
 * Pure verification functions – tested in scripts/test-srs.mts.
 */
import { balanceEquation, titrationCurve } from './chemistryLab';
import type { LearnerDomain } from './learnerBlueprints';
import { buildTruthTable, type Bit, type LogicCircuit, type LogicNodeKind } from './logicSim';
import { NET_PRESETS, simulateNetworkAction, type NetActionKind, type NetLink, type NetNode } from './netTopology';
import { simulatePendulum, simulateProjectile, thinLensSolve } from './physicsSim';

export type MissionKind = 'network' | 'physics' | 'chemistry' | 'model3d' | 'logic' | 'music';
export type MissionDifficulty = 'basis' | 'mittel' | 'profi';

export const MISSION_KIND_META: Record<MissionKind, { label: string; colorVar: string }> = {
  network: { label: 'Netzwerk', colorVar: 'var(--c1)' },
  physics: { label: 'Physik', colorVar: 'var(--c4)' },
  chemistry: { label: 'Chemie', colorVar: 'var(--c5)' },
  model3d: { label: '3D-Studio', colorVar: 'var(--c2)' },
  logic: { label: 'Logik', colorVar: 'var(--c3)' },
  music: { label: 'Musik', colorVar: 'var(--c6)' },
};

export type NetworkCheckRule = {
  label: string;
  action: NetActionKind;
  from: string;
  to?: string;
  expectOk: boolean;
  mustStopAtRouter?: boolean;
};

export type LabMissionSpec =
  | {
      id: string;
      kind: 'network';
      domain: LearnerDomain;
      difficulty: MissionDifficulty;
      title: string;
      brief: string;
      hint: string;
      presetIndex: number;
      initPatch?: {
        firewallBlockedPorts?: number[];
        disableLinkId?: string;
      };
      checks: NetworkCheckRule[];
    }
  | {
      id: string;
      kind: 'physics';
      domain: LearnerDomain;
      difficulty: MissionDifficulty;
      title: string;
      brief: string;
      hint: string;
      mode: 'projectile' | 'lens' | 'pendulum';
      paramsFixed: Record<string, number>;
      controls: { key: string; label: string; min: number; max: number; step: number; unit: string; initial: number }[];
      targetLabel: string;
      targetValue: number;
      tolerance: number;
      unit: string;
    }
  | {
      id: string;
      kind: 'chemistry';
      domain: LearnerDomain;
      difficulty: MissionDifficulty;
      title: string;
      brief: string;
      hint: string;
      mode: 'balance' | 'titration';
      equation?: string;
      strongAcid?: boolean;
      cAcid?: number;
      vAcidMl?: number;
      cBase?: number;
      targetPh?: number;
      tolerance?: number;
    }
  | {
      id: string;
      kind: 'model3d';
      domain: LearnerDomain;
      difficulty: MissionDifficulty;
      title: string;
      brief: string;
      hint: string;
      modelId: string;
      variantId?: string;
      targetHotspotIds: string[];
      requireClip?: boolean;
    }
  | {
      id: string;
      kind: 'logic';
      domain: LearnerDomain;
      difficulty: MissionDifficulty;
      title: string;
      brief: string;
      hint: string;
      singleGateOnly?: boolean;
      outNames: [string] | [string, string];
      gateChoices: LogicNodeKind[];
      targetRows: { ins: Bit[]; outs: Bit[] }[];
    }
  | {
      id: string;
      kind: 'music';
      domain: LearnerDomain;
      difficulty: MissionDifficulty;
      title: string;
      brief: string;
      hint: string;
      targetNotes: string[];
      promptAudioNotes?: string[];
    };

export const LAB_MISSIONS: LabMissionSpec[] = [
  // ==================== NETWORK (3) ====================
  {
    id: 'm-net-https-ssh',
    kind: 'network',
    domain: 'cs',
    difficulty: 'basis',
    title: 'Firewall-Notfall: HTTPS retten & SSH sperren',
    brief: 'Im Heimnetz blockiert die Firewall aktuell HTTPS (443), lässt aber SSH (22) offen. Stelle die Firewall-Regeln so um, dass HTTPS zum Webserver durchgeht, SSH jedoch blockiert bleibt.',
    hint: 'Entferne Port 443 aus der Blockliste der Firewall und setze stattdessen Port 22 auf „Blockiert“.',
    presetIndex: 0,
    initPatch: { firewallBlockedPorts: [443, 80] },
    checks: [
      { label: 'HTTPS (443) vom Laptop zum Webserver erfolgreich', action: 'https', from: 'pc1', to: 'srv1', expectOk: true },
      { label: 'SSH (22) wird an der Firewall blockiert', action: 'ssh', from: 'pc1', to: 'srv1', expectOk: false },
    ],
  },
  {
    id: 'm-net-cable-fix',
    kind: 'network',
    domain: 'cs',
    difficulty: 'mittel',
    title: 'Kabelbruch im Firmennetz beheben',
    brief: 'Ein Techniker hat versehentlich das Kabel zwischen Switch und Router gekappt. Repariere die defekte Verbindung, damit Ping und HTTPS zum Server wieder laufen.',
    hint: 'Aktiviere im Inspektor bzw. Netzplan das unterbrochene Kabel (rot gestrichelt) zwischen Router und Firewall.',
    presetIndex: 0,
    initPatch: { disableLinkId: 'l3', firewallBlockedPorts: [22] },
    checks: [
      { label: 'Ping vom Laptop zum Webserver erfolgreich', action: 'ping', from: 'pc1', to: 'srv1', expectOk: true },
      { label: 'HTTPS vom Laptop zum Webserver erfolgreich', action: 'https', from: 'pc1', to: 'srv1', expectOk: true },
    ],
  },
  {
    id: 'm-net-broadcast',
    kind: 'network',
    domain: 'cs',
    difficulty: 'profi',
    title: 'Subnetz-Isolation per ARP-Broadcast prüfen',
    brief: 'Beweise im Zwei-Subnetze-Aufbau: Ein ARP-Broadcast von PC A1 erreicht PC A2 im selben Switch-LAN, stoppt aber am Gateway-Router.',
    hint: 'Stelle sicher, dass alle Kabel im linken Subnetz aktiv und Switch, PC A2 sowie Router online sind.',
    presetIndex: 2,
    checks: [
      { label: 'ARP-Broadcast erreicht Switch A & stoppt am Router', action: 'broadcast', from: 'pc1', expectOk: true, mustStopAtRouter: true },
      { label: 'PC A1 kann trotzdem gezielt PC B1 per Ping über den Router erreichen', action: 'ping', from: 'pc1', to: 'pc3', expectOk: true },
    ],
  },

  // ==================== PHYSICS (3) ====================
  {
    id: 'm-phy-moon-shot',
    kind: 'physics',
    domain: 'stem_nat',
    difficulty: 'basis',
    title: 'Mond-Ballistik: Ziel bei 35 m treffen',
    brief: 'Auf dem Mond beträgt g nur 1,62 m/s². Stelle Abwurfgeschwindigkeit v₀ und Winkel so ein, dass der Ball exakt bei 35 m (±2 m) landet!',
    hint: 'Bei θ = 45° gilt W = v₀² / g → für 35 m braucht man ca. v₀ ≈ 7,5 m/s.',
    mode: 'projectile',
    paramsFixed: { g: 1.62, h0: 0, drag: 0 },
    controls: [
      { key: 'v0', label: 'Starttempo v₀', min: 2, max: 20, step: 0.5, unit: 'm/s', initial: 12 },
      { key: 'angleDeg', label: 'Abwurfwinkel', min: 15, max: 75, step: 5, unit: '°', initial: 30 },
    ],
    targetLabel: 'Wurfweite',
    targetValue: 35,
    tolerance: 2,
    unit: 'm',
  },
  {
    id: 'm-phy-lens-2x',
    kind: 'physics',
    domain: 'stem_nat',
    difficulty: 'mittel',
    title: 'Sammellinse auf 2× reelle Vergrößerung einstellen',
    brief: 'Eine Sammellinse hat Brennweite f = 20 cm. Finde die Gegenstandsweite g, bei der ein doppelt so großes, reelles Bild (|β| = 2,0 ± 0,15) entsteht.',
    hint: 'Für β = -b/g = -2 gilt b = 2g. Eingesetzt in 1/f = 1/g + 1/(2g) ergibt g = 1,5 · f = 30 cm.',
    mode: 'lens',
    paramsFixed: { f: 20, objH: 10 },
    controls: [
      { key: 'g', label: 'Gegenstandsweite g', min: 22, max: 80, step: 1, unit: 'cm', initial: 50 },
    ],
    targetLabel: 'Abbildungsmaßstab |β|',
    targetValue: 2,
    tolerance: 0.15,
    unit: '×',
  },
  {
    id: 'm-phy-spring-1s',
    kind: 'physics',
    domain: 'school',
    difficulty: 'mittel',
    title: 'Federpendel auf exakt 1,0 s Sekundentakt tunen',
    brief: 'Stimme die Federkonstante k (bei Masse m = 1 kg) so ab, dass die Schwingungsdauer T genau 1,00 s (±0,05 s) beträgt.',
    hint: 'T = 2π·√(m/k) = 1 s → k = 4π² · m ≈ 39,5 N/m.',
    mode: 'pendulum',
    paramsFixed: { mass: 1, initialDisp: 0.4 },
    controls: [
      { key: 'k', label: 'Federkonstante k', min: 5, max: 60, step: 0.5, unit: 'N/m', initial: 15 },
    ],
    targetLabel: 'Periodendauer T',
    targetValue: 1,
    tolerance: 0.05,
    unit: 's',
  },

  // ==================== CHEMISTRY (3) ====================
  {
    id: 'm-chem-water',
    kind: 'chemistry',
    domain: 'stem_nat',
    difficulty: 'basis',
    title: 'Knallgas-Reaktion sauber ausgleichen',
    brief: 'Finde die kleinsten ganzzahligen Koeffizienten für die Reaktion von Wasserstoff mit Sauerstoff zu Wasser (H₂ + O₂ → H₂O).',
    hint: 'Rechts steht 1 Sauerstoffatom, links im O₂ zwei — verdopple zuerst H₂O!',
    mode: 'balance',
    equation: 'H2 + O2 -> H2O',
  },
  {
    id: 'm-chem-rust',
    kind: 'chemistry',
    domain: 'med_bio',
    difficulty: 'mittel',
    title: 'Eisenoxid-Bildung (Rosten) ausgleichen',
    brief: 'Bringe alle Eisen- und Sauerstoffatome in Fe + O₂ → Fe₂O₃ exakt ins Gleichgewicht.',
    hint: 'Kleinstes gemeinsames Vielfaches bei Sauerstoff (2 und 3) ist 6 → 3 O₂ und 2 Fe₂O₃.',
    mode: 'balance',
    equation: 'Fe + O2 -> Fe2O3',
  },
  {
    id: 'm-chem-titration',
    kind: 'chemistry',
    domain: 'stem_nat',
    difficulty: 'profi',
    title: 'Präzisions-Titration: Neutralpunkt pH 7,0 treffen',
    brief: 'Vorlage: 25 ml Salzsäure (0,1 mol/l). Tropfe genau so viel Natronlauge (0,1 mol/l) zu, bis der Neutralpunkt pH 7,0 (±0,3) erreicht ist.',
    hint: 'Gleiche Konzentration bedeutet: exakt gleiches Volumen Lauge wie Säure (25 ml)!',
    mode: 'titration',
    strongAcid: true,
    cAcid: 0.1,
    vAcidMl: 25,
    cBase: 0.1,
    targetPh: 7,
    tolerance: 0.3,
  },

  // ==================== 3D MODELS (3) ====================
  {
    id: 'm-3d-cell',
    kind: 'model3d',
    domain: 'med_bio',
    difficulty: 'basis',
    title: 'Zell-Biologe: Organellen im 3D-Querschnitt finden',
    brief: 'Aktiviere den 3D-Querschnitt (≥ 25 %), drehe die tierische Zelle und klicke Zellkern, Mitochondrien und Golgi-Apparat an.',
    hint: 'Schiebe oben den Querschnitt-Regler nach rechts und tippe die 3 farbigen Punkte direkt am Modell an.',
    modelId: 'cell',
    targetHotspotIds: ['nucleus', 'mito', 'golgi'],
    requireClip: true,
  },
  {
    id: 'm-3d-heart',
    kind: 'model3d',
    domain: 'med_bio',
    difficulty: 'mittel',
    title: 'Kardiologie-Check: Herzhälften & Aorta inspizieren',
    brief: 'Untersuche das schlagende 3D-Herzmodell im Querschnitt und markiere Rechten Vorhof, Linke Herzkammer und die Aorta.',
    hint: 'Nutze „Röntgen“ oder den Querschnitt-Schieberegler, falls ein Punkt innen verdeckt liegt.',
    modelId: 'heart',
    targetHotspotIds: ['ra', 'lv', 'aorta'],
    requireClip: true,
  },
  {
    id: 'm-3d-dna',
    kind: 'model3d',
    domain: 'school',
    difficulty: 'basis',
    title: 'Genetik-Detektiv: DNA-Strang & Basenpaare',
    brief: 'Drehe die DNA-Doppelhelix und wähle die Hotspots für Zucker-Phosphat-Rückgrat und das Basenpaar-Zentrum aus.',
    hint: 'Klicke alle markierten Punkte an der Helix an.',
    modelId: 'dna',
    targetHotspotIds: ['backbone', 'pairs'],
    requireClip: false,
  },

  // ==================== LOGIC (3) ====================
  {
    id: 'm-log-halfadder',
    kind: 'logic',
    domain: 'cs',
    difficulty: 'mittel',
    title: 'Halbaddierer-Schaltung bauen',
    brief: 'Wähle das passende Logikgatter für Summe (SUM = A + B ohne Übertrag) und Übertrag (CARRY = nur 1 bei 1 + 1), bis alle 4 Wahrheitszeilen stimmen.',
    hint: 'SUM ist XOR (ungleich), CARRY ist AND (beide 1).',
    outNames: ['SUM', 'CARRY'],
    gateChoices: ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'],
    targetRows: [
      { ins: [0, 0], outs: [0, 0] },
      { ins: [0, 1], outs: [1, 0] },
      { ins: [1, 0], outs: [1, 0] },
      { ins: [1, 1], outs: [0, 1] },
    ],
  },
  {
    id: 'm-log-nand',
    kind: 'logic',
    domain: 'cs',
    difficulty: 'basis',
    title: 'Exklusives „Entweder-Oder“-Gatter finden',
    brief: 'Welches einzelne Logikgatter liefert genau dann 1, wenn die beiden Eingänge A und B unterschiedlich sind?',
    hint: 'Das „Exklusiv-ODER“ heißt XOR.',
    singleGateOnly: true,
    outNames: ['OUT'],
    gateChoices: ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'],
    targetRows: [
      { ins: [0, 0], outs: [0] },
      { ins: [0, 1], outs: [1] },
      { ins: [1, 0], outs: [1] },
      { ins: [1, 1], outs: [0] },
    ],
  },
  {
    id: 'm-log-nor',
    kind: 'logic',
    domain: 'school',
    difficulty: 'basis',
    title: 'Gleichheits-Prüfer (Komparator) aufbauen',
    brief: 'Finde das Gatter, das nur dann 1 ausgibt, wenn A und B identisch sind (beide 0 oder beide 1).',
    hint: 'Es ist die Umkehrung von XOR → XNOR.',
    singleGateOnly: true,
    outNames: ['EQ'],
    gateChoices: ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'],
    targetRows: [
      { ins: [0, 0], outs: [1] },
      { ins: [0, 1], outs: [0] },
      { ins: [1, 0], outs: [0] },
      { ins: [1, 1], outs: [1] },
    ],
  },

  // ==================== MUSIC (3) ====================
  {
    id: 'm-mus-cmaj',
    kind: 'music',
    domain: 'music_art',
    difficulty: 'basis',
    title: 'C-Dur-Dreiklang direkt am Klavier greifen',
    brief: 'Wähle die 3 Töne des C-Dur-Dreiklangs auf der Klaviatur aus (Grundton, große Terz, reine Quinte) und höre den Akkord.',
    hint: 'Vom C aus +4 Halbtöne → E, und +3 Halbtöne weiter → G.',
    targetNotes: ['C4', 'E4', 'G4'],
    promptAudioNotes: ['C4', 'E4', 'G4'],
  },
  {
    id: 'm-mus-amin',
    kind: 'music',
    domain: 'music_art',
    difficulty: 'mittel',
    title: 'a-Moll-Dreiklang nach Gehör & Theorie spielen',
    brief: 'Bilde den weichen Moll-Dreiklang auf A (Grundton A, kleine Terz +3 HT, reine Quinte).',
    hint: 'A4 – C5 – E5 (oder eine Oktave tiefer: A, C, E ohne Vorzeichen).',
    targetNotes: ['A4', 'C5', 'E5'],
    promptAudioNotes: ['A4', 'C5', 'E5'],
  },
  {
    id: 'm-mus-fifth',
    kind: 'music',
    domain: 'music_art',
    difficulty: 'basis',
    title: 'Reine Quinte über G bilden',
    brief: 'Greife den Powerchord / die reine Quinte über dem Grundton G (7 Halbtöne Abstand).',
    hint: 'Zähle auf den Tasten von G aus 5 Stammtöne nach oben: G – A – H – C – D.',
    targetNotes: ['G4', 'D5'],
    promptAudioNotes: ['G4', 'D5'],
  },
];

export function getMissionById(id: string | null | undefined): LabMissionSpec | null {
  if (!id) return null;
  return LAB_MISSIONS.find((m) => m.id === id) ?? null;
}

export function pickDailyMission(domains: LearnerDomain[], daySeed: number): LabMissionSpec {
  const pool = LAB_MISSIONS.filter((m) => domains.includes(m.domain));
  const list = pool.length > 0 ? pool : LAB_MISSIONS;
  return list[Math.abs(daySeed) % list.length];
}

/** Matches a skill/lesson topic to a hands-on offline Lab Mission, or `null` when unrelated. */
export function matchLabMissionForTopic(topic: string, domain?: string): LabMissionSpec | null {
  const t = topic.trim().toLowerCase();
  if (!t) return null;
  const allow = (...ds: string[]) => !domain || domain === 'general' || ds.includes(domain);

  if (allow('java', 'software')) {
    if (/\b(firewall|https|ssh|port\s*(22|443|80))\b/.test(t)) return getMissionById('m-net-https-ssh');
    if (/\b(kabelbruch|netzwerk[- ]?switch|router|netzwerk.*fehler|ping[- ]?(test|befehl|paket))\b/.test(t)) return getMissionById('m-net-cable-fix');
    if (/\b(subnetz|arp|broadcast|standard[- ]?gateway|netzwerk[- ]?gateway)\b/.test(t)) return getMissionById('m-net-broadcast');
  }
  if (allow('math')) {
    if (/\b(schiefer\s+wurf|waagerechter\s+wurf|wurfparabel|ballistik|mond[- ]?ballistik|mond.*grav|parabel.*wurf)\b/.test(t)) return getMissionById('m-phy-moon-shot');
    if (/\b(sammellinse|strahlenoptik|brennweite|linsengleichung)\b/.test(t)) return getMissionById('m-phy-lens-2x');
    if (/\b(federpendel|hooke|federkonstante|harmonische[rn]?\s+schwingung)\b/.test(t)) return getMissionById('m-phy-pendulum-1s');
    if (/\b(knallgas|wasserstoff.*sauerstoff)\b/.test(t)) return getMissionById('m-chem-water');
    if (/\b(eisenoxid|reaktionsgleichung.*ausgleich)\b/.test(t)) return getMissionById('m-chem-rust');
    if (/\b(titration|neutralpunkt|äquivalenzpunkt|säure.*base.*ph)\b/.test(t)) return getMissionById('m-chem-titration');
  }
  if (!domain || domain === 'general') {
    if (/\b(zellorganell\w*|tierzelle|mitochondri\w*|golgi)\b/.test(t)) return getMissionById('m-3d-cell');
    if (/\b(herz.*kammer|herzanatomie|kardiolog\w*|aorta|vorhof|herz\s+aorta)\b/.test(t)) return getMissionById('m-3d-heart');
    if (/\b(dna|doppelhelix|basenpaar\w*|genetik)\b/.test(t)) return getMissionById('m-3d-dna');
  }
  if (allow('java', 'math')) {
    if (/\b(halbaddierer|half[- ]?adder|carry.*sum)\b/.test(t)) return getMissionById('m-log-halfadder');
    if (/\b(xor[- ]?gatter|nand[- ]?gatter|logikgatter)\b/.test(t)) return getMissionById('m-log-nand');
    if (/\b(xnor[- ]?gatter|komparator[- ]?gatter|äquivalenz[- ]?gatter)\b/.test(t)) return getMissionById('m-log-nor');
  }
  if (allow('music')) {
    if (/\b(c-dur|dur-dreiklang|dreiklang)\b/.test(t)) return getMissionById('m-mus-cmaj');
    if (/\b(moll-dreiklang|a-moll)\b/.test(t)) return getMissionById('m-mus-amin');
    if (/\b(quinte|intervall.*klavier|akkord.*klavier)\b/.test(t)) return getMissionById('m-mus-fifth');
  }
  return null;
}

// ---------- Persistence (localStorage) ----------

const MISSIONS_DONE_KEY = 'merkora.missions.v1';

export function loadSolvedMissionIds(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(MISSIONS_DONE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markMissionSolved(id: string): string[] {
  const cur = loadSolvedMissionIds();
  if (cur.includes(id)) return cur;
  const next = [...cur, id];
  try {
    localStorage.setItem(MISSIONS_DONE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
  return next;
}

// ---------- Pure Objective Verifiers (Node-safe & UI-shared) ----------

export type MissionCheckOutcome = {
  passed: boolean;
  checks: { label: string; ok: boolean; detail: string }[];
  feedback: string;
};

export function createMissionNetworkState(spec: Extract<LabMissionSpec, { kind: 'network' }>): {
  nodes: NetNode[];
  links: NetLink[];
} {
  const preset = NET_PRESETS[spec.presetIndex] ?? NET_PRESETS[0];
  const nodes: NetNode[] = preset.nodes.map((n) => ({
    ...n,
    ...(n.blockedPorts ? { blockedPorts: [...n.blockedPorts] } : {}),
    ...(n.openPorts ? { openPorts: [...n.openPorts] } : {}),
    ...(n.kind === 'firewall' && spec.initPatch?.firewallBlockedPorts
      ? { blockedPorts: [...spec.initPatch.firewallBlockedPorts] }
      : {}),
  }));
  const links: NetLink[] = preset.links.map((l) => ({
    ...l,
    active: spec.initPatch?.disableLinkId === l.id ? false : l.active,
  }));
  return { nodes, links };
}

export function verifyNetworkMission(
  spec: Extract<LabMissionSpec, { kind: 'network' }>,
  nodes: NetNode[],
  links: NetLink[],
): MissionCheckOutcome {
  const checks = spec.checks.map((chk) => {
    const res = simulateNetworkAction(nodes, links, chk.action, chk.from, chk.to);
    let ok = res.ok === chk.expectOk;
    if (ok && chk.mustStopAtRouter) {
      ok = res.events.some((e) => e.status === 'info' && e.title.toLowerCase().includes('router'));
    }
    return { label: chk.label, ok, detail: res.summary };
  });
  const passed = checks.every((c) => c.ok);
  return {
    passed,
    checks,
    feedback: passed ? 'Alle Netzwerk-Checks bestanden!' : 'Prüfe die markierten Verbindungen oder Firewall-Ports.',
  };
}

export function evalPhysicsMissionValue(
  spec: Extract<LabMissionSpec, { kind: 'physics' }>,
  values: Record<string, number>,
): number {
  if (spec.mode === 'projectile') {
    const sim = simulateProjectile({
      v0: values.v0 ?? 10,
      angleDeg: values.angleDeg ?? 45,
      g: spec.paramsFixed.g ?? 9.81,
      h0: spec.paramsFixed.h0 ?? 0,
      drag: spec.paramsFixed.drag ?? 0,
    });
    return Math.round(sim.range * 100) / 100;
  }
  if (spec.mode === 'lens') {
    const res = thinLensSolve({
      f: spec.paramsFixed.f ?? 20,
      g: values.g ?? 40,
      objH: spec.paramsFixed.objH ?? 10,
    });
    return res.magnification !== null ? Math.round(Math.abs(res.magnification) * 100) / 100 : NaN;
  }
  const pend = simulatePendulum({
    mode: 'spring',
    k: values.k ?? 20,
    mass: spec.paramsFixed.mass ?? 1,
    initialDisp: spec.paramsFixed.initialDisp ?? 0.4,
    duration: 2,
  });
  return Math.round(pend.period * 100) / 100;
}

export function verifyPhysicsMission(
  spec: Extract<LabMissionSpec, { kind: 'physics' }>,
  values: Record<string, number>,
): MissionCheckOutcome & { measured: number } {
  const measured = evalPhysicsMissionValue(spec, values);
  const ok = Number.isFinite(measured) && Math.abs(measured - spec.targetValue) <= spec.tolerance;
  const check = {
    label: `${spec.targetLabel}: Ziel ${spec.targetValue} ${spec.unit} (±${spec.tolerance})`,
    ok,
    detail: Number.isFinite(measured) ? `Aktuell: ${measured} ${spec.unit}` : 'Kein reelles Bild (g = f)',
  };
  return {
    passed: ok,
    measured,
    checks: [check],
    feedback: ok
      ? `Volltreffer! Gemessen: ${measured} ${spec.unit}.`
      : `Aktuell ${Number.isFinite(measured) ? `${measured} ${spec.unit}` : 'ungültig'} – Ziel ist ${spec.targetValue} ${spec.unit}.`,
  };
}

export function verifyChemistryMission(
  spec: Extract<LabMissionSpec, { kind: 'chemistry' }>,
  input: { coeffs?: number[]; baseVolumeMl?: number },
): MissionCheckOutcome & { ph?: number } {
  if (spec.mode === 'balance') {
    const eq = balanceEquation(spec.equation!);
    const expected = [...eq.reactants.map((r) => r.coef), ...eq.products.map((p) => p.coef)];
    const user = (input.coeffs ?? []).map((n) => Math.max(0, Math.round(n)));
    const ok = user.length === expected.length && expected.every((v, i) => user[i] === v);
    return {
      passed: ok,
      checks: [
        {
          label: `Stöchiometrische Koeffizienten für ${spec.equation}`,
          ok,
          detail: ok ? eq.formatted : `Eingabe [${user.join(', ')}] passt noch nicht zur Atombilanz.`,
        },
      ],
      feedback: ok ? `Perfekt ausgeglichen: ${eq.formatted}` : 'Zähle jedes Element links und rechts nach – alle Summen müssen gleich sein.',
    };
  }
  const cAcid = spec.cAcid ?? 0.1;
  const vAcidMl = spec.vAcidMl ?? 25;
  const cBase = spec.cBase ?? 0.1;
  const vol = Math.max(0, Math.min(vAcidMl * 2.5, input.baseVolumeMl ?? 0));
  const curve = titrationCurve({
    strongAcid: spec.strongAcid ?? true,
    cAcid,
    vAcidMl,
    cBase,
    maxBaseMl: Math.max(50, vol + 5),
    steps: 200,
  });
  const nearest = curve.points.reduce((best, p) =>
    Math.abs(p.vMl - vol) < Math.abs(best.vMl - vol) ? p : best,
  );
  const target = spec.targetPh ?? 7;
  const tol = spec.tolerance ?? 0.3;
  const ok = Math.abs(nearest.pH - target) <= tol;
  return {
    passed: ok,
    ph: nearest.pH,
    checks: [
      {
        label: `pH ${target.toFixed(1)} (±${tol}) treffen`,
        ok,
        detail: `Bei ${vol.toFixed(1)} ml Lauge: pH ${nearest.pH.toFixed(2)}`,
      },
    ],
    feedback: ok
      ? `Äquivalenzpunkt getroffen (pH ${nearest.pH.toFixed(2)})!`
      : `Aktueller pH-Wert: ${nearest.pH.toFixed(2)} – Ziel ist pH ${target.toFixed(1)}.`,
  };
}

export function verifyLogicMission(
  spec: Extract<LabMissionSpec, { kind: 'logic' }>,
  gates: LogicNodeKind[],
): MissionCheckOutcome {
  const g1 = gates[0] ?? 'AND';
  const g2 = gates[1] ?? 'AND';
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

  const tt = buildTruthTable(circuit);
  const checks = spec.targetRows.map((tr) => {
    const row = tt?.rows.find((r) => r.ins[0] === tr.ins[0] && r.ins[1] === tr.ins[1]);
    const ok = !!row && tr.outs.every((o, i) => row.outs[i] === o);
    return {
      label: `A=${tr.ins[0]}, B=${tr.ins[1]} → ${tr.outs.join(' / ')}`,
      ok,
      detail: row ? `Ausgang: ${row.outs.join(' / ')}` : 'Kein Signal',
    };
  });
  const passed = checks.every((c) => c.ok);
  return {
    passed,
    checks,
    feedback: passed ? 'Alle Zeilen der Wahrheitstabelle stimmen exakt!' : 'Mindestens eine Eingangs-Kombination liefert noch das falsche Signal.',
  };
}

export function verifyModel3DMission(
  spec: Extract<LabMissionSpec, { kind: 'model3d' }>,
  foundHotspots: string[],
  clip: number,
): MissionCheckOutcome {
  const spotSet = new Set(foundHotspots);
  const checks = spec.targetHotspotIds.map((id) => ({
    label: `3D-Struktur „${id}“ inspiziert`,
    ok: spotSet.has(id),
    detail: spotSet.has(id) ? 'Gefunden' : 'Noch am 3D-Modell anklicken',
  }));
  if (spec.requireClip) {
    const clipOk = clip >= 0.25;
    checks.push({
      label: '3D-Querschnitt geöffnet (≥ 25 %)',
      ok: clipOk,
      detail: `${Math.round(clip * 100)} % geöffnet`,
    });
  }
  const passed = checks.every((c) => c.ok);
  return {
    passed,
    checks,
    feedback: passed ? 'Alle 3D-Strukturen erfolgreich gefunden!' : 'Finde noch alle markierten 3D-Strukturen.',
  };
}

function pitchClass(note: string): string {
  return note.trim().replace(/\d+$/, '').toUpperCase();
}

export function verifyMusicMission(
  spec: Extract<LabMissionSpec, { kind: 'music' }>,
  selectedNotes: string[],
): MissionCheckOutcome {
  const selectedClasses = new Set(selectedNotes.map(pitchClass));
  const targetClasses = spec.targetNotes.map(pitchClass);
  const exactCount = selectedClasses.size === targetClasses.length;
  const allMatch = targetClasses.every((pc) => selectedClasses.has(pc));
  const checks = targetClasses.map((pc) => ({
    label: `Ton ${pc} gegriffen`,
    ok: selectedClasses.has(pc),
    detail: selectedClasses.has(pc) ? 'Richtig' : 'Fehlt noch',
  }));
  const noExtras = {
    label: 'Keine falschen Zusatztöne',
    ok: exactCount,
    detail: exactCount ? 'Sauberer Akkord' : `${selectedClasses.size} statt ${targetClasses.length} Töne gewählt`,
  };
  const passed = allMatch && exactCount;
  return {
    passed,
    checks: [...checks, noExtras],
    feedback: passed ? 'Perfekter Klang – alle Töne stimmen exakt!' : 'Spiele noch genau die Töne des gesuchten Klangs.',
  };
}
