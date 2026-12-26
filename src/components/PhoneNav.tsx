import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  IconCalendar,
  IconCards,
  IconChart,
  IconCheck,
  IconChecklist,
  IconDoc,
  IconHome,
  IconKey,
  IconLibrary,
  IconMore,
  IconNote,
  IconPlanner,
  IconPlus,
  IconPractice,
  IconSettings,
  IconTarget,
  IconTimer,
  IconTools,
} from './Icons';
import { applyAiPreset, findMatchingPreset, useAiPresets } from '../lib/aiPresets';
import { useT } from '../lib/i18n';
import { setSettings, useStore } from '../lib/store';
import { normalizePalette, PALETTES, transitionThemeChange, useResolvedTheme } from '../lib/theme';
import { toolWindows } from '../lib/toolWindows';
import { Sheet } from './Sheet';
import type { CaptureKind } from './QuickCaptureModal';

const MAIN_TABS = ['/dashboard', '/library', '/skills'] as const;

/** Fixed 5-slot thumb bar for phones with FAB long-press, tab-bar swipe, Quick-Capture & Quick-Look/AI strip. */
export function PhoneNav({
  onNewDeck,
  onQuickCapture,
}: {
  onNewDeck: () => void;
  onQuickCapture: (kind: CaptureKind) => void;
}) {
  const { t, l, lang } = useT();
  const [more, setMore] = useState(false);
  const [quick, setQuick] = useState(false);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  const theme = useStore((s) => s.data.settings.theme ?? 'system');
  const resolvedTheme = useResolvedTheme();
  const activePalette = useStore((s) => normalizePalette(s.data.settings.palette));
  const fontScale = useStore((s) => s.data.settings.fontScale ?? 'normal');
  const provider = useStore((s) => s.data.settings.provider);
  const model = useStore((s) => s.data.settings.model);
  const baseUrl = useStore((s) => s.data.settings.baseUrl);
  const reasoningEffort = useStore((s) => s.data.settings.reasoningEffort);
  const claudeBatch = useStore((s) => s.data.settings.claudeBatch);
  const apiKey = useStore((s) => s.apiKey);

  const presets = useAiPresets();
  const activePreset = useMemo(
    () => findMatchingPreset(presets, { provider, model, baseUrl, reasoningEffort, claudeBatch, apiKey }),
    [presets, provider, model, baseUrl, reasoningEffort, claudeBatch, apiKey],
  );

  // FAB long-press state (hold central + button for instant Quick-Capture)
  const fabTimerRef = useRef<number | null>(null);
  const fabStartRef = useRef<{ x: number; y: number } | null>(null);
  const fabLongPressedRef = useRef(false);

  // Bottom-nav horizontal swipe state (swipe across .phone-nav to cycle main tabs)
  const navSwipeRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const navSwipedAtRef = useRef(0);

  useEffect(() => {
    return () => {
      if (fabTimerRef.current !== null) {
        window.clearTimeout(fabTimerRef.current);
        fabTimerRef.current = null;
      }
    };
  }, []);

  const tap = (ms = 10) => {
    try {
      navigator.vibrate?.(ms);
    } catch {
      /* ignore */
    }
  };
  const go = (to: string) => {
    tap();
    setMore(false);
    navigate(to);
  };
  const pickQuick = (k: CaptureKind) => {
    tap();
    setQuick(false);
    onQuickCapture(k);
  };

  const cancelFabHold = () => {
    if (fabTimerRef.current !== null) {
      window.clearTimeout(fabTimerRef.current);
      fabTimerRef.current = null;
    }
    fabStartRef.current = null;
  };

  const onFabPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cancelFabHold();
    fabLongPressedRef.current = false;
    fabStartRef.current = { x: e.clientX, y: e.clientY };
    fabTimerRef.current = window.setTimeout(() => {
      fabTimerRef.current = null;
      fabLongPressedRef.current = true;
      tap(22);
      setMore(false);
      setQuick(false);
      onQuickCapture('card');
    }, 460);
  };

  const onFabPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const start = fabStartRef.current;
    if (!start) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) {
      cancelFabHold();
    }
  };

  const onNavPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse') return;
    navSwipeRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };

  const onNavPointerUp = (e: ReactPointerEvent<HTMLElement>) => {
    const s = navSwipeRef.current;
    navSwipeRef.current = null;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.45) return;

    navSwipedAtRef.current = Date.now();
    cancelFabHold();
    const curIdx = pathname.startsWith('/library')
      ? 1
      : pathname.startsWith('/skills')
        ? 2
        : pathname.startsWith('/dashboard') || pathname === '/'
          ? 0
          : dx < 0
            ? 2
            : 0;
    const step = dx < 0 ? 1 : -1;
    const nextIdx = (curIdx + step + MAIN_TABS.length) % MAIN_TABS.length;
    tap(12);
    setMore(false);
    setQuick(false);
    navigate(MAIN_TABS[nextIdx]);
  };

  const onNavClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    if (Date.now() - navSwipedAtRef.current < 260) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const item = (to: string, icon: ReactNode, label: string, c: number, end = false) => (
    <NavLink to={to} end={end} className={({ isActive }) => `pn-item nav-c${c}` + (isActive ? ' on' : '')} onClick={() => tap()}>
      {icon}
      <span>{label}</span>
    </NavLink>
  );
  const plannerTab = new URLSearchParams(search).get('tab');
  const isPlannerGrades = pathname.startsWith('/planner') && plannerTab === 'grades';
  const isPlannerMain = pathname.startsWith('/planner') && !isPlannerGrades;
  const moreActive =
    more || ['/homework', '/tools', '/planner', '/calendar', '/todos', '/stats', '/settings'].some((p) => pathname.startsWith(p));

  const isDark = resolvedTheme === 'dark';

  return (
    <>
      <nav
        className="phone-nav"
        aria-label="Navigation"
        onPointerDown={onNavPointerDown}
        onPointerUp={onNavPointerUp}
        onPointerCancel={() => {
          navSwipeRef.current = null;
        }}
        onClickCapture={onNavClickCapture}
      >
        {item('/dashboard', <IconHome size={22} />, t('nav.start'), 1, true)}
        {item('/library', <IconLibrary size={22} />, t('nav.library'), 2)}
        <button
          type="button"
          className={'pn-item pn-fab nav-c1' + (quick ? ' on' : '')}
          aria-label={l('Schnell erfassen (gedrückt halten für Direkt-Karte)', 'Quick capture (hold for instant card)', 'Capture rapide (maintenir pour carte)')}
          aria-expanded={quick}
          onPointerDown={onFabPointerDown}
          onPointerMove={onFabPointerMove}
          onPointerUp={cancelFabHold}
          onPointerCancel={cancelFabHold}
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => {
            if (fabLongPressedRef.current) {
              fabLongPressedRef.current = false;
              return;
            }
            tap();
            setMore(false);
            setQuick((v) => !v);
          }}
        >
          <span className="pn-fab-circle">
            <IconPlus size={22} />
          </span>
        </button>
        {item('/skills', <IconPractice size={22} />, t('nav.skills'), 3)}
        <button
          type="button"
          className={'pn-item' + (moreActive ? ' on' : '')}
          aria-expanded={more}
          onClick={() => {
            tap();
            setQuick(false);
            setMore((v) => !v);
          }}
        >
          <IconMore size={22} />
          <span>{l('Mehr', 'More', 'Plus')}</span>
        </button>
      </nav>

      {quick && (
        <Sheet title={l('Schnell erfassen', 'Quick capture', 'Capture rapide')} onClose={() => setQuick(false)}>
          <div className="phone-quick-grid">
            <button type="button" className="phone-tile nav-c2" onClick={() => pickQuick('card')}>
              <IconCards size={24} />
              <b>{l('Neue Karte', 'New card', 'Nouvelle carte')}</b>
              <small>{l('Direkt ins Deck', 'Straight to deck', 'Dans un paquet')}</small>
            </button>
            <button type="button" className="phone-tile nav-c6" onClick={() => pickQuick('todo')}>
              <IconChecklist size={24} />
              <b>{l('Neues To-do', 'New to-do', 'Nouvelle tâche')}</b>
              <small>{l('Fällig & Prio', 'Due & priority', 'Échéance & prio')}</small>
            </button>
            <button type="button" className="phone-tile nav-c4" onClick={() => pickQuick('event')}>
              <IconCalendar size={24} />
              <b>{l('Termin / Prüfung', 'Event / Exam', 'Événement / Examen')}</b>
              <small>{l('Direkt in Kalender', 'Straight to calendar', 'Dans le calendrier')}</small>
            </button>
            <button type="button" className="phone-tile nav-c3" onClick={() => pickQuick('note')}>
              <IconNote size={24} />
              <b>{l('Schnellnotiz', 'Quick note', 'Note rapide')}</b>
              <small>{l('Notizblock & Kurse', 'Scratchpad & courses', 'Bloc-notes & cours')}</small>
            </button>
          </div>
          <div className="sheet-list" style={{ marginTop: 8 }}>
            <button type="button" onClick={() => (setQuick(false), onNewDeck())}>
              <IconLibrary size={20} /> {l('Neues Deck erstellen', 'Create new deck', 'Créer un paquet')}
            </button>
          </div>
        </Sheet>
      )}

      {more && (
        <Sheet title={l('Mehr', 'More', 'Plus')} onClose={() => setMore(false)}>
          <div className="phone-quick-strip" aria-label={l('Schnell-Look & KI-Preset', 'Quick look & AI preset', 'Apparence & IA')}>
            <div className="pqs-row">
              <div className="seg compact" role="radiogroup" aria-label={l('Farbschema', 'Theme', 'Thème')}>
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
                    aria-checked={theme === v}
                    className={theme === v ? 'on' : ''}
                    onClick={(e) => {
                      tap();
                      transitionThemeChange(() => setSettings({ theme: v }), e);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={'pqs-font-btn' + (fontScale === 'large' ? ' on' : '')}
                aria-pressed={fontScale === 'large'}
                aria-label={l('Schriftgröße umschalten', 'Toggle font size', 'Changer la taille de police')}
                title={fontScale === 'large' ? l('Große Schrift aktiv', 'Large text active', 'Grand texte actif') : l('Normale Schrift', 'Normal text', 'Texte normal')}
                onClick={() => {
                  tap();
                  setSettings({ fontScale: fontScale === 'large' ? 'normal' : 'large' });
                }}
              >
                {fontScale === 'large' ? 'Aa+' : 'Aa'}
              </button>
            </div>

            <div className="pqs-swatches" role="radiogroup" aria-label={l('Farbwelt wählen', 'Choose color palette', 'Choisir la palette')}>
              {PALETTES.map((p) => {
                const on = activePalette === p.id;
                const sw = isDark ? p.swatches.dark : p.swatches.light;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={p.label[lang]}
                    title={p.label[lang]}
                    className={'pqs-swatch' + (on ? ' on' : '')}
                    style={{ background: sw[0] }}
                    onClick={(e) => {
                      tap();
                      transitionThemeChange(() => setSettings({ palette: p.id }), e);
                    }}
                  >
                    {on && <IconCheck size={14} />}
                  </button>
                );
              })}
            </div>

            <div className="pqs-ai">
              <IconKey size={15} />
              {presets.length > 0 ? (
                <div className="pqs-ai-chips" role="radiogroup" aria-label={l('KI-Preset', 'AI Preset', 'Préréglage IA')}>
                  {presets.map((p) => {
                    const isOn = activePreset?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={isOn}
                        className={'pqs-ai-chip' + (isOn ? ' on' : '')}
                        onClick={() => {
                          tap();
                          applyAiPreset(p);
                        }}
                      >
                        {isOn && <IconCheck size={12} />}
                        <span>{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <button type="button" className="pqs-ai-chip" onClick={() => go('/settings#ki')}>
                  {provider === 'local'
                    ? l('Lokale KI aktiv', 'Local AI active', 'IA locale active')
                    : l('KI-Preset einrichten ›', 'Set up AI preset ›', 'Configurer l’IA ›')}
                </button>
              )}
            </div>
          </div>

          <div className="phone-more-grid">
            <button type="button" className={'phone-tile nav-c6' + (isPlannerMain ? ' on' : '')} onClick={() => go('/planner')}>
              <IconPlanner size={22} />
              <b>{l('Planer & Kalender', 'Planner & Calendar', 'Agenda & Calendrier')}</b>
            </button>
            <button type="button" className={'phone-tile nav-c5' + (pathname.startsWith('/homework') ? ' on' : '')} onClick={() => go('/homework')}>
              <IconDoc size={22} />
              <b>{l('Hausaufgaben', 'Homework', 'Devoirs')}</b>
            </button>
            <button type="button" className={'phone-tile nav-c4' + (pathname.startsWith('/tools') ? ' on' : '')} onClick={() => go('/tools')}>
              <IconTools size={22} />
              <b>{t('nav.tools')}</b>
            </button>
            <button type="button" className={'phone-tile nav-c5' + (pathname.startsWith('/stats') ? ' on' : '')} onClick={() => go('/stats')}>
              <IconChart size={22} />
              <b>{t('nav.stats')}</b>
            </button>
          </div>
          <div className="sheet-list" style={{ marginTop: 10 }}>
            <button type="button" onClick={() => (setMore(false), toolWindows.open('pomodoro'))}>
              <IconTimer size={20} /> {l('Pomodoro-Timer', 'Pomodoro Timer', 'Minuteur Pomodoro')}
            </button>
            <button type="button" className={isPlannerGrades ? 'on' : ''} onClick={() => go('/planner?tab=grades')}>
              <IconTarget size={20} /> {l('Notenrechner', 'Grade Calculator', 'Calculateur de notes')}
            </button>
            <button type="button" className={pathname.startsWith('/settings') ? 'on' : ''} onClick={() => go('/settings')}>
              <IconSettings size={20} /> {l('Einstellungen & Sync', 'Settings & Sync', 'Paramètres & Sync')}
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}
