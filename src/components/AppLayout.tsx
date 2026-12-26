import { Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PipTip } from './PipTip';
import { SelectionPipBar } from './SelectionPipBar';
import { MiniPlayer } from './MiniPlayer';
import { Tour } from './Tour';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { aiReady, PROVIDERS } from '../lib/ai';
import { applyAiPreset, findMatchingPreset, maskApiKey, presetSubtitle, useAiPresets } from '../lib/aiPresets';
import { isAndroid, isDesktop, setSettings, useStore } from '../lib/store';
import { inTauri, onGlobalQuickCapture, setGlobalShortcut } from '../lib/desktop';
import { useT } from '../lib/i18n';
import { EXPERIENCE_MODES, experienceSettingsPatch, normalizeExperienceMode } from '../lib/learnerProfile';
import { courseStyleOf } from '../lib/look';
import { normalizePalette, PALETTES, transitionThemeChange } from '../lib/theme';
import { useInteractiveCards } from '../lib/cardTilt';
import { SECOND_MODEL } from '../config';
import { CoverIconSvg } from './DeckCover';
import { Modal } from './Modal';
import { NewDeckModal } from './NewDeck';
import { PortalMenu } from './PortalMenu';
import { QuickCaptureModal, type CaptureKind } from './QuickCaptureModal';
import {
  IconCards,
  IconCheck,
  IconChecklist,
  IconChevron,
  IconChevronDown,
  IconClose,
  IconDoc,
  IconDownload,
  IconFolder,
  IconHeadphones,
  IconHome,
  IconHelp,
  IconKey,
  IconLibrary,
  IconMenu,
  IconNote,
  IconPalette,
  IconPlanner,
  IconSettings,
  IconSparkle,
  IconTarget,
  IconTimer,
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
import { fmtClock, usePomodoro, usePomodoroRunning } from '../lib/pomodoro';
import { remaining } from '../lib/pomodoroRule';
import { useAmbient } from '../lib/ambient';
import { toolWindows, useToolWindows, type ToolWindowId } from '../lib/toolWindows';
import { canGoBackNow, canGoForwardNow, useNavHistory } from '../lib/navHistory';
import { refreshLocalAiStatus, useLocalAiStore } from '../lib/localAiStore';
import { useSync } from '../lib/sync';
import { notify } from '../lib/undo';
import { useFocusTrap } from './useFocusTrap';

const LazyCreateWithAI = lazy(() => import('./CreateWithAI').then((m) => ({ default: m.CreateWithAI })));
const LazyToolWindows = lazy(() => import('./tools/ToolWindows').then((m) => ({ default: m.ToolWindows })));

function ToolWindowsHost() {
  const wins = useToolWindows();
  const anyOpen = Object.values(wins).some((w) => w.open);
  if (!anyOpen) return null;
  return (
    <Suspense fallback={null}>
      <LazyToolWindows />
    </Suspense>
  );
}

function SidebarQuickTools({ onOpen }: { onOpen: () => void }) {
  const { l } = useT();
  const wins = useToolWindows();
  const pomoRunning = usePomodoroRunning();
  const amb = useAmbient();
  const soundActive = Object.keys(amb.playing).length > 0 && !amb.paused;
  const items: { id: ToolWindowId; icon: ReactNode; label: string; live?: boolean }[] = [
    { id: 'pomodoro', icon: <IconTimer size={14} />, label: l('Pomodoro-Timer', 'Pomodoro Timer', 'Minuteur Pomodoro'), live: pomoRunning },
    { id: 'sounds', icon: <IconHeadphones size={14} />, label: l('Lern-Klänge', 'Study Sounds', 'Sons d’étude'), live: soundActive },
    { id: 'notes', icon: <IconNote size={14} />, label: l('Notizblock', 'Scratchpad', 'Bloc-notes') },
    { id: 'calc', icon: <IconTarget size={14} />, label: l('Rechner & Einheiten', 'Calculator & Units', 'Calculatrice') },
    { id: 'todos', icon: <IconChecklist size={14} />, label: l('To-do-Liste', 'To-do List', 'Tâches') },
  ];

  return (
    <div className="sidebar-quicktools" role="toolbar" aria-label={l('Quick-Tools', 'Quick tools', 'Outils rapides')}>
      {items.map((it) => {
        const isOpen = wins[it.id].open;
        return (
          <button
            key={it.id}
            type="button"
            className={`sidebar-qt-btn mode-${it.id}${isOpen ? ' on' : ''}`}
            aria-pressed={isOpen}
            aria-label={it.label}
            title={it.label}
            onClick={() => {
              onOpen();
              toolWindows.toggle(it.id);
            }}
          >
            {it.icon}
            {it.live && <span className="qt-live" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

/** „Merkora Tools“ in the sidebar: one plain entry; shows only a running Pomodoro timer. */
function SidebarToolbar({ onNavigate }: { onNavigate: () => void }) {
  const { l, t } = useT();
  const p = usePomodoro();
  const pomoClock = p.running ? fmtClock(remaining(p, Date.now())) : null;
  return (
    <NavLink to="/tools" onClick={onNavigate} title={t('nav.tools')} className={({ isActive }) => `nav-link nav-c-tools ${isActive ? 'active' : ''}`}>
      <IconTools /> <span className="grow nav-text">{t('nav.tools')}</span>
      {pomoClock && (
        <span className="pill-count pomo-pill" title={l('Pomodoro läuft', 'Pomodoro running', 'Pomodoro en cours')}>
          {pomoClock}
        </span>
      )}
    </NavLink>
  );
}

/** „Planer“ in the sidebar with open to-dos count where tasks actually live. */
function SidebarPlannerLink({ onNavigate }: { onNavigate: () => void }) {
  const { l, t } = useT();
  const openTodos = useStore((s) => (s.data.todos ?? []).filter((td) => !td.doneAt).length);
  return (
    <NavLink to="/planner" onClick={onNavigate} title={t('nav.planner')} className={({ isActive }) => `nav-link nav-c-planner ${isActive ? 'active' : ''}`}>
      <IconPlanner /> <span className="grow nav-text">{t('nav.planner')}</span>
      {openTodos > 0 && (
        <span className="pill-count soft" title={l(`${openTodos} offene To-dos`, `${openTodos} open to-dos`, `${openTodos} tâches ouvertes`)}>
          {openTodos}
        </span>
      )}
    </NavLink>
  );
}

/** Shows that the learning progress is saved automatically (and warns when Cloud Sync needs attention). */
function SaveState() {
  const { locale, l, t } = useT();
  const savedAt = useStore((s) => s.savedAt);
  const warning = useStore((s) => s.storageWarning);
  const { conf, status } = useSync();
  const prevSyncState = useRef(status.state);

  useEffect(() => {
    if (conf.provider && status.state === 'login' && prevSyncState.current !== 'login') {
      notify(
        l(
          'Cloud-Sync abgelaufen – bitte in den Einstellungen neu anmelden.',
          'Cloud sync expired – please sign in again in Settings.',
          'Synchronisation expirée – reconnectez-vous dans les paramètres.',
        ),
      );
    }
    prevSyncState.current = status.state;
  }, [conf.provider, status.state, l]);

  if (warning)
    return (
      <div className="save-state bad" role="alert">
        {warning}
      </div>
    );
  if (conf.provider && (status.state === 'login' || status.state === 'error')) {
    return (
      <Link to="/settings#daten" className="save-state bad" role="alert" title={status.text || undefined}>
        {status.state === 'login'
          ? l('Sync: Neu anmelden', 'Sync: Sign in again', 'Sync : Se reconnecter')
          : l('Sync fehlgeschlagen', 'Sync failed', 'Échec de synchro')}
      </Link>
    );
  }
  return (
    <div className="save-state" title={l('Merkora speichert deinen Lernstand automatisch – kurz nach jeder Änderung.', 'Merkora saves your progress automatically after every change.', 'Merkora enregistre vos progrès automatiquement.')}>
      <IconCheck size={13} /> {t('nav.saved')}
      {savedAt ? ` · ${new Date(savedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}` : ''}
    </div>
  );
}

const SIDEBAR_KEY = 'merkora.sidebarCollapsed';

const LIB_ICON_ANIM_OPTS: KeyframeAnimationOptions = {
  duration: 440,
  easing: 'ease-in-out',
  fill: 'both',
};

const LIB_ICON_TRACKS: readonly [string, Keyframe[]][] = [
  [
    '.ico-lib-b1',
    [
      { transform: 'translateX(0px)', opacity: 1, offset: 0 },
      { transform: 'translateX(0px)', opacity: 1, offset: 0.28 },
      { transform: 'translateX(-3.5px)', opacity: 0, offset: 0.5 },
      { transform: 'translateX(-3.5px)', opacity: 0, offset: 1 },
    ],
  ],
  [
    '.ico-lib-tilt',
    [
      { transform: 'translateX(0px)', opacity: 1, offset: 0 },
      { transform: 'translateX(0px)', opacity: 1, offset: 0.28 },
      { transform: 'translateX(3.5px)', opacity: 0, offset: 0.5 },
      { transform: 'translateX(3.5px)', opacity: 0, offset: 1 },
    ],
  ],
  [
    '.ico-lib-b2',
    [
      { transform: 'translate(0px, 0px) scaleX(1)', opacity: 1, offset: 0 },
      { transform: 'translate(0px, -3.5px) scaleX(1)', opacity: 1, offset: 0.3 },
      { transform: 'translate(-0.5px, 0px) scaleX(0.22)', opacity: 1, offset: 0.52 },
      { transform: 'translate(-0.5px, 0px) scaleX(0.12)', opacity: 0, offset: 0.6 },
      { transform: 'translate(-0.5px, 0px) scaleX(0.12)', opacity: 0, offset: 1 },
    ],
  ],
  [
    '.ico-lib-open',
    [
      { transform: 'scaleX(0.08)', opacity: 0, offset: 0 },
      { transform: 'scaleX(0.08)', opacity: 0, offset: 0.52 },
      { transform: 'scaleX(0.16)', opacity: 1, offset: 0.58 },
      { transform: 'scaleX(1.04)', opacity: 1, offset: 0.84 },
      { transform: 'scaleX(1)', opacity: 1, offset: 1 },
    ],
  ],
];

/** Which area a page belongs to (colour, background and header picture of the area). */
export function areaOf(pathname: string): string {
  if (pathname.startsWith('/library/') && pathname.split('/').filter(Boolean).length >= 4) return 'deck';
  for (const a of ['library', 'skills', 'tools', 'stats', 'settings']) if (pathname.startsWith('/' + a)) return a;
  return 'start';
}

export function AppLayout({ children }: { children: ReactNode }) {
  useInteractiveCards();
  const navigate = useNavigate();
  const { lang, l, t } = useT();
  const libAnimsRef = useRef<Animation[] | null>(null);
  useEffect(
    () => () => {
      libAnimsRef.current?.forEach((a) => a.cancel());
      libAnimsRef.current = null;
    },
    [],
  );
  const driveLibraryIcon = (link: HTMLElement, dir: 1 | -1) => {
    const motionOk =
      !document.documentElement.classList.contains('no-anim') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!motionOk) {
      libAnimsRef.current?.forEach((a) => a.cancel());
      libAnimsRef.current = null;
      return;
    }
    if (dir === 1) {
      if (libAnimsRef.current) {
        for (const a of libAnimsRef.current) {
          a.playbackRate = 1;
          a.play();
        }
        return;
      }
      const created: Animation[] = [];
      for (const [sel, frames] of LIB_ICON_TRACKS) {
        const el = link.querySelector<SVGElement>(sel);
        if (!el || typeof el.animate !== 'function') continue;
        created.push(el.animate(frames, LIB_ICON_ANIM_OPTS));
      }
      if (!created.length) return;
      libAnimsRef.current = created;
      created[0].onfinish = () => {
        if (created[0].playbackRate < 0 && libAnimsRef.current === created) {
          created.forEach((a) => a.cancel());
          libAnimsRef.current = null;
        }
      };
      return;
    }
    if (!libAnimsRef.current) return;
    for (const a of libAnimsRef.current) {
      if (typeof a.currentTime === 'number' && a.currentTime <= 0) {
        libAnimsRef.current.forEach((anim) => anim.cancel());
        libAnimsRef.current = null;
        return;
      }
    }
    for (const a of libAnimsRef.current) {
      a.playbackRate = -1;
      a.play();
    }
  };
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;
  const [newDeck, setNewDeck] = useState(false);
  const [newMenu, setNewMenu] = useState(false);
  const [lookMenu, setLookMenu] = useState(false);
  const [presetMenu, setPresetMenu] = useState(false);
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
  const { canGoBack, canGoForward } = useNavHistory();
  const localAi = useLocalAiStore();
  useEffect(() => {
    if (inTauri && !isAndroid) void refreshLocalAiStatus();
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.modal-backdrop') && openRef.current) {
        e.preventDefault();
        setOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement).tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement).isContentEditable;
      if (!typing && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key === 'ArrowLeft') {
        if (canGoBackNow()) {
          e.preventDefault();
          navigate(-1);
        }
      } else if (!typing && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key === 'ArrowRight') {
        if (canGoForwardNow()) {
          e.preventDefault();
          navigate(1);
        }
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'n' || e.key === 'N')) {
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
  const baseUrl = useStore((s) => s.data.settings.baseUrl);
  const reasoningEffort = useStore((s) => s.data.settings.reasoningEffort);
  const claudeBatch = useStore((s) => s.data.settings.claudeBatch);
  const theme = useStore((s) => s.data.settings.theme);
  const presets = useAiPresets();
  const activePreset = useMemo(
    () => findMatchingPreset(presets, { provider, model, baseUrl, reasoningEffort, claudeBatch, apiKey }),
    [presets, provider, model, baseUrl, reasoningEffort, claudeBatch, apiKey],
  );
  const isDarkNow =
    theme === 'dark' ||
    (theme !== 'light' && typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
    setNewMenu(false);
    setLookMenu(false);
    setPresetMenu(false);
    setFocus(false);
  }, [pathname]);
  const close = () => setOpen(false);
  const chatSeparate = useStore((s) => s.data.settings.chatSeparate);
  const chatProvider = useStore((s) => s.data.settings.chatProvider);
  const activePalette = useStore((s) => normalizePalette(s.data.settings.palette));
  const experienceMode = useStore((s) => normalizeExperienceMode(s.data.settings.experienceMode));
  const courses = useStore((s) => s.data.courses);
  const workspaces = useStore((s) => s.data.workspaces);
  const pinnedCourses = useMemo(
    () =>
      courses
        .filter((c) => c.pinned && !c.archived)
        .slice(0, 5)
        .map((c) => ({
          course: c,
          wsSlug: workspaces.find((w) => w.id === c.workspaceId)?.slug ?? 'ws',
        })),
    [courses, workspaces],
  );
  const ready = useStore((s) => aiReady(s));
  const connected = !!apiKey || provider === 'custom' || provider === 'local';
  const phone = usePhone();
  const sidebarRef = useRef<HTMLElement>(null);
  const [drawerMode, setDrawerMode] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 1023px)').matches
      : false,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setDrawerMode(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const drawerActive = drawerMode && !phone && open;
  const sidebarInert = (drawerMode || phone) && !open;
  useFocusTrap(sidebarRef, drawerActive, () => setOpen(false), {
    isTop: () => !document.querySelector('.modal-backdrop'),
  });
  useEffect(() => {
    const el = sidebarRef.current as (HTMLElement & { inert: boolean }) | null;
    if (!el) return;
    el.inert = sidebarInert;
    if (sidebarInert) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }, [sidebarInert]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {l('Zum Inhalt springen', 'Skip to content', 'Aller au contenu')}
      </a>
      {phone ? (
        <header className="mobile-bar phone-bar">
          <Logo className="small" />
          <div className="row-gap" style={{ gap: 4 }}>
            <button type="button" className="icon-btn" aria-label={l('Suchen', 'Search', 'Rechercher')} onClick={() => setSearch(true)}>
              <IconSearch size={22} />
            </button>
          </div>
        </header>
      ) : (
        <header className="mobile-bar">
          <button
            type="button"
            className="icon-btn"
            aria-label={l('Menü öffnen', 'Open menu', 'Ouvrir le menu')}
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <IconMenu size={22} />
          </button>
          <Logo className="small" />
          <span style={{ width: 36 }} aria-hidden="true" />
        </header>
      )}
      <nav
        ref={sidebarRef}
        className={`sidebar ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}
        aria-label={l('Hauptnavigation', 'Main navigation', 'Navigation principale')}
        aria-hidden={sidebarInert || undefined}
        role={drawerActive ? 'dialog' : undefined}
        aria-modal={drawerActive ? true : undefined}
        tabIndex={drawerActive ? -1 : undefined}
      >
        <div className="sidebar-top">
          <Logo className="small" />
          <div className="sidebar-top-actions">
            <div className="sidebar-hist-btns" role="group" aria-label={l('Seitenverlauf', 'Page history', 'Historique')}>
              <button
                type="button"
                className="icon-btn sm sidebar-hist-btn"
                disabled={!canGoBack}
                aria-label={l('Zurück (Alt ←)', 'Back (Alt ←)', 'Précédent (Alt ←)')}
                title={l('Zurück (Alt ←)', 'Back (Alt ←)', 'Précédent (Alt ←)')}
                onClick={() => navigate(-1)}
              >
                <IconChevron size={15} style={{ transform: 'rotate(180deg)' }} />
              </button>
              <button
                type="button"
                className="icon-btn sm sidebar-hist-btn"
                disabled={!canGoForward}
                aria-label={l('Vorwärts (Alt →)', 'Forward (Alt →)', 'Suivant (Alt →)')}
                title={l('Vorwärts (Alt →)', 'Forward (Alt →)', 'Suivant (Alt →)')}
                onClick={() => navigate(1)}
              >
                <IconChevron size={15} />
              </button>
            </div>
            <button
              type="button"
              className="icon-btn sidebar-collapse"
              aria-label={collapsed ? l('Seitenleiste ausklappen', 'Expand sidebar', 'Déplier la barre') : l('Seitenleiste einklappen', 'Collapse sidebar', 'Replier la barre')}
              title={collapsed ? l('Seitenleiste ausklappen (Strg B)', 'Expand sidebar (Ctrl B)', 'Déplier la barre (Ctrl B)') : l('Seitenleiste einklappen (Strg B)', 'Collapse sidebar (Ctrl B)', 'Replier la barre (Ctrl B)')}
              aria-expanded={!collapsed}
              onClick={toggleCollapsed}
            >
              <IconSidebar size={18} />
            </button>
            <button type="button" className="icon-btn mobile-only" aria-label={l('Menü schließen', 'Close menu', 'Fermer le menu')} onClick={close}>
              <IconClose />
            </button>
          </div>
        </div>
        <div className="sidebar-new-wrap">
          <button
            type="button"
            className="new-deck-btn"
            title={l('Neu erstellen', 'Create new', 'Créer')}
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
            <PortalMenu className="add-menu sidebar-new-menu" align="left" onClose={() => setNewMenu(false)}>
              <button type="button" role="menuitem" className="nav-c2" onClick={() => (setNewMenu(false), close(), setNewDeck(true))}>
                <IconCards size={15} /> {l('Neues Deck', 'New deck', 'Nouveau paquet')}
              </button>
              <button type="button" role="menuitem" className="nav-c4" onClick={() => (setNewMenu(false), close(), navigate('/homework?new=1'))}>
                <IconDoc size={15} /> {l('Neue Hausaufgabe', 'New homework', 'Nouveau devoir')}
              </button>
              <button type="button" role="menuitem" className="nav-c5" onClick={() => (setNewMenu(false), close(), navigate('/library?newCourse=1'))}>
                <IconFolder size={15} /> {l('Neues Fach / Modul', 'New course / module', 'Nouveau cours')}
              </button>
              <button type="button" role="menuitem" className="nav-c3" onClick={() => (setNewMenu(false), close(), navigate('/skills?tab=discover'))}>
                <IconSparkle size={15} /> {l('Neuer Skill', 'New skill', 'Nouvelle compétence')}
              </button>
              <div className="cards-menu-sep" />
              <button type="button" role="menuitem" className="nav-c1" onClick={() => (setNewMenu(false), close(), setCapture('todo'))}>
                <IconPlus size={15} /> {l('Schnell erfassen', 'Quick capture', 'Capture rapide')} <kbd>Strg⇧N</kbd>
              </button>
            </PortalMenu>
          )}
        </div>
        <button type="button" className="search-btn" onClick={() => setSearch(true)} title={l('Karten, Decks und Kurse durchsuchen', 'Search cards, decks & courses', 'Rechercher cartes, cours…')}>
          <IconSearch size={16} />
          <span className="nav-text">{t('nav.search')}</span>
          <kbd>Strg K</kbd>
        </button>
        <div className="nav-main">
          <NavLink to="/dashboard" title={t('nav.start')} className={({ isActive }) => `nav-link nav-c1 ${isActive ? 'active' : ''}`}>
            <IconHome /> <span className="nav-text">{t('nav.start')}</span>
          </NavLink>
          <NavLink
            to="/library"
            end
            title={t('nav.library')}
            className={({ isActive }) => `nav-link nav-c2 ${isActive ? 'active' : ''}`}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') driveLibraryIcon(e.currentTarget, 1);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') driveLibraryIcon(e.currentTarget, -1);
            }}
          >
            <IconLibrary /> <span className="nav-text">{t('nav.library')}</span>
          </NavLink>
          <NavLink to="/skills" title={t('nav.skills')} className={({ isActive }) => `nav-link nav-c3 ${isActive ? 'active' : ''}`}>
            <IconPractice /> <span className="nav-text">{t('nav.skills')}</span>
          </NavLink>
          <SidebarPlannerLink onNavigate={close} />
          <SidebarToolbar onNavigate={close} />
          <div className="nav-sep" role="separator" />
          <NavLink to="/stats" title={t('nav.stats')} className={({ isActive }) => `nav-link nav-c5 ${isActive ? 'active' : ''}`}>
            <IconChart /> <span className="nav-text">{t('nav.stats')}</span>
          </NavLink>
          <NavLink to="/settings" title={t('nav.settings')} className={({ isActive }) => `nav-link nav-c6 ${isActive ? 'active' : ''}`}>
            <IconSettings /> <span className="nav-text">{t('nav.settings')}</span>
          </NavLink>
        </div>
        {pinnedCourses.length > 0 && (
          <div className="sidebar-pinned" aria-label={l('Angeheftete Fächer', 'Pinned courses', 'Cours épinglés')}>
            <span className="sidebar-pinned-head">{l('Angeheftet', 'Pinned', 'Épinglés')}</span>
            {pinnedCourses.map(({ course, wsSlug }) => {
              const st = courseStyleOf(course);
              return (
                <NavLink
                  key={course.id}
                  to={`/library/${wsSlug}/${course.slug}`}
                  onClick={close}
                  title={course.name}
                  style={{ ['--acc' as string]: `var(--c${st.color})` }}
                  className={({ isActive }) => `sidebar-pin-link${isActive ? ' active' : ''}`}
                >
                  <span className="sidebar-pin-ico" aria-hidden="true">
                    <CoverIconSvg icon={st.icon} size={15} />
                  </span>
                  <span className="sidebar-pin-text">{course.name}</span>
                </NavLink>
              );
            })}
          </div>
        )}
        <MiniPlayer onNavigate={close} />
        <span className="grow sidebar-spacer" />
        {!isDesktop && <InstallButton />}
        <SidebarQuickTools onOpen={close} />
        <div className="sidebar-util-row">
          <SaveState />
          <div className="sidebar-util-btns" style={{ position: 'relative' }}>
            <button
              type="button"
              className="icon-btn sm"
              aria-label={l('Design & Farbwelt schnell anpassen', 'Quick look & color theme', 'Apparence rapide')}
              title={l('Design & Farbwelt', 'Quick look & theme', 'Apparence rapide')}
              aria-expanded={lookMenu}
              onClick={() => setLookMenu((v) => !v)}
            >
              <IconPalette size={15} />
            </button>
            {lookMenu && (
              <PortalMenu className="quick-look-pop" align="left" onClose={() => setLookMenu(false)}>
                <div className="quick-look-section">
                  <span className="quick-look-label">{l('Modus', 'Theme', 'Thème')}</span>
                  <div className="seg compact" role="radiogroup" style={{ margin: 0 }}>
                    {(
                      [
                        ['system', l('Auto', 'Auto', 'Auto')],
                        ['light', l('Hell', 'Light', 'Clair')],
                        ['dark', l('Dunkel', 'Dark', 'Sombre')],
                      ] as const
                    ).map(([v, label]) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={(theme ?? 'system') === v}
                        className={(theme ?? 'system') === v ? 'on' : ''}
                        onClick={(e) => transitionThemeChange(() => setSettings({ theme: v }), e)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="quick-look-section">
                  <span className="quick-look-label">{l('Farbwelt', 'Color world', 'Palette')}</span>
                  <div className="quick-look-swatches" role="radiogroup" aria-label={l('Farbwelt wählen', 'Choose palette', 'Choisir la palette')}>
                    {PALETTES.map((p) => {
                      const on = activePalette === p.id;
                      const sw = isDarkNow ? p.swatches.dark : p.swatches.light;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          title={p.label[lang]}
                          aria-label={p.label[lang]}
                          className={`quick-swatch${on ? ' on' : ''}`}
                          style={{ background: sw[0] }}
                          onClick={(e) => transitionThemeChange(() => setSettings({ palette: p.id }), e)}
                        >
                          {on && <IconCheck size={13} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="quick-look-section">
                  <span className="quick-look-label">{l('Stil', 'Style', 'Style')}</span>
                  <div className="seg compact cols-2" role="radiogroup" style={{ margin: 0 }}>
                    {EXPERIENCE_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="radio"
                        aria-checked={experienceMode === m.id}
                        className={experienceMode === m.id ? 'on' : ''}
                        onClick={() => setSettings(experienceSettingsPatch(m.id))}
                      >
                        {m.label[lang]}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => {
                    setLookMenu(false);
                    close();
                    navigate('/settings#darstellung');
                  }}
                >
                  {l('Alle Design- & Profil-Optionen ›', 'All appearance & profile options ›', 'Toutes les options ›')}
                </button>
              </PortalMenu>
            )}
            <button
              type="button"
              className="icon-btn sm sidebar-help-btn"
              aria-label={l('Tastenkürzel anzeigen (?)', 'Keyboard shortcuts (?)', 'Raccourcis clavier (?)')}
              title={l('Tastenkürzel (?)', 'Keyboard shortcuts (?)', 'Raccourcis (?)')}
              onClick={() => setShortcutsOpen(true)}
            >
              <IconHelp size={15} />
            </button>
          </div>
        </div>
        {(() => {
          const dlActive = inTauri && !isAndroid && !!localAi.busyId;
          const dlModel = dlActive
            ? localAi.status?.catalog.find((m) => m.id === localAi.busyId)?.label ?? localAi.busyId ?? 'GGUF'
            : '';
          const dlPct = Math.max(0, Math.min(100, Math.round((localAi.progress?.progress ?? 0) * 100)));
          const dlStage = localAi.progress?.stage;
          const dlSub = !dlActive
            ? ''
            : dlStage === 'engine'
              ? `${dlModel} · ${l('Engine laden …', 'Loading engine …', 'Moteur …')}`
              : dlStage === 'unpack'
                ? `${dlModel} · ${l('Entpacken …', 'Unpacking …', 'Extraction …')}`
                : dlStage === 'model' && (localAi.progress?.mbTotal ?? 0) > 0
                  ? `${dlModel} · ${Math.round(localAi.progress!.mbDone)} / ${Math.round(localAi.progress!.mbTotal)} MB`
                  : `${dlModel} · ${l('Startet …', 'Starting …', 'Démarrage …')}`;
          const statusTitle = dlActive
            ? `${l('Lokales KI-Modell lädt', 'Downloading local AI model', 'Téléchargement du modèle local')} (${dlPct} %): ${dlSub}`
            : activePreset
              ? `${l('KI-Preset', 'AI Preset', 'Préréglage IA')}: ${activePreset.name} (${presetSubtitle(activePreset)})`
              : provider === 'local'
                ? `${l('Lokale KI aktiv', 'Local AI active', 'IA locale active')} (${model || 'GGUF'})`
                : connected && ready
                  ? t('nav.aiConnected')
                  : l('Lokal nutzbar – KI optional in den Einstellungen aktivieren', 'Works offline – optionally enable AI in Settings', 'Hors ligne prêt – IA optionnelle');
          const statusBody = (
            <>
              {dlActive ? <IconDownload size={16} /> : <IconKey size={16} />}
              <span>
                <b>
                  {dlActive
                    ? l(`KI lädt (${dlPct} %)`, `Downloading AI (${dlPct}%)`, `IA (${dlPct} %)`)
                    : activePreset
                      ? activePreset.name
                      : provider === 'local'
                        ? l('Lokale KI aktiv', 'Local AI active', 'IA locale active')
                        : connected && ready
                          ? t('nav.aiConnected')
                          : t('nav.offlineReady')}
                </b>
                <small>
                  {dlActive
                    ? dlSub
                    : activePreset
                      ? presetSubtitle(activePreset)
                      : provider === 'local'
                        ? `${l('Lokal', 'Local', 'Local')} · ${model || 'GGUF'}`
                        : connected && ready
                          ? PROVIDERS[provider].short + (SECOND_MODEL && chatSeparate ? ` · Chat: ${PROVIDERS[chatProvider].short}` : '')
                          : l('KI optional (einrichten)', 'AI optional (set up)', 'IA optionnelle (configurer)')}
                </small>
                {dlActive && (
                  <i className="ai-dl-bar" aria-hidden="true">
                    <i style={{ width: `${Math.max(4, dlPct)}%` }} />
                  </i>
                )}
              </span>
            </>
          );
          if (!dlActive && presets.length > 0) {
            return (
              <div className="ai-status-wrap">
                <button
                  type="button"
                  title={statusTitle}
                  aria-label={statusTitle}
                  aria-expanded={presetMenu}
                  aria-haspopup="menu"
                  className={`ai-status switchable${connected ? ' ok' : ''}`}
                  onClick={() => setPresetMenu((v) => !v)}
                >
                  {statusBody}
                  <IconChevronDown size={14} className="ai-status-caret" />
                </button>
                {presetMenu && (
                  <PortalMenu className="ai-preset-pop" align="left" preferAbove onClose={() => setPresetMenu(false)}>
                    <div className="ai-preset-pop-head">{l('KI-Preset wechseln', 'Switch AI preset', 'Changer de préréglage IA')}</div>
                    <div className="ai-preset-pop-list">
                      {presets.map((p) => {
                        const isOn = activePreset?.id === p.id;
                        const masked = p.provider === 'local' ? '' : maskApiKey(p.apiKey);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isOn}
                            className={`ai-preset-pop-item${isOn ? ' on' : ''}`}
                            onClick={() => {
                              applyAiPreset(p);
                              setPresetMenu(false);
                              notify(l(`KI-Preset: ${p.name}`, `AI preset: ${p.name}`, `Préréglage IA : ${p.name}`));
                            }}
                          >
                            <span className="ai-preset-pop-check" aria-hidden="true">
                              {isOn && <IconCheck size={13} />}
                            </span>
                            <span className="ai-preset-pop-text">
                              <b>{p.name}</b>
                              <small>
                                {presetSubtitle(p)}
                                {masked ? ` · ${masked}` : ''}
                              </small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="ai-preset-pop-foot">
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => {
                          setPresetMenu(false);
                          close();
                          navigate('/settings#ki');
                        }}
                      >
                        {l('Presets & KI verwalten ›', 'Manage presets & AI ›', 'Gérer les préréglages ›')}
                      </button>
                    </div>
                  </PortalMenu>
                )}
              </div>
            );
          }
          return (
            <Link
              to="/settings#ki"
              title={statusTitle}
              className={`ai-status${dlActive ? ' downloading' : connected ? ' ok' : ''}`}
            >
              {statusBody}
            </Link>
          );
        })()}
        <JobsIndicator />
      </nav>
      {open && <div className="sidebar-backdrop" onClick={close} />}
      {newDeck && <NewDeckModal onClose={() => setNewDeck(false)} onAi={(courseId) => setAiCourse(courseId)} />}
      {aiCourse && (
        <Suspense fallback={null}>
          <LazyCreateWithAI courseId={aiCourse} onClose={() => setAiCourse(null)} onBack={() => (setAiCourse(null), setNewDeck(true))} />
        </Suspense>
      )}
      {search && (
        <SearchPalette
          onClose={() => setSearch(false)}
          onNewDeck={() => setNewDeck(true)}
          onQuickCapture={() => setCapture('todo')}
          onToggleSidebar={toggleCollapsed}
          onOpenShortcuts={() => setShortcutsOpen(true)}
        />
      )}
      {capture && <QuickCaptureModal initialKind={capture} onClose={() => setCapture(null)} />}
      {shortcutsOpen && (
        <Modal
          title={l('Tastenkürzel', 'Keyboard Shortcuts', 'Raccourcis clavier')}
          onClose={() => setShortcutsOpen(false)}
          footer={
            <>
              <Link to="/settings#shortcuts" className="btn ghost sm" onClick={() => setShortcutsOpen(false)}>
                {l('Alle Einstellungen ›', 'All settings ›', 'Tous les paramètres ›')}
              </Link>
              <button type="button" className="btn primary sm" onClick={() => setShortcutsOpen(false)}>
                {t('act.done')}
              </button>
            </>
          }
        >
          <div className="shortcuts-modal-body">
            <div className="shortcuts-group">
              <b>{l('Global', 'Global', 'Global')}</b>
              <div className="shortcuts-list">
                <div className="shortcut-item"><kbd>Strg K</kbd><span>{l('Suche & Schnellaktionen', 'Search & quick actions', 'Recherche & actions')}</span></div>
                <div className="shortcut-item"><kbd>/</kbd><span>{l('Suche öffnen', 'Open search', 'Ouvrir la recherche')}</span></div>
                <div className="shortcut-item"><kbd>Strg B</kbd><span>{l('Seitenleiste ein-/ausklappen', 'Toggle sidebar', 'Basculer la barre')}</span></div>
                <div className="shortcut-item"><kbd>Alt ← / →</kbd><span>{l('Vorherige / nächste Seite', 'Previous / next page', 'Page préc. / suiv.')}</span></div>
                <div className="shortcut-item"><kbd>Strg ⇧ N</kbd><span>{l('Schnell erfassen (To-do / Karte)', 'Quick capture (To-do / Card)', 'Capture rapide')}</span></div>
                <div className="shortcut-item"><kbd>?</kbd><span>{l('Diese Übersicht öffnen/schließen', 'Toggle this overview', 'Afficher/masquer cette aide')}</span></div>
              </div>
            </div>
            <div className="shortcuts-group">
              <b>{l('Lernen & Lektionen', 'Study & Lessons', 'Révision & Leçons')}</b>
              <div className="shortcuts-list">
                <div className="shortcut-item"><kbd>1 – 4</kbd><span>{l('Antwort wählen oder bewerten', 'Pick choice or rate card', 'Choisir ou noter')}</span></div>
                <div className="shortcut-item"><kbd>Enter</kbd><span>{l('Prüfen / Weiter', 'Check / Continue', 'Vérifier / Continuer')}</span></div>
                <div className="shortcut-item"><kbd>← / →</kbd><span>{l('Schritt zurück / vor', 'Previous / next step', 'Étape préc. / suiv.')}</span></div>
                <div className="shortcut-item"><kbd>{l('Leertaste', 'Space', 'Espace')}</kbd><span>{l('Karte umdrehen', 'Flip card', 'Retourner la carte')}</span></div>
                <div className="shortcut-item"><kbd>F</kbd><span>{l('Zen-Modus umschalten', 'Toggle Zen mode', 'Mode Zen')}</span></div>
                <div className="shortcut-item"><kbd>Z</kbd><span>{l('Letzte Bewertung rückgängig', 'Undo last rating', 'Annuler la note')}</span></div>
              </div>
            </div>
          </div>
        </Modal>
      )}
      <PipTip area={areaOf(pathname)} />
      <SelectionPipBar />
      <Tour />
      {phone && <MiniPlayer phone />}
      {phone && <PhoneNav onNewDeck={() => setNewDeck(true)} onQuickCapture={(k) => setCapture(k)} />}
      <ToolWindowsHost />
      <main id="main-content" tabIndex={-1} className="app-main" data-area={areaOf(pathname)}>
        <FocusBar />
        {isAndroid ? <ApkUpdateNotice /> : <UpdateNotice />}
        <MasterySnapshots />
        <ErrorBoundary key={pathname} inline>
          <Suspense
            fallback={
              <div className="page page-skel" aria-busy="true" aria-label="Inhalt wird geladen">
                <div className="skel-bar lg" />
                <div className="skel-bar md" />
                <div className="skel-grid">
                  <div className="skel-card" />
                  <div className="skel-card" />
                </div>
              </div>
            }
          >
            <div key={areaOf(pathname)} className="page-stage">
              {children}
            </div>
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}
