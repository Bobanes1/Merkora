import type { ToolWindowId } from './toolWindows';
import type { UiLang } from './i18n';

export type ToolId =
  | 'todos'
  | 'plan'
  | 'exams'
  | 'grades'
  | 'timetable'
  | 'pomodoro'
  | 'focus'
  | 'sounds'
  | 'notes'
  | 'breath'
  | 'pdftools'
  | 'visuals'
  | 'models3d'
  | 'whiteboard'
  | 'timeline'
  | 'diagrams'
  | 'code'
  | 'logic'
  | 'network'
  | 'calc'
  | 'labs'
  | 'missions'
  | 'physics'
  | 'chemistry'
  | 'periodic'
  | 'trading'
  | 'piano'
  | 'languages'
  | 'cases'
  | 'linux';

export type ToolsRouteTab = 'hub' | ToolId;

export type ToolGroupId = 'plan' | 'focus' | 'stem' | 'creative';

export type ToolMeta = {
  id: ToolId;
  group: ToolGroupId;
  label: string;
  desc: string;
  keywords: string;
  popupId?: ToolWindowId;
};

export const TOOL_GROUPS: { id: ToolGroupId; label: string }[] = [
  { id: 'plan', label: 'Planen' },
  { id: 'focus', label: 'Fokus' },
  { id: 'stem', label: 'MINT & Code' },
  { id: 'creative', label: 'Visuell & Kreativ' },
];

export const TOOL_CATALOG: ToolMeta[] = [
  {
    id: 'todos',
    group: 'plan',
    label: 'To-do-Liste',
    desc: 'Aufgaben nach Fälligkeit, Priorität, Deck & Lernplan organisieren.',
    keywords: 'aufgaben liste check todo erledigen',
    popupId: 'todos',
  },
  {
    id: 'plan',
    group: 'plan',
    label: 'Arbeitsplanung',
    desc: 'Wochen- & Tagesplan passend zu Energie, Pausen und Modulen.',
    keywords: 'zeitplan woche plan tagesplan lernen',
  },
  {
    id: 'exams',
    group: 'plan',
    label: 'Prüfungen',
    desc: 'Klausurtermine, Countdowns und Lernziele im Überblick.',
    keywords: 'kalender klausur termin prüfung countdown',
  },
  {
    id: 'grades',
    group: 'plan',
    label: 'Notenrechner',
    desc: 'Gymnasium-Pluspunkte, ECTS-Schnitt (CH/DE), Teilnoten & Zielrechner.',
    keywords: 'noten schnitt ects pluspunkte gymnasium matura teilnoten durchschnitt prüfung zielnote',
  },
  {
    id: 'timetable',
    group: 'plan',
    label: 'Stundenplan',
    desc: 'Wochenraster für Vorlesungen & Kurse mit Live-Countdown & .ics-Export.',
    keywords: 'stundenplan semester wochenplan vorlesung raum zeitplan ics',
  },
  {
    id: 'pomodoro',
    group: 'focus',
    label: 'Pomodoro-Timer',
    desc: 'Fokusrunden mit automatischen Pausen & automatischer Lernzeit.',
    keywords: 'timer uhr fokus pause pomodoro',
    popupId: 'pomodoro',
  },
  {
    id: 'focus',
    group: 'focus',
    label: 'Deep-Focus-Raum',
    desc: 'Ablenkungsfreier Vollbild-Fokus mit ruhigen Szenen, Klängen & Aufgaben.',
    keywords: 'deep focus vollmbild vollbild raum konzentration atmosphäre regen kamin sterne',
  },
  {
    id: 'sounds',
    group: 'focus',
    label: 'Klänge',
    desc: 'Naturklänge, Klassische Musik, Klavier & Lo-Fi Beats komplett offline.',
    keywords: 'musik klassik klavier regen lofi ambient audio soundscapes',
    popupId: 'sounds',
  },
  {
    id: 'notes',
    group: 'focus',
    label: 'Notizblock',
    desc: 'Markdown & LaTeX mit Live-Split-Vorschau parallel zum Lernen.',
    keywords: 'notizen schreiben skizze scratchpad markdown',
    popupId: 'notes',
  },
  {
    id: 'breath',
    group: 'focus',
    label: 'Atem-Reset',
    desc: '4-7-8 & Box-Breathing für ruhigen Fokus zwischen Lernblöcken.',
    keywords: 'entspannen pause atmen breathing',
  },
  {
    id: 'pdftools',
    group: 'focus',
    label: 'PDF-Werkzeugkasten',
    desc: 'PDFs lokal zusammenfügen, Seiten extrahieren, drehen & umsortieren.',
    keywords: 'pdf merge split zusammenfügen teilen drehen seiten extrahieren lokal',
  },
  {
    id: 'code',
    group: 'stem',
    label: 'Code-Spielwiese',
    desc: 'Python, JavaScript, SQL & Java mit Ghost-Text-Autocomplete offline.',
    keywords: 'java python javascript sql programmieren editor ide',
  },
  {
    id: 'logic',
    group: 'stem',
    label: 'Logik-Labor',
    desc: 'Logikgatter per Drag & Drop, Wahrheitstabellen & CPU-Simulator.',
    keywords: 'logisim gatter and or xor cpu alu schaltung digitaltechnik computer',
  },
  {
    id: 'network',
    group: 'stem',
    label: 'Netzwerk-Labor',
    desc: 'Paket-Reise (DNS → HTTPS), IPv4-Subnetz-Rechner & HTTP-Codes.',
    keywords: 'netzwerk internet dns tcp tls http cidr subnetz ip osi',
  },
  {
    id: 'calc',
    group: 'stem',
    label: 'Rechner',
    desc: 'Wissenschaftlicher Rechner mit Verlauf, Formeln & Einheiten.',
    keywords: 'taschenrechner formel mathe einheiten',
    popupId: 'calc',
  },
  {
    id: 'labs',
    group: 'stem',
    label: 'Mathe-Labore',
    desc: 'Interaktive Graphen, Statistik, Funktionen & Algorithmen (Sortieren, BFS/DFS/Dijkstra, Suchbäume) – ohne KI.',
    keywords: 'simulation graphen statistik funktionen mathe algorithmen algo-labor sortieren quicksort mergesort dijkstra bfs dfs baum datenstrukturen',
  },
  {
    id: 'missions',
    group: 'stem',
    label: 'Praxis-Missionen',
    desc: '18 interaktive Offline-Challenges aus Netzwerk, Physik, Chemie, 3D, Logik & Musik.',
    keywords: 'praxis missionen labor challenge physik netzwerk chemie logik 3d musik interaktiv',
  },
  {
    id: 'physics',
    group: 'stem',
    label: 'Physik-Labor',
    desc: 'Schiefer Wurf, Pendel, Wellen, Linsenoptik, Formel-Umsteller & SI-Einheiten.',
    keywords: 'physik simulation wurf pendel wellen optik linse formeln einheiten si',
  },
  {
    id: 'chemistry',
    group: 'stem',
    label: 'Chemie-Labor',
    desc: 'Gleichungen ausgleichen, molare Masse, Stöchiometrie & pH-Titrationskurve.',
    keywords: 'chemie reaktion gleichung ausgleichen stöchiometrie molare masse ph titration',
  },
  {
    id: 'periodic',
    group: 'stem',
    label: 'Periodensystem',
    desc: 'Alle 118 Elemente mit Datenblatt & Schalenmodell.',
    keywords: 'chemie elemente pse periodensystem',
  },
  {
    id: 'trading',
    group: 'stem',
    label: 'Börsen-Simulator',
    desc: 'Aktienmarkt lernen & mit virtuellem Geld an echten Börsenkursen (TradingView) oder im Offline-Trainingsmarkt handeln.',
    keywords: 'trading aktien börse tradingview etf depot simulator finanzen kurse chart paper',
  },
  {
    id: 'linux',
    group: 'stem',
    label: 'Linux-Terminal',
    desc: 'Interaktive Bash-Sandbox mit virtuellem Dateisystem, Pipes, grep & 5 IT-Challenges.',
    keywords: 'linux bash terminal shell cli grep chmod devops cybersecurity sandbox',
  },
  {
    id: 'whiteboard',
    group: 'creative',
    label: 'Whiteboard',
    desc: 'Freihand, Boxen, Pfeile & Haftnotizen skizzieren und als Karte sichern.',
    keywords: 'whiteboard zeichnen skizze diagramm excalidraw tafel',
  },
  {
    id: 'visuals',
    group: 'creative',
    label: 'Grafiken',
    desc: 'Animierte Diagramme & interaktive Lernmodelle.',
    keywords: 'diagramme bilder vorlagen grafiken',
  },
  {
    id: 'models3d',
    group: 'creative',
    label: '3D-Modelle',
    desc: 'DNA, Moleküle, Anatomie & Vektoren interaktiv in 3D.',
    keywords: 'dna herz molekül 3d anatomie',
  },
  {
    id: 'piano',
    group: 'creative',
    label: 'Klavier',
    desc: 'Studio-Klaviatur mit Akkorden, Tonleitern & Takt.',
    keywords: 'musik klaviatur akkorde tonleiter piano',
  },
  {
    id: 'timeline',
    group: 'creative',
    label: 'Zeitleisten-Studio',
    desc: 'Zoombare Epochen-Zeitleisten bauen & Chronologie interaktiv trainieren.',
    keywords: 'zeitleiste chronologie geschichte epochen literatur biologie zeitstrahl quiz',
  },
  {
    id: 'diagrams',
    group: 'creative',
    label: 'Diagramm-Studio',
    desc: 'Flowcharts, UML-Klassen, Sequenz- & ER-Diagramme direkt als Karte sichern.',
    keywords: 'diagramm flowchart uml klassendiagramm sequenz er mermaid svg',
  },
  {
    id: 'languages',
    group: 'creative',
    label: 'Sprachen-Studio',
    desc: 'Offline-Konjugationen (EN/FR/ES/IT/LA), Artikel-Drills, Hören, Satzlücken & Alltags-Dialoge.',
    keywords: 'sprachen vokabeln konjugation verben artikel genus grammatik französisch englisch spanisch latein italienisch dialog sprechen',
  },
  {
    id: 'cases',
    group: 'creative',
    label: 'Fall- & Entscheidungs-Studio',
    desc: 'Praxisfälle für Medizin & Erste Hilfe, Jura-Gutachtenstil, Vertragsfallen & Management-KPIs.',
    keywords: 'medizin diagnose erste hilfe jura gutachtenstil wirtschaft vertrag management kpi fallstudie',
  },
];

const TOOL_I18N: Record<ToolId, { en: [string, string]; fr: [string, string] }> = {
  todos: {
    en: ['To-do List', 'Organize tasks by due date, priority, deck & study plan.'],
    fr: ['Liste de tâches', 'Organiser vos tâches par échéance, priorité et cours.'],
  },
  plan: {
    en: ['Study Planner', 'Weekly & daily schedule tailored to energy, breaks and modules.'],
    fr: ['Planification', 'Planning hebdomadaire et quotidien adapté à vos modules.'],
  },
  exams: {
    en: ['Exams', 'Exam dates, countdowns and readiness goals at a glance.'],
    fr: ['Examens', 'Dates d’examens, comptes à rebours et objectifs.'],
  },
  grades: {
    en: ['Grade Calculator', 'Weighted GPA/ECTS averages (CH/DE), subgrades & target calculator.'],
    fr: ['Calculateur de notes', 'Moyennes pondérées, ECTS et calculateur d’objectif.'],
  },
  timetable: {
    en: ['Timetable', 'Weekly lecture schedule with live countdown & .ics export.'],
    fr: ['Emploi du temps', 'Grille hebdomadaire avec compte à rebours et export .ics.'],
  },
  pomodoro: {
    en: ['Pomodoro Timer', 'Focus sessions with automatic breaks & automatic study time.'],
    fr: ['Minuteur Pomodoro', 'Sessions focus avec pauses automatiques et suivi du temps.'],
  },
  focus: {
    en: ['Deep Focus Room', 'Distraction-free fullscreen focus with calm scenes, audio & tasks.'],
    fr: ['Espace Deep Focus', 'Plein écran sans distraction avec scènes calmes et tâches.'],
  },
  sounds: {
    en: ['Soundscapes', 'Nature sounds, classical music, piano & lo-fi beats completely offline.'],
    fr: ['Ambiances sonores', 'Sons naturels, classique, piano et lo-fi hors ligne.'],
  },
  notes: {
    en: ['Notepad', 'Markdown & LaTeX with live split preview alongside your study.'],
    fr: ['Bloc-notes', 'Markdown et LaTeX avec aperçu en direct.'],
  },
  breath: {
    en: ['Breathing Reset', '4-7-8 & box breathing for calm focus between study blocks.'],
    fr: ['Respiration', 'Cohérence cardiaque 4-7-8 et respiration carrée entre deux blocs.'],
  },
  pdftools: {
    en: ['PDF Toolbox', 'Merge PDFs locally, extract pages, rotate & reorder securely offline.'],
    fr: ['Boîte à outils PDF', 'Fusionner, extraire, pivoter et réorganiser des PDF en local.'],
  },
  code: {
    en: ['Code Playground', 'Python, JavaScript, SQL & Java with offline ghost-text autocomplete.'],
    fr: ['Terrain de code', 'Python, JavaScript, SQL et Java avec autocomplétion hors ligne.'],
  },
  logic: {
    en: ['Logic Lab', 'Drag-and-drop logic gates, truth tables & CPU simulator.'],
    fr: ['Labo Logique', 'Portes logiques par glisser-déposer, tables de vérité et CPU.'],
  },
  network: {
    en: ['Network Lab', 'Packet journey (DNS → HTTPS), IPv4 subnet calculator & HTTP codes.'],
    fr: ['Labo Réseau', 'Trajet de paquets (DNS → HTTPS), sous-réseaux IPv4 et codes HTTP.'],
  },
  calc: {
    en: ['Calculator', 'Scientific calculator with history, formulas & units.'],
    fr: ['Calculatrice', 'Calculatrice scientifique avec historique, formules et unités.'],
  },
  labs: {
    en: ['Math Labs', 'Interactive graphs, statistics, functions & algorithms (sorting, trees, graphs) offline.'],
    fr: ['Labos Maths', 'Graphes, statistiques, fonctions et algorithmes hors ligne.'],
  },
  missions: {
    en: ['Practice Missions', '18 interactive offline challenges across network, physics, chemistry, 3D, logic & music.'],
    fr: ['Missions pratiques', '18 défis interactifs hors ligne (réseau, physique, chimie, 3D, logique).'],
  },
  physics: {
    en: ['Physics Lab', 'Projectile motion, pendulum, waves, lens optics, formula solver & SI units.'],
    fr: ['Labo Physique', 'Trajectoire, pendule, ondes, optique, formules et unités SI.'],
  },
  chemistry: {
    en: ['Chemistry Lab', 'Balance equations, molar mass, stoichiometry & pH titration curve.'],
    fr: ['Labo Chimie', 'Équilibrer des équations, masse molaire, stœchiométrie et pH.'],
  },
  periodic: {
    en: ['Periodic Table', 'All 118 elements with datasheet & electron shell model.'],
    fr: ['Tableau périodique', 'Les 118 éléments avec fiche technique et couches électroniques.'],
  },
  trading: {
    en: ['Market Simulator', 'Learn markets & trade with virtual funds on live charts or offline training data.'],
    fr: ['Simulateur boursier', 'Apprenez les marchés avec fonds virtuels en direct ou hors ligne.'],
  },
  linux: {
    en: ['Linux Terminal', 'Interactive Bash sandbox with virtual filesystem, pipes, grep & IT challenges.'],
    fr: ['Terminal Linux', 'Bac à sable Bash interactif avec système de fichiers virtuel et défis IT.'],
  },
  whiteboard: {
    en: ['Whiteboard', 'Sketch freehand, boxes, arrows & sticky notes and save them as flashcards.'],
    fr: ['Tableau blanc', 'Dessinez formes, flèches et notes puis enregistrez en cartes.'],
  },
  visuals: {
    en: ['Visual Models', 'Animated diagrams & interactive learning models.'],
    fr: ['Modèles visuels', 'Diagrammes animés et modèles d’apprentissage interactifs.'],
  },
  models3d: {
    en: ['3D Models', 'Interactive 3D DNA, molecules, anatomy & vectors.'],
    fr: ['Modèles 3D', 'ADN, molécules, anatomie et vecteurs en 3D interactive.'],
  },
  piano: {
    en: ['Piano Studio', 'Studio keyboard with chords, scales & metronome.'],
    fr: ['Studio Piano', 'Clavier de studio avec accords, gammes et métronome.'],
  },
  timeline: {
    en: ['Timeline Studio', 'Build zoomable era timelines & train chronology interactively.'],
    fr: ['Studio Chronologie', 'Construisez des frises zoomables et entraînez la chronologie.'],
  },
  diagrams: {
    en: ['Diagram Studio', 'Flowcharts, UML classes, sequence & ER diagrams saved directly as cards.'],
    fr: ['Studio Diagrammes', 'Organigrammes, UML, séquences et ER prêts pour vos cartes.'],
  },
  languages: {
    en: ['Language Studio', 'Offline conjugations (EN/FR/ES/IT/LA), gender drills, listening, cloze & dialogues.'],
    fr: ['Studio Langues', 'Conjugaisons hors ligne, genres, écoute, phrases à trous et dialogues.'],
  },
  cases: {
    en: ['Case & Decision Studio', 'Applied cases for medicine, law structure, contracts & management KPIs.'],
    fr: ['Studio Cas pratiques', 'Cas concrets en médecine, droit, contrats et gestion KPI.'],
  },
};

export function toolCopy(tool: ToolMeta, lang: UiLang = 'de'): { label: string; desc: string } {
  if (lang === 'en' || lang === 'fr') {
    const tr = TOOL_I18N[tool.id]?.[lang];
    if (tr) return { label: tr[0], desc: tr[1] };
  }
  return { label: tool.label, desc: tool.desc };
}

const TOOL_ID_SET = new Set<string>(TOOL_CATALOG.map((t) => t.id));

export function isToolId(value: string | null | undefined): value is ToolId {
  return !!value && TOOL_ID_SET.has(value);
}

/** Resolves a `?tab=` query param (including legacy `?tab=java` and `?tab=algo`) to a valid tool or `'hub'`. */
export function resolveToolTab(rawParam: string | null | undefined): ToolsRouteTab {
  if (!rawParam) return 'hub';
  const mapped = rawParam === 'java' ? 'code' : rawParam === 'algo' ? 'labs' : rawParam;
  return isToolId(mapped) ? mapped : 'hub';
}

export function getToolMeta(id: ToolId): ToolMeta {
  return TOOL_CATALOG.find((t) => t.id === id)!;
}

/** Filters tools by free-text query (label, description, keywords across languages) and optional category group. */
export function filterTools(query: string, group: 'all' | ToolGroupId = 'all'): ToolMeta[] {
  const q = query.trim().toLowerCase();
  return TOOL_CATALOG.filter((t) => {
    if (group !== 'all' && t.group !== group) return false;
    if (!q) return true;
    const en = TOOL_I18N[t.id]?.en;
    const fr = TOOL_I18N[t.id]?.fr;
    return (
      t.label.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q) ||
      t.keywords.toLowerCase().includes(q) ||
      (en ? `${en[0]} ${en[1]}`.toLowerCase().includes(q) : false) ||
      (fr ? `${fr[0]} ${fr[1]}`.toLowerCase().includes(q) : false)
    );
  });
}

/** Maintains a deduplicated MRU list of recently opened tool IDs. */
export function pushRecentTool(prev: ToolId[], id: ToolId, max = 4): ToolId[] {
  if (max <= 0) return [];
  const next = [id, ...prev.filter((x) => x !== id)];
  return next.slice(0, max);
}
