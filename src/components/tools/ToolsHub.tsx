import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  clearChesslabAssets,
  clearClaveaAssets,
  clearKeyflowAssets,
  clearSketchcraftAssets,
  downloadChesslabAssets,
  downloadClaveaAssets,
  downloadKeyflowAssets,
  downloadSketchcraftAssets,
} from '../../lib/addons';
import { mixLabel, pauseAll, resumeAll, useAmbient } from '../../lib/ambient';
import { FOCUS_PROFILES, focusProfileCopy, isToolVisible } from '../../lib/focusProfiles';
import { useT, type I18nKey } from '../../lib/i18n';
import { useInstalledPacks } from '../../lib/packHooks';
import { fmtClock, pomodoro, usePomodoro } from '../../lib/pomodoro';
import { remaining } from '../../lib/pomodoroRule';
import { setSettings, useStore } from '../../lib/store';
import {
  TOOL_CATALOG,
  TOOL_GROUPS,
  filterSubShortcuts,
  filterTools,
  toolCopy,
  type ToolGroupId,
  type ToolId,
} from '../../lib/toolsCatalog';
import { toolWindows } from '../../lib/toolWindows';
import { notify } from '../../lib/undo';
import { emitBurst } from '../../lib/sparks';
import { DAY, dayKey } from '../../lib/util';
import {
  IconCalendar,
  IconChecklist,
  IconCode,
  IconDownload,
  IconGrid,
  IconHeadphones,
  IconMoon,
  IconMusic,
  IconPause,
  IconPlay,
  IconPopout,
  IconSearch,
  IconStar,
  IconStarLine,
  IconTimer,
} from '../Icons';
import { ChesslabLogo, ClaveaLogo, KeyflowLogo, SketchcraftLogo } from '../StudioLogos';
import { TOOL_ICONS } from './toolIcons';

const CLAVEA_KEYWORDS = 'clavea klavier piano midi keyboard producer musiktheorie akkorde quintenzirkel falling notes extra app';
const SKETCHCRAFT_KEYWORDS = 'sketchcraft zeichnen malen kunst perspektive fluchtpunkt skizze stift atelier drawabox tablet extra app';
const KEYFLOW_KEYWORDS = 'keyflow tippen zehnfinger 10-finger tastatur qwertz qwerty code sprint heatmap wpm extra app';
const CHESSLAB_KEYWORDS = 'chesslab schach chess taktik eröffnung puzzle endspiel matt ki extra app';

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
  onSelect: (id: ToolId, sub?: string) => void;
};

/**
 * Full-width, duplicate-free Studio Hub for Merkora Tools:
 * instant search, optional 1-line contextual live status strip, category pills, pinned quick-bar, and clean 3-column directory.
 */
export function ToolsHub({ badges, pinnedIds, onTogglePin, onSelect }: Props) {
  const nav = useNavigate();
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | ToolGroupId>('all');
  const installedPacks = useInstalledPacks();
  const claveaInstalled = installedPacks.includes('app-clavea');
  const [claveaBusyPct, setClaveaBusyPct] = useState<number | null>(null);
  const sketchInstalled = installedPacks.includes('app-sketchcraft');
  const [sketchBusyPct, setSketchBusyPct] = useState<number | null>(null);
  const keyflowInstalled = installedPacks.includes('app-keyflow');
  const [keyflowBusyPct, setKeyflowBusyPct] = useState<number | null>(null);
  const chessInstalled = installedPacks.includes('app-chesslab');
  const [chessBusyPct, setChessBusyPct] = useState<number | null>(null);

  const data = useStore((s) => s.data);
  const { lang, t, l } = useT();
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
  const subMatches = q ? filterSubShortcuts(query) : [];
  const visibleGroups = TOOL_GROUPS.filter((g) => groupFilter === 'all' || groupFilter === g.id);
  const visibleTotal = TOOL_CATALOG.filter((tool) => isToolVisible(tool.id, focusProfile, hiddenTools)).length;

  return (
    <div className="tools-hub">
      <header className="tools-hub-head">
        <div className="tools-hub-title">
          <h1>{t('tools.title')}</h1>
          <p className="muted small">
            {l(
              `${visibleTotal} von ${TOOL_CATALOG.length} Werkzeugen sichtbar (${focusProfileCopy(focusProfile, lang).label}).`,
              `${visibleTotal} of ${TOOL_CATALOG.length} tools shown (${focusProfileCopy(focusProfile, lang).label}).`,
              `${visibleTotal} sur ${TOOL_CATALOG.length} outils affichés (${focusProfileCopy(focusProfile, lang).label}).`,
            )}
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
                if (e.key === 'Enter') {
                  if (subMatches.length > 0) {
                    e.preventDefault();
                    onSelect(subMatches[0].parentId, subMatches[0].sub ?? (subMatches[0].id === 'focus' ? 'focus' : undefined));
                  } else if (filtered.length > 0) {
                    e.preventDefault();
                    onSelect(filtered[0].id);
                  }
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
                title={l('Deep-Focus-Raum öffnen', 'Open Deep Focus Room', 'Ouvrir Deep Focus')}
                aria-label={l('Deep-Focus-Raum öffnen', 'Open Deep Focus Room', 'Ouvrir Deep Focus')}
                onClick={() => onSelect('pomodoro', 'focus')}
              >
                <IconMoon size={12} />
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
            <IconGrid size={13} /> {l('Alle', 'All', 'Tous')} ({visibleTotal})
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

        <label className="tools-fp-wrap">
          <span className="sr-only">{l('Fokus-Profil', 'Focus profile', 'Profil focus')}</span>
          <select
            className="input sm tools-fp-select"
            aria-label={l('Fokus-Profil', 'Focus profile', 'Profil focus')}
            value={focusProfile}
            onChange={(e) => setSettings({ focusProfile: e.target.value as typeof focusProfile })}
          >
            {FOCUS_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {l('Profil: ', 'Profile: ', 'Profil : ')}
                {focusProfileCopy(p.id, lang).label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {q && subMatches.length > 0 && (
        <section className="tools-sub-hits" aria-label={l('Direkt zu Untermodulen', 'Direct sub-modules', 'Sous-modules directs')}>
          <span className="tools-section-kicker">{l('Direkt zu Untermodulen', 'Direct sub-modules', 'Sous-modules directs')}</span>
          <div className="tools-pinned-strip">
            {subMatches.map((s) => {
              const Icon = TOOL_ICONS[s.parentId];
              const targetSub = s.sub ?? (s.id === 'focus' ? 'focus' : undefined);
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`tools-sub-hit mode-${s.parentId}`}
                  title={s.desc}
                  onClick={() => onSelect(s.parentId, targetSub)}
                >
                  <span className="tools-pinned-ico" aria-hidden="true">
                    <Icon size={13} />
                  </span>
                  <b>{s.title}</b>
                  <span className="tools-sub-hit-parent">{toolCopy(TOOL_CATALOG.find((x) => x.id === s.parentId)!, lang).label}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {!q && groupFilter === 'all' && pinnedTools.length > 0 && (
        <section className="tools-hub-pinned" aria-label={l('Angeheftete Werkzeuge', 'Pinned tools', 'Outils épinglés')}>
          <span className="tools-section-kicker">{l('Angeheftet', 'Pinned', 'Épinglés')}</span>
          <div className="tools-pinned-strip">
            {pinnedTools.map((tool) => {
              const Icon = TOOL_ICONS[tool.id];
              const tc = toolCopy(tool, lang);
              return (
                <div key={tool.id} className={`tools-pinned-pill mode-${tool.id}`}>
                  <button type="button" className="tools-pinned-btn" onClick={() => onSelect(tool.id)}>
                    <span className="tools-pinned-ico" aria-hidden="true">
                      <Icon size={14} />
                    </span>
                    <span>{tc.label}</span>
                    {badges[tool.id] && <span className="tab-badge">{badges[tool.id]}</span>}
                  </button>
                  <button
                    type="button"
                    className="tools-pinned-unpin"
                    title={l('Aus Favoriten lösen', 'Unpin', 'Désépingler')}
                    aria-label={l(`${tc.label} aus Favoriten lösen`, `Unpin ${tc.label}`, `Désépingler ${tc.label}`)}
                    onClick={() => onTogglePin(tool.id)}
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
          const items = filtered.filter((tool) => tool.group === g.id);
          if (!items.length) return null;
          const grpTitle = t(`tools.group.${g.id}` as I18nKey);
          return (
            <section key={g.id} className="tools-hub-section" aria-label={grpTitle}>
              <div className="tools-hub-section-head">
                <h2>{grpTitle}</h2>
                <span className="muted small">{items.length}</span>
              </div>
              <div key={`${g.id}-${groupFilter}`} className="tools-hub-grid">
                {items.map((tool) => {
                  const Icon = TOOL_ICONS[tool.id];
                  const pinned = pinnedSet.has(tool.id);
                  const badge = badges[tool.id];
                  const tc = toolCopy(tool, lang);
                  const activeSubs = tc.subLabels ?? tool.subLabels;
                  return (
                    <div key={tool.id} className={`tools-card mode-${tool.id}`}>
                      <button type="button" className="tools-card-main" onClick={() => onSelect(tool.id)}>
                        <div className="tools-card-top">
                          <span className="tools-card-ico" aria-hidden="true">
                            <Icon size={19} />
                          </span>
                          {badge && (
                            <span className={`tab-badge${tool.id === 'sounds' && !amb.paused ? ' live' : ''}`}>
                              {badge}
                            </span>
                          )}
                        </div>
                        <div className="tools-card-body">
                          <b>{tc.label}</b>
                          <p>{tc.desc}</p>
                        </div>
                      </button>

                      {activeSubs && activeSubs.length > 0 && (
                        <div className="tools-card-subs">
                          {activeSubs.map((lbl, idx) => {
                            const subId = tool.subIds?.[idx];
                            return (
                              <button
                                key={`${tool.id}-sub-${idx}`}
                                type="button"
                                className="tools-sub-pill"
                                onClick={() => onSelect(tool.id, subId)}
                              >
                                {lbl}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="tools-card-acts">
                        {tool.popupId && (
                          <button
                            type="button"
                            className="tools-card-act"
                            title={l(`${tc.label} als schwebendes Popup öffnen`, `Open ${tc.label} as popup`, `Ouvrir ${tc.label} en fenêtre`)}
                            aria-label={l(`${tc.label} als Popup öffnen`, `Open ${tc.label} popup`, `Ouvrir ${tc.label}`)}
                            onClick={() => toolWindows.toggle(tool.popupId!)}
                          >
                            <IconPopout size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          className={`tools-card-act tool-pin-btn${pinned ? ' pinned' : ''}`}
                          title={pinned ? l('Aus Favoriten lösen', 'Unpin', 'Désépingler') : l('Als Favorit anheften', 'Pin tool', 'Épingler')}
                          aria-label={pinned ? l(`${tc.label} lösen`, `Unpin ${tc.label}`, `Désépingler ${tc.label}`) : l(`${tc.label} anheften`, `Pin ${tc.label}`, `Épingler ${tc.label}`)}
                          onClick={(e) => {
                            if (!pinned) emitBurst(e, 'sparks');
                            onTogglePin(tool.id);
                          }}
                        >
                          <span key={pinned ? 'pin-on' : 'pin-off'} className="tool-pin-ico" aria-hidden="true">
                            {pinned ? <IconStar size={13} /> : <IconStarLine size={13} />}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 &&
          subMatches.length === 0 &&
          (!q ||
            (!CLAVEA_KEYWORDS.includes(q.toLowerCase()) &&
              !SKETCHCRAFT_KEYWORDS.includes(q.toLowerCase()) &&
              !KEYFLOW_KEYWORDS.includes(q.toLowerCase()) &&
              !CHESSLAB_KEYWORDS.includes(q.toLowerCase()))) && (
          <div className="panel tools-hub-empty">
            <p className="muted">Kein Werkzeug für „{query}“ gefunden.</p>
            <button type="button" className="btn outline sm" onClick={() => (setQuery(''), setGroupFilter('all'))}>
              Filter zurücksetzen
            </button>
          </div>
        )}
      </div>

      {(groupFilter === 'all' ||
        groupFilter === 'creative' ||
        (!!q &&
          (CLAVEA_KEYWORDS.includes(q.toLowerCase()) ||
            SKETCHCRAFT_KEYWORDS.includes(q.toLowerCase()) ||
            KEYFLOW_KEYWORDS.includes(q.toLowerCase()) ||
            CHESSLAB_KEYWORDS.includes(q.toLowerCase())))) && (
        <section className="tools-hub-section extra-apps-section" aria-label="Extra-Apps">
          <div className="tools-hub-section-head">
            <h2>Extra-Apps (Optional herunterladbar)</h2>
            <span className="muted small">Eigenständig · Vollbild ohne Merkora</span>
          </div>
          <div className="extra-apps-grid">
          <div className="extra-app-card">
            <div className="extra-app-icon brand" aria-hidden="true">
              <ClaveaLogo size={48} />
            </div>
            <div className="extra-app-body">
              <div className="extra-app-top">
                <b>Clavea Studio · Klavier &amp; Producer Workstation</b>
                <span className="pill small">{claveaInstalled ? 'Installiert · 18,5 MB' : 'Optional · 18,5 MB'}</span>
              </div>
              <p className="muted small">
                Eigenständige Vollbild-App für USB-/Bluetooth-MIDI-Keyboards, Mikrofon-Erkennung &amp; Tablet:
                5-Stufen-Lernpfad, Falling Notes (.mid Import + Wait-Mode), Improvisation, Quintenzirkel, Akkord-Erkennung &amp; DAW-.mid-Export.
              </p>
              {claveaBusyPct !== null && (
                <div className="lai-prog-box" style={{ marginTop: 4 }}>
                  <div className="lai-prog-track">
                    <div className="lai-prog-fill" style={{ width: `${Math.round(claveaBusyPct * 100)}%` }} />
                  </div>
                  <small className="muted">Lade Audio-Samples &amp; Studio-Engine ({Math.round(claveaBusyPct * 100)} %) …</small>
                </div>
              )}
              <div className="extra-app-actions">
                {claveaInstalled ? (
                  <>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => nav('/clavea')}
                    >
                      <IconPlay size={13} /> Öffnen
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => void clearClaveaAssets().then(() => notify('Clavea Studio deinstalliert'))}
                    >
                      Deinstallieren
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn outline sm"
                    disabled={claveaBusyPct !== null}
                    onClick={() => {
                      setClaveaBusyPct(0.05);
                      void downloadClaveaAssets((pct) => setClaveaBusyPct(pct))
                        .then(() => notify('Clavea Studio heruntergeladen & offline bereit!'))
                        .finally(() => setClaveaBusyPct(null));
                    }}
                  >
                    <IconDownload size={13} /> {claveaBusyPct !== null ? 'Wird geladen …' : 'Herunterladen & installieren (18,5 MB)'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="extra-app-card">
            <div className="extra-app-icon brand" aria-hidden="true">
              <SketchcraftLogo size={48} />
            </div>
            <div className="extra-app-body">
              <div className="extra-app-top">
                <b>Sketchcraft Studio · Zeichen-, Perspektiv- &amp; Stift-Atelier</b>
                <span className="pill small">{sketchInstalled ? 'Installiert · 2,4 MB' : 'Optional · 2,4 MB'}</span>
              </div>
              <p className="muted small">
                Eigenständige Vollbild-Akademie für Stift-Tablets (Drucksensitivität) &amp; Maus:
                20 Zeichen-Lektionen (Linien, Ellipsen, Perspektive, Anatomie) mit Auto-Weiter, 1/2/3-Punkt-Fluchtpunkt-Check, 3D-Lichtstudie, Gesture-Timer &amp; 3-Ebenen-Atelier.
              </p>
              {sketchBusyPct !== null && (
                <div className="lai-prog-box" style={{ marginTop: 4 }}>
                  <div className="lai-prog-track">
                    <div className="lai-prog-fill" style={{ width: `${Math.round(sketchBusyPct * 100)}%` }} />
                  </div>
                  <small className="muted">Lade Zeichen- &amp; Perspektiv-Engine ({Math.round(sketchBusyPct * 100)} %) …</small>
                </div>
              )}
              <div className="extra-app-actions">
                {sketchInstalled ? (
                  <>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => nav('/sketchcraft')}
                    >
                      <IconPlay size={13} /> Öffnen
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => void clearSketchcraftAssets().then(() => notify('Sketchcraft Studio deinstalliert'))}
                    >
                      Deinstallieren
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn outline sm"
                    disabled={sketchBusyPct !== null}
                    onClick={() => {
                      setSketchBusyPct(0.15);
                      void downloadSketchcraftAssets((pct) => setSketchBusyPct(pct))
                        .then(() => notify('Sketchcraft Studio heruntergeladen & einsatzbereit!'))
                        .finally(() => setSketchBusyPct(null));
                    }}
                  >
                    <IconDownload size={13} /> {sketchBusyPct !== null ? 'Wird geladen …' : 'Herunterladen & installieren (2,4 MB)'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="extra-app-card">
            <div className="extra-app-icon brand" aria-hidden="true">
              <KeyflowLogo size={48} />
            </div>
            <div className="extra-app-body">
              <div className="extra-app-top">
                <b>Keyflow Studio · 10-Finger-Tippen &amp; Code-Tastatur</b>
                <span className="pill small">{keyflowInstalled ? 'Installiert · 0,9 MB' : 'Optional · 0,9 MB'}</span>
              </div>
              <p className="muted small">
                Eigenständige Schreib-Akademie für QWERTZ &amp; QWERTY: 5-Stufen-Lernpfad (20 Lektionen), Fingerzonen-Tastatur, 30–120s Speed-Tests, Python/JS/SQL Code-Sprints &amp; Tasten-Fehler-Heatmap.
              </p>
              {keyflowBusyPct !== null && (
                <div className="lai-prog-box" style={{ marginTop: 4 }}>
                  <div className="lai-prog-track">
                    <div className="lai-prog-fill" style={{ width: `${Math.round(keyflowBusyPct * 100)}%` }} />
                  </div>
                  <small className="muted">Lade Keyflow Studio ({Math.round(keyflowBusyPct * 100)} %) …</small>
                </div>
              )}
              <div className="extra-app-actions">
                {keyflowInstalled ? (
                  <>
                    <button type="button" className="btn sm" onClick={() => nav('/keyflow')}>
                      <IconPlay size={13} /> Öffnen
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => void clearKeyflowAssets().then(() => notify('Keyflow Studio deinstalliert'))}
                    >
                      Deinstallieren
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn outline sm"
                    disabled={keyflowBusyPct !== null}
                    onClick={() => {
                      setKeyflowBusyPct(0.2);
                      void downloadKeyflowAssets((pct) => setKeyflowBusyPct(pct))
                        .then(() => notify('Keyflow Studio installiert & offline bereit!'))
                        .finally(() => setKeyflowBusyPct(null));
                    }}
                  >
                    <IconDownload size={13} /> {keyflowBusyPct !== null ? 'Wird geladen …' : 'Herunterladen & installieren (0,9 MB)'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="extra-app-card">
            <div className="extra-app-icon brand" aria-hidden="true">
              <ChesslabLogo size={48} />
            </div>
            <div className="extra-app-body">
              <div className="extra-app-top">
                <b>ChessLab · Schach-Taktik, Eröffnungen &amp; Offline-KI</b>
                <span className="pill small">{chessInstalled ? 'Installiert · 1,4 MB' : 'Optional · 1,4 MB'}</span>
              </div>
              <p className="muted small">
                Eigenständige Schach-Akademie mit 5-Stufen-Lernpfad (Mattmuster, Gabel, Fesselung, Endspiel), 16 Elo-Puzzles, 6 klassischen Eröffnungen &amp; 3-Stufen-Trainings-KI.
              </p>
              {chessBusyPct !== null && (
                <div className="lai-prog-box" style={{ marginTop: 4 }}>
                  <div className="lai-prog-track">
                    <div className="lai-prog-fill" style={{ width: `${Math.round(chessBusyPct * 100)}%` }} />
                  </div>
                  <small className="muted">Lade ChessLab Engine ({Math.round(chessBusyPct * 100)} %) …</small>
                </div>
              )}
              <div className="extra-app-actions">
                {chessInstalled ? (
                  <>
                    <button type="button" className="btn sm" onClick={() => nav('/chesslab')}>
                      <IconPlay size={13} /> Öffnen
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() => void clearChesslabAssets().then(() => notify('ChessLab deinstalliert'))}
                    >
                      Deinstallieren
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn outline sm"
                    disabled={chessBusyPct !== null}
                    onClick={() => {
                      setChessBusyPct(0.2);
                      void downloadChesslabAssets((pct) => setChessBusyPct(pct))
                        .then(() => notify('ChessLab installiert & offline bereit!'))
                        .finally(() => setChessBusyPct(null));
                    }}
                  >
                    <IconDownload size={13} /> {chessBusyPct !== null ? 'Wird geladen …' : 'Herunterladen & installieren (1,4 MB)'}
                  </button>
                )}
              </div>
            </div>
          </div>
          </div>
        </section>
      )}
    </div>
  );
}
