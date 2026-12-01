import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  IconChevron,
  IconChevronDown,
  IconEye,
  IconHome,
  IconPopout,
  IconSearch,
  IconSidebar,
  IconStar,
  IconStarLine,
} from '../components/Icons';
import { Sheet } from '../components/Sheet';
import { Lab, LAB_DEFAULTS, LAB_TITLES } from '../components/labs/Labs';
import { BreathingTool } from '../components/tools/BreathingTool';
import { CalculatorTool } from '../components/tools/CalculatorTool';
import { CodePlaygroundTool } from '../components/tools/CodePlaygroundTool';
import { LogicSimTool } from '../components/tools/LogicSimTool';
import { Models3DTool } from '../components/tools/Models3DTool';
import { PeriodicTableTool } from '../components/tools/PeriodicTableTool';
import { PianoTool } from '../components/tools/PianoTool';
import { PomodoroTool } from '../components/tools/PomodoroTool';
import { ScratchpadTool } from '../components/tools/ScratchpadTool';
import { SoundsTool } from '../components/tools/SoundsTool';
import {
  TOOL_GROUPS,
  TOOL_TABS,
  ToolsBentoHub,
  type Tab,
  type ToolId,
  type ToolTabDef,
} from '../components/tools/ToolsBentoHub';
import { VisualLibraryTool } from '../components/tools/VisualLibraryTool';
import { WorkPlanner } from '../components/tools/WorkPlanner';
import { useAmbient } from '../lib/ambient';
import { usePhone } from '../lib/phone';
import { fmtClock, usePomodoro } from '../lib/pomodoro';
import { remaining } from '../lib/pomodoroRule';
import { setSettings, useStore } from '../lib/store';
import { toolWindows } from '../lib/toolWindows';
import { DAY, dayKey } from '../lib/util';
import CalendarPage from './Calendar';
import Todos from './Todos';

/** Phone: grouped area picker sheet with Übersicht & live badges. */
function ToolPicker({ tab, setTab, badges }: { tab: Tab; setTab: (t: Tab) => void; badges: Partial<Record<ToolId, string>> }) {
  const [open, setOpen] = useState(false);
  const cur = tab === 'hub' ? null : TOOL_TABS.find((t) => t.id === tab) ?? null;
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
          {cur ? <cur.icon size={18} /> : <IconHome size={18} />}
        </span>
        <span className="grow">
          <small>{cur ? TOOL_GROUPS.find((g) => g.id === cur.group)?.label : 'Dashboard'}</small>
          <b>{cur ? cur.label : 'Übersicht'}</b>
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
                <IconHome size={19} /> <span className="grow">Übersicht</span>
              </button>
            </div>
            {TOOL_GROUPS.map((g) => (
              <div key={g.id} className="sheet-group">
                <small className="muted sheet-group-label">{g.label}</small>
                {TOOL_TABS.filter((t) => t.group === g.id).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="option"
                    aria-selected={t.id === tab}
                    className={`mode-${t.id} ${t.id === tab ? 'on' : ''}`}
                    onClick={() => (setTab(t.id), setOpen(false))}
                  >
                    <t.icon size={19} /> <span className="grow">{t.label}</span>
                    {badges[t.id] && <span className="tab-badge">{badges[t.id]}</span>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}

/**
 * Merkora Tools: Studio-Rail + Bento-Dashboard workspace for planning, focus & subject tools – all working offline.
 */
export default function Tools() {
  const [params, setParams] = useSearchParams();
  const rawParam = params.get('tab');
  // keep legacy ?tab=java working smoothly
  const mapped = rawParam === 'java' ? 'code' : rawParam;
  const tab: Tab = mapped && TOOL_TABS.some((t) => t.id === mapped) ? (mapped as ToolId) : 'hub';
  const setTab = (id: Tab) => {
    if (id === 'hub') setParams({}, { replace: true });
    else setParams({ tab: id }, { replace: true });
  };
  const phone = usePhone();
  const [query, setQuery] = useState('');
  const [zenMode, setZenMode] = useState(false);

  useEffect(() => {
    if (!zenMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZenMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zenMode]);

  useEffect(() => {
    if (tab === 'hub' && zenMode) setZenMode(false);
  }, [tab, zenMode]);

  const data = useStore((s) => s.data);
  const pomo = usePomodoro();
  const amb = useAmbient();

  const collapsed = data.settings.toolsSidebarCollapsed ?? true;
  const pinnedIds = (data.settings.pinnedTools ?? []).filter((id): id is ToolId => TOOL_TABS.some((t) => t.id === id));
  const pinnedSet = new Set<ToolId>(pinnedIds);

  const togglePin = (id: ToolId) => {
    const next = pinnedSet.has(id) ? pinnedIds.filter((x) => x !== id) : [...pinnedIds, id];
    setSettings({ pinnedTools: next });
  };
  const toggleCollapsed = () => setSettings({ toolsSidebarCollapsed: !collapsed });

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

  // Only live / actionable badges in the navigation to keep it calm
  const badges: Partial<Record<ToolId, string>> = {
    ...(openToday > 0 ? { todos: String(openToday) } : openAll > 0 ? { todos: String(openAll) } : {}),
    ...(pomo.running ? { pomodoro: fmtClock(remaining(pomo, now)) } : {}),
    ...(soundCount > 0 ? { sounds: amb.paused ? '⏸' : '●' } : {}),
    ...(nextExamDays !== null ? { exams: nextExamDays === 0 ? 'Heute' : `${nextExamDays} T` } : {}),
  };

  const q = query.trim().toLowerCase();
  const matches = (t: ToolTabDef) => !q || t.label.toLowerCase().includes(q) || t.keywords.includes(q);
  const pinnedTabs = !q ? pinnedIds.map((id) => TOOL_TABS.find((t) => t.id === id)!).filter(Boolean) : [];
  const curTab = tab === 'hub' ? null : TOOL_TABS.find((t) => t.id === tab) ?? null;
  const curGroup = curTab ? TOOL_GROUPS.find((g) => g.id === curTab.group) : null;

  const renderNavItem = (t: ToolTabDef, keyPrefix: string) => {
    const active = tab === t.id;
    const pinned = pinnedSet.has(t.id);
    const badge = badges[t.id];
    return (
      <div key={`${keyPrefix}-${t.id}`} className={`tools-nav-row mode-${t.id}${active ? ' on' : ''}`}>
        <button
          type="button"
          role="tab"
          aria-selected={active}
          className="tools-nav-btn"
          title={collapsed ? (badge ? `${t.label} (${badge})` : t.label) : undefined}
          data-tip={collapsed ? t.label : undefined}
          onClick={() => setTab(t.id)}
        >
          <span className="tools-nav-ico" aria-hidden="true">
            <t.icon size={16} />
          </span>
          {!collapsed && <span className="tools-nav-label">{t.label}</span>}
          {!collapsed && badge && (
            <span className={`tab-badge${t.id === 'sounds' && !amb.paused ? ' live' : ''}`}>{badge}</span>
          )}
          {collapsed && badge && <span className={`tools-nav-dot${t.id === 'sounds' && !amb.paused ? ' live' : ''}`} aria-hidden="true" />}
        </button>
        {!collapsed && (
          <div className="tools-nav-actions">
            {t.popupId && (
              <button
                type="button"
                className="tools-nav-act"
                title={`${t.label} als schwebendes Popup öffnen`}
                aria-label={`${t.label} als Popup öffnen`}
                onClick={(e) => {
                  e.stopPropagation();
                  toolWindows.toggle(t.popupId!);
                }}
              >
                <IconPopout size={13} />
              </button>
            )}
            <button
              type="button"
              className={`tools-nav-act${pinned ? ' pinned' : ''}`}
              title={pinned ? 'Aus Favoriten lösen' : 'Oben anheften'}
              aria-label={pinned ? `${t.label} lösen` : `${t.label} anheften`}
              onClick={(e) => {
                e.stopPropagation();
                togglePin(t.id);
              }}
            >
              {pinned ? <IconStar size={13} /> : <IconStarLine size={13} />}
            </button>
          </div>
        )}
      </div>
    );
  };

  const content = (
    <div className="tools-content" key={tab}>
      {tab === 'hub' && (
        <ToolsBentoHub badges={badges} pinnedIds={pinnedIds} onTogglePin={togglePin} onSelect={setTab} />
      )}

      {tab === 'todos' && <Todos embedded />}

      {tab === 'plan' && <WorkPlanner />}

      {tab === 'exams' && <CalendarPage embedded />}

      {tab === 'pomodoro' && (
        <section className="panel tools-pomo-panel">
          <div className="panel-head">
            <div>
              <h2>Pomodoro-Timer</h2>
              <p className="muted small">Abgeschlossene Lernrunden zählen automatisch zu deiner Lernzeit – jede 4. Runde startet eine lange Pause.</p>
            </div>
            <button type="button" className="btn outline sm" onClick={() => toolWindows.open('pomodoro')}>
              <IconPopout size={14} /> Als Popup öffnen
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

      {tab === 'visuals' && <VisualLibraryTool />}

      {tab === 'models3d' && <Models3DTool />}

      {tab === 'code' && <CodePlaygroundTool />}

      {tab === 'logic' && <LogicSimTool />}

      {tab === 'calc' && (
        <section className="panel">
          <CalculatorTool />
        </section>
      )}

      {tab === 'labs' && (
        <section className="panel">
          <h2>Mathe-Labore</h2>
          <p className="muted small">Interaktive Simulationen mit Schiebereglern &amp; Vergleichsfunktion – ohne KI.</p>
          <LabPicker />
        </section>
      )}

      {tab === 'periodic' && <PeriodicTableTool />}

      {tab === 'piano' && <PianoTool />}
    </div>
  );

  if (phone) {
    return (
      <div className="page tools-page" data-mode={tab}>
        {tab !== 'hub' && (
          <div className="page-head">
            <div>
              <h1>Merkora Tools</h1>
            </div>
          </div>
        )}
        <ToolPicker tab={tab} setTab={setTab} badges={badges} />
        {content}
      </div>
    );
  }

  return (
    <div className="page wide tools-page" data-mode={tab}>
      <div className={`tools-shell${collapsed ? ' collapsed' : ''}${zenMode ? ' zen' : ''}`}>
        {!zenMode && (
          <aside className="tools-sidebar" aria-label="Merkora Tools Navigation">
            <div className="tools-sidebar-head">
              {!collapsed && <span className="tools-sidebar-title">Tools</span>}
              <button
                type="button"
                className="icon-btn sm"
                title={collapsed ? 'Seitenleiste ausklappen' : 'Seitenleiste einklappen'}
                aria-label={collapsed ? 'Seitenleiste ausklappen' : 'Seitenleiste einklappen'}
                aria-expanded={!collapsed}
                onClick={toggleCollapsed}
              >
                <IconSidebar size={16} />
              </button>
            </div>

            {!collapsed && (
              <div className="tools-sidebar-search">
                <IconSearch size={13} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tool filtern …"
                  aria-label="Tools filtern"
                />
                {query && (
                  <button type="button" className="tools-search-clear" aria-label="Filter leeren" onClick={() => setQuery('')}>
                    ×
                  </button>
                )}
              </div>
            )}

            <nav className="tools-nav" role="tablist" aria-orientation="vertical" aria-label="Tools-Bereiche">
              <div className="tools-nav-group">
                <div className={`tools-nav-row mode-hub${tab === 'hub' ? ' on' : ''}`}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'hub'}
                    className="tools-nav-btn"
                    title={collapsed ? 'Übersicht' : undefined}
                    data-tip={collapsed ? 'Übersicht' : undefined}
                    onClick={() => setTab('hub')}
                  >
                    <span className="tools-nav-ico" aria-hidden="true">
                      <IconHome size={16} />
                    </span>
                    {!collapsed && <span className="tools-nav-label">Übersicht</span>}
                  </button>
                </div>
              </div>

              {pinnedTabs.length > 0 && (
                <div className="tools-nav-group">
                  {!collapsed ? <span className="tools-nav-group-label">Angeheftet</span> : <div className="tools-nav-sep" />}
                  {pinnedTabs.map((t) => renderNavItem(t, 'pin'))}
                </div>
              )}

              {TOOL_GROUPS.map((g) => {
                const items = TOOL_TABS.filter((t) => t.group === g.id && matches(t));
                if (!items.length) return null;
                return (
                  <div key={g.id} className="tools-nav-group">
                    {!collapsed ? <span className="tools-nav-group-label">{g.label}</span> : <div className="tools-nav-sep" />}
                    {items.map((t) => renderNavItem(t, g.id))}
                  </div>
                );
              })}

              {q && TOOL_TABS.every((t) => !matches(t)) && !collapsed && (
                <p className="muted small tools-nav-empty">Kein Tool für „{query}“.</p>
              )}
            </nav>
          </aside>
        )}

        <div className="tools-main">
          {curTab && (
            <header className="tools-stage-bar">
              <div className="tools-stage-crumb">
                <button type="button" className="btn ghost sm tools-stage-back" onClick={() => setTab('hub')}>
                  <IconHome size={14} /> Übersicht
                </button>
                <span className="tools-stage-sep" aria-hidden="true">
                  <IconChevron size={13} />
                </span>
                <span className="tools-stage-ico" aria-hidden="true">
                  <curTab.icon size={15} />
                </span>
                <span className="tools-stage-title">
                  <b>{curTab.label}</b>
                  {curGroup && <small>{curGroup.label}</small>}
                </span>
              </div>

              <div className="tools-stage-actions">
                <button
                  type="button"
                  className={`btn ghost sm${pinnedSet.has(curTab.id) ? ' is-pinned' : ''}`}
                  title={pinnedSet.has(curTab.id) ? 'Aus Favoriten lösen' : 'Oben anheften'}
                  onClick={() => togglePin(curTab.id)}
                >
                  {pinnedSet.has(curTab.id) ? <IconStar size={14} /> : <IconStarLine size={14} />}
                  <span className="tools-stage-btn-lbl">{pinnedSet.has(curTab.id) ? 'Angeheftet' : 'Anheften'}</span>
                </button>
                {curTab.popupId && (
                  <button
                    type="button"
                    className="btn outline sm"
                    onClick={() => toolWindows.toggle(curTab.popupId!)}
                  >
                    <IconPopout size={14} />
                    <span className="tools-stage-btn-lbl">Als Popup</span>
                  </button>
                )}
                <button
                  type="button"
                  className={`btn ghost sm${zenMode ? ' on' : ''}`}
                  title={zenMode ? 'Seitenleiste einblenden (Esc)' : 'Fokus-Modus ohne Seitenleiste'}
                  aria-pressed={zenMode}
                  onClick={() => setZenMode((v) => !v)}
                >
                  <IconEye size={14} />
                  <span className="tools-stage-btn-lbl">{zenMode ? 'Leiste zeigen' : 'Fokus'}</span>
                </button>
              </div>
            </header>
          )}
          {content}
        </div>
      </div>
    </div>
  );
}

function LabPicker() {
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
