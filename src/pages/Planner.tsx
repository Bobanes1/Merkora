import { Suspense, lazy, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PanelSkeleton } from '../components/EmptyState';
import { IconCalendar, IconChecklist, IconClock, IconPlanner, IconTarget } from '../components/Icons';
import { countdownText, upcomingExams } from '../lib/exams';
import { usesUniTerms } from '../lib/focusProfiles';
import { nextPlannerEvent } from '../lib/planner';
import { fmtMin } from '../lib/timetable';
import { useData } from '../lib/store';

const PlannerCalendarTab = lazy(() =>
  import('../components/planner/PlannerCalendarTab').then((m) => ({ default: m.PlannerCalendarTab })),
);
const PlannerTasksTab = lazy(() =>
  import('../components/planner/PlannerTasksTab').then((m) => ({ default: m.PlannerTasksTab })),
);
const PlannerGradesTab = lazy(() =>
  import('../components/planner/PlannerGradesTab').then((m) => ({ default: m.PlannerGradesTab })),
);

export type PlannerTab = 'todos' | 'calendar' | 'grades';

function resolvePlannerTab(raw: string | null, sub: string | null, exam: string | null): PlannerTab {
  if (raw === 'calendar' || raw === 'exams' || raw === 'week') return 'calendar';
  if (raw === 'todos' && sub === 'plan') return 'calendar';
  if (raw === 'grades' || raw === 'semester') return 'grades';
  if (exam) return 'calendar';
  return 'todos';
}

export default function Planner() {
  const [params, setParams] = useSearchParams();
  const data = useData();
  const rawTab = params.get('tab');
  const rawSub = params.get('sub');
  const rawExam = params.get('exam');
  const tab = resolvePlannerTab(rawTab, rawSub, rawExam);
  const uniTerms = usesUniTerms(data.settings.focusProfile);

  const tabs: { id: PlannerTab; label: string }[] = [
    { id: 'todos', label: 'Aufgaben' },
    { id: 'calendar', label: 'Kalender' },
    { id: 'grades', label: uniTerms ? 'Module & Noten' : 'Fächer & Noten' },
  ];

  useEffect(() => {
    document.title = 'Planer – Merkora';
  }, []);

  const setTab = (nextTab: PlannerTab) => {
    const next = new URLSearchParams(params);
    if (nextTab === 'todos') next.delete('tab');
    else next.set('tab', nextTab);
    next.delete('sub');
    next.delete('plan');
    next.delete('exam');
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
              <p className="muted small">
                {uniTerms
                  ? 'Aufgaben, Kalender, Prüfungen, Module & Noten an einem Ort.'
                  : 'Aufgaben, Kalender, Prüfungen, Fächer & Noten an einem Ort.'}
              </p>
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
          {tabs.map((t) => (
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
              {t.id === 'grades' && <IconTarget size={14} />}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <Suspense fallback={<PanelSkeleton lines={4} label="Planer wird geladen" />}>
        {tab === 'todos' && <PlannerTasksTab />}
        {tab === 'calendar' && <PlannerCalendarTab />}
        {tab === 'grades' && <PlannerGradesTab />}
      </Suspense>
    </div>
  );
}
