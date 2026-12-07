import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { loadInstalledPackIds, subscribePacks } from '../lib/addons';
import {
  buildDefaultCockpitItems,
  EXTRA_APPS,
  moveCockpitItem,
  parseCockpitId,
  pruneCockpitItems,
  resolveCockpitPreset,
  toggleCockpitItem,
  type CockpitItemKind,
} from '../lib/cockpit';
import { buildHomeWidgetPatch } from '../lib/homeLayout';
import { LEARNER_DOMAINS } from '../lib/learnerBlueprints';
import { skillProgress } from '../lib/skills';
import { dueCards, setSettings, useStore } from '../lib/store';
import { TOOL_CATALOG, type ToolGroupId, type ToolId } from '../lib/toolsCatalog';
import { undoableAction } from '../lib/undo';
import { IconCheck, IconClose, IconFolder, IconGrid, IconPractice, IconSearch, IconSparkle } from './Icons';
import { Modal } from './Modal';
import { ChesslabLogo, ClaveaLogo, KeyflowLogo, SketchcraftLogo } from './StudioLogos';
import { TOOL_ICONS } from './tools/toolIcons';

type ResolvedTile = {
  id: string;
  kind: CockpitItemKind;
  title: string;
  meta: string;
  due?: boolean;
  to: string;
  accent: string;
  icon: ReactNode;
  brandIcon?: boolean;
  keywords: string;
};

const TOOL_GROUP_COLOR: Record<ToolGroupId, string> = {
  plan: 'var(--c4)',
  focus: 'var(--c1)',
  stem: 'var(--c3)',
  creative: 'var(--c6)',
};

const TOOL_GROUP_SHORT: Record<ToolGroupId, string> = {
  plan: 'Planung',
  focus: 'Fokus',
  stem: 'MINT',
  creative: 'Kreativ',
};

const PICK_TABS: { id: 'all' | CockpitItemKind; label: string }[] = [
  { id: 'all', label: 'Alle' },
  { id: 'app', label: 'Extra-Apps' },
  { id: 'tool', label: 'Tools' },
  { id: 'course', label: 'Fächer' },
  { id: 'skill', label: 'Skills' },
];

/** Clean App-Dock Quick-Launcher for Extra-Apps, Tools, Courses, and Active Skills. */
export function CockpitLauncher() {
  const data = useStore((s) => s.data);
  const [editOpen, setEditOpen] = useState(false);
  const [installedPacks, setInstalledPacks] = useState(() => loadInstalledPackIds());

  useEffect(() => subscribePacks(() => setInstalledPacks(loadInstalledPackIds())), []);

  const courseStats = useMemo(() => {
    const map = new Map<string, { dueCount: number; deckCount: number }>();
    for (const c of data.courses) map.set(c.id, { dueCount: 0, deckCount: 0 });
    for (const d of data.decks) {
      if (d.archived) continue;
      const cur = map.get(d.courseId);
      if (cur) {
        cur.deckCount += 1;
        cur.dueCount += dueCards(d).length;
      }
    }
    return map;
  }, [data.courses, data.decks]);

  const validCourseIds = useMemo(
    () => new Set(data.courses.filter((c) => !c.archived).map((c) => c.id)),
    [data.courses],
  );
  const validSkillIds = useMemo(
    () => new Set((data.skills ?? []).filter((s) => s.status === 'active').map((s) => s.id)),
    [data.skills],
  );
  const validToolIds = useMemo(() => new Set<string>(TOOL_CATALOG.map((t) => t.id)), []);

  const defaultItems = useMemo(
    () =>
      buildDefaultCockpitItems({
        installedPackIds: installedPacks,
        courses: data.courses.map((c) => ({
          id: c.id,
          archived: c.archived,
          dueCount: courseStats.get(c.id)?.dueCount ?? 0,
          deckCount: courseStats.get(c.id)?.deckCount ?? 0,
        })),
        skills: (data.skills ?? []).map((s) => ({ id: s.id, status: s.status, updatedAt: s.updatedAt })),
        pinnedTools: data.settings.pinnedTools,
        hiddenTools: data.settings.hiddenTools,
        profile: data.settings.profile,
        learnerDomains: data.settings.learnerDomains,
        focusProfile: data.settings.focusProfile,
      }),
    [installedPacks, data.courses, courseStats, data.skills, data.settings],
  );

  const activeIds = useMemo(() => {
    const raw = data.settings.cockpitItems ?? defaultItems;
    return pruneCockpitItems(raw, validCourseIds, validSkillIds, validToolIds);
  }, [data.settings.cockpitItems, defaultItems, validCourseIds, validSkillIds, validToolIds]);

  const resolveTile = (rawId: string): ResolvedTile | null => {
    const parsed = parseCockpitId(rawId);
    if (!parsed) return null;

    if (parsed.kind === 'app') {
      const app = EXTRA_APPS.find((a) => a.id === parsed.key);
      if (!app) return null;
      const installed = installedPacks.includes(app.addonId);
      return {
        id: rawId,
        kind: 'app',
        title: app.label,
        meta: installed ? 'Studio' : 'Laden',
        to: installed ? app.route : '/settings#addons',
        accent: app.color,
        icon:
          app.id === 'clavea' ? (
            <ClaveaLogo size={36} />
          ) : app.id === 'sketchcraft' ? (
            <SketchcraftLogo size={36} />
          ) : app.id === 'keyflow' ? (
            <KeyflowLogo size={36} />
          ) : (
            <ChesslabLogo size={36} />
          ),
        brandIcon: true,
        keywords: `${app.label} ${app.subtitle} ${app.keywords}`,
      };
    }

    if (parsed.kind === 'tool') {
      const meta = TOOL_CATALOG.find((t) => t.id === (parsed.key as ToolId));
      if (!meta) return null;
      const Ico = (TOOL_ICONS as Record<string, typeof IconSparkle>)[meta.id] ?? IconSparkle;
      return {
        id: rawId,
        kind: 'tool',
        title: meta.label,
        meta: TOOL_GROUP_SHORT[meta.group],
        to: `/tools?tab=${meta.id}`,
        accent: TOOL_GROUP_COLOR[meta.group],
        icon: <Ico size={17} />,
        keywords: `${meta.label} ${meta.desc} ${meta.keywords}`,
      };
    }

    if (parsed.kind === 'course') {
      const c = data.courses.find((x) => x.id === parsed.key && !x.archived);
      if (!c) return null;
      const ws = data.workspaces.find((w) => w.id === c.workspaceId);
      const st = courseStats.get(c.id) ?? { dueCount: 0, deckCount: 0 };
      let h = 0;
      for (let i = 0; i < c.id.length; i++) h = (h * 31 + c.id.charCodeAt(i)) | 0;
      return {
        id: rawId,
        kind: 'course',
        title: c.name,
        meta: st.dueCount > 0 ? `${st.dueCount} fällig` : `${st.deckCount} ${st.deckCount === 1 ? 'Deck' : 'Decks'}`,
        due: st.dueCount > 0,
        to: ws ? `/library/${ws.slug}/${c.slug}` : '/library',
        accent: `var(--c${(Math.abs(h) % 6) + 1})`,
        icon: <IconFolder size={17} />,
        keywords: `${c.name} ${ws?.name ?? ''} fach kurs`,
      };
    }

    const sk = (data.skills ?? []).find((s) => s.id === parsed.key && s.status === 'active');
    if (!sk) return null;
    const prog = skillProgress(sk);
    return {
      id: rawId,
      kind: 'skill',
      title: sk.title,
      meta: `${prog.done}/${prog.total}`,
      to: `/skills/${sk.id}`,
      accent: 'var(--primary)',
      icon: <IconPractice size={17} />,
      keywords: `${sk.title} skill lernpfad`,
    };
  };

  const tiles = activeIds.map(resolveTile).filter((t): t is ResolvedTile => !!t);

  return (
    <>
      <section className="ck-launcher" aria-label="Schnellstart-Cockpit">
        <div className="ck-head">
          <div className="ck-title">
            <IconGrid size={15} />
            <span>Schnellstart</span>
          </div>
          <div className="ck-actions">
            <button type="button" className="btn outline sm" onClick={() => setEditOpen(true)}>
              Anpassen
            </button>
          </div>
        </div>

        {tiles.length > 0 ? (
          <div className="ck-grid">
            {tiles.map((item) => (
              <Link key={item.id} to={item.to} className="ck-tile" style={{ '--ck-c': item.accent } as CSSProperties}>
                <span className={item.brandIcon ? 'ck-ico brand' : 'ck-ico'} aria-hidden="true">
                  {item.icon}
                </span>
                <span className="ck-tile-body">
                  <b>{item.title}</b>
                  <small className={item.due ? 'ck-meta due' : 'ck-meta'}>{item.meta}</small>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="muted small" style={{ margin: '4px 0 0' }}>
            Noch keine Kacheln ausgewählt – oben rechts auf „Anpassen“ klicken.
          </p>
        )}
      </section>

      {editOpen && (
        <CockpitCustomizerModal
          activeIds={activeIds}
          resolveTile={resolveTile}
          onClose={() => setEditOpen(false)}
          onChange={(next) => setSettings({ cockpitItems: next })}
          onReset={() => setSettings({ cockpitItems: undefined })}
          onHide={() => {
            setEditOpen(false);
            setSettings(buildHomeWidgetPatch(data.settings, 'cockpit', false));
            undoableAction('Schnellstart ausgeblendet', () =>
              setSettings(buildHomeWidgetPatch(data.settings, 'cockpit', true)),
            );
          }}
        />
      )}
    </>
  );
}

function CockpitCustomizerModal({
  activeIds,
  resolveTile,
  onClose,
  onChange,
  onReset,
  onHide,
}: {
  activeIds: string[];
  resolveTile: (id: string) => ResolvedTile | null;
  onClose: () => void;
  onChange: (next: string[]) => void;
  onReset: () => void;
  onHide: () => void;
}) {
  const data = useStore((s) => s.data);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | CockpitItemKind>('all');

  const catalog = useMemo(() => {
    const ids: string[] = [
      ...EXTRA_APPS.map((a) => `app:${a.id}`),
      ...data.courses.filter((c) => !c.archived).map((c) => `course:${c.id}`),
      ...(data.skills ?? []).filter((s) => s.status === 'active').map((s) => `skill:${s.id}`),
      ...TOOL_CATALOG.map((t) => `tool:${t.id}`),
    ];
    return ids.map(resolveTile).filter((t): t is ResolvedTile => !!t);
  }, [data.courses, data.skills, resolveTile]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((item) => {
      if (cat !== 'all' && item.kind !== cat) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q);
    });
  }, [catalog, cat, query]);

  const activeTiles = activeIds.map(resolveTile).filter((t): t is ResolvedTile => !!t);
  const activeSet = useMemo(() => new Set(activeIds), [activeIds]);

  return (
    <Modal
      title="Schnellstart anpassen"
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost sm" style={{ marginRight: 'auto' }} onClick={onHide}>
            Schnellstart ausblenden
          </button>
          <button type="button" className="btn primary" onClick={onClose}>
            Fertig
          </button>
        </>
      }
    >
      <div className="ck-modal">
        <div className="ck-section">
          <div className="ck-sec-head">
            <b>Angeheftete Kacheln ({activeTiles.length})</b>
            <button type="button" className="btn ghost sm" onClick={onReset}>
              Automatisch
            </button>
          </div>
          {activeTiles.length > 0 ? (
            <div className="ck-active-list">
              {activeTiles.map((item, idx) => (
                <div key={item.id} className="ck-active-item" style={{ '--ck-c': item.accent } as CSSProperties}>
                  <span className={item.brandIcon ? 'ck-mini-ico brand' : 'ck-mini-ico'} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="ck-active-name">{item.title}</span>
                  <button
                    type="button"
                    className="ck-ord-btn"
                    disabled={idx === 0}
                    aria-label={`${item.title} nach links`}
                    onClick={() => onChange(moveCockpitItem(activeIds, item.id, -1))}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="ck-ord-btn"
                    disabled={idx === activeTiles.length - 1}
                    aria-label={`${item.title} nach rechts`}
                    onClick={() => onChange(moveCockpitItem(activeIds, item.id, 1))}
                  >
                    →
                  </button>
                  <button
                    type="button"
                    className="ck-ord-btn del"
                    aria-label={`${item.title} entfernen`}
                    onClick={() => onChange(toggleCockpitItem(activeIds, item.id))}
                  >
                    <IconClose size={12} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted small" style={{ margin: 0 }}>
              Noch nichts angeheftet – wähle unten Extra-Apps, Fächer, Skills oder Tools aus.
            </p>
          )}
        </div>

        <div className="ck-section">
          <b>1-Klick-Vorlage laden</b>
          <div className="ck-presets">
            {LEARNER_DOMAINS.map((dom) => (
              <button
                key={dom.id}
                type="button"
                className="chip sm"
                onClick={() => onChange(resolveCockpitPreset(dom.id))}
              >
                {dom.short}
              </button>
            ))}
          </div>
        </div>

        <div className="ck-section">
          <div className="ck-search-row">
            <div className="ck-search-box">
              <IconSearch size={15} />
              <input
                type="search"
                className="input sm"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="App, Tool, Fach oder Skill suchen …"
                aria-label="Schnellstart durchsuchen"
              />
            </div>
            <div className="seg compact" role="tablist" aria-label="Kategorie">
              {PICK_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={cat === t.id}
                  className={cat === t.id ? 'on' : ''}
                  onClick={() => setCat(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ck-pick-grid">
            {filtered.map((item) => {
              const on = activeSet.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={on}
                  className={`ck-pick-card${on ? ' on' : ''}`}
                  style={{ '--ck-c': item.accent } as CSSProperties}
                  onClick={() => onChange(toggleCockpitItem(activeIds, item.id))}
                >
                  <span className={item.brandIcon ? 'ck-ico sm brand' : 'ck-ico sm'} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="ck-tile-body">
                    <b>{item.title}</b>
                    <small className="ck-meta">{item.meta}</small>
                  </span>
                  <span className="ck-pick-check" aria-hidden="true">
                    {on && <IconCheck size={14} />}
                  </span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="muted small" style={{ margin: '8px 0' }}>
                Kein passender Eintrag für „{query}“.
              </p>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
