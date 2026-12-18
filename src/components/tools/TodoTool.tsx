import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { isLeech } from '../../lib/cardLinks';
import { pomodoro, usePomodoroMeta } from '../../lib/pomodoro';
import { addTodo, deckUrl, deleteTodo, reorderTodos, toggleTodo, updateTodo, useStore } from '../../lib/store';
import { dueText, groupMinutes, parseQuickTodo, PRIORITY_LABEL, REPEAT_LABEL, subtaskProgress, todoGroups, todoSuggestions, type Todo } from '../../lib/todos';
import { toolWindows } from '../../lib/toolWindows';
import { DAY, dayKey } from '../../lib/util';
import { PHASE_LABEL } from '../../lib/workPlan';
import { DatePicker } from '../DatePicker';
import { IconCalendar, IconCheck, IconChecklist, IconClock, IconFlag, IconHash, IconPlay, IconPlus, IconPractice, IconRepeat, IconSparkle } from '../Icons';
import { SelectMenu } from '../SelectMenu';

/**
 * Redesigned To-do List for Merkora Tools & floating popup window.
 * Supports planned durations, Arbeitsplanung phase badges (Einstieg/Hauptteil/Abschluss),
 * Skill & Deck links, group minute totals, drag & drop reordering, and one-click Pomodoro start per task.
 */
export function TodoTool({ compact = false }: { compact?: boolean }) {
  const data = useStore((s) => s.data);
  const todos = data.todos ?? [];
  const skills = data.skills ?? [];
  const { activeTodoId } = usePomodoroMeta();

  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  const [minutes, setMinutes] = useState('');
  const [deckId, setDeckId] = useState('');
  const [skillId, setSkillId] = useState('');
  const [showOpts, setShowOpts] = useState(!compact);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [showDone, setShowDone] = useState(false);
  const [popped, setPopped] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const now = Date.now();
  const today = dayKey(now);
  const tomorrow = dayKey(now + DAY);
  const groups = todoGroups(todos, now);
  const doneItems = todos.filter((t) => t.doneAt);
  const ideas = todoSuggestions({
    exams: data.exams,
    decks: data.decks.map((d) => ({ id: d.id, name: d.name, leeches: d.cards.filter(isLeech).length })),
    todos: todos.filter((t) => !t.doneAt),
  });

  const quickTargets = useMemo(() => {
    const activeDecks = data.decks.filter((d) => !d.archived);
    const list: { id: string; name: string }[] = activeDecks.map((d) => ({ id: d.id, name: d.name }));
    const seen = new Set(list.map((d) => d.name.toLowerCase()));
    for (const c of data.courses) {
      if (c.archived || seen.has(c.name.toLowerCase())) continue;
      const firstDeck = activeDecks.find((d) => d.courseId === c.id);
      if (firstDeck) {
        list.push({ id: firstDeck.id, name: c.name });
        seen.add(c.name.toLowerCase());
      }
    }
    return list;
  }, [data.decks, data.courses]);
  const deckNames = useMemo(() => new Map(data.decks.map((d) => [d.id, d.name])), [data.decks]);
  const parsed = text.trim() ? parseQuickTodo(text, quickTargets, now) : null;
  const hasParsedMeta = Boolean(
    parsed && (parsed.due || parsed.time || parsed.priority || parsed.minutes || parsed.repeat || parsed.deckId),
  );

  const add = () => {
    const raw = text.trim();
    if (!raw) return;
    const q = parseQuickTodo(raw, quickTargets, Date.now());
    const mins = Number(minutes);
    const resolvedMinutes = mins >= 1 ? Math.min(480, Math.round(mins)) : q.minutes;
    addTodo({
      text: q.text || raw,
      due: due || q.due || undefined,
      time: q.time,
      priority: q.priority,
      repeat: q.repeat,
      deckId: deckId || q.deckId || undefined,
      skillId: skillId || undefined,
      minutes: resolvedMinutes,
    });
    setText('');
    setDue('');
    setMinutes('');
    setDeckId('');
    setSkillId('');
  };

  const check = (t: Todo) => {
    if (!t.doneAt) {
      setPopped(t.id);
      setTimeout(() => setPopped(null), 450);
      if (activeTodoId === t.id) pomodoro.setActiveTodo(null);
    }
    toggleTodo(t.id);
  };

  const saveEdit = (t: Todo) => {
    const v = draft.trim();
    if (v && v !== t.text) updateTodo(t.id, { text: v });
    setEditing(null);
  };

  const startTimerFor = (t: Todo) => {
    pomodoro.startForTodo(t.id, t.minutes);
    toolWindows.open('pomodoro');
  };

  const clearDone = () => {
    for (const t of doneItems) deleteTodo(t.id);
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

  const row = (t: Todo, group: string, list: Todo[]) => {
    const deck = t.deckId ? data.decks.find((d) => d.id === t.deckId) : undefined;
    const skill = t.skillId ? skills.find((s) => s.id === t.skillId) : undefined;
    const exam = t.examId ? data.exams.find((e) => e.id === t.examId) : undefined;
    const sub = subtaskProgress(t);
    const isActive = activeTodoId === t.id && !t.doneAt;
    return (
      <li
        key={t.id}
        draggable={!t.doneAt && editing !== t.id}
        onDragStart={(e) => {
          setDragId(t.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragOver={(e) => {
          if (!dragId || dragId === t.id || t.doneAt) return;
          e.preventDefault();
          setOverId(t.id);
        }}
        onDragLeave={() => overId === t.id && setOverId(null)}
        onDrop={(e) => {
          e.preventDefault();
          dropOn(t.id, list);
        }}
        onDragEnd={() => (setDragId(null), setOverId(null))}
        className={`todo tool-todo ${t.doneAt ? 'done' : ''} ${group === 'overdue' ? 'overdue' : ''} ${isActive ? 'active-timer' : ''} ${popped === t.id ? 'pop' : ''} ${overId === t.id ? 'drag-over' : ''}`}
      >
        <button
          type="button"
          className={`todo-check ${t.priority ? 'prio-' + t.priority : ''}`}
          role="checkbox"
          aria-checked={!!t.doneAt}
          aria-label={t.doneAt ? 'Wieder öffnen' : 'Erledigt'}
          title={t.priority ? `Priorität: ${PRIORITY_LABEL[t.priority]}` : undefined}
          onClick={() => check(t)}
        >
          {(t.doneAt || popped === t.id) && <IconCheck size={13} />}
        </button>

        <div className="tool-todo-main">
          {editing === t.id ? (
            <input
              className="input todo-edit"
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => saveEdit(t)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveEdit(t);
                if (e.key === 'Escape') setEditing(null);
              }}
            />
          ) : (
            <span
              className="todo-text"
              title="Doppelklick zum Bearbeiten"
              onDoubleClick={() => {
                setEditing(t.id);
                setDraft(t.text);
              }}
            >
              {t.text}
            </span>
          )}
          {(t.phase || t.minutes || t.note || t.repeat || sub || deck || skill || exam || (t.due && !t.doneAt)) && (
            <div className="tool-todo-meta">
              {t.phase && !t.doneAt && <span className={`phase-pill p-${t.phase}`}>{PHASE_LABEL[t.phase]}</span>}
              {t.minutes && <span className="min-pill">{t.minutes} Min.</span>}
              {t.repeat && (
                <span className="min-pill" title={REPEAT_LABEL[t.repeat]}>
                  <IconRepeat size={11} />
                </span>
              )}
              {sub && (
                <span className="min-pill" title="Unteraufgaben">
                  <IconChecklist size={11} /> {sub.done}/{sub.total}
                </span>
              )}
              {deck && (
                <Link to={deckUrl(data, deck)} className="todo-tag" title="Deck öffnen">
                  {deck.name}
                </Link>
              )}
              {skill && (
                <Link to={`/skills/${skill.id}`} className="todo-tag todo-skill-tag" title="Skill öffnen">
                  <IconPractice size={11} /> {skill.title}
                </Link>
              )}
              {exam && !deck && (
                <Link to="/planner?tab=grades&sub=modules" className="todo-tag">
                  {exam.title}
                </Link>
              )}
              {t.due && !t.doneAt && <small className="todo-due">{dueText(t.due, now)}</small>}
            </div>
          )}
          {t.note && !t.doneAt && <small className="tool-todo-note">{t.note}</small>}
        </div>

        <div className="tool-todo-btns">
          {!t.doneAt && (
            <button
              type="button"
              className="icon-btn sm tool-todo-play"
              aria-label={`Timer für ${t.text} starten`}
              title={t.minutes ? `Pomodoro (${t.minutes} Min.) starten` : 'Pomodoro starten'}
              onClick={() => startTimerFor(t)}
            >
              <IconPlay size={12} />
            </button>
          )}
          <button type="button" className="icon-btn sm todo-del" aria-label="To-do löschen" onClick={() => deleteTodo(t.id)}>
            ×
          </button>
        </div>
      </li>
    );
  };

  return (
    <div className={`todos tool-todos ${compact ? 'compact' : ''}`}>
      {ideas.length > 0 && (
        <div className="todo-ideas">
          {ideas.map((i) => (
            <button key={i.text} type="button" className="chip" title="Als To-do übernehmen" onClick={() => addTodo(i)}>
              <IconSparkle size={12} /> {i.text}
            </button>
          ))}
        </div>
      )}

      <div className="todo-add">
        <div className="tool-todo-input-row">
          <input
            className="input"
            placeholder="Neues To-do (z. B. morgen !hoch 20min #Fach) …"
            aria-label="Neues To-do"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
          />
          <button type="button" className="btn primary sm" onClick={add} disabled={!text.trim()} aria-label="Hinzufügen">
            <IconPlus size={14} />
          </button>
        </div>
        {hasParsedMeta && parsed && (
          <div className="ht-parsed-preview" aria-live="polite">
            {parsed.due && (
              <span className="ht-chip">
                <IconCalendar size={11} /> {dueText(parsed.due, now)}
                {parsed.time ? ` · ${parsed.time}` : ''}
              </span>
            )}
            {!parsed.due && parsed.time && (
              <span className="ht-chip">
                <IconClock size={11} /> {parsed.time}
              </span>
            )}
            {parsed.priority && (
              <span className={`ht-chip ht-prio-${parsed.priority}`}>
                <IconFlag size={11} /> {PRIORITY_LABEL[parsed.priority]}
              </span>
            )}
            {parsed.minutes && (
              <span className="ht-chip">
                <IconClock size={11} /> {parsed.minutes} Min.
              </span>
            )}
            {parsed.repeat && (
              <span className="ht-chip">
                <IconRepeat size={11} /> {REPEAT_LABEL[parsed.repeat]}
              </span>
            )}
            {parsed.deckId && deckNames.get(parsed.deckId) && (
              <span className="ht-chip">
                <IconHash size={11} /> {deckNames.get(parsed.deckId)}
              </span>
            )}
          </div>
        )}
        {compact && (
          <button type="button" className="link-btn small muted" onClick={() => setShowOpts((v) => !v)}>
            {showOpts ? 'Optionen ausblenden' : 'Datum, Dauer, Deck oder Skill …'}
          </button>
        )}
        {showOpts && (
          <div className="todo-opts">
            <button type="button" className={'chip' + (due === today ? ' active' : '')} onClick={() => setDue(due === today ? '' : today)}>
              Heute
            </button>
            <button type="button" className={'chip' + (due === tomorrow ? ' active' : '')} onClick={() => setDue(due === tomorrow ? '' : tomorrow)}>
              Morgen
            </button>
            <DatePicker
              value={due}
              onChange={setDue}
              placeholder="Datum"
              compact
              className="todo-date-picker"
              ariaLabel="Datum"
            />
            <input
              type="number"
              min={1}
              max={480}
              className="input todo-min"
              placeholder="Min."
              aria-label="Dauer in Minuten"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
            {data.decks.length > 0 && (
              <SelectMenu
                compact
                className="todo-deck-select"
                ariaLabel="Deck"
                value={deckId}
                options={[
                  { value: '', label: 'Kein Deck' },
                  ...data.decks.map((d) => ({ value: d.id, label: d.name, dotColor: 'var(--c2)' })),
                ]}
                onChange={setDeckId}
              />
            )}
            {skills.length > 0 && (
              <SelectMenu
                compact
                className="todo-deck-select"
                ariaLabel="Skill"
                value={skillId}
                options={[
                  { value: '', label: 'Kein Skill' },
                  ...skills.map((s) => ({ value: s.id, label: s.title, dotColor: 'var(--c3)' })),
                ]}
                onChange={setSkillId}
              />
            )}
          </div>
        )}
      </div>

      {groups.filter((g) => g.id !== 'done').length === 0 && (
        <div className="tool-empty">
          <p className="muted small">Keine offenen To-dos.</p>
          <Link to="/planner?tab=calendar&plan=1" className="btn outline sm">
            <IconSparkle size={14} /> Tag automatisch planen
          </Link>
        </div>
      )}

      {groups
        .filter((g) => g.id !== 'done')
        .map((g) => {
          const mins = groupMinutes(g.items);
          return (
            <div key={g.id} className={`todo-group g-${g.id}`}>
              <small className="todo-group-label">
                {g.label}
                {mins > 0 && <span className="todo-group-mins"> · {mins} Min.</span>}
              </small>
              <ul className="todo-list">{g.items.map((t) => row(t, g.id, g.items))}</ul>
            </div>
          );
        })}

      {doneItems.length > 0 && (
        <div className="todo-group g-done">
          <div className="tool-done-head">
            <button type="button" className="link-btn todo-group-label" aria-expanded={showDone} onClick={() => setShowDone((v) => !v)}>
              Erledigt ({doneItems.length})
            </button>
            {showDone && (
              <button type="button" className="link-btn small muted" onClick={clearDone}>
                Alle entfernen
              </button>
            )}
          </div>
          {showDone && (
            <ul className="todo-list">
              {groups
                .find((g) => g.id === 'done')
                ?.items.map((t) => row(t, 'done', doneItems))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
