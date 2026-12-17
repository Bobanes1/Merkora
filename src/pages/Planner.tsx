import { Suspense, lazy, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IconCalendar, IconChecklist, IconClock, IconPlanner, IconTarget } from '../components/Icons';
import { countdownText, upcomingExams } from '../lib/exams';
import { nextPlannerEvent } from '../lib/planner';
import { fmtMin } from '../lib/timetable';
import { useData } from '../lib/store';

const PlannerCalendarTab = lazy(() =>
  import('../components/planner/PlannerCalendarTab').then((m) => ({ default: m.PlannerCalendarTab })),
);
const SemesterTab = lazy(() =>
  import('../components/planner/SemesterTab').then((m) => ({ default: m.SemesterTab })),
);
const PlannerTasksTab = lazy(() =>
  import('../components/planner/PlannerTasksTab').then((m) => ({ default: m.PlannerTasksTab })),
);
const PlannerGradesTab = lazy(() =>
  import('../components/planner/PlannerGradesTab').then((m) => ({ default: m.PlannerGradesTab })),
);

export type PlannerTab = 'todos' | 'calendar' | 'semester' | 'grades';

const TABS: { id: PlannerTab; label: string }[] = [
  { id: 'todos', label: 'To-dos & Aufgaben' },
  { id: 'calendar', label: 'Kalender' },
  { id: 'semester', label: 'Semester & Module' },
  { id: 'grades', label: 'Noten & Prognose' },
];

function resolvePlannerTab(raw: string | null): PlannerTab {
  if (raw === 'calendar' || raw === 'exams' || raw === 'week') return 'calendar';
  if (raw === 'semester') return 'semester';
  if (raw === 'grades') return 'grades';
  return 'todos';
}

export default function Planner() {
  const [params, setParams] = useSearchParams();
  const data = useData();
  const tab = resolvePlannerTab(params.get('tab'));

  useEffect(() => {
    document.title = 'Planer – Merkora';
  }, []);

  const setTab = (nextTab: PlannerTab) => {
    const next = new URLSearchParams(params);
    if (nextTab === 'todos') next.delete('tab');
    else next.set('tab', nextTab);
    if (nextTab !== 'todos') next.delete('sub');
    setParams(next);
  };

  const nextEv = useMemo(() => nextPlannerEvent(data), [data]);
  const openTodos = useMemo(() => (data.todos ?? []).filter((t) => !t.doneAt).length, [data.todos]);
  const nextExam = useMemo(() => upcomingExams(data)[0] ?? null, [data]);

  return (
    <div className="page wide planner-page">
      <header className="pl-head">
        <div className="pl-head-main">
          <div className="pl-title-row">
            <span className="pl-head-ico" aria-hidden="true">
              <IconPlanner size={22} />
            </span>
            <div>
              <h1>Planer</h1>
              <p className="muted small">To-dos, Kalender, Prüfungen, Semester &amp; Noten an einem Ort.</p>
            </div>
          </div>

          <div className="pl-head-pills">
            {openTodos > 0 && (
              <button type="button" className="pill" onClick={() => setTab('todos')}>
                <IconChecklist size={12} /> {openTodos} {openTodos === 1 ? 'Aufgabe' : 'Aufgaben'}
              </button>
            )}
            {nextExam && (
              <button type="button" className="pill" onClick={() => setTab('calendar')}>
                <IconCalendar size={12} /> {nextExam.title} · {countdownText(nextExam)}
              </button>
            )}
            {nextEv && (
              <button type="button" className={`pill${nextEv.activeNow ? ' on' : ''}`} onClick={() => setTab('calendar')}>
                <IconClock size={12} /> {nextEv.activeNow ? 'Läuft:' : 'Nächstes:'} {nextEv.title} ({fmtMin(nextEv.startMin)})
              </button>
            )}
          </div>
        </div>

        <nav className="pl-tabs" role="tablist" aria-label="Planer-Bereiche">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`pl-tab${tab === t.id ? ' on' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.id === 'todos' && <IconChecklist size={14} />}
              {t.id === 'calendar' && <IconCalendar size={14} />}
              {t.id === 'semester' && <IconClock size={14} />}
              {t.id === 'grades' && <IconTarget size={14} />}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <Suspense
        fallback={
          <section className="panel tool-skel" role="status" aria-label="Planer wird geladen">
            <div className="tool-skel-bar w40" />
            <div className="tool-skel-bar w75" />
          </section>
        }
      >
        {tab === 'todos' && <PlannerTasksTab />}
        {tab === 'calendar' && <PlannerCalendarTab />}
        {tab === 'semester' && <SemesterTab />}
        {tab === 'grades' && <PlannerGradesTab />}
      </Suspense>
    </div>
  );
}
