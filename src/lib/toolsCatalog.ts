import type { ToolWindowId } from './toolWindows';
import type { UiLang } from './i18n';

export type ToolId =
  | 'pomodoro'
  | 'sounds'
  | 'notes'
  | 'calc'
  | 'code'
  | 'network'
  | 'science'
  | 'trading'
  | 'whiteboard'
  | 'models3d'
  | 'cases'
  | 'languages'
  | 'timeline';

export type ToolsRouteTab = 'hub' | ToolId;

export type ToolGroupId = 'focus' | 'stem' | 'creative';

export type ToolMeta = {
  id: ToolId;
  group: ToolGroupId;
  label: string;
  desc: string;
  keywords: string;
  subLabels?: string[];
  subIds?: string[];
  popupId?: ToolWindowId;
};

export type ToolSubShortcut = {
  id: string;
  parentId: ToolId;
  sub?: string;
  title: string;
  desc: string;
  keywords: string;
  route: string;
};

export const TOOL_GROUPS: { id: ToolGroupId; label: string }[] = [
  { id: 'focus', label: 'Fokus' },
  { id: 'stem', label: 'MINT & Code' },
  { id: 'creative', label: 'Visuell & Kreativ' },
];

export const TOOL_CATALOG: ToolMeta[] = [
  {
    id: 'pomodoro',
    group: 'focus',
    label: 'Fokus & Pomodoro',
    desc: 'Pomodoro-Fokusrunden mit Lernzeit-Tracking, 4-7-8 Atem-Reset & Vollbild-Deep-Focus.',
    keywords: 'timer uhr fokus pause pomodoro deep focus vollbild raum konzentration atmen entspannen breathing',
    subLabels: ['Pomodoro-Timer', 'Atem-Reset', 'Deep-Focus'],
    subIds: ['pomodoro', 'breath', 'focus'],
    popupId: 'pomodoro',
  },
  {
    id: 'sounds',
    group: 'focus',
    label: 'Klänge & Musik',
    desc: 'Naturklänge, Klassik, Lo-Fi Beats, Studio-Klaviatur sowie Akkord-Kadenzen & Drum-Groove.',
    keywords: 'musik klassik klavier regen lofi ambient audio soundscapes klaviatur akkorde tonleiter piano metronom harmonie kadenz groove rhythmus drum',
    subLabels: ['Lern-Klänge', 'Klavier & Metronom', 'Harmonie & Groove'],
    subIds: ['sounds', 'piano', 'musiclab'],
    popupId: 'sounds',
  },
  {
    id: 'notes',
    group: 'focus',
    label: 'Notizen & PDF-Werkzeug',
    desc: 'Markdown & LaTeX-Notizblock plus lokaler PDF-Werkzeugkasten (Merge, Split, Drehen).',
    keywords: 'notizen schreiben skizze scratchpad markdown latex pdf merge split zusammenfügen teilen drehen seiten',
    subLabels: ['Notizblock', 'PDF-Werkzeugkasten'],
    subIds: ['notes', 'pdftools'],
    popupId: 'notes',
  },
  {
    id: 'calc',
    group: 'stem',
    label: 'Mathe- & Algo-Studio',
    desc: 'Wiss. Rechner, Mathe-/Statistik-Plotter, Algorithmen, Datenanalyse & 2D-Geometrie/Vektoren.',
    keywords: 'taschenrechner formel mathe einheiten rechner simulation graphen statistik funktionen algorithmen algo-labor sortieren quicksort dijkstra bfs dfs baum daten regression boxplot ausreißer geometrie vektor dreieck einheitskreis kräfte',
    subLabels: ['Rechner & Einheiten', 'Mathe & Statistik', 'Algorithmen', 'Daten & Statistik', '2D-Geometrie'],
    subIds: ['calc', 'math', 'algo', 'data', 'geo2d'],
    popupId: 'calc',
  },
  {
    id: 'code',
    group: 'stem',
    label: 'Code & Linux-Studio',
    desc: 'Python, JS, SQL & Java offline ausführen plus Linux-Terminal, SQL-Flow & Regex/Automaten.',
    keywords: 'java python javascript sql programmieren editor ide linux bash terminal shell cli grep chmod devops sandbox join group by where regex reguläre ausdrücke automat dea nea',
    subLabels: ['Code-Spielwiese', 'Linux-Terminal', 'SQL-Flow', 'Regex & Automaten'],
    subIds: ['code', 'linux', 'sqlflow', 'regex'],
  },
  {
    id: 'network',
    group: 'stem',
    label: 'Logik- & Netzwerk-Labor',
    desc: 'Netzwerk-Paketreise & IPv4-Subnetze plus Logikgatter-Baukasten & CPU-Simulator.',
    keywords: 'netzwerk internet dns tcp tls http cidr subnetz ip osi logisim logik gatter and or xor cpu alu schaltung digitaltechnik',
    subLabels: ['Netzwerk-Labor', 'Logikgatter & CPU'],
    subIds: ['network', 'logic'],
  },
  {
    id: 'science',
    group: 'stem',
    label: 'NaWi-Labor',
    desc: 'Physik-Simulationen, Chemie-Reaktionen, Periodensystem sowie interaktiver Stromkreis-Simulator.',
    keywords: 'physik simulation wurf pendel wellen optik linse chemie reaktion gleichung stöchiometrie molare masse ph titration periodensystem elemente pse 118 stromkreis kirchhoff ohm widerstand schaltung spannung strom',
    subLabels: ['Physik', 'Chemie', 'Periodensystem', 'Stromkreis'],
    subIds: ['physics', 'chemistry', 'periodic', 'circuit'],
  },
  {
    id: 'trading',
    group: 'stem',
    label: 'Börse & Wirtschaft',
    desc: 'Aktienmarkt-Simulator mit virtuellen Kursen sowie Buchführung (T-Konten/Bilanz) & VWL-Marktgleichgewicht.',
    keywords: 'trading aktien börse tradingview etf depot simulator finanzen kurse chart paper buchführung bilanz t-konten guv vwl angebot nachfrage steuer preisdeckel wirtschaft',
    subLabels: ['Börsen-Simulator', 'Buchführung & VWL'],
    subIds: ['trading', 'econ'],
  },
  {
    id: 'whiteboard',
    group: 'creative',
    label: 'Zeichen- & Diagramm-Studio',
    desc: 'Freihand-Whiteboard, Skizzen & Mermaid-Diagramme (Flowchart, UML, ER) als Karte sichern.',
    keywords: 'whiteboard zeichnen skizze diagramm excalidraw tafel flowchart uml klassendiagramm sequenz er mermaid svg',
    subLabels: ['Whiteboard', 'Diagramm-Studio'],
    subIds: ['whiteboard', 'diagrams'],
  },
  {
    id: 'models3d',
    group: 'creative',
    label: '3D- & Grafik-Atlas',
    desc: 'Interaktive 3D-Modelle (DNA, Moleküle, Anatomie) plus 30 animierte 2D-Lern-Grafiken.',
    keywords: 'dna herz molekül 3d anatomie vektoren diagramme bilder vorlagen grafiken animiert',
    subLabels: ['3D-Modelle', '2D-Grafiken'],
    subIds: ['models3d', 'visuals'],
  },
  {
    id: 'cases',
    group: 'creative',
    label: 'Praxis- & Fall-Studio',
    desc: 'Fallstudien, Praxis-Missionen, Jura-Subsumtions-Trainer sowie Psychologie- & 4-Ohren-Labor.',
    keywords: 'medizin diagnose erste hilfe jura gutachtenstil subsumtion bgb or wirtschaft vertrag kpi fallstudie praxis missionen labor challenge physik chemie logik psychologie stroop framing anker kommunikation 4 ohren gfk',
    subLabels: ['Fallstudien', 'Praxis-Missionen', 'Jura-Subsumtion', 'Psychologie & 4-Ohren'],
    subIds: ['cases', 'missions', 'subsumption', 'psych'],
  },
  {
    id: 'languages',
    group: 'creative',
    label: 'Sprachen-Studio',
    desc: 'Offline-Konjugationen (EN/FR/ES/IT/LA), Artikel-Drills, Hören, Satzlücken & Dialoge.',
    keywords: 'sprachen vokabeln konjugation verben artikel genus grammatik französisch englisch spanisch latein italienisch dialog sprechen',
  },
  {
    id: 'timeline',
    group: 'creative',
    label: 'Zeitleisten & Geo-Atlas',
    desc: 'Zoombare Epochen-Zeitleisten bauen & interaktiven Geo- und Geschichts-Kartenatlas (Europa, DACH, Welt) erkunden.',
    keywords: 'zeitleiste chronologie geschichte epochen literatur biologie zeitstrahl quiz geo atlas karte europa dach welt länder hauptstädte flüsse routen',
    subLabels: ['Zeitleisten', 'Geo-Atlas'],
    subIds: ['timeline', 'atlas'],
  },
];

const TOOL_I18N: Record<ToolId, { en: [string, string, string[]?]; fr: [string, string, string[]?] }> = {
  pomodoro: {
    en: ['Focus & Pomodoro', 'Pomodoro focus rounds, automatic study time, 4-7-8 breathing reset & fullscreen room.', ['Pomodoro Timer', 'Breathing Reset', 'Deep Focus']],
    fr: ['Focus & Pomodoro', 'Sessions Pomodoro, respiration guidée et espace Deep Focus plein écran.', ['Minuteur Pomodoro', 'Respiration', 'Deep Focus']],
  },
  sounds: {
    en: ['Sounds & Music', 'Offline nature soundscapes, classical & lo-fi beats, studio piano plus harmony & groove lab.', ['Soundscapes', 'Piano & Metronome', 'Harmony & Groove']],
    fr: ['Sons & Musique', 'Ambiances sonores hors ligne, classique, lo-fi, clavier piano et labo harmonie & rythme.', ['Ambiances', 'Studio Piano', 'Harmonie & Groove']],
  },
  notes: {
    en: ['Notes & PDF Toolbox', 'Markdown & LaTeX split notepad plus offline PDF merge, split, rotate & reorder.', ['Notepad', 'PDF Toolbox']],
    fr: ['Notes & Outils PDF', 'Bloc-notes Markdown/LaTeX et boîte à outils PDF locale (fusion, extraction).', ['Bloc-notes', 'Outils PDF']],
  },
  calc: {
    en: ['Math & Algo Studio', 'Scientific calculator, math/stats plotters, algorithm visualizers, data lab & 2D geometry.', ['Calculator', 'Math Labs', 'Algorithms', 'Data & Stats', '2D Geometry']],
    fr: ['Studio Maths & Algos', 'Calculatrice, labos graphes/stats, algorithmes, analyse de données et géométrie 2D.', ['Calculatrice', 'Labos Maths', 'Algorithmes', 'Données & Stats', 'Géométrie 2D']],
  },
  code: {
    en: ['Code & Linux Studio', 'Offline Python, JS, SQL & Java playground plus Linux terminal, SQL Flow & Regex/Automata.', ['Code Playground', 'Linux Terminal', 'SQL Flow', 'Regex & Automata']],
    fr: ['Studio Code & Linux', 'Terrain Python, JS, SQL & Java hors ligne avec terminal Linux, SQL-Flow et Regex/Automates.', ['Terrain de code', 'Terminal Linux', 'SQL-Flow', 'Regex & Automates']],
  },
  network: {
    en: ['Logic & Network Lab', 'DNS/HTTPS packet trace & IPv4 subnetting plus drag-and-drop logic gates & CPU sim.', ['Network Lab', 'Logic & CPU']],
    fr: ['Labo Réseau & Logique', 'Paquets DNS/HTTPS, sous-réseaux IPv4, portes logiques et simulateur CPU.', ['Labo Réseau', 'Logique & CPU']],
  },
  science: {
    en: ['Science Lab', 'Interactive physics simulations, chemistry stoichiometry, periodic table & circuit simulator.', ['Physics', 'Chemistry', 'Periodic Table', 'Circuits']],
    fr: ['Labo Sciences', 'Simulations de physique, stœchiométrie chimie, tableau périodique et simulateur de circuits.', ['Physique', 'Chimie', 'Tableau périodique', 'Circuits']],
  },
  trading: {
    en: ['Markets & Economics', 'Virtual stock trading simulator alongside accounting (T-accounts/balance sheet) & market equilibrium.', ['Market Simulator', 'Accounting & Econ']],
    fr: ['Bourse & Économie', 'Simulateur boursier virtuel, comptabilité (comptes en T/bilan) et équilibre de marché.', ['Simulateur boursier', 'Compta & Éco']],
  },
  whiteboard: {
    en: ['Sketch & Diagram Studio', 'Freehand whiteboard sketches plus Mermaid flowcharts, UML & ER saved as flashcards.', ['Whiteboard', 'Diagram Studio']],
    fr: ['Studio Dessin & Diagrammes', 'Tableau blanc à main levée et diagrammes Mermaid (UML, ER, flux).', ['Tableau blanc', 'Diagrammes']],
  },
  models3d: {
    en: ['3D & Visual Atlas', 'Interactive 3D DNA, molecules & anatomy alongside 30 animated 2D visual scenes.', ['3D Models', '2D Visuals']],
    fr: ['Atlas 3D & Visuels', 'Modèles 3D (ADN, molécules, anatomie) et 30 scènes visuelles 2D animées.', ['Modèles 3D', 'Visuels 2D']],
  },
  cases: {
    en: ['Practice & Case Studio', 'Applied cases, lab missions, law subsumption trainer & psychology/communication lab.', ['Case Studies', 'Lab Missions', 'Law Subsumption', 'Psychology & 4 Ears']],
    fr: ['Studio Cas & Missions', 'Cas pratiques, missions, subsomption juridique et labo psychologie & communication.', ['Cas pratiques', 'Missions', 'Subsomption Droit', 'Psychologie & 4 oreilles']],
  },
  languages: {
    en: ['Language Studio', 'Offline conjugations (EN/FR/ES/IT/LA), gender drills, listening, cloze & dialogues.'],
    fr: ['Studio Langues', 'Conjugaisons hors ligne, genres, écoute, phrases à trous et dialogues.'],
  },
  timeline: {
    en: ['Timeline & Geo-Atlas', 'Build zoomable era timelines & explore interactive Europe, DACH and World maps.', ['Timelines', 'Geo-Atlas']],
    fr: ['Chronologie & Géo-Atlas', 'Construisez des frises zoomables et explorez l’atlas interactif Europe, DACH et Monde.', ['Frises', 'Géo-Atlas']],
  },
};

/** Direct search shortcuts for key sub-modules so Strg+K jumps straight to the right sub-tab. */
export const TOOL_SUB_SHORTCUTS: ToolSubShortcut[] = [
  { id: 'focus', parentId: 'pomodoro', title: 'Deep-Focus-Raum', desc: 'Vollbild-Fokusraum mit ruhigen Szenen', keywords: 'deep focus vollbild konzentration', route: '/tools?tab=focus' },
  { id: 'breath', parentId: 'pomodoro', sub: 'breath', title: 'Atem-Reset', desc: '4-7-8 & Box-Breathing im Fokus-Studio', keywords: 'atem reset breathing entspannen', route: '/tools?tab=pomodoro&sub=breath' },
  { id: 'piano', parentId: 'sounds', sub: 'piano', title: 'Klavier', desc: 'Studio-Klaviatur, Akkorde & Metronom', keywords: 'klavier piano akkorde tonleiter metronom', route: '/tools?tab=sounds&sub=piano' },
  { id: 'pdftools', parentId: 'notes', sub: 'pdftools', title: 'PDF-Werkzeugkasten', desc: 'PDFs lokal zusammenfügen, teilen & drehen', keywords: 'pdf merge split drehen', route: '/tools?tab=notes&sub=pdftools' },
  { id: 'labs', parentId: 'calc', sub: 'math', title: 'Mathe-Labore', desc: 'Statistik, Funktionen & Matrizen', keywords: 'mathe lab statistik funktionen', route: '/tools?tab=calc&sub=math' },
  { id: 'algo', parentId: 'calc', sub: 'algo', title: 'Algo-Labor', desc: 'Sortieren, Graphen (BFS/DFS/Dijkstra) & Suchbäume', keywords: 'algo-labor algorithmen dijkstra sortieren', route: '/tools?tab=calc&sub=algo' },
  { id: 'linux', parentId: 'code', sub: 'linux', title: 'Linux-Terminal', desc: 'Bash-Sandbox & IT-Challenges im Code-Studio', keywords: 'linux bash terminal shell cli', route: '/tools?tab=code&sub=linux' },
  { id: 'logic', parentId: 'network', sub: 'logic', title: 'Logik-Labor', desc: 'Logikgatter & CPU-Simulator im Netzwerk-Labor', keywords: 'logisim logik-labor gatter cpu', route: '/tools?tab=network&sub=logic' },
  { id: 'physics', parentId: 'science', sub: 'physics', title: 'Physik-Labor', desc: 'Schiefer Wurf, Pendel, Wellen & Optik', keywords: 'physik wurf pendel optik', route: '/tools?tab=science&sub=physics' },
  { id: 'chemistry', parentId: 'science', sub: 'chemistry', title: 'Chemie-Labor', desc: 'Gleichungen ausgleichen, Stöchiometrie & pH', keywords: 'chemie gleichung stöchiometrie titration', route: '/tools?tab=science&sub=chemistry' },
  { id: 'ptable', parentId: 'science', sub: 'periodic', title: 'Periodensystem', desc: 'Alle 118 Elemente mit Schalenmodell', keywords: 'periodensystem pse elemente chemie', route: '/tools?tab=science&sub=periodic' },
  { id: 'diagrams', parentId: 'whiteboard', sub: 'diagrams', title: 'Diagramm-Studio', desc: 'Mermaid-Flowcharts, UML & ER-Diagramme', keywords: 'diagramm flowchart uml mermaid er', route: '/tools?tab=whiteboard&sub=diagrams' },
  { id: 'visuals', parentId: 'models3d', sub: 'visuals', title: 'Grafiken (2D-Atlas)', desc: '30 animierte Lernmodelle im 3D- & Grafik-Atlas', keywords: 'grafiken diagramme vorlagen', route: '/tools?tab=models3d&sub=visuals' },
  { id: 'missions', parentId: 'cases', sub: 'missions', title: 'Praxis-Missionen', desc: '18 interaktive Labor- & MINT-Challenges', keywords: 'praxis missionen challenge labor', route: '/tools?tab=cases&sub=missions' },
  { id: 'data', parentId: 'calc', sub: 'data', title: 'Daten & Statistik', desc: 'Regression, Boxplot, Ausreißer & ML-Grenzen', keywords: 'daten statistik regression boxplot histogramm ausreißer korrelation', route: '/tools?tab=calc&sub=data' },
  { id: 'geo2d', parentId: 'calc', sub: 'geo2d', title: '2D-Geometrie', desc: 'Vektoren, Dreiecke, Einheitskreis & Kräftegleichgewicht', keywords: 'geometrie 2d vektor dreieck einheitskreis sinus cosinus kräfte', route: '/tools?tab=calc&sub=geo2d' },
  { id: 'circuit', parentId: 'science', sub: 'circuit', title: 'Stromkreis-Labor', desc: 'Reihen-, Parallel- & Brückenschaltung mit Kirchhoff & Multimeter', keywords: 'stromkreis ohm kirchhoff widerstand spannung strom schaltung', route: '/tools?tab=science&sub=circuit' },
  { id: 'atlas', parentId: 'timeline', sub: 'atlas', title: 'Geo-Atlas', desc: 'Interaktive Karten (Europa, DACH, Welt), Routen & Epochen', keywords: 'geo atlas karte europa dach welt länder städte flüsse routen', route: '/tools?tab=timeline&sub=atlas' },
  { id: 'musiclab', parentId: 'sounds', sub: 'musiclab', title: 'Harmonie & Groove', desc: 'Akkord-Kadenzen, Melodie-Bau & Drum-Step-Sequencer', keywords: 'musik harmonie kadenz akkorde groove rhythmus drum sequencer', route: '/tools?tab=sounds&sub=musiclab' },
  { id: 'sqlflow', parentId: 'code', sub: 'sqlflow', title: 'SQL-Flow', desc: 'Visueller SQL-Join-, WHERE- & GROUP-BY-Animator', keywords: 'sql join left inner where group by datenbank tabelle', route: '/tools?tab=code&sub=sqlflow' },
  { id: 'regex', parentId: 'code', sub: 'regex', title: 'Regex & Automaten', desc: 'Live-Regex-Tester & interaktiver DEA/NEA-Zustandsautomat', keywords: 'regex reguläre ausdrücke automat dea nea zustandsgraph', route: '/tools?tab=code&sub=regex' },
  { id: 'econ', parentId: 'trading', sub: 'econ', title: 'Buchführung & VWL', desc: 'T-Konten, Bilanzwaage & Angebot-Nachfrage-Marktgleichgewicht', keywords: 'buchführung bilanz t-konten guv vwl markt steuer preisdeckel', route: '/tools?tab=trading&sub=econ' },
  { id: 'subsumption', parentId: 'cases', sub: 'subsumption', title: 'Jura-Subsumtion', desc: 'Interaktiver Gutachtenstil- & Prüfungsschema-Trainer', keywords: 'jura recht subsumtion gutachtenstil bgb or tatbestand', route: '/tools?tab=cases&sub=subsumption' },
  { id: 'psych', parentId: 'cases', sub: 'psych', title: 'Psychologie & 4-Ohren', desc: 'Stroop-Test, Framing, Anker-Effekt, 4-Ohren & GFK-Dekoder', keywords: 'psychologie stroop framing anker kommunikation 4 ohren gfk', route: '/tools?tab=cases&sub=psych' },
];

export const LEGACY_TOOL_MAP: Record<string, { tab: ToolId; sub?: string; openFocus?: boolean }> = {
  breath: { tab: 'pomodoro', sub: 'breath' },
  focus: { tab: 'pomodoro', openFocus: true },
  piano: { tab: 'sounds', sub: 'piano' },
  musiclab: { tab: 'sounds', sub: 'musiclab' },
  pdftools: { tab: 'notes', sub: 'pdftools' },
  labs: { tab: 'calc', sub: 'math' },
  math: { tab: 'calc', sub: 'math' },
  algo: { tab: 'calc', sub: 'algo' },
  data: { tab: 'calc', sub: 'data' },
  geo2d: { tab: 'calc', sub: 'geo2d' },
  java: { tab: 'code' },
  linux: { tab: 'code', sub: 'linux' },
  sqlflow: { tab: 'code', sub: 'sqlflow' },
  regex: { tab: 'code', sub: 'regex' },
  logic: { tab: 'network', sub: 'logic' },
  physics: { tab: 'science', sub: 'physics' },
  chemistry: { tab: 'science', sub: 'chemistry' },
  periodic: { tab: 'science', sub: 'periodic' },
  ptable: { tab: 'science', sub: 'periodic' },
  circuit: { tab: 'science', sub: 'circuit' },
  econ: { tab: 'trading', sub: 'econ' },
  diagrams: { tab: 'whiteboard', sub: 'diagrams' },
  models3d: { tab: 'models3d', sub: 'models3d' },
  '3d': { tab: 'models3d', sub: 'models3d' },
  visuals: { tab: 'models3d', sub: 'visuals' },
  missions: { tab: 'cases', sub: 'missions' },
  subsumption: { tab: 'cases', sub: 'subsumption' },
  psych: { tab: 'cases', sub: 'psych' },
  atlas: { tab: 'timeline', sub: 'atlas' },
  geoatlas: { tab: 'timeline', sub: 'atlas' },
};

export function toolCopy(tool: ToolMeta, lang: UiLang = 'de'): { label: string; desc: string; subLabels?: string[] } {
  if (lang === 'en' || lang === 'fr') {
    const tr = TOOL_I18N[tool.id]?.[lang];
    if (tr) return { label: tr[0], desc: tr[1], subLabels: tr[2] ?? tool.subLabels };
  }
  return { label: tool.label, desc: tool.desc, subLabels: tool.subLabels };
}

const TOOL_ID_SET = new Set<string>(TOOL_CATALOG.map((t) => t.id));

export function isToolId(value: string | null | undefined): value is ToolId {
  return !!value && TOOL_ID_SET.has(value);
}

/** Normalizes current or legacy tool IDs (`periodic` -> `science`, `plan` -> `todos`, …) into a valid `ToolId`. */
export function normalizeToolId(raw: string | null | undefined): ToolId | null {
  if (!raw) return null;
  if (isToolId(raw)) return raw;
  return LEGACY_TOOL_MAP[raw]?.tab ?? null;
}

/** Resolves `?tab=` and optional `?sub=` into a canonical studio route + default/requested sub-tab. */
export function resolveToolRoute(
  rawTab: string | null | undefined,
  rawSub?: string | null,
): { tab: ToolsRouteTab; sub?: string; openFocus?: boolean } {
  if (!rawTab) return { tab: 'hub' };
  const legacy = LEGACY_TOOL_MAP[rawTab];
  if (legacy) {
    return {
      tab: legacy.tab,
      sub: rawSub?.trim() || legacy.sub,
      ...(legacy.openFocus ? { openFocus: true } : {}),
    };
  }
  if (isToolId(rawTab)) {
    return {
      tab: rawTab,
      ...(rawSub?.trim() ? { sub: rawSub.trim() } : {}),
    };
  }
  return { tab: 'hub' };
}

/** Resolves a `?tab=` query param (including legacy `?tab=java`, `?tab=algo`, `?tab=periodic`, …) to a valid `ToolsRouteTab`. */
export function resolveToolTab(rawParam: string | null | undefined): ToolsRouteTab {
  return resolveToolRoute(rawParam).tab;
}

export function getToolMeta(id: ToolId): ToolMeta {
  return TOOL_CATALOG.find((t) => t.id === id)!;
}

export function findToolMeta(raw: string | null | undefined): ToolMeta | undefined {
  const id = normalizeToolId(raw);
  return id ? TOOL_CATALOG.find((t) => t.id === id) : undefined;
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
      (t.subLabels ? t.subLabels.join(' ').toLowerCase().includes(q) : false) ||
      (en ? `${en[0]} ${en[1]} ${en[2]?.join(' ') ?? ''}`.toLowerCase().includes(q) : false) ||
      (fr ? `${fr[0]} ${fr[1]} ${fr[2]?.join(' ') ?? ''}`.toLowerCase().includes(q) : false)
    );
  });
}

/** Filters direct sub-module shortcuts across German, English and French sub-labels. */
export function filterSubShortcuts(query: string): ToolSubShortcut[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return TOOL_SUB_SHORTCUTS.filter((s) => {
    if (
      s.title.toLowerCase().includes(q) ||
      s.desc.toLowerCase().includes(q) ||
      s.keywords.toLowerCase().includes(q)
    ) {
      return true;
    }
    const parent = TOOL_CATALOG.find((t) => t.id === s.parentId);
    const subIdx = parent?.subIds?.indexOf(s.sub ?? s.id) ?? -1;
    if (subIdx >= 0) {
      const enSub = TOOL_I18N[s.parentId]?.en?.[2]?.[subIdx]?.toLowerCase() ?? '';
      const frSub = TOOL_I18N[s.parentId]?.fr?.[2]?.[subIdx]?.toLowerCase() ?? '';
      if (enSub.includes(q) || frSub.includes(q)) return true;
    }
    return false;
  });
}

/** Maintains a deduplicated MRU list of recently opened tool IDs. */
export function pushRecentTool(prev: ToolId[], id: ToolId, max = 4): ToolId[] {
  if (max <= 0) return [];
  const next = [id, ...prev.filter((x) => x !== id)];
  return next.slice(0, max);
}
