import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PortalMenu } from './PortalMenu';
import { fileSize } from '../lib/courseDocs';
import { inTauri, isAndroid, openLocalPath } from '../lib/desktop';
import { FILE_KIND_LABEL, fileKind, mimeOf } from '../lib/fileKind';
import {
  clearDismissedAutoSyncFiles,
  filterLinksForCourse,
  getDismissedAutoSyncSet,
  isSupportedFolderFile,
  joinLocalPath,
  loadLocalFileAsFile,
  markFolderSeen,
  pickAndLinkLocalFolder,
  removeLocalFolderLink,
  scanFolderLink,
  selectFilesToAutoSync,
  supportsLiveFolders,
  updateLocalFolderLink,
  useLocalFolders,
  type FolderScanResult,
  type LocalFolderLink,
  type LocalFolderRole,
  type ScannedLocalFile,
} from '../lib/localFolders';
import { useStore, type DeckFile } from '../lib/store';
import { accentFor } from '../lib/util';
import { FileViewer } from './FileViewer';
import {
  IconCheck,
  IconChevronDown,
  IconDoc,
  IconFolder,
  IconMore,
  IconRefresh,
  IconTrash,
  IconUpload,
} from './Icons';

type Props = {
  mode: 'materials' | 'homework';
  courseId?: string;
  existingMaterials?: { name: string; size?: number }[];
  onImportFiles?: (files: File[]) => Promise<void>;
  onOpenAsHomework?: (file: File, courseId?: string) => Promise<void>;
};

const ROLE_LABEL: Record<LocalFolderRole, string> = {
  materials: 'Folien & Material',
  homework: 'Hausaufgaben',
  both: 'Folien & Hausaufgaben',
};

function splitRelDir(relPath: string): string {
  const idx = relPath.lastIndexOf('/');
  return idx > 0 ? relPath.slice(0, idx) : '';
}

/**
 * Reusable live-folder browser panel for both Module Materialbox (`mode="materials"`)
 * and Homework Studio (`mode="homework"`): scans linked OS directories on-demand,
 * highlights newly added / updated files, previews zero-copy in FileViewer, and triggers 1-click imports.
 */
export function LocalFoldersPanel({ mode, courseId, existingMaterials, onImportFiles, onOpenAsHomework }: Props) {
  const allLinks = useLocalFolders();
  const courses = useStore((s) => s.data.courses);
  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  const links = useMemo(() => filterLinksForCourse(allLinks, courseId, mode), [allLinks, courseId, mode]);
  const [scans, setScans] = useState<Record<string, FolderScanResult & { busy?: boolean }>>({});
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [queries, setQueries] = useState<Record<string, string>>({});
  const [menuId, setMenuId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [busyFileKey, setBusyFileKey] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState('');
  const [syncNotes, setSyncNotes] = useState<Record<string, string>>({});
  const [viewing, setViewing] = useState<{ file: DeckFile; blob: Blob; localPath?: string } | null>(null);

  const fallbackDirRef = useRef<HTMLInputElement>(null);
  const existingMatRef = useRef(existingMaterials);
  const onImportRef = useRef(onImportFiles);
  const syncedVersionsRef = useRef<Set<string>>(new Set());
  const autoSyncBusyRef = useRef<Set<string>>(new Set());
  existingMatRef.current = existingMaterials;
  onImportRef.current = onImportFiles;
  const liveSupported = supportsLiveFolders();

  const runScan = useCallback(async (link: LocalFolderLink, requestPerm = false) => {
    setScans((cur) => ({
      ...cur,
      [link.id]: { ...(cur[link.id] ?? { entries: [] }), busy: true, error: undefined },
    }));
    const res = await scanFolderLink(link, requestPerm);
    setScans((cur) => ({ ...cur, [link.id]: { ...res, busy: false } }));

    const importer = onImportRef.current;
    if (
      mode === 'materials' &&
      link.autoSync !== false &&
      importer &&
      !res.error &&
      !res.needsPermission &&
      !autoSyncBusyRef.current.has(link.id)
    ) {
      const { batch, overflow } = selectFilesToAutoSync(res.entries, existingMatRef.current ?? []);
      const dismissed = getDismissedAutoSyncSet(courseId ?? link.courseId);
      const freshBatch = batch.filter(
        (e) =>
          !dismissed.has(e.name.trim().toLowerCase()) &&
          !syncedVersionsRef.current.has(`${link.id}:${e.relPath}:${e.mtimeMs}`),
      );
      if (freshBatch.length > 0) {
        autoSyncBusyRef.current.add(link.id);
        for (const e of freshBatch) syncedVersionsRef.current.add(`${link.id}:${e.relPath}:${e.mtimeMs}`);
        setSyncNotes((cur) => ({
          ...cur,
          [link.id]: `Übernehme ${freshBatch.length} ${freshBatch.length === 1 ? 'Datei' : 'Dateien'} automatisch ins Material …`,
        }));
        try {
          const loaded: File[] = [];
          for (const e of freshBatch) {
            try {
              loaded.push(await loadLocalFileAsFile(link, e.relPath, e.name));
            } catch {
              /* skip single unreadable file without aborting batch */
            }
          }
          if (loaded.length > 0) {
            await importer(loaded);
            markFolderSeen(link.id, freshBatch);
            setSyncNotes((cur) => ({
              ...cur,
              [link.id]: `✓ ${loaded.length} ${loaded.length === 1 ? 'Datei' : 'Dateien'} automatisch ins Material übernommen${
                overflow > 0 ? ` (+${overflow} weitere per Auswahl)` : ''
              }`,
            }));
          } else {
            setSyncNotes((cur) => {
              const next = { ...cur };
              delete next[link.id];
              return next;
            });
          }
        } catch (e) {
          setActionErr(e instanceof Error ? e.message : 'Automatische Übernahme fehlgeschlagen.');
        } finally {
          autoSyncBusyRef.current.delete(link.id);
        }
      }
    }
  }, [mode]);

  // Auto-scan visible linked folders on mount or when folder settings (recursive / role) change
  useEffect(() => {
    for (const l of links) {
      void runScan(l, false);
    }
  }, [links, runScan]);

  // Close folder options menu / unlink prompt on Escape or outside click
  useEffect(() => {
    if (!confirmRemoveId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmRemoveId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmRemoveId]);

  const handleLinkNewFolder = async () => {
    setActionErr('');
    if (!liveSupported) {
      fallbackDirRef.current?.click();
      return;
    }
    try {
      const link = await pickAndLinkLocalFolder(
        courseId ?? '__global__',
        mode === 'homework' ? 'homework' : 'materials',
        true,
      );
      if (link) void runScan(link, true);
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : 'Ordner konnte nicht verknüpft werden.');
    }
  };

  const handleFallbackDirectory = async (files: FileList | null) => {
    const valid = Array.from(files ?? []).filter((f) => isSupportedFolderFile(f.name));
    if (!valid.length) {
      setActionErr('Im gewählten Ordner wurden keine unterstützten Dateien (PDF, Office, Bild, Markdown, Text) gefunden.');
      return;
    }
    setActionErr('');
    if (mode === 'materials' && onImportFiles) {
      await onImportFiles(valid);
    } else if (mode === 'homework' && onOpenAsHomework) {
      await onOpenAsHomework(valid[0], courseId);
    }
  };

  const togglePick = (linkId: string, relPath: string) => {
    setPicked((cur) => {
      const list = cur[linkId] ?? [];
      const next = list.includes(relPath) ? list.filter((p) => p !== relPath) : [...list, relPath];
      return { ...cur, [linkId]: next };
    });
  };

  const previewLocalFile = async (link: LocalFolderLink, entry: ScannedLocalFile) => {
    const key = `${link.id}:${entry.relPath}`;
    setBusyFileKey(key);
    setActionErr('');
    try {
      const file = await loadLocalFileAsFile(link, entry.relPath, entry.name);
      const df: DeckFile = {
        id: `local-${link.id}-${entry.relPath}`,
        name: entry.name,
        size: entry.size,
        addedAt: entry.mtimeMs || Date.now(),
        type: mimeOf(entry.name, file.type),
      };
      const localPath = link.mode === 'tauri' && link.path ? joinLocalPath(link.path, entry.relPath) : undefined;
      setViewing({ file: df, blob: file, localPath });
      markFolderSeen(link.id, [entry]);
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : 'Datei konnte nicht geöffnet werden.');
    } finally {
      setBusyFileKey(null);
    }
  };

  const openEntryAsHomework = async (link: LocalFolderLink, entry: ScannedLocalFile) => {
    if (!onOpenAsHomework) return;
    const key = `${link.id}:${entry.relPath}`;
    setBusyFileKey(key);
    setActionErr('');
    try {
      const file = await loadLocalFileAsFile(link, entry.relPath, entry.name);
      const targetCourseId = link.courseId !== '__global__' ? link.courseId : courseId;
      await onOpenAsHomework(file, targetCourseId);
      markFolderSeen(link.id, [entry]);
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : 'Arbeitsblatt konnte nicht übernommen werden.');
    } finally {
      setBusyFileKey(null);
    }
  };

  const importSelectedToMaterials = async (link: LocalFolderLink, entries: ScannedLocalFile[]) => {
    if (!onImportFiles || !entries.length) return;
    setBusyFileKey(`${link.id}:batch`);
    setActionErr('');
    try {
      const loaded: File[] = [];
      for (const e of entries) {
        loaded.push(await loadLocalFileAsFile(link, e.relPath, e.name));
      }
      const targetCid = courseId ?? link.courseId;
      clearDismissedAutoSyncFiles(targetCid, entries.map((e) => e.name));
      await onImportFiles(loaded);
      markFolderSeen(link.id, entries);
      setPicked((cur) => ({ ...cur, [link.id]: [] }));
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : 'Dateien konnten nicht übernommen werden.');
    } finally {
      setBusyFileKey(null);
    }
  };

  if (mode === 'homework' && links.length === 0 && !actionErr) {
    return (
      <>
        <input
          ref={fallbackDirRef}
          type="file"
          multiple
          hidden
          {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
          onChange={(e) => {
            void handleFallbackDirectory(e.target.files);
            e.target.value = '';
          }}
        />
      </>
    );
  }

  return (
    <div className="lf-section">
      <input
        ref={fallbackDirRef}
        type="file"
        multiple
        hidden
        {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
        onChange={(e) => {
          void handleFallbackDirectory(e.target.files);
          e.target.value = '';
        }}
      />

      {mode === 'materials' && (
        <div className="lf-section-head">
          <div className="lf-section-title">
            <span className="lf-title-ico nav-c5" aria-hidden="true">
              <IconFolder size={15} />
            </span>
            <div>
              <b>Verknüpfte Computer-Ordner</b>
              <small className="muted">
                Dateien aus verknüpften Ordnern werden automatisch als Lernmaterial übernommen – neue oder geänderte Dateien synchronisieren beim Öffnen mit.
              </small>
            </div>
          </div>
          <button type="button" className="btn outline sm" onClick={() => void handleLinkNewFolder()}>
            <IconFolder size={14} /> {liveSupported ? 'Ordner verknüpfen' : 'Ordner importieren'}
          </button>
        </div>
      )}

      {actionErr && (
        <div className="alert bad" role="alert">
          {actionErr}
        </div>
      )}

      {links.length > 0 && (
        <div className="lf-cards">
          {links.map((link) => {
            const scan = scans[link.id] ?? { entries: [] };
            const allEntries = scan.entries;
            const q = (queries[link.id] ?? '').trim().toLowerCase();
            const shownEntries = q
              ? allEntries.filter((e) => e.name.toLowerCase().includes(q) || e.relPath.toLowerCase().includes(q))
              : allEntries;
            const freshCount = allEntries.filter((e) => e.status === 'new' || e.status === 'updated').length;
            const isCollapsed = collapsed[link.id] ?? (mode === 'homework' && freshCount === 0 && allEntries.length > 0);
            const selectedSet = new Set(picked[link.id] ?? []);
            const selectedEntries = allEntries.filter((e) => selectedSet.has(e.relPath));
            const linkedCourse = link.courseId !== '__global__' ? courseMap.get(link.courseId) : undefined;
            const isMenuOpen = menuId === link.id;
            const isConfirmRemove = confirmRemoveId === link.id;

            return (
              <div
                key={link.id}
                className={`lf-card${isConfirmRemove ? ' confirming' : ''}`}
                style={
                  linkedCourse
                    ? { ['--nc' as string]: `var(--c${accentFor(linkedCourse.id)})`, ['--nc-soft' as string]: `var(--c${accentFor(linkedCourse.id)}-soft)`, ['--nc-ink' as string]: `var(--c${accentFor(linkedCourse.id)}-ink)` }
                    : undefined
                }
              >
                <div className="lf-card-head">
                  <button
                    type="button"
                    className="lf-card-toggle"
                    aria-expanded={!isCollapsed}
                    onClick={() => setCollapsed((cur) => ({ ...cur, [link.id]: !isCollapsed }))}
                  >
                    <span className={`lf-card-ico${linkedCourse ? '' : ' nav-c5'}`} aria-hidden="true">
                      <IconFolder size={16} />
                    </span>
                    <span className="lf-card-title-wrap">
                      <span className="lf-card-title-line">
                        <b>{link.name}</b>
                        {freshCount > 0 && <span className="lf-fresh-pill">{freshCount} neu</span>}
                        <span className="lf-role-chip">{ROLE_LABEL[link.role]}</span>
                        {!courseId && linkedCourse && <span className="lf-role-chip">{linkedCourse.name}</span>}
                      </span>
                      <small className="muted">
                        {scan.busy
                          ? 'Ordner wird durchsucht …'
                          : scan.needsPermission
                            ? 'Lesezugriff im Browser bestätigen'
                            : scan.error
                              ? 'Ordner nicht erreichbar'
                              : `${allEntries.length} ${allEntries.length === 1 ? 'Datei' : 'Dateien'}${link.path ? ` · ${link.path}` : ''}`}
                      </small>
                    </span>
                    <IconChevronDown size={15} className={`lf-chev${!isCollapsed ? ' rot180' : ''}`} />
                  </button>

                  <div className="lf-card-acts">
                    <button
                      type="button"
                      className="icon-btn sm"
                      title="Ordner jetzt neu einlesen"
                      aria-label={`${link.name} aktualisieren`}
                      disabled={scan.busy}
                      onClick={() => void runScan(link, false)}
                    >
                      <IconRefresh size={14} />
                    </button>

                    {inTauri && !isAndroid && link.mode === 'tauri' && link.path && (
                      <button
                        type="button"
                        className="btn ghost sm"
                        title="Ordner im Datei-Explorer öffnen"
                        onClick={() => void openLocalPath(link.path!).catch((e) => setActionErr(String(e)))}
                      >
                        Explorer
                      </button>
                    )}

                    <div className="lf-menu-wrap">
                      <button
                        type="button"
                        className="icon-btn sm"
                        aria-haspopup="menu"
                        aria-expanded={isMenuOpen}
                        aria-label={`Einstellungen für Ordner ${link.name}`}
                        onClick={() => setMenuId((cur) => (cur === link.id ? null : link.id))}
                      >
                        <IconMore size={15} />
                      </button>

                      {isMenuOpen && (
                        <PortalMenu className="add-menu lf-card-menu" align="right" onClose={() => setMenuId(null)}>
                          <button
                            type="button"
                            role="menuitem"
                            className="nav-c5"
                            onClick={() => {
                              setMenuId(null);
                              updateLocalFolderLink(link.id, { role: 'materials' });
                            }}
                          >
                            <IconDoc size={14} /> Als Folien &amp; Material{link.role === 'materials' ? ' ✓' : ''}
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            className="nav-c4"
                            onClick={() => {
                              setMenuId(null);
                              updateLocalFolderLink(link.id, { role: 'homework' });
                            }}
                          >
                            <IconUpload size={14} /> Als Hausaufgaben{link.role === 'homework' ? ' ✓' : ''}
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            className="nav-c2"
                            onClick={() => {
                              setMenuId(null);
                              updateLocalFolderLink(link.id, { role: 'both' });
                            }}
                          >
                            <IconFolder size={14} /> Für Beides nutzen{link.role === 'both' ? ' ✓' : ''}
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            className="nav-c3"
                            onClick={() => {
                              setMenuId(null);
                              updateLocalFolderLink(link.id, { recursive: !link.recursive });
                            }}
                          >
                            <IconCheck size={14} /> Unterordner {link.recursive ? 'ausblenden' : 'einbeziehen'}
                          </button>
                          {mode === 'materials' && (
                            <button
                              type="button"
                              role="menuitem"
                              className="nav-c5"
                              onClick={() => {
                                setMenuId(null);
                                updateLocalFolderLink(link.id, { autoSync: link.autoSync === false });
                              }}
                            >
                              <IconCheck size={14} /> Automatisch als Material übernehmen{link.autoSync !== false ? ' ✓' : ''}
                            </button>
                          )}
                          {freshCount > 0 && (
                            <button
                              type="button"
                              role="menuitem"
                              className="nav-c5"
                              onClick={() => {
                                setMenuId(null);
                                markFolderSeen(link.id, allEntries, true);
                              }}
                            >
                              <IconCheck size={14} /> Alle als gesehen markieren
                            </button>
                          )}
                          <div className="cards-menu-sep" />
                          <button
                            type="button"
                            role="menuitem"
                            className="danger nav-danger"
                            onClick={() => {
                              setMenuId(null);
                              setConfirmRemoveId(link.id);
                            }}
                          >
                            <IconTrash size={14} /> Verknüpfung lösen …
                          </button>
                        </PortalMenu>
                      )}
                    </div>
                  </div>
                </div>

                {isConfirmRemove && (
                  <div className="lf-confirm-bar" role="alert">
                    <span>
                      Verknüpfung zu <b>„{link.name}“</b> lösen? (Dateien auf deinem PC bleiben unverändert erhalten.)
                    </span>
                    <div className="lf-confirm-acts">
                      <button type="button" className="btn outline sm" onClick={() => setConfirmRemoveId(null)}>
                        Abbrechen
                      </button>
                      <button
                        type="button"
                        className="btn danger sm"
                        onClick={() => {
                          setConfirmRemoveId(null);
                          void removeLocalFolderLink(link.id);
                        }}
                      >
                        Verknüpfung lösen
                      </button>
                    </div>
                  </div>
                )}

                {!isCollapsed && !isConfirmRemove && (
                  <div className="lf-body">
                    {syncNotes[link.id] && (
                      <p className="muted small" style={{ margin: '0 4px 6px' }}>
                        {syncNotes[link.id]}
                      </p>
                    )}
                    {scan.needsPermission ? (
                      <div className="lf-perm-bar">
                        <span className="small">
                          Aus Sicherheitsgründen fragt der Browser nach dem Neuladen kurz nach Lesefreigabe für <b>{link.name}</b>.
                        </span>
                        <button type="button" className="btn primary sm" onClick={() => void runScan(link, true)}>
                          Zugriff freigeben
                        </button>
                      </div>
                    ) : scan.error ? (
                      <div className="lf-perm-bar error">
                        <span className="small">{scan.error}</span>
                        <button type="button" className="btn outline sm" onClick={() => void runScan(link, false)}>
                          Erneut prüfen
                        </button>
                      </div>
                    ) : allEntries.length === 0 ? (
                      <p className="muted small" style={{ margin: '2px 4px' }}>
                        Keine unterstützten Dateien (PDF, PowerPoint, Word, Bild, Markdown, Text) in diesem Ordner gefunden.
                      </p>
                    ) : (
                      <>
                        {(allEntries.length > 8 || (mode === 'materials' && selectedEntries.length > 0)) && (
                          <div className="lf-list-tools">
                            {allEntries.length > 8 && (
                              <input
                                type="search"
                                className="input sm"
                                placeholder="Im Ordner filtern …"
                                value={queries[link.id] ?? ''}
                                onChange={(e) => setQueries((cur) => ({ ...cur, [link.id]: e.target.value }))}
                              />
                            )}
                            {mode === 'materials' && selectedEntries.length > 0 && onImportFiles && (
                              <button
                                type="button"
                                className="btn primary sm"
                                disabled={busyFileKey === `${link.id}:batch`}
                                onClick={() => void importSelectedToMaterials(link, selectedEntries)}
                              >
                                <IconUpload size={13} />{' '}
                                {busyFileKey === `${link.id}:batch`
                                  ? 'Wird übernommen …'
                                  : `${selectedEntries.length} in Materialbox übernehmen`}
                              </button>
                            )}
                          </div>
                        )}

                        <ul className="lf-list">
                          {shownEntries.map((entry) => {
                            const kind = fileKind(entry.name);
                            const subDir = splitRelDir(entry.relPath);
                            const fKey = `${link.id}:${entry.relPath}`;
                            const isBusy = busyFileKey === fKey;
                            const isChecked = selectedSet.has(entry.relPath);

                            return (
                              <li key={entry.relPath} className={`lf-row${isChecked ? ' checked' : ''}`}>
                                {mode === 'materials' && (
                                  <input
                                    type="checkbox"
                                    className="mbox-check"
                                    aria-label={`${entry.name} auswählen`}
                                    checked={isChecked}
                                    onChange={() => togglePick(link.id, entry.relPath)}
                                  />
                                )}

                                <button
                                  type="button"
                                  className="doc-item grow"
                                  disabled={isBusy}
                                  onClick={() => void previewLocalFile(link, entry)}
                                >
                                  <span className={`file-ico k-${kind}`}>
                                    <IconDoc size={16} />
                                  </span>
                                  <span className="doc-text">
                                    <span className="lf-file-name-row">
                                      <b title={entry.relPath}>{entry.name}</b>
                                      {entry.status === 'new' && <span className="lf-status-badge new">Neu</span>}
                                      {entry.status === 'updated' && <span className="lf-status-badge updated">Aktualisiert</span>}
                                    </span>
                                    <small className="muted">
                                      {FILE_KIND_LABEL[kind]} · {fileSize(entry.size)}
                                      {subDir ? ` · ${subDir}` : ''}
                                    </small>
                                  </span>
                                </button>

                                <div className="lf-row-acts">
                                  <button
                                    type="button"
                                    className="btn ghost sm"
                                    disabled={isBusy}
                                    onClick={() => void previewLocalFile(link, entry)}
                                  >
                                    {isBusy ? 'Lädt …' : 'Ansehen'}
                                  </button>
                                  {onOpenAsHomework && (
                                    <button
                                      type="button"
                                      className={mode === 'homework' ? 'btn primary sm' : 'btn outline sm'}
                                      disabled={isBusy}
                                      onClick={() => void openEntryAsHomework(link, entry)}
                                      title="Direkt als Arbeitsblatt im Hausaufgaben-Studio öffnen"
                                    >
                                      {mode === 'homework' ? 'Als Arbeitsblatt öffnen' : 'Als Hausaufgabe'}
                                    </button>
                                  )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {viewing && (
        <FileViewer
          file={viewing.file}
          blob={viewing.blob}
          localPath={viewing.localPath}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
}
