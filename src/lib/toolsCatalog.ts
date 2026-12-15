import type { ToolWindowId } from './toolWindows';
import type { UiLang } from './i18n';

export type ToolId =
  | 'todos'
  | 'exams'
  | 'grades'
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

export type ToolGroupId = 'plan' | 'focus' | 'stem' | 'creative';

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
  { id: 'plan', label: 'Planen' },
  { id: 'focus', label: 'Fokus' },
  { id: 'stem', label: 'MINT & Code' },
  { id: 'creative', label: 'Visuell & Kreativ' },
];

export const TOOL_CATALOG: ToolMeta[] = [
  {
    id: 'todos',
    group: 'plan',
    label: 'Aufgaben & Tagesplan',
    desc: 'To-do-Liste nach Fälligkeit & Priorität plus intelligente Wochen- und Tagesplanung.',
    keywords: 'aufgaben liste check todo erledigen arbeitsplanung zeitplan woche tagesplan lernen',
    subLabels: ['To-do-Liste', 'Arbeitsplanung'],
    subIds: ['todos', 'plan'],
    popupId: 'todos',
  },
  {
    id: 'exams',
    group: 'plan',
    label: 'Prüfungen & Stundenplan',
    desc: 'Klausurtermine, Countdowns und Wochen-Stundenplan mit Live-Countdown & .ics-Export.',
    keywords: 'kalender klausur termin prüfung countdown stundenplan semester wochenplan vorlesung raum ics',
    subLabels: ['Prüfungen', 'Stundenplan'],
    subIds: ['exams', 'timetable'],
  },
  {
    id: 'grades',
    group: 'plan',
    label: 'Notenrechner',
    desc: 'Gymnasium-Pluspunkte, ECTS-Schnitt (CH/DE), Teilnoten & Zielrechner.',
    keywords: 'noten schnitt ects pluspunkte gymnasium matura teilnoten durchschnitt prüfung zielnote',
  },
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
    desc: 'Naturklänge, Klassik, Lo-Fi Beats & Studio-Klaviatur mit Akkorden und Metronom.',
    keywords: 'musik klassik klavier regen lofi ambient audio soundscapes klaviatur akkorde tonleiter piano metronom',
    subLabels: ['Lern-Klänge', 'Klavier & Metronom'],
    subIds: ['sounds', 'piano'],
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
    desc: 'Wiss. Rechner & Einheiten, Mathe-/Statistik-Plotter sowie Algorithmen-Simulationen.',
    keywords: 'taschenrechner formel mathe einheiten rechner simulation graphen statistik funktionen algorithmen algo-labor sortieren quicksort dijkstra bfs dfs baum',
    subLabels: ['Rechner & Einheiten', 'Mathe & Statistik', 'Algorithmen'],
    subIds: ['calc', 'math', 'algo'],
    popupId: 'calc',
  },
  {
    id: 'code',
    group: 'stem',
    label: 'Code & Linux-Studio',
    desc: 'Python, JavaScript, SQL & Java offline ausführen plus interaktives Linux-/Bash-Terminal.',
    keywords: 'java python javascript sql programmieren editor ide linux bash terminal shell cli grep chmod devops sandbox',
    subLabels: ['Code-Spielwiese', 'Linux-Terminal'],
    subIds: ['code', 'linux'],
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
    desc: 'Physik-Simulationen & Formeln, Chemie-Reaktionen & Stöchiometrie sowie Periodensystem.',
    keywords: 'physik simulation wurf pendel wellen optik linse chemie reaktion gleichung stöchiometrie molare masse ph titration periodensystem elemente pse 118',
    subLabels: ['Physik', 'Chemie', 'Periodensystem'],
    subIds: ['physics', 'chemistry', 'periodic'],
  },
  {
    id: 'trading',
    group: 'stem',
    label: 'Börsen-Simulator',
    desc: 'Aktienmarkt lernen & mit virtuellem Geld an Live-Kursen oder im Offline-Trainingsmarkt handeln.',
    keywords: 'trading aktien börse tradingview etf depot simulator finanzen kurse chart paper',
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
    desc: 'Fallstudien für Medizin, Jura & Wirtschaft plus 18 interaktive Labor- & MINT-Missionen.',
    keywords: 'medizin diagnose erste hilfe jura gutachtenstil wirtschaft vertrag kpi fallstudie praxis missionen labor challenge physik chemie logik',
    subLabels: ['Fallstudien', 'Praxis-Missionen'],
    subIds: ['cases', 'missions'],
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
    label: 'Zeitleisten-Studio',
    desc: 'Zoombare Epochen-Zeitleisten bauen & Chronologie interaktiv trainieren.',
    keywords: 'zeitleiste chronologie geschichte epochen literatur biologie zeitstrahl quiz',
  },
];

const TOOL_I18N: Record<ToolId, { en: [string, string, string[]?]; fr: [string, string, string[]?] }> = {
  todos: {
    en: ['Tasks & Day Planner', 'Organize to-dos by due date & priority plus weekly and daily study scheduling.', ['To-do List', 'Study Planner']],
    fr: ['Tâches & Planning', 'Gérer vos tâches par échéance et priorité avec planning hebdomadaire.', ['Liste de tâches', 'Planification']],
  },
  exams: {
    en: ['Exams & Timetable', 'Exam countdowns and weekly lecture timetable with .ics import & export.', ['Exams', 'Timetable']],
    fr: ['Examens & Emploi du temps', 'Comptes à rebours d’examens et grille hebdomadaire avec export .ics.', ['Examens', 'Emploi du temps']],
  },
  grades: {
    en: ['Grade Calculator', 'Weighted GPA/ECTS averages (CH/DE), subgrades & target calculator.'],
    fr: ['Calculateur de notes', 'Moyennes pondérées, ECTS et calculateur d’objectif.'],
  },
  pomodoro: {
    en: ['Focus & Pomodoro', 'Pomodoro focus rounds, automatic study time, 4-7-8 breathing reset & fullscreen room.', ['Pomodoro Timer', 'Breathing Reset', 'Deep Focus']],
    fr: ['Focus & Pomodoro', 'Sessions Pomodoro, respiration guidée et espace Deep Focus plein écran.', ['Minuteur Pomodoro', 'Respiration', 'Deep Focus']],
  },
  sounds: {
    en: ['Sounds & Music', 'Offline nature soundscapes, classical & lo-fi beats plus studio piano with metronome.', ['Soundscapes', 'Piano & Metronome']],
    fr: ['Sons & Musique', 'Ambiances sonores hors ligne, classique, lo-fi et clavier piano de studio.', ['Ambiances', 'Studio Piano']],
  },
  notes: {
    en: ['Notes & PDF Toolbox', 'Markdown & LaTeX split notepad plus offline PDF merge, split, rotate & reorder.', ['Notepad', 'PDF Toolbox']],
    fr: ['Notes & Outils PDF', 'Bloc-notes Markdown/LaTeX et boîte à outils PDF locale (fusion, extraction).', ['Bloc-notes', 'Outils PDF']],
  },
  calc: {
    en: ['Math & Algo Studio', 'Scientific calculator & units, interactive function/stats labs and algorithm visualizers.', ['Calculator', 'Math Labs', 'Algorithms']],
    fr: ['Studio Maths & Algos', 'Calculatrice scientifique, labos graphes/stats et visualiseurs d’algorithmes.', ['Calculatrice', 'Labos Maths', 'Algorithmes']],
  },
  code: {
    en: ['Code & Linux Studio', 'Offline Python, JS, SQL & Java playground plus interactive Bash/Linux sandbox.', ['Code Playground', 'Linux Terminal']],
    fr: ['Studio Code & Linux', 'Terrain Python, JS, SQL & Java hors ligne avec terminal Linux/Bash.', ['Terrain de code', 'Terminal Linux']],
  },
  network: {
    en: ['Logic & Network Lab', 'DNS/HTTPS packet trace & IPv4 subnetting plus drag-and-drop logic gates & CPU sim.', ['Network Lab', 'Logic & CPU']],
    fr: ['Labo Réseau & Logique', 'Paquets DNS/HTTPS, sous-réseaux IPv4, portes logiques et simulateur CPU.', ['Labo Réseau', 'Logique & CPU']],
  },
  science: {
    en: ['Science Lab', 'Interactive physics simulations, chemistry stoichiometry & 118-element periodic table.', ['Physics', 'Chemistry', 'Periodic Table']],
    fr: ['Labo Sciences', 'Simulations de physique, stœchiométrie chimie et tableau périodique complet.', ['Physique', 'Chimie', 'Tableau périodique']],
  },
  trading: {
    en: ['Market Simulator', 'Learn markets & trade with virtual funds on live charts or offline training data.'],
    fr: ['Simulateur boursier', 'Apprenez les marchés avec fonds virtuels en direct ou hors ligne.'],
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
    en: ['Practice & Case Studio', 'Applied cases in medicine, law & business plus 18 interactive lab missions.', ['Case Studies', 'Lab Missions']],
    fr: ['Studio Cas & Missions', 'Cas concrets en médecine, droit, gestion et 18 missions interactives.', ['Cas pratiques', 'Missions']],
  },
  languages: {
    en: ['Language Studio', 'Offline conjugations (EN/FR/ES/IT/LA), gender drills, listening, cloze & dialogues.'],
    fr: ['Studio Langues', 'Conjugaisons hors ligne, genres, écoute, phrases à trous et dialogues.'],
  },
  timeline: {
    en: ['Timeline Studio', 'Build zoomable era timelines & train chronology interactively.'],
    fr: ['Studio Chronologie', 'Construisez des frises zoomables et entraînez la chronologie.'],
  },
};

/** Direct search shortcuts for key sub-modules so Strg+K jumps straight to the right sub-tab. */
export const TOOL_SUB_SHORTCUTS: ToolSubShortcut[] = [
  { id: 'plan', parentId: 'todos', sub: 'plan', title: 'Arbeitsplanung', desc: 'Tages- & Wochenplan im Aufgaben-Studio', keywords: 'arbeitsplanung wochenplan tagesplan schedule', route: '/tools?tab=todos&sub=plan' },
  { id: 'timetable', parentId: 'exams', sub: 'timetable', title: 'Stundenplan', desc: 'Wochenraster & .ics-Export im Prüfungs-Studio', keywords: 'stundenplan vorlesung ics wochenplan', route: '/tools?tab=exams&sub=timetable' },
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
];

export const LEGACY_TOOL_MAP: Record<string, { tab: ToolId; sub?: string; openFocus?: boolean }> = {
  plan: { tab: 'todos', sub: 'plan' },
  timetable: { tab: 'exams', sub: 'timetable' },
  breath: { tab: 'pomodoro', sub: 'breath' },
  focus: { tab: 'pomodoro', openFocus: true },
  piano: { tab: 'sounds', sub: 'piano' },
  pdftools: { tab: 'notes', sub: 'pdftools' },
  labs: { tab: 'calc', sub: 'math' },
  algo: { tab: 'calc', sub: 'algo' },
  java: { tab: 'code' },
  linux: { tab: 'code', sub: 'linux' },
  logic: { tab: 'network', sub: 'logic' },
  physics: { tab: 'science', sub: 'physics' },
  chemistry: { tab: 'science', sub: 'chemistry' },
  periodic: { tab: 'science', sub: 'periodic' },
  ptable: { tab: 'science', sub: 'periodic' },
  diagrams: { tab: 'whiteboard', sub: 'diagrams' },
  visuals: { tab: 'models3d', sub: 'visuals' },
  missions: { tab: 'cases', sub: 'missions' },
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
