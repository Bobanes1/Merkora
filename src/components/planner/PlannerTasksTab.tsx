import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { homeworkChecklistProgress, sortHomeworkDocs, updateHomeworkDocs } from '../../lib/homework';
import { useHomeworkDocs } from '../../lib/useHomework';
import { useData } from '../../lib/store';
import { dayKey } from '../../lib/util';
import Todos from '../../pages/Todos';
import { IconCheck, IconChecklist, IconDoc, IconSparkle } from '../Icons';
import { WorkPlanner } from '../tools/WorkPlanner';

export function PlannerTasksTab() {
  const [params, setParams] = useSearchParams();
  const data = useData();
  const { docs: hwDocs } = useHomeworkDocs();
  const sub = params.get('sub') === 'plan' ? 'plan' : 'todos';

  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c.name])), [data.courses]);
  const openHw = useMemo(() => sortHomeworkDocs(hwDocs.filter((h) => h.status !== 'done'), dayKey(Date.now())), [hwDocs]);

  const setSub = (nextSub: 'todos' | 'plan') => {
    const next = new URLSearchParams(params);
    next.set('tab', 'todos');
    if (nextSub === 'plan') next.set('sub', 'plan');
    else next.delete('sub');
    setParams(next);
  };

  return (
    <div className="pl-tasks">
      <div className="pl-subswitch" role="tablist" aria-label="Aufgabenbereich wählen">
        <button
          type="button"
          role="tab"
          aria-selected={sub === 'todos'}
          className={`chip${sub === 'todos' ? ' on' : ''}`}
          onClick={() => setSub('todos')}
        >
          <IconChecklist size={14} /> Aufgaben &amp; Abgaben
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sub === 'plan'}
          className={`chip${sub === 'plan' ? ' on' : ''}`}
          onClick={() => setSub('plan')}
        >
          <IconSparkle size={14} /> Arbeitsplanung (Tag &amp; Pausen)
        </button>
      </div>

      {sub === 'plan' ? (
        <WorkPlanner />
      ) : (
        <div className="pl-tasks-stack">
          {openHw.length > 0 && (
            <section className="panel pl-hw-card">
              <div className="panel-head">
                <div>
                  <h2>Offene Hausaufgaben &amp; Abgaben ({openHw.length})</h2>
                  <p className="muted small">Direkt aus deinen Kursen &amp; dem Hausaufgaben-Studio synchronisiert.</p>
                </div>
                <Link to="/homework" className="btn outline sm">
                  <IconDoc size={14} /> Alle im Studio öffnen
                </Link>
              </div>
              <div className="pl-hw-list">
                {openHw.slice(0, 6).map((hw) => {
                  const prog = homeworkChecklistProgress(hw);
                  const cName = hw.courseId ? courseMap.get(hw.courseId) : undefined;
                  return (
                    <div key={hw.id} className="pl-hw-row">
                      <button
                        type="button"
                        className="todo-check"
                        aria-label={`„${hw.title}“ als erledigt markieren`}
                        onClick={() =>
                          updateHomeworkDocs((prev) =>
                            prev.map((x) => (x.id === hw.id ? { ...x, status: 'done', updatedAt: Date.now() } : x)),
                          )
                        }
                      >
                        <IconCheck size={11} style={{ opacity: 0.3 }} />
                      </button>
                      <div className="grow">
                        <Link to={`/homework?doc=${encodeURIComponent(hw.id)}`} className="pl-hw-title">
                          {hw.title}
                        </Link>
                        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                          {cName && <span className="small muted">{cName}</span>}
                          {hw.dueDate && <span className="pill">Fällig: {hw.dueDate}</span>}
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
