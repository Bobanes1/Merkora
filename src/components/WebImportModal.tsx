import { useState } from 'react';
import { hasKey } from '../lib/ai';
import { addCourseTextNote } from '../lib/deckFiles';
import { addCourseNote, addCourse, addWorkspace, useData } from '../lib/store';
import { notify } from '../lib/undo';
import { fetchUrlMaterial } from '../lib/webImport';
import { CreateWithAI } from './CreateWithAI';
import { IconDoc, IconFolder, IconNote, IconSparkle } from './Icons';
import { Modal } from './Modal';

/**
 * YouTube Transcript & Web Article Importer:
 * fetches subtitles or main article text locally via Tauri `netFetch` (or browser fetch) and turns it into
 * a Course Note, Materialbox entry, or AI Flashcard draft.
 */
export function WebImportModal({
  onClose,
  courseId: presetCourseId,
  onUseText,
}: {
  onClose: () => void;
  courseId?: string;
  /** Optional direct hand-off when opened from inside CreateWithAI. */
  onUseText?: (title: string, text: string) => void;
}) {
  const data = useData();
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [kind, setKind] = useState<'youtube' | 'article' | null>(null);
  const [courseId, setCourseId] = useState(presetCourseId ?? data.courses[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [aiOpen, setAiOpen] = useState(false);

  const ensureCourse = () => {
    if (courseId && data.courses.some((c) => c.id === courseId)) return courseId;
    const ws = data.workspaces[0] ?? addWorkspace('Studium');
    return addCourse(ws.id, 'Allgemein').id;
  };

  const doFetch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!url.trim()) return;
    setBusy(true);
    setErr('');
    try {
      const res = await fetchUrlMaterial(url);
      setTitle(res.title);
      setText(res.text);
      setKind(res.kind);
    } catch (error) {
      setErr((error as Error).message || 'Inhalt konnte nicht geladen werden.');
    } finally {
      setBusy(false);
    }
  };

  const saveAsCourseNote = () => {
    const cid = ensureCourse();
    const noteTitle = title.trim() || 'Web-Import';
    addCourseNote(cid, {
      title: noteTitle,
      mode: 'markdown',
      body: `Quelle: ${url.trim()}\n\n${text.trim()}`,
    });
    notify(`Als Fach-Notiz „${noteTitle}“ gespeichert`);
    onClose();
  };

  const saveToMaterials = () => {
    const cid = ensureCourse();
    const matTitle = title.trim() || 'Web-Import';
    addCourseTextNote(cid, matTitle, `${url.trim()}\n\n${text.trim()}`);
    notify(`In Modul-Materialbox gespeichert`);
    onClose();
  };

  return (
    <Modal title="YouTube & Web-Artikel importieren" wide onClose={onClose}>
      <form className="row-gap" onSubmit={(e) => void doFetch(e)}>
        <input
          className="input grow"
          type="url"
          placeholder="https://www.youtube.com/watch?v=… oder Artikel-URL einfügen"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button type="submit" className="btn primary sm" disabled={!url.trim() || busy}>
          {busy ? 'Lade …' : 'Inhalt laden'}
        </button>
      </form>
      <p className="muted small" style={{ marginTop: 6 }}>
        Holt YouTube-Untertitel oder Artikel-Haupttext lokal über dein Gerät (ohne externen Dienst).
      </p>

      {err && (
        <div className="form-error" role="alert" style={{ marginTop: 8 }}>
          {err}
        </div>
      )}

      {text && (
        <div className="web-imp-result" style={{ marginTop: 12 }}>
          <div className="row-gap" style={{ marginBottom: 8 }}>
            {kind && <span className="badge">{kind === 'youtube' ? 'YouTube-Transkript' : 'Web-Artikel'}</span>}
            <input
              className="input sm grow"
              aria-label="Titel"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titel"
            />
            {!onUseText && data.courses.length > 0 && (
              <select
                className="input sm"
                aria-label="Ziel-Fach"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
              >
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <textarea
            className="input"
            rows={9}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Extrahierter Text"
          />
          <div className="row-gap" style={{ marginTop: 10, flexWrap: 'wrap' }}>
            {onUseText ? (
              <button
                type="button"
                className="btn primary sm"
                onClick={() => {
                  onUseText(title.trim() || 'Web-Import', text);
                  onClose();
                }}
              >
                <IconDoc size={14} /> In KI-Erstellung übernehmen
              </button>
            ) : (
              <>
                <button type="button" className="btn primary sm" onClick={saveAsCourseNote}>
                  <IconNote size={14} /> Als Fach-Notiz speichern
                </button>
                <button type="button" className="btn outline sm" onClick={saveToMaterials}>
                  <IconFolder size={14} /> Ins Fach-Material legen
                </button>
                {hasKey('gen') && (
                  <button type="button" className="btn outline sm" onClick={() => setAiOpen(true)}>
                    <IconSparkle size={14} /> Karten mit KI erstellen
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {aiOpen && (
        <CreateWithAI
          courseId={courseId || undefined}
          initialTitle={title}
          initialNotes={text}
          onClose={() => {
            setAiOpen(false);
            onClose();
          }}
        />
      )}
    </Modal>
  );
}
