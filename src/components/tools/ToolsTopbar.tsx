import { useEffect, useMemo, useRef, useState } from 'react';
import { useAmbient } from '../../lib/ambient';
import { useT } from '../../lib/i18n';
import { fmtClock, usePomodoro } from '../../lib/pomodoro';
import { remaining } from '../../lib/pomodoroRule';
import {
  TOOL_CATALOG,
  TOOL_GROUPS,
  filterTools,
  type ToolId,
  type ToolMeta,
} from '../../lib/toolsCatalog';
import { toolWindows } from '../../lib/toolWindows';
import {
  IconCheck,
  IconChevron,
  IconChevronDown,
  IconHeadphones,
  IconPopout,
  IconSearch,
  IconStar,
  IconStarLine,
  IconTimer,
} from '../Icons';
import { TOOL_ICONS } from './toolIcons';

type Props = {
  current: ToolMeta;
  pinnedIds: ToolId[];
  recentIds: ToolId[];
  badges: Partial<Record<ToolId, string>>;
  onBack: () => void;
  onSelect: (id: ToolId) => void;
  onTogglePin: (id: ToolId) => void;
};

/**
 * Slim full-width workspace header for an open Merkora Tool.
 * Replaces the old second sidebar with a clean Back button, searchable Quick-Switcher popover,
 * pinned quick-tabs, and consistent Pin / Popout actions.
 */
export function ToolsTopbar({
  current,
  pinnedIds,
  recentIds,
  badges,
  onBack,
  onSelect,
  onTogglePin,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const popWrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { t } = useT();
  const pomo = usePomodoro();
  const amb = useAmbient();
  const soundCount = Object.keys(amb.playing).length;

  const CurIcon = TOOL_ICONS[current.id];
  const isPinned = pinnedIds.includes(current.id);
  const pinnedTabs = pinnedIds
    .map((id) => TOOL_CATALOG.find((t) => t.id === id))
    .filter((t): t is ToolMeta => Boolean(t))
    .slice(0, 4);

  const filtered = useMemo(() => filterTools(query, 'all'), [query]);
  const recentTools = useMemo(
    () =>
      !query.trim()
        ? recentIds
            .filter((id) => id !== current.id)
            .map((id) => TOOL_CATALOG.find((t) => t.id === id))
            .filter((t): t is ToolMeta => Boolean(t))
            .slice(0, 3)
        : [],
    [query, recentIds, current.id],
  );

  // Ordered flat list for keyboard arrow navigation inside the popover
  const flatItems = useMemo(() => {
    const list: ToolMeta[] = [];
    const seen = new Set<ToolId>();
    for (const r of recentTools) {
      list.push(r);
      seen.add(r.id);
    }
    for (const g of TOOL_GROUPS) {
      for (const t of filtered) {
        if (t.group === g.id && !seen.has(t.id)) {
          list.push(t);
          seen.add(t.id);
        }
      }
    }
    return list;
  }, [filtered, recentTools]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
    const onPointerDown = (e: MouseEvent) => {
      if (popWrapRef.current && !popWrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const choose = (id: ToolId) => {
    setOpen(false);
    setQuery('');
    onSelect(id);
  };

  return (
    <header className="tools-topbar">
      <div className="tools-topbar-left">
        <button type="button" className="btn ghost sm tools-back-btn" onClick={onBack}>
          <span className="tools-back-arrow" aria-hidden="true">
            <IconChevron size={14} />
          </span>
          <span>Alle Tools</span>
        </button>

        <span className="tools-topbar-div" aria-hidden="true" />

        <div className="tools-switcher" ref={popWrapRef}>
          <button
            type="button"
            className={`tools-switcher-trigger mode-${current.id}${open ? ' open' : ''}`}
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="tools-topbar-ico" aria-hidden="true">
              <CurIcon size={14} />
            </span>
            <b>{current.label}</b>
            <IconChevronDown size={14} />
          </button>

          {open && (
            <div className="tools-switcher-pop" role="dialog" aria-label="Werkzeug wechseln">
              <div className="tools-switcher-search">
                <IconSearch size={14} />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setActiveIdx((i) => (flatItems.length ? (i + 1) % flatItems.length : 0));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setActiveIdx((i) => (flatItems.length ? (i - 1 + flatItems.length) % flatItems.length : 0));
                    } else if (e.key === 'Enter' && flatItems[activeIdx]) {
                      e.preventDefault();
                      choose(flatItems[activeIdx].id);
                    }
                  }}
                  placeholder={t('tools.search')}
                  aria-label="Werkzeug suchen"
                />
                {query && (
                  <button
                    type="button"
                    className="tools-search-clear"
                    aria-label="Suche leeren"
                    onClick={() => setQuery('')}
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="tools-switcher-list" role="listbox" aria-label="Merkora Tools">
                {recentTools.length > 0 && (
                  <div className="tools-switcher-group">
                    <span className="tools-switcher-group-lbl">Zuletzt genutzt</span>
                    {recentTools.map((t) => {
                      const Icon = TOOL_ICONS[t.id];
                      const idx = flatItems.findIndex((x) => x.id === t.id);
                      return (
                        <button
                          key={`recent-${t.id}`}
                          type="button"
                          role="option"
                          aria-selected={t.id === current.id}
                          className={`tools-switcher-opt mode-${t.id}${idx === activeIdx ? ' hi' : ''}`}
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => choose(t.id)}
                        >
                          <span className="tools-switcher-ico" aria-hidden="true">
                            <Icon size={14} />
                          </span>
                          <span className="tools-switcher-lbl">{t.label}</span>
                          {badges[t.id] && <span className="tab-badge">{badges[t.id]}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}

                {TOOL_GROUPS.map((g) => {
                  const recentSet = new Set(recentTools.map((r) => r.id));
                  const items = filtered.filter((t) => t.group === g.id && !recentSet.has(t.id));
                  if (!items.length) return null;
                  return (
                    <div key={g.id} className="tools-switcher-group">
                      <span className="tools-switcher-group-lbl">{g.label}</span>
                      {items.map((t) => {
                        const Icon = TOOL_ICONS[t.id];
                        const idx = flatItems.findIndex((x) => x.id === t.id);
                        const isCur = t.id === current.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            role="option"
                            aria-selected={isCur}
                            className={`tools-switcher-opt mode-${t.id}${isCur ? ' cur' : ''}${idx === activeIdx ? ' hi' : ''}`}
                            onMouseEnter={() => setActiveIdx(idx)}
                            onClick={() => choose(t.id)}
                          >
                            <span className="tools-switcher-ico" aria-hidden="true">
                              <Icon size={14} />
                            </span>
                            <span className="tools-switcher-lbl">{t.label}</span>
                            {badges[t.id] && <span className="tab-badge">{badges[t.id]}</span>}
                            {isCur && <IconCheck size={13} />}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}

                {flatItems.length === 0 && (
                  <p className="muted small tools-switcher-empty">Kein Tool für „{query}“.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {pinnedTabs.length > 0 && (
        <nav className="tools-topbar-pins" aria-label="Angeheftete Werkzeuge">
          {pinnedTabs.map((t) => {
            const Icon = TOOL_ICONS[t.id];
            const active = t.id === current.id;
            return (
              <button
                key={t.id}
                type="button"
                className={`tools-pin-tab mode-${t.id}${active ? ' on' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelect(t.id)}
              >
                <Icon size={13} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <div className="tools-topbar-right">
        {pomo.running && current.id !== 'pomodoro' && (
          <button
            type="button"
            className="tools-live-chip mode-pomodoro"
            title="Zum laufenden Pomodoro-Timer wechseln"
            onClick={() => onSelect('pomodoro')}
          >
            <IconTimer size={13} />
            <span>{fmtClock(remaining(pomo, Date.now()))}</span>
          </button>
        )}
        {soundCount > 0 && current.id !== 'sounds' && (
          <button
            type="button"
            className="tools-live-chip mode-sounds"
            title="Zu aktiven Lern-Klängen wechseln"
            onClick={() => onSelect('sounds')}
          >
            <span className={`tools-live-dot${!amb.paused ? ' live' : ''}`} aria-hidden="true" />
            <IconHeadphones size={13} />
          </button>
        )}

        <button
          type="button"
          className={`btn ghost sm tools-topbar-act${isPinned ? ' is-pinned' : ''}`}
          title={isPinned ? 'Aus Favoriten lösen' : 'Als Favorit anheften'}
          aria-label={isPinned ? 'Aus Favoriten lösen' : 'Als Favorit anheften'}
          onClick={() => onTogglePin(current.id)}
        >
          {isPinned ? <IconStar size={14} /> : <IconStarLine size={14} />}
          <span className="tools-topbar-act-lbl">{isPinned ? 'Angeheftet' : 'Anheften'}</span>
        </button>

        {current.popupId && (
          <button
            type="button"
            className="btn outline sm tools-topbar-act"
            title={`${current.label} als schwebendes Popup öffnen`}
            onClick={() => toolWindows.toggle(current.popupId!)}
          >
            <IconPopout size={14} />
            <span className="tools-topbar-act-lbl">Als Popup</span>
          </button>
        )}
      </div>
    </header>
  );
}
