import type { ToolWindowId } from './toolWindows';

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

/** Filters tools by free-text query (label, description, keywords) and optional category group. */
export function filterTools(query: string, group: 'all' | ToolGroupId = 'all'): ToolMeta[] {
  const q = query.trim().toLowerCase();
  return TOOL_CATALOG.filter((t) => {
    if (group !== 'all' && t.group !== group) return false;
    if (!q) return true;
    return (
      t.label.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q) ||
      t.keywords.toLowerCase().includes(q)
    );
  });
}

/** Maintains a deduplicated MRU list of recently opened tool IDs. */
export function pushRecentTool(prev: ToolId[], id: ToolId, max = 4): ToolId[] {
  if (max <= 0) return [];
  const next = [id, ...prev.filter((x) => x !== id)];
  return next.slice(0, max);
}
