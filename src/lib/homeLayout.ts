/**
 * Customizable Dashboard widget visibility, ordering & presets.
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */

export type HomeWidgetId =
  | 'weekReview'
  | 'dailyPlan'
  | 'dueDecks'
  | 'tiles'
  | 'cockpit'
  | 'pomodoro'
  | 'sounds'
  | 'todos'
  | 'weekPlan'
  | 'quickLinks'
  | 'aquarium';

export const DEFAULT_HOME_ORDER: HomeWidgetId[] = [
  'weekReview',
  'dailyPlan',
  'dueDecks',
  'tiles',
  'cockpit',
  'pomodoro',
  'sounds',
  'todos',
  'weekPlan',
  'quickLinks',
  'aquarium',
];

export const DEFAULT_HOME_HIDDEN: HomeWidgetId[] = [
  'cockpit',
  'pomodoro',
  'sounds',
  'todos',
  'weekPlan',
  'quickLinks',
  'aquarium',
];

const VALID_IDS = new Set<string>(DEFAULT_HOME_ORDER);

export const HOME_WIDGETS: { id: HomeWidgetId; label: string; desc: string }[] = [
  { id: 'dailyPlan', label: 'Lernplan für heute', desc: 'Geführte Tagesrunde mit Zeitbudget & Fortschritt' },
  { id: 'dueDecks', label: 'Fällige Decks', desc: 'Deine heute fälligen Stapel mit wachsender Deck-Pflanze' },
  { id: 'tiles', label: 'Lernpfad, Skill & Prüfung', desc: 'Schnellzugriff-Kacheln zum Weitermachen' },
  { id: 'weekReview', label: 'Wochenrückblick', desc: 'Wöchentliche Lernbilanz am Sonntag & Montag' },
  { id: 'cockpit', label: 'Schnellstart', desc: 'Deine angehefteten Kurse, Skills, Tools & Extra-Apps' },
  { id: 'pomodoro', label: 'Fokus-Timer (Pomodoro)', desc: 'Kompakter Timer direkt auf der Startseite' },
  { id: 'todos', label: 'To-dos', desc: 'Aufgaben direkt auf der Startseite abhaken & ergänzen' },
  { id: 'weekPlan', label: 'Nächster Termin & Lernblock', desc: 'Zeigt deinen nächsten Stundenplan-Slot oder Lernblock aus dem Planer' },
  { id: 'sounds', label: 'Lern-Klänge (Soundplayer)', desc: 'Kompakter Audio-Player für Fokus-Geräusche & Musik' },
  { id: 'quickLinks', label: 'Quicklinks (Websites)', desc: 'Direktzugriff auf deine gespeicherten Lernportale & Websites' },
  { id: 'aquarium', label: 'Mini-Aquarium', desc: 'Kompakter Blick auf deine freigeschalteten Meerestiere (optional)' },
];

const HOME_WIDGET_EN: Record<HomeWidgetId, { label: string; desc: string }> = {
  cockpit: { label: 'Quick Launch', desc: 'Pinned courses, skills, tools & extra apps' },
  dailyPlan: { label: "Today's Study Plan", desc: 'Guided daily round with time budget & progress' },
  dueDecks: { label: 'Due Decks', desc: 'Your decks due today with their growing deck plant' },
  tiles: { label: 'Path, Skill & Exam', desc: 'Quick-access tiles to keep going' },
  pomodoro: { label: 'Focus Timer (Pomodoro)', desc: 'Compact timer directly on your home page' },
  todos: { label: 'To-dos', desc: 'Check off and add tasks right on Home' },
  weekPlan: { label: 'Next Schedule Slot', desc: 'Live preview of your next timetable class or study block from Planner' },
  sounds: { label: 'Study Sounds (Player)', desc: 'Compact sound player for ambient focus audio & music' },
  quickLinks: { label: 'Quicklinks (Websites)', desc: 'One-click access to your saved study portals & websites' },
  weekReview: { label: 'Weekly Review', desc: 'Weekly study summary on Sunday & Monday' },
  aquarium: { label: 'Mini Aquarium', desc: 'Compact view of your unlocked ocean companions (optional)' },
};

const HOME_WIDGET_FR: Record<HomeWidgetId, { label: string; desc: string }> = {
  cockpit: { label: 'Accès rapide', desc: 'Cours, compétences, outils et apps épinglés' },
  dailyPlan: { label: 'Programme du jour', desc: 'Session guidée avec budget temps et progrès' },
  dueDecks: { label: 'Paquets du jour', desc: 'Vos paquets dus aujourd’hui avec leur plante qui grandit' },
  tiles: { label: 'Parcours, Skill & Examen', desc: 'Tuiles d’accès rapide pour continuer' },
  pomodoro: { label: 'Minuteur Focus (Pomodoro)', desc: 'Minuteur compact sur l’accueil' },
  todos: { label: 'Tâches', desc: 'Cocher et ajouter des tâches sur l’accueil' },
  weekPlan: { label: 'Prochain créneau', desc: 'Aperçu du prochain cours ou bloc d’étude depuis l’agenda' },
  sounds: { label: 'Sons d’étude (Lecteur)', desc: 'Lecteur compact pour bruits ambiants et musique' },
  quickLinks: { label: 'Liens rapides (Sites)', desc: 'Accès direct à vos portails et sites d’étude' },
  weekReview: { label: 'Bilan hebdomadaire', desc: 'Résumé hebdomadaire dimanche & lundi' },
  aquarium: { label: 'Mini-Aquarium', desc: 'Aperçu compact de vos compagnons marins débloqués (optionnel)' },
};

/** Localized label & description for each dashboard widget. */
export function homeWidgetCopy(id: HomeWidgetId, lang: 'de' | 'en' | 'fr' = 'de'): { label: string; desc: string } {
  if (lang === 'en') return HOME_WIDGET_EN[id];
  if (lang === 'fr') return HOME_WIDGET_FR[id];
  const base = HOME_WIDGETS.find((w) => w.id === id);
  return { label: base?.label ?? id, desc: base?.desc ?? '' };
}

export type HomePreset = {
  id: 'default' | 'all' | 'focus' | 'minimal';
  label: string;
  hidden: HomeWidgetId[];
  order: HomeWidgetId[];
};

export const HOME_PRESETS: HomePreset[] = [
  {
    id: 'default',
    label: 'Standard · Ruhig',
    hidden: [...DEFAULT_HOME_HIDDEN],
    order: [...DEFAULT_HOME_ORDER],
  },
  {
    id: 'all',
    label: 'Cockpit · Alle',
    hidden: ['aquarium'],
    order: ['weekReview', 'cockpit', 'dailyPlan', 'dueDecks', 'tiles', 'pomodoro', 'todos', 'weekPlan', 'sounds', 'quickLinks', 'aquarium'],
  },
  {
    id: 'focus',
    label: 'Fokus & Planung',
    hidden: ['cockpit', 'quickLinks', 'weekReview', 'aquarium'],
    order: ['dailyPlan', 'dueDecks', 'weekPlan', 'pomodoro', 'todos', 'sounds', 'tiles', 'cockpit', 'quickLinks', 'weekReview', 'aquarium'],
  },
  {
    id: 'minimal',
    label: 'Minimalistisch',
    hidden: ['cockpit', 'weekPlan', 'pomodoro', 'todos', 'sounds', 'quickLinks', 'weekReview', 'tiles', 'aquarium'],
    order: [...DEFAULT_HOME_ORDER],
  },
];

export type HomeLayoutSettings = {
  homeHidden?: HomeWidgetId[];
  homeOrder?: HomeWidgetId[];
  cockpitHidden?: boolean;
};

/** Resolves normalized widget order and hidden set (respecting legacy `cockpitHidden` and calm defaults). */
export function resolveHomeLayout(settings: HomeLayoutSettings): { order: HomeWidgetId[]; hidden: Set<HomeWidgetId> } {
  const order: HomeWidgetId[] = [];
  const seen = new Set<HomeWidgetId>();
  for (const id of settings.homeOrder ?? []) {
    if (VALID_IDS.has(id) && !seen.has(id)) {
      order.push(id);
      seen.add(id);
    }
  }
  for (const id of DEFAULT_HOME_ORDER) {
    if (!seen.has(id)) order.push(id);
  }

  const hidden = new Set<HomeWidgetId>();
  const sourceHidden = settings.homeHidden !== undefined ? settings.homeHidden : DEFAULT_HOME_HIDDEN;
  for (const id of sourceHidden) {
    if (VALID_IDS.has(id)) hidden.add(id);
  }
  if (settings.cockpitHidden) hidden.add('cockpit');

  return { order, hidden };
}

/** Computes a settings patch toggling `id` visibility and keeping `cockpitHidden` synchronized. */
export function buildHomeWidgetPatch(
  settings: HomeLayoutSettings,
  id: HomeWidgetId,
  visible: boolean,
): Pick<HomeLayoutSettings, 'homeHidden' | 'cockpitHidden'> {
  const { hidden } = resolveHomeLayout(settings);
  if (visible) hidden.delete(id);
  else hidden.add(id);
  const nextHidden = Array.from(hidden);
  return {
    homeHidden: nextHidden,
    cockpitHidden: hidden.has('cockpit'),
  };
}

/** Moves a widget one step up (-1) or down (+1) in the order array. */
export function moveHomeWidget(order: HomeWidgetId[], id: HomeWidgetId, dir: -1 | 1): HomeWidgetId[] {
  const idx = order.indexOf(id);
  if (idx < 0) return [...order];
  const nextIdx = idx + dir;
  if (nextIdx < 0 || nextIdx >= order.length) return [...order];
  const out = [...order];
  [out[idx], out[nextIdx]] = [out[nextIdx], out[idx]];
  return out;
}

/** Moves `id` to `toIndex` (clamped) in the order array. */
export function reorderHomeWidget(order: HomeWidgetId[], id: HomeWidgetId, toIndex: number): HomeWidgetId[] {
  const fromIdx = order.indexOf(id);
  if (fromIdx < 0) return [...order];
  const target = Math.max(0, Math.min(order.length - 1, toIndex));
  if (fromIdx === target) return [...order];
  const out = [...order];
  const [item] = out.splice(fromIdx, 1);
  out.splice(target, 0, item);
  return out;
}
