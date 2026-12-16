import { useEffect, useMemo, useRef, useState } from 'react';
import { useAmbient } from '../../lib/ambient';
import { useT, type I18nKey } from '../../lib/i18n';
import { fmtClock, usePomodoro } from '../../lib/pomodoro';
import { remaining } from '../../lib/pomodoroRule';
import {
  TOOL_CATALOG,
  TOOL_GROUPS,
  filterSubShortcuts,
  filterTools,
  toolCopy,
  type ToolId,
  type ToolMeta,
  type ToolSubShortcut,
} from '../../lib/toolsCatalog';
import { toolWindows } from '../../lib/toolWindows';
import {
  IconCheck,
  IconChevron,
  IconChevronDown,
  IconGrid,
  IconHeadphones,
  IconPopout,
  IconSearch,
  IconStar,
  IconStarLine,
  IconTimer,
} from '../Icons';
import { TOOL_ICONS } from './toolIcons';
import { PortalMenu } from '../PortalMenu';

type Props = {
  current: ToolMeta;
  pinnedIds: ToolId[];
  recentIds: ToolId[];
  badges: Partial<Record<ToolId, string>>;
  backLabel?: string;
  onBack: () => void;
  onHub?: () => void;
  onSelect: (id: ToolId, sub?: string) => void;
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
  backLabel,
  onBack,
  onHub,
  onSelect,
  onTogglePin,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const { lang, t, l } = useT();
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
  const subMatches = useMemo(() => filterSubShortcuts(query), [query]);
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

  type SwitcherEntry =
    | { kind: 'sub'; key: string; shortcut: ToolSubShortcut; parent: ToolMeta }
    | { kind: 'tool'; key: string; tool: ToolMeta };

  // Ordered flat list for keyboard arrow navigation inside the popover
  const flatItems = useMemo(() => {
    const list: SwitcherEntry[] = [];
    for (const s of subMatches) {
      const parent = TOOL_CATALOG.find((t) => t.id === s.parentId);
      if (parent) list.push({ kind: 'sub', key: `sub-${s.id}`, shortcut: s, parent });
    }
    const seen = new Set<ToolId>();
    for (const r of recentTools) {
      list.push({ kind: 'tool', key: `recent-${r.id}`, tool: r });
      seen.add(r.id);
    }
    for (const g of TOOL_GROUPS) {
      for (const t of filtered) {
        if (t.group === g.id && !seen.has(t.id)) {
          list.push({ kind: 'tool', key: `tool-${t.id}`, tool: t });
          seen.add(t.id);
        }
      }
    }
    return list;
  }, [filtered, recentTools, subMatches]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const choose = (id: ToolId, sub?: string) => {
    setOpen(false);
    setQuery('');
    onSelect(id, sub);
  };

  return (
    <header className="tools-topbar">
      <div className="tools-topbar-left">
        <button type="button" className="btn ghost sm tools-back-btn" onClick={onBack}>
          <span className="tools-back-arrow" aria-hidden="true">
            <IconChevron size={14} />
          </span>
          <span>{backLabel ?? t('tools.allShown')}</span>
        </button>

        <span className="tools-topbar-div" aria-hidden="true" />

        <div className="tools-switcher">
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
            <b>{toolCopy(current, lang).label}</b>
            <IconChevronDown size={14} />
          </button>

          {open && (
            <PortalMenu className="tools-switcher-pop" role="dialog" ariaLabel={l('Werkzeug wechseln', 'Switch tool', 'Changer d’outil')} align="left" onClose={() => setOpen(false)}>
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
                      const hit = flatItems[activeIdx];
                      if (hit.kind === 'sub') {
                        choose(hit.shortcut.parentId, hit.shortcut.sub ?? (hit.shortcut.id === 'focus' ? 'focus' : undefined));
                      } else {
                        choose(hit.tool.id);
                      }
                    }
                  }}
                  placeholder={t('tools.search')}
                  aria-label={t('tools.search')}
                />
                {query && (
                  <button
                    type="button"
                    className="tools-search-clear"
                    aria-label={l('Suche leeren', 'Clear search', 'Effacer')}
                    onClick={() => setQuery('')}
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="tools-switcher-list" role="listbox" aria-label={t('tools.title')}>
                {onHub && !query.trim() && (
                  <button
                    type="button"
                    className="tools-switcher-opt"
                    onClick={() => {
                      setOpen(false);
                      setQuery('');
                      onHub();
                    }}
                  >
                    <span className="tools-switcher-ico" aria-hidden="true">
                      <IconGrid size={14} />
                    </span>
                    <span className="tools-switcher-lbl">{l('Alle Tools (Übersicht)', 'All tools (overview)', 'Tous les outils')}</span>
                  </button>
                )}
                {subMatches.length > 0 && (
                  <div className="tools-switcher-group">
                    <span className="tools-switcher-group-lbl">{l('Untermodule', 'Sub-modules', 'Sous-modules')}</span>
                    {subMatches.map((s) => {
                      const parent = TOOL_CATALOG.find((t) => t.id === s.parentId);
                      if (!parent) return null;
                      const Icon = TOOL_ICONS[s.parentId];
                      const key = `sub-${s.id}`;
                      const idx = flatItems.findIndex((x) => x.key === key);
                      const targetSub = s.sub ?? (s.id === 'focus' ? 'focus' : undefined);
                      return (
                        <button
                          key={key}
                          type="button"
                          role="option"
                          aria-selected={false}
                          className={`tools-switcher-opt mode-${s.parentId}${idx === activeIdx ? ' hi' : ''}`}
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => choose(s.parentId, targetSub)}
                        >
                          <span className="tools-switcher-ico" aria-hidden="true">
                            <Icon size={14} />
                          </span>
                          <span className="tools-switcher-lbl">{s.title}</span>
                          <span className="tools-switcher-parent muted small">{toolCopy(parent, lang).label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {recentTools.length > 0 && (
                  <div className="tools-switcher-group">
                    <span className="tools-switcher-group-lbl">{l('Zuletzt genutzt', 'Recently used', 'Récents')}</span>
                    {recentTools.map((tool) => {
                      const Icon = TOOL_ICONS[tool.id];
                      const idx = flatItems.findIndex((x) => x.key === `recent-${tool.id}`);
                      return (
                        <button
                          key={`recent-${tool.id}`}
                          type="button"
                          role="option"
                          aria-selected={tool.id === current.id}
                          className={`tools-switcher-opt mode-${tool.id}${idx === activeIdx ? ' hi' : ''}`}
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => choose(tool.id)}
                        >
                          <span className="tools-switcher-ico" aria-hidden="true">
                            <Icon size={14} />
                          </span>
                          <span className="tools-switcher-lbl">{toolCopy(tool, lang).label}</span>
                          {badges[tool.id] && <span className="tab-badge">{badges[tool.id]}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}

                {TOOL_GROUPS.map((g) => {
                  const recentSet = new Set(recentTools.map((r) => r.id));
                  const items = filtered.filter((tool) => tool.group === g.id && !recentSet.has(tool.id));
                  if (!items.length) return null;
                  return (
                    <div key={g.id} className="tools-switcher-group">
                      <span className="tools-switcher-group-lbl">{t(`tools.group.${g.id}` as I18nKey)}</span>
                      {items.map((tool) => {
                        const Icon = TOOL_ICONS[tool.id];
                        const idx = flatItems.findIndex((x) => x.key === `tool-${tool.id}`);
                        const isCur = tool.id === current.id;
                        return (
                          <button
                            key={tool.id}
                            type="button"
                            role="option"
                            aria-selected={isCur}
                            className={`tools-switcher-opt mode-${tool.id}${isCur ? ' cur' : ''}${idx === activeIdx ? ' hi' : ''}`}
                            onMouseEnter={() => setActiveIdx(idx)}
                            onClick={() => choose(tool.id)}
                          >
                            <span className="tools-switcher-ico" aria-hidden="true">
                              <Icon size={14} />
                            </span>
                            <span className="tools-switcher-lbl">{toolCopy(tool, lang).label}</span>
                            {badges[tool.id] && <span className="tab-badge">{badges[tool.id]}</span>}
                            {isCur && <IconCheck size={13} />}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}

                {flatItems.length === 0 && (
                  <p className="muted small tools-switcher-empty">{l(`Kein Tool für „${query}“.`, `No tool matching “${query}”.`, `Aucun outil pour « ${query} ».`)}</p>
                )}
              </div>
            </PortalMenu>
          )}
        </div>
      </div>

      {pinnedTabs.length > 0 && (
        <nav className="tools-topbar-pins" aria-label={l('Angeheftete Werkzeuge', 'Pinned tools', 'Outils épinglés')}>
          {pinnedTabs.map((tool) => {
            const Icon = TOOL_ICONS[tool.id];
            const active = tool.id === current.id;
            return (
              <button
                key={tool.id}
                type="button"
                className={`tools-pin-tab mode-${tool.id}${active ? ' on' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelect(tool.id)}
              >
                <Icon size={13} />
                <span>{toolCopy(tool, lang).label}</span>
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
            title={l('Zum laufenden Pomodoro-Timer wechseln', 'Switch to running Pomodoro', 'Aller au Pomodoro')}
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
            title={l('Zu aktiven Lern-Klängen wechseln', 'Switch to soundscapes', 'Aller aux ambiances')}
            onClick={() => onSelect('sounds')}
          >
            <span className={`tools-live-dot${!amb.paused ? ' live' : ''}`} aria-hidden="true" />
            <IconHeadphones size={13} />
          </button>
        )}

        <button
          type="button"
          className={`btn ghost sm tools-topbar-act${isPinned ? ' is-pinned' : ''}`}
          title={isPinned ? l('Aus Favoriten lösen', 'Unpin', 'Désépingler') : l('Als Favorit anheften', 'Pin', 'Épingler')}
          aria-label={isPinned ? l('Aus Favoriten lösen', 'Unpin', 'Désépingler') : l('Als Favorit anheften', 'Pin', 'Épingler')}
          onClick={() => onTogglePin(current.id)}
        >
          {isPinned ? <IconStar size={14} /> : <IconStarLine size={14} />}
          <span className="tools-topbar-act-lbl">{isPinned ? l('Angeheftet', 'Pinned', 'Épinglé') : l('Anheften', 'Pin', 'Épingler')}</span>
        </button>

        {current.popupId && (
          <button
            type="button"
            className="btn outline sm tools-topbar-act"
            title={l(`${toolCopy(current, lang).label} als schwebendes Popup öffnen`, `Open ${toolCopy(current, lang).label} as popup`, `Ouvrir ${toolCopy(current, lang).label} en fenêtre`)}
            onClick={() => toolWindows.toggle(current.popupId!)}
          >
            <IconPopout size={14} />
            <span className="tools-topbar-act-lbl">{l('Als Popup', 'Pop out', 'Fenêtre')}</span>
          </button>
        )}
      </div>
    </header>
  );
}
