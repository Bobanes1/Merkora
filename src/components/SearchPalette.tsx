import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { isPackInstalled } from '../lib/addons';
import { pomodoro, usePomodoro } from '../lib/pomodoro';
import { searchAll, type SearchHit } from '../lib/search';
import { deckUrl, dueCards, setSettings, useData, type Deck, type DeckFile } from '../lib/store';
import { toolWindows } from '../lib/toolWindows';
import { notify } from '../lib/undo';
import { FileViewer } from './FileViewer';
import {
  IconCalendar,
  IconCards,
  IconChart,
  IconChecklist,
  IconDoc,
  IconFolder,
  IconHelp,
  IconHome,
  IconLibrary,
  IconMoon,
  IconNote,
  IconPlay,
  IconPlus,
  IconPractice,
  IconSearch,
  IconSidebar,
  IconSparkle,
  IconTimer,
  IconTools,
} from './Icons';
import { Modal } from './Modal';
import { ChesslabLogo, ClaveaLogo, KeyflowLogo, SketchcraftLogo } from './StudioLogos';

const GROUP: Record<SearchHit['kind'], string> = {
  course: 'Fächer / Module',
  deck: 'Decks',
  homework: 'Hausaufgaben',
  skill: 'Skills',
  exam: 'Prüfungen',
  todo: 'To-dos',
  tool: 'Werkzeuge',
  file: 'Dateien',
  card: 'Karten',
};

const KIND_COLOR: Record<SearchHit['kind'], string> = {
  course: 'nav-c5',
  deck: 'nav-c2',
  homework: 'nav-c4',
  skill: 'nav-c3',
  exam: 'nav-c1',
  todo: 'nav-c5',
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

  const quickActions = useMemo<QuickAction[]>(() => {
    const dueDecks = data.decks.filter((d) => !d.archived && dueCards(d).length > 0).sort((a, b) => dueCards(b).length - dueCards(a).length);
    const totalDue = dueDecks.reduce((n, d) => n + dueCards(d).length, 0);
    const isDarkNow =
      data.settings.theme === 'dark' ||
      (data.settings.theme !== 'light' && typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    const list: QuickAction[] = [];
    if (totalDue > 0 && dueDecks[0]) {
      list.push({
        id: 'act-due',
        group: 'Schnellaktionen',
        title: `Fällige Karten lernen (${totalDue})`,
        sub: `Startet mit „${dueDecks[0].name}“`,
        keywords: 'lernen fällig karten session start',
        color: 'nav-c2',
        icon: <IconPlay size={16} />,
        run: () => navigate(deckUrl(data, dueDecks[0], 'learn')),
      });
    }
    list.push(
      {
        id: 'act-theme',
        group: 'Schnellaktionen',
        title: isDarkNow ? 'Auf helles Design wechseln' : 'Auf dunkles Design wechseln',
        sub: 'Farbschema sofort umschalten',
        keywords: 'dark light theme farbschema dunkel hell design modus',
        color: 'nav-c6',
        icon: <IconMoon size={16} />,
        run: () => {
          const next = isDarkNow ? 'light' : 'dark';
          setSettings({ theme: next });
          notify(next === 'dark' ? 'Dunkles Design aktiviert' : 'Helles Design aktiviert');
        },
      },
      {
        id: 'act-pomo-toggle',
        group: 'Schnellaktionen',
        title: pomo.running ? 'Pomodoro-Timer pausieren' : 'Pomodoro-Timer starten',
        sub: pomo.running ? 'Laufende Fokus-Phase anhalten' : '25-Minuten-Fokusrunde direkt starten',
        keywords: 'pomodoro timer fokus start pause stopp',
        color: 'nav-c1',
        icon: pomo.running ? <IconTimer size={16} /> : <IconPlay size={16} />,
        run: () => {
          if (pomo.running) {
            pomodoro.pause();
            notify('Pomodoro pausiert');
          } else {
            pomodoro.start();
            notify('Pomodoro gestartet');
          }
        },
      },
      ...(onNewDeck
        ? [
            {
              id: 'act-new-deck',
              group: 'Schnellaktionen',
              title: 'Neues Deck erstellen',
              sub: 'Karteikarten-Stapel anlegen',
              keywords: 'neu deck karteikarten erstellen',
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
              group: 'Schnellaktionen',
              title: 'Schnell erfassen (Strg+Shift+N)',
              sub: 'To-do, Karte oder Notiz direkt festhalten',
              keywords: 'schnell erfassen capture todo notiz karte neu',
              color: 'nav-c1',
              icon: <IconPlus size={16} />,
              run: () => onQuickCapture(),
            },
          ]
        : []),
      {
        id: 'act-new-skill',
        group: 'Schnellaktionen',
        title: 'Neuer Skill oder Offline-Starter',
        sub: 'Lernpfad planen oder direkt üben',
        keywords: 'neu skill lernpfad starter offline erstellen',
        color: 'nav-c3',
        icon: <IconSparkle size={16} />,
        run: () => navigate('/skills?tab=discover'),
      },
      ...(onToggleSidebar
        ? [
            {
              id: 'act-sidebar',
              group: 'Schnellaktionen',
              title: 'Seitenleiste ein-/ausklappen (Strg+B)',
              sub: 'Mehr Platz für Inhalte schaffen',
              keywords: 'sidebar seitenleiste einklappen ausklappen zen',
              color: 'nav-c5',
              icon: <IconSidebar size={16} />,
              run: () => onToggleSidebar(),
            },
          ]
        : []),
      {
        id: 'act-shortcuts',
        group: 'Schnellaktionen',
        title: 'Tastenkürzel-Übersicht (?)',
        sub: 'Alle Shortcuts in den Einstellungen ansehen',
        keywords: 'tastenkürzel shortcuts hilfe hotkeys cheatsheet',
        color: 'nav-c4',
        icon: <IconHelp size={16} />,
        run: () => navigate('/settings#shortcuts'),
      },
      {
        id: 'act-home',
        group: 'Schnellaktionen',
        title: 'Startseite & Schnellstart-Cockpit',
        sub: 'Zur Übersicht und den angehefteten Kacheln',
        keywords: 'startseite home cockpit schnellstart dashboard',
        color: 'nav-c2',
        icon: <IconHome size={16} />,
        run: () => navigate('/dashboard'),
      },
      {
        id: 'act-clavea',
        group: 'Schnellaktionen',
        title: 'Clavea Studio öffnen',
        sub: isPackInstalled('app-clavea') ? 'Klavier, Synth & DJ Deck' : 'Extra-App im Add-on Hub laden',
        keywords: 'clavea klavier piano noten synth eq dj mixdeck studio',
        color: 'nav-c6',
        icon: <ClaveaLogo size={20} />,
        run: () => navigate(isPackInstalled('app-clavea') ? '/clavea' : '/settings#addons'),
      },
      {
        id: 'act-sketchcraft',
        group: 'Schnellaktionen',
        title: 'Sketchcraft Studio öffnen',
        sub: isPackInstalled('app-sketchcraft') ? 'Zeichnen, Perspektive & Atelier' : 'Extra-App im Add-on Hub laden',
        keywords: 'sketchcraft zeichnen perspektive atelier skizze studio',
        color: 'nav-c1',
        icon: <SketchcraftLogo size={20} />,
        run: () => navigate(isPackInstalled('app-sketchcraft') ? '/sketchcraft' : '/settings#addons'),
      },
      {
        id: 'act-keyflow',
        group: 'Schnellaktionen',
        title: 'Keyflow Studio öffnen',
        sub: isPackInstalled('app-keyflow') ? '10-Finger-Tippen, Code-Sprint & Heatmap' : 'Extra-App im Add-on Hub laden',
        keywords: 'keyflow tippen 10-finger zehnfinger wpm code sprint tastatur',
        color: 'nav-c2',
        icon: <KeyflowLogo size={20} />,
        run: () => navigate(isPackInstalled('app-keyflow') ? '/keyflow' : '/settings#addons'),
      },
      {
        id: 'act-chesslab',
        group: 'Schnellaktionen',
        title: 'ChessLab öffnen',
        sub: isPackInstalled('app-chesslab') ? 'Schach-Taktik, Eröffnungen & KI-Trainer' : 'Extra-App im Add-on Hub laden',
        keywords: 'chesslab schach chess taktik puzzle eröffnung matt ki',
        color: 'nav-c3',
        icon: <ChesslabLogo size={20} />,
        run: () => navigate(isPackInstalled('app-chesslab') ? '/chesslab' : '/settings#addons'),
      },
      {
        id: 'act-pomo',
        group: 'Schnellaktionen',
        title: 'Pomodoro-Fenster öffnen',
        sub: 'Schwebendes Fokus-Fenster',
        keywords: 'pomodoro fenster popup',
        color: 'nav-c1',
        icon: <IconTimer size={16} />,
        run: () => toolWindows.open('pomodoro'),
      },
      {
        id: 'act-calc',
        group: 'Schnellaktionen',
        title: 'Wissenschaftlicher Rechner',
        sub: 'Schwebender Rechner & Einheiten',
        keywords: 'rechner taschenrechner calculator',
        color: 'nav-c3',
        icon: <IconTools size={16} />,
        run: () => toolWindows.open('calc'),
      },
      {
        id: 'act-notes',
        group: 'Schnellaktionen',
        title: 'Notizblock & Schmierblatt',
        sub: 'Schwebende Notizen öffnen',
        keywords: 'notizblock schmierblatt notizen',
        color: 'nav-c4',
        icon: <IconNote size={16} />,
        run: () => toolWindows.open('notes'),
      },
      {
        id: 'act-lib',
        group: 'Navigation',
        title: 'Bibliothek',
        sub: 'Alle Fächer, Module, Ordner und Decks',
        keywords: 'bibliothek fächer module decks',
        color: 'nav-c5',
        icon: <IconLibrary size={16} />,
        run: () => navigate('/library'),
      },
      {
        id: 'act-hw',
        group: 'Navigation',
        title: 'Hausaufgaben-Studio',
        sub: 'Alle Aufgaben, Arbeitsblätter & KI-Tutor',
        keywords: 'hausaufgaben studio arbeitsblatt',
        color: 'nav-c4',
        icon: <IconDoc size={16} />,
        run: () => navigate('/homework'),
      },
      {
        id: 'act-skills',
        group: 'Navigation',
        title: 'Skills & Mini-Skills',
        sub: 'Interaktive Lernpfade',
        keywords: 'skills lernpfade',
        color: 'nav-c3',
        icon: <IconPractice size={16} />,
        run: () => navigate('/skills'),
      },
      {
        id: 'act-exams',
        group: 'Navigation',
        title: 'Prüfungen & Kalender',
        sub: 'Termine, Tagesplan und Probeprüfungen',
        keywords: 'prüfungen kalender klausur',
        color: 'nav-c1',
        icon: <IconCalendar size={16} />,
        run: () => navigate('/tools?tab=exams'),
      },
      {
        id: 'act-stats',
        group: 'Navigation',
        title: 'Statistik & Aquarium',
        sub: 'Serie, Lernzeit und 30-Tage-Prognose',
        keywords: 'statistik aquarium xp serie',
        color: 'nav-c5',
        icon: <IconChart size={16} />,
        run: () => navigate('/stats'),
      },
    );
    // Add up to 3 recently touched active decks
    const recent = [...data.decks]
      .filter((d) => !d.archived)
      .sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt))
      .slice(0, 3);
    for (const d of recent) {
      const n = dueCards(d).length;
      list.push({
        id: 'rec-' + d.id,
        group: 'Zuletzt bearbeitet',
        title: d.name,
        sub: `${d.cards.length} Karten${n > 0 ? ` · ${n} fällig` : ''}`,
        color: 'nav-c2',
        icon: <IconCards size={16} />,
        run: () => navigate(deckUrl(data, d)),
      });
    }
    return list;
  }, [data, pomo.running, navigate, onNewDeck, onQuickCapture, onToggleSidebar]);

  const matchedActions = useMemo(() => {
    const words = q.trim().toLocaleLowerCase('de').split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return quickActions
      .filter((a) => !a.id.startsWith('rec-'))
      .filter((a) => {
        const hay = `${a.title} ${a.sub} ${a.keywords ?? ''}`.toLocaleLowerCase('de');
        return words.every((w) => hay.includes(w));
      })
      .slice(0, 5);
  }, [quickActions, q]);

  const openHit = (h: SearchHit) => {
    if (h.kind === 'file') {
      const d = data.decks.find((x) => x.id === h.deckId);
      const f = d?.files?.find((x) => x.id === h.id);
      if (d && f) setViewing({ deck: d, file: f });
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
    } else if (h.kind === 'skill') {
      navigate(`/skills/${h.id}`);
    } else if (h.kind === 'exam') {
      navigate('/tools?tab=exams');
    } else if (h.kind === 'todo') {
      navigate('/tools?tab=todos');
    } else if (h.kind === 'tool') {
      navigate(h.route);
    } else {
      const d = data.decks.find((x) => x.id === (h.kind === 'deck' ? h.id : h.deckId));
      if (d) navigate(h.kind === 'deck' ? deckUrl(data, d) : `${deckUrl(data, d, 'cards')}&q=${encodeURIComponent(h.term)}`);
    }
    onClose();
  };

  const hasQuery = q.trim().length > 0;
  const listLen = hasQuery ? matchedActions.length + hits.length : quickActions.length;

  const hitIcon = (kind: SearchHit['kind']) => {
    switch (kind) {
      case 'course':
        return <IconFolder size={16} />;
      case 'deck':
        return <IconCards size={16} />;
      case 'skill':
        return <IconSparkle size={16} />;
      case 'exam':
        return <IconCalendar size={16} />;
      case 'todo':
        return <IconChecklist size={16} />;
      case 'tool':
        return <IconTools size={16} />;
      case 'homework':
      case 'file':
        return <IconDoc size={16} />;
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
          Befehle &amp; Aktionen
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
      if (i === 0 || hits[i - 1].kind !== h.kind)
        rows.push(
          <li key={'g-' + h.kind} className="search-group" role="presentation">
            {GROUP[h.kind]}
          </li>,
        );
      rows.push(
        <li key={h.kind + h.id} role="option" aria-selected={idx === active}>
          <button
            type="button"
            className={`search-hit ${KIND_COLOR[h.kind]}${idx === active ? ' on' : ''}`}
            onMouseEnter={() => setActive(idx)}
            onClick={() => openHit(h)}
          >
            {hitIcon(h.kind)}
            <span className="search-text">
              <b>
                <Mark text={h.title} term={term} />
              </b>
              <small className="muted">
                {h.sub}
                {h.kind === 'card' && h.snippet ? ' · ' : ''}
                {h.kind === 'card' && <Mark text={h.snippet} term={h.term} />}
              </small>
            </span>
          </button>
        </li>,
      );
    });
  } else {
    quickActions.forEach((a, i) => {
      if (i === 0 || quickActions[i - 1].group !== a.group)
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
    <Modal title="Suchen & Schnellaktionen" onClose={onClose} className="search-modal">
      <div className="search-field">
        <IconSearch size={18} />
        <input
          ref={input}
          className="input"
          placeholder="Karten, Decks, Skills, Werkzeuge oder Befehle (z. B. „Dunkel“, „Timer“) …"
          aria-label="Suchen"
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
              } else if (quickActions[active]) {
                quickActions[active].run();
                onClose();
              }
            }
          }}
        />
      </div>
      {hasQuery && !matchedActions.length && !hits.length ? (
        <p className="muted small">Nichts gefunden.</p>
      ) : (
        <ul className="search-list" role="listbox" aria-label={hasQuery ? 'Treffer' : 'Schnellaktionen'}>
          {rows}
        </ul>
      )}
      <p className="muted small" style={{ marginTop: 8, marginBottom: 0 }}>
        ↑ ↓ wählen · Enter öffnen · Esc schließen · durchsucht auch Tags & Hinweise
      </p>
    </Modal>
  );
}
