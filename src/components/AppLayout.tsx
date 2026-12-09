import { useEffect, useState, type ReactNode } from 'react';
import { PipTip } from './PipTip';
import { MiniPlayer } from './MiniPlayer';
import { Tour } from './Tour';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { aiReady, PROVIDERS } from '../lib/ai';
import { isAndroid, isDesktop, setSettings, useStore } from '../lib/store';
import { inTauri, onGlobalQuickCapture, setGlobalShortcut } from '../lib/desktop';
import { notify } from '../lib/undo';
import { useT } from '../lib/i18n';
import { SECOND_MODEL } from '../config';
import { CreateWithAI } from './CreateWithAI';
import { Modal } from './Modal';
import { NewDeckModal } from './NewDeck';
import { QuickCaptureModal, type CaptureKind } from './QuickCaptureModal';
import {
  IconCards,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconDoc,
  IconFolder,
  IconHome,
  IconHelp,
  IconKey,
  IconLibrary,
  IconMenu,
  IconMoon,
  IconSettings,
  IconSparkle,
  IconSun,
  IconTools,
  IconChart,
  IconPlus,
  IconSearch,
  IconPractice,
  IconSidebar,
} from './Icons';
import { SearchPalette } from './SearchPalette';
import { PhoneNav } from './PhoneNav';
import { usePhone } from '../lib/phone';
import { InstallButton } from './InstallButton';
import { JobsIndicator } from './Jobs';
import { Logo } from './Logo';
import { ErrorBoundary } from './ErrorBoundary';
import { UpdateNotice } from './UpdateNotice';
import { ApkUpdateNotice } from './ApkUpdate';
import { MasterySnapshots } from './WeekReview';
import { FocusBar, setFocus } from './Pomodoro';
import { ToolWindows } from './tools/ToolWindows';
import { fmtClock, usePomodoro } from '../lib/pomodoro';
import { remaining } from '../lib/pomodoroRule';
import { toolWindows, useToolWindows } from '../lib/toolWindows';

/** „Merkora Tools“ in the sidebar: one plain entry; it shows the running timer or the open to-dos. */
function SidebarToolbar({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useT();
  const p = usePomodoro();
  const openTodos = useStore((s) => (s.data.todos ?? []).filter((t) => !t.doneAt).length);
  const pomoClock = p.running ? fmtClock(remaining(p, Date.now())) : null;
  return (
    <NavLink to="/tools" onClick={onNavigate} title={t('nav.tools')} className={({ isActive }) => `nav-link nav-c-tools ${isActive ? 'active' : ''}`}>
        <IconTools /> <span className="grow nav-text">{t('nav.tools')}</span>
        {pomoClock ? (
          <span className="pill-count pomo-pill" title="Pomodoro läuft">{pomoClock}</span>
        ) : (
          openTodos > 0 && (
            <span className="pill-count soft" title={`${openTodos} offene To-dos`}>
              {openTodos}
            </span>
          )
        )}
    </NavLink>
  );
}

/** Shows that the learning progress is saved automatically. */
function SaveState() {
  const { t } = useT();
  const savedAt = useStore((s) => s.savedAt);
  const warning = useStore((s) => s.storageWarning);
  if (warning)
    return (
      <div className="save-state bad" role="alert">
        {warning}
      </div>
    );
  return (
    <div className="save-state" title="Merkora speichert deinen Lernstand automatisch – kurz nach jeder Änderung.">
      <IconCheck size={13} /> {t('nav.saved')}
      {savedAt ? ` · ${new Date(savedAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}` : ''}
    </div>
  );
}

const SIDEBAR_KEY = 'merkora.sidebarCollapsed';

/** Which area a page belongs to (colour, background and header picture of the area). */
export function areaOf(pathname: string): string {
  if (pathname.startsWith('/library/') && pathname.split('/').filter(Boolean).length >= 4) return 'deck';
  for (const a of ['library', 'skills', 'tools', 'stats', 'settings']) if (pathname.startsWith('/' + a)) return a;
  return 'start';
}

export function AppLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [newDeck, setNewDeck] = useState(false);
  const [newMenu, setNewMenu] = useState(false);
  const [aiCourse, setAiCourse] = useState<string | null>(null);
  // Strg+K / ⌘K or "/" (outside text fields): search everything
  const [search, setSearch] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  // Strg+Shift+N / ⌘Shift+N or Alt+Shift+M: global Quick Capture (To-do, Card, Note)
  const [capture, setCapture] = useState<CaptureKind | null>(null);
  const globalShortcut = useStore((s) => s.data.settings.globalShortcut ?? 'Alt+Shift+M');

  useEffect(() => {
    if (!inTauri || isAndroid) return;
    let alive = true;
    let unlisten: (() => void) | undefined;
    void onGlobalQuickCapture(() => {
      if (alive) setCapture('todo');
    }).then((u) => {
      if (alive) unlisten = u;
      else u();
    });
    return () => {
      alive = false;
      unlisten?.();
    };
  }, []);

  useEffect(() => {
    if (!inTauri || isAndroid) return;
    void setGlobalShortcut(globalShortcut || null).catch(() => undefined);
  }, [globalShortcut]);
  // the sidebar can be folded to a narrow strip of icons (remembered on this device)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === '1';
    } catch {
      return false;
    }
  });
  const toggleCollapsed = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem(SIDEBAR_KEY, c ? '0' : '1');
      } catch {
        /* private mode: just not remembered */
      }
      return !c;
    });
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement).isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        setCapture('todo');
      } else if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        setCapture('todo');
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'b' || e.key === 'B') && !typing) {
        e.preventDefault();
        toggleCollapsed();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setSearch(true);
      } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setSearch(true);
      } else if (e.key === '?' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('.session')) {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [navigate]);
  const apiKey = useStore((s) => s.apiKey);
  const provider = useStore((s) => s.data.settings.provider);
  const model = useStore((s) => s.data.settings.model);
  const theme = useStore((s) => s.data.settings.theme);
  const isDarkNow =
    theme === 'dark' ||
    (theme !== 'light' && typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  const toggleTheme = () => {
    const next = isDarkNow ? 'light' : 'dark';
    setSettings({ theme: next });
    notify(next === 'dark' ? 'Dunkles Design aktiviert' : 'Helles Design aktiviert');
  };
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
    setNewMenu(false);
    setFocus(false);
  }, [pathname]);
  useEffect(() => {
    if (!newMenu) return;
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement | null)?.closest('.sidebar-new-wrap')) setNewMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNewMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [newMenu]);
  const close = () => setOpen(false);
  const chatSeparate = useStore((s) => s.data.settings.chatSeparate);
  const chatProvider = useStore((s) => s.data.settings.chatProvider);
  const ready = useStore((s) => aiReady(s));
  const connected = !!apiKey || provider === 'custom' || provider === 'local';
  const phone = usePhone();

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Zum Inhalt springen
      </a>
      {phone ? (
        <header className="mobile-bar phone-bar">
          <Logo className="small" />
          <div className="row-gap" style={{ gap: 4 }}>
            <button
              type="button"
              className="icon-btn"
              aria-label={isDarkNow ? 'Helles Design aktivieren' : 'Dunkles Design aktivieren'}
              title={isDarkNow ? 'Helles Design aktivieren' : 'Dunkles Design aktivieren'}
              onClick={toggleTheme}
            >
              {isDarkNow ? <IconSun size={20} /> : <IconMoon size={20} />}
            </button>
            <button type="button" className="icon-btn" aria-label="Suchen" onClick={() => setSearch(true)}>
              <IconSearch size={22} />
            </button>
          </div>
        </header>
      ) : (
        <header className="mobile-bar">
          <button type="button" className="icon-btn" aria-label="Menü öffnen" onClick={() => setOpen(true)}>
            <IconMenu size={22} />
          </button>
          <Logo className="small" />
          <button
            type="button"
            className="icon-btn"
            aria-label={isDarkNow ? 'Helles Design aktivieren' : 'Dunkles Design aktivieren'}
            title={isDarkNow ? 'Helles Design aktivieren' : 'Dunkles Design aktivieren'}
            onClick={toggleTheme}
          >
            {isDarkNow ? <IconSun size={20} /> : <IconMoon size={20} />}
          </button>
        </header>
      )}
      <nav className={`sidebar ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`} aria-label="Hauptnavigation">
        <div className="sidebar-top">
          <Logo className="small" />
          <button
            type="button"
            className="icon-btn sidebar-collapse"
            aria-label={collapsed ? 'Seitenleiste ausklappen' : 'Seitenleiste einklappen'}
            title={collapsed ? 'Seitenleiste ausklappen (Strg B)' : 'Seitenleiste einklappen (Strg B)'}
            aria-expanded={!collapsed}
            onClick={toggleCollapsed}
          >
            <IconSidebar size={18} />
          </button>
          <button type="button" className="icon-btn mobile-only" aria-label="Menü schließen" onClick={close}>
            <IconClose />
          </button>
        </div>
        <div className="sidebar-new-wrap">
          <button
            type="button"
            className="new-deck-btn"
            title="Neu erstellen"
            aria-expanded={newMenu}
            aria-haspopup="menu"
            onClick={() => setNewMenu((v) => !v)}
          >
            <span className="plus">
              <IconPlus size={16} />
            </span>
            <span className="nav-text">{t('nav.new')}</span>
            {!collapsed && <IconChevronDown size={14} className="sidebar-new-chev" />}
          </button>
          {newMenu && (
            <div className="add-menu sidebar-new-menu" role="menu">
              <button type="button" role="menuitem" className="nav-c2" onClick={() => (setNewMenu(false), close(), setNewDeck(true))}>
                <IconCards size={15} /> Neues Deck
              </button>
              <button type="button" role="menuitem" className="nav-c4" onClick={() => (setNewMenu(false), close(), navigate('/homework?new=1'))}>
                <IconDoc size={15} /> Neue Hausaufgabe
              </button>
              <button type="button" role="menuitem" className="nav-c5" onClick={() => (setNewMenu(false), close(), navigate('/library?newCourse=1'))}>
                <IconFolder size={15} /> Neues Fach / Modul
              </button>
              <button type="button" role="menuitem" className="nav-c3" onClick={() => (setNewMenu(false), close(), navigate('/skills?tab=discover'))}>
                <IconSparkle size={15} /> Neuer Skill
              </button>
              <div className="cards-menu-sep" />
              <button type="button" role="menuitem" className="nav-c1" onClick={() => (setNewMenu(false), close(), setCapture('todo'))}>
                <IconPlus size={15} /> Schnell erfassen <kbd>Strg⇧N</kbd>
              </button>
            </div>
          )}
        </div>
        <button type="button" className="search-btn" onClick={() => setSearch(true)} title="Karten, Decks und Kurse durchsuchen">
          <IconSearch size={16} />
          <span className="nav-text">{t('nav.search')}</span>
          <kbd>Strg K</kbd>
        </button>
        <div className="nav-main">
          <NavLink to="/dashboard" title={t('nav.start')} className={({ isActive }) => `nav-link nav-c1 ${isActive ? 'active' : ''}`}>
            <IconHome /> <span className="nav-text">{t('nav.start')}</span>
          </NavLink>
          <NavLink to="/library" end title={t('nav.library')} className={({ isActive }) => `nav-link nav-c2 ${isActive ? 'active' : ''}`}>
            <IconLibrary /> <span className="nav-text">{t('nav.library')}</span>
          </NavLink>
          <NavLink to="/skills" title={t('nav.skills')} className={({ isActive }) => `nav-link nav-c3 ${isActive ? 'active' : ''}`}>
            <IconPractice /> <span className="nav-text">{t('nav.skills')}</span>
          </NavLink>
          <SidebarToolbar onNavigate={close} />
          <NavLink to="/stats" title={t('nav.stats')} className={({ isActive }) => `nav-link nav-c5 ${isActive ? 'active' : ''}`}>
            <IconChart /> <span className="nav-text">{t('nav.stats')}</span>
          </NavLink>
          <NavLink to="/settings" title={t('nav.settings')} className={({ isActive }) => `nav-link nav-c6 ${isActive ? 'active' : ''}`}>
            <IconSettings /> <span className="nav-text">{t('nav.settings')}</span>
          </NavLink>
        </div>
        <MiniPlayer onNavigate={close} />
        <span className="grow sidebar-spacer" />
        <JobsIndicator />
        {!isDesktop && <InstallButton />}
        <div className="sidebar-util-row">
          <SaveState />
          <div className="sidebar-util-btns">
            <button
              type="button"
              className="icon-btn sm"
              aria-label={isDarkNow ? 'Helles Design aktivieren' : 'Dunkles Design aktivieren'}
              title={isDarkNow ? 'Helles Design aktivieren' : 'Dunkles Design aktivieren'}
              onClick={toggleTheme}
            >
              {isDarkNow ? <IconSun size={15} /> : <IconMoon size={15} />}
            </button>
            <button
              type="button"
              className="icon-btn sm"
              aria-label="Tastenkürzel anzeigen (?)"
              title="Tastenkürzel (?)"
              onClick={() => setShortcutsOpen(true)}
            >
              <IconHelp size={15} />
            </button>
          </div>
        </div>
        <Link
          to="/settings#ki"
          title={
            provider === 'local'
              ? `Lokale KI aktiv (${model || 'GGUF'})`
              : connected && ready
                ? t('nav.aiConnected')
                : 'Lokal nutzbar – KI optional in den Einstellungen aktivieren'
          }
          className={`ai-status ${connected ? 'ok' : ''}`}
        >
          <IconKey size={16} />
          <span>
            <b>{provider === 'local' ? 'Lokale KI aktiv' : connected && ready ? t('nav.aiConnected') : t('nav.offlineReady')}</b>
            <small>
              {provider === 'local'
                ? `Lokal · ${model || 'GGUF'}`
                : connected && ready
                  ? PROVIDERS[provider].short + (SECOND_MODEL && chatSeparate ? ` · Chat: ${PROVIDERS[chatProvider].short}` : '')
                  : 'KI optional (Key hinterlegen)'}
            </small>
          </span>
        </Link>
      </nav>
      {open && <div className="sidebar-backdrop" onClick={close} />}
      {newDeck && <NewDeckModal onClose={() => setNewDeck(false)} onAi={(courseId) => setAiCourse(courseId)} />}
      {aiCourse && <CreateWithAI courseId={aiCourse} onClose={() => setAiCourse(null)} onBack={() => (setAiCourse(null), setNewDeck(true))} />}
      {search && (
        <SearchPalette
          onClose={() => setSearch(false)}
          onNewDeck={() => setNewDeck(true)}
          onQuickCapture={() => setCapture('todo')}
          onToggleSidebar={toggleCollapsed}
        />
      )}
      {capture && <QuickCaptureModal initialKind={capture} onClose={() => setCapture(null)} />}
      {shortcutsOpen && (
        <Modal
          title="Tastenkürzel"
          onClose={() => setShortcutsOpen(false)}
          footer={
            <>
              <Link to="/settings#shortcuts" className="btn ghost sm" onClick={() => setShortcutsOpen(false)}>
                Alle Einstellungen ›
              </Link>
              <button type="button" className="btn primary sm" onClick={() => setShortcutsOpen(false)}>
                Fertig
              </button>
            </>
          }
        >
          <div className="shortcuts-modal-body">
            <div className="shortcuts-group">
              <b>Global</b>
              <div className="shortcuts-list">
                <div className="shortcut-item"><kbd>Strg K</kbd><span>Suche &amp; Schnellaktionen</span></div>
                <div className="shortcut-item"><kbd>/</kbd><span>Suche öffnen</span></div>
                <div className="shortcut-item"><kbd>Strg B</kbd><span>Seitenleiste ein-/ausklappen</span></div>
                <div className="shortcut-item"><kbd>Strg ⇧ N</kbd><span>Schnell erfassen (To-do / Karte)</span></div>
                <div className="shortcut-item"><kbd>?</kbd><span>Diese Übersicht öffnen/schließen</span></div>
              </div>
            </div>
            <div className="shortcuts-group">
              <b>Lernen &amp; Lektionen</b>
              <div className="shortcuts-list">
                <div className="shortcut-item"><kbd>1 – 4</kbd><span>Antwort wählen oder bewerten</span></div>
                <div className="shortcut-item"><kbd>Enter</kbd><span>Prüfen / Weiter</span></div>
                <div className="shortcut-item"><kbd>← / →</kbd><span>Schritt zurück / vor</span></div>
                <div className="shortcut-item"><kbd>Leertaste</kbd><span>Karte umdrehen</span></div>
                <div className="shortcut-item"><kbd>F</kbd><span>Zen-Modus umschalten</span></div>
                <div className="shortcut-item"><kbd>Z</kbd><span>Letzte Bewertung rückgängig</span></div>
              </div>
            </div>
          </div>
        </Modal>
      )}
      <PipTip area={areaOf(pathname)} />
      <Tour />
      {phone && <MiniPlayer phone />}
      {phone && <PhoneNav onNewDeck={() => setNewDeck(true)} onQuickCapture={(k) => setCapture(k)} />}
      <ToolWindows />
      <main id="main-content" tabIndex={-1} className="app-main" data-area={areaOf(pathname)}>
        <FocusBar />
        {isAndroid ? <ApkUpdateNotice /> : <UpdateNotice />}
        <MasterySnapshots />
        <ErrorBoundary key={pathname} inline>
          {children}
        </ErrorBoundary>
      </main>
    </div>
  );
}
