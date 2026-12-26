import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IconChevronDown, IconHome, IconMoon } from '../components/Icons';
import { EscapeRoomLauncherCard, EscapeRoomModal } from '../components/EscapeRoomModal';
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
import { useAmbient } from '../lib/ambient';
import { useT } from '../lib/i18n';
import { useGoBack, useNavHistory } from '../lib/navHistory';
import { usePhone } from '../lib/phone';
import { recordRecentItem } from '../lib/recentActivity';
import { fmtClock, usePomodoro } from '../lib/pomodoro';
import { remaining } from '../lib/pomodoroRule';
import { setSettings, useStore } from '../lib/store';
import {
  TOOL_CATALOG,
  TOOL_GROUPS,
  getToolMeta,
  normalizeToolId,
  pushRecentTool,
  resolveToolRoute,
  toolCopy,
  type ToolId,
  type ToolsRouteTab,
} from '../lib/toolsCatalog';

const AlgoLabTool = lazy(() => import('../components/tools/AlgoLabTool').then((m) => ({ default: m.AlgoLabTool })));
const CodePlaygroundTool = lazy(() => import('../components/tools/CodePlaygroundTool').then((m) => ({ default: m.CodePlaygroundTool })));
const FocusRoomOverlay = lazy(() => import('../components/tools/FocusRoomOverlay').then((m) => ({ default: m.FocusRoomOverlay })));
const LogicSimTool = lazy(() => import('../components/tools/LogicSimTool').then((m) => ({ default: m.LogicSimTool })));
const Models3DTool = lazy(() => import('../components/tools/Models3DTool').then((m) => ({ default: m.Models3DTool })));
const NetLabTool = lazy(() => import('../components/tools/NetLabTool').then((m) => ({ default: m.NetLabTool })));
const PeriodicTableTool = lazy(() => import('../components/tools/PeriodicTableTool').then((m) => ({ default: m.PeriodicTableTool })));
const TradingSimTool = lazy(() => import('../components/tools/TradingSimTool').then((m) => ({ default: m.TradingSimTool })));
const PianoTool = lazy(() => import('../components/tools/PianoTool').then((m) => ({ default: m.PianoTool })));
const VisualLibraryTool = lazy(() => import('../components/tools/VisualLibraryTool').then((m) => ({ default: m.VisualLibraryTool })));
const WhiteboardTool = lazy(() => import('../components/tools/WhiteboardTool').then((m) => ({ default: m.WhiteboardTool })));
const PdfToolsTool = lazy(() => import('../components/tools/PdfToolsTool').then((m) => ({ default: m.PdfToolsTool })));
const PhysicsLabTool = lazy(() => import('../components/tools/PhysicsLabTool').then((m) => ({ default: m.PhysicsLabTool })));
const ChemistryLabTool = lazy(() => import('../components/tools/ChemistryLabTool').then((m) => ({ default: m.ChemistryLabTool })));
const TimelineStudioTool = lazy(() => import('../components/tools/TimelineStudioTool').then((m) => ({ default: m.TimelineStudioTool })));
const DiagramStudioTool = lazy(() => import('../components/tools/DiagramStudioTool').then((m) => ({ default: m.DiagramStudioTool })));
const LanguageStudioTool = lazy(() => import('../components/tools/LanguageStudioTool').then((m) => ({ default: m.LanguageStudioTool })));
const MissionsTool = lazy(() => import('../components/tools/MissionsTool').then((m) => ({ default: m.MissionsTool })));
const CaseStudioTool = lazy(() => import('../components/tools/CaseStudioTool').then((m) => ({ default: m.CaseStudioTool })));
const LinuxSandboxTool = lazy(() => import('../components/tools/LinuxSandboxTool').then((m) => ({ default: m.LinuxSandboxTool })));
const DataLabView = lazy(() => import('../components/labs/DataLabView').then((m) => ({ default: m.DataLabView })));
const Geo2DLabView = lazy(() => import('../components/labs/Geo2DLabView').then((m) => ({ default: m.Geo2DLabView })));
const CircuitLabView = lazy(() => import('../components/labs/CircuitLabView').then((m) => ({ default: m.CircuitLabView })));
const GeoAtlasView = lazy(() => import('../components/labs/GeoAtlasView').then((m) => ({ default: m.GeoAtlasView })));
const MusicLabView = lazy(() => import('../components/labs/MusicLabView').then((m) => ({ default: m.MusicLabView })));
const SqlFlowLabView = lazy(() => import('../components/labs/SqlFlowLabView').then((m) => ({ default: m.SqlFlowLabView })));
const RegexAutomatonLabView = lazy(() => import('../components/labs/RegexAutomatonLabView').then((m) => ({ default: m.RegexAutomatonLabView })));
const EconLabStudio = lazy(() => import('../components/labs/EconLabView').then((m) => ({ default: m.EconLabStudio })));
const SubsumptionLabView = lazy(() => import('../components/labs/SubsumptionLabView').then((m) => ({ default: m.SubsumptionLabView })));
const PsychCommLabView = lazy(() => import('../components/labs/PsychCommLabView').then((m) => ({ default: m.PsychCommLabView })));

const RECENT_KEY = 'merkora.recentTools';

type SubDef = { id: string; label: string };

const STUDIO_SUBTABS: Partial<Record<ToolId, SubDef[]>> = {
  pomodoro: [
    { id: 'pomodoro', label: 'Pomodoro-Timer' },
    { id: 'breath', label: 'Atem-Reset' },
  ],
  sounds: [
    { id: 'sounds', label: 'Lern-Klänge' },
    { id: 'piano', label: 'Klavier & Metronom' },
    { id: 'musiclab', label: 'Harmonie & Groove' },
  ],
  notes: [
    { id: 'notes', label: 'Notizblock' },
    { id: 'pdftools', label: 'PDF-Werkzeugkasten' },
  ],
  calc: [
    { id: 'calc', label: 'Rechner & Einheiten' },
    { id: 'math', label: 'Mathe & Statistik' },
    { id: 'algo', label: 'Algorithmen' },
    { id: 'data', label: 'Daten & Statistik' },
    { id: 'geo2d', label: '2D-Geometrie' },
  ],
  code: [
    { id: 'code', label: 'Code-Spielwiese' },
    { id: 'linux', label: 'Linux-Terminal' },
    { id: 'sqlflow', label: 'SQL-Flow' },
    { id: 'regex', label: 'Regex & Automaten' },
  ],
  network: [
    { id: 'network', label: 'Netzwerk-Labor' },
    { id: 'logic', label: 'Logikgatter & CPU' },
  ],
  science: [
    { id: 'physics', label: 'Physik-Labor' },
    { id: 'chemistry', label: 'Chemie-Labor' },
    { id: 'periodic', label: 'Periodensystem' },
    { id: 'circuit', label: 'Stromkreis' },
  ],
  trading: [
    { id: 'trading', label: 'Börsen-Simulator' },
    { id: 'econ', label: 'Buchführung & VWL' },
  ],
  whiteboard: [
    { id: 'whiteboard', label: 'Whiteboard' },
    { id: 'diagrams', label: 'Diagramm-Studio' },
  ],
  models3d: [
    { id: 'models3d', label: '3D-Modelle' },
    { id: 'visuals', label: '2D-Grafiken' },
  ],
  cases: [
    { id: 'cases', label: 'Fallstudien' },
    { id: 'missions', label: 'Praxis-Missionen' },
    { id: 'subsumption', label: 'Jura-Subsumtion' },
    { id: 'psych', label: 'Psychologie & 4-Ohren' },
  ],
  timeline: [
    { id: 'timeline', label: 'Zeitleisten' },
    { id: 'atlas', label: 'Geo-Atlas' },
  ],
};

function readRecentTools(): ToolId[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const seen = new Set<ToolId>();
    const out: ToolId[] = [];
    for (const x of raw) {
      const id = typeof x === 'string' ? normalizeToolId(x) : null;
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push(id);
        if (out.length >= 4) break;
      }
    }
    return out;
  } catch {
    return [];
  }
}

/** Unified segmented sub-tab switcher for consolidated multi-module studios. */
function ToolSubTabs({
  tabs,
  active,
  onSelect,
  rightSlot,
}: {
  tabs: SubDef[];
  active: string;
  onSelect: (id: string) => void;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="tools-subtabs">
      <div className="seg compact wrap" role="tablist" aria-label="Werkzeug-Bereich">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === active}
            className={item.id === active ? 'on' : ''}
            onClick={() => onSelect(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {rightSlot}
    </div>
  );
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
  const { lang } = useT();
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
          <b>{cur ? toolCopy(cur, lang).label : 'Alle Tools'}</b>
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
                      <Icon size={19} /> <span className="grow">{toolCopy(t, lang).label}</span>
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
 * Merkora Tools: consolidated 16-studio Hub + single-tool workspace with slim Quick-Switcher topbar and integrated sub-tabs.
 */
export default function Tools() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { lang, l, t } = useT();
  const goBack = useGoBack('/tools');
  const { canGoBack, previousPath } = useNavHistory();
  const rawTab = params.get('tab');
  const rawSub = params.get('sub');
  const resolved = resolveToolRoute(rawTab, rawSub);
  const tab = resolved.tab;
  const phone = usePhone();
  const [recentIds, setRecentIds] = useState<ToolId[]>(() => readRecentTools());
  const [focusRoom, setFocusRoom] = useState(Boolean(resolved.openFocus));
  const [escapeOpen, setEscapeOpen] = useState(false);

  const rawSubDefs = tab !== 'hub' ? STUDIO_SUBTABS[tab] : undefined;
  const localizedSubLabels = tab !== 'hub' ? toolCopy(getToolMeta(tab), lang).subLabels : undefined;
  const subDefs = rawSubDefs?.map((s, idx) => ({
    ...s,
    label: localizedSubLabels?.[idx] ?? s.label,
  }));
  const activeSub = subDefs
    ? subDefs.some((s) => s.id === resolved.sub)
      ? resolved.sub!
      : subDefs[0].id
    : '';

  useEffect(() => {
    if (resolved.openFocus) setFocusRoom(true);
  }, [resolved.openFocus, rawTab]);

  useEffect(() => {
    const label = tab === 'hub' ? 'Merkora Tools' : toolCopy(getToolMeta(tab), lang).label;
    document.title = `${label} – Merkora`;
  }, [tab, lang]);

  useEffect(() => {
    const rt = params.get('tab');
    const rs = params.get('sub');
    if (rt === 'homework') {
      const doc = params.get('doc');
      navigate(doc ? `/homework?doc=${encodeURIComponent(doc)}` : '/homework', { replace: true });
      return;
    }
    if (rt === 'todos' || rt === 'plan') {
      const q = new URLSearchParams(params);
      q.set('tab', 'todos');
      if (rt === 'plan' || rs === 'plan') q.set('sub', 'plan');
      else q.delete('sub');
      navigate(`/planner?${q.toString()}`, { replace: true });
      return;
    }
    if (rt === 'timetable' || (rt === 'exams' && rs === 'timetable')) {
      navigate('/planner?tab=week', { replace: true });
      return;
    }
    if (rt === 'exams') {
      navigate('/planner?tab=semester', { replace: true });
      return;
    }
    if (rt === 'grades') {
      navigate('/planner?tab=grades', { replace: true });
    }
  }, [params, navigate]);

  const setTab = (id: ToolsRouteTab, sub?: string) => {
    if (id === 'hub') {
      if (params.toString() === '') return;
      setParams({});
      return;
    }
    if (sub === 'focus') {
      if (params.get('tab') !== 'pomodoro' || params.get('sub')) {
        setParams({ tab: 'pomodoro' });
      }
      setFocusRoom(true);
      return;
    }
    const defs = STUDIO_SUBTABS[id];
    const next = new URLSearchParams();
    next.set('tab', id);
    if (sub && defs && defs.some((s) => s.id === sub) && sub !== defs[0].id) {
      next.set('sub', sub);
    }
    if (next.toString() === params.toString()) return;
    setParams(next);
  };

  const setSubTab = (subId: string) => {
    if (tab === 'hub') return;
    const next = new URLSearchParams(params);
    next.set('tab', tab);
    if (subDefs && subId === subDefs[0].id) next.delete('sub');
    else next.set('sub', subId);
    if (next.toString() === params.toString()) return;
    setParams(next);
  };

  useEffect(() => {
    if (tab === 'hub') return;
    const meta = getToolMeta(tab);
    if (meta) {
      recordRecentItem({
        kind: 'tool',
        id: meta.id,
        title: toolCopy(meta, lang).label,
        sub: 'Tool',
        to: activeSub && subDefs && activeSub !== subDefs[0].id ? `/tools?tab=${meta.id}&sub=${activeSub}` : `/tools?tab=${meta.id}`,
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
  }, [tab, activeSub, lang]);

  const data = useStore((s) => s.data);
  const pomo = usePomodoro();
  const amb = useAmbient();

  const pinnedIds = Array.from(
    new Set(
      (data.settings.pinnedTools ?? [])
        .map((id) => normalizeToolId(id))
        .filter((id): id is ToolId => Boolean(id)),
    ),
  );
  const pinnedSet = new Set<ToolId>(pinnedIds);

  const togglePin = (id: ToolId) => {
    const next = pinnedSet.has(id) ? pinnedIds.filter((x) => x !== id) : [...pinnedIds, id];
    setSettings({ pinnedTools: next });
  };

  const now = Date.now();
  const soundCount = Object.keys(amb.playing).length;

  const badges: Partial<Record<ToolId, string>> = {
    ...(pomo.running ? { pomodoro: fmtClock(remaining(pomo, now)) } : {}),
    ...(soundCount > 0 ? { sounds: amb.paused ? '⏸' : '●' } : {}),
  };

  const selectTool = (id: ToolsRouteTab, sub?: string) => {
    setTab(id, sub);
  };

  const curTab = tab === 'hub' ? null : getToolMeta(tab);

  const toolFallback = (
    <section className="panel tool-skel" role="status" aria-label="Werkzeug wird geladen">
      <div className="tool-skel-bar w40" />
      <div className="tool-skel-bar w75" />
      <div className="tool-skel-bar box" />
    </section>
  );

  const content = (
    <div className="tools-content" key={tab}>
      {subDefs && (
        <ToolSubTabs
          tabs={subDefs}
          active={activeSub}
          onSelect={setSubTab}
          rightSlot={
            tab === 'pomodoro' ? (
              <button type="button" className="btn outline sm" onClick={() => setFocusRoom(true)}>
                <IconMoon size={14} /> Deep-Focus-Raum
              </button>
            ) : undefined
          }
        />
      )}

      <Suspense fallback={toolFallback}>
        {tab === 'hub' && (
          <>
            <EscapeRoomLauncherCard onLaunch={() => setEscapeOpen(true)} />
            <ToolsHub
              badges={badges}
              pinnedIds={pinnedIds}
              onTogglePin={togglePin}
              onSelect={(id, sub) => selectTool(id, sub)}
            />
          </>
        )}

        {tab === 'pomodoro' &&
          (activeSub === 'breath' ? (
            <section className="panel">
              <BreathingTool />
            </section>
          ) : (
            <section className="panel tools-pomo-panel">
              <div className="panel-head">
                <div>
                  <h2>Pomodoro-Timer</h2>
                  <p className="muted small">
                    Abgeschlossene Lernrunden zählen automatisch zu deiner Lernzeit – jede 4. Runde startet eine lange Pause.
                  </p>
                </div>
              </div>
              <PomodoroTool />
            </section>
          ))}

        {tab === 'sounds' &&
          (activeSub === 'piano' ? (
            <PianoTool />
          ) : activeSub === 'musiclab' ? (
            <section className="panel">
              <MusicLabView />
            </section>
          ) : (
            <SoundsTool />
          ))}

        {tab === 'notes' &&
          (activeSub === 'pdftools' ? (
            <PdfToolsTool />
          ) : (
            <section className="panel">
              <ScratchpadTool />
            </section>
          ))}

        {tab === 'calc' &&
          (activeSub === 'algo' ? (
            <AlgoLabTool />
          ) : activeSub === 'data' ? (
            <section className="panel">
              <DataLabView initialMode="analyzer" />
            </section>
          ) : activeSub === 'geo2d' ? (
            <section className="panel">
              <Geo2DLabView />
            </section>
          ) : activeSub === 'math' ? (
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Mathe &amp; Statistik</h2>
                  <p className="muted small">
                    Interaktive Simulationen für Statistik, Funktionen &amp; Matrizen – komplett offline.
                  </p>
                </div>
              </div>
              <MathLabPicker />
            </section>
          ) : (
            <section className="panel">
              <CalculatorTool />
            </section>
          ))}

        {tab === 'code' &&
          (activeSub === 'linux' ? (
            <LinuxSandboxTool />
          ) : activeSub === 'sqlflow' ? (
            <section className="panel">
              <SqlFlowLabView />
            </section>
          ) : activeSub === 'regex' ? (
            <section className="panel">
              <RegexAutomatonLabView />
            </section>
          ) : (
            <CodePlaygroundTool />
          ))}

        {tab === 'network' && (activeSub === 'logic' ? <LogicSimTool /> : <NetLabTool />)}

        {tab === 'science' &&
          (activeSub === 'chemistry' ? (
            <ChemistryLabTool />
          ) : activeSub === 'periodic' ? (
            <PeriodicTableTool />
          ) : activeSub === 'circuit' ? (
            <section className="panel">
              <CircuitLabView />
            </section>
          ) : (
            <PhysicsLabTool />
          ))}

        {tab === 'trading' &&
          (activeSub === 'econ' ? (
            <section className="panel">
              <EconLabStudio />
            </section>
          ) : (
            <TradingSimTool />
          ))}

        {tab === 'whiteboard' && (activeSub === 'diagrams' ? <DiagramStudioTool /> : <WhiteboardTool />)}

        {tab === 'models3d' && (activeSub === 'visuals' ? <VisualLibraryTool /> : <Models3DTool />)}

        {tab === 'cases' &&
          (activeSub === 'missions' ? (
            <MissionsTool />
          ) : activeSub === 'subsumption' ? (
            <section className="panel">
              <SubsumptionLabView />
            </section>
          ) : activeSub === 'psych' ? (
            <section className="panel">
              <PsychCommLabView />
            </section>
          ) : (
            <CaseStudioTool />
          ))}

        {tab === 'languages' && <LanguageStudioTool />}

        {tab === 'timeline' &&
          (activeSub === 'atlas' ? (
            <section className="panel">
              <GeoAtlasView />
            </section>
          ) : (
            <TimelineStudioTool />
          ))}
      </Suspense>
    </div>
  );

  const showFocus = focusRoom;
  const closeFocus = () => {
    setFocusRoom(false);
    if (rawTab === 'focus') setParams({ tab: 'pomodoro' }, { replace: true });
  };

  if (phone) {
    return (
      <div className="page tools-page" data-mode={tab}>
        {tab !== 'hub' && <ToolPicker tab={tab} setTab={selectTool} badges={badges} />}
        {content}
        {showFocus && (
          <Suspense fallback={null}>
            <FocusRoomOverlay onClose={closeFocus} />
          </Suspense>
        )}
        {escapeOpen && <EscapeRoomModal onClose={() => setEscapeOpen(false)} />}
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
            backLabel={!canGoBack || previousPath === '/tools' ? t('tools.allShown') : l('Zurück', 'Back', 'Retour')}
            onBack={goBack}
            onHub={() => setTab('hub')}
            onSelect={(id, sub) => selectTool(id, sub)}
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
      {escapeOpen && <EscapeRoomModal onClose={() => setEscapeOpen(false)} />}
    </div>
  );
}

function MathLabPicker() {
  const [i, setI] = useState(0);

  return (
    <div className="tool">
      <div className="chips">
        {LAB_DEFAULTS.map((l, k) => (
          <button key={l.type} type="button" className={'chip' + (k === i ? ' on' : '')} onClick={() => setI(k)}>
            {LAB_TITLES[l.type]}
          </button>
        ))}
      </div>
      <Lab key={i} spec={LAB_DEFAULTS[i]} />
    </div>
  );
}
