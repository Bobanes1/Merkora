import { useState } from 'react';
import { mixLabel, pauseAll, resumeAll, useAmbient } from '../../lib/ambient';
import { FOCUS_PROFILES, getFocusProfileMeta, isToolVisible } from '../../lib/focusProfiles';
import { useT, type I18nKey } from '../../lib/i18n';
import { fmtClock, pomodoro, usePomodoro } from '../../lib/pomodoro';
import { remaining } from '../../lib/pomodoroRule';
import { setSettings, useStore } from '../../lib/store';
import {
  TOOL_CATALOG,
  TOOL_GROUPS,
  filterTools,
  type ToolGroupId,
  type ToolId,
} from '../../lib/toolsCatalog';
import { toolWindows } from '../../lib/toolWindows';
import { DAY, dayKey } from '../../lib/util';
import {
  IconCalendar,
  IconChecklist,
  IconCode,
  IconGrid,
  IconHeadphones,
  IconMusic,
  IconPause,
  IconPlay,
  IconPopout,
  IconSearch,
  IconStar,
  IconStarLine,
  IconTimer,
} from '../Icons';
import { TOOL_ICONS } from './toolIcons';

const GROUP_STYLE: Record<ToolGroupId, { icon: typeof IconGrid; color: string }> = {
  plan: { icon: IconCalendar, color: 'nav-c4' },
  focus: { icon: IconTimer, color: 'nav-c5' },
  stem: { icon: IconCode, color: 'nav-c3' },
  creative: { icon: IconMusic, color: 'nav-c6' },
};

type Props = {
  badges: Partial<Record<ToolId, string>>;
  pinnedIds: ToolId[];
  onTogglePin: (id: ToolId) => void;
  onSelect: (id: ToolId) => void;
};

/**
 * Full-width, duplicate-free Studio Hub for Merkora Tools:
 * instant search, optional 1-line contextual live status strip, category pills, pinned quick-bar, and clean 3-column directory.
 */
export function ToolsHub({ badges, pinnedIds, onTogglePin, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | ToolGroupId>('all');

  const data = useStore((s) => s.data);
  const { t } = useT();
  const focusProfile = data.settings.focusProfile ?? 'all';
  const hiddenTools = data.settings.hiddenTools ?? [];
  const pomo = usePomodoro();
  const amb = useAmbient();

  const now = Date.now();
  const today = dayKey(now);
  const pinnedSet = new Set<ToolId>(pinnedIds);
  const pinnedTools = pinnedIds
    .map((id) => TOOL_CATALOG.find((t) => t.id === id))
    .filter((t): t is (typeof TOOL_CATALOG)[number] => Boolean(t));

  const openTodayCount = (data.todos ?? []).filter((t) => !t.doneAt && t.due && t.due <= today).length;
  const upcomingExam = (() => {
    const list = (data.exams ?? [])
      .map((e) => ({
        exam: e,
        days: Math.ceil((new Date(e.date + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) / DAY),
      }))
      .filter((x) => x.days >= 0)
      .sort((a, b) => a.days - b.days);
    return list[0] ?? null;
  })();

  const soundCount = Object.keys(amb.playing).length;
  const activeMixText = soundCount > 0 ? mixLabel(amb.playing) : '';
  const hasLiveStatus = pomo.running || soundCount > 0 || openTodayCount > 0 || upcomingExam !== null;

  const q = query.trim();
  const baseFiltered = filterTools(query, groupFilter);
  // Keep every tool reachable via Search, while directory view respects Focus Profile + hiddenTools
  const filtered = q ? baseFiltered : baseFiltered.filter((tool) => isToolVisible(tool.id, focusProfile, hiddenTools));
  const visibleGroups = TOOL_GROUPS.filter((g) => groupFilter === 'all' || groupFilter === g.id);
  const visibleTotal = TOOL_CATALOG.filter((tool) => isToolVisible(tool.id, focusProfile, hiddenTools)).length;

  return (
    <div className="tools-hub">
      <header className="tools-hub-head">
        <div className="tools-hub-title">
          <h1>{t('tools.title')}</h1>
          <p className="muted small">
            {visibleTotal} von {TOOL_CATALOG.length} Werkzeugen sichtbar ({getFocusProfileMeta(focusProfile).label}).
          </p>
        </div>

        <div className="tools-hub-head-right">
          <div className="tools-hub-search">
            <IconSearch size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filtered.length > 0) {
                  e.preventDefault();
                  onSelect(filtered[0].id);
                } else if (e.key === 'Escape' && query) {
                  setQuery('');
                }
              }}
              placeholder={t('tools.search')}
              aria-label={t('tools.search')}
            />
            {query && (
              <button type="button" className="tools-search-clear" aria-label="Suche leeren" onClick={() => setQuery('')}>
                ×
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="fp-bar" role="radiogroup" aria-label="Fokus-Profil">
        {FOCUS_PROFILES.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={focusProfile === p.id}
            className={`chip sm${focusProfile === p.id ? ' on' : ''}`}
            title={p.desc}
            onClick={() => setSettings({ focusProfile: p.id })}
          >
            {p.label}
          </button>
        ))}
      </div>

      {!q && groupFilter === 'all' && hasLiveStatus && (
        <div className="tools-status-strip" role="status" aria-label="Aktive Status-Übersicht">
          {pomo.running && (
            <div className="tools-status-pill mode-pomodoro">
              <button type="button" className="tools-status-main" onClick={() => onSelect('pomodoro')}>
                <IconTimer size={14} />
                <span className="tools-status-val">{fmtClock(remaining(pomo, now))}</span>
                <span className="tools-status-sub">{pomo.phase === 'work' ? 'Fokus' : 'Pause'}</span>
              </button>
              <button
                type="button"
                className="tools-status-act"
                title="Pomodoro pausieren"
                aria-label="Pomodoro pausieren"
                onClick={() => pomodoro.pause()}
              >
                <IconPause size={12} />
              </button>
            </div>
          )}

          {soundCount > 0 && (
            <div className="tools-status-pill mode-sounds">
              <button type="button" className="tools-status-main" onClick={() => onSelect('sounds')}>
                <span className={`tools-live-dot${!amb.paused ? ' live' : ''}`} aria-hidden="true" />
                <IconHeadphones size={14} />
                <span className="tools-status-val">{activeMixText}</span>
              </button>
              <button
                type="button"
                className="tools-status-act"
                title={amb.paused ? 'Klänge fortsetzen' : 'Klänge pausieren'}
                aria-label={amb.paused ? 'Klänge fortsetzen' : 'Klänge pausieren'}
                onClick={() => (amb.paused ? resumeAll() : pauseAll())}
              >
                {amb.paused ? <IconPlay size={12} /> : <IconPause size={12} />}
              </button>
            </div>
          )}

          {openTodayCount > 0 && (
            <div className="tools-status-pill mode-todos">
              <button type="button" className="tools-status-main" onClick={() => onSelect('todos')}>
                <IconChecklist size={14} />
                <span className="tools-status-val">
                  {openTodayCount} {openTodayCount === 1 ? 'To-do' : 'To-dos'} heute
                </span>
              </button>
            </div>
          )}

          {upcomingExam && (
            <div className="tools-status-pill mode-exams">
              <button type="button" className="tools-status-main" onClick={() => onSelect('exams')}>
                <IconCalendar size={14} />
                <span className="tools-status-val">{upcomingExam.exam.title}</span>
                <span className="tools-status-sub">
                  {upcomingExam.days === 0 ? 'Heute' : upcomingExam.days === 1 ? 'Morgen' : `in ${upcomingExam.days} T`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="tools-hub-bar">
        <div className="tools-hub-chips" role="tablist" aria-label="Kategorie filtern">
          <button
            type="button"
            role="tab"
            aria-selected={groupFilter === 'all'}
            className={`chip nav-c2${groupFilter === 'all' ? ' on' : ''}`}
            onClick={() => setGroupFilter('all')}
          >
            <IconGrid size={13} /> Alle ({visibleTotal})
          </button>
          {TOOL_GROUPS.map((g) => {
            const meta = GROUP_STYLE[g.id];
            const GIcon = meta.icon;
            const grpLabel = t(`tools.group.${g.id}` as I18nKey);
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={groupFilter === g.id}
                className={`chip ${meta.color}${groupFilter === g.id ? ' on' : ''}`}
                onClick={() => setGroupFilter(g.id)}
              >
                <GIcon size={13} /> {grpLabel}
              </button>
            );
          })}
        </div>
      </div>

      {!q && groupFilter === 'all' && pinnedTools.length > 0 && (
        <section className="tools-hub-pinned" aria-label="Angeheftete Werkzeuge">
          <span className="tools-section-kicker">Angeheftet</span>
          <div className="tools-pinned-strip">
            {pinnedTools.map((t) => {
              const Icon = TOOL_ICONS[t.id];
              return (
                <div key={t.id} className={`tools-pinned-pill mode-${t.id}`}>
                  <button type="button" className="tools-pinned-btn" onClick={() => onSelect(t.id)}>
                    <span className="tools-pinned-ico" aria-hidden="true">
                      <Icon size={14} />
                    </span>
                    <span>{t.label}</span>
                    {badges[t.id] && <span className="tab-badge">{badges[t.id]}</span>}
                  </button>
                  <button
                    type="button"
                    className="tools-pinned-unpin"
                    title="Aus Favoriten lösen"
                    aria-label={`${t.label} aus Favoriten lösen`}
                    onClick={() => onTogglePin(t.id)}
                  >
                    <IconStar size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="tools-hub-groups">
        {visibleGroups.map((g) => {
          const items = filtered.filter((t) => t.group === g.id);
          if (!items.length) return null;
          return (
            <section key={g.id} className="tools-hub-section" aria-label={g.label}>
              <div className="tools-hub-section-head">
                <h2>{g.label}</h2>
                <span className="muted small">{items.length}</span>
              </div>
              <div className="tools-hub-grid">
                {items.map((t) => {
                  const Icon = TOOL_ICONS[t.id];
                  const pinned = pinnedSet.has(t.id);
                  const badge = badges[t.id];
                  return (
                    <div key={t.id} className={`tools-card mode-${t.id}`}>
                      <button type="button" className="tools-card-main" onClick={() => onSelect(t.id)}>
                        <div className="tools-card-top">
                          <span className="tools-card-ico" aria-hidden="true">
                            <Icon size={19} />
                          </span>
                          {badge && (
                            <span className={`tab-badge${t.id === 'sounds' && !amb.paused ? ' live' : ''}`}>
                              {badge}
                            </span>
                          )}
                        </div>
                        <div className="tools-card-body">
                          <b>{t.label}</b>
                          <p>{t.desc}</p>
                        </div>
                      </button>

                      <div className="tools-card-acts">
                        {t.popupId && (
                          <button
                            type="button"
                            className="tools-card-act"
                            title={`${t.label} als schwebendes Popup öffnen`}
                            aria-label={`${t.label} als Popup öffnen`}
                            onClick={() => toolWindows.toggle(t.popupId!)}
                          >
                            <IconPopout size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          className={`tools-card-act${pinned ? ' pinned' : ''}`}
                          title={pinned ? 'Aus Favoriten lösen' : 'Als Favorit anheften'}
                          aria-label={pinned ? `${t.label} lösen` : `${t.label} anheften`}
                          onClick={() => onTogglePin(t.id)}
                        >
                          {pinned ? <IconStar size={13} /> : <IconStarLine size={13} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="panel tools-hub-empty">
            <p className="muted">Kein Werkzeug für „{query}“ gefunden.</p>
            <button type="button" className="btn outline sm" onClick={() => (setQuery(''), setGroupFilter('all'))}>
              Filter zurücksetzen
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
