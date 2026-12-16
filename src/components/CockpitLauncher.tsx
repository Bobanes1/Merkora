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
import { useT } from '../lib/i18n';
import { LEARNER_DOMAINS } from '../lib/learnerBlueprints';
import { courseStyleOf } from '../lib/look';
import { quickLinkSubtitle, type QuickLink } from '../lib/quickLinks';
import { skillProgress } from '../lib/skills';
import { deleteQuickLink, dueCards, setSettings, useStore } from '../lib/store';
import { TOOL_CATALOG, toolCopy, type ToolGroupId, type ToolId } from '../lib/toolsCatalog';
import { notify } from '../lib/undo';
import { CoverIconSvg } from './DeckCover';
import { IconCheck, IconClose, IconEdit, IconGlobe, IconGrid, IconPlus, IconPopout, IconPractice, IconSearch, IconSparkle, IconTrash } from './Icons';
import { Modal } from './Modal';
import { openQuickLink, QuickLinkDialog, QuickLinkIcon } from './QuickLinks';
import { ChesslabLogo, ClaveaLogo, KeyflowLogo, SketchcraftLogo } from './StudioLogos';
import { TOOL_ICONS } from './tools/toolIcons';

type ResolvedTile = {
  id: string;
  kind: CockpitItemKind;
  title: string;
  meta: string;
  due?: boolean;
  to: string;
  quickLink?: QuickLink;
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
  const { lang, l, t } = useT();
  const [editOpen, setEditOpen] = useState(false);
  const [linkDialog, setLinkDialog] = useState<null | { link?: QuickLink }>(null);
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
  const validLinkIds = useMemo(() => new Set((data.quickLinks ?? []).map((q) => q.id)), [data.quickLinks]);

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
    return pruneCockpitItems(raw, validCourseIds, validSkillIds, validToolIds, validLinkIds);
  }, [data.settings.cockpitItems, defaultItems, validCourseIds, validSkillIds, validToolIds, validLinkIds]);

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
        meta: installed ? 'Studio' : l('Laden', 'Get', 'Obtenir'),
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
      const groupLabels: Record<ToolGroupId, string> = {
        plan: l('Planung', 'Planning', 'Planif.'),
        focus: l('Fokus', 'Focus', 'Focus'),
        stem: l('MINT', 'STEM', 'Sciences'),
        creative: l('Kreativ', 'Creative', 'Créatif'),
      };
      const tc = toolCopy(meta, lang);
      return {
        id: rawId,
        kind: 'tool',
        title: tc.label,
        meta: groupLabels[meta.group] ?? TOOL_GROUP_SHORT[meta.group],
        to: `/tools?tab=${meta.id}`,
        accent: TOOL_GROUP_COLOR[meta.group],
        icon: <Ico size={17} />,
        keywords: `${meta.label} ${tc.label} ${meta.desc} ${meta.keywords}`,
      };
    }

    if (parsed.kind === 'course') {
      const c = data.courses.find((x) => x.id === parsed.key && !x.archived);
      if (!c) return null;
      const ws = data.workspaces.find((w) => w.id === c.workspaceId);
      const st = courseStats.get(c.id) ?? { dueCount: 0, deckCount: 0 };
      const cStyle = courseStyleOf(c);
      return {
        id: rawId,
        kind: 'course',
        title: c.name,
        meta: st.dueCount > 0 ? l(`${st.dueCount} fällig`, `${st.dueCount} due`, `${st.dueCount} à revoir`) : `${st.deckCount} ${st.deckCount === 1 ? 'Deck' : 'Decks'}`,
        due: st.dueCount > 0,
        to: ws ? `/library/${ws.slug}/${c.slug}` : '/library',
        accent: `var(--c${cStyle.color})`,
        icon: <CoverIconSvg icon={cStyle.icon} size={17} />,
        keywords: `${c.name} ${ws?.name ?? ''} fach kurs course`,
      };
    }

    if (parsed.kind === 'link') {
      const ql = (data.quickLinks ?? []).find((q) => q.id === parsed.key);
      if (!ql) return null;
      const crs = ql.courseId ? data.courses.find((c) => c.id === ql.courseId && !c.archived) : undefined;
      return {
        id: rawId,
        kind: 'link',
        title: ql.title,
        meta: quickLinkSubtitle(ql),
        to: ql.url,
        quickLink: ql,
        accent: `var(--c${ql.color ?? 1})`,
        icon: <QuickLinkIcon link={ql} size={20} />,
        keywords: `${ql.title} ${ql.url} ${crs?.name ?? ''} website app programm link quicklink`,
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
      <section className="ck-launcher" aria-label={l('Schnellstart-Cockpit', 'Quick Launch', 'Accès rapide')}>
        <div className="ck-head">
          <div className="ck-title">
            <IconGrid size={15} />
            <span>{l('Schnellstart', 'Quick Launch', 'Accès rapide')}</span>
          </div>
          <div className="ck-actions">
            <button type="button" className="btn outline sm" onClick={() => setEditOpen(true)}>
              {l('Anpassen', 'Customize', 'Personnaliser')}
            </button>
          </div>
        </div>

        {tiles.length > 0 ? (
          <div className="ck-grid">
            {tiles.map((item) =>
              item.quickLink ? (
                <button
                  key={item.id}
                  type="button"
                  className="ck-tile ck-tile-link"
                  style={{ '--ck-c': item.accent } as CSSProperties}
                  title={item.quickLink.url}
                  onClick={() => void openQuickLink(item.quickLink!)}
                >
                  <span className={item.brandIcon ? 'ck-ico brand' : 'ck-ico'} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="ck-tile-body">
                    <b>{item.title}</b>
                    <small className="ck-meta">{item.meta}</small>
                  </span>
                  <IconPopout size={12} className="ck-ext" />
                </button>
              ) : (
                <Link key={item.id} to={item.to} className="ck-tile" style={{ '--ck-c': item.accent } as CSSProperties}>
                  <span className={item.brandIcon ? 'ck-ico brand' : 'ck-ico'} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="ck-tile-body">
                    <b>{item.title}</b>
                    <small className={item.due ? 'ck-meta due' : 'ck-meta'}>{item.meta}</small>
                  </span>
                </Link>
              ),
            )}
          </div>
        ) : (
          <p className="muted small" style={{ margin: '4px 0 0' }}>
            {l('Noch keine Kacheln ausgewählt – oben rechts auf „Anpassen“ klicken.', 'No tiles selected yet – click “Customize” on the top right.', 'Aucune tuile sélectionnée – cliquez sur « Personnaliser ».')}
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
          onNewLink={() => setLinkDialog({})}
          onEditLink={(link) => setLinkDialog({ link })}
        />
      )}

      {linkDialog && (
        <QuickLinkDialog
          initial={linkDialog.link}
          defaultPin={!linkDialog.link}
          onClose={() => setLinkDialog(null)}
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
  onNewLink,
  onEditLink,
}: {
  activeIds: string[];
  resolveTile: (id: string) => ResolvedTile | null;
  onClose: () => void;
  onChange: (next: string[]) => void;
  onReset: () => void;
  onNewLink: () => void;
  onEditLink: (link: QuickLink) => void;
}) {
  const data = useStore((s) => s.data);
  const { l, t } = useT();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | CockpitItemKind>('all');
  const pickTabs: { id: 'all' | CockpitItemKind; label: string }[] = [
    { id: 'all', label: l('Alle', 'All', 'Tout') },
    { id: 'app', label: l('Extra-Apps', 'Extra Apps', 'Extra-Apps') },
    { id: 'tool', label: 'Tools' },
    { id: 'course', label: l('Fächer', 'Courses', 'Cours') },
    { id: 'skill', label: l('Skills', 'Skills', 'Compétences') },
    { id: 'link', label: l('Websites', 'Websites', 'Sites web') },
  ];

  const linkById = useMemo(
    () => new Map((data.quickLinks ?? []).map((q) => [q.id, q])),
    [data.quickLinks],
  );

  const catalog = useMemo(() => {
    const ids: string[] = [
      ...(data.quickLinks ?? []).map((q) => `link:${q.id}`),
      ...EXTRA_APPS.map((a) => `app:${a.id}`),
      ...data.courses.filter((c) => !c.archived).map((c) => `course:${c.id}`),
      ...(data.skills ?? []).filter((s) => s.status === 'active').map((s) => `skill:${s.id}`),
      ...TOOL_CATALOG.map((t) => `tool:${t.id}`),
    ];
    return ids.map(resolveTile).filter((t): t is ResolvedTile => !!t);
  }, [data.quickLinks, data.courses, data.skills, resolveTile]);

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
      title={l('Schnellstart anpassen', 'Customize Quick Launch', 'Personnaliser l’accès rapide')}
      wide
      onClose={onClose}
      footer={
        <button type="button" className="btn primary" onClick={onClose}>
          {t('act.done')}
        </button>
      }
    >
      <div className="ck-modal">
        <div className="ck-section">
          <div className="ck-sec-head">
            <b>{l('Angeheftete Kacheln', 'Pinned tiles', 'Tuiles épinglées')} ({activeTiles.length})</b>
            <button type="button" className="btn ghost sm" onClick={onReset}>
              {l('Automatisch', 'Auto', 'Auto')}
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
                    aria-label={l(`${item.title} nach links`, `Move ${item.title} left`, `Déplacer ${item.title} à gauche`)}
                    onClick={() => onChange(moveCockpitItem(activeIds, item.id, -1))}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="ck-ord-btn"
                    disabled={idx === activeTiles.length - 1}
                    aria-label={l(`${item.title} nach rechts`, `Move ${item.title} right`, `Déplacer ${item.title} à droite`)}
                    onClick={() => onChange(moveCockpitItem(activeIds, item.id, 1))}
                  >
                    →
                  </button>
                  <button
                    type="button"
                    className="ck-ord-btn del"
                    aria-label={l(`${item.title} entfernen`, `Remove ${item.title}`, `Retirer ${item.title}`)}
                    onClick={() => onChange(toggleCockpitItem(activeIds, item.id))}
                  >
                    <IconClose size={12} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted small" style={{ margin: 0 }}>
              {l('Noch nichts angeheftet – wähle unten Extra-Apps, Fächer, Skills oder Tools aus.', 'Nothing pinned yet – select Extra Apps, Courses, Skills or Tools below.', 'Rien d’épinglé – choisissez ci-dessous.')}
            </p>
          )}
        </div>

        <div className="ck-section">
          <b>{l('1-Klick-Vorlage laden', 'Load 1-click preset', 'Charger un modèle')}</b>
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
                placeholder={l('App, Tool, Fach oder Skill suchen …', 'Search app, tool, course or skill …', 'Chercher app, outil, cours …')}
                aria-label={l('Schnellstart durchsuchen', 'Search Quick Launch', 'Chercher dans l’accès rapide')}
              />
            </div>
            <div className="seg compact" role="tablist" aria-label={l('Kategorie', 'Category', 'Catégorie')}>
              {pickTabs.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  role="tab"
                  aria-selected={cat === pt.id}
                  className={cat === pt.id ? 'on' : ''}
                  onClick={() => setCat(pt.id)}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>

          {cat === 'link' && (
            <div className="ck-sec-head">
              <span className="muted small">
                {l('Gespeicherte Websites & Laptop-Apps', 'Saved websites & laptop apps', 'Sites et applications enregistrées')}
              </span>
              <button type="button" className="btn outline sm" onClick={onNewLink}>
                <IconPlus size={13} /> {l('Neuer Quicklink', 'New Quicklink', 'Nouveau lien')}
              </button>
            </div>
          )}

          <div className="ck-pick-grid">
            {filtered.map((item) => {
              const on = activeSet.has(item.id);
              const ql = item.kind === 'link' ? linkById.get(item.id.slice(5)) : undefined;
              return (
                <div key={item.id} className={`ck-pick-card-wrap${ql ? ' has-acts' : ''}`}>
                  <button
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
                  {ql && (
                    <div className="ck-pick-actions">
                      <button
                        type="button"
                        className="ck-ord-btn"
                        title={l('Bearbeiten', 'Edit', 'Modifier')}
                        aria-label={l(`${ql.title} bearbeiten`, `Edit ${ql.title}`, `Modifier ${ql.title}`)}
                        onClick={() => onEditLink(ql)}
                      >
                        <IconEdit size={12} />
                      </button>
                      <button
                        type="button"
                        className="ck-ord-btn del"
                        title={t('act.delete')}
                        aria-label={l(`${ql.title} löschen`, `Delete ${ql.title}`, `Supprimer ${ql.title}`)}
                        onClick={() => {
                          deleteQuickLink(ql.id);
                          notify(l('Quicklink gelöscht', 'Quicklink deleted', 'Lien supprimé'));
                        }}
                      >
                        <IconTrash size={12} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {filtered.length === 0 && (
              cat === 'link' && !query.trim() ? (
                <div className="ql-empty-pick">
                  <IconGlobe size={18} />
                  <span>
                    {l(
                      'Noch keine Websites hinterlegt – lege z. B. Moodle, ILIAS oder Notion an.',
                      'No websites saved yet – add Moodle, ILIAS or Notion.',
                      'Aucun site enregistré – ajoutez Moodle, Notion, etc.',
                    )}
                  </span>
                  <button type="button" className="btn primary sm" onClick={onNewLink}>
                    <IconPlus size={13} /> {l('Quicklink hinzufügen', 'Add Quicklink', 'Ajouter un lien')}
                  </button>
                </div>
              ) : (
                <p className="muted small" style={{ margin: '8px 0' }}>
                  {l(`Kein passender Eintrag für „${query}“.`, `No matching item for “${query}”.`, `Aucun élément pour « ${query} ».`)}
                </p>
              )
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
