import { useEffect, useRef, useState } from 'react';
import { addCards, addTodo, useStore } from '../lib/store';
import { parseQuickTodo } from '../lib/todos';
import { dayKey } from '../lib/util';
import { IconCards, IconCheck, IconChecklist, IconNote } from './Icons';
import { Modal } from './Modal';

export type CaptureKind = 'todo' | 'card' | 'note';

const SCRATCH_KEY = 'merkora.scratchpad.v1';

/**
 * Raycast-style global Quick-Capture modal (Ctrl+Shift+N):
 * capture a To-do, Flashcard, or Scratchpad Note in 3 seconds without leaving your current page.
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

  const [kind, setKind] = useState<CaptureKind>(initialKind);
  const [todoText, setTodoText] = useState('');
  const [deckId, setDeckId] = useState(() => decks[0]?.id ?? '');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [kind]);

  const flashSaved = (msg: string) => {
    setSavedMsg(msg);
    window.setTimeout(() => setSavedMsg(''), 2000);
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

  return (
    <Modal title="Schnell erfassen" onClose={onClose}>
      <div className="qc-modal">
        <div className="seg compact" role="tablist" aria-label="Erfassungs-Typ">
          <button type="button" role="tab" aria-selected={kind === 'todo'} className={kind === 'todo' ? 'on' : ''} onClick={() => setKind('todo')}>
            <IconChecklist size={13} /> To-do
          </button>
          <button type="button" role="tab" aria-selected={kind === 'card'} className={kind === 'card' ? 'on' : ''} onClick={() => setKind('card')}>
            <IconCards size={13} /> Karte
          </button>
          <button type="button" role="tab" aria-selected={kind === 'note'} className={kind === 'note' ? 'on' : ''} onClick={() => setKind('note')}>
            <IconNote size={13} /> Notiz
          </button>
        </div>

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
              <small className="muted">Landet direkt im Merkora Notizblock</small>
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
