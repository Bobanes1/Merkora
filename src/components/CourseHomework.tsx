import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { mediaDeleteMany } from '../lib/db';
import {
  createTaskHomework,
  cycleHomeworkStatus,
  formatDueLabel,
  sortHomeworkDocs,
  type HomeworkDoc,
  type HomeworkStatus,
} from '../lib/homework';
import { ACCEPT_HOMEWORK_FILES, importHomeworkFile } from '../lib/homeworkImport';
import { useHomeworkDocs } from '../lib/useHomework';
import type { Course } from '../lib/store';
import { dayKey } from '../lib/util';
import { IconCalendar, IconCheck, IconChevron, IconDoc, IconPlus, IconTrash, IconUpload } from './Icons';

const STATUS_LABEL: Record<HomeworkStatus, string> = {
  open: 'Offen',
  progress: 'In Arbeit',
  done: 'Erledigt',
};

const KIND_LABEL: Record<HomeworkDoc['kind'], string> = {
  task: 'Aufgabe',
  pdf: 'PDF',
  image: 'Bild',
  docx: 'DOCX',
  text: 'Blatt',
};

/**
 * Subject-integrated homework panel rendered directly inside a Course (`Library.tsx` → `CourseView`).
 * Lets students track assignments, due dates, notes, and attached worksheets per subject,
 * and jump straight into the full Homework Editor + AI Tutor.
 */
export function CourseHomework({ course }: { course: Course }) {
  const navigate = useNavigate();
  const { docs, loaded, persist } = useHomeworkDocs();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const today = dayKey(Date.now());
  const courseDocs = sortHomeworkDocs(
    docs.filter((d) => d.courseId === course.id),
    today,
  );
  const openDocs = courseDocs.filter((d) => d.status !== 'done');
  const doneDocs = courseDocs.filter((d) => d.status === 'done');

  const addTask = () => {
    const clean = title.trim();
    if (!clean) return;
    const item = createTaskHomework({
      title: clean,
      courseId: course.id,
      dueDate: dueDate || undefined,
      notes: notes.trim() || undefined,
    });
    persist((list) => [item, ...list]);
    setTitle('');
    setDueDate('');
    setNotes('');
    setShowNotes(false);
  };

  const handleFile = async (file: File) => {
    setBusy(true);
    setErr('');
    try {
      const created = await importHomeworkFile(file, {
        courseId: course.id,
        dueDate: dueDate || undefined,
        notes: notes.trim() || undefined,
      });
      persist((list) => [created, ...list]);
      setDueDate('');
      setNotes('');
      navigate(`/homework?doc=${encodeURIComponent(created.id)}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Datei konnte nicht geladen werden.');
    } finally {
      setBusy(false);
    }
  };

  const onFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) void handleFile(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void handleFile(f);
  };

  const toggleStatus = (hw: HomeworkDoc) => {
    const next = cycleHomeworkStatus(hw.status);
    persist((list) => list.map((d) => (d.id === hw.id ? { ...d, status: next, updatedAt: Date.now() } : d)));
  };

  const removeHw = (hw: HomeworkDoc) => {
    if (hw.mediaId) void mediaDeleteMany([hw.mediaId]);
    persist((list) => list.filter((d) => d.id !== hw.id));
  };

  const renderRow = (hw: HomeworkDoc) => {
    const due = hw.status !== 'done' ? formatDueLabel(hw.dueDate, today) : null;
    const isDone = hw.status === 'done';
    return (
      <div key={hw.id} className={`chw-row status-${hw.status}`}>
        <button
          type="button"
          className={`chw-check status-${hw.status}`}
          title={`Status: ${STATUS_LABEL[hw.status]} (klicken zum Wechseln)`}
          aria-label={`Status von „${hw.title}“ ändern`}
          onClick={() => toggleStatus(hw)}
        >
          {isDone ? <IconCheck size={12} /> : hw.status === 'progress' ? <span className="chw-dot" /> : null}
        </button>

        <button
          type="button"
          className="chw-main"
          onClick={() => navigate(`/homework?doc=${encodeURIComponent(hw.id)}`)}
        >
          <div className="chw-title-line">
            <b className={isDone ? 'done' : ''}>{hw.title}</b>
            {hw.kind !== 'task' && <span className={`hw-kind kind-${hw.kind}`}>{KIND_LABEL[hw.kind]}</span>}
            {hw.status === 'progress' && <span className="chw-state-chip">In Arbeit</span>}
          </div>
          {hw.notes && <p className="chw-notes">{hw.notes}</p>}
        </button>

        <div className="chw-right">
          {due && (
            <span className={`hw-due-pill tone-${due.tone}`}>
              <IconCalendar size={11} /> {due.text}
            </span>
          )}
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => navigate(`/homework?doc=${encodeURIComponent(hw.id)}`)}
          >
            {hw.kind === 'task' ? 'Öffnen' : 'Bearbeiten'}
          </button>
          <button
            type="button"
            className="icon-btn sm"
            aria-label={`„${hw.title}“ löschen`}
            onClick={() => removeHw(hw)}
          >
            <IconTrash size={14} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`chw-panel${dragOver ? ' drag-over' : ''}`}
      onDragOver={(e) => (e.preventDefault(), setDragOver(true))}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      <div className="chw-head">
        <div>
          <h3>Hausaufgaben · {course.name}</h3>
          <p className="muted small">
            {openDocs.length === 0
              ? 'Keine offenen Hausaufgaben in diesem Fach.'
              : `${openDocs.length} offene ${openDocs.length === 1 ? 'Hausaufgabe' : 'Hausaufgaben'}${doneDocs.length ? ` · ${doneDocs.length} erledigt` : ''}`}
          </p>
        </div>
        <Link to={`/homework?course=${encodeURIComponent(course.id)}`} className="btn ghost sm">
          Alle Fächer <IconChevron size={12} />
        </Link>
      </div>

      <input ref={fileRef} type="file" accept={ACCEPT_HOMEWORK_FILES} hidden onChange={onFileInput} />

      <div className="chw-add-box">
        <div className="chw-add-row">
          <input
            className="input sm grow"
            placeholder={`Neue Hausaufgabe für ${course.name} …`}
            aria-label="Titel der Hausaufgabe"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
          />
          <input
            type="date"
            className="input sm chw-date"
            aria-label="Abgabedatum (optional)"
            title="Abgabedatum (optional)"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <button type="button" className="btn primary sm" disabled={!title.trim()} onClick={addTask}>
            <IconPlus size={14} /> Aufgabe
          </button>
          <button
            type="button"
            className="btn outline sm"
            disabled={busy}
            title="PDF, Foto oder Word-Arbeitsblatt direkt für dieses Fach hochladen"
            onClick={() => fileRef.current?.click()}
          >
            <IconUpload size={14} /> {busy ? 'Lädt …' : 'Datei'}
          </button>
        </div>

        <div className="chw-add-extra">
          {showNotes ? (
            <input
              className="input sm"
              placeholder="Beschreibung / Seitenangabe (z. B. S. 42 Nr. 1–4) …"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
            />
          ) : (
            <button type="button" className="link-btn small" onClick={() => setShowNotes(true)}>
              + Beschreibung / Notiz hinzufügen
            </button>
          )}
        </div>
      </div>

      {err && <div className="alert bad">{err}</div>}

      {loaded && courseDocs.length === 0 ? (
        <div className="chw-empty">
          <IconDoc size={28} />
          <b>Noch keine Hausaufgaben in {course.name}</b>
          <p className="muted small">
            Trag oben eine Aufgabe mit Abgabedatum ein oder ziehe ein Arbeitsblatt (PDF, Foto, Word) hierher, um es direkt auszufüllen &amp; mit KI zu lösen.
          </p>
        </div>
      ) : (
        <div className="chw-list">
          {openDocs.map(renderRow)}
          {doneDocs.length > 0 && (
            <div className="chw-done-section">
              <button type="button" className="link-btn small" onClick={() => setShowDone((v) => !v)}>
                {showDone ? `Erledigte ausblenden (${doneDocs.length})` : `Erledigte anzeigen (${doneDocs.length})`}
              </button>
              {showDone && <div className="chw-list">{doneDocs.map(renderRow)}</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
