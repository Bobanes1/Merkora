import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { playUi } from '../lib/uiSound';
import { emitBurst } from '../lib/sparks';
import { DatePicker } from '../components/DatePicker';
import { TimePicker } from '../components/TimePicker';
import { Mascot } from '../components/Mascot';
import { Confetti } from '../components/Mascot';
import { Link, useSearchParams } from 'react-router-dom';
import { IconCalendar, IconCheck, IconChecklist, IconClock, IconClose, IconFlag, IconGrip, IconHash, IconPlay, IconPlus, IconPopout, IconPractice, IconRepeat, IconSearch, IconSparkle, IconTarget, IconTimer, IconTrash } from '../components/Icons';
import { slotFor } from '../lib/tasks';
import { isLeech } from '../lib/cardLinks';
import { pomodoro, usePomodoro, usePomodoroMeta } from '../lib/pomodoro';
import { addTodo, deckUrl, deleteTodo, reorderTodos, toggleTodo, updateTodo, useData } from '../lib/store';
import {
  dueText,
  groupMinutes,
  isInToday,
  nextDue,
  parseQuickTodo,
  plannedDays,
  PRIORITY_LABEL,
  REPEAT_LABEL,
  sortTodos,
  subtaskProgress,
  todoGroups,
  todoSuggestions,
  type Todo,
  type TodoPriority,
  type TodoRepeat,
} from '../lib/todos';
import { undoableAction } from '../lib/undo';
import { toolWindows } from '../lib/toolWindows';
import { DAY, dayKey, uid } from '../lib/util';
import { useT } from '../lib/i18n';

type View = 'today' | 'planned' | 'all' | 'done';
const VIEWS: [View, string][] = [
  ['today', 'Heute'],
  ['planned', 'Geplant'],
  ['all', 'Alle'],
  ['done', 'Erledigt'],
];

function parseTodoView(v: string | null): View | null {
  return v === 'today' || v === 'planned' || v === 'all' || v === 'done' ? v : null;
}

function viewForTodo(t: Todo, today: string): View {
  if (t.doneAt) return 'done';
  if (isInToday(t, today)) return 'today';
  return 'all';
}

function initialTodoView(all: Todo[], today: string, viewParam: string | null, todoParam: string | null): View {
  const explicit = parseTodoView(viewParam);
  if (explicit) return explicit;
  if (todoParam) {
    const match = all.find((x) => x.id === todoParam);
    if (match) return viewForTodo(match, today);
  }
  const hasToday = all.some((t) => isInToday(t, today));
  const hasOpen = all.some((t) => !t.doneAt);
  if (!hasToday && hasOpen) return 'all';
  return 'today';
}

/** The date of a to-do as a short word with its colour (overdue red, today green, tomorrow orange, later purple). */
function dueTone(due: string, today: string, tomorrow: string): string {
  return due < today ? 'overdue' : due === today ? 'today' : due === tomorrow ? 'tomorrow' : 'later';
}

/**
 * The plan from the Arbeitsplanung keeps going here: which step is running, and what's next once the timer is done.
 * Planned steps are today's (or overdue) open to-dos with a phase, in their order.
 */
function PlanNext({ todos, today, handedOver, onStart }: { todos: Todo[]; today: string; handedOver: number; onStart: (t: Todo) => void }) {
  const p = usePomodoro();
  const { activeTodoId } = usePomodoroMeta();
  const steps = sortTodos(todos.filter((t) => !t.doneAt && t.phase && t.due && t.due <= today));
  if (!steps.length) return null;
  const working = p.running && p.phase === 'work';
  const current = working ? steps.find((t) => t.id === activeTodoId) : undefined;
  const next = steps.find((t) => t.id !== current?.id);
  return (
    <div className="plan-next" role="status">
      <span className="grow">
        {handedOver > 0 && <small>Plan übernommen – {handedOver} Schritte in deiner Reihenfolge.</small>}
        {current ? (
          <>
            <b>Gerade dran: {current.text}</b>
            {next && <small>Danach: {next.text}</small>}
          </>
        ) : (
          <>
            <b>
              {p.running && p.phase === 'break' ? 'Pause – danach: ' : 'Nächster Schritt: '}
              {steps[0].text}
            </b>
            <small>
              {steps[0].time ? `geplant ${steps[0].time} · ` : ''}
              {steps[0].minutes ? `${steps[0].minutes} Min. · ` : ''}noch {steps.length} {steps.length === 1 ? 'Schritt' : 'Schritte'} im Plan
            </small>
          </>
        )}
      </span>
      {!current && (
        <button type="button" className="btn primary sm" onClick={() => onStart(steps[0])}>
          <IconPlay size={14} /> Starten
        </button>
      )}
    </div>
  );
}

/** The to-do list, in a calm list style: views, quick entry in the list, details in a side panel, keyboard, undo. */
export default function Todos({ embedded = false }: { embedded?: boolean }) {
  const data = useData();
  const { locale, l } = useT();
  const [params] = useSearchParams();
  const all = data.todos ?? [];
  const now = Date.now();
  const today = dayKey(now);
  const tomorrow = dayKey(now + DAY);
  const viewParam = params.get('view');
  const todoParam = params.get('todo');
  const [view, setView] = useState<View>(() => initialTodoView(all, today, viewParam, todoParam));
  const [search, setSearch] = useState('');
  const [deckFilter, setDeckFilter] = useState(params.get('deck') ?? '');
  const [prioFilter, setPrioFilter] = useState<'' | TodoPriority>('');
  const [filters, setFilters] = useState(!!params.get('deck'));
  const [open, setOpen] = useState<string | null>(() =>
    todoParam && all.some((t) => t.id === todoParam) ? todoParam : null,
  );

  const lastParamRef = useRef('');
  useEffect(() => {
    const key = `${viewParam ?? ''}|${todoParam ?? ''}`;
    if (lastParamRef.current === key) return;
    const explicit = parseTodoView(viewParam);
    const target = todoParam ? all.find((t) => t.id === todoParam) : undefined;
    if (todoParam && !target) return;
    lastParamRef.current = key;
    if (explicit) setView(explicit);
    if (target) {
      if (!explicit) setView(viewForTodo(target, today));
      setOpen(target.id);
    }
  }, [viewParam, todoParam, all, today]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [focus, setFocus] = useState(-1);
  const quickInputRef = useRef<HTMLInputElement>(null);
  const [quickDraft, setQuickDraft] = useState('');
  const [party, setParty] = useState(0);
  // a checked to-do stays a moment with its tick before it leaves the list
  const [leaving, setLeaving] = useState<Set<string>>(new Set());
  const [pickOpen, setPickOpen] = useState(false);
  const [pickQuery, setPickQuery] = useState('');

  const offerUndo = (text: string, run: () => void) => {
    undoableAction(text, run, 7500);
  };

  // the list for the current view and filters
  const filtered = all.filter(
    (t) =>
      (!search.trim() || (t.text + ' ' + (t.note ?? '')).toLowerCase().includes(search.trim().toLowerCase())) &&
      (!deckFilter || t.deckId === deckFilter) &&
      (!prioFilter || t.priority === prioFilter),
  );
  type Section = { id: string; label: string; items: Todo[]; tone?: string; addDue?: string };
  const sections: Section[] = useMemo((): Section[] => {
    if (view === 'done') return [{ id: 'done', label: 'Erledigt', items: [...filtered.filter((t) => t.doneAt)].sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0)) }];
    if (view === 'planned')
      return (filtered.some((t) => !t.doneAt && t.due && t.due < today)
        ? ([{ id: 'overdue', label: 'Überfällig', items: sortTodos(filtered.filter((t) => !t.doneAt && t.due && t.due < today)), tone: 'overdue' }] as Section[])
        : ([] as Section[])
      ).concat(
        plannedDays(filtered, now, 14)
          .filter((d) => d.items.length)
          .map((d) => ({ id: d.key, label: d.key === today ? 'Heute' : dueText(d.key, now), items: sortTodos(d.items), addDue: d.key })),
      );
    const groups = todoGroups(filtered, now).filter((g) => g.id !== 'done');
    const pick = view === 'today' ? groups.filter((g) => g.id === 'overdue' || g.id === 'today') : groups;
    return pick.map((g) => ({ id: g.id, label: g.label, items: sortTodos(g.items), tone: g.id, addDue: g.id === 'today' ? today : undefined }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, all, search, deckFilter, prioFilter]);
  const flat = sections.flatMap((s) => s.items);
  const counts = {
    today: all.filter((t) => isInToday(t, today)).length,
    planned: all.filter((t) => !t.doneAt && t.due).length,
    all: all.filter((t) => !t.doneAt).length,
    done: all.filter((t) => t.doneAt).length,
  };
  const doneTodayCount = all.filter((t) => t.doneAt && dayKey(t.doneAt) === today).length;
  const overdue = all.filter((t) => !t.doneAt && t.due && t.due < today);
  const otherOpen = useMemo(() => all.filter((t) => !t.doneAt && !isInToday(t, today)), [all, today]);
  const filteredPick = useMemo(() => {
    const q = pickQuery.trim().toLowerCase();
    return q ? otherOpen.filter((t) => (t.text + ' ' + (t.note ?? '')).toLowerCase().includes(q)) : otherOpen;
  }, [otherOpen, pickQuery]);
  useEffect(() => {
    if (view !== 'today' || otherOpen.length === 0) {
      setPickOpen(false);
      setPickQuery('');
    }
  }, [view, otherOpen.length]);
  const openTodo = open ? all.find((t) => t.id === open) : undefined;
  const viewLabel = (id: View, fallback: string) =>
    id === 'today' ? l('Heute', 'Today', 'Aujourd’hui') : id === 'planned' ? l('Geplant', 'Planned', 'Planifiées') : id === 'all' ? l('Alle', 'All', 'Toutes') : id === 'done' ? l('Erledigt', 'Done', 'Terminées') : fallback;
  const title = viewLabel(view, VIEWS.find(([id]) => id === view)![1]);

  // ---------- actions ----------
  const check = (t: Todo) => {
    const wasDone = !!t.doneAt;
    if (!wasDone) {
      playUi('tick');
      // the tick shows for a moment, then the to-do leaves the open list
      setLeaving((s) => new Set(s).add(t.id));
      setTimeout(() => {
        setLeaving((s) => {
          const n = new Set(s);
          n.delete(t.id);
          return n;
        });
        finish(t);
      }, 380);
      return;
    }
    toggleTodo(t.id);
  };
  const finish = (t: Todo) => {
    const next = toggleTodo(t.id);
    // the last open to-do of today checked off: a little party
    if (isInToday(t, today) && !all.some((x) => x.id !== t.id && isInToday(x, today))) setParty(Date.now());
    offerUndo(`„${t.text}“ erledigt${next ? ' – nächstes Mal ist schon eingeplant' : ''}`, () => (toggleTodo(t.id), next && deleteTodo(next)));
  };
  const toggleToday = (t: Todo) => {
    if (t.doneAt) return;
    if (isInToday(t, today)) {
      const prev = { myDay: t.myDay, due: t.due };
      if (t.due && t.due > today) updateTodo(t.id, { myDay: undefined });
      else updateTodo(t.id, { myDay: undefined, due: t.due === today ? undefined : t.due });
      offerUndo(`„${t.text}“ aus „Heute“ entfernt`, () => updateTodo(t.id, prev));
    } else {
      const prev = { myDay: t.myDay };
      updateTodo(t.id, { myDay: today });
      offerUndo(`„${t.text}“ zu „Heute“ hinzugefügt`, () => updateTodo(t.id, prev));
    }
  };
  const remove = (ids: string[]) => {
    const gone = all.filter((t) => ids.includes(t.id));
    ids.forEach(deleteTodo);
    setSelected(new Set());
    if (open && ids.includes(open)) setOpen(null);
    offerUndo(gone.length === 1 ? `„${gone[0].text}“ gelöscht` : `${gone.length} To-dos gelöscht`, () =>
      gone.forEach(({ id: _id, createdAt: _c, ...rest }) => (void _id, void _c, addTodo(rest))),
    );
  };
  const startTimer = (t: Todo) => {
    pomodoro.startForTodo(t.id, t.minutes);
    toolWindows.open('pomodoro');
  };
  const rescheduleOverdue = () => {
    const moved = overdue.map((t) => ({ id: t.id, due: t.due }));
    overdue.forEach((t) => updateTodo(t.id, { due: today }));
    offerUndo(`${moved.length} ${moved.length === 1 ? 'To-do' : 'To-dos'} auf heute verschoben`, () => moved.forEach((m) => updateTodo(m.id, { due: m.due })));
  };

  // keyboard: N / Q new · ↑↓ move · Space check off · Enter details · Del delete · Esc close
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === 'Escape') {
        if (open) return setOpen(null);
        if (pickOpen) return (setPickOpen(false), setPickQuery(''));
        if (focus >= 0) return setFocus(-1);
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = focus >= 0 ? flat[focus] : undefined;
      if (e.key === 'n' || e.key === 'N' || e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        if (view === 'done') setView('today');
        requestAnimationFrame(() => quickInputRef.current?.focus());
      }
      else if (e.key === 'ArrowDown') (e.preventDefault(), setFocus((f) => (f < 0 ? (flat.length ? 0 : -1) : Math.min(flat.length - 1, f + 1))));
      else if (e.key === 'ArrowUp') (e.preventDefault(), setFocus((f) => (f < 0 ? flat.length - 1 : Math.max(0, f - 1))));
      else if (e.key === ' ' && t) (e.preventDefault(), check(t));
      else if (e.key === 'Enter' && t) (e.preventDefault(), setOpen(open === t.id ? null : t.id));
      else if ((e.key === 'Delete' || e.key === 'Backspace') && t) (e.preventDefault(), remove([t.id]));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const ideas = todoSuggestions({
    exams: data.exams,
    decks: data.decks.map((d) => ({ id: d.id, name: d.name, leeches: d.cards.filter(isLeech).length })),
    todos: all.filter((t) => !t.doneAt),
  });
  useEffect(() => {
    if (!embedded) document.title = 'To-dos – Merkora';
  }, [embedded]);
  const filterOn = !!(search.trim() || deckFilter || prioFilter);

  return (
    <div className={embedded ? 'todos-page td embedded' : 'page todos-page td'}>
      <header className="td-head">
        <div className="td-title">
          {!embedded && <h1>{title}</h1>}
          <span className="muted">
            {view === 'today' ? new Date(now).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' : ''}
            {view === 'done' ? `${counts.done} ${l('erledigt', 'done', 'terminées')}` : `${flat.length} ${flat.length === 1 ? 'To-do' : 'To-dos'}`}
          </span>
        </div>
        <div className="td-tools">
          <button type="button" className={'icon-btn' + (filters || filterOn ? ' on' : '')} aria-label={l('Suchen und filtern', 'Search & filter', 'Rechercher & filtrer')} title={l('Suchen und filtern', 'Search & filter', 'Rechercher & filtrer')} aria-expanded={filters} onClick={() => setFilters(!filters)}>
            <IconSearch size={16} />
          </button>
          {!embedded && (
            <button type="button" className="btn ghost sm" title={l('To-dos als schwebendes Popup öffnen', 'Open To-dos in floating window', 'Ouvrir en fenêtre flottante')} onClick={() => toolWindows.open('todos')}>
              <IconPopout size={14} /> Popup
            </button>
          )}
          {counts.all > 0 && (
            <Link to="/planner?tab=todos&sub=plan&from=today" className="btn ghost sm" title={l('Die To-dos von heute in der Arbeitsplanung zu einem Ablauf mit Pausen ordnen', 'Schedule today’s to-dos in Work Planner', 'Planifier la journée')}>
              <IconSparkle size={14} /> {l('Tag planen', 'Plan day', 'Planifier')}
            </Link>
          )}
        </div>
      </header>

      <nav className="td-views" role="tablist" aria-label={l('Ansicht', 'View', 'Vue')}>
        {VIEWS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={view === id} className={view === id ? 'on' : ''} onClick={() => (setView(id), setFocus(-1), setPickOpen(false), setPickQuery(''))}>
            {viewLabel(id, label)}
            {counts[id] > 0 && <span className="td-count">{counts[id]}</span>}
          </button>
        ))}
      </nav>

      {view !== 'done' && (
        <form
          className="td-quickbar"
          onSubmit={(e) => {
            e.preventDefault();
            const raw = quickDraft.trim();
            if (!raw) return;
            const parsed = parseQuickTodo(raw, data.decks, Date.now());
            const when = parsed.due ?? (view === 'today' ? today : undefined);
            addTodo({
              text: parsed.text || raw,
              ...(when ? { due: when } : {}),
              ...(parsed.time ? { time: parsed.time } : {}),
              ...(parsed.priority ? { priority: parsed.priority } : {}),
              ...(parsed.repeat ? { repeat: parsed.repeat } : {}),
              ...(parsed.minutes ? { minutes: parsed.minutes } : {}),
              ...(parsed.deckId || deckFilter ? { deckId: parsed.deckId || deckFilter } : {}),
            });
            setQuickDraft('');
          }}
        >
          <span className="td-quickbar-ico" aria-hidden="true">
            <IconPlus size={15} />
          </span>
          <input
            ref={quickInputRef}
            type="text"
            value={quickDraft}
            onChange={(e) => setQuickDraft(e.target.value)}
            placeholder={l('Neues To-do hinzufügen (z. B. Skript lesen morgen 14:00 !hoch 30min) …', 'Add a new to-do (e.g. Read chapter tomorrow 14:00 !high 30min) …', 'Ajouter une tâche …')}
            aria-label={l('Neues To-do schnell hinzufügen', 'Quick add to-do', 'Ajouter une tâche')}
          />
          <button type="submit" className="btn primary sm" disabled={!quickDraft.trim()}>
            {l('Hinzufügen', 'Add', 'Ajouter')}
          </button>
        </form>
      )}

      {filters && (
        <div className="td-filters">
          <input className="input sm" type="search" autoFocus placeholder="To-dos durchsuchen …" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="To-dos suchen" />
          {data.decks.length > 0 && (
            <select className="input sm" value={deckFilter} onChange={(e) => setDeckFilter(e.target.value)} aria-label="Nach Deck filtern">
              <option value="">Alle Decks</option>
              {data.decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          <select className="input sm" value={prioFilter} onChange={(e) => setPrioFilter(e.target.value as TodoPriority | '')} aria-label="Nach Priorität filtern">
            <option value="">Jede Priorität</option>
            {(Object.keys(PRIORITY_LABEL) as TodoPriority[]).map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
          {filterOn && (
            <button type="button" className="link-btn small" onClick={() => (setSearch(''), setDeckFilter(''), setPrioFilter(''))}>
              Zurücksetzen
            </button>
          )}
        </div>
      )}

      {party > 0 && data.settings.experienceMode !== 'calm' && <Confetti key={party} count={60} />}
      <PlanNext todos={all} today={today} handedOver={Number(params.get('plan')) || 0} onStart={startTimer} />

      {selected.size > 0 && (
        <div className="todos-bulk" role="toolbar" aria-label="Ausgewählte To-dos">
          <b>{selected.size} ausgewählt</b>
          <button type="button" className="btn outline sm" onClick={() => (selected.forEach((id) => { const t = all.find((x) => x.id === id); if (t && !t.doneAt) toggleTodo(id); }), setSelected(new Set()))}>
            <IconCheck size={14} /> Erledigt
          </button>
          <button type="button" className="btn ghost sm" onClick={() => (selected.forEach((id) => updateTodo(id, { myDay: today })), setSelected(new Set()))}>
            Zu Heute
          </button>
          <button type="button" className="btn ghost sm" onClick={() => (selected.forEach((id) => updateTodo(id, { due: tomorrow })), setSelected(new Set()))}>
            Auf morgen
          </button>
          <button type="button" className="btn ghost sm danger" onClick={() => remove([...selected])}>
            <IconTrash size={14} /> Löschen
          </button>
          <button type="button" className="link-btn" onClick={() => setSelected(new Set())}>
            Auswahl aufheben
          </button>
        </div>
      )}

      {sections.length === 0 && view !== 'done' && (() => {
        const allDoneToday = view === 'today' && !filterOn && doneTodayCount > 0;
        return (
          <div className="td-empty">
            <Mascot mood={allDoneToday ? 'cheer' : 'idle'} size={84} />
            <b>
              {allDoneToday
                ? l('Für heute ist alles erledigt.', 'Everything done for today.', 'Tout est fait pour aujourd’hui.')
                : view === 'today'
                  ? l('Noch keine Aufgaben für heute.', 'No tasks for today yet.', 'Aucune tâche pour aujourd’hui.')
                  : l('Noch keine offenen To-dos.', 'No open to-dos yet.', 'Aucune tâche ouverte.')}
            </b>
            <div className="row-gap" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn primary sm" onClick={() => quickInputRef.current?.focus()}>
                <IconPlus size={13} /> {l('To-do erstellen', 'Create to-do', 'Créer une tâche')}
              </button>
              {view === 'today' && otherOpen.length > 0 && !pickOpen && (
                <button type="button" className="btn outline sm" onClick={() => setPickOpen(true)}>
                  <IconPlus size={13} /> {l(`Aus „Alle“ hinzufügen (${otherOpen.length})`, `Add from All (${otherOpen.length})`, `Ajouter depuis Toutes (${otherOpen.length})`)}
                </button>
              )}
            </div>
          </div>
        );
      })()}
      {sections.length === 0 && view === 'done' && (
        <div className="td-empty">
          <Mascot mood="idle" size={84} />
          <b>Noch nichts erledigt.</b>
          <button type="button" className="btn outline sm" onClick={() => setView('today')}>
            Zu heutigen To-dos
          </button>
        </div>
      )}

      {sections.map((sec) => {
        const mins = view !== 'done' ? groupMinutes(sec.items) : 0;
        return (
          <section key={sec.id} className={'td-section' + (sec.tone ? ' t-' + sec.tone : '')}>
            <h2 className="td-section-head">
              <span>{sec.label}</span>
              <span className="td-count">{sec.items.length}</span>
              {mins > 0 && <span className="td-mins">· {mins} Min.</span>}
              <span className="grow" />
              {sec.id === 'overdue' && sec.items.length > 0 && (
                <button type="button" className="link-btn small" onClick={rescheduleOverdue} title="Alle überfälligen To-dos auf heute legen">
                  Auf heute verschieben
                </button>
              )}
              {view === 'done' && (
                <button type="button" className="link-btn small" onClick={() => remove(sec.items.map((t) => t.id))}>
                  Erledigte aufräumen
                </button>
              )}
            </h2>
            <SortableTodoList
              items={sec.items}
              canDrag={view !== 'done'}
              onReorder={(orderedIds) => reorderTodos(orderedIds)}
              renderRow={(t, dragProps) => (
                <TodoRow
                  key={t.id}
                  t={t}
                  today={today}
                  tomorrow={tomorrow}
                  leaving={leaving.has(t.id)}
                  focused={focus >= 0 && flat[focus]?.id === t.id}
                  selecting={selected.size > 0}
                  selected={selected.has(t.id)}
                  dragging={dragProps.dragging}
                  canDrag={dragProps.canDrag}
                  onPointerDown={dragProps.onPointerDown}
                  onSelect={(v) => setSelected((s) => { const n = new Set(s); if (v) n.add(t.id); else n.delete(t.id); return n; })}
                  onOpen={() => {
                    if (dragProps.consumeSuppressedClick()) return;
                    setOpen(t.id);
                    setFocus(-1);
                  }}
                  onCheck={() => check(t)}
                  onSwipeTomorrow={() => offerUndo(`„${t.text}“ auf morgen verschoben`, () => updateTodo(t.id, { due: tomorrow }))}
                  onTimer={() => startTimer(t)}
                />
              )}
            />
          </section>
        );
      })}

      {view === 'today' && otherOpen.length > 0 && !pickOpen && sections.length > 0 && (
        <button type="button" className="td-add td-pick-trigger" aria-expanded={false} onClick={() => setPickOpen(true)}>
          <span className="td-add-plus" aria-hidden="true">
            <IconPlus size={14} />
          </span>
          <span>Aus „Alle“ hinzufügen</span>
          <span className="td-count">{otherOpen.length}</span>
        </button>
      )}

      {view === 'today' && otherOpen.length > 0 && pickOpen && (
        <section className="td-pick-today" aria-label="Aus Alle zu Heute hinzufügen">
          <div className="td-pick-head">
            <span>Aus „Alle“ zu Heute hinzufügen</span>
            <span className="td-count">{otherOpen.length}</span>
            <span className="grow" />
            <button type="button" className="icon-btn sm" aria-label="Auswahl schließen" onClick={() => (setPickOpen(false), setPickQuery(''))}>
              <IconClose size={14} />
            </button>
          </div>
          {otherOpen.length > 6 && (
            <input
              type="search"
              className="input sm td-pick-search"
              placeholder="To-dos aus „Alle“ filtern …"
              value={pickQuery}
              onChange={(e) => setPickQuery(e.target.value)}
              aria-label="To-dos aus Alle filtern"
            />
          )}
          <div className="td-pick-list">
            {filteredPick.length > 0 ? (
              filteredPick.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="chip td-pick-chip"
                  title="Mit 1 Klick in „Heute“ einplanen"
                  onClick={() => toggleToday(t)}
                >
                  <IconPlus size={12} />
                  <span>{t.text}</span>
                  {t.due && <small className="muted">{dueText(t.due, now)}</small>}
                </button>
              ))
            ) : (
              <small className="muted">Keine passenden To-dos.</small>
            )}
          </div>
        </section>
      )}

      {ideas.length > 0 && view !== 'done' && (
        <div className="td-ideas">
          <small className="muted">Vorschläge</small>
          {ideas.map((i) => (
            <button key={i.text} type="button" className="chip" title="Als To-do übernehmen" onClick={() => addTodo(i)}>
              <IconPlus size={12} /> {i.text}
            </button>
          ))}
        </div>
      )}

      <p className="td-keys muted small">
        <kbd>Q</kbd> {l('neues To-do', 'new to-do', 'nouvelle tâche')} · <kbd>↑</kbd>
        <kbd>↓</kbd> {l('wählen', 'select', 'choisir')} · <kbd>{l('Leertaste', 'Space', 'Espace')}</kbd> {l('erledigt', 'done', 'fait')} · <kbd>Enter</kbd> {l('öffnen', 'open', 'ouvrir')} · {l('per Drag & Drop sortierbar', 'drag & drop to reorder', 'glisser-déposer pour trier')}
      </p>

      {openTodo &&
        createPortal(
          <div className="td-drawer-backdrop" onClick={() => setOpen(null)}>
            <aside className="td-drawer" role="dialog" aria-label="To-do bearbeiten" onClick={(e) => e.stopPropagation()}>
              <TodoDetails
                t={openTodo}
                today={today}
                tomorrow={tomorrow}
                inToday={isInToday(openTodo, today)}
                deckLink={openTodo.deckId ? (() => { const d = data.decks.find((x) => x.id === openTodo.deckId); return d ? deckUrl(data, d) : undefined; })() : undefined}
                onCheck={() => check(openTodo)}
                onToggleToday={() => toggleToday(openTodo)}
                onDelete={() => remove([openTodo.id])}
                onClose={() => setOpen(null)}
              />
            </aside>
          </div>,
          document.body,
        )}
    </div>
  );
}

type DragRowProps = {
  canDrag: boolean;
  dragging: boolean;
  onPointerDown: (e: ReactPointerEvent<HTMLLIElement>) => void;
  consumeSuppressedClick: () => boolean;
};

/**
 * Dynamic pointer-based FLIP sortable list for To-dos:
 * the dragged row tracks the pointer seamlessly while neighbours glide smoothly into place.
 */
function SortableTodoList({
  items,
  canDrag,
  onReorder,
  renderRow,
}: {
  items: Todo[];
  canDrag: boolean;
  onReorder: (orderedIds: string[]) => void;
  renderRow: (t: Todo, props: DragRowProps) => ReactNode;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOrder, setDragOrder] = useState<string[] | null>(null);

  const dragOrderRef = useRef<string[] | null>(null);
  dragOrderRef.current = dragOrder;
  const activeIdRef = useRef<string | null>(null);
  const pointerY = useRef(0);
  const startY = useRef(0);
  const grabDy = useRef(0);
  const prevTops = useRef(new Map<string, number>());
  const suppressClickRef = useRef(false);

  const byId = useMemo(() => new Map(items.map((x) => [x.id, x])), [items]);
  const renderedItems = useMemo(() => {
    if (!draggingId || !dragOrder) return items;
    const ordered = dragOrder.map((id) => byId.get(id)).filter((x): x is Todo => !!x);
    return ordered.length === items.length ? ordered : items;
  }, [draggingId, dragOrder, items, byId]);

  const calm = () =>
    document.documentElement.classList.contains('no-anim') ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const children = () => (listRef.current ? ([...listRef.current.children] as HTMLElement[]) : []);

  const rememberTops = () => {
    prevTops.current.clear();
    for (const el of children()) {
      if (el.dataset.k && el.dataset.k !== activeIdRef.current) {
        prevTops.current.set(el.dataset.k, el.getBoundingClientRect().top);
      }
    }
  };

  const placeDragged = () => {
    const id = activeIdRef.current;
    if (!id || !listRef.current) return;
    const el = children().find((x) => x.dataset.k === id);
    if (!el) return;
    const natural = listRef.current.getBoundingClientRect().top + el.offsetTop;
    el.style.transform = `translateY(${pointerY.current - grabDy.current - natural}px) scale(1.015)`;
  };

  useLayoutEffect(() => {
    if (prevTops.current.size) {
      const glide = !calm();
      for (const el of children()) {
        const key = el.dataset.k ?? '';
        const prev = prevTops.current.get(key);
        if (prev === undefined) continue;
        el.style.transition = 'none';
        el.style.transform = '';
        const delta = prev - el.getBoundingClientRect().top;
        if (!delta || !glide) continue;
        el.style.transform = `translateY(${delta}px)`;
        void el.offsetHeight;
        el.style.transition = 'transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        el.style.transform = '';
      }
      prevTops.current.clear();
    }
    if (activeIdRef.current) placeDragged();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragOrder]);

  const consumeSuppressedClick = () => {
    if (!suppressClickRef.current) return false;
    suppressClickRef.current = false;
    return true;
  };

  const startPendingDrag = (e: ReactPointerEvent<HTMLLIElement>, id: string) => {
    if (!canDrag || items.length < 2) return;
    const target = e.target as HTMLElement;
    if (target.closest('.td-check, .td-select, .td-actions, a')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const viaGrip = !!target.closest('.td-grip');
    if (e.pointerType !== 'mouse' && !viaGrip) return;

    const rowEl = e.currentTarget;
    const rect = rowEl.getBoundingClientRect();
    const initGrabDy = e.clientY - rect.top;
    const initPointerY = e.clientY;
    let engaged = viaGrip;

    const engage = () => {
      engaged = true;
      suppressClickRef.current = true;
      activeIdRef.current = id;
      pointerY.current = initPointerY;
      startY.current = initPointerY;
      grabDy.current = initGrabDy;
      const base = items.map((x) => x.id);
      dragOrderRef.current = base;
      rowEl.style.transition = 'none';
      setDragOrder(base);
      setDraggingId(id);
      requestAnimationFrame(() => placeDragged());
    };

    if (viaGrip) {
      e.preventDefault();
      engage();
    }

    const onMove = (ev: PointerEvent) => {
      if (!engaged) {
        if (Math.abs(ev.clientY - initPointerY) < 5) return;
        engage();
      }
      ev.preventDefault();
      pointerY.current = ev.clientY;
      placeDragged();

      const allEls = children();
      const me = allEls.find((x) => x.dataset.k === id);
      const curOrder = dragOrderRef.current;
      if (me && listRef.current && curOrder) {
        const from = curOrder.indexOf(id);
        const top = listRef.current.getBoundingClientRect().top;
        const others = allEls.filter((x) => x !== me).map((x) => top + x.offsetTop + x.offsetHeight / 2);
        const to = slotFor(others, ev.clientY - grabDy.current + me.offsetHeight / 2);
        if (from >= 0 && to !== from) {
          rememberTops();
          playUi('step');
          const next = [...curOrder];
          const [moved] = next.splice(from, 1);
          next.splice(to, 0, moved);
          dragOrderRef.current = next;
          setDragOrder(next);
        }
      }

      const edge = 56;
      if (ev.clientY < edge) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - edge) window.scrollBy(0, 12);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('blur', onEnd);
    };

    const onEnd = () => {
      cleanup();
      if (!engaged) return;
      const finalOrder = dragOrderRef.current;
      const el = children().find((x) => x.dataset.k === id);
      if (el) {
        el.style.transition = calm() ? 'none' : 'transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        el.style.transform = '';
      }
      activeIdRef.current = null;
      setDraggingId(null);
      setDragOrder(null);
      dragOrderRef.current = null;
      if (finalOrder && finalOrder.join(',') !== items.map((x) => x.id).join(',')) {
        onReorder(finalOrder);
      }
      requestAnimationFrame(() => {
        suppressClickRef.current = false;
      });
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('blur', onEnd);
  };

  return (
    <ul className={`td-list${draggingId ? ' is-dragging' : ''}`} ref={listRef}>
      {renderedItems.map((t) =>
        renderRow(t, {
          canDrag: canDrag && items.length > 1 && !t.doneAt,
          dragging: draggingId === t.id,
          onPointerDown: (e) => startPendingDrag(e, t.id),
          consumeSuppressedClick,
        }),
      )}
    </ul>
  );
}

function TodoRow(p: {
  t: Todo;
  today: string;
  tomorrow: string;
  leaving: boolean;
  focused: boolean;
  selecting: boolean;
  selected: boolean;
  dragging: boolean;
  canDrag: boolean;
  onPointerDown: (e: ReactPointerEvent<HTMLLIElement>) => void;
  onSelect: (v: boolean) => void;
  onOpen: () => void;
  onCheck: () => void;
  onSwipeTomorrow: () => void;
  onTimer: () => void;
}) {
  const { t } = p;
  const data = useData();
  const { activeTodoId } = usePomodoroMeta();
  const [swipeX, setSwipeX] = useState(0);
  const touchRef = useRef<{ x: number; y: number; locked?: 'h' | 'v' } | null>(null);
  const deck = t.deckId ? data.decks.find((d) => d.id === t.deckId) : undefined;
  const skill = t.skillId ? (data.skills ?? []).find((s) => s.id === t.skillId) : undefined;
  const exam = t.examId ? data.exams.find((e) => e.id === t.examId) : undefined;
  const sub = subtaskProgress(t);
  const done = !!t.doneAt || p.leaving;
  const tone = t.due && !t.doneAt ? dueTone(t.due, p.today, p.tomorrow) : '';
  const pinnedTodayTag = !done && t.myDay === p.today && t.due !== p.today;
  const hasMeta = !!(t.due || pinnedTodayTag || t.repeat || sub || t.minutes || exam || t.note || deck || skill);

  const onTouchStart = (e: React.TouchEvent<HTMLLIElement>) => {
    if (p.selecting || p.dragging || e.touches.length !== 1) return;
    const pt = e.touches[0];
    touchRef.current = { x: pt.clientX, y: pt.clientY };
  };
  const onTouchMove = (e: React.TouchEvent<HTMLLIElement>) => {
    const st = touchRef.current;
    if (!st || e.touches.length !== 1) return;
    const pt = e.touches[0];
    const dx = pt.clientX - st.x;
    const dy = pt.clientY - st.y;
    if (!st.locked) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
        st.locked = 'v';
        return;
      }
      if (Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        st.locked = 'h';
      } else {
        return;
      }
    }
    if (st.locked === 'h') {
      setSwipeX(Math.max(-108, Math.min(108, dx)));
    }
  };
  const onTouchEnd = () => {
    const dx = swipeX;
    touchRef.current = null;
    setSwipeX(0);
    if (dx >= 68) {
      try { navigator.vibrate?.(12); } catch { /* ignore */ }
      p.onCheck();
    } else if (dx <= -68 && !done) {
      try { navigator.vibrate?.(12); } catch { /* ignore */ }
      p.onSwipeTomorrow();
    }
  };

  return (
    <li
      data-k={t.id}
      onPointerDown={p.canDrag ? p.onPointerDown : undefined}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      style={swipeX ? { transform: `translateX(${swipeX}px)`, transition: 'none' } : undefined}
      className={
        'td-row' +
        (done ? ' done' : '') +
        (p.leaving ? ' leaving' : '') +
        (p.focused ? ' focused' : '') +
        (p.selected ? ' selected' : '') +
        (p.selecting ? ' selecting' : '') +
        (p.dragging ? ' dragging' : '') +
        (p.canDrag ? ' can-drag' : '') +
        (swipeX > 20 ? ' swipe-done' : swipeX < -20 ? ' swipe-tomorrow' : '')
      }
    >
      {swipeX > 24 && <span className="td-swipe-badge right" aria-hidden="true">✓ Erledigt</span>}
      {swipeX < -24 && !done && <span className="td-swipe-badge left" aria-hidden="true">→ Morgen</span>}
      <input type="checkbox" className="td-select" checked={p.selected} onChange={(e) => p.onSelect(e.target.checked)} aria-label="Auswählen" />
      <button
        type="button"
        className={'td-check' + (t.priority ? ' prio-' + t.priority : '')}
        role="checkbox"
        aria-checked={done}
        aria-label={t.doneAt ? 'Wieder öffnen' : 'Erledigt'}
        title={t.priority ? `Priorität: ${PRIORITY_LABEL[t.priority]}` : undefined}
        onClick={(e) => {
          if (!done) emitBurst(e, 'sparks');
          p.onCheck();
        }}
      >
        <IconCheck size={11} />
      </button>
      <button type="button" className="td-main" onClick={p.onOpen}>
        <span className="td-text">{t.text}</span>
        {t.note && <span className="td-note">{t.note}</span>}
        {hasMeta && (
          <span className="td-meta">
            {pinnedTodayTag && <span className="td-today-tag">Heute</span>}
            {t.due && (
              <span className={'td-due ' + tone}>
                <IconCalendar size={12} /> {dueText(t.due)}
                {t.time ? ` ${t.time}` : ''}
              </span>
            )}
            {!t.due && t.time && (
              <span>
                <IconClock size={12} /> {t.time}
              </span>
            )}
            {t.repeat && (
              <span title={REPEAT_LABEL[t.repeat]} aria-label={REPEAT_LABEL[t.repeat]}>
                <IconRepeat size={12} />
              </span>
            )}
            {sub && (
              <span>
                <IconChecklist size={12} /> {sub.done}/{sub.total}
              </span>
            )}
            {t.minutes && (
              <span>
                <IconTimer size={12} /> {t.minutes} Min.
              </span>
            )}
            {exam && (
              <span>
                <IconTarget size={12} /> {exam.title}
              </span>
            )}
            {deck && (
              <span className="td-deck">
                <IconHash size={12} /> {deck.name}
              </span>
            )}
            {skill && (
              <span className="td-deck">
                <IconPractice size={12} /> {skill.title}
              </span>
            )}
          </span>
        )}
      </button>
      <span className="td-actions">
        {!t.doneAt && (
          <button type="button" className={'icon-btn sm' + (activeTodoId === t.id ? ' on' : '')} title={t.minutes ? `Pomodoro (${t.minutes} Min.) starten` : 'Pomodoro starten'} aria-label="Pomodoro starten" onClick={p.onTimer}>
            <IconPlay size={12} />
          </button>
        )}
      </span>
      {p.canDrag && (
        <span className="td-grip" aria-hidden="true" title="Zum Sortieren ziehen">
          <IconGrip size={14} />
        </span>
      )}
    </li>
  );
}

/** One to-do in the side panel: title and description, the details as rows, sub-tasks, actions. */
function TodoDetails({ t, today, tomorrow, inToday, deckLink, onCheck, onToggleToday, onDelete, onClose }: { t: Todo; today: string; tomorrow: string; inToday: boolean; deckLink?: string; onCheck: () => void; onToggleToday: () => void; onDelete: () => void; onClose: () => void }) {
  const data = useData();
  const skills = data.skills ?? [];
  const [newSub, setNewSub] = useState('');
  const set = (patch: Partial<Todo>) => updateTodo(t.id, patch);
  const subs = t.subtasks ?? [];
  const tone = t.due && !t.doneAt ? dueTone(t.due, today, tomorrow) : '';
  return (
    <div className="td-details">
      <header className="td-details-head">
        <small className="muted">{t.doneAt ? 'Erledigt' : t.due ? `Fällig ${dueText(t.due)}` : 'To-do'}</small>
        <button type="button" className="icon-btn" aria-label="Schließen" onClick={onClose}>
          <IconClose size={18} />
        </button>
      </header>
      <div className="td-details-title">
        <button
          type="button"
          className={'td-check' + (t.priority ? ' prio-' + t.priority : '')}
          role="checkbox"
          aria-checked={!!t.doneAt}
          aria-label={t.doneAt ? 'Wieder öffnen' : 'Erledigt'}
          onClick={(e) => {
            if (!t.doneAt) emitBurst(e, 'sparks');
            onCheck();
          }}
        >
          <IconCheck size={11} />
        </button>
        <div className="grow">
          <input className="td-edit-title" value={t.text} onChange={(e) => set({ text: e.target.value })} aria-label="Titel" />
          <textarea className="td-edit-note" rows={2} value={t.note ?? ''} onChange={(e) => set({ note: e.target.value || undefined })} placeholder="Beschreibung …" aria-label="Beschreibung" />
        </div>
      </div>

      {!t.doneAt && (
        <button type="button" className={'td-myday-btn' + (inToday ? ' is-on' : '')} onClick={onToggleToday}>
          {inToday ? <IconCheck size={14} /> : <IconPlus size={14} />}
          <span>{inToday ? 'In „Heute“ geplant' : 'Zu „Heute“ hinzufügen'}</span>
          <small className="td-myday-sub">{inToday ? 'Entfernen' : 'Für heute vormerken'}</small>
        </button>
      )}

      <div className="td-props">
        <div className="td-prop">
          <span>
            <IconCalendar size={14} /> Datum
          </span>
          <span className={'td-prop-value ' + tone}>
            <DatePicker
              value={t.due ?? ''}
              placeholder="Datum wählen"
              compact
              ariaLabel="Fälligkeitsdatum"
              onChange={(v) => set({ due: v || undefined })}
            />
            <TimePicker
              value={t.time ?? ''}
              placeholder="Uhrzeit"
              compact
              ariaLabel="Uhrzeit"
              onChange={(v) => set({ time: v || undefined })}
            />
          </span>
        </div>
        <div className="td-prop">
          <span>
            <IconFlag size={14} /> Priorität
          </span>
          <span className="td-prop-value">
            {(Object.keys(PRIORITY_LABEL) as TodoPriority[]).map((p) => (
              <button key={p} type="button" className={'chip prio-' + p + (t.priority === p ? ' on' : '')} onClick={() => set({ priority: t.priority === p ? undefined : p })}>
                <IconFlag size={12} /> {PRIORITY_LABEL[p]}
              </button>
            ))}
          </span>
        </div>
        <label className="td-prop">
          <span>
            <IconHash size={14} /> Deck
          </span>
          <span className="td-prop-value">
            <select className="input sm" value={t.deckId ?? ''} onChange={(e) => set({ deckId: e.target.value || undefined })}>
              <option value="">Kein Deck</option>
              {data.decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            {deckLink && (
              <Link to={deckLink} className="link-btn small">
                öffnen
              </Link>
            )}
          </span>
        </label>
        {skills.length > 0 && (
          <label className="td-prop">
            <span>
              <IconPractice size={14} /> Skill
            </span>
            <span className="td-prop-value">
              <select className="input sm" value={t.skillId ?? ''} onChange={(e) => set({ skillId: e.target.value || undefined })}>
                <option value="">Kein Skill</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
              {t.skillId && skills.some((s) => s.id === t.skillId) && (
                <Link to={`/skills/${t.skillId}`} className="link-btn small">
                  öffnen
                </Link>
              )}
            </span>
          </label>
        )}
        <label className="td-prop">
          <span>
            <IconTimer size={14} /> Dauer
          </span>
          <span className="td-prop-value">
            <input className="input sm td-minutes" type="number" min={1} max={600} value={t.minutes ?? ''} onChange={(e) => set({ minutes: Number(e.target.value) || undefined })} /> Min.
          </span>
        </label>
        <label className="td-prop">
          <span>
            <IconRepeat size={14} /> Wiederholen
          </span>
          <span className="td-prop-value">
            <select className="input sm" value={t.repeat ?? ''} onChange={(e) => set({ repeat: (e.target.value || undefined) as TodoRepeat | undefined })}>
              <option value="">Nie</option>
              {(Object.keys(REPEAT_LABEL) as TodoRepeat[]).map((r) => (
                <option key={r} value={r}>
                  {REPEAT_LABEL[r]}
                </option>
              ))}
            </select>
          </span>
        </label>
        {t.repeat && !t.doneAt && (
          <p className="td-repeat-hint muted small">
            Beim Abhaken wird automatisch die nächste Aufgabe für {dueText(nextDue(t.due, t.repeat))} erstellt.
          </p>
        )}
      </div>

      <div className="td-subs">
        <b>
          Unteraufgaben {subs.length > 0 && <span className="muted small">{subs.filter((s) => s.done).length}/{subs.length}</span>}
        </b>
        {subs.map((s, k) => (
          <div key={s.id} className={'td-sub' + (s.done ? ' done' : '')}>
            <button
              type="button"
              className="td-check small"
              role="checkbox"
              aria-checked={!!s.done}
              aria-label={s.text}
              onClick={(e) => {
                if (!s.done) emitBurst(e, 'sparks');
                set({ subtasks: subs.map((x) => (x.id === s.id ? { ...x, done: !s.done } : x)) });
              }}
            >
              <IconCheck size={9} />
            </button>
            <input className="td-sub-text" value={s.text} onChange={(e) => set({ subtasks: subs.map((x) => (x.id === s.id ? { ...x, text: e.target.value } : x)) })} />
            <button type="button" className="icon-btn sm" aria-label="Unteraufgabe löschen" onClick={() => set({ subtasks: subs.filter((_, j) => j !== k) })}>
              <IconClose size={12} />
            </button>
          </div>
        ))}
        <div className="td-sub add">
          <IconPlus size={13} />
          <input
            className="td-sub-text"
            value={newSub}
            placeholder="Unteraufgabe hinzufügen"
            onChange={(e) => setNewSub(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newSub.trim()) {
                set({ subtasks: [...subs, { id: uid(), text: newSub.trim() }] });
                setNewSub('');
              }
            }}
          />
        </div>
      </div>

      <footer className="td-details-foot">
        <button
          type="button"
          className="btn ghost sm"
          onClick={() => {
            const { id: _i, createdAt: _c, doneAt: _d, updatedAt: _u, ...rest } = t;
            void _i, _c, _d, _u;
            addTodo({ ...rest, text: t.text + ' (Kopie)', subtasks: t.subtasks?.map((s) => ({ ...s, id: uid(), done: false })) });
          }}
        >
          Duplizieren
        </button>
        <span className="grow" />
        <button type="button" className="btn ghost sm danger" onClick={onDelete}>
          <IconTrash size={14} /> Löschen
        </button>
      </footer>
    </div>
  );
}
