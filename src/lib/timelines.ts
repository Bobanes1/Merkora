/**
 * Interactive timelines, built-in offline starter timelines (History, Literature, CS, Biology)
 * and Chronology quiz grading logic (pure & Node-safe).
 */

export type TimelineEpoch = {
  id: string;
  label: string;
  startYear: number;
  endYear: number;
  color: number;
};

export type TimelineEvent = {
  id: string;
  year: number;
  title: string;
  summary?: string;
  category?: string;
};

export type TimelineDoc = {
  id: string;
  title: string;
  subject: string;
  epochs: TimelineEpoch[];
  events: TimelineEvent[];
  updatedAt: number;
  builtinId?: string;
};

export function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} v. Chr.`;
  return String(year);
}

export const STARTER_TIMELINES: TimelineDoc[] = [
  {
    id: 'tl_history_modern',
    builtinId: 'history_modern',
    title: 'Weltgeschichte: Antike bis Gegenwart',
    subject: 'Geschichte',
    updatedAt: 1700000000000,
    epochs: [
      { id: 'e1', label: 'Antike', startYear: -800, endYear: 476, color: 1 },
      { id: 'e2', label: 'Mittelalter', startYear: 476, endYear: 1492, color: 2 },
      { id: 'e3', label: 'Frühe Neuzeit', startYear: 1492, endYear: 1789, color: 3 },
      { id: 'e4', label: 'Moderne', startYear: 1789, endYear: 2025, color: 5 },
    ],
    events: [
      { id: 'ev1', year: -508, title: 'Kleisthenische Reformen (Attische Demokratie)', category: 'Politik', summary: 'Grundstein der Demokratie in Athen.' },
      { id: 'ev2', year: -44, title: 'Ermordung Julius Caesars', category: 'Rom', summary: 'Übergang von der Römischen Republik zum Kaiserreich.' },
      { id: 'ev3', year: 476, title: 'Untergang des Weströmischen Reiches', category: 'Antike', summary: 'Traditionelle Epochengrenze zum Mittelalter.' },
      { id: 'ev4', year: 800, title: 'Kaiserkrönung Karls des Großen', category: 'Mittelalter', summary: 'Erneuerung des westlichen Kaisertums.' },
      { id: 'ev5', year: 1450, title: 'Buchdruck mit beweglichen Lettern (Gutenberg)', category: 'Kultur', summary: 'Wissensexplosion in Europa.' },
      { id: 'ev6', year: 1517, title: 'Beginn der Reformation (Luthers Thesen)', category: 'Religion', summary: 'Spaltung der westlichen Christenheit.' },
      { id: 'ev7', year: 1789, title: 'Französische Revolution', category: 'Politik', summary: 'Erklärung der Menschen- und Bürgerrechte.' },
      { id: 'ev8', year: 1945, title: 'Ende des Zweiten Weltkriegs & UNO-Gründung', category: '20. Jh.', summary: 'Beginn der bipolaren Weltordnung.' },
      { id: 'ev9', year: 1989, title: 'Fall der Berliner Mauer', category: '20. Jh.', summary: 'Ende des Kalten Krieges in Europa.' },
    ],
  },
  {
    id: 'tl_literature_de',
    builtinId: 'literature_de',
    title: 'Deutsche Literatur-Epochen',
    subject: 'Deutsch',
    updatedAt: 1700000000000,
    epochs: [
      { id: 'l1', label: 'Barock', startYear: 1600, endYear: 1720, color: 4 },
      { id: 'l2', label: 'Aufklärung & Sturm und Drang', startYear: 1720, endYear: 1786, color: 3 },
      { id: 'l3', label: 'Weimarer Klassik & Romantik', startYear: 1786, endYear: 1848, color: 2 },
      { id: 'l4', label: 'Realismus bis Moderne', startYear: 1848, endYear: 1945, color: 1 },
    ],
    events: [
      { id: 'lv1', year: 1624, title: 'Martin Opitz: Buch von der Deutschen Poeterey', category: 'Barock', summary: 'Regelpoetik des Barock.' },
      { id: 'lv2', year: 1774, title: 'Goethe: Die Leiden des jungen Werthers', category: 'Sturm & Drang', summary: 'Schlüsselwerk des Subjektivismus.' },
      { id: 'lv3', year: 1779, title: 'Lessing: Nathan der Weise', category: 'Aufklärung', summary: 'Ringparabel und religiöse Toleranz.' },
      { id: 'lv4', year: 1808, title: 'Goethe: Faust I', category: 'Klassik', summary: 'Hauptwerk der Weimarer Klassik.' },
      { id: 'lv5', year: 1812, title: 'Brüder Grimm: Kinder- und Hausmärchen', category: 'Romantik', summary: 'Volksdichtung als Programm der Romantik.' },
      { id: 'lv6', year: 1878, title: 'Fontane: Vor dem Sturm / später Effi Briest (1894)', category: 'Realismus', summary: 'Poetischer Realismus im Kaiserreich.' },
      { id: 'lv7', year: 1915, title: 'Franz Kafka: Die Verwandlung', category: 'Moderne', summary: 'Entfremdung in der literarischen Moderne.' },
      { id: 'lv8', year: 1924, title: 'Thomas Mann: Der Zauberberg', category: 'Moderne', summary: 'Zeitroman vor dem Ersten Weltkrieg.' },
    ],
  },
  {
    id: 'tl_cs_history',
    builtinId: 'cs_history',
    title: 'Geschichte der Informatik & KI',
    subject: 'Informatik',
    updatedAt: 1700000000000,
    epochs: [
      { id: 'c1', label: 'Theorie & Mechanik', startYear: 1840, endYear: 1945, color: 1 },
      { id: 'c2', label: 'Hardware & Systeme', startYear: 1945, endYear: 1989, color: 2 },
      { id: 'c3', label: 'Internet & Open Source', startYear: 1989, endYear: 2012, color: 3 },
      { id: 'c4', label: 'Deep Learning & LLMs', startYear: 2012, endYear: 2026, color: 6 },
    ],
    events: [
      { id: 'cv1', year: 1843, title: 'Ada Lovelace: Erster Algorithmus für Analytical Engine', category: 'Pionier', summary: 'Berechnung der Bernoulli-Zahlen.' },
      { id: 'cv2', year: 1936, title: 'Alan Turing: Turingmaschine (Entscheidungsproblem)', category: 'Theorie', summary: 'Formales Fundament der Berechenbarkeit.' },
      { id: 'cv3', year: 1941, title: 'Konrad Zuse: Z3 (erster frei programmierbarer Rechner)', category: 'Hardware', summary: 'Binärsystem mit Gleitkommazahlen.' },
      { id: 'cv4', year: 1969, title: 'ARPANET-Start & erste Unix-Version', category: 'Systeme', summary: 'Grundstein für Internet und moderne Betriebssysteme.' },
      { id: 'cv5', year: 1989, title: 'Tim Berners-Lee: Entwurf des World Wide Web', category: 'Web', summary: 'HTML, HTTP und URLs am CERN.' },
      { id: 'cv6', year: 1991, title: 'Linux-Kernel 0.01 & Python 0.9', category: 'Open Source', summary: 'Start zweier zentraler Ökosysteme.' },
      { id: 'cv7', year: 2012, title: 'AlexNet gewinnt ImageNet (Deep Learning)', category: 'KI', summary: 'Durchbruch tiefer faltender Netze auf GPUs.' },
      { id: 'cv8', year: 2017, title: '„Attention Is All You Need“ (Transformer)', category: 'KI', summary: 'Architektur hinter modernen Sprachmodellen.' },
    ],
  },
  {
    id: 'tl_bio_evolution',
    builtinId: 'bio_evolution',
    title: 'Meilensteine der Biologie & Medizin',
    subject: 'Biologie',
    updatedAt: 1700000000000,
    epochs: [
      { id: 'b1', label: 'Mikroskopie & Systematik', startYear: 1660, endYear: 1850, color: 2 },
      { id: 'b2', label: 'Evolution & Vererbung', startYear: 1850, endYear: 1940, color: 3 },
      { id: 'b3', label: 'Molekularbiologie & Genomik', startYear: 1940, endYear: 2025, color: 1 },
    ],
    events: [
      { id: 'bv1', year: 1665, title: 'Robert Hooke prägt den Begriff „Zelle“ (Micrographia)', category: 'Zellbiologie', summary: 'Erste Beschreibung pflanzlicher Zellwände im Kork.' },
      { id: 'bv2', year: 1735, title: 'Carl von Linné: Systema Naturae (binäre Nomenklatur)', category: 'Systematik', summary: 'Einheitliche Benennung von Arten.' },
      { id: 'bv3', year: 1859, title: 'Charles Darwin: Über die Entstehung der Arten', category: 'Evolution', summary: 'Natürliche Selektion als Motor der Evolution.' },
      { id: 'bv4', year: 1866, title: 'Gregor Mendel: Vererbungsgesetze an Erbsen', category: 'Genetik', summary: 'Diskrete Erbanlagen (Dominanz, Spaltung).' },
      { id: 'bv5', year: 1928, title: 'Alexander Fleming entdeckt Penicillin', category: 'Medizin', summary: 'Beginn der Antibiotika-Ära.' },
      { id: 'bv6', year: 1953, title: 'Watson, Crick & Franklin: DNA-Doppelhelix', category: 'Molekular', summary: 'Strukturaufklärung des Trägers der Erbinformation.' },
      { id: 'bv7', year: 1983, title: 'Kary Mullis erfindet die PCR', category: 'Biotech', summary: 'Gezielte Vervielfältigung von DNA-Abschnitten.' },
      { id: 'bv8', year: 2012, title: 'CRISPR/Cas9 als programmierbare Genschere', category: 'Genomik', summary: 'Präzise Genom-Editierung (Charpentier & Doudna).' },
    ],
  },
];

/** Builds a randomized chronology quiz from `events` guaranteed not to match true chronological order. */
export function buildChronologyQuiz(events: TimelineEvent[], count = 6): TimelineEvent[] {
  const unique = [...events].sort((a, b) => a.year - b.year);
  if (unique.length <= 1) return unique;
  const pick = unique.slice();
  // Fisher-Yates shuffle to sample `count` items
  for (let i = pick.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pick[i], pick[j]] = [pick[j], pick[i]];
  }
  const subset = pick.slice(0, Math.min(Math.max(2, count), pick.length));
  const sortedIds = [...subset].sort((a, b) => a.year - b.year).map((e) => e.id);

  // Ensure shuffled sequence differs from already-sorted sequence
  const shuffled = [...subset];
  for (let attempt = 0; attempt < 6; attempt++) {
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.some((e, idx) => e.id !== sortedIds[idx])) return shuffled;
  }
  // Fallback deterministic swap
  [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
  return shuffled;
}

/** Grades a submitted ordering of event IDs against true chronological order (by year). */
export function gradeChronologyOrder(
  submittedIds: string[],
  events: TimelineEvent[],
): {
  exactMatches: number;
  total: number;
  pairScorePct: number;
  details: { event: TimelineEvent; expectedIndex: number; actualIndex: number; correct: boolean }[];
} {
  const map = new Map(events.map((e) => [e.id, e]));
  const chosen = submittedIds.map((id) => map.get(id)).filter((e): e is TimelineEvent => !!e);
  const expected = [...chosen].sort((a, b) => a.year - b.year);
  const expectedPos = new Map(expected.map((e, i) => [e.id, i]));

  let exactMatches = 0;
  const details = chosen.map((ev, idx) => {
    // Allow tie at same year
    const correct = ev.year === expected[idx]?.year;
    if (correct) exactMatches++;
    return {
      event: ev,
      expectedIndex: expectedPos.get(ev.id) ?? idx,
      actualIndex: idx,
      correct,
    };
  });

  // Pairwise relative ordering score (gives partial credit fairly)
  let totalPairs = 0;
  let rightPairs = 0;
  for (let i = 0; i < chosen.length; i++) {
    for (let j = i + 1; j < chosen.length; j++) {
      totalPairs++;
      if (chosen[i].year <= chosen[j].year) rightPairs++;
    }
  }
  const pairScorePct = totalPairs > 0 ? Math.round((rightPairs / totalPairs) * 100) : 100;

  return {
    exactMatches,
    total: chosen.length,
    pairScorePct,
    details,
  };
}

/** Matches one of the built-in interactive timelines to a lesson topic. Pure – tested. */
export function matchTimelineLabForTopic(topic: string, domain?: string): { presetId: string; mode?: 'view' | 'quiz'; ask: string } | null {
  const t = topic.toLowerCase();
  if ((!domain || domain === 'general' || domain === 'law') && /\b(weltgeschichte|antike|mittelalter|frühe\s+neuzeit|französische\s+revolution|reformation|römisches\s+reich|kalter\s+krieg|zweiter\s+weltkrieg)\b/.test(t)) {
    return { presetId: 'tl_history_modern', mode: 'quiz', ask: 'Erkunde die Epochen auf der Zeitleiste oder ordne die Meilensteine im Chronologie-Trainer.' };
  }
  if ((!domain || domain === 'general' || domain === 'language') && /\b(literaturepochen|literaturgeschichte|barock|aufklärung|sturm\s+und\s+drang|weimarer\s+klassik|romantik|poetischer\s+realismus)\b/.test(t)) {
    return { presetId: 'tl_literature_de', mode: 'view', ask: 'Zoome durch die deutschen Literaturepochen und trainiere die zeitliche Einordnung.' };
  }
  if ((!domain || domain === 'general' || domain === 'java' || domain === 'software') && /\b(geschichte\s+der\s+informatik|turingmaschine|arpanet|computergeschichte|geschichte\s+der\s+ki)\b/.test(t)) {
    return { presetId: 'tl_cs_history', mode: 'quiz', ask: 'Verfolge den Weg von der Analytical Engine bis zum Transformer-Modell.' };
  }
  if ((!domain || domain === 'general') && /\b(evolution|darwin|mendel|vererbungsgesetze|dna[- ]?doppelhelix|crispr|geschichte\s+der\s+biologie)\b/.test(t)) {
    return { presetId: 'tl_bio_evolution', mode: 'quiz', ask: 'Verknüpfe Meilensteine von der Zelltheorie bis CRISPR chronologisch.' };
  }
  return null;
}
