import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { convertFileSrc } from '@tauri-apps/api/core';
import { desktop, inTauri } from '../lib/desktop';
import { parseShare, type SharePack } from '../lib/share';
import {
  importCourseBundleMedia,
  materializeCourseBundle,
  materializeSkillBundle,
  type CourseBundle,
  type SkillBundle,
} from '../lib/shareBundles';
import {
  addCourse,
  addSkill,
  addWorkspace,
  deckUrl,
  getState,
  importBundledCourse,
  useData,
} from '../lib/store';
import { notify } from '../lib/undo';
import { AnkiImport, isAnkiName } from './AnkiImport';
import { Modal } from './Modal';
import { importShareAsync } from './ShareDialog';

type MerkoraKind = 'deck' | 'course' | 'skill';
type PendingAnki = { kind: 'anki'; file?: File; path?: string; key: string };
type PendingMerkora = { kind: 'merkora'; fileName: string; rawText: string; fileKind: MerkoraKind; key: string };
type Pending = PendingAnki | PendingMerkora;

const isMerkoraDeckName = (name: string) => /\.merkora$/i.test(name);
const isMerkoraCourseName = (name: string) => /\.merkora-course$/i.test(name);
const isMerkoraSkillName = (name: string) => /\.merkora-skill$/i.test(name);
const merkoraKindOf = (name: string): MerkoraKind | null =>
  isMerkoraCourseName(name)
    ? 'course'
    : isMerkoraSkillName(name)
      ? 'skill'
      : isMerkoraDeckName(name)
        ? 'deck'
        : null;
const isDroppableName = (name: string) => isAnkiName(name) || merkoraKindOf(name) !== null;

/**
 * Global drop & OS "Open with Merkora" host:
 * handles Anki packages (.apkg/.colpkg) and Merkora packages (.merkora, .merkora-course, .merkora-skill).
 */
export function AnkiDropHost() {
  const [item, setItem] = useState<Pending | null>(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    const over = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      setHint(true);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setHint(false), 400);
    };
    const drop = (e: DragEvent) => {
      setHint(false);
      if (e.defaultPrevented) return; // a drop area on the page already took it
      const f = Array.from(e.dataTransfer?.files ?? []).find((x) => isDroppableName(x.name));
      e.preventDefault();
      if (!f) return;
      if (isAnkiName(f.name)) {
        setItem({ kind: 'anki', file: f, key: f.name + f.size + Date.now() });
        return;
      }
      const mk = merkoraKindOf(f.name);
      if (mk) {
        void f
          .text()
          .then((rawText) => {
            setItem({ kind: 'merkora', fileName: f.name, rawText, fileKind: mk, key: f.name + f.size + Date.now() });
          })
          .catch(() => notify('Datei konnte nicht gelesen werden.'));
      }
    };
    window.addEventListener('dragover', over);
    window.addEventListener('drop', drop);
    const unsubOpen = desktop?.onOpenFile((path) => {
      if (isAnkiName(path)) {
        setItem({ kind: 'anki', path, key: path + Date.now() });
        return;
      }
      const mk = merkoraKindOf(path);
      if (mk && inTauri) {
        const fileName = path.replace(/^.*[\\/]/, '');
        void fetch(convertFileSrc(path))
          .then((r) => (r.ok ? r.text() : Promise.reject(new Error('unreadable'))))
          .then((rawText) => {
            setItem({ kind: 'merkora', fileName, rawText, fileKind: mk, key: path + Date.now() });
          })
          .catch(() => notify('Ziehe die Merkora-Datei einfach direkt ins Fenster, um sie zu importieren.'));
      }
    });
    return () => {
      if (hideTimer) clearTimeout(hideTimer);
      window.removeEventListener('dragover', over);
      window.removeEventListener('drop', drop);
      if (typeof unsubOpen === 'function') unsubOpen();
    };
  }, []);

  return (
    <>
      {hint && !item && (
        <div className="drop-hint">
          Anki-Stapel (.apkg) oder Merkora-Paket (.merkora, .merkora-course, .merkora-skill) einfach loslassen.
        </div>
      )}
      {item?.kind === 'anki' && (
        <AnkiImport key={item.key} file={item.file} path={item.path} onClose={() => setItem(null)} />
      )}
      {item?.kind === 'merkora' && (
        <MerkoraDropImportModal
          key={item.key}
          fileName={item.fileName}
          rawText={item.rawText}
          fileKind={item.fileKind}
          onClose={() => setItem(null)}
        />
      )}
    </>
  );
}

type ParsedDrop =
  | { kind: 'deck'; pack: SharePack }
  | { kind: 'course'; bundle: CourseBundle }
  | { kind: 'skill'; bundle: SkillBundle }
  | { kind: 'error'; message: string };

function inspectMerkoraDrop(rawText: string, hintKind: MerkoraKind): ParsedDrop {
  try {
    const obj = JSON.parse(rawText) as { format?: string };
    if (obj?.format === 'merkora-share' || (hintKind === 'deck' && !obj?.format)) {
      return { kind: 'deck', pack: parseShare(rawText) };
    }
    if (obj?.format === 'merkora-course') {
      const b = obj as Partial<CourseBundle>;
      if (!b.course?.name || !Array.isArray(b.decks)) throw new Error('Ungültiges Fach-Paket (.merkora-course).');
      return { kind: 'course', bundle: b as CourseBundle };
    }
    if (obj?.format === 'merkora-skill') {
      const b = obj as Partial<SkillBundle>;
      if (!b.skill?.title || !Array.isArray(b.skill.stages)) throw new Error('Ungültiges Skill-Paket (.merkora-skill).');
      return { kind: 'skill', bundle: b as SkillBundle };
    }
    return { kind: 'deck', pack: parseShare(rawText) };
  } catch (e) {
    return { kind: 'error', message: (e as Error).message || 'Datei konnte nicht gelesen werden.' };
  }
}

function MerkoraDropImportModal({
  fileName,
  rawText,
  fileKind,
  onClose,
}: {
  fileName: string;
  rawText: string;
  fileKind: MerkoraKind;
  onClose: () => void;
}) {
  const data = useData();
  const navigate = useNavigate();
  const [parsed] = useState<ParsedDrop>(() => inspectMerkoraDrop(rawText, fileKind));
  const [courseId, setCourseId] = useState('__new');
  const [workspaceId, setWorkspaceId] = useState(() => data.workspaces[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (parsed.kind === 'error') {
    return (
      <Modal
        title={`Import fehlgeschlagen · ${fileName}`}
        onClose={onClose}
        footer={
          <button type="button" className="btn primary" onClick={onClose}>
            Schließen
          </button>
        }
      >
        <p className="form-error">{parsed.message}</p>
      </Modal>
    );
  }

  const commit = async () => {
    setBusy(true);
    setError('');
    try {
      if (parsed.kind === 'deck') {
        let targetCourseId = courseId;
        if (targetCourseId === '__new' || !getState().data.courses.some((c) => c.id === targetCourseId)) {
          const ws = getState().data.workspaces[0] ?? addWorkspace('Studium');
          targetCourseId = addCourse(ws.id, parsed.pack.deck.name).id;
        }
        const deck = await importShareAsync(parsed.pack, targetCourseId);
        const st = getState().data;
        notify(
          `Deck „${deck.name}“ (${deck.cards.length} Karten${parsed.pack.media?.length ? `, ${parsed.pack.media.length} Medien` : ''}) importiert`,
        );
        onClose();
        navigate(deckUrl(st, deck));
        return;
      }

      if (parsed.kind === 'course') {
        const ws =
          getState().data.workspaces.find((w) => w.id === workspaceId) ??
          getState().data.workspaces[0] ??
          addWorkspace('Studium');
        const mat = materializeCourseBundle(parsed.bundle, ws.id, getState().data.courses);
        await importCourseBundleMedia(mat.media);
        importBundledCourse(mat);
        notify(`Fach „${mat.course.name}“ (${mat.decks.length} Decks) importiert`);
        onClose();
        navigate(`/library/${ws.slug}/${mat.course.slug}`);
        return;
      }

      if (parsed.kind === 'skill') {
        const sk = materializeSkillBundle(parsed.bundle);
        addSkill(sk);
        notify(`Skill „${sk.title}“ importiert`);
        onClose();
        navigate(`/skills/${sk.id}`);
      }
    } catch (e) {
      setError((e as Error).message || 'Import fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  const title =
    parsed.kind === 'deck'
      ? `Deck importieren: ${parsed.pack.deck.name}`
      : parsed.kind === 'course'
        ? `Fach importieren: ${parsed.bundle.course.name}`
        : `Skill importieren: ${parsed.bundle.skill.title}`;

  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>
            Abbrechen
          </button>
          <button type="button" className="btn primary" onClick={() => void commit()} disabled={busy}>
            {busy ? 'Importiert …' : 'Importieren'}
          </button>
        </>
      }
    >
      {parsed.kind === 'deck' && (
        <div className="stack" style={{ gap: 10 }}>
          <p className="muted small" style={{ margin: 0 }}>
            Geteilt von <b>{parsed.pack.from}</b> · <b>{parsed.pack.deck.cards.length} Karten</b>
            {parsed.pack.media?.length ? ` · ${parsed.pack.media.length} Bilder/Töne` : ''}
            {parsed.pack.exam ? ` · inkl. Probeprüfung „${parsed.pack.exam.title}“` : ''}
          </p>
          <label className="field-label" htmlFor="mk-drop-course">
            Ziel-Fach wählen
          </label>
          <select id="mk-drop-course" className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            <option value="__new">Neues Fach „{parsed.pack.deck.name}“</option>
            {data.courses.filter((c) => !c.archived).map((c) => (
              <option key={c.id} value={c.id}>
                {data.workspaces.find((w) => w.id === c.workspaceId)?.name} › {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {parsed.kind === 'course' && (
        <div className="stack" style={{ gap: 10 }}>
          <p className="muted small" style={{ margin: 0 }}>
            Enthält <b>{parsed.bundle.decks.length} Decks</b>
            {parsed.bundle.media?.length ? ` · ${parsed.bundle.media.length} Medien` : ''}
            {parsed.bundle.exams?.length ? ` · ${parsed.bundle.exams.length} Prüfungen` : ''}.
          </p>
          {data.workspaces.length > 1 && (
            <>
              <label className="field-label" htmlFor="mk-drop-ws">
                Workspace wählen
              </label>
              <select
                id="mk-drop-ws"
                className="input"
                value={workspaceId}
                onChange={(e) => setWorkspaceId(e.target.value)}
              >
                {data.workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      )}

      {parsed.kind === 'skill' && (
        <p className="muted small" style={{ margin: 0 }}>
          Interaktiver Lernpfad mit <b>{parsed.bundle.skill.stages.length} Etappen</b>. Dein Fortschritt startet frisch bei null.
        </p>
      )}

      {error && (
        <div className="form-error" role="alert" style={{ marginTop: 10 }}>
          {error}
        </div>
      )}
    </Modal>
  );
}
