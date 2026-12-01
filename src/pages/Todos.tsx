import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { playUi } from '../lib/uiSound';
import { Mascot } from '../components/Mascot';
import { Confetti } from '../components/Mascot';
import { Link, useSearchParams } from 'react-router-dom';
import { IconArrowDown, IconArrowUp, IconCalendar, IconCheck, IconChecklist, IconClock, IconClose, IconFlag, IconHash, IconPlay, IconPlus, IconPopout, IconPractice, IconRepeat, IconSearch, IconSparkle, IconTarget, IconTimer, IconTrash } from '../components/Icons';
import { isLeech } from '../lib/cardLinks';
import { pomodoro, usePomodoro, usePomodoroMeta } from '../lib/pomodoro';
import { addTodo, deckUrl, deleteTodo, reorderTodos, toggleTodo, updateTodo, useData } from '../lib/store';
import {
  dueText,
  groupMinutes,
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
import { toolWindows } from '../lib/toolWindows';
import { DAY, dayKey, uid } from '../lib/util';

type View = 'today' | 'planned' | 'all' | 'done';
const VIEWS: [View, string][] = [
  ['today', 'Heute'],
  ['planned', 'Geplant'],
  ['all', 'Alle'],
  ['done', 'Erledigt'],
];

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
  const [params] = useSearchParams();
  const all = data.todos ?? [];
  const now = Date.now();
  const today = dayKey(now);
  const tomorrow = dayKey(now + DAY);
  const [view, setView] = useState<View>('today');
  const [search, setSearch] = useState('');
  const [deckFilter, setDeckFilter] = useState(params.get('deck') ?? '');
  const [prioFilter, setPrioFilter] = useState<'' | TodoPriority>('');
  const [filters, setFilters] = useState(!!params.get('deck'));
  const [open, setOpen] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [focus, setFocus] = useState(0);
  const [undo, setUndo] = useState<{ id: number; text: string; run: () => void } | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(undoTimer.current), []);
  const [adding, setAdding] = useState<string | null>(null);
  const [quickDraft, setQuickDraft] = useState('');
  const [party, setParty] = useState(0);
  // a checked to-do stays a moment with its tick before it leaves the list
  const [leaving, setLeaving] = useState<Set<string>>(new Set());
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const offerUndo = (text: string, run: () => void) => {
    clearTimeout(undoTimer.current);
    setUndo({ id: Date.now(), text, run });
    undoTimer.current = setTimeout(() => setUndo(null), 7000);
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
    today: all.filter((t) => !t.doneAt && t.due && t.due <= today).length,
    planned: all.filter((t) => !t.doneAt && t.due).length,
    all: all.filter((t) => !t.doneAt).length,
    done: all.filter((t) => t.doneAt).length,
  };
  const overdue = all.filter((t) => !t.doneAt && t.due && t.due < today);
  const openTodo = open ? all.find((t) => t.id === open) : undefined;
  const title = view === 'today' ? 'Heute' : VIEWS.find(([id]) => id === view)![1];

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
    if (t.due && t.due <= today && !all.some((x) => x.id !== t.id && !x.doneAt && x.due && x.due <= today)) setParty(Date.now());
    offerUndo(`„${t.text}“ erledigt${next ? ' – nächstes Mal ist schon eingeplant' : ''}`, () => (toggleTodo(t.id), next && deleteTodo(next)));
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
  const move = (t: Todo, by: -1 | 1, list: Todo[]) => {
    const i = list.findIndex((x) => x.id === t.id);
    const j = i + by;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    reorderTodos(next.map((x) => x.id));
  };
  const dropOn = (targetId: string, list: Todo[]) => {
    if (!dragId || dragId === targetId) return;
    const ids = list.map((x) => x.id);
    const from = ids.indexOf(dragId);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0) return;
    ids.splice(from, 1);
    ids.splice(to, 0, dragId);
    reorderTodos(ids);
    setDragId(null);
    setOverId(null);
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
      if (e.key === 'Escape' && open) return setOpen(null);
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = flat[focus];
      if (e.key === 'n' || e.key === 'N' || e.key === 'q' || e.key === 'Q') (e.preventDefault(), setAdding(sections[0]?.id ?? 'top'));
      else if (e.key === 'ArrowDown') (e.preventDefault(), setFocus((f) => Math.min(flat.length - 1, f + 1)));
      else if (e.key === 'ArrowUp') (e.preventDefault(), setFocus((f) => Math.max(0, f - 1)));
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
  const filterOn = !!(search.trim() || deckFilter || prioFilter);

  return (
    <div className={embedded ? 'todos-page td embedded' : 'page todos-page td'}>
      <header className="td-head">
        <div className="td-title">
          <h1>{title}</h1>
          <span className="muted">
            {view === 'today' ? new Date(now).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' : ''}
            {view === 'done' ? `${counts.done} erledigt` : `${flat.length} ${flat.length === 1 ? 'To-do' : 'To-dos'}`}
          </span>
        </div>
        <div className="td-tools">
          <button type="button" className={'icon-btn' + (filters || filterOn ? ' on' : '')} aria-label="Suchen und filtern" title="Suchen und filtern" aria-expanded={filters} onClick={() => setFilters(!filters)}>
            <IconSearch size={16} />
          </button>
          {!embedded && (
            <button type="button" className="btn ghost sm" title="To-dos als schwebendes Popup öffnen" onClick={() => toolWindows.open('todos')}>
              <IconPopout size={14} /> Popup
            </button>
          )}
          {counts.all > 0 && (
            <Link to="/tools?tab=plan&from=today" className="btn ghost sm" title="Die To-dos von heute in der Arbeitsplanung zu einem Ablauf mit Pausen ordnen">
              <IconSparkle size={14} /> Tag planen
            </Link>
          )}
        </div>
      </header>

      <nav className="td-views" role="tablist" aria-label="Ansicht">
        {VIEWS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={view === id} className={view === id ? 'on' : ''} onClick={() => (setView(id), setFocus(0), setAdding(null))}>
            {label}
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
            type="text"
            value={quickDraft}
            onChange={(e) => setQuickDraft(e.target.value)}
            placeholder="Neues To-do hinzufügen (z. B. Skript lesen morgen 14:00 !hoch 30min) …"
            aria-label="Neues To-do schnell hinzufügen"
          />
          <button type="submit" className="btn primary sm" disabled={!quickDraft.trim()}>
            Hinzufügen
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

      {party > 0 && <Confetti key={party} count={60} />}
      <PlanNext todos={all} today={today} handedOver={Number(params.get('plan')) || 0} onStart={startTimer} />

      {selected.size > 0 && (
        <div className="todos-bulk" role="toolbar" aria-label="Ausgewählte To-dos">
          <b>{selected.size} ausgewählt</b>
          <button type="button" className="btn outline sm" onClick={() => (selected.forEach((id) => { const t = all.find((x) => x.id === id); if (t && !t.doneAt) toggleTodo(id); }), setSelected(new Set()))}>
            <IconCheck size={14} /> Erledigt
          </button>
          <button type="button" className="btn ghost sm" onClick={() => (selected.forEach((id) => updateTodo(id, { due: today })), setSelected(new Set()))}>
            Auf heute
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

      {sections.length === 0 && view !== 'done' && (
        <div className="td-empty">
          <Mascot mood={view === 'today' ? 'cheer' : 'idle'} size={84} />
          <b>{view === 'today' ? 'Für heute ist alles erledigt.' : 'Keine To-dos.'}</b>
          {view === 'today' && counts.all > 0 && (
            <button type="button" className="link-btn" onClick={() => setView('all')}>
              Alle {counts.all} offenen ansehen
            </button>
          )}
        </div>
      )}
      {sections.length === 0 && view !== 'done' && (
        <AddRow active={adding === 'top'} onOpen={() => setAdding('top')} onClose={() => setAdding(null)} due={view === 'today' ? today : undefined} deckId={deckFilter} />
      )}
      {sections.length === 0 && view === 'done' && (
        <div className="td-empty">
          <Mascot mood="idle" size={84} />
          <b>Noch nichts erledigt.</b>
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
            <ul className="td-list">
              {sec.items.map((t) => (
                <TodoRow
                  key={t.id}
                  t={t}
                  today={today}
                  tomorrow={tomorrow}
                  leaving={leaving.has(t.id)}
                  focused={flat[focus]?.id === t.id}
                  selecting={selected.size > 0}
                  selected={selected.has(t.id)}
                  dragOver={overId === t.id}
                  onDragStart={() => setDragId(t.id)}
                  onDragOver={() => dragId && dragId !== t.id && setOverId(t.id)}
                  onDragLeave={() => overId === t.id && setOverId(null)}
                  onDrop={() => dropOn(t.id, sec.items)}
                  onDragEnd={() => (setDragId(null), setOverId(null))}
                  onSelect={(v) => setSelected((s) => { const n = new Set(s); if (v) n.add(t.id); else n.delete(t.id); return n; })}
                  onOpen={() => (setOpen(t.id), setFocus(flat.findIndex((x) => x.id === t.id)))}
                  onCheck={() => check(t)}
                  onMove={(by) => move(t, by, sec.items)}
                  onTimer={() => startTimer(t)}
                />
              ))}
            </ul>
            {view !== 'done' && sec.id !== 'overdue' && (
              <AddRow active={adding === sec.id} onOpen={() => setAdding(sec.id)} onClose={() => setAdding(null)} due={sec.addDue} deckId={deckFilter} />
            )}
          </section>
        );
      })}

      {view !== 'done' && sections.length > 0 && !sections.some((s) => s.id !== 'overdue') && (
        <AddRow active={adding === 'top'} onOpen={() => setAdding('top')} onClose={() => setAdding(null)} due={view === 'today' ? today : undefined} deckId={deckFilter} />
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
        <kbd>Q</kbd> neues To-do · <kbd>↑</kbd>
        <kbd>↓</kbd> wählen · <kbd>Leertaste</kbd> erledigt · <kbd>Enter</kbd> öffnen · per Drag &amp; Drop sortierbar
      </p>

      {openTodo &&
        createPortal(
          <div className="td-drawer-backdrop" onClick={() => setOpen(null)}>
            <aside className="td-drawer" role="dialog" aria-label="To-do bearbeiten" onClick={(e) => e.stopPropagation()}>
              <TodoDetails
                t={openTodo}
                today={today}
                tomorrow={tomorrow}
                deckLink={openTodo.deckId ? (() => { const d = data.decks.find((x) => x.id === openTodo.deckId); return d ? deckUrl(data, d) : undefined; })() : undefined}
                onCheck={() => check(openTodo)}
                onDelete={() => remove([openTodo.id])}
                onClose={() => setOpen(null)}
              />
            </aside>
          </div>,
          document.body,
        )}

      {undo &&
        createPortal(
          <div className="todo-undo" role="status" key={undo.id}>
            <span className="todo-undo-text">{undo.text}</span>
            <button
              type="button"
              className="btn primary sm todo-undo-act"
              onClick={() => {
                clearTimeout(undoTimer.current);
                undo.run();
                setUndo(null);
              }}
            >
              Rückgängig
            </button>
            <button
              type="button"
              className="icon-btn sm todo-undo-x"
              aria-label="Hinweis schließen"
              onClick={() => {
                clearTimeout(undoTimer.current);
                setUndo(null);
              }}
            >
              <IconClose size={13} />
            </button>
            <span className="todo-undo-bar" aria-hidden="true" />
          </div>,
          document.body,
        )}
    </div>
  );
}

/**
 * „+ To-do hinzufügen“ at the end of a list: opens an inline editor – title (with recognition of date, time,
 * !priority, #deck, 30min), a description and small chips for the details.
 */
function AddRow({ active, onOpen, onClose, due, deckId }: { active: boolean; onOpen: () => void; onClose: () => void; due?: string; deckId: string }) {
  const data = useData();
  const skills = data.skills ?? [];
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [extra, setExtra] = useState<{ due?: string; time?: string; priority?: TodoPriority; repeat?: TodoRepeat; minutes?: number; deckId?: string; skillId?: string }>({});
  const [field, setField] = useState<'' | 'date' | 'prio' | 'deck' | 'skill' | 'more'>('');
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active]);
  if (!active)
    return (
      <button type="button" className="td-add" onClick={onOpen}>
        <span className="td-add-plus">
          <IconPlus size={14} />
        </span>
        To-do hinzufügen
      </button>
    );
  const parsed = parseQuickTodo(text, data.decks, Date.now());
  const final = { ...parsed, ...Object.fromEntries(Object.entries(extra).filter(([, v]) => v !== undefined && v !== '')) } as typeof parsed & { skillId?: string };
  const when = final.due ?? due;
  const deck = data.decks.find((d) => d.id === (final.deckId || deckId));
  const skill = skills.find((s) => s.id === final.skillId);
  const reset = () => (setText(''), setNote(''), setExtra({}), setField(''));
  const add = () => {
    if (!final.text.trim()) return;
    addTodo({
      text: final.text,
      ...(note.trim() ? { note: note.trim() } : {}),
      ...(when ? { due: when } : {}),
      ...(final.time ? { time: final.time } : {}),
      ...(final.priority ? { priority: final.priority } : {}),
      ...(final.repeat ? { repeat: final.repeat } : {}),
      ...(final.minutes ? { minutes: final.minutes } : {}),
      ...(deck ? { deckId: deck.id } : {}),
      ...(skill ? { skillId: skill.id } : {}),
    });
    reset();
    inputRef.current?.focus();
  };
  return (
    <div className="td-composer">
      <input
        ref={inputRef}
        className="td-composer-title"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => (e.key === 'Enter' ? add() : e.key === 'Escape' ? (reset(), onClose()) : undefined)}
        placeholder="z. B. Zusammenfassung schreiben morgen 14:00 !hoch #Biologie 30min"
        aria-label="Neues To-do"
      />
      <input className="td-composer-note" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Beschreibung" aria-label="Beschreibung" />
      <div className="td-composer-chips">
        <button type="button" className={'chip' + (when ? ' on' : '')} onClick={() => setField(field === 'date' ? '' : 'date')}>
          <IconCalendar size={13} /> {when ? dueText(when) + (final.time ? ` ${final.time}` : '') : 'Datum'}
        </button>
        <button type="button" className={'chip' + (final.priority ? ' on prio-' + final.priority : '')} onClick={() => setField(field === 'prio' ? '' : 'prio')}>
          <IconFlag size={13} /> {final.priority ? PRIORITY_LABEL[final.priority] : 'Priorität'}
        </button>
        {data.decks.length > 0 && (
          <button type="button" className={'chip' + (deck ? ' on' : '')} onClick={() => setField(field === 'deck' ? '' : 'deck')}>
            <IconHash size={13} /> {deck ? deck.name : 'Deck'}
          </button>
        )}
        {skills.length > 0 && (
          <button type="button" className={'chip' + (skill ? ' on' : '')} onClick={() => setField(field === 'skill' ? '' : 'skill')}>
            <IconPractice size={13} /> {skill ? skill.title : 'Skill'}
          </button>
        )}
        <button type="button" className={'chip' + (final.minutes || final.repeat ? ' on' : '')} onClick={() => setField(field === 'more' ? '' : 'more')}>
          {final.repeat ? <IconRepeat size={13} /> : <IconTimer size={13} />}{' '}
          {[final.minutes ? `${final.minutes} Min.` : '', final.repeat ? REPEAT_LABEL[final.repeat] : ''].filter(Boolean).join(' · ') || 'Dauer & Wiederholen'}
        </button>
      </div>
      {field === 'date' && (
        <div className="td-composer-field">
          <button type="button" className="chip" onClick={() => setExtra({ ...extra, due: dayKey(Date.now()) })}>
            Heute
          </button>
          <button type="button" className="chip" onClick={() => setExtra({ ...extra, due: dayKey(Date.now() + DAY) })}>
            Morgen
          </button>
          <input className="input sm" type="date" value={extra.due ?? parsed.due ?? due ?? ''} onChange={(e) => setExtra({ ...extra, due: e.target.value || undefined })} aria-label="Datum" />
          <input className="input sm" type="time" value={extra.time ?? parsed.time ?? ''} onChange={(e) => setExtra({ ...extra, time: e.target.value || undefined })} aria-label="Uhrzeit" />
        </div>
      )}
      {field === 'prio' && (
        <div className="td-composer-field">
          {(Object.keys(PRIORITY_LABEL) as TodoPriority[]).map((p) => (
            <button key={p} type="button" className={'chip prio-' + p + (final.priority === p ? ' on' : '')} onClick={() => (setExtra({ ...extra, priority: p }), setField(''))}>
              <IconFlag size={13} /> {PRIORITY_LABEL[p]}
            </button>
          ))}
        </div>
      )}
      {field === 'deck' && (
        <div className="td-composer-field">
          <select className="input sm" value={extra.deckId ?? parsed.deckId ?? deckId} onChange={(e) => (setExtra({ ...extra, deckId: e.target.value || undefined }), setField(''))} aria-label="Deck">
            <option value="">Kein Deck</option>
            {data.decks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {field === 'skill' && (
        <div className="td-composer-field">
          <select className="input sm" value={extra.skillId ?? ''} onChange={(e) => (setExtra({ ...extra, skillId: e.target.value || undefined }), setField(''))} aria-label="Skill">
            <option value="">Kein Skill</option>
            {skills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      )}
      {field === 'more' && (
        <div className="td-composer-field">
          <label>
            Dauer <input className="input sm" type="number" min={1} max={600} value={extra.minutes ?? parsed.minutes ?? ''} onChange={(e) => setExtra({ ...extra, minutes: Number(e.target.value) || undefined })} /> Min.
          </label>
          <select className="input sm" value={extra.repeat ?? parsed.repeat ?? ''} onChange={(e) => setExtra({ ...extra, repeat: (e.target.value || undefined) as TodoRepeat | undefined })} aria-label="Wiederholen">
            <option value="">Nicht wiederholen</option>
            {(Object.keys(REPEAT_LABEL) as TodoRepeat[]).map((r) => (
              <option key={r} value={r}>
                {REPEAT_LABEL[r]}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="td-composer-foot">
        <button type="button" className="btn ghost sm" onClick={() => (reset(), onClose())}>
          Abbrechen
        </button>
        <button type="button" className="btn primary sm" onClick={add} disabled={!final.text.trim()}>
          To-do hinzufügen
        </button>
      </div>
    </div>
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
  dragOver: boolean;
  onDragStart: () => void;
  onDragOver: () => void;
  onDragLeave: () => void;
  onDrop: () => void;
  onDragEnd: () => void;
  onSelect: (v: boolean) => void;
  onOpen: () => void;
  onCheck: () => void;
  onMove: (by: -1 | 1) => void;
  onTimer: () => void;
}) {
  const { t } = p;
  const data = useData();
  const { activeTodoId } = usePomodoroMeta();
  const deck = t.deckId ? data.decks.find((d) => d.id === t.deckId) : undefined;
  const skill = t.skillId ? (data.skills ?? []).find((s) => s.id === t.skillId) : undefined;
  const exam = t.examId ? data.exams.find((e) => e.id === t.examId) : undefined;
  const sub = subtaskProgress(t);
  const done = !!t.doneAt || p.leaving;
  const tone = t.due && !t.doneAt ? dueTone(t.due, p.today, p.tomorrow) : '';
  const hasMeta = !!(t.due || t.repeat || sub || t.minutes || exam || t.note || deck || skill);
  return (
    <li
      draggable={!t.doneAt}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        p.onDragStart();
      }}
      onDragOver={(e) => {
        if (t.doneAt) return;
        e.preventDefault();
        p.onDragOver();
      }}
      onDragLeave={p.onDragLeave}
      onDrop={(e) => {
        e.preventDefault();
        p.onDrop();
      }}
      onDragEnd={p.onDragEnd}
      className={
        'td-row' +
        (done ? ' done' : '') +
        (p.leaving ? ' leaving' : '') +
        (p.focused ? ' focused' : '') +
        (p.selected ? ' selected' : '') +
        (p.selecting ? ' selecting' : '') +
        (p.dragOver ? ' drag-over' : '')
      }
    >
      <input type="checkbox" className="td-select" checked={p.selected} onChange={(e) => p.onSelect(e.target.checked)} aria-label="Auswählen" />
      <button
        type="button"
        className={'td-check' + (t.priority ? ' prio-' + t.priority : '')}
        role="checkbox"
        aria-checked={done}
        aria-label={t.doneAt ? 'Wieder öffnen' : 'Erledigt'}
        title={t.priority ? `Priorität: ${PRIORITY_LABEL[t.priority]}` : undefined}
        onClick={p.onCheck}
      >
        <IconCheck size={11} />
      </button>
      <button type="button" className="td-main" onClick={p.onOpen}>
        <span className="td-text">{t.text}</span>
        {t.note && <span className="td-note">{t.note}</span>}
        {hasMeta && (
          <span className="td-meta">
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
        <button type="button" className="icon-btn sm" aria-label="Nach oben" title="Nach oben" onClick={() => p.onMove(-1)}>
          <IconArrowUp size={13} />
        </button>
        <button type="button" className="icon-btn sm" aria-label="Nach unten" title="Nach unten" onClick={() => p.onMove(1)}>
          <IconArrowDown size={13} />
        </button>
      </span>
    </li>
  );
}

/** One to-do in the side panel: title and description, the details as rows, sub-tasks, actions. */
function TodoDetails({ t, today, tomorrow, deckLink, onCheck, onDelete, onClose }: { t: Todo; today: string; tomorrow: string; deckLink?: string; onCheck: () => void; onDelete: () => void; onClose: () => void }) {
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
        <button type="button" className={'td-check' + (t.priority ? ' prio-' + t.priority : '')} role="checkbox" aria-checked={!!t.doneAt} aria-label={t.doneAt ? 'Wieder öffnen' : 'Erledigt'} onClick={onCheck}>
          <IconCheck size={11} />
        </button>
        <div className="grow">
          <input className="td-edit-title" value={t.text} onChange={(e) => set({ text: e.target.value })} aria-label="Titel" />
          <textarea className="td-edit-note" rows={2} value={t.note ?? ''} onChange={(e) => set({ note: e.target.value || undefined })} placeholder="Beschreibung …" aria-label="Beschreibung" />
        </div>
      </div>

      <div className="td-props">
        <label className="td-prop">
          <span>
            <IconCalendar size={14} /> Datum
          </span>
          <span className={'td-prop-value ' + tone}>
            <input className="input sm" type="date" value={t.due ?? ''} onChange={(e) => set({ due: e.target.value || undefined })} />
            <input className="input sm" type="time" value={t.time ?? ''} onChange={(e) => set({ time: e.target.value || undefined })} aria-label="Uhrzeit" />
          </span>
        </label>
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
      </div>

      <div className="td-subs">
        <b>
          Unteraufgaben {subs.length > 0 && <span className="muted small">{subs.filter((s) => s.done).length}/{subs.length}</span>}
        </b>
        {subs.map((s, k) => (
          <div key={s.id} className={'td-sub' + (s.done ? ' done' : '')}>
            <button type="button" className="td-check small" role="checkbox" aria-checked={!!s.done} aria-label={s.text} onClick={() => set({ subtasks: subs.map((x) => (x.id === s.id ? { ...x, done: !s.done } : x)) })}>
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
