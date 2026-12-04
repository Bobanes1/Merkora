/**
 * Non-STEM Practical Simulators ("Fall-, Diagnose- & Entscheidungs-Studio", 100% offline):
 * - Medicine & First Aid: Anamnesis + diagnostic tests + Red Flags + Differential Diagnosis
 * - Law & Society: Legal norm breakdown + Gutachtenstil Prüfschema ordering + Subsumption checks
 * - Economics, Work & Everyday Life: Contract trap spotter + Multi-step Management KPIs
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */

import type { LearnerDomain } from './learnerBlueprints';

export type CaseDomain = 'medicine' | 'law' | 'econ';

export const CASE_DOMAIN_META: Record<CaseDomain, { label: string; colorVar: string }> = {
  medicine: { label: 'Medizin & Erste Hilfe', colorVar: 'var(--c2)' },
  law: { label: 'Jura & Prüfschema', colorVar: 'var(--c1)' },
  econ: { label: 'Wirtschaft & Alltag', colorVar: 'var(--c4)' },
};

export type MedicalCase = {
  id: string;
  domain: 'medicine';
  difficulty: 'basis' | 'mittel' | 'profi';
  title: string;
  setting: string;
  patientBrief: string;
  vitals: { label: string; value: string; alert?: boolean }[];
  actions: { id: string; label: string; category: 'Anamnese' | 'Untersuchung' | 'Labor/Bild'; cost: number; finding: string; relevant: boolean }[];
  diagnoses: string[];
  correctDiagnosis: number;
  therapies: string[];
  correctTherapy: number;
  explanation: string;
};

export type LawCase = {
  id: string;
  domain: 'law';
  difficulty: 'basis' | 'mittel' | 'profi';
  title: string;
  setting: string;
  area?: string;
  facts: string;
  normTitle: string;
  normText: string;
  correctSteps: string[];
  questions: { prompt: string; options: string[]; correct: number; why: string }[];
  explanation: string;
};

export type EconCase =
  | {
      id: string;
      domain: 'econ';
      mode: 'clauses';
      difficulty: 'basis' | 'mittel' | 'profi';
      title: string;
      setting: string;
      context: string;
      clauses: { id: string; text: string; trap: boolean; why: string }[];
      explanation: string;
    }
  | {
      id: string;
      domain: 'econ';
      mode: 'management';
      difficulty: 'basis' | 'mittel' | 'profi';
      title: string;
      setting: string;
      context: string;
      rounds: {
        prompt: string;
        options: { text: string; delta: { budget: number; quality: number; morale: number }; feedback: string }[];
      }[];
      explanation: string;
    };

export type CaseSpec = MedicalCase | LawCase | EconCase;

export const OFFLINE_CASES: CaseSpec[] = [
  // ==================== MEDICINE (3) ====================
  {
    id: 'case-med-chest',
    domain: 'medicine',
    difficulty: 'mittel',
    title: 'Akuter Brustschmerz in der Notaufnahme',
    setting: 'Notaufnahme · 58-jähriger Patient',
    patientBrief: 'Herr K. (58 J.) kommt mit plötzlich einsetzendem, drückendem Schmerz hinter dem Brustbein, Ausstrahlung in den linken Arm und Kaltschweißigkeit.',
    vitals: [
      { label: 'Herzfrequenz', value: '112 /min', alert: true },
      { label: 'Blutdruck', value: '95 / 60 mmHg', alert: true },
      { label: 'SpO₂', value: '94 %', alert: false },
      { label: 'Temperatur', value: '36,8 °C', alert: false },
    ],
    actions: [
      { id: 'ekg', label: '12-Kanal-EKG sofort', category: 'Untersuchung', cost: 1, relevant: true, finding: 'ST-Hebungen in V2–V4 (Hinweis auf Vorderwand-STEMI)!' },
      { id: 'trop', label: 'Troponin-Schnelltest & Labor', category: 'Labor/Bild', cost: 1, relevant: true, finding: 'hs-Troponin deutlich erhöht → akute Myokardschädigung.' },
      { id: 'anam', label: 'Risikofaktoren & Beginn erfragen', category: 'Anamnese', cost: 1, relevant: true, finding: 'Beginn vor 40 Min., Bluthochdruck bekannt, starker Raucher.' },
      { id: 'headct', label: 'Schädel-CT anordnen', category: 'Labor/Bild', cost: 2, relevant: false, finding: 'Unauffällig – verzögert unnötig die kardiologische Behandlung.' },
      { id: 'xray_foot', label: 'Röntgen rechter Fuß', category: 'Labor/Bild', cost: 1, relevant: false, finding: 'Kein Bezug zur akuten Brustschmerz-Symptomatik.' },
    ],
    diagnoses: [
      'Akutes Koronarsyndrom (Vorderwand-STEMI)',
      'Unkomplizierte Refluxösophagitis (Sodbrennen)',
      'Spannungskopfschmerz',
    ],
    correctDiagnosis: 0,
    therapies: [
      'Sofortige Herzkatheter-Intervention (PCI), ASS/Heparin & Überwachung',
      'Nur Schmerztablette geben und nach Hause entlassen',
      'Magensäureblocker einnehmen und 3 Tage abwarten',
    ],
    correctTherapy: 0,
    explanation: 'Typischer Vernichtungsschmerz + Ausstrahlung in den linken Arm + Kaltschweißigkeit + ST-Hebungen im EKG ergeben einen akuten Myokardinfarkt (Time is Muscle!).',
  },
  {
    id: 'case-med-hypo',
    domain: 'medicine',
    difficulty: 'basis',
    title: 'Plötzliche Verwirrtheit & Zittern (Erste Hilfe)',
    setting: 'Büro · 24-jährige Kollegin',
    patientBrief: 'Eine junge Kollegin mit bekanntem Typ-1-Diabetes wirkt plötzlich verwirrt, spricht verwaschen, zittert stark und schwitzt an der Stirn.',
    vitals: [
      { label: 'Bewusstsein', value: 'Ansprechbar, verwirrt', alert: true },
      { label: 'Puls', value: '108 /min', alert: true },
      { label: 'Haut', value: 'Kalt & feucht', alert: true },
      { label: 'Fieber', value: 'Keines (36,6 °C)', alert: false },
    ],
    actions: [
      { id: 'bz', label: 'Blutzucker messen (BZ-Stix)', category: 'Untersuchung', cost: 1, relevant: true, finding: 'Blutzucker kritisch niedrig: 42 mg/dl (2,3 mmol/l)!' },
      { id: 'fast', label: 'FAST-Test (Gesicht/Arme/Sprache)', category: 'Untersuchung', cost: 1, relevant: true, finding: 'Keine einseitige Lähmung – wichtig zum Ausschluss eines Schlaganfalls.' },
      { id: 'meds', label: 'Nach Insulin-Spritze & Mahlzeit fragen', category: 'Anamnese', cost: 1, relevant: true, finding: 'Hat vor dem Meeting Insulin gespritzt, aber das Mittagessen vergessen.' },
      { id: 'allergy', label: 'Haut-Allergietest machen', category: 'Labor/Bild', cost: 2, relevant: false, finding: 'Bei akuter Verwirrtheit irrelevant.' },
    ],
    diagnoses: [
      'Schwere Hypoglykämie (Unterzuckerung)',
      'Akute Blinddarmentzündung',
      'Migräne ohne Aura',
    ],
    correctDiagnosis: 0,
    therapies: [
      'Sofort schnellen Zucker (Traubenzucker/Fruchtsaft), solange sie schlucken kann + Notruf bei Eintrübung',
      'Noch eine zusätzliche Dosis Insulin verabreichen',
      'Nur ein Glas stilles Wasser ohne Zucker geben',
    ],
    correctTherapy: 0,
    explanation: 'Bei Zittern, Kaltschweißigkeit und Verwirrtheit mit Insulin-Vorgeschichte immer sofort an Unterzuckerung denken! Niemals Insulin nachspritzen – lebensgefährlich.',
  },
  {
    id: 'case-med-angina',
    domain: 'medicine',
    difficulty: 'basis',
    title: 'Halsschmerzen & Fieber (Centor-Check)',
    setting: 'Hausarztpraxis · 19-jähriger Student',
    patientBrief: 'Seit gestern 38,9 °C Fieber, starke Schluckbeschwerden, geschwollene Halslymphknoten – aber keinerlei Husten.',
    vitals: [
      { label: 'Temperatur', value: '38,9 °C', alert: true },
      { label: 'Rachen', value: 'Mandeln geschwollen & belegt', alert: true },
      { label: 'Husten', value: 'Kein Husten', alert: false },
      { label: 'Lymphknoten', value: 'Vorne geschwollen', alert: true },
    ],
    actions: [
      { id: 'throat', label: 'Racheninspektion & Lymphknoten tasten', category: 'Untersuchung', cost: 1, relevant: true, finding: 'Eitrige Tonsillen-Beläge und druckschmerzhafte vordere Halslymphknoten.' },
      { id: 'strep', label: 'Streptokokken-Schnelltest', category: 'Labor/Bild', cost: 1, relevant: true, finding: 'Schnelltest positiv auf Gruppe-A-Streptokokken.' },
      { id: 'echo', label: 'Herzultraschall (Echo)', category: 'Labor/Bild', cost: 2, relevant: false, finding: 'Bei unkomplizierten Halsschmerzen nicht indiziert.' },
    ],
    diagnoses: [
      'Akute bakterielle Tonsillopharyngitis (Streptokokken-Angina)',
      'Einfacher viraler Schnupfen ohne Fieber',
      'Pneumothorax',
    ],
    correctDiagnosis: 0,
    therapies: [
      'Gezielte Penicillin-/Antibiotika-Therapie nach Arztvorgabe + Flüssigkeit & Schmerzlinderung',
      'Sofortige Notfall-Operation',
      'Nur Nasenspray, da Bakterien von allein in 2 Stunden weggehen',
    ],
    correctTherapy: 0,
    explanation: 'Fieber > 38 °C, fehlender Husten, geschwollene Halslymphknoten und Tonsillenexsudat ergeben volle 4 Centor-Punkte (hohe Streptokokken-Wahrscheinlichkeit).',
  },

  // ==================== LAW (3) ====================
  {
    id: 'case-law-bike',
    domain: 'law',
    difficulty: 'basis',
    title: 'Das defekte Rennrad (Kaufrecht)',
    setting: 'Zivilrecht · Mängelgewährleistung (§§ 437, 439 BGB / Art. 197 ff. OR)',
    facts: 'Lea kauft im Fahrradladen ein neues Rennrad für 1.200 €. Nach 10 Tagen bricht ohne Sturz die schlecht verschweißte Tretlager-Halterung. Der Händler sagt: „Pech gehabt, ich nehme nichts zurück.“',
    normTitle: '§ 437 Nr. 1, § 439 BGB (Nacherfüllung)',
    normText: 'Ist die gekaufte Sache bei Übergabe mangelhaft, kann der Käufer zuerst vom Verkäufer kostenlose Nacherfüllung (Reparatur oder Neulieferung) verlangen.',
    correctSteps: [
      '1. Obersatz: Hat Lea einen Anspruch auf kostenlose Reparatur oder Ersatz?',
      '2. Wirksamer Kaufvertrag: Einigung über Rennrad und 1.200 € liegt vor.',
      '3. Sachmangel bei Gefahrübergang: Tretlager war bei Übergabe fehlerhaft verschweißt.',
      '4. Rechtsfolge & Ergebnis: Anspruch auf Nacherfüllung besteht – kein direktes „Pech gehabt“.',
    ],
    questions: [
      {
        prompt: 'Darf der Händler sofort jegliche Nachbesserung ablehnen?',
        options: [
          'Nein – gesetzliche Gewährleistung gilt zwingend bei Übergabemängeln.',
          'Ja – nach Verlassen des Ladens erlischt jedes Recht sofort.',
          'Nur, wenn das Rad teurer als 500 € war.',
        ],
        correct: 0,
        why: 'Bei Mängeln, die schon bei Übergabe angelegt waren, haftet der Verkäufer gesetzlich (im Verbrauchsgüterkauf mit Beweislastumkehr).',
      },
      {
        prompt: 'Was muss Lea juristisch sauber ZUERST verlangen, bevor sie ihr Geld zurückfordert?',
        options: [
          'Nacherfüllung (Reparatur oder Neulieferung mit angemessener Frist)',
          'Sofortige Strafanzeige wegen Diebstahls',
          'Neuen Mietvertrag abschließen',
        ],
        correct: 0,
        why: 'Das Kaufrecht folgt dem Vorrang der Nacherfüllung: Erst Frist zur Reparatur/Ersatzlieferung, danach Rücktritt oder Minderung.',
      },
    ],
    explanation: 'Der saubere Gutachten-Aufbau prüft: Vertrag → Sachmangel bei Übergabe → kein Ausschluss → vorrangige Nacherfüllung (§ 439 BGB / Art. 206 OR).',
  },
  {
    id: 'case-law-selfdef',
    domain: 'law',
    difficulty: 'mittel',
    title: 'Schubser am Bahnsteig (Notwehr-Prüfung)',
    setting: 'Strafrecht · Rechtfertigungsgrund Notwehr (§ 32 StGB / Art. 15 StGB)',
    facts: 'Abends greift ein Unbekannter nach Tims Umhängetasche und versucht, sie ihm gewaltsam zu entreißen. Tim stößt den Angreifer kräftig mit den Händen zurück, sodass der Angreifer stürzt und sich das Knie aufschürft.',
    normTitle: '§ 32 StGB · Rechtmäßige Notwehr',
    normText: 'Wer eine Tat begeht, die durch Notwehr geboten ist (Verteidigung gegen einen gegenwärtigen, rechtswidrigen Angriff), handelt nicht rechtswidrig.',
    correctSteps: [
      '1. Obersatz: Ist Tims Körperverletzung (Zurückstoßen) durch Notwehr gerechtfertigt?',
      '2. Notwehrlage: Gegenwärtiger rechtswidriger Angriff auf Tims Eigentum.',
      '3. Notwehrhandlung: Zurückstoßen ist geeignet und mildestes sicheres Mittel (erforderlich).',
      '4. Verteidigungswille & Ergebnis: Tim handelt zur Abwehr → gerechtfertigt & straffrei.',
    ],
    questions: [
      {
        prompt: 'War das Zurückstoßen als Verteidigung „erforderlich“?',
        options: [
          'Ja – es beendet den Griff nach der Tasche ohne unnötig schwere Waffen oder Nachschlagen.',
          'Nein – man muss sich alles widerstandslos wegnehmen lassen.',
          'Nur, wenn vorher 14 Tage Frist gesetzt wurden.',
        ],
        correct: 0,
        why: 'Erforderlich ist das mildeste unter gleich wirksamen Abwehrmitteln. Ein Schubser gegen gewaltsame Wegnahme bleibt deutlich im Rahmen.',
      },
    ],
    explanation: 'Im Strafrecht gilt der Dreischritt: Tatbestandsmäßigkeit → Rechtswidrigkeit (hier geprüft über Notwehrlage + Erforderlichkeit + Verteidigungswille) → Schuld.',
  },
  {
    id: 'case-law-rent',
    domain: 'law',
    difficulty: 'basis',
    title: 'Heizungsausfall im Januar (Mietrecht)',
    setting: 'Mietrecht · Mangel & Mietminderung',
    facts: 'Im tiefsten Winter (Außen -6 °C) fällt in Jonas’ Mietwohnung 10 Tage lang die Heizung komplett aus (Raumtemperatur 13 °C). Er meldet es dem Vermieter sofort per E-Mail mit Frist.',
    normTitle: '§ 536 BGB / Art. 259d OR (Mietminderung)',
    normText: 'Bei erheblichem Mangel, der die Tauglichkeit zum vertragsgemäßen Gebrauch deutlich einschränkt, mindert sich die Miete für die Dauer des Mangels.',
    correctSteps: [
      '1. Obersatz: Darf Jonas die Miete für die 10 Ausfalltage angemessen mindern?',
      '2. Mietvertrag & Gebrauchsüberlassungspflicht bestehen wirksam.',
      '3. Erheblicher Mangel: 13 °C im Winter beeinträchtigt Wohnnutzung massiv + sofortige Anzeige.',
      '4. Rechtsfolge & Ergebnis: Mietminderung ist für diesen Zeitraum rechtmäßig.',
    ],
    questions: [
      {
        prompt: 'Welche Pflicht muss der Mieter unbedingt erfüllen, bevor er Rechte geltend macht?',
        options: [
          'Unverzügliche Mängelanzeige beim Vermieter (Beweis sichern)',
          'Heizung selbst komplett ausbauen und verkaufen',
          'Die nächste Monatsmiete für das gesamte Jahr komplett verweigern',
        ],
        correct: 0,
        why: 'Ohne Mängelanzeige verliert man ggf. Gewährleistungsrechte und riskiert Schadensersatz bei Folgeschäden.',
      },
    ],
    explanation: 'Bei vollständigem Heizungsausfall im Winter liegt ein klassischer erheblicher Wohnungsmangel vor – Meldung + Dokumentation sichern den Minderungsanspruch.',
  },

  // ==================== ECON & EVERYDAY (3) ====================
  {
    id: 'case-econ-lease',
    domain: 'econ',
    mode: 'clauses',
    difficulty: 'basis',
    title: 'Vertrags-Detektiv: 3 Fallen im Mietvertrag finden',
    setting: 'Alltag & Vertragsrecht · Markiere die 3 problematischen/unwirksamen Klauseln',
    context: 'Du unterschreibst deinen ersten WG-/Wohnungsmietvertrag. Markiere genau die 3 Klauseln, die dich rechtlich unangemessen benachteiligen oder unwirksam sind!',
    clauses: [
      {
        id: 'c1',
        text: '„Die Kaution beträgt 3 Nettokaltmieten und wird zinsbringend auf einem getrennten Kautionskonto angelegt.“',
        trap: false,
        why: 'Korrekt – bis zu 3 Kaltmieten auf einem getrennten Konto sind gesetzlich zulässig und Standard.',
      },
      {
        id: 'c2',
        text: '„Der Mieter verzichtet unwiderruflich auf jedes Recht zur Mietminderung – auch bei komplettem Heizungs- oder Wasserausfall.“',
        trap: true,
        why: 'Unwirksame Falle! Bei Wohnraummiete kann das gesetzliche Minderungsrecht nicht wirksam pauschal ausgeschlossen werden.',
      },
      {
        id: 'c3',
        text: '„Schönheitsreparaturen sind beim Auszug bedingungslos neu in Weiß zu streichen – egal wie kurz du darin gewohnt hast oder wie abgenutzt es bei Einzug war.“',
        trap: true,
        why: 'Falle! Starre Renovierungspflichten unabhängig vom tatsächlichen Abnutzungszustand bzw. unrenoviert übergebener Wohnung sind unwirksam.',
      },
      {
        id: 'c4',
        text: '„Schäden an der Mietsache sind dem Vermieter unverzüglich zu melden.“',
        trap: false,
        why: 'Normal und wichtig – das entspricht der regulären Obhutspflicht.',
      },
      {
        id: 'c5',
        text: '„Der Vermieter erhält einen Zweitschlüssel und darf die Wohnung jederzeit ohne Ankündigung zur Kontrolle betreten.“',
        trap: true,
        why: 'Grober Verstoß gegen das Hausrecht! Ohne triftigen Grund und vorherige Anmeldung hat der Vermieter kein freies Betretungsrecht.',
      },
      {
        id: 'c6',
        text: '„Hausordnung (Ruhezeiten 22:00–06:00 Uhr) ist Bestandteil des Vertrags.“',
        trap: false,
        why: 'Übliche und wirksame Regelung zum Schutz der Nachtruhe.',
      },
    ],
    explanation: 'Pauschaler Mietminderungsausschluss, starre Auszugsrenovierung und unangekündigter Zutritt durch Vermieter sind klassische unwirksame Vertragsklauseln.',
  },
  {
    id: 'case-econ-sub',
    domain: 'econ',
    mode: 'clauses',
    difficulty: 'mittel',
    title: 'Abo- & Kleingedrucktes-Check vor dem Abschluss',
    setting: 'Verbraucherschutz · Markiere die 2 unfairen Abo-Fallen',
    context: 'Eine Lern-App oder ein Fitness-Abo wirbt mit „Gratis testen“. Markiere genau die 2 unfairen bzw. gesetzlich problematischen Klauseln!',
    clauses: [
      {
        id: 's1',
        text: '„Nach Ablauf der 7-tägigen Testphase verlängert sich das Abo um volle 24 Monate ohne Kündigungsrecht vor Ablauf der 2 Jahre.“',
        trap: true,
        why: 'Verlängerungs-Falle! Bei Verbraucherverträgen sind automatische Verlängerungen nur mit kurzer Kündigungsfrist (z. B. monatlich) fair/zulässig.',
      },
      {
        id: 's2',
        text: '„Du erhältst beim Online-Abschluss 14 Tage gesetzliches Widerrufsrecht für ungenutzte Leistungen.“',
        trap: false,
        why: 'Seriöse Standardbelehrung beim Online-Vertrag.',
      },
      {
        id: 's3',
        text: '„Kündigungen sind ausschließlich per Einschreiben mit handgeschriebenem Brief an eine Postfach-Adresse in Übersee möglich.“',
        trap: true,
        why: 'Verbotene Hürde! Online geschlossene Verträge müssen auch einfach elektronisch (Kündigungsbutton / E-Mail) kündbar sein.',
      },
      {
        id: 's4',
        text: '„Der monatliche Preis beträgt 9,90 € inklusive gesetzlicher Mehrwertsteuer.“',
        trap: false,
        why: 'Transparente Bruttopreisangabe.',
      },
    ],
    explanation: 'Achte bei jedem Probe-Abo auf automatische Langzeit-Verlängerung und unzumutbare Kündigungswege („nur per Post“).',
  },
  {
    id: 'case-econ-mgmt',
    domain: 'econ',
    mode: 'management',
    difficulty: 'mittel',
    title: 'Projekt-Krise: Launch in 48 Stunden retten',
    setting: 'Projektmanagement & BWL · Halte Budget, Qualität & Team-Moral im Gleichgewicht',
    context: 'Dein 4-köpfiges Team entwickelt eine App für einen Kunden. 48 Stunden vor dem Launch taucht ein kritischer Bug auf. Entscheide in 3 Runden strategisch klug!',
    rounds: [
      {
        prompt: 'Runde 1: Ein kritischer Speicherfehler crasht die App bei 10 % der Nutzer. Was tust du zuerst?',
        options: [
          {
            text: 'Sofort 2 Stunden konzentriert Ursache eingrenzen & hotfixen, Rest einfrieren (Code Freeze).',
            delta: { budget: -5, quality: +20, morale: +5 },
            feedback: 'Stark! Fokussierte Triage + Code Freeze schützt Qualität ohne Chaos.',
          },
          {
            text: 'Nachtschicht für alle 4 anordnen und nebenbei noch 3 neue Features einbauen.',
            delta: { budget: -15, quality: -15, morale: -30 },
            feedback: 'Burnout & neue Bugs kurz vor Launch ruinieren Qualität und Team-Moral!',
          },
          {
            text: 'Den Bug ignorieren und hoffen, dass es der Kunde am ersten Tag nicht merkt.',
            delta: { budget: 0, quality: -35, morale: -10 },
            feedback: 'Vertrauensverlust beim Kunden zieht teure Reklamationen nach sich.',
          },
        ],
      },
      {
        prompt: 'Runde 2: Der Bug ist gefunden, aber das Marketing-Video ist noch nicht fertig. Budget ist knapp.',
        options: [
          {
            text: 'Transparenz gegenüber Kunden & klaren Scope vereinbaren: Live-Demo-Clip statt teurer Agentur.',
            delta: { budget: +10, quality: +5, morale: +10 },
            feedback: 'Pragmatisch & budgetschonend – Erwartungen sauber gemanagt.',
          },
          {
            text: 'Spontan teure Express-Agentur buchen, ohne den Kunden vorab abzustimmen.',
            delta: { budget: -30, quality: +5, morale: -5 },
            feedback: 'Das Budget läuft stark ins Minus!',
          },
        ],
      },
      {
        prompt: 'Runde 3: Launch-Abend steht – was kommt unmittelbar nach dem Go-Live?',
        options: [
          {
            text: 'Kurzes Monitoring der Fehlerraten + danach gemeinsam mit dem Team kurz durchatmen & Retrospektive am Folgetag.',
            delta: { budget: 0, quality: +10, morale: +15 },
            feedback: 'Nachhaltiges Vorgehen: Betrieb absichern & Wertschätzung fürs Team.',
          },
          {
            text: 'Direkt die nächste Großbaustelle ohne Pause oder Fehler-Check starten.',
            delta: { budget: -5, quality: -10, morale: -25 },
            feedback: 'Ohne Monitoring & Retro wiederholen sich dieselben Fehler im nächsten Sprint.',
          },
        ],
      },
    ],
    explanation: 'Erfolgreiches Projektmanagement balanciert das magische Dreieck (Kosten, Qualität, Team/Zeit) durch fokussierte Triage statt blindem Aktionismus.',
  },
];

export function getCaseById(id: string | null | undefined): CaseSpec | null {
  if (!id) return null;
  return OFFLINE_CASES.find((c) => c.id === id) ?? null;
}

const CASES_DONE_KEY = 'merkora.cases.v1';

export function loadSolvedCaseIds(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CASES_DONE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markCaseSolved(id: string): string[] {
  const cur = loadSolvedCaseIds();
  if (cur.includes(id)) return cur;
  const next = [...cur, id];
  try {
    localStorage.setItem(CASES_DONE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function pickDailyCase(preferredDomains: LearnerDomain[], daySeed: number): CaseSpec {
  const wantMed = preferredDomains.includes('med_bio');
  const wantLaw = preferredDomains.includes('law_soc');
  const wantEcon = preferredDomains.includes('econ');
  const pool = OFFLINE_CASES.filter(
    (c) => (c.domain === 'medicine' && wantMed) || (c.domain === 'law' && wantLaw) || (c.domain === 'econ' && wantEcon),
  );
  const list = pool.length > 0 ? pool : OFFLINE_CASES;
  return list[Math.abs(daySeed) % list.length];
}

// ---------- Pure Evaluators (tested in scripts/test-srs.mts) ----------

export type CaseEvaluation = {
  scorePct: number;
  passed: boolean;
  feedback: string;
  details: string[];
};

export function evaluateMedicalCase(
  spec: MedicalCase,
  pickedActionIds: string[],
  pickedDiagnosis: number,
  pickedTherapy: number,
): CaseEvaluation {
  const actSet = new Set(pickedActionIds);
  const relevant = spec.actions.filter((a) => a.relevant);
  const hitRel = relevant.filter((a) => actSet.has(a.id)).length;
  const wrongAct = spec.actions.filter((a) => !a.relevant && actSet.has(a.id)).length;

  let pts = 0;
  const maxPts = 100;
  pts += relevant.length > 0 ? Math.round((hitRel / relevant.length) * 40) : 40;
  pts -= wrongAct * 10;
  if (pickedDiagnosis === spec.correctDiagnosis) pts += 35;
  if (pickedTherapy === spec.correctTherapy) pts += 25;

  const scorePct = Math.max(0, Math.min(maxPts, pts));
  const passed = scorePct >= 70 && pickedDiagnosis === spec.correctDiagnosis && pickedTherapy === spec.correctTherapy;
  const details: string[] = [
    `Relevante Diagnostik: ${hitRel}/${relevant.length}${wrongAct > 0 ? ` (${wrongAct} unnötige Maßnahme)` : ''}`,
    `Diagnose: ${pickedDiagnosis === spec.correctDiagnosis ? 'Richtig' : 'Falsch'}`,
    `Erstmaßnahme / Therapie: ${pickedTherapy === spec.correctTherapy ? 'Richtig' : 'Falsch'}`,
  ];
  return {
    scorePct,
    passed,
    feedback: passed
      ? `Klinisch sicher gelöst (${scorePct} %)!`
      : `Noch ${100 - scorePct} % Luft nach oben – achte besonders auf Red Flags, Diagnose und Sofortmaßnahme.`,
    details,
  };
}

export function evaluateLawCase(
  spec: LawCase,
  orderedSteps: string[],
  answers: number[],
): CaseEvaluation {
  const stepHits = spec.correctSteps.filter((st, idx) => orderedSteps[idx] === st).length;
  const qHits = spec.questions.filter((q, idx) => answers[idx] === q.correct).length;
  const total = spec.correctSteps.length + spec.questions.length;
  const scorePct = total > 0 ? Math.round(((stepHits + qHits) / total) * 100) : 100;
  const passed = scorePct >= 75;
  return {
    scorePct,
    passed,
    feedback: passed
      ? `Sauberes Gutachten (${scorePct} %)!`
      : `Prüfreihenfolge (${stepHits}/${spec.correctSteps.length}) oder Subsumtion (${qHits}/${spec.questions.length}) noch nachbessern.`,
    details: [
      `Prüfschema-Reihenfolge: ${stepHits}/${spec.correctSteps.length}`,
      `Subsumtions-Fragen: ${qHits}/${spec.questions.length}`,
    ],
  };
}

export function evaluateContractClauses(
  spec: Extract<EconCase, { mode: 'clauses' }>,
  selectedClauseIds: string[],
): CaseEvaluation {
  const sel = new Set(selectedClauseIds);
  const traps = spec.clauses.filter((c) => c.trap);
  const caught = traps.filter((c) => sel.has(c.id)).length;
  const falsePos = spec.clauses.filter((c) => !c.trap && sel.has(c.id)).length;
  const raw = (caught / Math.max(1, traps.length)) * 100 - falsePos * 20;
  const scorePct = Math.max(0, Math.min(100, Math.round(raw)));
  const passed = caught === traps.length && falsePos === 0;
  return {
    scorePct,
    passed,
    feedback: passed
      ? `Alle ${traps.length} Vertragsfallen exakt entlarvt!`
      : `${caught} von ${traps.length} Fallen gefunden${falsePos ? `, ${falsePos} zulässige Klausel(n) fälschlich markiert` : ''}.`,
    details: spec.clauses.map((c) => `${c.trap ? '⚠ Falle' : '✓ OK'}: ${c.why}`),
  };
}

export function evaluateManagementScenario(
  spec: Extract<EconCase, { mode: 'management' }>,
  chosenOptionPerRound: number[],
): CaseEvaluation & { kpis: { budget: number; quality: number; morale: number } } {
  let budget = 70;
  let quality = 70;
  let morale = 75;
  const details: string[] = [];

  spec.rounds.forEach((rnd, idx) => {
    const opt = rnd.options[chosenOptionPerRound[idx] ?? 0];
    if (!opt) return;
    budget = Math.max(0, Math.min(100, budget + opt.delta.budget));
    quality = Math.max(0, Math.min(100, quality + opt.delta.quality));
    morale = Math.max(0, Math.min(100, morale + opt.delta.morale));
    details.push(`Runde ${idx + 1}: ${opt.feedback}`);
  });

  const avg = Math.round((budget + quality + morale) / 3);
  const passed = avg >= 70 && budget >= 50 && quality >= 65 && morale >= 60;
  return {
    scorePct: avg,
    passed,
    kpis: { budget, quality, morale },
    feedback: passed
      ? `Projekt-Launch erfolgreich gerettet (Ø ${avg} % über alle KPIs)!`
      : `Launch wackelt (Ø ${avg} %) – prüfe die Balance aus Budget (${budget}%), Qualität (${quality}%) & Team-Moral (${morale}%).`,
    details,
  };
}
