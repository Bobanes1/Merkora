import { useMemo, useState } from 'react';
import { hasCloze } from '../lib/deckTools';
import { addCards, addCourse, addDeck, addWorkspace, useStore } from '../lib/store';
import { notify } from '../lib/undo';
import { IconCards, IconCheck } from './Icons';
import { Modal } from './Modal';

const NEW_DECK_VALUE = '__new_deck__';

/**
 * Reusable 1-click "Als Karte merken" bridge for Homework Studio, Quiz mistakes & learning studios.
 * Opens a compact modal with editable front/back/hint and deck selection (preselecting `defaultCourseId`).
 */
export function SaveCardButton({
  front,
  back,
  hint,
  defaultCourseId,
  label,
  compact,
  className,
}: {
  front: string;
  back: string;
  hint?: string;
  defaultCourseId?: string;
  label?: string;
  compact?: boolean;
  className?: string;
}) {
  const data = useStore((s) => s.data);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editFront, setEditFront] = useState(front);
  const [editBack, setEditBack] = useState(back);
  const [editHint, setEditHint] = useState(hint ?? '');
  const [deckId, setDeckId] = useState('');
  const [newDeckName, setNewDeckName] = useState('');

  const courseNameById = useMemo(
    () => new Map(data.courses.map((c) => [c.id, c.name])),
    [data.courses],
  );

  const activeDecks = useMemo(() => {
    const list = data.decks.filter((d) => !d.archived);
    if (!defaultCourseId) return list;
    return [...list].sort((a, b) => {
      const aMatch = a.courseId === defaultCourseId ? 0 : 1;
      const bMatch = b.courseId === defaultCourseId ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [data.decks, defaultCourseId]);

  const defaultDeckId = useMemo(() => {
    if (defaultCourseId) {
      const match = activeDecks.find((d) => d.courseId === defaultCourseId);
      if (match) return match.id;
    }
    return activeDecks[0]?.id ?? NEW_DECK_VALUE;
  }, [activeDecks, defaultCourseId]);

  const handleOpen = () => {
    setEditFront(front);
    setEditBack(back);
    setEditHint(hint ?? '');
    setDeckId(defaultDeckId);
    setNewDeckName('');
    setOpen(true);
  };

  const creatingNew = deckId === NEW_DECK_VALUE || activeDecks.length === 0;
  const canSave = editFront.trim().length > 0 && (editBack.trim().length > 0 || hasCloze(editFront));

  const handleSave = () => {
    if (!canSave) return;
    let targetDeckId = deckId;
    let targetDeckName = activeDecks.find((d) => d.id === deckId)?.name ?? '';

    if (creatingNew || !targetDeckId || !activeDecks.some((d) => d.id === targetDeckId)) {
      let targetCourseId =
        (defaultCourseId && data.courses.some((c) => c.id === defaultCourseId && !c.archived) ? defaultCourseId : undefined) ??
        data.courses.find((c) => !c.archived)?.id ??
        data.courses[0]?.id;
      if (!targetCourseId) {
        const ws = data.workspaces[0] ?? addWorkspace('Mein Bereich');
        targetCourseId = addCourse(ws.id, 'Allgemein').id;
      }
      const created = addDeck(targetCourseId, newDeckName.trim() || 'Merkkarten');
      targetDeckId = created.id;
      targetDeckName = created.name;
    }

    addCards(targetDeckId, [
      {
        front: editFront.trim(),
        back: editBack.trim(),
        ...(editHint.trim() ? { hint: editHint.trim() } : {}),
      },
    ]);
    notify(`Karte in „${targetDeckName}“ gespeichert.`);
    setOpen(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const btnText = saved ? 'Gespeichert' : (label ?? 'Als Karte merken');

  return (
    <>
      <button
        type="button"
        className={`${compact ? 'btn ghost sm' : 'btn sm'}${className ? ` ${className}` : ''}`}
        onClick={handleOpen}
        title={label ?? 'Als Karte merken'}
      >
        {saved ? <IconCheck size={compact ? 14 : 15} /> : <IconCards size={compact ? 14 : 15} />}
        <span>{btnText}</span>
      </button>

      {open && (
        <Modal
          title="Als Karte merken"
          onClose={() => setOpen(false)}
          footer={
            <>
              <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
                Abbrechen
              </button>
              <button type="button" className="btn primary" onClick={handleSave} disabled={!canSave}>
                Karte speichern
              </button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label className="field-label" htmlFor="save-card-deck">
                Ziel-Deck
              </label>
              <select
                id="save-card-deck"
                className="input"
                value={creatingNew ? NEW_DECK_VALUE : deckId}
                onChange={(e) => setDeckId(e.target.value)}
              >
                {activeDecks.map((d) => {
                  const cname = courseNameById.get(d.courseId);
                  return (
                    <option key={d.id} value={d.id}>
                      {cname ? `${cname} · ${d.name}` : d.name}
                    </option>
                  );
                })}
                <option value={NEW_DECK_VALUE}>+ Neues Deck anlegen …</option>
              </select>
            </div>

            {creatingNew && (
              <div>
                <label className="field-label" htmlFor="save-card-new-deck">
                  Name des neuen Decks
                </label>
                <input
                  id="save-card-new-deck"
                  className="input"
                  value={newDeckName}
                  placeholder="z. B. Merkkarten"
                  onChange={(e) => setNewDeckName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="field-label" htmlFor="save-card-front">
                Vorderseite (Frage / Begriff)
              </label>
              <textarea
                id="save-card-front"
                className="input"
                rows={3}
                value={editFront}
                onChange={(e) => setEditFront(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="save-card-back">
                Rückseite (Antwort / Erklärung)
              </label>
              <textarea
                id="save-card-back"
                className="input"
                rows={4}
                value={editBack}
                onChange={(e) => setEditBack(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="save-card-hint">
                Hinweis / Eselsbrücke (optional)
              </label>
              <input
                id="save-card-hint"
                className="input"
                value={editHint}
                placeholder="Optionaler Tipp vor dem Umdrehen"
                onChange={(e) => setEditHint(e.target.value)}
              />
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
