/* ============================================================================
   Merkora Pure-TS Engine: Jura-Subsumtion (ENG-HUM-04) & Psychologie/Kommunikation (ENG-HUM-08)
   100 % offline, deterministisch, ohne externe Abhängigkeiten.
   ============================================================================ */

/* ----------------------------------------------------------------------------
   A) SUBSUMTIONS- & PRÜFSCHEMA-ENGINE (Jura / Recht)
   ---------------------------------------------------------------------------- */

export type SubsumptionOutcome = 'yes' | 'no' | 'disputed';
export type SubsumptionOverallOutcome = 'yes' | 'no';

export interface SubsumptionFact {
  id: string;
  text: string;
}

export interface SubsumptionNode {
  id: string;
  label: string;
  definition: string;
  expectFacts: string[];
  expectOutcome: SubsumptionOutcome;
  why: string;
}

export interface SubsumptionCase {
  id: string;
  title: string;
  law: string;
  norm: string;
  jurisdiction?: 'DE' | 'CH' | 'AT' | 'EU' | string;
  question?: string;
  facts: SubsumptionFact[];
  tree: SubsumptionNode[];
  overallOutcome: SubsumptionOverallOutcome;
  summary: string;
  cardFront?: string;
  cardBack?: string;
  cardHint?: string;
}

export type SubsumptionBindings = Record<string, string[]>;
export type SubsumptionOutcomes = Record<string, SubsumptionOutcome | undefined>;

export interface SubsumptionNodeEvaluation {
  nodeId: string;
  label: string;
  status: 'correct' | 'partial' | 'wrong' | 'incomplete';
  matchedFacts: string[];
  missingFacts: string[];
  extraFacts: string[];
  expectedOutcome: SubsumptionOutcome;
  userOutcome: SubsumptionOutcome | null;
  outcomeCorrect: boolean;
  factsCorrect: boolean;
  why: string;
}

export interface SubsumptionEvaluation {
  caseId: string;
  nodes: SubsumptionNodeEvaluation[];
  nodeById: Record<string, SubsumptionNodeEvaluation>;
  correctNodes: number;
  totalNodes: number;
  scorePct: number;
  inferredOverall: SubsumptionOverallOutcome | 'open';
  overallMatches: boolean;
  solved: boolean;
  summary: string;
}

export interface SubsumptionTreeFlowNode {
  nodeId: string;
  outcome: SubsumptionOutcome | null;
  blockedByUpstream: boolean;
  visualState: 'pass' | 'fail' | 'disputed' | 'pending' | 'skipped';
}

export interface SubsumptionTreeFlow {
  nodes: SubsumptionTreeFlowNode[];
  inferredOverall: SubsumptionOverallOutcome | 'disputed' | 'open';
  firstFailedNodeId: string | null;
}

/**
 * Berechnet den Live-Durchfluss durch den Prüfbaum (grün durchschalten vs. rot abbiegen).
 */
export function computeSubsumptionTreeFlow(
  caseData: SubsumptionCase,
  userOutcomes: SubsumptionOutcomes,
): SubsumptionTreeFlow {
  let blocked = false;
  let firstFailedNodeId: string | null = null;
  let hasDisputed = false;
  let hasPending = false;

  const nodes: SubsumptionTreeFlowNode[] = caseData.tree.map((node) => {
    const outcome = userOutcomes[node.id] ?? null;
    const blockedByUpstream = blocked;

    let visualState: SubsumptionTreeFlowNode['visualState'];
    if (blockedByUpstream) {
      visualState = outcome === 'no' ? 'fail' : 'skipped';
    } else if (outcome === 'yes') {
      visualState = 'pass';
    } else if (outcome === 'no') {
      visualState = 'fail';
      blocked = true;
      if (!firstFailedNodeId) firstFailedNodeId = node.id;
    } else if (outcome === 'disputed') {
      visualState = 'disputed';
      hasDisputed = true;
    } else {
      visualState = 'pending';
      hasPending = true;
    }

    return {
      nodeId: node.id,
      outcome,
      blockedByUpstream,
      visualState,
    };
  });

  let inferredOverall: SubsumptionTreeFlow['inferredOverall'];
  if (firstFailedNodeId) {
    inferredOverall = 'no';
  } else if (hasPending) {
    inferredOverall = 'open';
  } else if (hasDisputed) {
    inferredOverall = 'disputed';
  } else if (caseData.tree.length > 0) {
    inferredOverall = 'yes';
  } else {
    inferredOverall = 'open';
  }

  return { nodes, inferredOverall, firstFailedNodeId };
}

/**
 * Deterministischer Prüfer für juristische Subsumtionen.
 * Prüft pro Tatbestandsmerkmal sowohl die zugeordneten Sachverhalts-Chips als auch die Bewertung.
 */
export function evaluateSubsumption(
  caseData: SubsumptionCase,
  userBindings: SubsumptionBindings,
  userOutcomes: SubsumptionOutcomes,
): SubsumptionEvaluation {
  const validFactIds = new Set(caseData.facts.map((f) => f.id));
  const nodes: SubsumptionNodeEvaluation[] = [];
  const nodeById: Record<string, SubsumptionNodeEvaluation> = {};

  for (const node of caseData.tree) {
    const expectedSet = new Set(node.expectFacts.filter((id) => validFactIds.has(id)));
    const assignedRaw = userBindings[node.id] ?? [];
    const assignedSet = new Set(assignedRaw.filter((id) => validFactIds.has(id)));

    const matchedFacts: string[] = [];
    const missingFacts: string[] = [];
    const extraFacts: string[] = [];

    for (const id of expectedSet) {
      if (assignedSet.has(id)) matchedFacts.push(id);
      else missingFacts.push(id);
    }
    for (const id of assignedSet) {
      if (!expectedSet.has(id)) extraFacts.push(id);
    }

    const userOutcome = userOutcomes[node.id] ?? null;
    const factsCorrect = missingFacts.length === 0 && extraFacts.length === 0;
    const outcomeCorrect = userOutcome === node.expectOutcome;

    let status: SubsumptionNodeEvaluation['status'];
    if (userOutcome === null && assignedSet.size === 0) {
      status = 'incomplete';
    } else if (factsCorrect && outcomeCorrect) {
      status = 'correct';
    } else if (outcomeCorrect || matchedFacts.length > 0) {
      status = 'partial';
    } else {
      status = 'wrong';
    }

    const evalNode: SubsumptionNodeEvaluation = {
      nodeId: node.id,
      label: node.label,
      status,
      matchedFacts,
      missingFacts,
      extraFacts,
      expectedOutcome: node.expectOutcome,
      userOutcome,
      outcomeCorrect,
      factsCorrect,
      why: node.why,
    };
    nodes.push(evalNode);
    nodeById[node.id] = evalNode;
  }

  const totalNodes = nodes.length;
  const correctNodes = nodes.filter((n) => n.status === 'correct').length;

  // Feingranularer Score: pro Knoten 50 % Beweis-Zuordnung + 50 % Ergebnisbewertung
  let points = 0;
  for (const n of nodes) {
    if (n.outcomeCorrect) points += 0.5;
    if (n.factsCorrect) {
      points += 0.5;
    } else if (n.matchedFacts.length > 0 && n.extraFacts.length === 0) {
      points += 0.25;
    }
  }
  const scorePct = totalNodes > 0 ? Math.round((points / totalNodes) * 100) : 0;

  const flow = computeSubsumptionTreeFlow(caseData, userOutcomes);
  const inferredOverall: SubsumptionEvaluation['inferredOverall'] =
    flow.inferredOverall === 'yes' || flow.inferredOverall === 'no' ? flow.inferredOverall : 'open';
  const overallMatches = inferredOverall === caseData.overallOutcome;
  const solved = totalNodes > 0 && correctNodes === totalNodes && overallMatches;

  return {
    caseId: caseData.id,
    nodes,
    nodeById,
    correctNodes,
    totalNodes,
    scorePct,
    inferredOverall,
    overallMatches,
    solved,
    summary: caseData.summary,
  };
}

/**
 * 3 hochwertige, realitätsnahe Subsumtionsfälle für CH (OR), DE (BGB) und AT/EU (FAGG/VRRL).
 */
export const SUBSUMPTION_CASES: SubsumptionCase[] = [
  {
    id: 'ch-or-41-escooter',
    title: 'CH · Art. 41 OR – E-Scooter auf dem Trottoir',
    law: 'Schweizer Obligationenrecht (CH)',
    jurisdiction: 'CH',
    norm: 'Art. 41 Abs. 1 OR',
    question: 'Hat Mira gegen Lukas einen Anspruch auf 480 CHF Schadensersatz aus unerlaubter Handlung (Art. 41 Abs. 1 OR)?',
    facts: [
      {
        id: 'f1',
        text: 'Lukas fährt mit 22 km/h auf dem Trottoir und rammt Mira, wodurch ihr Rucksack hart zu Boden fällt.',
      },
      {
        id: 'f2',
        text: 'Durch den Sturz bricht das Display von Miras Laptop; die notwendige Reparatur kostet 480 CHF.',
      },
      {
        id: 'f3',
        text: 'Das Befahren des Trottoirs verletzt Miras Eigentum und verstößt gegen Art. 43 Abs. 2 SVG; ein Rechtfertigungsgrund (z. B. Notstand) besteht nicht.',
      },
      {
        id: 'f4',
        text: 'Lukas war durch eine Chatnachricht auf dem Handy abgelenkt und hätte bei pflichtgemäßer Aufmerksamkeit rechtzeitig bremsen können.',
      },
      {
        id: 'f5',
        text: 'Mira trug an diesem Tag rote Turnschuhe und war auf dem Weg in die Bibliothek.',
      },
    ],
    tree: [
      {
        id: 'schaden',
        label: '1. Schaden',
        definition: 'Unfreiwillige Vermögensverminderung (Differenz zwischen aktuellem Vermögen und dem Stand ohne das schädigende Ereignis).',
        expectFacts: ['f2'],
        expectOutcome: 'yes',
        why: 'Miras Vermögen ist durch die 480 CHF Reparaturkosten am beschädigten Laptop unfreiwillig vermindert (S2).',
      },
      {
        id: 'widerrechtlichkeit',
        label: '2. Widerrechtlichkeit',
        definition: 'Verletzung eines absolut geschützten Rechtsguts (Eigentum, Körper) oder einer Schutznorm ohne Rechtfertigungsgrund.',
        expectFacts: ['f3'],
        expectOutcome: 'yes',
        why: 'Miras Eigentum als absolutes Rechtsgut wird verletzt und Art. 43 Abs. 2 SVG missachtet, ohne dass ein Rechtfertigungsgrund greift (S3).',
      },
      {
        id: 'kausalitaet',
        label: '3. Kausalzusammenhang',
        definition: 'Handlung ist natürliche (conditio sine qua non) und nach allgemeiner Lebenserfahrung adäquate Ursache des Schadens.',
        expectFacts: ['f1'],
        expectOutcome: 'yes',
        why: 'Ohne Lukas’ Zusammenstoß auf dem Trottoir wäre der Rucksack nicht gestürzt; ein Displayschaden liegt nach allgemeiner Lebenserfahrung im Rahmen (S1).',
      },
      {
        id: 'verschulden',
        label: '4. Verschulden',
        definition: 'Vorwerfbarkeit des Verhaltens durch Vorsatz oder Fahrlässigkeit (Außerachtlassen der im Verkehr gebotenen Sorgfalt).',
        expectFacts: ['f4'],
        expectOutcome: 'yes',
        why: 'Lukas handelte fahrlässig, weil er trotz Handy-Ablenkung auf dem Trottoir fuhr und nicht rechtzeitig bremste (S4). S5 ist rechtlich irrelevant.',
      },
    ],
    overallOutcome: 'yes',
    summary: 'Alle vier Voraussetzungen des Art. 41 Abs. 1 OR (Schaden, Widerrechtlichkeit, Kausalzusammenhang, Verschulden) sind erfüllt. Mira hat einen Anspruch auf 480 CHF Schadensersatz.',
    cardFront: 'Welche 4 Tatbestandsmerkmale verlangt Art. 41 Abs. 1 OR (Schweiz) für Schadensersatz aus unerlaubter Handlung?',
    cardBack: '1. Schaden (unfreiwillige Vermögensverminderung)\n2. Widerrechtlichkeit (Rechtsguts- oder Schutznormverletzung ohne Rechtfertigungsgrund)\n3. Natürlicher & adäquater Kausalzusammenhang\n4. Verschulden (Vorsatz oder Fahrlässigkeit)',
    cardHint: 'Merke: S-W-K-V (Schaden, Widerrechtlichkeit, Kausalität, Verschulden).',
  },
  {
    id: 'de-bgb-437-ebike',
    title: 'DE · §§ 437, 434 BGB – E-Bike mit defektem Akku',
    law: 'Bürgerliches Gesetzbuch (DE)',
    jurisdiction: 'DE',
    norm: '§§ 437 Nr. 1, 434, 439 BGB',
    question: 'Kann Verbraucherin Hannah vom gewerblichen Händler V Nacherfüllung (Reparatur oder Ersatzakku) verlangen?',
    facts: [
      {
        id: 'f1',
        text: 'Hannah bestellt im Online-Shop des Händlers V ein gebrauchtes E-Bike für 1.450 €; V bestätigt den Kauf verbindlich per E-Mail.',
      },
      {
        id: 'f2',
        text: 'Im Angebot sind „80 km Reichweite“ vereinbart; bereits bei der ersten Fahrt schaltet der Akku nach 12 km ab.',
      },
      {
        id: 'f3',
        text: 'Eine Fachwerkstatt belegt, dass eine Akkuzelle schon vor Versand korrodiert war – der Mangel lag bereits bei Übergabe vor.',
      },
      {
        id: 'f4',
        text: 'In den AGB schließt der gewerbliche Händler V jegliche Gewährleistung für Gebrauchtware aus; Hannah kauft privat als Verbraucherin.',
      },
      {
        id: 'f5',
        text: 'Hannah hat die Rechnung sauber in einem Ordner abgeheftet.',
      },
    ],
    tree: [
      {
        id: 'kaufvertrag',
        label: '1. Wirksamer Kaufvertrag (§ 433 BGB)',
        definition: 'Zwei übereinstimmende Willenserklärungen (Angebot und Annahme) über Kaufgegenstand und Kaufpreis.',
        expectFacts: ['f1'],
        expectOutcome: 'yes',
        why: 'Durch Hannahs Bestellung und die verbindliche Bestätigung von V kam ein wirksamer Kaufvertrag über 1.450 € zustande (S1).',
      },
      {
        id: 'sachmangel',
        label: '2. Sachmangel (§ 434 BGB)',
        definition: 'Abweichung der Ist-Beschaffenheit von den subjektiven oder objektiven Anforderungen (z. B. vereinbarte Reichweite).',
        expectFacts: ['f2'],
        expectOutcome: 'yes',
        why: 'Statt der vereinbarten 80 km erreicht der Akku nur 12 km – eine klare Abweichung von der vereinbarten Beschaffenheit (S2).',
      },
      {
        id: 'gefahruebergang',
        label: '3. Mangel bei Gefahrübergang (§ 446 BGB)',
        definition: 'Der Mangel muss im Zeitpunkt der Übergabe der Kaufsache an den Käufer bereits angelegt gewesen sein.',
        expectFacts: ['f3'],
        expectOutcome: 'yes',
        why: 'Die korrodierte Akkuzelle bestand laut Werkstatt bereits vor dem Versand und damit bei Übergabe (S3; zudem greift beim Verbrauchsgüterkauf § 477 BGB).',
      },
      {
        id: 'kein-ausschluss',
        label: '4. Kein wirksamer Gewährleistungsausschluss',
        definition: 'Mängelrechte dürfen nicht wirksam ausgeschlossen sein; beim Verbrauchsgüterkauf verbietet § 476 Abs. 1 BGB einen pauschalen Ausschluss durch Unternehmer.',
        expectFacts: ['f4'],
        expectOutcome: 'yes',
        why: 'Weil V Unternehmer und Hannah Verbraucherin ist, ist der pauschale AGB-Ausschluss nach § 476 Abs. 1 BGB unwirksam – es besteht also kein wirksamer Ausschluss (S4)!',
      },
    ],
    overallOutcome: 'yes',
    summary: 'Alle Voraussetzungen der §§ 437 Nr. 1, 434, 439 BGB liegen vor; der AGB-Ausschluss scheitert an § 476 Abs. 1 BGB. Hannah hat Anspruch auf Nacherfüllung.',
    cardFront: 'Prüfschema Nacherfüllung beim Kaufvertrag (§§ 437 Nr. 1, 434, 439 BGB) – welche 4 Punkte prüfst du?',
    cardBack: '1. Wirksamer Kaufvertrag (§ 433 BGB)\n2. Sachmangel (§ 434 BGB)\n3. Bei Gefahrübergang / Übergabe (§ 446 BGB, Beweislastumkehr § 477 BGB)\n4. Kein wirksamer Ausschluss (beim Verbrauchsgüterkauf Schutz über § 476 BGB)',
    cardHint: 'Ein gewerblicher Händler kann die Gewährleistung gegenüber Verbrauchern nicht pauschal in AGB ausschließen.',
  },
  {
    id: 'at-fagg-18-widerruf',
    title: 'AT / EU · §§ 11, 18 FAGG – Widerruf gravierter Skibrille',
    law: 'FAGG (AT) / EU-Verbraucherrechte-RL',
    jurisdiction: 'AT',
    norm: '§§ 11, 18 Abs. 1 Z 3 FAGG (§ 312g Abs. 2 Nr. 1 BGB)',
    question: 'Kann Verbraucher Jonas den Online-Kauf der individuell angefertigten Skibrille wirksam widerrufen?',
    facts: [
      {
        id: 'f1',
        text: 'Verbraucher Jonas aus Wien bestellt die Skibrille ausschließlich über den Webshop eines gewerblichen Sporthändlers.',
      },
      {
        id: 'f2',
        text: 'Die Brille wird am 3. November geliefert; bereits am 10. November (7 Tage später) erklärt Jonas per E-Mail den Rücktritt.',
      },
      {
        id: 'f3',
        text: 'Auf Jonas’ Wunsch wurden seine exakte Sehstärke eingeschliffen und sein voller Name dauerhaft in den Rahmen lasergraviert.',
      },
      {
        id: 'f4',
        text: 'Der Händler versendete das Paket in einem recycelten Karton.',
      },
    ],
    tree: [
      {
        id: 'fernabsatz',
        label: '1. Fernabsatzvertrag (B2C)',
        definition: 'Vertrag zwischen Unternehmer und Verbraucher unter ausschließlicher Verwendung von Fernkommunikationsmitteln (z. B. Online-Shop).',
        expectFacts: ['f1'],
        expectOutcome: 'yes',
        why: 'Jonas (Verbraucher) und der Sporthändler (Unternehmer) schlossen den Vertrag rein online über den Webshop (S1).',
      },
      {
        id: 'frist',
        label: '2. Rücktrittsfrist (14 Tage) gewahrt',
        definition: 'Der Widerruf muss innerhalb von 14 Tagen ab Erhalt der Ware erklärt werden (§ 11 Abs. 1 FAGG).',
        expectFacts: ['f2'],
        expectOutcome: 'yes',
        why: 'Zwischen Lieferung (3. Nov.) und E-Mail-Widerruf (10. Nov.) liegen nur 7 Tage – die 14-Tages-Frist ist gewahrt (S2).',
      },
      {
        id: 'kein-ausschluss',
        label: '3. Kein Ausschlussgrund (§ 18 Abs. 1 Z 3 FAGG)',
        definition: 'Kein Rücktrittsrecht besteht bei Waren, die nach Kundenspezifikation angefertigt oder eindeutig auf persönliche Bedürfnisse zugeschnitten sind.',
        expectFacts: ['f3'],
        expectOutcome: 'no',
        why: 'Hier biegt der Prüfbaum ab! Individuelle Sehstärke plus dauerhafte Namensgravur machen die Brille für den Händler praktisch unverkäuflich – der Ausschlussgrund greift (S3).',
      },
    ],
    overallOutcome: 'no',
    summary: 'Obwohl Fernabsatz und 14-Tages-Frist erfüllt sind, scheitert der Widerruf an Schritt 3 (§ 18 Abs. 1 Z 3 FAGG / § 312g Abs. 2 Nr. 1 BGB): Die Brille wurde eindeutig nach Kundenspezifikation personalisiert.',
    cardFront: 'Wann ist das 14-tägige Online-Widerrufsrecht nach § 18 Abs. 1 Z 3 FAGG (AT) / § 312g Abs. 2 Nr. 1 BGB (DE) ausgeschlossen?',
    cardBack: 'Bei Waren, die nicht vorgefertigt sind und nach Kundenspezifikation angefertigt oder eindeutig auf die persönlichen Bedürfnisse zugeschnitten wurden (z. B. individuelle Sehstärke + Namensgravur).',
    cardHint: 'Prüfe beim Widerrufsrecht immer zuletzt die Ausschlussgründe – dort kippt der Fall oft!',
  },
];

export function getSubsumptionCaseByJurisdiction(jurisdiction?: string): SubsumptionCase {
  if (!jurisdiction) return SUBSUMPTION_CASES[0];
  const norm = jurisdiction.trim().toUpperCase();
  const exact = SUBSUMPTION_CASES.find(
    (c) => (c.jurisdiction ?? '').toUpperCase() === norm || c.id.toUpperCase().startsWith(`${norm}-`),
  );
  return exact ?? SUBSUMPTION_CASES[0];
}

/* ----------------------------------------------------------------------------
   B) PSYCHOLOGIE-EXPERIMENTE (Stroop, Framing, Anker) & KOMMUNIKATIONS-DEKODER
   ---------------------------------------------------------------------------- */

/* --- B1) STROOP-EXPERIMENT --- */

export type StroopColorId = 'rot' | 'blau' | 'gruen' | 'gelb';

export interface StroopColorDef {
  id: StroopColorId;
  label: string;
  hex: string;
  shortcut: string;
}

export const STROOP_COLORS: StroopColorDef[] = [
  { id: 'rot', label: 'Rot', hex: '#dc2626', shortcut: '1' },
  { id: 'blau', label: 'Blau', hex: '#2563eb', shortcut: '2' },
  { id: 'gruen', label: 'Grün', hex: '#16a34a', shortcut: '3' },
  { id: 'gelb', label: 'Gelb', hex: '#ca8a04', shortcut: '4' },
];

export interface StroopTrial {
  id: string;
  word: string;
  inkColor: StroopColorId;
  congruent: boolean;
}

export interface StroopResponse {
  trialId: string;
  congruent: boolean;
  chosenColor: StroopColorId;
  correctColor: StroopColorId;
  correct: boolean;
  reactionMs: number;
}

export interface StroopResult {
  totalTrials: number;
  correctCount: number;
  accuracyPct: number;
  congruentAvgMs: number;
  incongruentAvgMs: number;
  stroopEffectMs: number;
  interpretation: string;
  scienceNote: string;
}

const STROOP_POOL: Omit<StroopTrial, 'id'>[] = [
  { word: 'ROT', inkColor: 'rot', congruent: true },
  { word: 'BLAU', inkColor: 'rot', congruent: false },
  { word: 'GRÜN', inkColor: 'gruen', congruent: true },
  { word: 'GELB', inkColor: 'blau', congruent: false },
  { word: 'BLAU', inkColor: 'blau', congruent: true },
  { word: 'ROT', inkColor: 'gruen', congruent: false },
  { word: 'GELB', inkColor: 'gelb', congruent: true },
  { word: 'GRÜN', inkColor: 'gelb', congruent: false },
];

/**
 * Erzeugt deterministisch 8 balancierte Stroop-Trials (4 kongruent, 4 inkongruent).
 * Ein optionaler seed erlaubt verschiedene reproduzierbare Reihenfolgen beim Wiederholen.
 */
export function createStroopTrials(seed = 1): StroopTrial[] {
  const items = STROOP_POOL.map((t, i) => ({ ...t, id: `stroop-${i + 1}` }));
  let state = (Math.abs(Math.floor(seed)) * 1664525 + 1013904223) >>> 0;
  for (let i = items.length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

export function evaluateStroop(responses: StroopResponse[]): StroopResult {
  const totalTrials = responses.length;
  const correctCount = responses.filter((r) => r.correct).length;
  const accuracyPct = totalTrials > 0 ? Math.round((correctCount / totalTrials) * 100) : 0;

  const avgMs = (list: StroopResponse[]): number => {
    if (list.length === 0) return 0;
    const correctOnly = list.filter((r) => r.correct);
    const base = correctOnly.length > 0 ? correctOnly : list;
    const sum = base.reduce((acc, r) => acc + Math.max(0, r.reactionMs), 0);
    return Math.round(sum / base.length);
  };

  const congruentAvgMs = avgMs(responses.filter((r) => r.congruent));
  const incongruentAvgMs = avgMs(responses.filter((r) => !r.congruent));
  const stroopEffectMs = incongruentAvgMs - congruentAvgMs;

  let interpretation: string;
  if (stroopEffectMs >= 160) {
    interpretation = `Deutlicher Stroop-Effekt (+${stroopEffectMs} ms): Dein Gehirn las das Wort reflexartig mit und musste diese Automatik aktiv bremsen.`;
  } else if (stroopEffectMs >= 40) {
    interpretation = `Klarer Stroop-Effekt (+${stroopEffectMs} ms): Bei inkongruenten Farbwörtern brauchte deine exekutive Kontrolle spürbar mehr Zeit.`;
  } else if (stroopEffectMs > -40) {
    interpretation = `Sehr geringe Interferenz (${stroopEffectMs >= 0 ? `+${stroopEffectMs}` : stroopEffectMs} ms): Du konntest Wortbedeutung und Farbe stark trennen – oft hilft leichtes „Unscharf-Blicken“.`;
  } else {
    interpretation = `Umgekehrter Verlauf (${stroopEffectMs} ms): Durch den Lerneffekt über die Durchgänge wurdest du zum Ende hin schneller als am Anfang.`;
  }

  return {
    totalTrials,
    correctCount,
    accuracyPct,
    congruentAvgMs,
    incongruentAvgMs,
    stroopEffectMs,
    interpretation,
    scienceNote:
      'John Ridley Stroop (1935) zeigte: Lesen läuft bei geübten Leserinnen und Lesern vollautomatisch ab. Bei inkongruenten Reizen entsteht ein kognitiver Konflikt zwischen automatischer Wortverarbeitung und bewusster Farbbenennung – die Reaktionszeit steigt messbar.',
  };
}

/* --- B2) FRAMING-EXPERIMENT (Kahneman & Tversky) --- */

export type FramingChoice = 'safe' | 'risky';

export interface FramingScenario {
  id: string;
  pairId: string;
  pairTitle: string;
  frame: 'gain' | 'loss';
  prompt: string;
  safeLabel: string;
  riskyLabel: string;
  expectedValueNote: string;
}

export interface FramingPairEvaluation {
  pairId: string;
  pairTitle: string;
  gainChoice: FramingChoice;
  lossChoice: FramingChoice;
  classicSwitch: boolean;
  consistent: boolean;
  explanation: string;
}

export interface FramingResult {
  pairs: FramingPairEvaluation[];
  switchCount: number;
  totalPairs: number;
  headline: string;
  scienceNote: string;
}

/**
 * 2 klassische Entscheidungs-Paare (4 Fragen in verschränkter Reihenfolge,
 * damit der eigene Framing-Effekt unverfälscht erlebt wird).
 */
export const FRAMING_SCENARIOS: FramingScenario[] = [
  {
    id: 'crisis-gain',
    pairId: 'crisis',
    pairTitle: 'Medizinische Krise (600 Betroffene)',
    frame: 'gain',
    prompt: 'Eine seltene Infektion bedroht 600 Menschen in einer Region. Zwei Hilfsprogramme stehen zur Wahl:',
    safeLabel: 'Programm A: 200 Menschen werden mit Sicherheit gerettet.',
    riskyLabel: 'Programm B: Mit 1/3 Wahrscheinlichkeit werden alle 600 gerettet, mit 2/3 niemand.',
    expectedValueNote: 'Beide Optionen haben exakt denselben Erwartungswert: 200 Gerettete (= 400 Verstorbene).',
  },
  {
    id: 'budget-loss',
    pairId: 'budget',
    pairTitle: 'Projekt-Budget (600 € Förderung)',
    frame: 'loss',
    prompt: 'Dein Uni-Projekt hat 600 € Förderung, doch eine Kürzung droht. Zwei Optionen stehen zur Wahl:',
    safeLabel: 'Option C: Du verlierst mit Sicherheit 400 € des Budgets.',
    riskyLabel: 'Option D: Mit 1/3 Wahrscheinlichkeit verlierst du 0 €, mit 2/3 alle 600 €.',
    expectedValueNote: 'Beide Optionen haben exakt denselben Erwartungswert: 200 € Restbudget (= 400 € Verlust).',
  },
  {
    id: 'budget-gain',
    pairId: 'budget',
    pairTitle: 'Projekt-Budget (600 € Förderung)',
    frame: 'gain',
    prompt: 'Für ein studentisches Projekt stehen 600 € im Raum. Welche Auszahlungsregel wählst du?',
    safeLabel: 'Option A: Du behältst mit Sicherheit 200 € für dein Projekt.',
    riskyLabel: 'Option B: Mit 1/3 Wahrscheinlichkeit behältst du alle 600 €, mit 2/3 0 €.',
    expectedValueNote: 'Beide Optionen haben exakt denselben Erwartungswert: 200 €.',
  },
  {
    id: 'crisis-loss',
    pairId: 'crisis',
    pairTitle: 'Medizinische Krise (600 Betroffene)',
    frame: 'loss',
    prompt: 'Bei einem Ausbruch mit 600 gefährdeten Personen musst du zwischen zwei Maßnahmen entscheiden:',
    safeLabel: 'Programm C: 400 Menschen werden mit Sicherheit sterben.',
    riskyLabel: 'Programm D: Mit 1/3 Wahrscheinlichkeit stirbt niemand, mit 2/3 sterben alle 600.',
    expectedValueNote: 'Mathematisch 100 % identisch zur vorherigen Krisen-Aufgabe – nur als Verlust formuliert!',
  },
];

export function evaluateFraming(choices: Record<string, FramingChoice>): FramingResult {
  const pairIds = Array.from(new Set(FRAMING_SCENARIOS.map((s) => s.pairId)));
  const pairs: FramingPairEvaluation[] = pairIds.map((pairId) => {
    const gainItem = FRAMING_SCENARIOS.find((s) => s.pairId === pairId && s.frame === 'gain')!;
    const lossItem = FRAMING_SCENARIOS.find((s) => s.pairId === pairId && s.frame === 'loss')!;
    const gainChoice: FramingChoice = choices[gainItem.id] ?? 'safe';
    const lossChoice: FramingChoice = choices[lossItem.id] ?? 'risky';
    const classicSwitch = gainChoice === 'safe' && lossChoice === 'risky';
    const consistent = gainChoice === lossChoice;

    let explanation: string;
    if (classicSwitch) {
      explanation =
        'Klassischer Framing-Switch! Im Gewinn-Frame hast du sicher gewählt, im mathematisch identischen Verlust-Frame riskant.';
    } else if (consistent) {
      explanation =
        gainChoice === 'safe'
          ? 'Konstant risikoscheu: Du hast dich in beiden Formulierungen für die sichere Option entschieden.'
          : 'Konstant risikofreudig: Du hast in beiden Formulierungen die Wahrscheinlichkeits-Option gewählt.';
    } else {
      explanation =
        'Umgekehrter Wechsel: Du warst im Gewinn-Frame risikofreudiger als im Verlust-Frame – ungewöhnlich, aber ein Zeichen bewussten Nachdenkens.';
    }

    return {
      pairId,
      pairTitle: gainItem.pairTitle,
      gainChoice,
      lossChoice,
      classicSwitch,
      consistent,
      explanation,
    };
  });

  const switchCount = pairs.filter((p) => p.classicSwitch).length;
  const totalPairs = pairs.length;
  const headline =
    switchCount > 0
      ? `Framing-Effekt live erlebt (${switchCount} von ${totalPairs} Paaren gewechselt)!`
      : 'Beeindruckend konsistent: Du hast dich nicht vom Gewinn-/Verlust-Framing drehen lassen.';

  return {
    pairs,
    switchCount,
    totalPairs,
    headline,
    scienceNote:
      'Prospect Theory (Kahneman & Tversky, 1981): Menschen bewerten Verluste psychologisch etwa doppelt so stark wie gleich große Gewinne. Deshalb scheuen wir bei Gewinnen das Risiko („Spatz in der Hand“), gehen aber bei drohenden sicheren Verlusten ins Risiko.',
  };
}

/* --- B3) ANKER-EXPERIMENT (Anchoring Bias) --- */

export type AnchorDirection = 'higher' | 'lower';

export interface AnchorTrial {
  id: string;
  title: string;
  question: string;
  unit: string;
  trueValue: number;
  lowAnchor: number;
  highAnchor: number;
  min: number;
  max: number;
  step: number;
  typicalLowAvg: number;
  typicalHighAvg: number;
  factNote: string;
}

export interface AnchorAnswer {
  trialId: string;
  condition: 'low' | 'high';
  anchorValue: number;
  direction: AnchorDirection;
  estimate: number;
}

export interface AnchorTrialEval {
  trialId: string;
  title: string;
  unit: string;
  condition: 'low' | 'high';
  anchorValue: number;
  oppositeAnchor: number;
  estimate: number;
  trueValue: number;
  typicalGroupAvg: number;
  typicalOppositeAvg: number;
  pulledTowardAnchor: boolean;
  errorPct: number;
  deviationFromTrue: number;
  note: string;
}

export interface AnchorResult {
  items: AnchorTrialEval[];
  pulledCount: number;
  avgErrorPct: number;
  headline: string;
  scienceNote: string;
}

export const ANCHOR_TRIALS: AnchorTrial[] = [
  {
    id: 'danube',
    title: 'Länge der Donau',
    question: 'Wie lang ist die Donau von der Quelle bis zum Schwarzen Meer?',
    unit: 'km',
    trueValue: 2857,
    lowAnchor: 1100,
    highAnchor: 4900,
    min: 500,
    max: 6000,
    step: 50,
    typicalLowAvg: 2150,
    typicalHighAvg: 3650,
    factNote: 'Die Donau misst rund 2.857 km und durchfließt 10 Länder.',
  },
  {
    id: 'everest',
    title: 'Höhe des Mount Everest',
    question: 'Wie hoch liegt der Gipfel des Mount Everest über dem Meeresspiegel?',
    unit: 'm',
    trueValue: 8849,
    lowAnchor: 4500,
    highAnchor: 14500,
    min: 2000,
    max: 17000,
    step: 100,
    typicalLowAvg: 7400,
    typicalHighAvg: 10400,
    factNote: 'Der Mount Everest ist 8.849 m hoch (offizielle Vermessung 2020).',
  },
];

export function evaluateAnchoring(
  trials: AnchorTrial[],
  answers: Record<string, AnchorAnswer>,
): AnchorResult {
  const items: AnchorTrialEval[] = trials.map((t) => {
    const ans = answers[t.id];
    const condition = ans?.condition ?? 'high';
    const anchorValue = ans?.anchorValue ?? (condition === 'high' ? t.highAnchor : t.lowAnchor);
    const oppositeAnchor = condition === 'high' ? t.lowAnchor : t.highAnchor;
    const estimate = ans?.estimate ?? t.trueValue;
    const deviationFromTrue = estimate - t.trueValue;
    const errorPct = Math.round((Math.abs(deviationFromTrue) / t.trueValue) * 100);
    const pulledTowardAnchor =
      condition === 'high' ? estimate > t.trueValue : estimate < t.trueValue;
    const typicalGroupAvg = condition === 'high' ? t.typicalHighAvg : t.typicalLowAvg;
    const typicalOppositeAvg = condition === 'high' ? t.typicalLowAvg : t.typicalHighAvg;

    const note = pulledTowardAnchor
      ? `Deine Schätzung (${estimate.toLocaleString('de-DE')} ${t.unit}) liegt auf der Seite deines ${condition === 'high' ? 'hohen' : 'niedrigen'} Ankers (${anchorValue.toLocaleString('de-DE')} ${t.unit}). ${t.factNote}`
      : `Stark gegengesteuert! Trotz ${condition === 'high' ? 'hohem' : 'niedrigem'} Anker (${anchorValue.toLocaleString('de-DE')} ${t.unit}) lagst du nicht auf der Anker-Seite. ${t.factNote}`;

    return {
      trialId: t.id,
      title: t.title,
      unit: t.unit,
      condition,
      anchorValue,
      oppositeAnchor,
      estimate,
      trueValue: t.trueValue,
      typicalGroupAvg,
      typicalOppositeAvg,
      pulledTowardAnchor,
      errorPct,
      deviationFromTrue,
      note,
    };
  });

  const pulledCount = items.filter((i) => i.pulledTowardAnchor).length;
  const avgErrorPct =
    items.length > 0 ? Math.round(items.reduce((acc, i) => acc + i.errorPct, 0) / items.length) : 0;

  const headline =
    pulledCount > 0
      ? `Anker-Sog erkannt: Bei ${pulledCount} von ${items.length} Schätzungen zog dich die vorgegebene Zahl in ihre Richtung.`
      : 'Gute Kalibrierung: Du hast dich vom vorgegebenen Anker nicht auf seine Seite ziehen lassen!';

  return {
    items,
    pulledCount,
    avgErrorPct,
    headline,
    scienceNote:
      'Ankereffekt (Tversky & Kahneman, 1974): Selbst offensichtlich willkürliche Ausgangszahlen wirken wie ein mentaler Magnet. Wir passen unsere Schätzung vom Anker aus an – aber fast immer zu wenig („insufficient adjustment“).',
  };
}

/* --- B4) KOMMUNIKATIONS-DEKODER (4-Ohren Schulz von Thun & GFK Rosenberg) --- */

export type CommModel = '4ears' | 'gfk';

export interface CommChannel {
  id: string;
  label: string;
  color: string;
  options: string[];
  correct: number;
  why: string;
}

export interface CommBetterReply {
  options: string[];
  correct: number;
  why: string;
}

export interface CommDecoderScenario {
  id: string;
  title?: string;
  model: CommModel;
  context: string;
  utterance: string;
  channels: CommChannel[];
  betterReply?: CommBetterReply;
}

export interface CommChannelEval {
  channelId: string;
  label: string;
  chosen: number | null;
  correctIndex: number;
  isCorrect: boolean;
  why: string;
}

export interface CommDecoderEvaluation {
  scenarioId: string;
  model: CommModel;
  channels: CommChannelEval[];
  correctChannels: number;
  totalChannels: number;
  replyChosen: number | null;
  replyCorrect: boolean | null;
  replyWhy: string | null;
  score: number;
  maxScore: number;
  scorePct: number;
  solved: boolean;
}

export const COMM_DECODER_SCENARIOS: CommDecoderScenario[] = [
  {
    id: '4ears-draft',
    title: 'Klassiker · „Hier zieht es!“',
    model: '4ears',
    context: 'Im Seminarraum sitzt eine Kommilitonin nahe am gekippten Fenster und sagt zu dir:',
    utterance: '„Hier zieht es!“',
    channels: [
      {
        id: 'sache',
        label: 'Sachebene (Blau)',
        color: '#2563eb',
        options: [
          'Im Raum herrscht spürbarer Luftzug durch das offene Fenster.',
          'Du bist rücksichtslos, weil du das Fenster geöffnet hast.',
          'Schließ jetzt sofort das Fenster!',
        ],
        correct: 0,
        why: 'Die Sachebene enthält rein überprüfbare Daten und Fakten – hier den Luftzug im Raum.',
      },
      {
        id: 'selbst',
        label: 'Selbstkundgabe (Grün)',
        color: '#0f9d58',
        options: [
          'Das Fenster hat eine Drehkipp-Mechanik.',
          'Mir ist kalt und ich fühle mich im Luftzug unwohl.',
          'Du sitzt viel näher am Fenster als ich.',
        ],
        correct: 1,
        why: 'Die Selbstkundgabe verrät, was in der sendenden Person vorgeht (Empfinden, Bedürfnis nach Wärme).',
      },
      {
        id: 'beziehung',
        label: 'Beziehungsebene (Gelb)',
        color: '#d97706',
        options: [
          'Ich traue mich, ein Unbehagen anzusprechen – oder erwarte Rücksicht von dir.',
          'Die Raumtemperatur liegt bei 18 °C.',
          'Wir sollten bald Pause machen.',
        ],
        correct: 0,
        why: 'Auf der Beziehungsebene schwingt mit, wie Sender und Empfänger zueinanderstehen (z. B. Erwartung an Rücksichtnahme).',
      },
      {
        id: 'appell',
        label: 'Appellseite (Rot)',
        color: '#dc2626',
        options: [
          'Es ist draußen windig.',
          'Mach bitte das Fenster zu (oder lass uns Plätze tauschen)!',
          'Ich habe heute leider meinen Pullover vergessen.',
        ],
        correct: 1,
        why: 'Der Appell drückt aus, wozu das Gegenüber veranlasst werden soll – meist das Schließen des Fensters.',
      },
    ],
    betterReply: {
      options: [
        '„Dann zieh dir halt nächstes Mal was Wärmeres an!“',
        '„Oh, dir ist kalt – soll ich das Fenster kurz schließen oder wollen wir kurz stoßlüften?“',
        '„Das stimmt gar nicht, das Fenster ist doch nur gekippt.“',
      ],
      correct: 1,
      why: 'Du greifst Selbstkundgabe („dir ist kalt“) und Appell kooperativ auf, ohne auf dem Beziehungsohr in die Defensive zu gehen.',
    },
  },
  {
    id: '4ears-late',
    title: 'Lerngruppe · „Du bist schon wieder zu spät!“',
    model: '4ears',
    context: 'Du kommst 12 Minuten nach Beginn zum gemeinsamen Prüfungstraining. Dein Lernpartner sagt:',
    utterance: '„Du bist schon wieder zu spät!“',
    channels: [
      {
        id: 'sache',
        label: 'Sachebene (Blau)',
        color: '#2563eb',
        options: [
          'Das Treffen begann vor 12 Minuten und es kam schon öfter vor.',
          'Mir ist meine Zeit völlig egal.',
          'Nächstes Mal planen wir besser 15 Minuten Puffer ein.',
        ],
        correct: 0,
        why: 'Die Sachebene benennt die beobachtbare Tatsache: die Verspätung gegenüber der vereinbarten Uhrzeit.',
      },
      {
        id: 'selbst',
        label: 'Selbstkundgabe (Grün)',
        color: '#0f9d58',
        options: [
          'Ich bin genervt und habe das Gefühl, allein unter Zeitdruck zu stehen.',
          'Die Bahn hatte eine Störung.',
          'Du solltest immer 5 Minuten früher da sein.',
        ],
        correct: 0,
        why: 'Im gereizten Tonfall zeigt die Person eigene Anspannung, Frust und ihr Bedürfnis nach Verlässlichkeit.',
      },
      {
        id: 'beziehung',
        label: 'Beziehungsebene (Gelb)',
        color: '#d97706',
        options: [
          'Ich habe den Eindruck, du nimmst unsere Verabredung weniger ernst als ich.',
          'Die Prüfung findet am kommenden Dienstag statt.',
          'Schreib mir beim nächsten Mal bitte vorher.',
        ],
        correct: 0,
        why: 'Das Beziehungsohr reagiert auf das „schon wieder“: Es transportiert den Vorwurf mangelnder Wertschätzung.',
      },
      {
        id: 'appell',
        label: 'Appellseite (Rot)',
        color: '#dc2626',
        options: [
          'Es ist 14:12 Uhr.',
          'Sei künftig pünktlich oder gib rechtzeitig Bescheid!',
          'Ich habe schon die erste Aufgabe vorbereitet.',
        ],
        correct: 1,
        why: 'Der Appell zielt auf eine konkrete Verhaltensänderung: Pünktlichkeit oder kurze Vorab-Info.',
      },
    ],
    betterReply: {
      options: [
        '„Übertreib mal nicht, das waren doch nur zehn Minuten!“',
        '„Tut mir leid, dass du warten musstest – ich schreib dir ab sofort direkt, wenn ich mich verspäte. Wollen wir direkt mit Fall 1 starten?“',
        '„Letzte Woche warst du selbst zu spät, also sag lieber nichts.“',
      ],
      correct: 1,
      why: 'Anerkennung des Ärgers + klare Zusage auf Appellebene beruhigt das Beziehungsohr und bringt euch direkt zurück ins Thema.',
    },
  },
  {
    id: '4ears-project',
    title: 'Team-Kritik · „Die Folien sehen noch dünn aus“',
    model: '4ears',
    context: 'Einen Tag vor der Gruppenpräsentation blättert deine Teamleiterin durch deinen Entwurf und sagt:',
    utterance: '„Die Folien für morgen sehen aber noch sehr dünn aus.“',
    channels: [
      {
        id: 'sache',
        label: 'Sachebene (Blau)',
        color: '#2563eb',
        options: [
          'Auf mehreren Folien fehlen noch Daten, Belege oder konkrete Beispiele.',
          'Sie hält mich grundsätzlich für inkompetent.',
          'Mach bitte heute Abend noch Überstunden.',
        ],
        correct: 0,
        why: 'Auf der Sachebene geht es um die inhaltliche Dichte und Vollständigkeit der Präsentationsfolien.',
      },
      {
        id: 'selbst',
        label: 'Selbstkundgabe (Grün)',
        color: '#0f9d58',
        options: [
          'Ich bin nervös wegen der Präsentation morgen und sorge mich um das Ergebnis.',
          'PowerPoint hat ein neues Design-Update.',
          'Deine Schriftgröße ist 24 pt.',
        ],
        correct: 0,
        why: 'Hinter scharfer Kritik vor Deadlines steckt oft eigene Nervosität und Erfolgsdruck der sendenden Person.',
      },
      {
        id: 'beziehung',
        label: 'Beziehungsebene (Gelb)',
        color: '#d97706',
        options: [
          'Ich bin gerade skeptisch, ob dein Teil rechtzeitig präsentationsreif wird.',
          'Die Präsentation dauert genau 15 Minuten.',
          'Füge bitte noch zwei Quellen hinzu.',
        ],
        correct: 0,
        why: 'Auf der Beziehungsebene schwingt Zweifel an der Zuverlässigkeit mit – wenn man hier hängenbleibt, entsteht Streit.',
      },
      {
        id: 'appell',
        label: 'Appellseite (Rot)',
        color: '#dc2626',
        options: [
          'Das Thema ist wirklich komplex.',
          'Ergänze die Folien bitte heute noch mit den fehlenden Fakten und Beispielen!',
          'Wir präsentieren morgen im Raum B204.',
        ],
        correct: 1,
        why: 'Der Appell fordert eine zügige inhaltliche Nachbesserung vor dem morgigen Termin.',
      },
    ],
    betterReply: {
      options: [
        '„Wenn es dir nicht passt, kannst du meinen Teil ja selbst machen!“',
        '„Ich hatte bisher nur die Stichpunkte drin – welche zwei Punkte fehlen dir konkret noch, damit wir morgen stark auftreten?“',
        '„Dünne Folien sind halt minimalistisch, du verstehst mein Konzept nicht.“',
      ],
      correct: 1,
      why: 'Du lenkst das Gespräch souverän auf die Sachebene und machst den versteckten Appell konkret und lösbar.',
    },
  },
  {
    id: 'gfk-team-agreement',
    title: 'GFK-Übersetzer · Vom Vorwurf zur Bitte',
    model: 'gfk',
    context: 'Im Projekt-Chat explodiert die Spannung. Übersetze diesen „Wolfssprache“-Vorwurf in die 4 Schritte der Gewaltfreien Kommunikation (Marshall Rosenberg):',
    utterance: '„Nie hältst du deine Absprachen ein – ich muss immer alles allein retten!“',
    channels: [
      {
        id: 'beobachtung',
        label: '1. Beobachtung (ohne Bewertung)',
        color: '#2563eb',
        options: [
          '„Du bist total unzuverlässig und lässt mich dauernd im Stich.“',
          '„Dein Textteil war bis heute 18 Uhr nicht im gemeinsamen Ordner.“',
          '„Nie hältst du dich an irgendwelche Deadlines.“',
        ],
        correct: 1,
        why: 'GFK trennt Beobachtung strikt von Bewertung: „nie“, „dauernd“ und „unzuverlässig“ sind Urteile; „bis 18 Uhr nicht im Ordner“ ist kameratauglich beobachtbar.',
      },
      {
        id: 'gefuehl',
        label: '2. Gefühl (kein Pseudogefühl)',
        color: '#0f9d58',
        options: [
          '„Ich fühle mich von dir ausgenutzt und hintergangen.“',
          '„Ich bin angespannt und überfordert.“',
          '„Ich habe das Gefühl, dass dir das Projekt egal ist.“',
        ],
        correct: 1,
        why: '„Ausgenutzt“ oder „dass dir das egal ist“ sind Pseudogefühle (versteckte Vorwürfe). „Angespannt und überfordert“ beschreibt ehrlich den eigenen Zustand.',
      },
      {
        id: 'beduerfnis',
        label: '3. Bedürfnis',
        color: '#d97706',
        options: [
          '„Weil mir Verlässlichkeit und faire Arbeitsteilung im Team wichtig sind.“',
          '„Weil du dich endlich zusammenreißen musst.“',
          '„Weil ich heute Abend noch eine Serie schauen will.“',
        ],
        correct: 0,
        why: 'Bedürfnisse sind universelle menschliche Werte (z. B. Verlässlichkeit, Fairness, Planbarkeit) – unabhängig von einer bestimmten Person.',
      },
      {
        id: 'bitte',
        label: '4. Konkrete, erfüllbare Bitte',
        color: '#dc2626',
        options: [
          '„Sei in Zukunft einfach mal zuverlässiger!“',
          '„Lass mich nie wieder so hängen!“',
          '„Kannst du mir bis 21 Uhr deinen Abschnitt schicken – oder kurz sagen, wobei du Unterstützung brauchst?“',
        ],
        correct: 2,
        why: 'Eine GFK-Bitte ist positiv, konkret, zeitnah überprüfbar und lässt dem Gegenüber echten Spielraum (keine Drohung).',
      },
    ],
    betterReply: {
      options: [
        '„Hör auf, Ausreden zu suchen, und liefer endlich ab!“',
        '„Dein Abschnitt war bis 18 Uhr noch nicht im Ordner. Ich bin gerade angespannt, weil mir Planbarkeit wichtig ist. Schickst du mir deinen Teil bis 21 Uhr oder sagst kurz Bescheid, wenn wir aufteilen sollen?“',
        '„Ich fühle mich von dir im Stich gelassen, weil du nie pünktlich bist – streng dich bitte mehr an.“',
      ],
      correct: 1,
      why: 'Perfekte GFK-Struktur in einem Satzfluss: Beobachtung → Gefühl → Bedürfnis → konkrete, offene Bitte.',
    },
  },
];

export function evaluateCommDecoder(
  scenario: CommDecoderScenario,
  chosenChannels: Record<string, number>,
  chosenReply?: number | null,
): CommDecoderEvaluation {
  const channels: CommChannelEval[] = scenario.channels.map((ch) => {
    const raw = chosenChannels[ch.id];
    const chosen = typeof raw === 'number' ? raw : null;
    const isCorrect = chosen === ch.correct;
    return {
      channelId: ch.id,
      label: ch.label,
      chosen,
      correctIndex: ch.correct,
      isCorrect,
      why: ch.why,
    };
  });

  const correctChannels = channels.filter((c) => c.isCorrect).length;
  const totalChannels = channels.length;

  const hasReply = Boolean(scenario.betterReply);
  const replyChosen = hasReply && typeof chosenReply === 'number' ? chosenReply : null;
  const replyCorrect = hasReply ? replyChosen === scenario.betterReply!.correct : null;
  const replyWhy = hasReply ? scenario.betterReply!.why : null;

  const maxScore = totalChannels + (hasReply ? 1 : 0);
  const score = correctChannels + (replyCorrect ? 1 : 0);
  const scorePct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const solved = maxScore > 0 && score === maxScore;

  return {
    scenarioId: scenario.id,
    model: scenario.model,
    channels,
    correctChannels,
    totalChannels,
    replyChosen,
    replyCorrect,
    replyWhy,
    score,
    maxScore,
    scorePct,
    solved,
  };
}
