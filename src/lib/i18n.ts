/**
 * Lightweight, strictly typed i18n dictionary for German (default), English, and French,
 * plus helpers for seamless multi-language UI across pages and components.
 */
import { useEffect } from 'react';
import { useStore } from './store';

export type UiLang = 'de' | 'en' | 'fr';

export const UI_LANGS: { id: UiLang; label: string; native: string }[] = [
  { id: 'de', label: 'Deutsch', native: 'Deutsch' },
  { id: 'en', label: 'Englisch', native: 'English' },
  { id: 'fr', label: 'Französisch', native: 'Français' },
];

export function detectSystemLang(): UiLang {
  try {
    const nav = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'de';
    if (nav.startsWith('fr')) return 'fr';
    if (nav.startsWith('en')) return 'en';
  } catch {
    /* ignore */
  }
  return 'de';
}

export function localeFor(lang: UiLang = 'de'): string {
  if (lang === 'en') return 'en-US';
  if (lang === 'fr') return 'fr-FR';
  return 'de-DE';
}

/** Pure inline selector for UI copy in German, English, and French (French falls back to English if omitted). */
export function pickLang(lang: UiLang | undefined, de: string, en: string, fr?: string): string {
  if (lang === 'en') return en;
  if (lang === 'fr') return fr ?? en;
  return de;
}

/** Default AI response-language instruction matching the user's interface language. */
export function langRuleFor(lang: UiLang = 'de'): string {
  if (lang === 'en') {
    return 'Antworte in der Sprache des Lernmaterials (falls unklar: Englisch). Sei fachlich korrekt, klar und prägnant.';
  }
  if (lang === 'fr') {
    return 'Antworte in der Sprache des Lernmaterials (falls unklar: Französisch). Sei fachlich korrekt, klar und prägnant.';
  }
  return 'Antworte in der Sprache des Lernmaterials (falls unklar: Deutsch). Sei fachlich korrekt, klar und prägnant.';
}

export const STRINGS = {
  de: {
    'nav.start': 'Start',
    'nav.library': 'Bibliothek',
    'nav.skills': 'Skills',
    'nav.planner': 'Planer',
    'nav.stats': 'Statistik',
    'nav.tools': 'Merkora Tools',
    'nav.settings': 'Einstellungen',
    'nav.new': 'Neu',
    'nav.search': 'Suchen …',
    'nav.saved': 'Automatisch gespeichert',
    'nav.offlineReady': 'Lokal · Offline bereit',
    'nav.aiConnected': 'KI verbunden',
    'dash.dailyPlan': 'Lernplan für heute',
    'dash.focus': 'Fokus',
    'dash.todos': 'To-dos',
    'dash.exam': 'Prüfung',
    'dash.continue': 'Weiterüben',
    'dash.path': 'Lernpfad',
    'lib.title': 'Bibliothek',
    'lib.tiles': 'Kacheln',
    'lib.list': 'Liste',
    'lib.homework': 'Alle Hausaufgaben',
    'lib.round': 'Lernrunde',
    'course.overview': 'Übersicht',
    'course.cards': 'Karteikarten',
    'course.notes': 'Notizen',
    'course.homework': 'Hausaufgaben',
    'course.skills': 'Skills',
    'course.material': 'Material',
    'course.graph': 'Graph',
    'tools.title': 'Merkora Tools',
    'tools.search': 'Tool suchen …',
    'tools.group.plan': 'Planen',
    'tools.group.focus': 'Fokus',
    'tools.group.stem': 'MINT & Code',
    'tools.group.creative': 'Visuell & Kreativ',
    'tools.allShown': 'Alle Werkzeuge',
    'set.title': 'Einstellungen',
    'set.area.ki': 'KI',
    'set.area.addons': 'Extra-Apps',
    'set.area.lernen': 'Lernen',
    'set.area.darstellung': 'Darstellung',
    'set.area.daten': 'Daten & Sync',
    'set.area.app': 'Über die App',
    'set.lang': 'Sprache der Oberfläche',
    'set.profile': 'Lern-Profil & Fokus-Preset',
    'act.save': 'Speichern',
    'act.cancel': 'Abbrechen',
    'act.import': 'Importieren',
    'act.export': 'Exportieren',
    'act.close': 'Schließen',
    'act.delete': 'Löschen',
    'act.create': 'Erstellen',
    'act.done': 'Fertig',
    'act.open': 'Öffnen',
    'act.start': 'Starten',
    'act.edit': 'Bearbeiten',
    'act.back': 'Zurück',
    'srs.again': 'Nochmal',
    'srs.hard': 'Schwer',
    'srs.good': 'Gut',
    'srs.easy': 'Einfach',
  },
  en: {
    'nav.start': 'Home',
    'nav.library': 'Library',
    'nav.skills': 'Skills',
    'nav.planner': 'Planner',
    'nav.stats': 'Statistics',
    'nav.tools': 'Merkora Tools',
    'nav.settings': 'Settings',
    'nav.new': 'New',
    'nav.search': 'Search …',
    'nav.saved': 'Saved automatically',
    'nav.offlineReady': 'Local · Offline ready',
    'nav.aiConnected': 'AI connected',
    'dash.dailyPlan': "Today's Study Plan",
    'dash.focus': 'Focus',
    'dash.todos': 'To-dos',
    'dash.exam': 'Exam',
    'dash.continue': 'Continue',
    'dash.path': 'Learning Path',
    'lib.title': 'Library',
    'lib.tiles': 'Grid',
    'lib.list': 'List',
    'lib.homework': 'All Homework',
    'lib.round': 'Study Session',
    'course.overview': 'Overview',
    'course.cards': 'Flashcards',
    'course.notes': 'Notes',
    'course.homework': 'Homework',
    'course.skills': 'Skills',
    'course.material': 'Materials',
    'course.graph': 'Graph',
    'tools.title': 'Merkora Tools',
    'tools.search': 'Search tool …',
    'tools.group.plan': 'Planning',
    'tools.group.focus': 'Focus',
    'tools.group.stem': 'STEM & Code',
    'tools.group.creative': 'Visual & Languages',
    'tools.allShown': 'All tools',
    'set.title': 'Settings',
    'set.area.ki': 'AI',
    'set.area.addons': 'Extra Apps',
    'set.area.lernen': 'Learning',
    'set.area.darstellung': 'Appearance',
    'set.area.daten': 'Data & Sync',
    'set.area.app': 'About App',
    'set.lang': 'Interface language',
    'set.profile': 'Focus Profile & Presets',
    'act.save': 'Save',
    'act.cancel': 'Cancel',
    'act.import': 'Import',
    'act.export': 'Export',
    'act.close': 'Close',
    'act.delete': 'Delete',
    'act.create': 'Create',
    'act.done': 'Done',
    'act.open': 'Open',
    'act.start': 'Start',
    'act.edit': 'Edit',
    'act.back': 'Back',
    'srs.again': 'Again',
    'srs.hard': 'Hard',
    'srs.good': 'Good',
    'srs.easy': 'Easy',
  },
  fr: {
    'nav.start': 'Accueil',
    'nav.library': 'Bibliothèque',
    'nav.skills': 'Compétences',
    'nav.planner': 'Agenda',
    'nav.stats': 'Statistiques',
    'nav.tools': 'Outils Merkora',
    'nav.settings': 'Paramètres',
    'nav.new': 'Nouveau',
    'nav.search': 'Rechercher …',
    'nav.saved': 'Enregistré automatiquement',
    'nav.offlineReady': 'Local · Hors ligne prêt',
    'nav.aiConnected': 'IA connectée',
    'dash.dailyPlan': 'Programme du jour',
    'dash.focus': 'Focus',
    'dash.todos': 'Tâches',
    'dash.exam': 'Examen',
    'dash.continue': 'Continuer',
    'dash.path': 'Parcours',
    'lib.title': 'Bibliothèque',
    'lib.tiles': 'Grille',
    'lib.list': 'Liste',
    'lib.homework': 'Tous les devoirs',
    'lib.round': 'Session libre',
    'course.overview': 'Aperçu',
    'course.cards': 'Cartes',
    'course.notes': 'Notes',
    'course.homework': 'Devoirs',
    'course.skills': 'Compétences',
    'course.material': 'Documents',
    'course.graph': 'Graphe',
    'tools.title': 'Outils Merkora',
    'tools.search': 'Chercher un outil …',
    'tools.group.plan': 'Planification',
    'tools.group.focus': 'Concentration',
    'tools.group.stem': 'Sciences & Code',
    'tools.group.creative': 'Visuel & Langues',
    'tools.allShown': 'Tous les outils',
    'set.title': 'Paramètres',
    'set.area.ki': 'IA',
    'set.area.addons': 'Extra-Apps',
    'set.area.lernen': 'Apprentissage',
    'set.area.darstellung': 'Apparence',
    'set.area.daten': 'Données & Sync',
    'set.area.app': 'À propos',
    'set.lang': 'Langue de l’interface',
    'set.profile': 'Profil d’apprentissage',
    'act.save': 'Enregistrer',
    'act.cancel': 'Annuler',
    'act.import': 'Importer',
    'act.export': 'Exporter',
    'act.close': 'Fermer',
    'act.delete': 'Supprimer',
    'act.create': 'Créer',
    'act.done': 'Terminé',
    'act.open': 'Ouvrir',
    'act.start': 'Démarrer',
    'act.edit': 'Modifier',
    'act.back': 'Retour',
    'srs.again': 'À revoir',
    'srs.hard': 'Difficile',
    'srs.good': 'Bien',
    'srs.easy': 'Facile',
  },
} as const;

export type I18nKey = keyof typeof STRINGS.de;

export function t(key: I18nKey, lang: UiLang = 'de', vars?: Record<string, string | number>): string {
  let out: string = STRINGS[lang]?.[key] ?? STRINGS.de[key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return out;
}

/** Reactive translation helper wired to `settings.uiLang` (falls back to German). */
export function useT() {
  const lang = useStore((s) => s.data.settings.uiLang ?? 'de');
  const locale = localeFor(lang);
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);
  return {
    lang,
    locale,
    t: (key: I18nKey, vars?: Record<string, string | number>) => t(key, lang, vars),
    l: (de: string, en: string, fr?: string) => pickLang(lang, de, en, fr),
  };
}
