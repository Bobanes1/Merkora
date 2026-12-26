import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { addCards, addCourseNote, addExam, addQuickLink, addStudyBlock, addTodo, setScratchNotes, useStore, type ScratchNote } from '../lib/store';
import { detectClipboardSuggestion, dueText, parseQuickEvent, parseQuickTodo, type TodoPriority, type TodoRepeat } from '../lib/todos';
import { normalizeQuickLinkUrl } from '../lib/quickLinks';
import { fmtMin } from '../lib/timetable';
import { dayKey, uid } from '../lib/util';
import { IconCalendar, IconCards, IconCheck, IconChecklist, IconCopy, IconGlobe, IconNote } from './Icons';
import { Modal } from './Modal';

export type CaptureKind = 'todo' | 'event' | 'card' | 'note';

const LEGACY_SCRATCH_KEY = 'merkora.scratchpad.v1';

/** One-time migration of any orphaned notes still sitting in legacy localStorage into synced `data.scratchNotes`. */
function migrateOrphanedScratchNotes() {
  try {
    const raw = localStorage.getItem(LEGACY_SCRATCH_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as unknown;
    localStorage.removeItem(LEGACY_SCRATCH_KEY);
    if (!Array.isArray(parsed) || parsed.length === 0) return;
    const migrated: ScratchNote[] = [];
    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i] as Partial<ScratchNote> | null;
      if (!item || typeof item !== 'object') continue;
      const body = typeof item.body === 'string' ? item.body : '';
      const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Schnellnotiz';
      // Skip blank placeholder scratchpad entries
      if (!body.trim() && title === 'Schmierzettel') continue;
      migrated.push({
        id: typeof item.id === 'string' && item.id.trim() ? item.id : `legacy_${uid()}_${i}`,
        title,
        body,
        ...(typeof item.courseId === 'string' && item.courseId ? { courseId: item.courseId } : {}),
        updatedAt: typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) ? item.updatedAt : Date.now(),
      });
    }
    if (!migrated.length) return;
    setScratchNotes((prev) => {
      const existingIds = new Set(prev.map((n) => n.id));
      const fresh = migrated.filter((n) => !existingIds.has(n.id));
      return fresh.length ? [...fresh, ...prev] : prev;
    });
  } catch {
    /* ignore malformed or unavailable localStorage */
  }
}
const CAPTURE_KINDS: readonly CaptureKind[] = ['todo', 'event', 'card', 'note'];
const PRIORITY_LABEL: Record<TodoPriority, string> = { high: 'Priorität: Hoch', mid: 'Priorität: Mittel', low: 'Priorität: Niedrig' };
const REPEAT_LABEL: Record<TodoRepeat, string> = { daily: 'Täglich', weekdays: 'Werktags', weekly: 'Wöchentlich', monthly: 'Monatlich' };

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
  const location = useLocation();
  const decks = useMemo(() => data.decks.filter((d) => !d.archived), [data.decks]);
  const courses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);

  // Detect currently open course / deck from the URL so cards & notes default to the right context
  const routeContext = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean).map((p) => {
      try {
        return decodeURIComponent(p);
      } catch {
        return p;
      }
    });
    let matchedCourseId = '';
    let matchedDeckId = '';
    if (parts[0] === 'library' && parts.length >= 3) {
      const ws = data.workspaces.find((w) => w.slug === parts[1]);
      const course = ws
        ? courses.find((c) => c.workspaceId === ws.id && c.slug === parts[2])
        : courses.find((c) => c.slug === parts[2]);
      if (course) {
        matchedCourseId = course.id;
        if (parts[3]) {
          const deck = decks.find((d) => d.courseId === course.id && d.slug === parts[3]);
          if (deck) matchedDeckId = deck.id;
        }
        if (!matchedDeckId) {
          matchedDeckId = decks.find((d) => d.courseId === course.id)?.id ?? '';
        }
      }
    }
    if (!matchedCourseId || !matchedDeckId) {
      const params = new URLSearchParams(location.search);
      const qDeck = params.get('deckId');
      const qCourse = params.get('courseId') ?? params.get('course');
      if (!matchedDeckId && qDeck && decks.some((d) => d.id === qDeck)) {
        matchedDeckId = qDeck;
        const d = decks.find((x) => x.id === qDeck);
        if (d && !matchedCourseId) matchedCourseId = d.courseId;
      }
      if (!matchedCourseId && qCourse && courses.some((c) => c.id === qCourse)) {
        matchedCourseId = qCourse;
        if (!matchedDeckId) matchedDeckId = decks.find((d) => d.courseId === qCourse)?.id ?? '';
      }
    }
    return {
      courseId: matchedCourseId,
      deckId: matchedDeckId || decks[0]?.id || '',
    };
  }, [location.pathname, location.search, data.workspaces, courses, decks]);

  const [kind, setKind] = useState<CaptureKind>(initialKind);
  const [todoText, setTodoText] = useState('');
  const [eventText, setEventText] = useState('');
  const [eventAsExam, setEventAsExam] = useState(false);
  const [deckId, setDeckId] = useState(() => routeContext.deckId);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteCourseId, setNoteCourseId] = useState(() => routeContext.courseId);
  const [clipLink, setClipLink] = useState<{ url: string; title: string } | null>(null);
  const [savedMsg, setSavedMsg] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    migrateOrphanedScratchNotes();
  }, []);

  useEffect(() => {
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [kind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < CAPTURE_KINDS.length) {
          e.preventDefault();
          setKind(CAPTURE_KINDS[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const parsedTodo = useMemo(() => (todoText.trim() ? parseQuickTodo(todoText, data.decks) : null), [todoText, data.decks]);
  const parsedTodoDeckName = useMemo(
    () => (parsedTodo?.deckId ? data.decks.find((d) => d.id === parsedTodo.deckId)?.name : undefined),
    [parsedTodo?.deckId, data.decks],
  );
  const hasTodoPreview = Boolean(
    parsedTodo && (parsedTodo.due || parsedTodo.time || parsedTodo.priority || parsedTodo.minutes || parsedTodo.repeat || parsedTodoDeckName),
  );
  const parsedEvent = useMemo(() => (eventText.trim() ? parseQuickEvent(eventText, data.decks) : null), [eventText, data.decks]);

  const flashSaved = (msg: string) => {
    setSavedMsg(msg);
    window.setTimeout(() => setSavedMsg(''), 2200);
  };

  const saveTodo = (closeAfter = false) => {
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
    if (closeAfter) {
      onClose();
      return;
    }
    flashSaved('To-do gespeichert!');
  };

  const saveEvent = (closeAfter = false) => {
    if (!parsedEvent || !parsedEvent.title) return;
    const asExam = eventAsExam || parsedEvent.isExamHint;
    if (asExam) {
      addExam({
        title: parsedEvent.title,
        date: parsedEvent.date,
        time: parsedEvent.allDay ? undefined : fmtMin(parsedEvent.startMin),
        deckIds: parsedEvent.deckId ? [parsedEvent.deckId] : [],
      });
      if (!closeAfter) flashSaved(`Prüfung „${parsedEvent.title}“ eingetragen!`);
    } else {
      addStudyBlock({
        title: parsedEvent.title,
        date: parsedEvent.date,
        startMin: parsedEvent.startMin,
        endMin: parsedEvent.endMin,
        kind: parsedEvent.deckId ? 'deck' : 'custom',
        ...(parsedEvent.deckId ? { deckId: parsedEvent.deckId } : {}),
      });
      if (!closeAfter) flashSaved(`Termin „${parsedEvent.title}“ im Kalender gespeichert!`);
    }
    setEventText('');
    setEventAsExam(false);
    if (closeAfter) onClose();
  };

  const saveCard = (closeAfter = false) => {
    const target = deckId || decks[0]?.id;
    if (!target || !front.trim() || !back.trim()) return;
    addCards(target, [{ front: front.trim(), back: back.trim() }]);
    const dName = decks.find((d) => d.id === target)?.name ?? 'Deck';
    setFront('');
    setBack('');
    if (closeAfter) {
      onClose();
      return;
    }
    flashSaved(`Karte in „${dName}“ gespeichert!`);
  };

  const saveNote = (closeAfter = false) => {
    if (!noteBody.trim()) return;
    if (noteCourseId) {
      const cName = courses.find((c) => c.id === noteCourseId)?.name ?? 'Kurs';
      addCourseNote(noteCourseId, {
        title: noteTitle.trim() || 'Schnellnotiz',
        body: noteBody.trim(),
      });
      setNoteTitle('');
      setNoteBody('');
      if (closeAfter) {
        onClose();
        return;
      }
      flashSaved(`In Kurs-Notizen (${cName}) gespeichert!`);
      return;
    }
    migrateOrphanedScratchNotes();
    const created: ScratchNote = {
      id: `n_${uid()}`,
      title: noteTitle.trim() || 'Schnellnotiz',
      body: noteBody.trim(),
      updatedAt: Date.now(),
    };
    setScratchNotes((prev) => [created, ...prev]);
    setNoteTitle('');
    setNoteBody('');
    if (closeAfter) {
      onClose();
      return;
    }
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
            <button type="button" role="tab" aria-selected={kind === 'todo'} title="To-do (Alt+1)" className={kind === 'todo' ? 'on' : ''} onClick={() => setKind('todo')}>
              <IconChecklist size={13} /> To-do
            </button>
            <button type="button" role="tab" aria-selected={kind === 'event'} title="Termin (Alt+2)" className={kind === 'event' ? 'on' : ''} onClick={() => setKind('event')}>
              <IconCalendar size={13} /> Termin
            </button>
            <button type="button" role="tab" aria-selected={kind === 'card'} title="Karte (Alt+3)" className={kind === 'card' ? 'on' : ''} onClick={() => setKind('card')}>
              <IconCards size={13} /> Karte
            </button>
            <button type="button" role="tab" aria-selected={kind === 'note'} title="Notiz (Alt+4)" className={kind === 'note' ? 'on' : ''} onClick={() => setKind('note')}>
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
              saveTodo(false);
            }}
          >
            <input
              ref={inputRef}
              className="input"
              value={todoText}
              onChange={(e) => setTodoText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.shiftKey && todoText.trim()) {
                  e.preventDefault();
                  saveTodo(true);
                }
              }}
              placeholder="z. B. Kapitel 4 zusammenfassen morgen 15:00 !hoch 30min #Bio"
              aria-label="Neues To-do"
            />
            {hasTodoPreview && parsedTodo && (
              <div className="qc-preview-chips" aria-live="polite">
                {parsedTodo.due && <span className="pill">{dueText(parsedTodo.due)}</span>}
                {parsedTodo.time && <span className="pill">{parsedTodo.time} Uhr</span>}
                {parsedTodo.priority && (
                  <span className={`pill${parsedTodo.priority === 'high' ? ' on' : ''}`}>
                    {PRIORITY_LABEL[parsedTodo.priority]}
                  </span>
                )}
                {parsedTodo.minutes && <span className="pill">{parsedTodo.minutes} Min.</span>}
                {parsedTodo.repeat && <span className="pill">{REPEAT_LABEL[parsedTodo.repeat]}</span>}
                {parsedTodoDeckName && <span className="pill on">#{parsedTodoDeckName}</span>}
              </div>
            )}
            <div className="qc-foot">
              <small className="muted">Enter speichert · Shift+Enter schließt · Alt+1–4 wechselt Tab</small>
              <div className="qc-foot-acts">
                <button type="button" className="btn outline sm" disabled={!todoText.trim()} onClick={() => saveTodo(true)}>
                  Speichern &amp; schließen
                </button>
                <button type="submit" className="btn primary sm" disabled={!todoText.trim()}>
                  Speichern
                </button>
              </div>
            </div>
          </form>
        )}

        {kind === 'event' && (
          <form
            className="qc-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveEvent(false);
            }}
          >
            <input
              ref={inputRef}
              className="input"
              value={eventText}
              onChange={(e) => setEventText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.shiftKey && eventText.trim()) {
                  e.preventDefault();
                  saveEvent(true);
                }
              }}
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
              <small className="muted">Datum, Zeitspanne &amp; „Klausur“ erkannt · Alt+1–4 wechselt Tab</small>
              <div className="qc-foot-acts">
                <button type="button" className="btn outline sm" disabled={!eventText.trim()} onClick={() => saveEvent(true)}>
                  Speichern &amp; schließen
                </button>
                <button type="submit" className="btn primary sm" disabled={!eventText.trim()}>
                  Im Kalender speichern
                </button>
              </div>
            </div>
          </form>
        )}

        {kind === 'card' && (
          <form
            className="qc-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveCard(false);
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
                      saveCard(e.shiftKey);
                    }
                  }}
                  placeholder="Rückseite (Antwort / Erklärung, auch mit $LaTeX$) …"
                />
                <div className="qc-foot">
                  <small className="muted">Strg+Enter speichert · Alt+1–4 wechselt Tab</small>
                  <div className="qc-foot-acts">
                    <button type="button" className="btn outline sm" disabled={!front.trim() || !back.trim()} onClick={() => saveCard(true)}>
                      Speichern &amp; schließen
                    </button>
                    <button type="submit" className="btn primary sm" disabled={!front.trim() || !back.trim()}>
                      Karte anlegen
                    </button>
                  </div>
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
              saveNote(false);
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
                  saveNote(e.shiftKey);
                }
              }}
              placeholder="Gedanke, Formel oder Stichpunkt …"
            />
            <div className="qc-foot">
              <small className="muted">
                {noteCourseId ? 'Landet direkt im Kurs-Notizbuch' : 'Landet direkt im Merkora Notizblock'}
              </small>
              <div className="qc-foot-acts">
                <button type="button" className="btn outline sm" disabled={!noteBody.trim()} onClick={() => saveNote(true)}>
                  Speichern &amp; schließen
                </button>
                <button type="submit" className="btn primary sm" disabled={!noteBody.trim()}>
                  Notiz speichern
                </button>
              </div>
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
