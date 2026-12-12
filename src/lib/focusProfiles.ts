/**
 * Focus Profiles / Learning Presets (`Schule`, `Studium MINT`, `Sprachen`, `Minimal`, `Alle`):
 * filters visible Merkora Tools calmly per learner type without removing search access.
 * Pure & dependency-free from store.ts.
 */
import { TOOL_CATALOG, type ToolId, type ToolMeta } from './toolsCatalog';

export type FocusProfileId = 'all' | 'school' | 'uni_stem' | 'languages' | 'minimal';

export const FOCUS_PROFILES: {
  id: FocusProfileId;
  label: string;
  desc: string;
  tools: ToolId[] | 'all';
}[] = [
  {
    id: 'all',
    label: 'Alle Werkzeuge',
    desc: 'Alle Merkora Tools für Schule, Studium, Sprachen & MINT sichtbar.',
    tools: 'all',
  },
  {
    id: 'school',
    label: 'Schule & Gymi',
    desc: 'Fokus auf Hausaufgaben, Prüfungen, Noten, Stundenplan, Sprachen & Naturwissenschaften.',
    tools: [
      'todos',
      'plan',
      'exams',
      'grades',
      'timetable',
      'pomodoro',
      'focus',
      'sounds',
      'notes',
      'breath',
      'pdftools',
      'languages',
      'whiteboard',
      'timeline',
      'calc',
      'missions',
      'cases',
      'physics',
      'chemistry',
      'periodic',
    ],
  },
  {
    id: 'uni_stem',
    label: 'Studium MINT',
    desc: 'Coding, Algorithmen, Logik, Netzwerk, Labor-Tools, Diagramme, PDF & Planung.',
    tools: [
      'todos',
      'plan',
      'exams',
      'grades',
      'timetable',
      'pomodoro',
      'focus',
      'sounds',
      'notes',
      'breath',
      'pdftools',
      'visuals',
      'models3d',
      'whiteboard',
      'diagrams',
      'code',
      'logic',
      'network',
      'calc',
      'labs',
      'missions',
      'physics',
      'chemistry',
      'periodic',
      'trading',
      'linux',
    ],
  },
  {
    id: 'languages',
    label: 'Sprachen & Geisteswiss.',
    desc: 'Sprachen-Studio, Zeitleisten, Diagramme, Notizen, PDFs, Fokus & Klavier.',
    tools: [
      'todos',
      'plan',
      'exams',
      'grades',
      'timetable',
      'pomodoro',
      'focus',
      'sounds',
      'notes',
      'breath',
      'pdftools',
      'languages',
      'cases',
      'timeline',
      'diagrams',
      'whiteboard',
      'piano',
    ],
  },
  {
    id: 'minimal',
    label: 'Minimal',
    desc: 'Nur die wichtigsten Essentials: To-dos, Prüfungen, Stundenplan, Pomodoro, Fokus, Notizblock & PDFs.',
    tools: ['todos', 'exams', 'timetable', 'pomodoro', 'focus', 'notes', 'pdftools'],
  },
];

export function getFocusProfileMeta(profile?: FocusProfileId) {
  return FOCUS_PROFILES.find((p) => p.id === (profile ?? 'all')) ?? FOCUS_PROFILES[0];
}

const FOCUS_EN: Record<FocusProfileId, { label: string; desc: string }> = {
  all: { label: 'All Tools', desc: 'Show every Merkora tool across school, university, languages & STEM.' },
  school: { label: 'High School', desc: 'Focus on homework, exams, grades, timetable, languages & sciences.' },
  uni_stem: { label: 'University STEM', desc: 'Coding, algorithms, logic, networking, labs, diagrams, PDFs & planning.' },
  languages: { label: 'Languages & Humanities', desc: 'Language studio, timelines, diagrams, notes, PDFs, focus & piano.' },
  minimal: { label: 'Minimal', desc: 'Core essentials only: to-dos, exams, timetable, Pomodoro, notes & PDFs.' },
};

const FOCUS_FR: Record<FocusProfileId, { label: string; desc: string }> = {
  all: { label: 'Tous les outils', desc: 'Tous les outils Merkora pour études, langues et sciences.' },
  school: { label: 'Lycée / École', desc: 'Devoirs, examens, notes, emploi du temps, langues et sciences.' },
  uni_stem: { label: 'Sciences & Tech', desc: 'Code, algorithmes, logique, réseau, labos, diagrammes et PDF.' },
  languages: { label: 'Langues & Lettres', desc: 'Studio langues, chronologies, diagrammes, notes, PDF et focus.' },
  minimal: { label: 'Minimal', desc: 'Essentiels uniquement : tâches, examens, emploi du temps, Pomodoro et PDF.' },
};

/** Localized label & description for each focus profile preset. */
export function focusProfileCopy(id: FocusProfileId, lang: 'de' | 'en' | 'fr' = 'de'): { label: string; desc: string } {
  if (lang === 'en') return FOCUS_EN[id];
  if (lang === 'fr') return FOCUS_FR[id];
  const base = getFocusProfileMeta(id);
  return { label: base.label, desc: base.desc };
}

/** Returns whether a tool should be displayed in the ToolsHub directory for `profile` + `hiddenTools`. */
export function isToolVisible(
  id: ToolId,
  profile: FocusProfileId = 'all',
  hiddenTools: string[] = [],
): boolean {
  if (hiddenTools.includes(id)) return false;
  const meta = getFocusProfileMeta(profile);
  if (meta.tools === 'all') return true;
  return meta.tools.includes(id);
}

/** Filters `TOOL_CATALOG` by active Focus Profile and per-tool overrides. */
export function visibleToolsForProfile(
  profile: FocusProfileId = 'all',
  hiddenTools: string[] = [],
): ToolMeta[] {
  return TOOL_CATALOG.filter((tool) => isToolVisible(tool.id, profile, hiddenTools));
}
