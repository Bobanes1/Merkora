import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  createTaskHomework,
  formatDueLabel,
  homeworkChecklistProgress,
  nextRecurringHomework,
  sortHomeworkDocs,
} from '../../lib/homework';
import { useHomeworkDocs } from '../../lib/useHomework';
import { useData } from '../../lib/store';
import { notify } from '../../lib/undo';
import { dayKey } from '../../lib/util';
import Todos from '../../pages/Todos';
import { DatePicker } from '../DatePicker';
import { EmptyState } from '../EmptyState';
import { IconCheck, IconDoc, IconPlus, IconSparkle } from '../Icons';

type TaskScope = 'all' | 'todos' | 'homework';

export function PlannerTasksTab() {
  const data = useData();
  const { docs: hwDocs, persist: persistHw } = useHomeworkDocs();
  const [scope, setScope] = useState<TaskScope>('all');
  const [showDoneHw, setShowDoneHw] = useState(false);
  const [hwTitle, setHwTitle] = useState('');
  const [hwDue, setHwDue] = useState('');
  const [hwCourseId, setHwCourseId] = useState('');

  const today = dayKey(Date.now());
  const activeCourses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);
  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c.name])), [data.courses]);
  const openHw = useMemo(
    () => sortHomeworkDocs(hwDocs.filter((h) => h.status !== 'done'), today),
    [hwDocs, today],
  );
  const doneHw = useMemo(
    () => hwDocs.filter((h) => h.status === 'done').sort((a, b) => b.updatedAt - a.updatedAt),
    [hwDocs],
  );
  const openTodosCount = useMemo(() => (data.todos ?? []).filter((t) => !t.doneAt).length, [data.todos]);
  const totalOpen = openTodosCount + openHw.length;

  const addQuickHomework = (e: FormEvent) => {
    e.preventDefault();
    const clean = hwTitle.trim();
    if (!clean) return;
    const item = createTaskHomework({
      title: clean,
      courseId: hwCourseId || undefined,
      dueDate: hwDue || undefined,
    });
    persistHw((list) => [item, ...list]);
    setHwTitle('');
    setHwDue('');
  };

  const toggleHwDone = (id: string, isDone: boolean) => {
    const now = Date.now();
    let spawned: { title: string; dueDate?: string } | null = null;
    persistHw((prev) => {
      const target = prev.find((x) => x.id === id);
      const updated = prev.map((x) =>
        x.id === id ? { ...x, status: isDone ? ('open' as const) : ('done' as const), updatedAt: now } : x,
      );
      if (isDone || !target) return updated;
      const fol = nextRecurringHomework(target, now);
      if (!fol) return updated;
      const alreadyExists = updated.some(
        (x) => x.seriesId && fol.seriesId && x.seriesId === fol.seriesId && x.seriesNumber === fol.seriesNumber,
      );
      if (alreadyExists) return updated;
      spawned = { title: fol.title, dueDate: fol.dueDate };
      return [fol, ...updated];
    });
    if (spawned) {
      const info = spawned as { title: string; dueDate?: string };
      notify(`Nächste Folge angelegt: ${info.title}${info.dueDate ? ` (${info.dueDate})` : ''}`);
    }
  };

  return (
    <div className="pl-tasks">
      <div className="row-gap between" style={{ flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
        <div className="seg compact" role="tablist" aria-label="Aufgaben filtern">
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'all'}
            className={scope === 'all' ? 'on' : ''}
            onClick={() => setScope('all')}
          >
            Alle{totalOpen > 0 ? ` (${totalOpen})` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'todos'}
            className={scope === 'todos' ? 'on' : ''}
            onClick={() => setScope('todos')}
          >
            To-dos{openTodosCount > 0 ? ` (${openTodosCount})` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'homework'}
            className={scope === 'homework' ? 'on' : ''}
            onClick={() => setScope('homework')}
          >
            Hausaufgaben{openHw.length > 0 ? ` (${openHw.length})` : ''}
          </button>
        </div>

        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <Link to="/planner?tab=calendar&plan=1" className="btn ghost sm">
            <IconSparkle size={14} /> Tag automatisch planen
          </Link>
          <Link to="/homework" className="btn outline sm">
            <IconDoc size={14} /> Hausaufgaben-Studio
          </Link>
        </div>
      </div>

      {scope === 'homework' ? (
        <section className="panel pl-hw-card">
          <div className="panel-head">
            <div>
              <h2>Hausaufgaben &amp; Abgaben</h2>
              <p className="muted small">Alle Aufgaben und Arbeitsblätter aus deinen Fächern &amp; dem Hausaufgaben-Studio.</p>
            </div>
          </div>

          <form className="row-gap" style={{ flexWrap: 'wrap', marginBottom: 12 }} onSubmit={addQuickHomework}>
            <input
              type="text"
              className="input grow"
              style={{ minWidth: 200 }}
              placeholder="Neue Hausaufgabe oder Abgabe …"
              aria-label="Neue Hausaufgabe"
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
            />
            {activeCourses.length > 0 && (
              <select
                className="input"
                style={{ width: 'auto', minWidth: 140 }}
                aria-label="Fach zuordnen"
                value={hwCourseId}
                onChange={(e) => setHwCourseId(e.target.value)}
              >
                <option value="">Ohne Fach</option>
                {activeCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
            <DatePicker
              value={hwDue}
              onChange={setHwDue}
              placeholder="Fällig"
              compact
              ariaLabel="Abgabedatum"
            />
            <button type="submit" className="btn primary sm" disabled={!hwTitle.trim()}>
              <IconPlus size={14} /> Hinzufügen
            </button>
          </form>

          {openHw.length === 0 ? (
            <EmptyState
              icon={<IconDoc size={24} />}
              title="Keine offenen Hausaufgaben"
              text="Trag oben direkt eine Aufgabe ein oder lade ein PDF-Arbeitsblatt im Hausaufgaben-Studio hoch."
              action={
                <Link to="/homework" className="btn outline sm">
                  <IconDoc size={14} /> Arbeitsblatt im Studio öffnen
                </Link>
              }
            />
          ) : (
            <div className="pl-hw-list">
              {openHw.map((hw) => {
                const prog = homeworkChecklistProgress(hw);
                const cName = hw.courseId ? courseMap.get(hw.courseId) : undefined;
                const due = formatDueLabel(hw.dueDate, today);
                return (
                  <div key={hw.id} className="pl-hw-row">
                    <button
                      type="button"
                      className="todo-check"
                      aria-label={`„${hw.title}“ als erledigt markieren`}
                      onClick={() => toggleHwDone(hw.id, false)}
                    >
                      <IconCheck size={11} style={{ opacity: 0.3 }} />
                    </button>
                    <div className="grow">
                      <Link to={`/homework?doc=${encodeURIComponent(hw.id)}`} className="pl-hw-title">
                        {hw.title}
                      </Link>
                      <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                        {cName && <span className="small muted">{cName}</span>}
                        {due && <span className={`hw-due-pill tone-${due.tone}`}>{due.text}</span>}
                        {prog.total > 0 && (
                          <span className="small muted">
                            Checkliste {prog.done}/{prog.total}
                          </span>
                        )}
                      </div>
                    </div>
                    <Link to={`/homework?doc=${encodeURIComponent(hw.id)}`} className="btn ghost sm">
                      Öffnen
                    </Link>
                  </div>
                );
              })}
            </div>
          )}

          {doneHw.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                className="link-btn small muted"
                aria-expanded={showDoneHw}
                onClick={() => setShowDoneHw((v) => !v)}
              >
                {showDoneHw ? 'Erledigte ausblenden' : `Erledigte Hausaufgaben (${doneHw.length}) anzeigen`}
              </button>
              {showDoneHw && (
                <div className="pl-hw-list" style={{ marginTop: 8 }}>
                  {doneHw.map((hw) => {
                    const cName = hw.courseId ? courseMap.get(hw.courseId) : undefined;
                    return (
                      <div key={hw.id} className="pl-hw-row" style={{ opacity: 0.72 }}>
                        <button
                          type="button"
                          className="todo-check"
                          aria-label={`„${hw.title}“ wieder öffnen`}
                          onClick={() => toggleHwDone(hw.id, true)}
                        >
                          <IconCheck size={11} />
                        </button>
                        <div className="grow">
                          <Link
                            to={`/homework?doc=${encodeURIComponent(hw.id)}`}
                            className="pl-hw-title"
                            style={{ textDecoration: 'line-through' }}
                          >
                            {hw.title}
                          </Link>
                          {cName && <span className="small muted">{cName}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <div className="pl-tasks-stack">
          {scope === 'all' && openHw.length > 0 && (
            <section className="panel pl-hw-card">
              <div className="panel-head">
                <div>
                  <h2>Hausaufgaben &amp; Abgaben ({openHw.length})</h2>
                  <p className="muted small">Mit deinen Fächern und dem Hausaufgaben-Studio verknüpft.</p>
                </div>
                {openHw.length > 5 && (
                  <button type="button" className="btn ghost sm" onClick={() => setScope('homework')}>
                    Alle {openHw.length} anzeigen
                  </button>
                )}
              </div>
              <div className="pl-hw-list">
                {openHw.slice(0, 5).map((hw) => {
                  const prog = homeworkChecklistProgress(hw);
                  const cName = hw.courseId ? courseMap.get(hw.courseId) : undefined;
                  const due = formatDueLabel(hw.dueDate, today);
                  return (
                    <div key={hw.id} className="pl-hw-row">
                      <button
                        type="button"
                        className="todo-check"
                        aria-label={`„${hw.title}“ als erledigt markieren`}
                        onClick={() => toggleHwDone(hw.id, false)}
                      >
                        <IconCheck size={11} style={{ opacity: 0.3 }} />
                      </button>
                      <div className="grow">
                        <Link to={`/homework?doc=${encodeURIComponent(hw.id)}`} className="pl-hw-title">
                          {hw.title}
                        </Link>
                        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                          {cName && <span className="small muted">{cName}</span>}
                          {due && <span className={`hw-due-pill tone-${due.tone}`}>{due.text}</span>}
                          {prog.total > 0 && (
                            <span className="small muted">
                              Checkliste {prog.done}/{prog.total}
                            </span>
                          )}
                        </div>
                      </div>
                      <Link to={`/homework?doc=${encodeURIComponent(hw.id)}`} className="btn ghost sm">
                        Öffnen
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <Todos embedded />
        </div>
      )}
    </div>
  );
}
