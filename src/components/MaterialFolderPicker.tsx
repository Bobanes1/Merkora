import { useMemo, useState } from 'react';
import { fileSize, stemOfName, unifiedCourseMaterials, type ModuleMaterialItem } from '../lib/courseDocs';
import { resolveMaterialItemsText, uploadCourseFiles } from '../lib/deckFiles';
import { FILE_KIND_LABEL, fileKind } from '../lib/fileKind';
import {
  clearDismissedAutoSyncFiles,
  loadLocalFileAsFile,
  markFolderSeen,
  pickAndLinkLocalFolder,
  scanFolderLink,
  selectFilesToAutoSync,
  supportsLiveFolders,
} from '../lib/localFolders';
import { useData } from '../lib/store';
import { IconCheck, IconClose, IconDoc, IconFolder } from './Icons';

export type MaterialFolderPickerProps = {
  /** Pre-selected course (optional; falls back to all courses with materials). */
  courseId?: string;
  /** When true, only show file-backed materials (e.g. for Homework worksheets). */
  filesOnly?: boolean;
  /** Single-select mode (e.g. Homework worksheet import). */
  single?: boolean;
  /** Names already attached by caller (shown as "bereits gewählt" badge). */
  alreadyPickedNames?: string[];
  /** Called when user confirms selected items (and resolved courseId if known). */
  onPick: (items: ModuleMaterialItem[], courseId?: string) => void | Promise<void>;
  onClose?: () => void;
};

type ScopedMaterial = ModuleMaterialItem & {
  ownerCourseId: string;
  ownerCourseName: string;
};

/**
 * Compact picker allowing any flow (Decks, Skills, Homework) to pick documents/notes directly
 * from a module's Materialbox – or connect a Desktop folder whose files are auto-imported first.
 */
export function MaterialFolderPicker({
  courseId,
  filesOnly = false,
  single = false,
  alreadyPickedNames = [],
  onPick,
  onClose,
}: MaterialFolderPickerProps) {
  const data = useData();
  const [scopeCourseId, setScopeCourseId] = useState<string>(() => {
    if (courseId && data.courses.some((c) => c.id === courseId)) return courseId;
    return '__all__';
  });
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  const allItems = useMemo<ScopedMaterial[]>(() => {
    const targetCourses =
      scopeCourseId === '__all__'
        ? data.courses
        : data.courses.filter((c) => c.id === scopeCourseId);
    const out: ScopedMaterial[] = [];
    for (const c of targetCourses) {
      const mats = unifiedCourseMaterials(c, data.decks);
      for (const m of mats) {
        if (filesOnly && !m.isFile) continue;
        out.push({
          ...m,
          key: `${c.id}::${m.key}`,
          ownerCourseId: c.id,
          ownerCourseName: c.name,
        });
      }
    }
    return out;
  }, [data.courses, data.decks, filesOnly, scopeCourseId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (it) => it.name.toLowerCase().includes(q) || it.ownerCourseName.toLowerCase().includes(q),
    );
  }, [allItems, query]);

  const alreadySet = useMemo(() => new Set(alreadyPickedNames.map((n) => n.toLowerCase())), [alreadyPickedNames]);
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const targetCourseIdForLink =
    scopeCourseId !== '__all__' ? scopeCourseId : courseId || data.courses[0]?.id || '';
  const liveSupported = supportsLiveFolders() && Boolean(targetCourseIdForLink);

  const toggleItem = (item: ScopedMaterial) => {
    if (single) {
      setSelected((cur) => (cur[0] === item.key ? [] : [item.key]));
      return;
    }
    setSelected((cur) => (cur.includes(item.key) ? cur.filter((k) => k !== item.key) : [...cur, item.key]));
  };

  const toggleAll = () => {
    if (single || !filtered.length) return;
    const allInView = filtered.every((it) => selectedSet.has(it.key));
    if (allInView) {
      const viewKeys = new Set(filtered.map((it) => it.key));
      setSelected((cur) => cur.filter((k) => !viewKeys.has(k)));
    } else {
      setSelected((cur) => [...new Set([...cur, ...filtered.map((it) => it.key)])]);
    }
  };

  const handleConnectDesktopFolder = async () => {
    if (!targetCourseIdForLink) return;
    setErr('');
    try {
      const link = await pickAndLinkLocalFolder(targetCourseIdForLink, 'materials', true);
      if (!link) return;
      setBusy('Ordner wird ins Modulmaterial übernommen …');
      const scan = await scanFolderLink(link, true);
      if (scan.error) {
        setErr(scan.error);
        return;
      }
      const targetCourse = data.courses.find((c) => c.id === targetCourseIdForLink);
      const existingMats = targetCourse ? unifiedCourseMaterials(targetCourse, data.decks) : [];
      const { batch } = selectFilesToAutoSync(scan.entries, existingMats);
      if (batch.length > 0) {
        const files: File[] = [];
        for (const entry of batch) {
          try {
            files.push(await loadLocalFileAsFile(link, entry.relPath, entry.name));
          } catch {
            /* skip unreadable entries */
          }
        }
        if (files.length > 0) {
          clearDismissedAutoSyncFiles(targetCourseIdForLink, batch.map((b) => b.name));
          const res = await uploadCourseFiles(targetCourseIdForLink, files);
          markFolderSeen(link.id, batch);
          if (res.added.length > 0) {
            const addedKeys = res.added.map((m) => `${targetCourseIdForLink}::mat:${m.id}`);
            setScopeCourseId(targetCourseIdForLink);
            setSelected((cur) => (single ? [addedKeys[0]] : [...new Set([...cur, ...addedKeys])]));
          }
          if (res.failed.length > 0) setErr(res.failed.join('\n'));
        }
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Desktop-Ordner konnte nicht übernommen werden.');
    } finally {
      setBusy('');
    }
  };

  const confirm = async () => {
    const picked = allItems.filter((it) => selectedSet.has(it.key));
    if (!picked.length) return;
    const distinctCourses = [...new Set(picked.map((p) => p.ownerCourseId))];
    const resolvedCourseId = distinctCourses.length === 1 ? distinctCourses[0] : scopeCourseId !== '__all__' ? scopeCourseId : courseId;
    const needsResolve = picked.some((it) => it.isFile && (!it.text.trim() || it.sharedSource));
    let ready = picked;
    if (needsResolve) {
      setBusy('Dateien werden eingelesen …');
      try {
        ready = await resolveMaterialItemsText(picked);
      } finally {
        setBusy('');
      }
    }
    await onPick(ready, resolvedCourseId);
  };

  return (
    <div className="mfp-box" role="region" aria-label="Material aus Materialordner wählen">
      <div className="mfp-head">
        <span className="mfp-title">
          <IconFolder size={15} />
          <b>Aus Materialordner wählen</b>
        </span>
        <div className="mfp-head-acts">
          {data.courses.length > 0 && (
            <select
              className="input sm mfp-course-sel"
              aria-label="Modul / Kurs filtern"
              value={scopeCourseId}
              onChange={(e) => {
                setScopeCourseId(e.target.value);
                setSelected([]);
              }}
            >
              <option value="__all__">Alle Module</option>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {liveSupported && (
            <button
              type="button"
              className="btn outline sm"
              disabled={Boolean(busy)}
              onClick={() => void handleConnectDesktopFolder()}
              title="Computer-Ordner verknüpfen und Dateien automatisch als Material übernehmen"
            >
              <IconFolder size={13} /> {busy ? 'Übernimmt …' : 'Desktop-Ordner'}
            </button>
          )}
          {onClose && (
            <button type="button" className="icon-btn sm" aria-label="Materialauswahl schließen" onClick={onClose}>
              <IconClose size={14} />
            </button>
          )}
        </div>
      </div>

      {busy && <p className="muted small" style={{ margin: 0 }}>{busy}</p>}
      {err && (
        <div className="form-error" role="alert">
          {err}
        </div>
      )}

      {allItems.length > 6 && (
        <input
          type="search"
          className="input sm mfp-search"
          placeholder="Material durchsuchen …"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}

      {filtered.length > 0 ? (
        <ul className="mfp-list">
          {filtered.map((it) => {
            const isSel = selectedSet.has(it.key);
            const isAlready = alreadySet.has(it.name.toLowerCase()) || alreadySet.has(stemOfName(it.name).toLowerCase());
            const k = it.isFile ? fileKind(it.name, it.type ?? 'application/pdf') : 'text';
            return (
              <li key={it.key} className={`mfp-row${isSel ? ' on' : ''}`}>
                <button
                  type="button"
                  className="mfp-item-btn"
                  aria-pressed={isSel}
                  onClick={() => toggleItem(it)}
                >
                  <span className={`mfp-check${single ? ' radio' : ''}${isSel ? ' on' : ''}`} aria-hidden="true">
                    {isSel && <IconCheck size={11} />}
                  </span>
                  <span className={`file-ico k-${k}`}>
                    <IconDoc size={14} />
                  </span>
                  <span className="mfp-copy">
                    <b title={it.name}>{it.name}</b>
                    <small className="muted">
                      {it.isFile ? `${FILE_KIND_LABEL[k]} · ${fileSize(it.size)}` : 'Text / Notiz'}
                      {scopeCourseId === '__all__' ? ` · ${it.ownerCourseName}` : ''}
                      {it.text.length > 0 ? ` · ${it.text.length.toLocaleString('de-DE')} Zeichen` : ''}
                    </small>
                  </span>
                  {isAlready && <span className="mfp-badge">bereits gewählt</span>}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mfp-empty muted small">
          {allItems.length === 0
            ? 'In diesem Modul liegt noch kein Material. Lade in der Bibliothek Dateien hoch oder verknüpfe direkt einen Desktop-Ordner.'
            : 'Keine passenden Dateien gefunden.'}
        </div>
      )}

      <div className="mfp-foot">
        {!single && filtered.length > 1 ? (
          <button type="button" className="btn ghost sm" onClick={toggleAll}>
            {filtered.every((it) => selectedSet.has(it.key)) ? 'Auswahl aufheben' : 'Alle wählen'}
          </button>
        ) : (
          <span />
        )}
        <div className="row-gap">
          {onClose && (
            <button type="button" className="btn ghost sm" onClick={onClose}>
              Abbrechen
            </button>
          )}
          <button
            type="button"
            className="btn primary sm"
            disabled={!selected.length || Boolean(busy)}
            onClick={() => void confirm()}
          >
            <IconCheck size={13} /> {single ? 'Übernehmen' : `Übernehmen (${selected.length})`}
          </button>
        </div>
      </div>
    </div>
  );
}
