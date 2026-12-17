import { useEffect, useMemo, useRef, useState } from 'react';
import { addCards, addCourseNote, addExam, addQuickLink, addStudyBlock, addTodo, useStore } from '../lib/store';
import { detectClipboardSuggestion, dueText, parseQuickEvent, parseQuickTodo } from '../lib/todos';
import { normalizeQuickLinkUrl } from '../lib/quickLinks';
import { fmtMin } from '../lib/timetable';
import { dayKey } from '../lib/util';
import { IconCalendar, IconCards, IconCheck, IconChecklist, IconCopy, IconGlobe, IconNote } from './Icons';
import { Modal } from './Modal';

export type CaptureKind = 'todo' | 'event' | 'card' | 'note';

const SCRATCH_KEY = 'merkora.scratchpad.v1';

/**
 * Raycast-style global Quick-Capture modal (Ctrl+Shift+N):
 * capture a To-do, Calendar Event/Exam, Flashcard, Note (Scratchpad or Course),
 * or smart Clipboard link/card in 3 seconds without leaving your current page.
 */
export function QuickCaptureModal({
  onClose,
  initialKind = 'todo',
}: {
  onClose: () => void;
  initialKind?: CaptureKind;
}) {
  const data = useStore((s) => s.data);
  const decks = data.decks.filter((d) => !d.archived);
  const courses = data.courses.filter((c) => !c.archived);

  const [kind, setKind] = useState<CaptureKind>(initialKind);
  const [todoText, setTodoText] = useState('');
  const [eventText, setEventText] = useState('');
  const [eventAsExam, setEventAsExam] = useState(false);
  const [deckId, setDeckId] = useState(() => decks[0]?.id ?? '');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteCourseId, setNoteCourseId] = useState('');
  const [clipLink, setClipLink] = useState<{ url: string; title: string } | null>(null);
  const [savedMsg, setSavedMsg] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [kind]);

  const parsedEvent = useMemo(() => (eventText.trim() ? parseQuickEvent(eventText, data.decks) : null), [eventText, data.decks]);

  const flashSaved = (msg: string) => {
    setSavedMsg(msg);
    window.setTimeout(() => setSavedMsg(''), 2200);
  };

  const saveTodo = () => {
    const raw = todoText.trim();
    if (!raw) return;
    const parsed = parseQuickTodo(raw, data.decks, Date.now());
    addTodo({
      text: parsed.text || raw,
      due: parsed.due ?? dayKey(Date.now()),
      ...(parsed.time ? { time: parsed.time } : {}),
      ...(parsed.priority ? { priority: parsed.priority } : {}),
      ...(parsed.repeat ? { repeat: parsed.repeat } : {}),
      ...(parsed.minutes ? { minutes: parsed.minutes } : {}),
      ...(parsed.deckId ? { deckId: parsed.deckId } : {}),
    });
    setTodoText('');
    flashSaved('To-do gespeichert!');
  };

  const saveEvent = () => {
    if (!parsedEvent || !parsedEvent.title) return;
    const asExam = eventAsExam || parsedEvent.isExamHint;
    if (asExam) {
      addExam({
        title: parsedEvent.title,
        date: parsedEvent.date,
        time: parsedEvent.allDay ? undefined : fmtMin(parsedEvent.startMin),
        deckIds: parsedEvent.deckId ? [parsedEvent.deckId] : [],
      });
      flashSaved(`Prüfung „${parsedEvent.title}“ eingetragen!`);
    } else {
      addStudyBlock({
        title: parsedEvent.title,
        date: parsedEvent.date,
        startMin: parsedEvent.startMin,
        endMin: parsedEvent.endMin,
        kind: parsedEvent.deckId ? 'deck' : 'custom',
        ...(parsedEvent.deckId ? { deckId: parsedEvent.deckId } : {}),
      });
      flashSaved(`Termin „${parsedEvent.title}“ im Kalender gespeichert!`);
    }
    setEventText('');
    setEventAsExam(false);
  };

  const saveCard = () => {
    const target = deckId || decks[0]?.id;
    if (!target || !front.trim() || !back.trim()) return;
    addCards(target, [{ front: front.trim(), back: back.trim() }]);
    const dName = decks.find((d) => d.id === target)?.name ?? 'Deck';
    setFront('');
    setBack('');
    flashSaved(`Karte in „${dName}“ gespeichert!`);
  };

  const saveNote = () => {
    if (!noteBody.trim()) return;
    if (noteCourseId) {
      const cName = courses.find((c) => c.id === noteCourseId)?.name ?? 'Kurs';
      addCourseNote(noteCourseId, {
        title: noteTitle.trim() || 'Schnellnotiz',
        body: noteBody.trim(),
      });
      setNoteTitle('');
      setNoteBody('');
      flashSaved(`In Kurs-Notizen (${cName}) gespeichert!`);
      return;
    }
    try {
      const prev = JSON.parse(localStorage.getItem(SCRATCH_KEY) ?? '[]');
      const list = Array.isArray(prev) ? prev : [];
      list.unshift({
        id: 'n_' + Math.random().toString(36).slice(2, 8),
        title: noteTitle.trim() || `Schnellnotiz`,
        body: noteBody.trim(),
        updatedAt: Date.now(),
      });
      localStorage.setItem(SCRATCH_KEY, JSON.stringify(list));
    } catch {
      /* ignore */
    }
    setNoteTitle('');
    setNoteBody('');
    flashSaved('Im Notizblock gespeichert!');
  };

  const importFromClipboard = async () => {
    try {
      const text = await navigator.clipboard?.readText?.();
      if (!text?.trim()) {
        flashSaved('Zwischenablage ist leer.');
        return;
      }
      const sug = detectClipboardSuggestion(text);
      if (sug.kind === 'link') {
        setClipLink({ url: sug.url, title: sug.title });
        return;
      }
      setClipLink(null);
      if (sug.kind === 'card' && decks.length > 0) {
        setKind('card');
        setFront(sug.front);
        setBack(sug.back);
        flashSaved('Als Karteikarte erkannt — prüfen & speichern.');
        return;
      }
      const plain = sug.kind === 'text' ? sug.text : text.trim();
      if (kind === 'todo') setTodoText((prev) => (prev ? `${prev} ${plain}` : plain));
      else if (kind === 'event') setEventText((prev) => (prev ? `${prev} ${plain}` : plain));
      else if (kind === 'card') setFront((prev) => (prev ? `${prev} ${plain}` : plain));
      else setNoteBody((prev) => (prev ? `${prev}\n${plain}` : plain));
    } catch {
      flashSaved('Kein Zugriff auf Zwischenablage — einfach per Strg+V einfügen.');
    }
  };

  const saveClipLink = () => {
    if (!clipLink) return;
    const normalized = normalizeQuickLinkUrl(clipLink.url);
    if (!normalized) return;
    addQuickLink({ kind: 'web', title: clipLink.title.trim() || normalized, url: normalized });
    setClipLink(null);
    flashSaved(`Quicklink „${clipLink.title.trim() || normalized}“ gespeichert!`);
  };

  return (
    <Modal title="Schnell erfassen" onClose={onClose}>
      <div className="qc-modal">
        <div className="qc-top-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div className="seg compact" role="tablist" aria-label="Erfassungs-Typ">
            <button type="button" role="tab" aria-selected={kind === 'todo'} className={kind === 'todo' ? 'on' : ''} onClick={() => setKind('todo')}>
              <IconChecklist size={13} /> To-do
            </button>
            <button type="button" role="tab" aria-selected={kind === 'event'} className={kind === 'event' ? 'on' : ''} onClick={() => setKind('event')}>
              <IconCalendar size={13} /> Termin
            </button>
            <button type="button" role="tab" aria-selected={kind === 'card'} className={kind === 'card' ? 'on' : ''} onClick={() => setKind('card')}>
              <IconCards size={13} /> Karte
            </button>
            <button type="button" role="tab" aria-selected={kind === 'note'} className={kind === 'note' ? 'on' : ''} onClick={() => setKind('note')}>
              <IconNote size={13} /> Notiz
            </button>
          </div>
          <button
            type="button"
            className="btn ghost sm"
            title="Zwischenablage intelligent erkennen (Link, Frage/Antwort oder Text)"
            onClick={() => void importFromClipboard()}
          >
            <IconCopy size={13} /> Zwischenablage
          </button>
        </div>

        {clipLink && (
          <div
            className="qc-clip-card"
            style={{
              display: 'grid',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 12,
              border: '1px solid var(--line)',
              background: 'var(--surface-2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600 }}>
              <IconGlobe size={14} /> Link in der Zwischenablage erkannt
            </div>
            <input
              className="input sm"
              value={clipLink.title}
              onChange={(e) => setClipLink({ ...clipLink, title: e.target.value })}
              placeholder="Name für Quicklink …"
            />
            <small className="muted ellipsis-line">{clipLink.url}</small>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
              <button type="button" className="btn ghost sm" onClick={() => setClipLink(null)}>
                Verwerfen
              </button>
              <button type="button" className="btn primary sm" onClick={saveClipLink}>
                Als Quicklink speichern
              </button>
            </div>
          </div>
        )}

        {kind === 'todo' && (
          <form
            className="qc-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveTodo();
            }}
          >
            <input
              ref={inputRef}
              className="input"
              value={todoText}
              onChange={(e) => setTodoText(e.target.value)}
              placeholder="z. B. Kapitel 4 zusammenfassen morgen 15:00 !hoch 30min"
              aria-label="Neues To-do"
            />
            <div className="qc-foot">
              <small className="muted">Enter speichert sofort · Datum, !hoch &amp; 30min werden automatisch erkannt.</small>
              <button type="submit" className="btn primary sm" disabled={!todoText.trim()}>
                Speichern
              </button>
            </div>
          </form>
        )}

        {kind === 'event' && (
          <form
            className="qc-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveEvent();
            }}
          >
            <input
              ref={inputRef}
              className="input"
              value={eventText}
              onChange={(e) => setEventText(e.target.value)}
              placeholder="z. B. Mathe-Lerngruppe morgen 14:00-15:30 oder Klausur Fr 09:00"
              aria-label="Neuer Termin oder Prüfung"
            />
            {parsedEvent && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <span className="pill">{dueText(parsedEvent.date)}</span>
                <span className="pill">
                  {parsedEvent.allDay ? 'Ganztägig' : `${fmtMin(parsedEvent.startMin)}–${fmtMin(parsedEvent.endMin)}`}
                </span>
                <label className="check-row small" style={{ marginLeft: 'auto' }}>
                  <input
                    type="checkbox"
                    checked={eventAsExam || parsedEvent.isExamHint}
                    onChange={(e) => setEventAsExam(e.target.checked)}
                  />
                  <span>Als Prüfung speichern</span>
                </label>
              </div>
            )}
            <div className="qc-foot">
              <small className="muted">Datum, Zeitspanne (14:00-15:30) &amp; „Klausur“ werden erkannt.</small>
              <button type="submit" className="btn primary sm" disabled={!eventText.trim()}>
                Im Kalender speichern
              </button>
            </div>
          </form>
        )}

        {kind === 'card' && (
          <form
            className="qc-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveCard();
            }}
          >
            {decks.length > 0 ? (
              <>
                <select className="input sm" value={deckId || decks[0].id} onChange={(e) => setDeckId(e.target.value)} aria-label="Ziel-Deck">
                  {decks.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <input
                  ref={inputRef}
                  className="input"
                  value={front}
                  onChange={(e) => setFront(e.target.value)}
                  placeholder="Vorderseite (Frage / Begriff) …"
                />
                <textarea
                  className="input"
                  rows={3}
                  value={back}
                  onChange={(e) => setBack(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      saveCard();
                    }
                  }}
                  placeholder="Rückseite (Antwort / Erklärung, auch mit $LaTeX$) …"
                />
                <div className="qc-foot">
                  <small className="muted">Strg+Enter speichert sofort</small>
                  <button type="submit" className="btn primary sm" disabled={!front.trim() || !back.trim()}>
                    Karte anlegen
                  </button>
                </div>
              </>
            ) : (
              <p className="muted small">Lege zuerst ein Deck an, um schnell Karten zu erfassen.</p>
            )}
          </form>
        )}

        {kind === 'note' && (
          <form
            className="qc-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveNote();
            }}
          >
            {courses.length > 0 && (
              <select
                className="input sm"
                value={noteCourseId}
                onChange={(e) => setNoteCourseId(e.target.value)}
                aria-label="Speicherort der Notiz"
              >
                <option value="">Merkora Notizblock (allgemein)</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    Kurs-Notiz: {c.name}
                  </option>
                ))}
              </select>
            )}
            <input
              ref={inputRef}
              className="input"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Titel der Notiz (optional) …"
            />
            <textarea
              className="input"
              rows={4}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  saveNote();
                }
              }}
              placeholder="Gedanke, Formel oder Stichpunkt …"
            />
            <div className="qc-foot">
              <small className="muted">
                {noteCourseId ? 'Landet direkt im Kurs-Notizbuch' : 'Landet direkt im Merkora Notizblock'}
              </small>
              <button type="submit" className="btn primary sm" disabled={!noteBody.trim()}>
                Notiz speichern
              </button>
            </div>
          </form>
        )}

        {savedMsg && (
          <p className="form-ok qc-saved">
            <IconCheck size={14} /> {savedMsg}
          </p>
        )}
      </div>
    </Modal>
  );
}
