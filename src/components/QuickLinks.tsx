import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { loadInstalledPackIds } from '../lib/addons';
import { buildDefaultCockpitItems, toggleCockpitItem } from '../lib/cockpit';
import {
  inTauri,
  launchLocalApp,
  listInstalledApps,
  openExternal,
  pickLocalAppFile,
  type InstalledApp,
} from '../lib/desktop';
import { useT } from '../lib/i18n';
import {
  APP_QUICK_TEMPLATES,
  QUICK_LINK_TEMPLATES,
  normalizeQuickLinkTarget,
  quickLinkDefaultTitle,
  quickLinkFaviconUrl,
  quickLinkInitials,
  quickLinkSubtitle,
  type QuickLink,
  type QuickLinkKind,
  type QuickLinkTemplate,
} from '../lib/quickLinks';
import {
  addQuickLink,
  deleteQuickLink,
  dueCards,
  getState,
  isAndroid,
  setSettings,
  updateQuickLink,
  useData,
} from '../lib/store';
import { notify } from '../lib/undo';
import { IconEdit, IconFolder, IconGlobe, IconPlus, IconPopout, IconSearch, IconTrash } from './Icons';
import { Modal } from './Modal';

const COLOR_IDS = [1, 2, 3, 4, 5, 6] as const;

/** Opens a Website Quicklink in the default browser or launches a Desktop App Quicklink on the laptop. */
export async function openQuickLink(link: Pick<QuickLink, 'kind' | 'url' | 'title'>): Promise<void> {
  if (link.kind === 'app') {
    try {
      await launchLocalApp(link.url);
    } catch (e) {
      const msg = e instanceof Error && e.message ? e.message : `Konnte „${link.title}“ nicht öffnen.`;
      notify(msg);
    }
    return;
  }
  await openExternal(link.url);
}

/** Favicon / monogram badge with clean colored fallback for offline sites, intranets, and local laptop apps. */
export function QuickLinkIcon({
  link,
  size = 20,
}: {
  link: Pick<QuickLink, 'kind' | 'title' | 'url' | 'color'>;
  size?: number;
}) {
  const kind: QuickLinkKind = link.kind === 'app' ? 'app' : 'web';
  const favicon = quickLinkFaviconUrl(link.url, kind);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [link.url, kind]);

  const style = { '--ql-c': `var(--c${link.color ?? 1})` } as CSSProperties;
  const initials = quickLinkInitials(link.title, link.url, kind);

  return (
    <span className="ql-ico-wrap" style={style} aria-hidden="true">
      {favicon && !imgFailed ? (
        <img
          src={favicon}
          alt=""
          width={size}
          height={size}
          className="ql-favicon"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className="ql-fallback">{initials}</span>
      )}
    </span>
  );
}

/** Materializes default Cockpit items when `cockpitItems` is still unset, then appends `link:<id>`. */
function pinLinkToCockpit(linkId: string) {
  const curData = getState().data;
  const key = `link:${linkId}`;
  if (curData.settings.cockpitItems) {
    if (!curData.settings.cockpitItems.includes(key)) {
      setSettings({ cockpitItems: toggleCockpitItem(curData.settings.cockpitItems, key) });
    }
    return;
  }
  const base = buildDefaultCockpitItems({
    installedPackIds: loadInstalledPackIds(),
    courses: curData.courses.map((c) => {
      const ds = curData.decks.filter((d) => d.courseId === c.id && !d.archived);
      return {
        id: c.id,
        archived: c.archived,
        dueCount: ds.reduce((n, d) => n + dueCards(d).length, 0),
        deckCount: ds.length,
      };
    }),
    skills: (curData.skills ?? []).map((s) => ({ id: s.id, status: s.status, updatedAt: s.updatedAt })),
    pinnedTools: curData.settings.pinnedTools,
    hiddenTools: curData.settings.hiddenTools,
    profile: curData.settings.profile,
    learnerDomains: curData.settings.learnerDomains,
    focusProfile: curData.settings.focusProfile,
  });
  setSettings({ cockpitItems: toggleCockpitItem(base, key) });
}

/** Create or edit modal for a Website or Laptop-App Quicklink. */
export function QuickLinkDialog({
  initial,
  defaultCourseId,
  defaultPin = true,
  onClose,
  onSaved,
}: {
  initial?: QuickLink;
  defaultCourseId?: string;
  defaultPin?: boolean;
  onClose: () => void;
  onSaved?: (link: QuickLink, pinned: boolean) => void;
}) {
  const data = useData();
  const { l, t } = useT();
  const isDesktopApp = inTauri && !isAndroid;
  const [kind, setKind] = useState<QuickLinkKind>(initial?.kind === 'app' ? 'app' : 'web');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [urlPlaceholder, setUrlPlaceholder] = useState(
    initial?.kind === 'app' ? 'C:\\Programme\\App.exe oder obsidian:' : 'https://moodle.uni-beispiel.de',
  );
  const [color, setColor] = useState<number>(initial?.color ?? 1);
  const [courseId, setCourseId] = useState(initial?.courseId ?? defaultCourseId ?? '');
  const [pinToCockpit, setPinToCockpit] = useState(defaultPin);
  const [error, setError] = useState('');
  const [installedApps, setInstalledApps] = useState<InstalledApp[]>([]);
  const [appsLoaded, setAppsLoaded] = useState(false);
  const [appQuery, setAppQuery] = useState('');

  const urlInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const activeCourses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);
  const normalizedPreview = useMemo(() => normalizeQuickLinkTarget(url, kind), [url, kind]);

  useEffect(() => {
    if (kind !== 'app' || !isDesktopApp || appsLoaded) return;
    let alive = true;
    void listInstalledApps().then((list) => {
      if (!alive) return;
      setInstalledApps(list);
      setAppsLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [kind, isDesktopApp, appsLoaded]);

  const filteredApps = useMemo(() => {
    const q = appQuery.trim().toLowerCase();
    const list = q ? installedApps.filter((a) => a.name.toLowerCase().includes(q)) : installedApps;
    return list.slice(0, 40);
  }, [installedApps, appQuery]);

  const switchKind = (next: QuickLinkKind) => {
    if (next === kind) return;
    setKind(next);
    setError('');
    if (!initial) {
      setUrl('');
      setUrlPlaceholder(
        next === 'app' ? 'C:\\Programme\\App.exe oder obsidian:' : 'https://moodle.uni-beispiel.de',
      );
    }
  };

  const applyTemplate = (tpl: QuickLinkTemplate) => {
    setTitle(tpl.title);
    setColor(tpl.color);
    setUrlPlaceholder(tpl.placeholder);
    setError('');
    if (tpl.needsUrl) {
      setUrl('');
      requestAnimationFrame(() => urlInputRef.current?.focus());
    } else {
      setUrl(tpl.url);
    }
  };

  const pickAppFile = async () => {
    const picked = await pickLocalAppFile();
    if (!picked) return;
    setUrl(picked);
    if (!title.trim()) setTitle(quickLinkDefaultTitle(picked, 'app'));
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTarget = normalizeQuickLinkTarget(url, kind);
    if (!cleanTarget) {
      setError(
        kind === 'app'
          ? l(
              'Bitte einen gültigen App-Pfad (z. B. C:\\…\\app.exe) oder App-Link (z. B. obsidian:) eingeben.',
              'Please enter a valid app path or app URI (e.g. obsidian:).',
              'Veuillez saisir un chemin ou lien d’application valide.',
            )
          : l(
              'Bitte eine gültige Website-Adresse eingeben (z. B. moodle.uni.de).',
              'Please enter a valid website URL (e.g. moodle.uni.edu).',
              'Veuillez saisir une URL valide (ex. moodle.uni.fr).',
            ),
      );
      urlInputRef.current?.focus();
      return;
    }

    const finalTitle = title.trim() || quickLinkDefaultTitle(cleanTarget, kind);

    if (initial) {
      const ok = updateQuickLink(initial.id, {
        kind,
        title: finalTitle,
        url: cleanTarget,
        color,
        courseId: courseId || undefined,
      });
      if (!ok) {
        setError(l('Eintrag konnte nicht gespeichert werden.', 'Could not save quicklink.', 'Impossible d’enregistrer.'));
        return;
      }
      const updated = getState().data.quickLinks?.find((q) => q.id === initial.id) ?? {
        ...initial,
        ...(kind === 'app' ? { kind: 'app' as const } : {}),
        title: finalTitle,
        url: cleanTarget,
        color,
        courseId: courseId || undefined,
        updatedAt: Date.now(),
      };
      notify(l('Quicklink aktualisiert', 'Quicklink updated', 'Lien rapide mis à jour'));
      onSaved?.(updated, false);
      onClose();
      return;
    }

    const created = addQuickLink({
      kind,
      title: finalTitle,
      url: cleanTarget,
      color,
      courseId: courseId || undefined,
    });
    if (!created) {
      setError(l('Bitte eine gültige Eingabe prüfen.', 'Please check your input.', 'Veuillez vérifier votre saisie.'));
      return;
    }
    if (pinToCockpit) {
      pinLinkToCockpit(created.id);
    }
    notify(l(`„${created.title}“ gespeichert`, `Saved “${created.title}”`, `« ${created.title} » enregistré`));
    onSaved?.(created, pinToCockpit);
    onClose();
  };

  const handleDelete = () => {
    if (!initial) return;
    deleteQuickLink(initial.id);
    notify(l('Quicklink gelöscht', 'Quicklink deleted', 'Lien rapide supprimé'));
    onClose();
  };

  const templates = kind === 'app' ? APP_QUICK_TEMPLATES : QUICK_LINK_TEMPLATES;

  return (
    <Modal
      title={
        initial
          ? l('Quicklink bearbeiten', 'Edit Quicklink', 'Modifier le lien rapide')
          : l('Neuer Quicklink', 'New Quicklink', 'Nouveau lien rapide')
      }
      onClose={onClose}
      footer={
        <>
          {initial && (
            <button type="button" className="btn ghost sm danger" style={{ marginRight: 'auto' }} onClick={handleDelete}>
              <IconTrash size={14} /> {t('act.delete')}
            </button>
          )}
          <button type="button" className="btn ghost" onClick={onClose}>
            {t('act.cancel')}
          </button>
          <button type="submit" form="ql-form" className="btn primary">
            {t('act.save')}
          </button>
        </>
      }
    >
      <form id="ql-form" className="ql-form" onSubmit={handleSubmit}>
        <div className="seg compact cols-2" role="tablist" aria-label={l('Quicklink-Typ', 'Quicklink type', 'Type de lien')}>
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'web'}
            className={kind === 'web' ? 'on' : ''}
            onClick={() => switchKind('web')}
          >
            {l('Website', 'Website', 'Site web')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kind === 'app'}
            className={kind === 'app' ? 'on' : ''}
            onClick={() => switchKind('app')}
          >
            {l('Laptop-App', 'Laptop App', 'Application')}
          </button>
        </div>

        {kind === 'app' && !isDesktopApp && (
          <small className="muted">
            {l(
              'Hinweis: Installierte Programme werden direkt in der Merkora Desktop-App gestartet. Du kannst hier trotzdem schon Pfade oder App-Links (z. B. obsidian:, spotify:) anlegen.',
              'Note: Local apps launch in the Merkora Desktop app. You can still save paths or app URIs here.',
              'Note : Les applications locales s’ouvrent dans l’app Desktop Merkora.',
            )}
          </small>
        )}

        {kind === 'app' && isDesktopApp && (
          <div className="ql-field">
            <div className="ck-sec-head">
              <span className="ql-label">{l('Installierte Laptop-Apps', 'Installed laptop apps', 'Apps installées')}</span>
              <button type="button" className="btn outline sm" onClick={() => void pickAppFile()}>
                <IconFolder size={13} /> {l('App-Datei wählen …', 'Browse app …', 'Choisir …')}
              </button>
            </div>
            {installedApps.length > 0 && (
              <>
                <div className="ck-search-box">
                  <IconSearch size={14} />
                  <input
                    type="search"
                    className="input sm"
                    value={appQuery}
                    onChange={(e) => setAppQuery(e.target.value)}
                    placeholder={l('Installierte App suchen …', 'Filter installed apps …', 'Filtrer les apps …')}
                  />
                </div>
                <div className="ql-app-list">
                  {filteredApps.map((app) => (
                    <button
                      key={app.path}
                      type="button"
                      className={`chip sm${url === app.path ? ' on' : ''}`}
                      title={app.path}
                      onClick={() => {
                        setTitle(app.name);
                        setUrl(app.path);
                        setError('');
                      }}
                    >
                      {app.name}
                    </button>
                  ))}
                  {filteredApps.length === 0 && (
                    <span className="muted small">{l('Keine passende App gefunden.', 'No matching app.', 'Aucune app.')}</span>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {!initial && (
          <div className="ql-field">
            <span className="ql-label">
              {kind === 'app'
                ? l('Schnell-Vorlagen (App-Links)', 'Quick templates (App URIs)', 'Modèles rapides')
                : l('1-Klick-Vorlagen', '1-click templates', 'Modèles en 1 clic')}
            </span>
            <div className="ql-templates">
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className={`chip sm${title === tpl.title ? ' on' : ''}`}
                  onClick={() => applyTemplate(tpl)}
                >
                  {tpl.title}
                </button>
              ))}
            </div>
          </div>
        )}

        <label className="ql-field">
          <span className="ql-label">{l('Titel', 'Title', 'Titre')}</span>
          <input
            ref={titleInputRef}
            type="text"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              kind === 'app'
                ? l('z. B. Obsidian, Word, Rechner …', 'e.g. Obsidian, Word, Calculator …', 'ex. Obsidian, Word …')
                : l('z. B. Moodle, Uni-Portal …', 'e.g. Moodle, Canvas …', 'ex. Moodle, ENT …')
            }
            autoFocus={!initial && kind === 'web'}
          />
        </label>

        <label className="ql-field">
          <span className="ql-label">
            {kind === 'app'
              ? l('App-Pfad oder App-Link', 'App path or URI', 'Chemin ou lien de l’app')
              : l('Website-URL', 'Website URL', 'URL du site')}
          </span>
          <input
            ref={urlInputRef}
            type="text"
            inputMode={kind === 'web' ? 'url' : 'text'}
            className="input"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError('');
            }}
            placeholder={urlPlaceholder}
            aria-invalid={!!error}
          />
          {error ? (
            <small className="ql-error">{error}</small>
          ) : normalizedPreview ? (
            <div className="ql-url-preview">
              <QuickLinkIcon
                link={{ kind, title: title || quickLinkDefaultTitle(normalizedPreview, kind), url: normalizedPreview, color }}
                size={16}
              />
              <span>{quickLinkSubtitle({ kind, url: normalizedPreview })}</span>
              <small className="muted">
                ·{' '}
                {kind === 'app'
                  ? l('Startet App auf deinem Laptop', 'Launches app on your computer', 'Ouvre l’app sur votre ordinateur')
                  : l('Öffnet im Standard-Browser', 'Opens in default browser', 'Ouvre dans le navigateur')}
              </small>
            </div>
          ) : (
            <small className="muted">
              {kind === 'app'
                ? l(
                    'Programm-Pfad (.exe / .lnk / .app) oder URI wie spotify:, obsidian:, calculator:.',
                    'Executable path or app URI such as spotify:, obsidian:, calculator:.',
                    'Chemin du programme ou URI comme obsidian:, spotify:.',
                  )
                : l(
                    'Ohne https:// geht auch – Merkora ergänzt es automatisch.',
                    'You can omit https:// – Merkora adds it automatically.',
                    'Sans https:// ça fonctionne aussi.',
                  )}
            </small>
          )}
        </label>

        <div className="ql-row-2">
          <div className="ql-field">
            <span className="ql-label">{l('Farbe', 'Color', 'Couleur')}</span>
            <div className="ql-color-row" role="radiogroup" aria-label={l('Farbe wählen', 'Pick color', 'Choisir une couleur')}>
              {COLOR_IDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={color === c}
                  aria-label={`${l('Farbe', 'Color', 'Couleur')} ${c}`}
                  className={`ql-color-dot${color === c ? ' on' : ''}`}
                  style={{ '--dot-c': `var(--c${c})` } as CSSProperties}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

          <label className="ql-field">
            <span className="ql-label">{l('Fach zuordnen (optional)', 'Assign course (optional)', 'Cours associé (optionnel)')}</span>
            <select className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">{l('Kein Fach', 'No course', 'Aucun cours')}</option>
              {activeCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {!initial && (
          <label className="ql-pin-check">
            <input
              type="checkbox"
              checked={pinToCockpit}
              onChange={(e) => setPinToCockpit(e.target.checked)}
            />
            <span>{l('Direkt im Schnellstart anheften', 'Pin directly to Quick Launch', 'Épingler dans l’accès rapide')}</span>
          </label>
        )}
      </form>
    </Modal>
  );
}

/** Optional Dashboard home widget listing saved Website & App Quicklinks. */
export function HomeQuickLinksWidget() {
  const data = useData();
  const { l } = useT();
  const [dialog, setDialog] = useState<null | { link?: QuickLink }>(null);
  const links = data.quickLinks ?? [];
  const courseById = useMemo(
    () => new Map(data.courses.filter((c) => !c.archived).map((c) => [c.id, c])),
    [data.courses],
  );

  return (
    <>
      <section className="home-widget home-widget-quicklinks" aria-label={l('Quicklinks', 'Quicklinks', 'Liens rapides')}>
        <div className="home-widget-head">
          <div className="home-widget-title">
            <span className="home-widget-ico nav-c1" aria-hidden="true">
              <IconGlobe size={15} />
            </span>
            <h2>Quicklinks</h2>
            <span className="count-badge">{links.length}</span>
          </div>
          <div className="home-widget-acts">
            <button type="button" className="btn ghost sm" onClick={() => setDialog({})}>
              <IconPlus size={13} /> Quicklink
            </button>
          </div>
        </div>

        {links.length > 0 ? (
          <div className="ql-grid">
            {links.map((ql) => {
              const crs = ql.courseId ? courseById.get(ql.courseId) : undefined;
              return (
                <div key={ql.id} className="ql-card-wrap" style={{ '--ql-c': `var(--c${ql.color ?? 1})` } as CSSProperties}>
                  <button
                    type="button"
                    className="ql-card"
                    title={`${ql.title} · ${ql.url}`}
                    onClick={() => void openQuickLink(ql)}
                  >
                    <QuickLinkIcon link={ql} size={20} />
                    <span className="ql-card-body">
                      <b>{ql.title}</b>
                      <small className="ql-card-sub">
                        {quickLinkSubtitle(ql)}
                        {crs ? ` · ${crs.name}` : ''}
                      </small>
                    </span>
                    <IconPopout size={12} className="ql-card-ext" />
                  </button>
                  <button
                    type="button"
                    className="ql-card-edit"
                    aria-label={l(`${ql.title} bearbeiten`, `Edit ${ql.title}`, `Modifier ${ql.title}`)}
                    title={l('Bearbeiten', 'Edit', 'Modifier')}
                    onClick={() => setDialog({ link: ql })}
                  >
                    <IconEdit size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="muted small" style={{ margin: '4px 0 0' }}>
            {l('Noch keine Links oder Apps gespeichert – klicke auf „+ Quicklink“.', 'No websites or apps saved yet – click “+ Quicklink”.', 'Aucun lien enregistré.')}
          </p>
        )}
      </section>

      {dialog && (
        <QuickLinkDialog
          initial={dialog.link}
          defaultPin={false}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
