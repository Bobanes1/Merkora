import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  IconCalendar,
  IconCards,
  IconChart,
  IconChecklist,
  IconDoc,
  IconHome,
  IconLibrary,
  IconMore,
  IconNote,
  IconPlus,
  IconPractice,
  IconSettings,
  IconTarget,
  IconTimer,
  IconTools,
} from './Icons';
import { useT } from '../lib/i18n';
import { toolWindows } from '../lib/toolWindows';
import { Sheet } from './Sheet';
import type { CaptureKind } from './QuickCaptureModal';

/** Fixed 5-slot thumb bar for phones with central Quick-Capture sheet & compact 2x2 Mehr grid. */
export function PhoneNav({
  onNewDeck,
  onQuickCapture,
}: {
  onNewDeck: () => void;
  onQuickCapture: (kind: CaptureKind) => void;
}) {
  const { t, l } = useT();
  const [more, setMore] = useState(false);
  const [quick, setQuick] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tap = () => {
    try {
      navigator.vibrate?.(10);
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
  const item = (to: string, icon: React.ReactNode, label: string, c: number, end = false) => (
    <NavLink to={to} end={end} className={({ isActive }) => `pn-item nav-c${c}` + (isActive ? ' on' : '')} onClick={tap}>
      {icon}
      <span>{label}</span>
    </NavLink>
  );
  const moreActive =
    more || ['/skills', '/tools', '/calendar', '/todos', '/stats', '/settings'].some((p) => pathname.startsWith(p));

  return (
    <>
      <nav className="phone-nav" aria-label="Navigation">
        {item('/dashboard', <IconHome size={22} />, t('nav.start'), 1, true)}
        {item('/library', <IconLibrary size={22} />, t('nav.library'), 2)}
        <button
          type="button"
          className={'pn-item pn-fab nav-c1' + (quick ? ' on' : '')}
          aria-label="Schnell erfassen"
          aria-expanded={quick}
          onClick={() => {
            tap();
            setMore(false);
            setQuick((v) => !v);
          }}
        >
          <span className="pn-fab-circle">
            <IconPlus size={22} />
          </span>
        </button>
        {item('/homework', <IconDoc size={22} />, l('Aufgaben', 'Homework', 'Devoirs'), 5)}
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
              <IconLibrary size={20} /> Neues Deck erstellen
            </button>
          </div>
        </Sheet>
      )}

      {more && (
        <Sheet title="Mehr" onClose={() => setMore(false)}>
          <div className="phone-more-grid">
            <button type="button" className={'phone-tile nav-c7' + (pathname.startsWith('/skills') ? ' on' : '')} onClick={() => go('/skills')}>
              <IconPractice size={22} />
              <b>Skills</b>
            </button>
            <button type="button" className={'phone-tile nav-c4' + (pathname.startsWith('/tools') ? ' on' : '')} onClick={() => go('/tools')}>
              <IconTools size={22} />
              <b>Tools</b>
            </button>
            <button type="button" className={'phone-tile nav-c5' + (pathname.startsWith('/planner') ? ' on' : '')} onClick={() => go('/planner?tab=calendar')}>
              <IconCalendar size={22} />
              <b>Kalender</b>
            </button>
            <button type="button" className={'phone-tile nav-c6' + (pathname.startsWith('/planner') ? ' on' : '')} onClick={() => go('/planner')}>
              <IconChecklist size={22} />
              <b>Planer &amp; To-dos</b>
            </button>
          </div>
          <div className="sheet-list" style={{ marginTop: 10 }}>
            <button type="button" onClick={() => (setMore(false), toolWindows.open('pomodoro'))}>
              <IconTimer size={20} /> Pomodoro-Timer
            </button>
            <button type="button" onClick={() => (setMore(false), toolWindows.open('calc'))}>
              <IconTarget size={20} /> Notenrechner
            </button>
            <button type="button" className={pathname.startsWith('/stats') ? 'on' : ''} onClick={() => go('/stats')}>
              <IconChart size={20} /> Statistik &amp; Aquarium
            </button>
            <button type="button" className={pathname.startsWith('/settings') ? 'on' : ''} onClick={() => go('/settings')}>
              <IconSettings size={20} /> Einstellungen &amp; Sync
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}
