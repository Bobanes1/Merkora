import { useState } from 'react';
import { Link } from 'react-router-dom';
import { pomodoro, usePomodoro, usePomodoroMeta } from '../lib/pomodoro';
import { addTodo, toggleTodo, useData } from '../lib/store';
import {
  dueText,
  parseQuickTodo,
  PRIORITY_LABEL,
  todoGroups,
  type Todo,
} from '../lib/todos';
import { useT } from '../lib/i18n';
import { emitBurst } from '../lib/sparks';
import { undoable } from '../lib/undo';
import { dayKey } from '../lib/util';
import {
  IconCalendar,
  IconCheck,
  IconChevron,
  IconClock,
  IconFlag,
  IconHash,
  IconPlay,
  IconPlus,
} from './Icons';

const SHOWN = 6;

/** Compact dashboard To-do widget styled with Merkora's sidebar icon/pill system. */
export function HomeTodos() {
  const { todos = [], decks } = useData();
  const { l } = useT();
  const { activeTodoId } = usePomodoroMeta();
  const pomo = usePomodoro();
  const [text, setText] = useState('');
  const [doneIds, setDoneIds] = useState<Set<string>>(() => new Set());

  const now = Date.now();
  const today = dayKey(now);
  const groups = todoGroups(todos, now);
  const overdue = groups.find((g) => g.id === 'overdue')?.items ?? [];
  const todayDue = groups.find((g) => g.id === 'today')?.items ?? [];
  const todayItems = [...overdue, ...todayDue];
  const overdueIds = new Set(overdue.map((t) => t.id));
  const allOpen = groups.filter((g) => g.id !== 'done').flatMap((g) => g.items);

  const [scope, setScope] = useState<'today' | 'all'>(() =>
    todayItems.length === 0 && allOpen.length > 0 ? 'all' : 'today',
  );

  const doneTodayCount = todos.filter((t) => t.doneAt && dayKey(t.doneAt) === today).length;
  const totalToday = doneTodayCount + todayItems.length;
  const todayPct = totalToday > 0 ? Math.round((doneTodayCount / totalToday) * 100) : 0;

  const list = scope === 'today' ? todayItems : allOpen;
  const visible = list.slice(0, SHOWN);
  const remaining = list.length - visible.length;

  const deckNames = new Map(decks.map((d) => [d.id, d.name]));

  const parsed = text.trim() ? parseQuickTodo(text, decks, now) : null;
  const hasParsedMeta = Boolean(
    parsed && (parsed.due || parsed.priority || parsed.minutes || parsed.deckId),
  );

  function add(e: React.FormEvent) {
    e.preventDefault();
    const raw = text.trim();
    if (!raw) return;
    addTodo({
      text: parsed?.text || raw,
      due: parsed?.due ?? (scope === 'today' ? today : undefined),
      time: parsed?.time,
      priority: parsed?.priority,
      repeat: parsed?.repeat,
      minutes: parsed?.minutes,
      deckId: parsed?.deckId,
    });
    setText('');
  }

  function check(t: Todo, e: React.MouseEvent<HTMLButtonElement>) {
    emitBurst(e, 'sparks');
    setDoneIds((s) => new Set(s).add(t.id));
    setTimeout(() => {
      undoable(`„${t.text}“ erledigt`, () => toggleTodo(t.id));
      setDoneIds((s) => {
        const n = new Set(s);
        n.delete(t.id);
        return n;
      });
    }, 280);
  }

  return (
    <div className="home-todos">
      <div className="ht-top">
        <div className="ht-tabs" role="tablist" aria-label={l('To-do-Ansicht', 'To-do view', 'Vue des tâches')}>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'today'}
            className={scope === 'today' ? 'ht-tab active' : 'ht-tab'}
            onClick={() => setScope('today')}
          >
            {l('Heute', 'Today', 'Aujourd’hui')}
            {todayItems.length > 0 && <span className="ht-tab-count">{todayItems.length}</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'all'}
            className={scope === 'all' ? 'ht-tab active' : 'ht-tab'}
            onClick={() => setScope('all')}
          >
            {l('Alle', 'All', 'Toutes')}
            {allOpen.length > 0 && <span className="ht-tab-count">{allOpen.length}</span>}
          </button>
        </div>

        {totalToday > 0 && (
          <div className="ht-prog" title={l(`${doneTodayCount} von ${totalToday} Aufgaben heute erledigt`, `${doneTodayCount} of ${totalToday} tasks done today`, `${doneTodayCount} sur ${totalToday} terminées`)}>
            <span className="ht-prog-label">
              {doneTodayCount}/{totalToday}
            </span>
            <span className="ht-prog-bar" aria-hidden="true">
              <span className="ht-prog-fill" style={{ width: `${todayPct}%` }} />
            </span>
          </div>
        )}
      </div>

      <form className="ht-add" onSubmit={add}>
        <input
          className="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={l('To-do hinzufügen (z. B. morgen !hoch 20min #Fach) …', 'Add to-do (e.g. tomorrow !high 20min #Course) …', 'Ajouter une tâche (ex. demain !haut 20min) …')}
          aria-label={l('To-do schnell hinzufügen', 'Quick add to-do', 'Ajouter rapidement')}
        />
        <button
          className="btn primary small"
          type="submit"
          disabled={!text.trim()}
          aria-label={l('To-do hinzufügen', 'Add to-do', 'Ajouter')}
        >
          <IconPlus size={14} />
        </button>
      </form>

      {hasParsedMeta && parsed && (
        <div className="ht-parsed-preview" aria-live="polite">
          {parsed.due && (
            <span className="ht-chip">
              <IconCalendar size={11} /> {dueText(parsed.due, now)}
              {parsed.time ? ` · ${parsed.time}` : ''}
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
          {parsed.deckId && deckNames.get(parsed.deckId) && (
            <span className="ht-chip">
              <IconHash size={11} /> {deckNames.get(parsed.deckId)}
            </span>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <div className={`ht-empty${scope === 'today' && allOpen.length === 0 && doneTodayCount > 0 ? ' is-celebrating' : ''}`}>
          {scope === 'today' && allOpen.length === 0 && doneTodayCount > 0 && (
            <span className="ht-all-done-badge" aria-hidden="true">
              <IconCheck size={14} />
            </span>
          )}
          <div className="ht-empty-text">
            {scope === 'today'
              ? allOpen.length > 0
                ? l('Für heute steht nichts mehr an.', 'Nothing left for today.', 'Plus rien pour aujourd’hui.')
                : doneTodayCount > 0
                  ? l('Alles erledigt — nichts offen.', 'All done — nothing open.', 'Tout est terminé.')
                  : l('Noch keine Aufgaben für heute.', 'No tasks for today yet.', 'Aucune tâche pour aujourd’hui.')
              : l('Noch keine offenen To-dos.', 'No open to-dos yet.', 'Aucune tâche ouverte.')}
          </div>
          {scope === 'today' && allOpen.length > 0 && (
            <button type="button" className="btn ghost small" onClick={() => setScope('all')}>
              {l(`Alle ${allOpen.length} offenen ansehen`, `View all ${allOpen.length} open`, `Voir les ${allOpen.length} ouvertes`)}
            </button>
          )}
        </div>
      ) : (
        <ul className="ht-list">
          {visible.map((t) => {
            const late = overdueIds.has(t.id);
            const active = pomo.running && activeTodoId === t.id;
            const deckName = t.deckId ? deckNames.get(t.deckId) : undefined;
            const hasMeta = Boolean(t.priority || t.due || t.minutes || deckName);
            return (
              <li
                key={t.id}
                className={`ht-row${doneIds.has(t.id) ? ' pop' : ''}`}
              >
                <button
                  type="button"
                  className="todo-check"
                  onClick={(e) => check(t, e)}
                  aria-label={`„${t.text}“ abhaken`}
                >
                  {doneIds.has(t.id) && <IconCheck size={12} />}
                </button>
                <div className="ht-main">
                  <Link to={`/planner?tab=todos&todo=${t.id}`} className="ht-text">
                    {t.text}
                  </Link>
                  {hasMeta && (
                    <div className="ht-meta">
                      {t.priority && (
                        <span className={`ht-prio ht-prio-${t.priority}`}>
                          <IconFlag size={10} /> {PRIORITY_LABEL[t.priority]}
                        </span>
                      )}
                      {t.due && (
                        <span className={late ? 'ht-due late' : 'ht-due'}>
                          {dueText(t.due, now)}
                          {t.time ? ` ${t.time}` : ''}
                        </span>
                      )}
                      {t.minutes && (
                        <span className="ht-tag">
                          <IconClock size={10} /> {t.minutes} Min.
                        </span>
                      )}
                      {deckName && <span className="ht-tag">#{deckName}</span>}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className={`icon-btn ht-play${active ? ' active' : ''}`}
                  onClick={() => pomodoro.startForTodo(t.id, t.minutes)}
                  title={active ? 'Läuft im Fokus-Timer' : 'Fokus-Timer für dieses To-do starten'}
                  aria-label={`Fokus-Timer für ${t.text}`}
                >
                  <IconPlay size={12} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {remaining > 0 && (
        <Link to={`/planner?tab=todos&view=${scope === 'all' ? 'all' : 'today'}`} className="small-link ht-more">
          {l(`+ ${remaining} weitere To-dos anzeigen`, `+ ${remaining} more to-dos`, `+ ${remaining} autres tâches`)} <IconChevron size={12} />
        </Link>
      )}
    </div>
  );
}
