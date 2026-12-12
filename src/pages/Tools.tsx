import { Suspense, lazy, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IconChevronDown, IconHome, IconMoon } from '../components/Icons';
import { Sheet } from '../components/Sheet';
import { Lab, LAB_DEFAULTS, LAB_TITLES } from '../components/labs/Labs';
import { BreathingTool } from '../components/tools/BreathingTool';
import { CalculatorTool } from '../components/tools/CalculatorTool';
import { PomodoroTool } from '../components/tools/PomodoroTool';
import { ScratchpadTool } from '../components/tools/ScratchpadTool';
import { SoundsTool } from '../components/tools/SoundsTool';
import { ToolsHub } from '../components/tools/ToolsHub';
import { ToolsTopbar } from '../components/tools/ToolsTopbar';
import { TOOL_ICONS } from '../components/tools/toolIcons';
import { WorkPlanner } from '../components/tools/WorkPlanner';
import { useAmbient } from '../lib/ambient';
import { usePhone } from '../lib/phone';
import { recordRecentItem } from '../lib/recentActivity';
import { fmtClock, usePomodoro } from '../lib/pomodoro';
import { remaining } from '../lib/pomodoroRule';
import { setSettings, useStore } from '../lib/store';
import {
  TOOL_CATALOG,
  TOOL_GROUPS,
  getToolMeta,
  isToolId,
  pushRecentTool,
  resolveToolTab,
  type ToolId,
  type ToolsRouteTab,
} from '../lib/toolsCatalog';
import { DAY, dayKey } from '../lib/util';
import CalendarPage from './Calendar';
import Todos from './Todos';

const AlgoLabTool = lazy(() => import('../components/tools/AlgoLabTool').then((m) => ({ default: m.AlgoLabTool })));
const CodePlaygroundTool = lazy(() => import('../components/tools/CodePlaygroundTool').then((m) => ({ default: m.CodePlaygroundTool })));
const FocusRoomOverlay = lazy(() => import('../components/tools/FocusRoomOverlay').then((m) => ({ default: m.FocusRoomOverlay })));
const GradeCalcTool = lazy(() => import('../components/tools/GradeCalcTool').then((m) => ({ default: m.GradeCalcTool })));
const LogicSimTool = lazy(() => import('../components/tools/LogicSimTool').then((m) => ({ default: m.LogicSimTool })));
const Models3DTool = lazy(() => import('../components/tools/Models3DTool').then((m) => ({ default: m.Models3DTool })));
const NetLabTool = lazy(() => import('../components/tools/NetLabTool').then((m) => ({ default: m.NetLabTool })));
const PeriodicTableTool = lazy(() => import('../components/tools/PeriodicTableTool').then((m) => ({ default: m.PeriodicTableTool })));
const TradingSimTool = lazy(() => import('../components/tools/TradingSimTool').then((m) => ({ default: m.TradingSimTool })));
const PianoTool = lazy(() => import('../components/tools/PianoTool').then((m) => ({ default: m.PianoTool })));
const VisualLibraryTool = lazy(() => import('../components/tools/VisualLibraryTool').then((m) => ({ default: m.VisualLibraryTool })));
const WhiteboardTool = lazy(() => import('../components/tools/WhiteboardTool').then((m) => ({ default: m.WhiteboardTool })));
const TimetableTool = lazy(() => import('../components/tools/TimetableTool').then((m) => ({ default: m.TimetableTool })));
const PdfToolsTool = lazy(() => import('../components/tools/PdfToolsTool').then((m) => ({ default: m.PdfToolsTool })));
const PhysicsLabTool = lazy(() => import('../components/tools/PhysicsLabTool').then((m) => ({ default: m.PhysicsLabTool })));
const ChemistryLabTool = lazy(() => import('../components/tools/ChemistryLabTool').then((m) => ({ default: m.ChemistryLabTool })));
const TimelineStudioTool = lazy(() => import('../components/tools/TimelineStudioTool').then((m) => ({ default: m.TimelineStudioTool })));
const DiagramStudioTool = lazy(() => import('../components/tools/DiagramStudioTool').then((m) => ({ default: m.DiagramStudioTool })));
const LanguageStudioTool = lazy(() => import('../components/tools/LanguageStudioTool').then((m) => ({ default: m.LanguageStudioTool })));
const MissionsTool = lazy(() => import('../components/tools/MissionsTool').then((m) => ({ default: m.MissionsTool })));
const CaseStudioTool = lazy(() => import('../components/tools/CaseStudioTool').then((m) => ({ default: m.CaseStudioTool })));
const LinuxSandboxTool = lazy(() => import('../components/tools/LinuxSandboxTool').then((m) => ({ default: m.LinuxSandboxTool })));

const RECENT_KEY = 'merkora.recentTools';

function readRecentTools(): ToolId[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x): x is ToolId => isToolId(x)).slice(0, 4) : [];
  } catch {
    return [];
  }
}

/** Phone: grouped area picker sheet with Übersicht & live badges. */
function ToolPicker({
  tab,
  setTab,
  badges,
}: {
  tab: ToolsRouteTab;
  setTab: (t: ToolsRouteTab) => void;
  badges: Partial<Record<ToolId, string>>;
}) {
  const [open, setOpen] = useState(false);
  const cur = tab === 'hub' ? null : getToolMeta(tab);
  const CurIcon = cur ? TOOL_ICONS[cur.id] : IconHome;

  return (
    <>
      <button
        type="button"
        className={`tools-picker mode-${cur ? cur.id : 'hub'}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span className="tools-picker-icon">
          <CurIcon size={18} />
        </span>
        <span className="grow">
          <small>{cur ? TOOL_GROUPS.find((g) => g.id === cur.group)?.label : 'Merkora Tools'}</small>
          <b>{cur ? cur.label : 'Alle Tools'}</b>
        </span>
        {cur && badges[cur.id] && <span className="tab-badge">{badges[cur.id]}</span>}
        <IconChevronDown size={18} />
      </button>
      {open && (
        <Sheet title="Merkora Tools" onClose={() => setOpen(false)}>
          <div className="sheet-list" role="listbox" aria-label="Bereich wählen">
            <div className="sheet-group">
              <button
                type="button"
                role="option"
                aria-selected={tab === 'hub'}
                className={`mode-hub ${tab === 'hub' ? 'on' : ''}`}
                onClick={() => (setTab('hub'), setOpen(false))}
              >
                <IconHome size={19} /> <span className="grow">Alle Tools</span>
              </button>
            </div>
            {TOOL_GROUPS.map((g) => (
              <div key={g.id} className="sheet-group">
                <small className="muted sheet-group-label">{g.label}</small>
                {TOOL_CATALOG.filter((t) => t.group === g.id).map((t) => {
                  const Icon = TOOL_ICONS[t.id];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="option"
                      aria-selected={t.id === tab}
                      className={`mode-${t.id} ${t.id === tab ? 'on' : ''}`}
                      onClick={() => (setTab(t.id), setOpen(false))}
                    >
                      <Icon size={19} /> <span className="grow">{t.label}</span>
                      {badges[t.id] && <span className="tab-badge">{badges[t.id]}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}

/**
 * Merkora Tools: full-width Studio Hub + single-tool workspace with slim Quick-Switcher topbar (no second sidebar).
 */
export default function Tools() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const rawTab = params.get('tab');
  const tab = resolveToolTab(rawTab);
  const phone = usePhone();
  const [recentIds, setRecentIds] = useState<ToolId[]>(() => readRecentTools());
  const [focusRoom, setFocusRoom] = useState(false);

  useEffect(() => {
    const label = tab === 'hub' ? 'Merkora Tools' : getToolMeta(tab)?.label ?? 'Merkora Tools';
    document.title = `${label} – Merkora`;
  }, [tab]);

  useEffect(() => {
    if (params.get('tab') === 'homework') {
      const doc = params.get('doc');
      navigate(doc ? `/homework?doc=${encodeURIComponent(doc)}` : '/homework', { replace: true });
    }
  }, [params, navigate]);

  const setTab = (id: ToolsRouteTab) => {
    if (id === 'hub') setParams({}, { replace: true });
    else setParams({ tab: id }, { replace: true });
  };

  useEffect(() => {
    if (tab === 'hub') return;
    const meta = getToolMeta(tab);
    if (meta) {
      recordRecentItem({
        kind: 'tool',
        id: meta.id,
        title: meta.label,
        sub: 'Tool',
        to: `/tools?tab=${meta.id}`,
      });
    }
    setRecentIds((prev) => {
      const next = pushRecentTool(prev, tab, 4);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* ignore private-mode storage errors */
      }
      return next;
    });
  }, [tab]);

  const data = useStore((s) => s.data);
  const pomo = usePomodoro();
  const amb = useAmbient();

  const pinnedIds = (data.settings.pinnedTools ?? []).filter((id): id is ToolId => isToolId(id));
  const pinnedSet = new Set<ToolId>(pinnedIds);

  const togglePin = (id: ToolId) => {
    const next = pinnedSet.has(id) ? pinnedIds.filter((x) => x !== id) : [...pinnedIds, id];
    setSettings({ pinnedTools: next });
  };

  const now = Date.now();
  const today = dayKey(now);
  const openToday = (data.todos ?? []).filter((t) => !t.doneAt && t.due && t.due <= today).length;
  const openAll = (data.todos ?? []).filter((t) => !t.doneAt).length;
  const nextExamDays = (() => {
    const upcoming = (data.exams ?? [])
      .map((e) => Math.ceil((new Date(e.date + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) / DAY))
      .filter((d) => d >= 0)
      .sort((a, b) => a - b);
    return upcoming.length ? upcoming[0] : null;
  })();
  const soundCount = Object.keys(amb.playing).length;

  const badges: Partial<Record<ToolId, string>> = {
    ...(openToday > 0 ? { todos: String(openToday) } : openAll > 0 ? { todos: String(openAll) } : {}),
    ...(pomo.running ? { pomodoro: fmtClock(remaining(pomo, now)) } : {}),
    ...(soundCount > 0 ? { sounds: amb.paused ? '⏸' : '●' } : {}),
    ...(nextExamDays !== null ? { exams: nextExamDays === 0 ? 'Heute' : `${nextExamDays} T` } : {}),
  };

  const selectTool = (id: ToolsRouteTab) => {
    if (id === 'focus') {
      setFocusRoom(true);
      return;
    }
    setTab(id);
  };

  const curTab = tab === 'hub' || tab === 'focus' ? null : getToolMeta(tab);

  const toolFallback = (
    <section className="panel tool-skel" role="status" aria-label="Werkzeug wird geladen">
      <div className="tool-skel-bar w40" />
      <div className="tool-skel-bar w75" />
      <div className="tool-skel-bar box" />
    </section>
  );

  const content = (
    <div className="tools-content" key={tab}>
      <Suspense fallback={toolFallback}>
      {(tab === 'hub' || tab === 'focus') && (
        <ToolsHub
          badges={badges}
          pinnedIds={pinnedIds}
          onTogglePin={togglePin}
          onSelect={(id) => selectTool(id)}
        />
      )}

      {tab === 'todos' && <Todos embedded />}

      {tab === 'plan' && <WorkPlanner />}

      {tab === 'exams' && <CalendarPage embedded />}

      {tab === 'grades' && <GradeCalcTool />}

      {tab === 'pomodoro' && (
        <section className="panel tools-pomo-panel">
          <div className="panel-head">
            <div>
              <h2>Pomodoro-Timer</h2>
              <p className="muted small">
                Abgeschlossene Lernrunden zählen automatisch zu deiner Lernzeit – jede 4. Runde startet eine lange Pause.
              </p>
            </div>
            <button type="button" className="btn outline sm" onClick={() => setFocusRoom(true)}>
              <IconMoon size={14} /> Deep-Focus-Raum
            </button>
          </div>
          <PomodoroTool />
        </section>
      )}

      {tab === 'sounds' && <SoundsTool />}

      {tab === 'notes' && (
        <section className="panel">
          <ScratchpadTool />
        </section>
      )}

      {tab === 'breath' && (
        <section className="panel">
          <BreathingTool />
        </section>
      )}

      {tab === 'whiteboard' && <WhiteboardTool />}

      {tab === 'visuals' && <VisualLibraryTool />}

      {tab === 'models3d' && <Models3DTool />}

      {tab === 'code' && <CodePlaygroundTool />}

      {tab === 'logic' && <LogicSimTool />}

      {tab === 'network' && <NetLabTool />}

      {tab === 'calc' && (
        <section className="panel">
          <CalculatorTool />
        </section>
      )}

      {tab === 'labs' && (
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Mathe- &amp; Algo-Labore</h2>
              <p className="muted small">
                Interaktive Simulationen für Statistik, Funktionen, Matrizen sowie Algorithmen (Sortieren, BFS/DFS/Dijkstra &amp; Suchbäume) – komplett offline.
              </p>
            </div>
          </div>
          <LabPicker initialSection={rawTab === 'algo' || params.get('sub') === 'algo' ? 'algo' : 'math'} />
        </section>
      )}

      {tab === 'periodic' && <PeriodicTableTool />}

      {tab === 'trading' && <TradingSimTool />}

      {tab === 'piano' && <PianoTool />}

      {tab === 'timetable' && <TimetableTool />}

      {tab === 'pdftools' && <PdfToolsTool />}

      {tab === 'physics' && <PhysicsLabTool />}

      {tab === 'chemistry' && <ChemistryLabTool />}

      {tab === 'timeline' && <TimelineStudioTool />}

      {tab === 'diagrams' && <DiagramStudioTool />}

      {tab === 'languages' && <LanguageStudioTool />}

      {tab === 'missions' && <MissionsTool />}

      {tab === 'cases' && <CaseStudioTool />}

      {tab === 'linux' && <LinuxSandboxTool />}
      </Suspense>
    </div>
  );

  const showFocus = focusRoom || tab === 'focus';
  const closeFocus = () => {
    setFocusRoom(false);
    if (tab === 'focus') setTab('hub');
  };

  if (phone) {
    return (
      <div className="page tools-page" data-mode={tab}>
        {tab !== 'hub' && tab !== 'focus' && <ToolPicker tab={tab} setTab={selectTool} badges={badges} />}
        {content}
        {showFocus && (
          <Suspense fallback={null}>
            <FocusRoomOverlay onClose={closeFocus} />
          </Suspense>
        )}
      </div>
    );
  }

  return (
    <div className="page wide tools-page" data-mode={tab}>
      <div className="tools-workspace">
        {curTab && (
          <ToolsTopbar
            current={curTab}
            pinnedIds={pinnedIds}
            recentIds={recentIds}
            badges={badges}
            onBack={() => setTab('hub')}
            onSelect={(id) => selectTool(id)}
            onTogglePin={togglePin}
          />
        )}
        {content}
      </div>
      {showFocus && (
        <Suspense fallback={null}>
          <FocusRoomOverlay onClose={closeFocus} />
        </Suspense>
      )}
    </div>
  );
}

function LabPicker({ initialSection = 'math' }: { initialSection?: 'math' | 'algo' }) {
  const [section, setSection] = useState<'math' | 'algo'>(initialSection);
  const [i, setI] = useState(0);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  return (
    <div className="tool">
      <div className="seg compact wrap" role="tablist" aria-label="Mathe-Labore Bereich">
        <button
          type="button"
          role="tab"
          aria-selected={section === 'math'}
          className={section === 'math' ? 'on' : ''}
          onClick={() => setSection('math')}
        >
          Mathe &amp; Statistik
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'algo'}
          className={section === 'algo' ? 'on' : ''}
          onClick={() => setSection('algo')}
        >
          Algorithmen (Sortieren · Graphen · Bäume)
        </button>
      </div>

      {section === 'math' ? (
        <>
          <div className="chips">
            {LAB_DEFAULTS.map((l, k) => (
              <button key={l.type} type="button" className={'chip' + (k === i ? ' on' : '')} onClick={() => setI(k)}>
                {LAB_TITLES[l.type]}
              </button>
            ))}
          </div>
          <Lab key={i} spec={LAB_DEFAULTS[i]} />
        </>
      ) : (
        <Suspense fallback={null}>
          <AlgoLabTool embedded />
        </Suspense>
      )}
    </div>
  );
}
