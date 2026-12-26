/**
 * „Prüfungs-Ausbruch“ (Knowledge Escape Room) — Pure Underwater Submarine Game Engine.
 * Zero DOM/React dependencies: dynamically builds a 4-chamber deep-sea escape mission from
 * the user's own decks, confusable cards (`findConfusableCards`), skills, and rich built-in
 * fallback puzzles so every learner can dive immediately.
 */
import { cardRetrievability, cleanCardText, findConfusableCards } from './interference';
import type { Card, Data, Deck } from './store';

export type EscapeDifficulty = 'taucher' | 'tiefsee' | 'abyss';
export type ChamberId = 'airlock' | 'engine' | 'sonar' | 'dome';
export type ChamberStatus = 'locked' | 'active' | 'cleared';

export type DifficultyConfig = {
  id: EscapeDifficulty;
  label: string;
  tagline: string;
  startDepth: number;
  drainPerSec: number;
  wrongLeak: number;
  sealBonus: number;
  xpMultiplier: number;
};

export const DIFFICULTY_CONFIGS: Record<EscapeDifficulty, DifficultyConfig> = {
  taucher: {
    id: 'taucher',
    label: 'Taucher',
    tagline: '180 m · Entspannte Sauerstoff-Reserve',
    startDepth: 180,
    drainPerSec: 0.42,
    wrongLeak: 8,
    sealBonus: 15,
    xpMultiplier: 1.0,
  },
  tiefsee: {
    id: 'tiefsee',
    label: 'Tiefsee',
    tagline: '240 m · Ausgewogene Spannung',
    startDepth: 240,
    drainPerSec: 0.72,
    wrongLeak: 10,
    sealBonus: 12,
    xpMultiplier: 1.35,
  },
  abyss: {
    id: 'abyss',
    label: 'Abyss',
    tagline: '340 m · Hoher Druck & Profi-Tempo',
    startDepth: 340,
    drainPerSec: 1.05,
    wrongLeak: 14,
    sealBonus: 10,
    xpMultiplier: 1.75,
  },
};

export type EscapeMistake = {
  chamberId: ChamberId;
  chamberTitle: string;
  prompt: string;
  expected: string;
  cardId?: string;
  deckId?: string;
};

/** Chamber 1: Druckschleuse — 4-digit bulkhead combination lock using confusable terms/cards. */
export type AirlockSlot = {
  slotIndex: number;
  digit: string;
  clue: string;
  contextTag: string;
  options: { label: string; digit: string; correct: boolean }[];
  explanation: string;
  cardId?: string;
  deckId?: string;
};

export type AirlockChamber = {
  id: 'airlock';
  number: 1;
  title: string;
  subtitle: string;
  pipIntro: string;
  slots: AirlockSlot[];
};

/** Chamber 2: Maschinenraum — Interactive visual logic-gate & power-conduit repair panel. */
export type LogicGateKind = 'AND' | 'OR' | 'XOR' | 'NAND';

export type EngineLogicRound = {
  kind: 'logic';
  title: string;
  brief: string;
  hint: string;
  switches: { id: string; label: string; locked?: boolean; initial: boolean }[];
  gateA: { op: LogicGateKind; inputs: [number, number] };
  gateB: { op: LogicGateKind; inputs: [number, number] };
  finalGate: LogicGateKind;
  targetOutput: boolean;
  explanation: string;
};

export type EngineRelayRound = {
  kind: 'relay';
  title: string;
  brief: string;
  targetTopic: string;
  conduits: { id: string; label: string; sub: string; valid: boolean }[];
  explanation: string;
  cardId?: string;
  deckId?: string;
};

export type EngineRound = EngineLogicRound | EngineRelayRound;

export type EngineChamber = {
  id: 'engine';
  number: 2;
  title: string;
  subtitle: string;
  pipIntro: string;
  rounds: EngineRound[];
};

/** Chamber 3: Sonar-Terminal — CRT telemetry console where 1 corrupted line must be spotted & patched. */
export type SonarLog = {
  id: string;
  header: string;
  protocol: string;
  lines: { lineNo: string; text: string; corrupted: boolean }[];
  fixSummary: string;
  cardId?: string;
  deckId?: string;
};

export type SonarChamber = {
  id: 'sonar';
  number: 3;
  title: string;
  subtitle: string;
  pipIntro: string;
  logs: SonarLog[];
};

/** Chamber 4: Auftauch-Kuppel — Rapid-fire 3-tank ballast release sprint. */
export type DomeQuestion = {
  tankLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  cardId?: string;
  deckId?: string;
};

export type DomeChamber = {
  id: 'dome';
  number: 4;
  title: string;
  subtitle: string;
  pipIntro: string;
  questions: DomeQuestion[];
};

export type EscapeChamber = AirlockChamber | EngineChamber | SonarChamber | DomeChamber;

export type EscapeMission = {
  id: string;
  title: string;
  sourceLabel: string;
  difficulty: EscapeDifficulty;
  config: DifficultyConfig;
  chambers: [AirlockChamber, EngineChamber, SonarChamber, DomeChamber];
  usedUserCards: number;
  usedSkillItems: number;
  deckIds: string[];
};

export type EscapeFeedback = {
  kind: 'ok' | 'err' | 'seal';
  text: string;
  deltaO2?: number;
  at: number;
};

export type EscapeRunState = {
  phase: 'briefing' | 'playing' | 'won' | 'lost';
  chamberIndex: 0 | 1 | 2 | 3;
  chamberStates: [ChamberStatus, ChamberStatus, ChamberStatus, ChamberStatus];
  stepIndex: number;
  oxygen: number;
  depthMeters: number;
  combo: number;
  bestCombo: number;
  score: number;
  elapsedSec: number;
  correctCount: number;
  wrongCount: number;
  mistakes: EscapeMistake[];
  lastFeedback: EscapeFeedback | null;
};

export type BuildEscapeOpts = {
  courseId?: string;
  deckId?: string;
  difficulty?: EscapeDifficulty;
  seed?: number;
};

type CardEntry = {
  card: Card;
  deck: Deck;
  front: string;
  back: string;
  retrievability: number;
};

type SkillFact = {
  topic: string;
  question: string;
  answer: string;
  distractors: string[];
  explanation: string;
};

// ---------------- Deterministic-friendly PRNG & helpers ----------------

function makeRng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffleWith<T>(arr: readonly T[], rand: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function clip(text: string, max: number): string {
  const cleaned = cleanCardText(text).replace(/\s+/g, ' ').trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

function isUsableCard(c: Card): boolean {
  if (c.suspended) return false;
  const f = cleanCardText(c.front);
  const b = cleanCardText(c.back);
  return f.length >= 2 && b.length >= 2 && f.toLowerCase() !== b.toLowerCase();
}

// ---------------- Rich Built-in Underwater / Cross-Discipline Fallbacks ----------------

const FALLBACK_CONFUSABLES: {
  clue: string;
  contextTag: string;
  correct: string;
  decoys: [string, string];
  explanation: string;
}[] = [
  {
    clue: 'Zellteilung mit zwei erbgleichen Tochterzellen (2n → 2n) für Wachstum & Regeneration.',
    contextTag: 'Biologie · Verwechsler',
    correct: 'Mitose',
    decoys: ['Meiose', 'Osmose'],
    explanation: 'Mitose erhält den diploiden Chromosomensatz; Meiose halbiert ihn für Keimzellen.',
  },
  {
    clue: 'Statistischer Zusammenhang zweier Variablen, ohne dass A zwingend die Ursache von B ist.',
    contextTag: 'Statistik · Verwechsler',
    correct: 'Korrelation',
    decoys: ['Kausalität', 'Regression'],
    explanation: 'Korrelation misst gemeinsamen Trend; Kausalität erfordert einen echten Ursache-Wirkungs-Nachweis.',
  },
  {
    clue: 'Datenstruktur nach dem Prinzip „Last In, First Out“ (LIFO) – das zuletzt abgelegte Element kommt zuerst heraus.',
    contextTag: 'Informatik · Verwechsler',
    correct: 'Stack (Stapel)',
    decoys: ['Queue (Warteschlange)', 'Heap (Halde)'],
    explanation: 'Stacks arbeiten nach LIFO, Queues hingegen nach FIFO (First In, First Out).',
  },
  {
    clue: 'Verbindungsorientiertes Transportprotokoll mit Handshake, Reihenfolgesicherung und Neuübertragung.',
    contextTag: 'Netzwerke · Verwechsler',
    correct: 'TCP',
    decoys: ['UDP', 'ICMP'],
    explanation: 'TCP garantiert zuverlässige Zustellung; UDP sendet verbindungslos und minimal-latenzbasiert.',
  },
  {
    clue: 'Chemische Reaktion, bei der Energie in Form von Wärme an die Umgebung abgegeben wird (ΔH < 0).',
    contextTag: 'Chemie · Verwechsler',
    correct: 'Exotherm',
    decoys: ['Endotherm', 'Isotherm'],
    explanation: 'Exotherme Reaktionen setzen Wärme frei; endotherme nehmen Energie aus der Umgebung auf.',
  },
  {
    clue: 'Diffusion von Lösungsmittelmolekülen durch eine semipermeable Membran zum Konzentrationsausgleich.',
    contextTag: 'Biophysik · Verwechsler',
    correct: 'Osmose',
    decoys: ['Endozytose', 'Aktiver Transport'],
    explanation: 'Osmose ist der passive Fluss des Lösungsmittels durch eine selektiv durchlässige Membran.',
  },
  {
    clue: 'Schlussfolgerung vom allgemeinen Gesetz auf einen konkreten Einzelfall.',
    contextTag: 'Logik · Verwechsler',
    correct: 'Deduktion',
    decoys: ['Induktion', 'Abduktion'],
    explanation: 'Deduktion schließt vom Allgemeinen auf das Besondere; Induktion verallgemeinert aus Beobachtungen.',
  },
  {
    clue: 'Preisbereinigte Größe, bei der Inflationseffekte herausgerechnet wurden.',
    contextTag: 'VWL · Verwechsler',
    correct: 'Realgröße',
    decoys: ['Nominalgröße', 'Grenzgröße'],
    explanation: 'Reale Größen messen Kaufkraft/Mengen konstant; nominale Größen bewerten zu laufenden Preisen.',
  },
];

const FALLBACK_LOGIC_ROUNDS: EngineLogicRound[] = [
  {
    kind: 'logic',
    title: 'Haupt-Schaltkreis · Logikgatter-Brücke',
    brief: 'Schalte die Ventile A, B und C so, dass der Ausgang des Haupt-AND-Gatters auf 1 (Strom aktiv) springt!',
    hint: 'Tipp: Ein AND-Gatter liefert nur 1, wenn beide Eingänge 1 sind. Ein XOR braucht genau eine 1.',
    switches: [
      { id: 'S1', label: 'A · Druckventil', initial: false },
      { id: 'S2', label: 'B · Hilfsbus', initial: true, locked: true },
      { id: 'S3', label: 'C · Not-Phase', initial: true },
    ],
    gateA: { op: 'AND', inputs: [0, 1] },
    gateB: { op: 'XOR', inputs: [1, 2] },
    finalGate: 'AND',
    targetOutput: true,
    explanation: 'A = 1 und B = 1 ergeben AND = 1; B = 1 und C = 0 ergeben XOR = 1 → Hauptbus aktiv!',
  },
  {
    kind: 'logic',
    title: 'Reaktor-Steuerung · NAND/OR-Sicherung',
    brief: 'Bringe die Reaktor-Sicherung auf 1, ohne die Überlast-Sperre (NAND) auszulösen!',
    hint: 'Tipp: NAND ist 0, wenn beide Eingänge 1 sind. Wähle A und C geschickt!',
    switches: [
      { id: 'S1', label: 'A · Primärspule', initial: true },
      { id: 'S2', label: 'B · Kühlkreislauf', initial: true, locked: true },
      { id: 'S3', label: 'C · Zündimpuls', initial: false },
    ],
    gateA: { op: 'NAND', inputs: [0, 1] },
    gateB: { op: 'OR', inputs: [0, 2] },
    finalGate: 'AND',
    targetOutput: true,
    explanation: 'A = 0 (mit B = 1) hält NAND = 1, und C = 1 schaltet OR = 1 → Reaktor stabil auf 1!',
  },
  {
    kind: 'logic',
    title: 'Ballast-Relais · Doppel-XOR-Sync',
    brief: 'Synchronisiere beide XOR-Kanäle, damit die Ballastpumpe mit Output 1 anspringt!',
    hint: 'Tipp: XOR ist 1, wenn die beiden Eingänge unterschiedlich sind.',
    switches: [
      { id: 'S1', label: 'A · Backbord', initial: false },
      { id: 'S2', label: 'B · Referenz', initial: false, locked: true },
      { id: 'S3', label: 'C · Steuerbord', initial: false },
    ],
    gateA: { op: 'XOR', inputs: [0, 1] },
    gateB: { op: 'XOR', inputs: [1, 2] },
    finalGate: 'AND',
    targetOutput: true,
    explanation: 'Da B = 0 fixiert ist, müssen A = 1 und C = 1 sein, damit beide XOR-Gatter 1 liefern!',
  },
];

const FALLBACK_RELAY_ROUNDS: EngineRelayRound[] = [
  {
    kind: 'relay',
    title: 'Turbinen-Verteiler · Physik & Stromkreis',
    brief: 'Schalte NUR die 2 physikalisch korrekten Leitungen ein, um die Hauptturbine zu starten!',
    targetTopic: 'Ohmsches Gesetz & Energie',
    conduits: [
      { id: 'c1', label: 'U = R · I', sub: 'Spannung = Widerstand × Stromstärke', valid: true },
      { id: 'c2', label: 'P = U · I', sub: 'Elektrische Leistung in Watt (W)', valid: true },
      { id: 'c3', label: 'R = U · I', sub: 'Widerstand als Produkt aus U und I', valid: false },
      { id: 'c4', label: '1 kWh = 1000 W', sub: 'Gleichsetzung von Energie und Leistung', valid: false },
    ],
    explanation: 'U = R · I und P = U · I sind korrekt. Dagegen gilt R = U / I und kWh ist Energie, nicht Leistung.',
  },
  {
    kind: 'relay',
    title: 'Sensor-Verteiler · Algorithmen & Komplexität',
    brief: 'Aktiviere NUR die 2 wahren Leitungen, um den Navigationsrechner mit Strom zu versorgen!',
    targetTopic: 'Laufzeit & Datenstrukturen',
    conduits: [
      { id: 'c1', label: 'Binäre Suche: O(log n)', sub: 'Auf sortierten Arrays', valid: true },
      { id: 'c2', label: 'Hash-Lookup: Ø O(1)', sub: 'Konstante erwartete Zugriffszeit', valid: true },
      { id: 'c3', label: 'Bubble Sort: O(log n)', sub: 'Logarithmische Sortierzeit', valid: false },
      { id: 'c4', label: 'Array-Suche unsortiert: O(1)', sub: 'Ohne Index sofort gefunden', valid: false },
    ],
    explanation: 'Binäre Suche braucht O(log n) und Hash-Tabellen Ø O(1). Bubble Sort liegt bei O(n²).',
  },
];

const FALLBACK_SONAR_LOGS: SonarLog[] = [
  {
    id: 'sonar-py-depth',
    header: 'SONAR-NAV · depth_control.py',
    protocol: 'PYTHON-TELEMETRIE',
    lines: [
      { lineNo: '01', text: 'def ascend_step(depth_m, boost):', corrupted: false },
      { lineNo: '02', text: '    next_depth = max(0, depth_m - boost)', corrupted: false },
      { lineNo: '03', text: '    if next_depth = 0:  # Syntax-Störung!', corrupted: true },
      { lineNo: '04', text: '        return "SURFACE_REACHED"', corrupted: false },
    ],
    fixSummary: 'Zeile 03 nutzt `=` (Zuweisung) statt `==` (Vergleich). Korrekt: `if next_depth == 0:`.',
  },
  {
    id: 'sonar-sql-o2',
    header: 'SONAR-DB · tank_query.sql',
    protocol: 'SQL-TELEMETRIE',
    lines: [
      { lineNo: '01', text: 'SELECT chamber, AVG(oxygen_pct)', corrupted: false },
      { lineNo: '02', text: 'FROM submarine_sensors', corrupted: false },
      { lineNo: '03', text: 'WHERE AVG(oxygen_pct) > 40', corrupted: true },
      { lineNo: '04', text: 'GROUP BY chamber;', corrupted: false },
    ],
    fixSummary: 'Aggregatfunktionen wie AVG() dürfen nicht im WHERE stehen – hier braucht SQL `HAVING AVG(oxygen_pct) > 40` nach GROUP BY.',
  },
  {
    id: 'sonar-bio-deep',
    header: 'BIOLAB-LOG · pressure_facts.log',
    protocol: 'WISSENS-CHECK',
    lines: [
      { lineNo: '01', text: 'OK · Pro 10 m Wassertiefe steigt der Druck um ca. 1 bar.', corrupted: false },
      { lineNo: '02', text: 'OK · ATP ist der universelle Energieträger in Zellen.', corrupted: false },
      { lineNo: '03', text: 'ERR? · Enzyme erhöhen die Aktivierungsenergie einer Reaktion.', corrupted: true },
      { lineNo: '04', text: 'OK · DNA besteht aus zwei antiparallelen Strängen.', corrupted: false },
    ],
    fixSummary: 'Enzyme sind Biokatalysatoren: Sie SENKEN die Aktivierungsenergie, statt sie zu erhöhen.',
  },
  {
    id: 'sonar-math-vec',
    header: 'NAV-CORE · physics_check.log',
    protocol: 'MINT-TELEMETRIE',
    lines: [
      { lineNo: '01', text: 'OK · Ableitung von f(x) = x³ ist f\'(x) = 3x².', corrupted: false },
      { lineNo: '02', text: 'OK · Skalarprodukt zweier orthogonaler Vektoren ist 0.', corrupted: false },
      { lineNo: '03', text: 'OK · sin²(α) + cos²(α) = 1 gilt für alle reellen α.', corrupted: false },
      { lineNo: '04', text: 'ERR? · log₁₀(100) + log₁₀(10) = log₁₀(110).', corrupted: true },
    ],
    fixSummary: 'Nach dem Logarithmengesetz gilt log(a) + log(b) = log(a · b) = log₁₀(1000) = 3, nicht log(a + b).',
  },
];

const FALLBACK_DOME_QUESTIONS: DomeQuestion[] = [
  {
    tankLabel: 'Ballast-Tank I',
    prompt: 'Welche Lerntechnik nutzt gestaffelte Wiederholungen kurz vor dem Vergessen (wie Merkoras FSRS)?',
    options: ['Spaced Repetition', 'Massed Cramming', 'Passives Markieren'],
    correctIndex: 0,
    explanation: 'Spaced Repetition festigt Gedächtnisspuren genau dann, wenn der Abruf anstrengend, aber möglich ist.',
  },
  {
    tankLabel: 'Ballast-Tank II',
    prompt: 'Warum wirkt „Active Recall“ (aktives Abrufen) deutlich stärker als bloßes Wiederlesen?',
    options: [
      'Es verkürzt die Textlänge beim Lesen',
      'Aktives Abrufen stärkt die neuronalen Abrufpfade direkt',
      'Es verhindert jegliche Fehler im Test',
    ],
    correctIndex: 1,
    explanation: 'Der Testing-Effekt zeigt: Aus dem Gedächtnis abrufen festigt Wissen nachhaltiger als passives Lesen.',
  },
  {
    tankLabel: 'Ballast-Tank III',
    prompt: 'Welcher physikalische Effekt lässt ein U-Boot aufsteigen, sobald Druckluft Wasser aus den Ballasttanks verdrängt?',
    options: [
      'Archimedisches Prinzip (geringere Gesamtdichte → positiver Auftrieb)',
      'Doppler-Effekt (Frequenzverschiebung)',
      'Fotoelektrischer Effekt',
    ],
    correctIndex: 0,
    explanation: 'Verdrängtes Wasser macht das U-Boot leichter als die verdrängte Wassermasse → es steigt zur Oberfläche!',
  },
  {
    tankLabel: 'Ballast-Tank IV',
    prompt: 'Was beschreibt die Vergessenskurve nach Ebbinghaus?',
    options: [
      'Wissen geht direkt nach dem Lernen am schnellsten verloren, flacht dann ab',
      'Wissen steigt ohne Wiederholung linear an',
      'Man vergisst erst nach exakt 30 Tagen',
    ],
    correctIndex: 0,
    explanation: 'Ohne gezielte Wiederholung fällt die Behaltensrate anfangs steil ab – frühe Reviews brechen diese Kurve.',
  },
];

// ---------------- Logic Gate Evaluator (pure) ----------------

export function evalGate(op: LogicGateKind, a: boolean, b: boolean): boolean {
  switch (op) {
    case 'AND':
      return a && b;
    case 'OR':
      return a || b;
    case 'XOR':
      return a !== b;
    case 'NAND':
      return !(a && b);
  }
}

export function evaluateLogicCircuit(
  round: EngineLogicRound,
  switches: boolean[],
): { gateAOut: boolean; gateBOut: boolean; finalOut: boolean; solved: boolean } {
  const s = (idx: number) => Boolean(switches[idx]);
  const gateAOut = evalGate(round.gateA.op, s(round.gateA.inputs[0]), s(round.gateA.inputs[1]));
  const gateBOut = evalGate(round.gateB.op, s(round.gateB.inputs[0]), s(round.gateB.inputs[1]));
  const finalOut = evalGate(round.finalGate, gateAOut, gateBOut);
  return {
    gateAOut,
    gateBOut,
    finalOut,
    solved: finalOut === round.targetOutput,
  };
}

// ---------------- Data Extraction from User Decks & Skills ----------------

function collectCardPool(data: Data, opts?: BuildEscapeOpts): { entries: CardEntry[]; sourceLabel: string; deckIds: string[] } {
  const activeDecks = (data.decks ?? []).filter((d) => !d.archived);
  let filtered = activeDecks;
  let sourceLabel = 'Alle Stapel & Tiefsee-Labor';

  if (opts?.deckId) {
    const exact = activeDecks.find((d) => d.id === opts.deckId);
    if (exact) {
      filtered = [exact];
      sourceLabel = `Stapel: ${exact.name}`;
    }
  } else if (opts?.courseId) {
    const course = (data.courses ?? []).find((c) => c.id === opts.courseId);
    const byCourse = activeDecks.filter((d) => d.courseId === opts.courseId);
    if (byCourse.length) {
      filtered = byCourse;
      sourceLabel = course ? `Modul: ${course.name}` : 'Gewähltes Modul';
    }
  }

  const now = Date.now();
  const entries: CardEntry[] = [];
  for (const deck of filtered) {
    for (const card of deck.cards ?? []) {
      if (!isUsableCard(card)) continue;
      entries.push({
        card,
        deck,
        front: clip(card.front, 110),
        back: clip(card.back, 140),
        retrievability: cardRetrievability(card, now),
      });
    }
  }

  if (entries.length === 0) {
    sourceLabel = 'Merkora Tiefsee-Station (Offline-Mission)';
  } else if (!opts?.deckId && !opts?.courseId) {
    sourceLabel =
      filtered.length === 1
        ? `Stapel: ${filtered[0].name}`
        : `${filtered.length} eigene Stapel (${entries.length} Karten)`;
  }

  return {
    entries,
    sourceLabel,
    deckIds: [...new Set(entries.map((e) => e.deck.id))],
  };
}

function collectSkillFacts(data: Data, opts?: BuildEscapeOpts): SkillFact[] {
  const out: SkillFact[] = [];
  const skills = (data.skills ?? []).filter((s) => !opts?.courseId || s.courseId === opts.courseId);
  for (const sk of skills) {
    for (const st of sk.stages ?? []) {
      for (const q of st.challenge?.questions ?? []) {
        if (Array.isArray(q.options) && q.options.length >= 2 && typeof q.correct === 'number') {
          const correctOpt = q.options[q.correct];
          const decoys = q.options.filter((_, idx) => idx !== q.correct).map((o) => clip(o, 75));
          if (correctOpt && decoys.length >= 1) {
            out.push({
              topic: sk.title,
              question: clip(q.prompt, 130),
              answer: clip(correctOpt, 75),
              distractors: decoys,
              explanation: clip(q.explain || `Aus Skill „${sk.title}“`, 140),
            });
          }
        }
      }
      for (const ls of st.lessons ?? []) {
        const tasks = ls.set?.tasks ?? [];
        for (const t of tasks) {
          if (t.type === 'multi' && Array.isArray(t.options) && t.options.length >= 2 && t.correct.length === 1) {
            const ansIdx = t.correct[0];
            const correctOpt = t.options[ansIdx];
            const decoys = t.options.filter((_, idx) => idx !== ansIdx).map((o) => clip(o, 75));
            if (correctOpt && decoys.length >= 1) {
              out.push({
                topic: sk.title,
                question: clip(t.prompt, 130),
                answer: clip(correctOpt, 75),
                distractors: decoys,
                explanation: clip(t.explain || `Aus Skill „${sk.title}“`, 140),
              });
            }
          }
        }
      }
    }
  }
  return out;
}

// ---------------- Chamber Generators ----------------

function buildAirlockChamber(
  entries: CardEntry[],
  rand: () => number,
  usedIds: Set<string>,
): { chamber: AirlockChamber; userCardCount: number } {
  const slots: AirlockSlot[] = [];
  let userCardCount = 0;
  const allCards = entries.map((e) => e.card);
  // Prioritize cards with lapses or lower retrievability so practice is genuinely useful!
  const prioritized = [...entries].sort((a, b) => {
    const scoreA = a.card.srs.lapses * 0.25 + (1 - a.retrievability);
    const scoreB = b.card.srs.lapses * 0.25 + (1 - b.retrievability);
    return scoreB - scoreA;
  });

  const codeDigits = ['7', '3', '9', '4'].map((d, i) => String((Number(d) + Math.floor(rand() * 5) + i) % 10));

  for (const entry of prioritized) {
    if (slots.length >= 4) break;
    if (usedIds.has(entry.card.id)) continue;

    // Prefer genuine confusable cards via `findConfusableCards`!
    const confusables = findConfusableCards(allCards, entry.card, 4)
      .map((m) => entries.find((e) => e.card.id === m.card.id))
      .filter((e): e is CardEntry => e !== undefined)
      .filter((e) => e.front.toLowerCase() !== entry.front.toLowerCase());

    const fallbackOthers = shuffleWith(
      entries.filter((e) => e.card.id !== entry.card.id && e.front.toLowerCase() !== entry.front.toLowerCase()),
      rand,
    );

    const distractors: CardEntry[] = [];
    for (const cand of [...confusables, ...fallbackOthers]) {
      if (distractors.length >= 2) break;
      if (distractors.some((d) => d.front.toLowerCase() === cand.front.toLowerCase())) continue;
      distractors.push(cand);
    }

    if (distractors.length < 2) continue;

    const slotIdx = slots.length;
    const targetDigit = codeDigits[slotIdx];
    const altDigit1 = String((Number(targetDigit) + 3) % 10);
    const altDigit2 = String((Number(targetDigit) + 6) % 10);

    const options = shuffleWith(
      [
        { label: clip(entry.front, 58), digit: targetDigit, correct: true },
        { label: clip(distractors[0].front, 58), digit: altDigit1, correct: false },
        { label: clip(distractors[1].front, 58), digit: altDigit2, correct: false },
      ],
      rand,
    );

    slots.push({
      slotIndex: slotIdx,
      digit: targetDigit,
      clue: clip(entry.back, 145),
      contextTag: confusables.length > 0 ? `${entry.deck.name} · Verwechsler` : entry.deck.name,
      options,
      explanation: `Gesucht war „${clip(entry.front, 64)}“ — ${clip(entry.back, 110)}`,
      cardId: entry.card.id,
      deckId: entry.deck.id,
    });
    usedIds.add(entry.card.id);
    userCardCount++;
  }

  // Pad remaining slots up to 4 with curated built-in confusable pairs
  const fallbacks = shuffleWith(FALLBACK_CONFUSABLES, rand);
  let fbIdx = 0;
  while (slots.length < 4 && fbIdx < fallbacks.length) {
    const fb = fallbacks[fbIdx++];
    const slotIdx = slots.length;
    const targetDigit = codeDigits[slotIdx];
    const options = shuffleWith(
      [
        { label: fb.correct, digit: targetDigit, correct: true },
        { label: fb.decoys[0], digit: String((Number(targetDigit) + 2) % 10), correct: false },
        { label: fb.decoys[1], digit: String((Number(targetDigit) + 5) % 10), correct: false },
      ],
      rand,
    );
    slots.push({
      slotIndex: slotIdx,
      digit: targetDigit,
      clue: fb.clue,
      contextTag: fb.contextTag,
      options,
      explanation: fb.explanation,
    });
  }

  return {
    chamber: {
      id: 'airlock',
      number: 1,
      title: 'Druckschleuse',
      subtitle: 'Verwechsler-Zahlenschloss',
      pipIntro: 'Das Schott klemmt! Knacke die 4 Ziffern, indem du ähnliche Begriffe sauber auseinanderhältst.',
      slots,
    },
    userCardCount,
  };
}

function buildEngineChamber(
  entries: CardEntry[],
  rand: () => number,
  usedIds: Set<string>,
): { chamber: EngineChamber; userCardCount: number } {
  const logicRound = shuffleWith(FALLBACK_LOGIC_ROUNDS, rand)[0];
  let userCardCount = 0;

  // Round 2: Wissens-Verteiler (2 valid conduits + 2 corrupted conduits)
  let relayRound: EngineRelayRound = shuffleWith(FALLBACK_RELAY_ROUNDS, rand)[0];
  const remaining = shuffleWith(
    entries.filter((e) => !usedIds.has(e.card.id) && e.front.length <= 70 && e.back.length <= 95),
    rand,
  );
  const poolForRelay = remaining.length >= 4 ? remaining : shuffleWith(entries, rand);

  if (poolForRelay.length >= 4) {
    const [a, b, c, d] = poolForRelay;
    const conduits = shuffleWith(
      [
        { id: 'c1', label: clip(a.front, 48), sub: `= ${clip(a.back, 68)}`, valid: true },
        { id: 'c2', label: clip(b.front, 48), sub: `= ${clip(b.back, 68)}`, valid: true },
        { id: 'c3', label: clip(c.front, 48), sub: `= ${clip(d.back, 68)}`, valid: false },
        { id: 'c4', label: clip(d.front, 48), sub: `= ${clip(c.back, 68)}`, valid: false },
      ],
      rand,
    );
    relayRound = {
      kind: 'relay',
      title: 'Turbinen-Verteiler · Wissens-Relais',
      brief: 'Zwei Leitungen tragen korrekte Fakten-Paare aus deinen Karten, zwei wurden vertauscht. Schalte NUR die 2 korrekten Leitungen ein!',
      targetTopic: a.deck.name,
      conduits,
      explanation: `Korrekt verbunden: „${clip(a.front, 34)}“ und „${clip(b.front, 34)}“. Die anderen beiden hatten vertauschte Zuordnungen!`,
      cardId: c.card.id,
      deckId: c.deck.id,
    };
    usedIds.add(a.card.id);
    usedIds.add(b.card.id);
    usedIds.add(c.card.id);
    usedIds.add(d.card.id);
    userCardCount += 2;
  }

  return {
    chamber: {
      id: 'engine',
      number: 2,
      title: 'Maschinenraum',
      subtitle: 'Schaltkreis- & Logik-Reparatur',
      pipIntro: 'Stromausfall im Maschinenraum! Schalte zuerst das Logik-Gatter frei und verbinde dann die echten Wissens-Relais.',
      rounds: [logicRound, relayRound],
    },
    userCardCount,
  };
}

function buildSonarChamber(
  entries: CardEntry[],
  rand: () => number,
  usedIds: Set<string>,
): { chamber: SonarChamber; userCardCount: number } {
  const logs: SonarLog[] = [];
  let userCardCount = 0;

  // Try building 1 user-deck telemetry log with 3 true pairs + 1 swapped corrupted line
  const fresh = shuffleWith(
    entries.filter((e) => !usedIds.has(e.card.id)),
    rand,
  );
  const sonarPool = fresh.length >= 5 ? fresh : shuffleWith(entries, rand);

  if (sonarPool.length >= 5) {
    const [ok1, ok2, ok3, badTerm, badDefDonor] = sonarPool;
    const rawLines = shuffleWith(
      [
        { text: `${clip(ok1.front, 42)} → ${clip(ok1.back, 62)}`, corrupted: false },
        { text: `${clip(ok2.front, 42)} → ${clip(ok2.back, 62)}`, corrupted: false },
        { text: `${clip(ok3.front, 42)} → ${clip(ok3.back, 62)}`, corrupted: false },
        { text: `${clip(badTerm.front, 42)} → ${clip(badDefDonor.back, 62)}`, corrupted: true },
      ],
      rand,
    );
    logs.push({
      id: `sonar-user-${badTerm.card.id}`,
      header: `SONAR-SYNC · ${clip(badTerm.deck.name, 26)}`,
      protocol: 'KARTEN-TELEMETRIE',
      lines: rawLines.map((l, idx) => ({ lineNo: `0${idx + 1}`, ...l })),
      fixSummary: `Störung gefunden! Zu „${clip(badTerm.front, 45)}“ gehört eigentlich: ${clip(badTerm.back, 95)}`,
      cardId: badTerm.card.id,
      deckId: badTerm.deck.id,
    });
    usedIds.add(badTerm.card.id);
    userCardCount++;
  }

  // Always include at least 1 crisp code/STEM sonar bug log (or 2 if no user cards)
  const fallbackLogs = shuffleWith(FALLBACK_SONAR_LOGS, rand);
  let i = 0;
  while (logs.length < 2 && i < fallbackLogs.length) {
    logs.push(fallbackLogs[i++]);
  }

  return {
    chamber: {
      id: 'sonar',
      number: 3,
      title: 'Sonar-Terminal',
      subtitle: 'Fehler-Jagd & Telemetrie-Patch',
      pipIntro: 'Das Sonar empfängt Störsignale! Klicke in jedem Log genau die EINE fehlerhafte Zeile an, um sie zu patchen.',
      logs,
    },
    userCardCount,
  };
}

function buildDomeChamber(
  entries: CardEntry[],
  skillFacts: SkillFact[],
  rand: () => number,
  usedIds: Set<string>,
): { chamber: DomeChamber; userCardCount: number; skillCount: number } {
  const questions: DomeQuestion[] = [];
  let userCardCount = 0;
  let skillCount = 0;
  const tankLabels = ['Ballast-Tank I', 'Ballast-Tank II', 'Ballast-Tank III'];

  // 1) Pull from user skill multiple-choice tasks first (if available)
  const shuffledSkills = shuffleWith(skillFacts, rand);
  if (shuffledSkills.length > 0 && questions.length < 3) {
    const sf = shuffledSkills[0];
    const opts = shuffleWith([sf.answer, ...sf.distractors.slice(0, 2)], rand);
    questions.push({
      tankLabel: tankLabels[questions.length],
      prompt: sf.question,
      options: opts,
      correctIndex: opts.indexOf(sf.answer),
      explanation: sf.explanation,
    });
    skillCount++;
  }

  // 2) Pull weakest / unused user cards for rapid-fire airlock release
  const weakest = [...entries].sort((a, b) => a.retrievability - b.retrievability);
  for (const entry of weakest) {
    if (questions.length >= 3) break;
    if (usedIds.has(entry.card.id) && entries.length > 8) continue;
    const decoys = shuffleWith(
      entries.filter((e) => e.card.id !== entry.card.id && e.back.toLowerCase() !== entry.back.toLowerCase()),
      rand,
    ).slice(0, 2);
    if (decoys.length < 2) continue;

    const correctAns = clip(entry.back, 88);
    const opts = shuffleWith([correctAns, clip(decoys[0].back, 88), clip(decoys[1].back, 88)], rand);
    questions.push({
      tankLabel: tankLabels[questions.length],
      prompt: `Schnell-Abruf (${entry.deck.name}): ${clip(entry.front, 110)}`,
      options: opts,
      correctIndex: opts.indexOf(correctAns),
      explanation: `${clip(entry.front, 55)} → ${correctAns}`,
      cardId: entry.card.id,
      deckId: entry.deck.id,
    });
    usedIds.add(entry.card.id);
    userCardCount++;
  }

  // 3) Fill remaining slots up to 3 from fallback questions
  const fbQs = shuffleWith(FALLBACK_DOME_QUESTIONS, rand);
  let idx = 0;
  while (questions.length < 3 && idx < fbQs.length) {
    const q = fbQs[idx++];
    questions.push({ ...q, tankLabel: tankLabels[questions.length] });
  }

  return {
    chamber: {
      id: 'dome',
      number: 4,
      title: 'Auftauch-Kuppel',
      subtitle: 'Notfall-Sprint & Ballast-Ausstoß',
      pipIntro: 'Letzte Schleuse! Beantworte 3 Schnellfragen, um alle Ballast-Tanks zu fluten und ans Sonnenlicht aufzutauchen!',
      questions,
    },
    userCardCount,
    skillCount,
  };
}

/**
 * Builds a complete 4-chamber underwater Escape Room mission from the user's decks,
 * confusable cards (`findConfusableCards`), skills, and curated built-in fallbacks.
 */
export function buildEscapeMission(data: Data, opts?: BuildEscapeOpts): EscapeMission {
  const difficulty: EscapeDifficulty = opts?.difficulty ?? 'tiefsee';
  const config = DIFFICULTY_CONFIGS[difficulty];
  const seed = opts?.seed ?? (Date.now() ^ Math.floor(Math.random() * 1e9));
  const rand = makeRng(seed);

  const { entries, sourceLabel, deckIds } = collectCardPool(data, opts);
  const skillFacts = collectSkillFacts(data, opts);
  const usedIds = new Set<string>();

  const c1 = buildAirlockChamber(entries, rand, usedIds);
  const c2 = buildEngineChamber(entries, rand, usedIds);
  const c3 = buildSonarChamber(entries, rand, usedIds);
  const c4 = buildDomeChamber(entries, skillFacts, rand, usedIds);

  return {
    id: `escape-${seed}`,
    title: 'Station Merkora · Tiefsee-Ausbruch',
    sourceLabel,
    difficulty,
    config,
    chambers: [c1.chamber, c2.chamber, c3.chamber, c4.chamber],
    usedUserCards: c1.userCardCount + c2.userCardCount + c3.userCardCount + c4.userCardCount,
    usedSkillItems: c4.skillCount,
    deckIds,
  };
}

// ---------------- State Machine & Oxygen / Depth Physics ----------------

export function chamberStepCount(chamber: EscapeChamber): number {
  switch (chamber.id) {
    case 'airlock':
      return chamber.slots.length;
    case 'engine':
      return chamber.rounds.length;
    case 'sonar':
      return chamber.logs.length;
    case 'dome':
      return chamber.questions.length;
  }
}

export function totalMissionSteps(mission: EscapeMission): number {
  return mission.chambers.reduce((sum, ch) => sum + chamberStepCount(ch), 0);
}

export function completedStepsOf(state: EscapeRunState, mission: EscapeMission): number {
  if (state.phase === 'won') return totalMissionSteps(mission);
  let done = 0;
  for (let i = 0; i < state.chamberIndex; i++) {
    done += chamberStepCount(mission.chambers[i]);
  }
  done += state.stepIndex;
  return done;
}

export function createEscapeRun(mission: EscapeMission): EscapeRunState {
  return {
    phase: 'briefing',
    chamberIndex: 0,
    chamberStates: ['active', 'locked', 'locked', 'locked'],
    stepIndex: 0,
    oxygen: 100,
    depthMeters: mission.config.startDepth,
    combo: 0,
    bestCombo: 0,
    score: 0,
    elapsedSec: 0,
    correctCount: 0,
    wrongCount: 0,
    mistakes: [],
    lastFeedback: null,
  };
}

export function startEscapeRun(state: EscapeRunState): EscapeRunState {
  return {
    ...state,
    phase: 'playing',
    lastFeedback: null,
  };
}

export function oxygenDrainPerSec(difficulty: EscapeDifficulty): number {
  return DIFFICULTY_CONFIGS[difficulty].drainPerSec;
}

export function tickEscapeRun(state: EscapeRunState, mission: EscapeMission, dtSec: number): EscapeRunState {
  if (state.phase !== 'playing' || dtSec <= 0) return state;
  const clampedDt = Math.min(2, dtSec);
  const nextO2 = Math.max(0, state.oxygen - mission.config.drainPerSec * clampedDt);
  const nextElapsed = state.elapsedSec + clampedDt;
  if (nextO2 <= 0) {
    return {
      ...state,
      oxygen: 0,
      elapsedSec: nextElapsed,
      phase: 'lost',
      lastFeedback: {
        kind: 'err',
        text: 'Sauerstoff erschöpft! Die Notkapsel bringt dich und Pip sicher nach oben.',
        deltaO2: 0,
        at: Date.now(),
      },
    };
  }
  return {
    ...state,
    oxygen: nextO2,
    elapsedSec: nextElapsed,
  };
}

export function applyStepResult(
  state: EscapeRunState,
  mission: EscapeMission,
  result: { correct: boolean; feedback: string; mistake?: EscapeMistake },
): EscapeRunState {
  if (state.phase !== 'playing') return state;

  const now = Date.now();
  const cfg = mission.config;

  if (!result.correct) {
    const nextO2 = Math.max(0, state.oxygen - cfg.wrongLeak);
    const nextMistakes = result.mistake ? [...state.mistakes, result.mistake] : state.mistakes;
    return {
      ...state,
      oxygen: nextO2,
      combo: 0,
      wrongCount: state.wrongCount + 1,
      mistakes: nextMistakes,
      phase: nextO2 <= 0 ? 'lost' : 'playing',
      lastFeedback: {
        kind: 'err',
        text: result.feedback,
        deltaO2: -cfg.wrongLeak,
        at: now,
      },
    };
  }

  const nextCombo = state.combo + 1;
  const nextBestCombo = Math.max(state.bestCombo, nextCombo);
  const stepPoints = Math.round((100 + Math.min(nextCombo - 1, 5) * 25) * cfg.xpMultiplier);
  const currentChamber = mission.chambers[state.chamberIndex];
  const stepsInChamber = chamberStepCount(currentChamber);
  const nextStepIndex = state.stepIndex + 1;
  const chamberCleared = nextStepIndex >= stepsInChamber;

  const nextStates: [ChamberStatus, ChamberStatus, ChamberStatus, ChamberStatus] = [...state.chamberStates];
  let nextChamberIndex = state.chamberIndex;
  let nextPhase: EscapeRunState['phase'] = 'playing';
  let nextO2 = Math.min(100, state.oxygen + (chamberCleared ? cfg.sealBonus : 2));
  let finalStepIndex = nextStepIndex;
  let bonusPoints = 0;

  if (chamberCleared) {
    nextStates[state.chamberIndex] = 'cleared';
    bonusPoints = Math.round(180 * cfg.xpMultiplier);
    if (state.chamberIndex >= 3) {
      nextPhase = 'won';
      finalStepIndex = stepsInChamber;
      nextO2 = Math.min(100, state.oxygen + cfg.sealBonus);
    } else {
      nextChamberIndex = (state.chamberIndex + 1) as 0 | 1 | 2 | 3;
      nextStates[nextChamberIndex] = 'active';
      finalStepIndex = 0;
    }
  }

  const totalSteps = Math.max(1, totalMissionSteps(mission));
  const nextCompleted = nextPhase === 'won'
    ? totalSteps
    : completedStepsOf({ ...state, chamberIndex: nextChamberIndex, stepIndex: finalStepIndex }, mission);
  const depthMeters = nextPhase === 'won'
    ? 0
    : Math.max(8, Math.round(cfg.startDepth * (1 - nextCompleted / totalSteps)));

  return {
    ...state,
    phase: nextPhase,
    chamberIndex: nextChamberIndex,
    chamberStates: nextStates,
    stepIndex: finalStepIndex,
    oxygen: nextO2,
    depthMeters,
    combo: nextCombo,
    bestCombo: nextBestCombo,
    score: state.score + stepPoints + bonusPoints,
    correctCount: state.correctCount + 1,
    lastFeedback: {
      kind: chamberCleared ? 'seal' : 'ok',
      text: chamberCleared
        ? nextPhase === 'won'
          ? 'Alle Ballasttanks offen! Wir durchbrechen die Meeresoberfläche!'
          : `${currentChamber.title} entriegelt! Leck versiegelt (+${cfg.sealBonus}% O₂) — Aufstieg auf ${depthMeters} m!`
        : result.feedback,
      deltaO2: chamberCleared ? cfg.sealBonus : 2,
      at: now,
    },
  };
}

export function calculateEscapeXp(state: EscapeRunState, mission: EscapeMission): number {
  const base = state.correctCount * 5 + (state.phase === 'won' ? 30 : 0);
  const o2Bonus = state.phase === 'won' ? Math.round(state.oxygen * 0.2) : 0;
  return Math.min(120, Math.round((base + o2Bonus) * mission.config.xpMultiplier));
}
