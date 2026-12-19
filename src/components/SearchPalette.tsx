import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { isPackInstalled } from '../lib/addons';
import { useT } from '../lib/i18n';
import { EXPERIENCE_MODES, experienceSettingsPatch } from '../lib/learnerProfile';
import { openQuickLink } from './QuickLinks';
import { getRecentItems, pruneRecentItems } from '../lib/recentActivity';
import { PALETTES } from '../lib/theme';
import { pomodoro, usePomodoro } from '../lib/pomodoro';
import { searchAll, type SearchHit } from '../lib/search';
import { deckUrl, dueCards, getState, setSettings, useData, type Deck, type DeckFile } from '../lib/store';
import { getToolMeta, isToolId, toolCopy } from '../lib/toolsCatalog';
import { toolWindows } from '../lib/toolWindows';
import { notify } from '../lib/undo';
import { download } from '../lib/util';
import { FileViewer } from './FileViewer';
import {
  IconCalendar,
  IconCards,
  IconChart,
  IconChecklist,
  IconCode,
  IconCopy,
  IconDoc,
  IconDownload,
  IconFolder,
  IconGlobe,
  IconHelp,
  IconHome,
  IconLibrary,
  IconMoon,
  IconNote,
  IconPalette,
  IconPlay,
  IconPlus,
  IconPractice,
  IconSearch,
  IconSettings,
  IconSidebar,
  IconSparkle,
  IconTimer,
  IconTools,
} from './Icons';
import { Modal } from './Modal';
import { ChesslabLogo, ClaveaLogo, KeyflowLogo, SketchcraftLogo } from './StudioLogos';

const KIND_COLOR: Record<SearchHit['kind'], string> = {
  course: 'nav-c5',
  deck: 'nav-c2',
  link: 'nav-c1',
  homework: 'nav-c4',
  note: 'nav-c5',
  skill: 'nav-c3',
  shortcut: 'nav-c3',
  exam: 'nav-c1',
  todo: 'nav-c5',
  setting: 'nav-c6',
  tool: 'nav-c6',
  file: 'nav-c4',
  card: 'nav-c2',
};

type QuickAction = {
  id: string;
  group: string;
  title: string;
  sub: string;
  keywords?: string;
  color: string;
  icon: ReactNode;
  run: () => void;
};

/** The search word marked in a text. */
function Mark({ text, term }: { text: string; term: string }) {
  const i = term ? text.toLocaleLowerCase('de').indexOf(term) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + term.length)}</mark>
      {text.slice(i + term.length)}
    </>
  );
}

/** Strg+K: global command palette & search across courses, decks, skills, exams, to-dos, tools, files, cards and quick commands. */
export function SearchPalette({
  onClose,
  onNewDeck,
  onQuickCapture,
  onToggleSidebar,
}: {
  onClose: () => void;
  onNewDeck?: () => void;
  onQuickCapture?: () => void;
  onToggleSidebar?: () => void;
}) {
  const data = useData();
  const { lang, l } = useT();
  const pomo = usePomodoro();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [viewing, setViewing] = useState<{ deck: Deck; file: DeckFile } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => searchAll(data, q), [data, q]);
  useEffect(() => input.current?.focus(), []);
  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    document.querySelector('.search-hit.on')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const groupLabels: Record<SearchHit['kind'], string> = {
    course: l('Fächer / Module', 'Courses / Modules', 'Cours / Modules'),
    deck: l('Decks', 'Decks', 'Paquets'),
    link: l('Websites / Quicklinks', 'Websites / Quicklinks', 'Sites / Liens rapides'),
    homework: l('Hausaufgaben', 'Homework', 'Devoirs'),
    note: l('Kurs-Notizen', 'Course notes', 'Notes de cours'),
    skill: l('Skills', 'Skills', 'Compétences'),
    shortcut: l('Shortcuts & Befehle', 'Shortcuts & Commands', 'Raccourcis & Commandes'),
    exam: l('Prüfungen', 'Exams', 'Examens'),
    todo: l('To-dos', 'To-dos', 'Tâches'),
    setting: l('Einstellungen', 'Settings', 'Paramètres'),
    tool: l('Werkzeuge', 'Tools', 'Outils'),
    file: l('Dateien', 'Files', 'Fichiers'),
    card: l('Karten', 'Cards', 'Cartes'),
  };

  const quickActions = useMemo<QuickAction[]>(() => {
    const dueDecks = data.decks.filter((d) => !d.archived && dueCards(d).length > 0).sort((a, b) => dueCards(b).length - dueCards(a).length);
    const totalDue = dueDecks.reduce((n, d) => n + dueCards(d).length, 0);
    const isDarkNow =
      data.settings.theme === 'dark' ||
      (data.settings.theme !== 'light' && typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    const list: QuickAction[] = [];

    // 1) Recently opened items (decks, skills, courses, tools) via recentActivity.ts
    const recentVisited = pruneRecentItems(getRecentItems(), {
      decks: new Set(data.decks.filter((d) => !d.archived).map((d) => d.id)),
      skills: new Set((data.skills ?? []).map((s) => s.id)),
      courses: new Set(data.courses.filter((c) => !c.archived).map((c) => c.id)),
    });
    for (const r of recentVisited) {
      list.push({
        id: `vis-${r.kind}-${r.id}`,
        group: l('Zuletzt geöffnet', 'Recently opened', 'Récemment ouvert'),
        title: r.title,
        sub: r.sub ?? l('Direkt weitermachen', 'Pick up right where you left off', 'Reprendre là où vous étiez'),
        color: r.kind === 'skill' ? 'nav-c3' : r.kind === 'course' ? 'nav-c5' : r.kind === 'tool' ? 'nav-c6' : 'nav-c2',
        icon:
          r.kind === 'skill' ? <IconSparkle size={16} /> : r.kind === 'course' ? <IconFolder size={16} /> : r.kind === 'tool' ? <IconTools size={16} /> : <IconCards size={16} />,
        run: () => navigate(r.to),
      });
    }

    const gQuick = l('Schnellaktionen', 'Quick actions', 'Actions rapides');
    const gNav = l('Navigation', 'Navigation', 'Navigation');
    const gTheme = l('Design & Modus', 'Appearance & Mood', 'Apparence & Ambiance');

    if (totalDue > 0 && dueDecks[0]) {
      list.push({
        id: 'act-due',
        group: gQuick,
        title: l(`Fällige Karten lernen (${totalDue})`, `Study due cards (${totalDue})`, `Réviser cartes dues (${totalDue})`),
        sub: l(`Startet mit „${dueDecks[0].name}“`, `Starts with “${dueDecks[0].name}”`, `Commence par « ${dueDecks[0].name} »`),
        keywords: 'lernen fällig karten session start study due',
        color: 'nav-c2',
        icon: <IconPlay size={16} />,
        run: () => navigate(deckUrl(data, dueDecks[0], 'learn')),
      });
    }
    list.push(
      {
        id: 'act-custom-session',
        group: gQuick,
        title: l('Eigene Lernrunde bauen', 'Build custom study session', 'Créer une session sur mesure'),
        sub: l('Karten nach Fach, Tags oder Schwierigkeit filtern', 'Filter cards by course, tags or difficulty', 'Filtrer par cours, tags ou niveau'),
        keywords: 'eigene lernrunde custom session filter deck tags problemkarten',
        color: 'nav-c2',
        icon: <IconCards size={16} />,
        run: () => navigate('/library?customSession=1'),
      },
      {
        id: 'act-theme',
        group: gQuick,
        title: isDarkNow ? l('Auf helles Design wechseln', 'Switch to light mode', 'Passer en mode clair') : l('Auf dunkles Design wechseln', 'Switch to dark mode', 'Passer en mode sombre'),
        sub: l('Farbschema sofort umschalten', 'Toggle light / dark theme', 'Changer le thème'),
        keywords: 'dark light theme farbschema dunkel hell design modus sombre clair',
        color: 'nav-c6',
        icon: <IconMoon size={16} />,
        run: () => {
          const next = isDarkNow ? 'light' : 'dark';
          setSettings({ theme: next });
          notify(next === 'dark' ? l('Dunkles Design aktiviert', 'Dark mode enabled', 'Mode sombre activé') : l('Helles Design aktiviert', 'Light mode enabled', 'Mode clair activé'));
        },
      },
      {
        id: 'act-pomo-toggle',
        group: gQuick,
        title: pomo.running ? l('Pomodoro-Timer pausieren', 'Pause Pomodoro timer', 'Mettre Pomodoro en pause') : l('Pomodoro-Timer starten', 'Start Pomodoro timer', 'Démarrer Pomodoro'),
        sub: pomo.running ? l('Laufende Fokus-Phase anhalten', 'Pause current focus block', 'Mettre en pause') : l('25-Minuten-Fokusrunde direkt starten', 'Start a 25-minute focus round', 'Lancer 25 min de focus'),
        keywords: 'pomodoro timer fokus start pause stopp focus',
        color: 'nav-c1',
        icon: pomo.running ? <IconTimer size={16} /> : <IconPlay size={16} />,
        run: () => {
          if (pomo.running) {
            pomodoro.pause();
            notify(l('Pomodoro pausiert', 'Pomodoro paused', 'Pomodoro en pause'));
          } else {
            pomodoro.start();
            notify(l('Pomodoro gestartet', 'Pomodoro started', 'Pomodoro démarré'));
          }
        },
      },
      ...(onNewDeck
        ? [
            {
              id: 'act-new-deck',
              group: gQuick,
              title: l('Neues Deck erstellen', 'Create new deck', 'Créer un paquet'),
              sub: l('Karteikarten-Stapel anlegen', 'Create a flashcard deck', 'Créer un paquet de cartes'),
              keywords: 'neu deck karteikarten erstellen create new',
              color: 'nav-c2',
              icon: <IconPlus size={16} />,
              run: () => onNewDeck(),
            },
          ]
        : []),
      ...(onQuickCapture
        ? [
            {
              id: 'act-capture',
              group: gQuick,
              title: l('Schnell erfassen (Strg+Shift+N)', 'Quick capture (Ctrl+Shift+N)', 'Capture rapide (Ctrl+Maj+N)'),
              sub: l('To-do, Karte oder Notiz direkt festhalten', 'Save a to-do, card or note quickly', 'Noter tâche, carte ou note'),
              keywords: 'schnell erfassen capture todo notiz karte neu quick',
              color: 'nav-c1',
              icon: <IconPlus size={16} />,
              run: () => onQuickCapture(),
            },
          ]
        : []),
      {
        id: 'act-new-skill',
        group: gQuick,
        title: l('Neuer Skill oder Offline-Starter', 'New skill or offline starter', 'Nouvelle compétence'),
        sub: l('Lernpfad planen oder direkt üben', 'Plan a learning path or practice right away', 'Planifier un parcours'),
        keywords: 'neu skill lernpfad starter offline erstellen path',
        color: 'nav-c3',
        icon: <IconSparkle size={16} />,
        run: () => navigate('/skills?tab=discover'),
      },
      ...(onToggleSidebar
        ? [
            {
              id: 'act-sidebar',
              group: gQuick,
              title: l('Seitenleiste ein-/ausklappen (Strg+B)', 'Toggle sidebar (Ctrl+B)', 'Basculer la barre (Ctrl+B)'),
              sub: l('Mehr Platz für Inhalte schaffen', 'Make more room for content', 'Plus d’espace pour le contenu'),
              keywords: 'sidebar seitenleiste einklappen ausklappen zen',
              color: 'nav-c5',
              icon: <IconSidebar size={16} />,
              run: () => onToggleSidebar(),
            },
          ]
        : []),
      {
        id: 'act-appearance',
        group: gQuick,
        title: l('Aussehen, Farbwelt & Lernprofil', 'Appearance, colors & learner profile', 'Apparence, couleurs & profil'),
        sub: l('6 Farbwelten, KI-Stil & Erlebnis-Modus anpassen', 'Customize 6 color worlds, AI style & mood', 'Personnaliser palettes et profil IA'),
        keywords: 'aussehen farbe palette profil personalisieren appearance color style theme',
        color: 'nav-c6',
        icon: <IconSettings size={16} />,
        run: () => navigate('/settings#darstellung'),
      },
      {
        id: 'act-shortcuts',
        group: gQuick,
        title: l('Tastenkürzel-Übersicht (?)', 'Keyboard shortcuts (?)', 'Raccourcis clavier (?)'),
        sub: l('Alle Shortcuts in den Einstellungen ansehen', 'View all shortcuts in Settings', 'Voir tous les raccourcis'),
        keywords: 'tastenkürzel shortcuts hilfe hotkeys cheatsheet',
        color: 'nav-c4',
        icon: <IconHelp size={16} />,
        run: () => navigate('/settings#shortcuts'),
      },
      {
        id: 'act-backup-dl',
        group: gQuick,
        title: l('Backup jetzt herunterladen (.json)', 'Download backup now (.json)', 'Télécharger la sauvegarde (.json)'),
        sub: l('Vollständige lokale Datensicherung speichern', 'Save a complete local JSON backup', 'Sauvegarder toutes les données'),
        keywords: 'backup sicherung export json download daten',
        color: 'nav-c5',
        icon: <IconDownload size={16} />,
        run: () => {
          download(`merkora-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(getState().data, null, 2));
          notify(l('Sicherung heruntergeladen.', 'Backup downloaded.', 'Sauvegarde téléchargée.'));
        },
      },
      {
        id: 'act-home',
        group: gQuick,
        title: l('Startseite & Schnellstart-Cockpit', 'Home & Quick Launch', 'Accueil & accès rapide'),
        sub: l('Zur Übersicht und den angehefteten Kacheln', 'Go to overview and pinned tiles', 'Aller à l’accueil'),
        keywords: 'startseite home cockpit schnellstart dashboard',
        color: 'nav-c2',
        icon: <IconHome size={16} />,
        run: () => navigate('/dashboard'),
      },
      {
        id: 'act-clavea',
        group: gQuick,
        title: l('Clavea Studio öffnen', 'Open Clavea Studio', 'Ouvrir Clavea Studio'),
        sub: isPackInstalled('app-clavea') ? l('Klavier, Synth & DJ Deck', 'Piano, synth & DJ deck', 'Piano, synthé & platine') : l('Extra-App im Add-on Hub laden', 'Get extra app in Add-on Hub', 'Télécharger dans Extra-Apps'),
        keywords: 'clavea klavier piano noten synth eq dj mixdeck studio',
        color: 'nav-c6',
        icon: <ClaveaLogo size={20} />,
        run: () => navigate(isPackInstalled('app-clavea') ? '/clavea' : '/settings#addons'),
      },
      {
        id: 'act-sketchcraft',
        group: gQuick,
        title: l('Sketchcraft Studio öffnen', 'Open Sketchcraft Studio', 'Ouvrir Sketchcraft Studio'),
        sub: isPackInstalled('app-sketchcraft') ? l('Zeichnen, Perspektive & Atelier', 'Drawing, perspective & studio', 'Dessin, perspective & atelier') : l('Extra-App im Add-on Hub laden', 'Get extra app in Add-on Hub', 'Télécharger dans Extra-Apps'),
        keywords: 'sketchcraft zeichnen perspektive atelier skizze studio',
        color: 'nav-c1',
        icon: <SketchcraftLogo size={20} />,
        run: () => navigate(isPackInstalled('app-sketchcraft') ? '/sketchcraft' : '/settings#addons'),
      },
      {
        id: 'act-keyflow',
        group: gQuick,
        title: l('Keyflow Studio öffnen', 'Open Keyflow Studio', 'Ouvrir Keyflow Studio'),
        sub: isPackInstalled('app-keyflow') ? l('10-Finger-Tippen, Code-Sprint & Heatmap', 'Touch typing, code sprint & heatmap', 'Dactylographie & code sprint') : l('Extra-App im Add-on Hub laden', 'Get extra app in Add-on Hub', 'Télécharger dans Extra-Apps'),
        keywords: 'keyflow tippen 10-finger zehnfinger wpm code sprint tastatur typing',
        color: 'nav-c2',
        icon: <KeyflowLogo size={20} />,
        run: () => navigate(isPackInstalled('app-keyflow') ? '/keyflow' : '/settings#addons'),
      },
      {
        id: 'act-chesslab',
        group: gQuick,
        title: l('ChessLab öffnen', 'Open ChessLab', 'Ouvrir ChessLab'),
        sub: isPackInstalled('app-chesslab') ? l('Schach-Taktik, Eröffnungen & KI-Trainer', 'Chess tactics, openings & AI coach', 'Tactiques d’échecs & coach IA') : l('Extra-App im Add-on Hub laden', 'Get extra app in Add-on Hub', 'Télécharger dans Extra-Apps'),
        keywords: 'chesslab schach chess taktik puzzle eröffnung matt ki',
        color: 'nav-c3',
        icon: <ChesslabLogo size={20} />,
        run: () => navigate(isPackInstalled('app-chesslab') ? '/chesslab' : '/settings#addons'),
      },
      {
        id: 'act-pomo',
        group: gQuick,
        title: l('Pomodoro-Fenster öffnen', 'Open Pomodoro window', 'Ouvrir fenêtre Pomodoro'),
        sub: l('Schwebendes Fokus-Fenster', 'Floating focus timer window', 'Minuteur flottant'),
        keywords: 'pomodoro fenster popup',
        color: 'nav-c1',
        icon: <IconTimer size={16} />,
        run: () => toolWindows.open('pomodoro'),
      },
      {
        id: 'act-calc',
        group: gQuick,
        title: l('Wissenschaftlicher Rechner', 'Scientific Calculator', 'Calculatrice scientifique'),
        sub: l('Schwebender Rechner & Einheiten', 'Floating calculator & units', 'Calculatrice flottante'),
        keywords: 'rechner taschenrechner calculator',
        color: 'nav-c3',
        icon: <IconTools size={16} />,
        run: () => toolWindows.open('calc'),
      },
      {
        id: 'act-notes',
        group: gQuick,
        title: l('Notizblock & Schmierblatt', 'Scratchpad & Notes', 'Bloc-notes & brouillon'),
        sub: l('Schwebende Notizen öffnen', 'Open floating scratchpad', 'Ouvrir les notes flottantes'),
        keywords: 'notizblock schmierblatt notizen notes scratchpad',
        color: 'nav-c4',
        icon: <IconNote size={16} />,
        run: () => toolWindows.open('notes'),
      },
      {
        id: 'act-lib',
        group: gNav,
        title: l('Bibliothek', 'Library', 'Bibliothèque'),
        sub: l('Alle Fächer, Module, Ordner und Decks', 'All courses, folders and decks', 'Tous les cours et paquets'),
        keywords: 'bibliothek fächer module decks library courses',
        color: 'nav-c5',
        icon: <IconLibrary size={16} />,
        run: () => navigate('/library'),
      },
      {
        id: 'act-hw',
        group: gNav,
        title: l('Hausaufgaben-Studio', 'Homework Studio', 'Studio Devoirs'),
        sub: l('Alle Aufgaben, Arbeitsblätter & KI-Tutor', 'All assignments, sheets & AI tutor', 'Devoirs & tuteur IA'),
        keywords: 'hausaufgaben studio arbeitsblatt homework',
        color: 'nav-c4',
        icon: <IconDoc size={16} />,
        run: () => navigate('/homework'),
      },
      {
        id: 'act-skills',
        group: gNav,
        title: l('Skills & Mini-Skills', 'Skills & Mini-Skills', 'Compétences'),
        sub: l('Interaktive Lernpfade', 'Interactive learning paths', 'Parcours interactifs'),
        keywords: 'skills lernpfade',
        color: 'nav-c3',
        icon: <IconPractice size={16} />,
        run: () => navigate('/skills'),
      },
      {
        id: 'act-planner',
        group: gNav,
        title: l('Planer (Woche, Semester & Noten)', 'Planner (Week, Semester & Grades)', 'Agenda (Semaine & Notes)'),
        sub: l('To-dos, Kalender, Prüfungen, ECTS & Noten', 'To-dos, calendar, exams, credits & grades', 'Tâches, calendrier, examens & notes'),
        keywords: 'planer to-dos todos kalender prüfungen semester ects noten planner',
        color: 'nav-c4',
        icon: <IconCalendar size={16} />,
        run: () => navigate('/planner'),
      },
      {
        id: 'act-exams',
        group: gNav,
        title: l('Prüfungen & Kalender', 'Exams & Calendar', 'Examens & Calendrier'),
        sub: l('Termine, Prüfungen, To-dos & Hausaufgaben im Kalender', 'Dates, exams, to-dos & homework in calendar', 'Dates, examens & devoirs au calendrier'),
        keywords: 'prüfungen kalender klausur termine exams',
        color: 'nav-c1',
        icon: <IconCalendar size={16} />,
        run: () => navigate('/planner?tab=calendar'),
      },
      {
        id: 'act-stats',
        group: gNav,
        title: l('Statistik & Meerestiere', 'Statistics & Sea Creatures', 'Statistiques & Animaux marins'),
        sub: l('Serie, Lernzeit, Meerestiere und 30-Tage-Prognose', 'Streak, study time, sea creatures & 30-day forecast', 'Série, temps, animaux marins et prévisions'),
        keywords: 'statistik meerestiere banner tiere aquarium xp serie stats sea creatures',
        color: 'nav-c5',
        icon: <IconChart size={16} />,
        run: () => navigate('/stats'),
      },
    );

    // Searchable palette & mood actions
    for (const p of PALETTES) {
      list.push({
        id: `pal-${p.id}`,
        group: gTheme,
        title: `${l('Farbwelt:', 'Color world:', 'Palette :')} ${p.label[lang]}`,
        sub: p.desc[lang],
        keywords: `farbwelt palette color theme farbe ${p.label.de} ${p.label.en} ${p.label.fr} ${p.id}`,
        color: 'nav-c6',
        icon: <IconPalette size={16} />,
        run: () => {
          setSettings({ palette: p.id });
          notify(`${l('Farbwelt:', 'Color world:', 'Palette :')} ${p.label[lang]}`);
        },
      });
    }
    for (const m of EXPERIENCE_MODES) {
      list.push({
        id: `exp-${m.id}`,
        group: gTheme,
        title: `${l('Erlebnis-Modus:', 'Experience mode:', 'Ambiance :')} ${m.label[lang]}`,
        sub: m.desc[lang],
        keywords: `modus mood erlebnis gamification ruhig focus playful ${m.label.de} ${m.label.en} ${m.label.fr}`,
        color: 'nav-c1',
        icon: <IconSparkle size={16} />,
        run: () => {
          setSettings(experienceSettingsPatch(m.id));
          notify(`${m.label[lang]}`);
        },
      });
    }

    return list;
  }, [data, lang, pomo.running, navigate, onNewDeck, onQuickCapture, onToggleSidebar]);

  /** Compact list shown when the search field is empty: only recentVisited + 5 top actions. */
  const idleActions = useMemo(() => {
    const visited = quickActions.filter((a) => a.id.startsWith('vis-'));
    const topOrder = [
      'act-due',
      'act-custom-session',
      'act-new-deck',
      'act-capture',
      'act-pomo-toggle',
      'act-theme',
      'act-new-skill',
    ];
    const byId = new Map(quickActions.map((a) => [a.id, a]));
    const top: QuickAction[] = [];
    for (const id of topOrder) {
      const a = byId.get(id);
      if (a) top.push(a);
      if (top.length >= 5) break;
    }
    return [...visited, ...top];
  }, [quickActions]);

  const matchedActions = useMemo(() => {
    const words = q.trim().toLocaleLowerCase('de').split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return quickActions
      .filter((a) => !a.id.startsWith('rec-') && !a.id.startsWith('vis-'))
      .filter((a) => {
        const hay = `${a.title} ${a.sub} ${a.keywords ?? ''}`.toLocaleLowerCase('de');
        return words.every((w) => hay.includes(w));
      })
      .slice(0, 6);
  }, [quickActions, q]);

  const openHit = (h: SearchHit) => {
    if (h.kind === 'file') {
      const d = data.decks.find((x) => x.id === h.deckId);
      const f = d?.files?.find((x) => x.id === h.id);
      if (d && f) setViewing({ deck: d, file: f });
      return;
    }
    if (h.kind === 'link') {
      void openQuickLink({ kind: h.linkKind, url: h.url, title: h.title });
      onClose();
      return;
    }
    if (h.kind === 'course') {
      const c = data.courses.find((x) => x.id === h.id);
      const w = c && data.workspaces.find((x) => x.id === c.workspaceId);
      if (c && w) navigate(`/library/${w.slug}/${c.slug}`);
    } else if (h.kind === 'homework') {
      const c = h.courseId ? data.courses.find((x) => x.id === h.courseId) : undefined;
      const w = c ? data.workspaces.find((x) => x.id === c.workspaceId) : undefined;
      if (c && w) navigate(`/library/${w.slug}/${c.slug}?tab=homework&doc=${encodeURIComponent(h.id)}`);
      else navigate(`/homework?doc=${encodeURIComponent(h.id)}`);
    } else if (h.kind === 'note') {
      const c = data.courses.find((x) => x.id === h.courseId);
      const w = c ? data.workspaces.find((x) => x.id === c.workspaceId) : undefined;
      if (c && w) navigate(`/library/${w.slug}/${c.slug}?tab=notes`);
      else navigate('/library');
    } else if (h.kind === 'setting') {
      navigate(h.route);
    } else if (h.kind === 'skill') {
      navigate(`/skills/${h.id}`);
    } else if (h.kind === 'shortcut') {
      try {
        void navigator.clipboard?.writeText(h.value);
        notify(`Kopiert: ${h.value}`);
      } catch {
        /* ignore */
      }
      navigate(`/skills/${h.skillId}?v=handbook`);
    } else if (h.kind === 'exam') {
      navigate('/planner?tab=calendar');
    } else if (h.kind === 'todo') {
      navigate('/planner');
    } else if (h.kind === 'tool') {
      navigate(h.route);
    } else {
      const d = data.decks.find((x) => x.id === (h.kind === 'deck' ? h.id : h.deckId));
      if (d) navigate(h.kind === 'deck' ? deckUrl(data, d) : `${deckUrl(data, d, 'cards')}&q=${encodeURIComponent(h.term)}`);
    }
    onClose();
  };

  const hasQuery = q.trim().length > 0;
  const listLen = hasQuery ? matchedActions.length + hits.length : idleActions.length;

  const hitIcon = (kind: SearchHit['kind']) => {
    switch (kind) {
      case 'course':
        return <IconFolder size={16} />;
      case 'deck':
        return <IconCards size={16} />;
      case 'link':
        return <IconGlobe size={16} />;
      case 'skill':
        return <IconSparkle size={16} />;
      case 'shortcut':
        return <IconCode size={16} />;
      case 'exam':
        return <IconCalendar size={16} />;
      case 'todo':
        return <IconChecklist size={16} />;
      case 'tool':
        return <IconTools size={16} />;
      case 'homework':
      case 'file':
        return <IconDoc size={16} />;
      case 'setting':
        return <IconSettings size={16} />;
      default:
        return <IconNote size={16} />;
    }
  };

  const rows: ReactNode[] = [];
  if (hasQuery) {
    const term = q.trim().toLocaleLowerCase('de').split(/\s+/)[0] ?? '';
    if (matchedActions.length > 0) {
      rows.push(
        <li key="g-cmd" className="search-group" role="presentation">
          {l('Befehle & Aktionen', 'Commands & Actions', 'Commandes & Actions')}
        </li>,
      );
      matchedActions.forEach((a, i) => {
        rows.push(
          <li key={'cmd-' + a.id} role="option" aria-selected={i === active}>
            <button
              type="button"
              className={`search-hit ${a.color}${i === active ? ' on' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => {
                a.run();
                onClose();
              }}
            >
              {a.icon}
              <span className="search-text">
                <b>
                  <Mark text={a.title} term={term} />
                </b>
                <small className="muted">{a.sub}</small>
              </span>
            </button>
          </li>,
        );
      });
    }
    hits.forEach((h, i) => {
      const idx = matchedActions.length + i;
      const toolTc = h.kind === 'tool' && isToolId(h.id) ? toolCopy(getToolMeta(h.id), lang) : undefined;
      const hitTitle = toolTc ? toolTc.label : h.title;
      const hitSub = toolTc ? toolTc.desc : h.sub;
      if (i === 0 || hits[i - 1].kind !== h.kind)
        rows.push(
          <li key={'g-' + h.kind} className="search-group" role="presentation">
            {groupLabels[h.kind]}
          </li>,
        );
      rows.push(
        <li
          key={h.kind + h.id}
          role="option"
          aria-selected={idx === active}
          className={h.kind === 'shortcut' ? 'search-hit-row' : undefined}
        >
          <button
            type="button"
            className={`search-hit ${KIND_COLOR[h.kind]}${idx === active ? ' on' : ''}`}
            onMouseEnter={() => setActive(idx)}
            onClick={() => openHit(h)}
          >
            {hitIcon(h.kind)}
            <span className="search-text">
              <b>
                <Mark text={hitTitle} term={term} />
              </b>
              <small className="muted">
                {hitSub}
                {(h.kind === 'card' || h.kind === 'note') && h.snippet ? ' · ' : ''}
                {(h.kind === 'card' || h.kind === 'note') && <Mark text={h.snippet} term={h.term} />}
              </small>
            </span>
            {h.kind === 'shortcut' && <code className="search-shortcut-code">{h.value}</code>}
          </button>
          {h.kind === 'shortcut' && (
            <button
              type="button"
              className="btn ghost sm search-shortcut-copy"
              title="Kürzel / Befehl kopieren"
              aria-label={`${h.value} kopieren`}
              onClick={(e) => {
                e.stopPropagation();
                try {
                  void navigator.clipboard?.writeText(h.value);
                  notify(`Kopiert: ${h.value}`);
                } catch {
                  /* ignore */
                }
              }}
            >
              <IconCopy size={13} />
            </button>
          )}
        </li>,
      );
    });
  } else {
    idleActions.forEach((a, i) => {
      if (i === 0 || idleActions[i - 1].group !== a.group)
        rows.push(
          <li key={'qg-' + a.group} className="search-group" role="presentation">
            {a.group}
          </li>,
        );
      rows.push(
        <li key={a.id} role="option" aria-selected={i === active}>
          <button
            type="button"
            className={`search-hit ${a.color}${i === active ? ' on' : ''}`}
            onMouseEnter={() => setActive(i)}
            onClick={() => {
              a.run();
              onClose();
            }}
          >
            {a.icon}
            <span className="search-text">
              <b>{a.title}</b>
              <small className="muted">{a.sub}</small>
            </span>
          </button>
        </li>,
      );
    });
  }

  if (viewing) return <FileViewer file={viewing.file} deck={viewing.deck} onClose={onClose} />;
  return (
    <Modal
      title={l('Suchen & Schnellaktionen', 'Search & Quick Actions', 'Recherche & Actions')}
      onClose={onClose}
      className="search-modal"
      backdropClassName="search-backdrop"
    >
      <div className="search-field">
        <IconSearch size={18} />
        <input
          ref={input}
          className="input"
          placeholder={l('Karten, Decks, Skills, Werkzeuge oder Befehle (z. B. „Dunkel“, „Indigo“) …', 'Search cards, decks, skills, tools or commands (e.g. “Dark”, “Indigo”) …', 'Chercher cartes, cours, compétences ou commandes …')}
          aria-label={l('Suchen', 'Search', 'Rechercher')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(Math.max(0, listLen - 1), a + 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === 'Enter') {
              if (hasQuery) {
                if (active < matchedActions.length) {
                  matchedActions[active].run();
                  onClose();
                } else if (hits[active - matchedActions.length]) {
                  openHit(hits[active - matchedActions.length]);
                }
              } else if (idleActions[active]) {
                idleActions[active].run();
                onClose();
              }
            }
          }}
        />
      </div>
      {hasQuery && !matchedActions.length && !hits.length ? (
        <p className="muted small">{l('Nichts gefunden.', 'Nothing found.', 'Aucun résultat.')}</p>
      ) : (
        <ul className="search-list" role="listbox" aria-label={hasQuery ? l('Treffer', 'Results', 'Résultats') : l('Schnellaktionen', 'Quick actions', 'Actions rapides')}>
          {rows}
        </ul>
      )}
      <p className="muted small" style={{ marginTop: 8, marginBottom: 0 }}>
        {l('↑ ↓ wählen · Enter öffnen · Esc schließen · durchsucht auch Tags & Hinweise', '↑ ↓ select · Enter open · Esc close · searches tags & hints too', '↑ ↓ choisir · Entrée ouvrir · Échap fermer')}
      </p>
    </Modal>
  );
}
