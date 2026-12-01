import { useState, type FormEvent, type ReactElement } from 'react';
import {
  IconCalendar,
  IconChart,
  IconCheck,
  IconChecklist,
  IconChevron,
  IconCode,
  IconGrid,
  IconHeadphones,
  IconHeart,
  IconImage,
  IconMindmap,
  IconMusic,
  IconNote,
  IconPause,
  IconPlay,
  IconPlus,
  IconPopout,
  IconSearch,
  IconSparkle,
  IconStar,
  IconStarLine,
  IconTarget,
  IconTimer,
} from '../Icons';
import { PRESETS, mixLabel, pauseAll, playMix, resumeAll, useAmbient } from '../../lib/ambient';
import { fmtClock, pomodoro, usePomodoro } from '../../lib/pomodoro';
import { remaining } from '../../lib/pomodoroRule';
import { addTodo, toggleTodo, useStore } from '../../lib/store';
import { parseQuickTodo, sortTodos } from '../../lib/todos';
import { toolWindows, type ToolWindowId } from '../../lib/toolWindows';
import { DAY, dayKey } from '../../lib/util';

export type ToolId =
  | 'todos'
  | 'plan'
  | 'exams'
  | 'pomodoro'
  | 'sounds'
  | 'notes'
  | 'breath'
  | 'visuals'
  | 'models3d'
  | 'code'
  | 'logic'
  | 'calc'
  | 'labs'
  | 'periodic'
  | 'piano';

export type Tab = 'hub' | ToolId;
export type TabGroup = 'plan' | 'focus' | 'stem' | 'creative';

export type ToolTabDef = {
  id: ToolId;
  group: TabGroup;
  label: string;
  desc: string;
  keywords: string;
  popupId?: ToolWindowId;
  icon: (p: { size?: number }) => ReactElement;
};

export const TOOL_TABS: ToolTabDef[] = [
  { id: 'todos', group: 'plan', label: 'To-do-Liste', desc: 'Aufgaben nach Fälligkeit, Priorität & Lernplan abhaken.', keywords: 'aufgaben liste check', popupId: 'todos', icon: IconChecklist },
  { id: 'plan', group: 'plan', label: 'Arbeitsplanung', desc: 'Wochen- & Tagesplan passend zu Energie und Modulen.', keywords: 'zeitplan woche plan', icon: IconSparkle },
  { id: 'exams', group: 'plan', label: 'Prüfungen', desc: 'Klausurtermine, Countdowns und Lernziele im Blick.', keywords: 'kalender klausur termin', icon: IconCalendar },
  { id: 'pomodoro', group: 'focus', label: 'Pomodoro-Timer', desc: 'Fokusrunden mit automatischen Pausen & Lernzeit.', keywords: 'timer uhr fokus pause', popupId: 'pomodoro', icon: IconTimer },
  { id: 'sounds', group: 'focus', label: 'Klänge', desc: 'Ambient-Mixes aus Natur, Bibliothek & Lo-Fi offline.', keywords: 'musik regen lofi ambient audio', popupId: 'sounds', icon: IconHeadphones },
  { id: 'notes', group: 'focus', label: 'Notizblock', desc: 'Schnelle Notizen und Skizzen parallel zum Lernen.', keywords: 'notizen schreiben skizze', popupId: 'notes', icon: IconNote },
  { id: 'breath', group: 'focus', label: 'Atem-Reset', desc: '4-7-8 & Box-Breathing für ruhigen Fokus.', keywords: 'entspannen pause atmen', icon: IconHeart },
  { id: 'code', group: 'stem', label: 'Code-Spielwiese', desc: 'Python, JavaScript, SQL & Java offline ausführen.', keywords: 'java python javascript sql programmieren', icon: IconCode },
  { id: 'logic', group: 'stem', label: 'Logik-Labor', desc: 'Logikgatter, Wahrheitstabellen & CPU-Simulator.', keywords: 'logisim gatter and or xor cpu alu schaltung digitaltechnik computer', popupId: 'logic', icon: IconGrid },
  { id: 'calc', group: 'stem', label: 'Rechner', desc: 'Wissenschaftlicher Rechner mit Formeln & Einheiten.', keywords: 'taschenrechner formel mathe', popupId: 'calc', icon: IconTarget },
  { id: 'labs', group: 'stem', label: 'Mathe-Labore', desc: 'Interaktive Graphen, Statistik & Simulationen.', keywords: 'simulation graphen statistik funktionen', icon: IconChart },
  { id: 'periodic', group: 'stem', label: 'Periodensystem', desc: 'Alle 118 Elemente mit Datenblatt & Schalenmodell.', keywords: 'chemie elemente pse', icon: IconGrid },
  { id: 'visuals', group: 'creative', label: 'Grafiken', desc: 'Animierte Diagramme & interaktive Lernmodelle.', keywords: 'diagramme bilder vorlagen', icon: IconImage },
  { id: 'models3d', group: 'creative', label: '3D-Modelle', desc: 'DNA, Moleküle, Anatomie & Vektoren in 3D.', keywords: 'dna herz molekül 3d anatomie', icon: IconMindmap },
  { id: 'piano', group: 'creative', label: 'Klavier', desc: 'Studio-Klaviatur mit Akkorden, Tonleitern & Takt.', keywords: 'musik klaviatur akkorde tonleiter', icon: IconMusic },
];

export const TOOL_GROUPS: { id: TabGroup; label: string }[] = [
  { id: 'plan', label: 'Planen' },
  { id: 'focus', label: 'Fokus' },
  { id: 'stem', label: 'MINT & Code' },
  { id: 'creative', label: 'Visuell & Kreativ' },
];

type Props = {
  badges: Partial<Record<ToolId, string>>;
  pinnedIds: ToolId[];
  onTogglePin: (id: ToolId) => void;
  onSelect: (id: ToolId) => void;
};

/**
 * Bento-Dashboard landing view for Merkora Tools:
 * live interactive widgets (Pomodoro, To-dos, Klänge, Prüfungen), pinned strip, search, and categorized bento grid.
 */
export function ToolsBentoHub({ badges, pinnedIds, onTogglePin, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | TabGroup>('all');
  const [todoDraft, setTodoDraft] = useState('');

  const data = useStore((s) => s.data);
  const pomo = usePomodoro();
  const amb = useAmbient();

  const now = Date.now();
  const today = dayKey(now);
  const pinnedSet = new Set<ToolId>(pinnedIds);
  const pinnedTabs = pinnedIds.map((id) => TOOL_TABS.find((t) => t.id === id)).filter((t): t is ToolTabDef => Boolean(t));

  const allOpenTodos = sortTodos((data.todos ?? []).filter((t) => !t.doneAt));
  const dueTodayTodos = allOpenTodos.filter((t) => t.due && t.due <= today);
  const shownTodos = (dueTodayTodos.length ? dueTodayTodos : allOpenTodos).slice(0, 3);

  const upcomingExam = (() => {
    const list = (data.exams ?? [])
      .map((e) => ({
        exam: e,
        days: Math.ceil((new Date(e.date + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) / DAY),
      }))
      .filter((x) => x.days >= 0)
      .sort((a, b) => a.days - b.days);
    return list[0] ?? null;
  })();

  const soundCount = Object.keys(amb.playing).length;
  const activeMixText = soundCount > 0 ? mixLabel(amb.playing) : '';

  const q = query.trim().toLowerCase();
  const matches = (t: ToolTabDef) => !q || t.label.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.keywords.includes(q);
  const visibleGroups = TOOL_GROUPS.filter((g) => groupFilter === 'all' || groupFilter === g.id);
  const showBentoWidgets = !q && groupFilter === 'all';

  const handleAddTodo = (e: FormEvent) => {
    e.preventDefault();
    const raw = todoDraft.trim();
    if (!raw) return;
    const parsed = parseQuickTodo(raw, data.decks ?? [], Date.now());
    addTodo({
      text: parsed.text || raw,
      due: parsed.due ?? today,
      ...(parsed.time ? { time: parsed.time } : {}),
      ...(parsed.priority ? { priority: parsed.priority } : {}),
      ...(parsed.deckId ? { deckId: parsed.deckId } : {}),
      ...(parsed.minutes ? { minutes: parsed.minutes } : {}),
      ...(parsed.repeat ? { repeat: parsed.repeat } : {}),
    });
    setTodoDraft('');
  };

  return (
    <div className="tools-bento">
      <header className="tools-bento-head">
        <div className="tools-bento-title">
          <h1>Merkora Tools</h1>
          <p className="muted small">Ruhiger Offline-Arbeitsbereich für Fokus, Planung &amp; MINT-Werkzeuge.</p>
        </div>

        <div className="tools-bento-controls">
          <div className="tools-bento-search">
            <IconSearch size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tool suchen …"
              aria-label="Merkora Tools durchsuchen"
            />
            {query && (
              <button type="button" className="tools-search-clear" aria-label="Suche leeren" onClick={() => setQuery('')}>
                ×
              </button>
            )}
          </div>

          <div className="tools-bento-chips" role="tablist" aria-label="Kategorie filtern">
            <button type="button" role="tab" aria-selected={groupFilter === 'all'} className={`chip${groupFilter === 'all' ? ' on' : ''}`} onClick={() => setGroupFilter('all')}>
              Alle ({TOOL_TABS.length})
            </button>
            {TOOL_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={groupFilter === g.id}
                className={`chip${groupFilter === g.id ? ' on' : ''}`}
                onClick={() => setGroupFilter(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {showBentoWidgets && (
        <section className="tools-bento-widgets" aria-label="Live-Widgets">
          {/* Pomodoro Live Widget */}
          <article className="tools-widget mode-pomodoro">
            <div className="tools-widget-head">
              <button type="button" className="tools-widget-title-btn" onClick={() => onSelect('pomodoro')}>
                <span className="tools-widget-ico" aria-hidden="true">
                  <IconTimer size={16} />
                </span>
                <span>
                  <b>Pomodoro</b>
                  <small>{pomo.phase === 'work' ? 'Fokusphase' : pomo.longBreak ? 'Lange Pause' : 'Pause'} · {pomo.rounds} Runden</small>
                </span>
              </button>
              <button
                type="button"
                className="tools-card-act"
                title="Pomodoro als schwebendes Popup öffnen"
                aria-label="Pomodoro als Popup öffnen"
                onClick={() => toolWindows.toggle('pomodoro')}
              >
                <IconPopout size={14} />
              </button>
            </div>

            <div className="tools-widget-pomo-main">
              <span className="tools-widget-clock">{fmtClock(remaining(pomo, now))}</span>
              <button
                type="button"
                className={`btn sm ${pomo.running ? 'outline' : 'primary'}`}
                onClick={() => (pomo.running ? pomodoro.pause() : pomodoro.start())}
              >
                {pomo.running ? <IconPause size={14} /> : <IconPlay size={14} />}
                {pomo.running ? 'Pause' : 'Start'}
              </button>
            </div>
          </article>

          {/* To-dos Live Widget */}
          <article className="tools-widget tools-widget-wide mode-todos">
            <div className="tools-widget-head">
              <button type="button" className="tools-widget-title-btn" onClick={() => onSelect('todos')}>
                <span className="tools-widget-ico" aria-hidden="true">
                  <IconChecklist size={16} />
                </span>
                <span>
                  <b>To-dos heute</b>
                  <small>
                    {dueTodayTodos.length > 0
                      ? `${dueTodayTodos.length} heute fällig`
                      : allOpenTodos.length > 0
                        ? `${allOpenTodos.length} offen`
                        : 'Alles erledigt'}
                  </small>
                </span>
              </button>
              <div className="tools-widget-head-acts">
                <button
                  type="button"
                  className="tools-card-act"
                  title="To-do-Liste als schwebendes Popup öffnen"
                  aria-label="To-do-Liste als Popup öffnen"
                  onClick={() => toolWindows.toggle('todos')}
                >
                  <IconPopout size={14} />
                </button>
                <button type="button" className="btn ghost sm" onClick={() => onSelect('todos')}>
                  Alle <IconChevron size={14} />
                </button>
              </div>
            </div>

            {shownTodos.length > 0 ? (
              <ul className="tools-widget-todo-list">
                {shownTodos.map((t) => (
                  <li key={t.id} className="tools-widget-todo-item">
                    <button
                      type="button"
                      className="tools-widget-check"
                      aria-label={`„${t.text}“ abhaken`}
                      onClick={() => toggleTodo(t.id)}
                    >
                      <IconCheck size={12} />
                    </button>
                    <span className="tools-widget-todo-text">{t.text}</span>
                    {t.time && <small className="tools-widget-todo-meta">{t.time}</small>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted small tools-widget-empty">Keine offenen Aufgaben – starte ruhig oder füge direkt eine hinzu.</p>
            )}

            <form className="tools-widget-todo-add" onSubmit={handleAddTodo}>
              <input
                type="text"
                value={todoDraft}
                onChange={(e) => setTodoDraft(e.target.value)}
                placeholder="Schnell hinzufügen (z. B. Skript lesen 20min) …"
                aria-label="Neue Aufgabe schnell hinzufügen"
              />
              <button type="submit" className="btn sm primary" disabled={!todoDraft.trim()} aria-label="Aufgabe hinzufügen">
                <IconPlus size={14} />
              </button>
            </form>
          </article>

          {/* Ambient Sounds Live Widget */}
          <article className="tools-widget mode-sounds">
            <div className="tools-widget-head">
              <button type="button" className="tools-widget-title-btn" onClick={() => onSelect('sounds')}>
                <span className="tools-widget-ico" aria-hidden="true">
                  <IconHeadphones size={16} />
                </span>
                <span>
                  <b>Lern-Klänge</b>
                  <small>{soundCount > 0 ? (amb.paused ? 'Pausiert' : `${soundCount} aktiv`) : 'Offline-Soundscapes'}</small>
                </span>
              </button>
              <button
                type="button"
                className="tools-card-act"
                title="Klänge als schwebendes Popup öffnen"
                aria-label="Klänge als Popup öffnen"
                onClick={() => toolWindows.toggle('sounds')}
              >
                <IconPopout size={14} />
              </button>
            </div>

            {soundCount > 0 ? (
              <div className="tools-widget-sound-row">
                <span className="tools-widget-sound-mix" title={activeMixText}>
                  <span className={`tools-live-dot${!amb.paused ? ' live' : ''}`} aria-hidden="true" />
                  {activeMixText}
                </span>
                <button
                  type="button"
                  className="btn sm outline"
                  onClick={() => (amb.paused ? resumeAll() : pauseAll())}
                >
                  {amb.paused ? <IconPlay size={14} /> : <IconPause size={14} />}
                  {amb.paused ? 'Weiter' : 'Pause'}
                </button>
              </div>
            ) : (
              <div className="tools-widget-sound-presets">
                {PRESETS.slice(0, 2).map((pr) => (
                  <button key={pr.name} type="button" className="chip" onClick={() => playMix(pr.mix)}>
                    <IconPlay size={11} /> {pr.name}
                  </button>
                ))}
              </div>
            )}
          </article>

          {/* Next Exam Live Widget */}
          <article className="tools-widget mode-exams">
            <div className="tools-widget-head">
              <button type="button" className="tools-widget-title-btn" onClick={() => onSelect('exams')}>
                <span className="tools-widget-ico" aria-hidden="true">
                  <IconCalendar size={16} />
                </span>
                <span>
                  <b>Nächste Prüfung</b>
                  <small>{upcomingExam ? upcomingExam.exam.date : 'Prüfungskalender'}</small>
                </span>
              </button>
              <button type="button" className="btn ghost sm" onClick={() => onSelect('exams')}>
                Planer <IconChevron size={14} />
              </button>
            </div>

            {upcomingExam ? (
              <div className="tools-widget-exam">
                <span className="tools-widget-exam-days">
                  {upcomingExam.days === 0 ? 'Heute' : upcomingExam.days === 1 ? 'Morgen' : `in ${upcomingExam.days} T`}
                </span>
                <b className="tools-widget-exam-title">{upcomingExam.exam.title}</b>
              </div>
            ) : (
              <p className="muted small tools-widget-empty">Keine anstehende Prüfung eingetragen.</p>
            )}
          </article>
        </section>
      )}

      {showBentoWidgets && pinnedTabs.length > 0 && (
        <section className="tools-bento-pinned" aria-label="Angeheftete Werkzeuge">
          <span className="tools-bento-section-label">Angeheftet</span>
          <div className="tools-pinned-strip">
            {pinnedTabs.map((t) => (
              <div key={t.id} className={`tools-pinned-pill mode-${t.id}`}>
                <button type="button" className="tools-pinned-btn" onClick={() => onSelect(t.id)}>
                  <span className="tools-pinned-ico" aria-hidden="true">
                    <t.icon size={14} />
                  </span>
                  <span>{t.label}</span>
                  {badges[t.id] && <span className="tab-badge">{badges[t.id]}</span>}
                </button>
                <button
                  type="button"
                  className="tools-pinned-unpin"
                  title="Aus Favoriten lösen"
                  aria-label={`${t.label} aus Favoriten lösen`}
                  onClick={() => onTogglePin(t.id)}
                >
                  <IconStar size={12} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="tools-bento-groups">
        {visibleGroups.map((g) => {
          const items = TOOL_TABS.filter((t) => t.group === g.id && matches(t));
          if (!items.length) return null;
          return (
            <section key={g.id} className="tools-bento-section" aria-label={g.label}>
              <div className="tools-bento-section-head">
                <h2>{g.label}</h2>
                <span className="muted small">{items.length}</span>
              </div>
              <div className="tools-bento-grid">
                {items.map((t) => {
                  const pinned = pinnedSet.has(t.id);
                  const badge = badges[t.id];
                  return (
                    <div key={t.id} className={`tools-card mode-${t.id}`}>
                      <button type="button" className="tools-card-main" onClick={() => onSelect(t.id)}>
                        <div className="tools-card-top">
                          <span className="tools-card-ico" aria-hidden="true">
                            <t.icon size={19} />
                          </span>
                          {badge && (
                            <span className={`tab-badge${t.id === 'sounds' && !amb.paused ? ' live' : ''}`}>{badge}</span>
                          )}
                        </div>
                        <div className="tools-card-body">
                          <b>{t.label}</b>
                          <p>{t.desc}</p>
                        </div>
                      </button>

                      <div className="tools-card-acts">
                        {t.popupId && (
                          <button
                            type="button"
                            className="tools-card-act"
                            title={`${t.label} als schwebendes Popup öffnen`}
                            aria-label={`${t.label} als Popup öffnen`}
                            onClick={() => toolWindows.toggle(t.popupId!)}
                          >
                            <IconPopout size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          className={`tools-card-act${pinned ? ' pinned' : ''}`}
                          title={pinned ? 'Aus Favoriten lösen' : 'Oben anheften'}
                          aria-label={pinned ? `${t.label} lösen` : `${t.label} anheften`}
                          onClick={() => onTogglePin(t.id)}
                        >
                          {pinned ? <IconStar size={13} /> : <IconStarLine size={13} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {q && TOOL_TABS.every((t) => !matches(t)) && (
          <div className="panel tools-bento-empty">
            <p className="muted">Kein Werkzeug für „{query}“ gefunden.</p>
            <button type="button" className="btn outline sm" onClick={() => setQuery('')}>
              Suche zurücksetzen
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
