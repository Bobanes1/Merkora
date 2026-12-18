import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCards, IconClose, IconPause, IconPlay } from './Icons';
import { useFocusTrap } from './useFocusTrap';
import { extractContextSentence, splitOrp, tokenizeForRsvp, wordDelayMs } from '../lib/rsvp';
import { addCards, addDeck, useData, type Deck } from '../lib/store';
import { notify } from '../lib/undo';

/** Focused Word-by-Word RSVP Speed-Reader overlay exclusively for saved PDF & Word documents. */
export function RsvpOverlay({
  fileId,
  fileName,
  text,
  pageHint,
  courseId,
  deck,
  onClose,
}: {
  fileId: string;
  fileName: string;
  text: string;
  pageHint?: number;
  courseId?: string;
  deck?: Deck;
  onClose: () => void;
}) {
  const data = useData();
  const tokens = useMemo(() => tokenizeForRsvp(text), [text]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [wpm, setWpm] = useState(320);

  // Quick flashcard capture
  const resolvedCourseId = courseId ?? deck?.courseId;
  const courseDecks = resolvedCourseId
    ? data.decks.filter((d) => d.courseId === resolvedCourseId && !d.archived)
    : data.decks.filter((d) => !d.archived);
  const [saveOpen, setSaveOpen] = useState(false);
  const [targetDeckId, setTargetDeckId] = useState(() => deck?.id ?? courseDecks[0]?.id ?? '');
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(
    dialogRef,
    true,
    () => {
      if (saveOpen) setSaveOpen(false);
      else onClose();
    },
    {
      capture: true,
      isTop: () => !document.querySelector('.modal-backdrop, .mk-select-menu'),
    },
  );

  useEffect(() => {
    if (!playing || tokens.length === 0) return;
    if (idx >= tokens.length - 1) {
      setPlaying(false);
      return;
    }
    const ms = wordDelayMs(tokens[idx], wpm);
    const timer = window.setTimeout(() => {
      setIdx((i) => Math.min(tokens.length - 1, i + 1));
    }, ms);
    return () => window.clearTimeout(timer);
  }, [playing, idx, wpm, tokens]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (saveOpen) return;
      if (e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, input, textarea, select, [role="button"]')) return;
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIdx((i) => Math.max(0, i - 10));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIdx((i) => Math.min(Math.max(0, tokens.length - 1), i + 10));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setWpm((w) => Math.min(700, w + 25));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setWpm((w) => Math.max(150, w - 25));
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [tokens.length, saveOpen]);

  const word = tokens[idx] ?? '';
  const { before, pivot, after } = splitOrp(word);
  const pct = tokens.length > 1 ? Math.round((idx / (tokens.length - 1)) * 100) : 100;
  const remainingSec = Math.ceil((Math.max(0, tokens.length - idx) / Math.max(150, wpm)) * 60);
  const remainingFmt = remainingSec < 60 ? `${remainingSec}s` : `${Math.floor(remainingSec / 60)}m ${remainingSec % 60}s`;

  const openSaveSnippet = () => {
    setPlaying(false);
    setCardFront('');
    setCardBack(extractContextSentence(tokens, idx));
    setSaveOpen(true);
  };

  const commitCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardFront.trim() || !cardBack.trim()) return;
    let did = targetDeckId || courseDecks[0]?.id;
    if (!did && resolvedCourseId) {
      did = addDeck(resolvedCourseId, fileName.replace(/\.[^.]+$/, '')).id;
    }
    if (!did) return;
    addCards(did, [
      {
        front: cardFront.trim(),
        back: cardBack.trim(),
        sourceRef: {
          fileId,
          fileName,
          page: pageHint ?? 1,
          excerpt: cardBack.trim().slice(0, 140),
        },
      },
    ]);
    setSaveOpen(false);
    notify('Stelle als Lernkarte gespeichert.');
  };

  return (
    <div ref={dialogRef} tabIndex={-1} className="rsvp-overlay" role="dialog" aria-modal="true" aria-label={`RSVP-Lesemodus: ${fileName}`}>
      <div className="rsvp-card">
        <header className="rsvp-head">
          <div>
            <b>RSVP-Lesemodus</b>
            <small className="muted"> · {fileName}</small>
          </div>
          <button type="button" className="icon-btn" aria-label="RSVP schließen" onClick={onClose}>
            <IconClose size={18} />
          </button>
        </header>

        {tokens.length === 0 ? (
          <p className="muted" style={{ padding: 20, textAlign: 'center' }}>
            In diesem Dokument wurde kein lesbarer Text für den RSVP-Modus gefunden.
          </p>
        ) : (
          <>
            <div
              className="rsvp-stage"
              role="button"
              tabIndex={0}
              aria-label={playing ? 'RSVP-Wiedergabe pausieren' : 'RSVP-Wiedergabe starten'}
              aria-pressed={playing}
              onClick={() => setPlaying((p) => !p)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPlaying((p) => !p);
                }
              }}
              title="Klicken oder Leertaste für Start/Pause"
            >
              <div className="rsvp-reticle" aria-hidden="true" />
              <div className="rsvp-word" aria-live="off">
                <span className="rsvp-before">{before}</span>
                <span className="rsvp-pivot">{pivot}</span>
                <span className="rsvp-after">{after}</span>
              </div>
              <div className="rsvp-reticle" aria-hidden="true" />
            </div>

            <div className="rsvp-controls">
              <button type="button" className="btn ghost sm" onClick={() => setIdx((i) => Math.max(0, i - 10))}>
                −10
              </button>
              <button type="button" className="btn primary" onClick={() => setPlaying((p) => !p)}>
                {playing ? <IconPause size={16} /> : <IconPlay size={16} />} {playing ? 'Pause' : 'Start'}
              </button>
              <button type="button" className="btn ghost sm" onClick={() => setIdx((i) => Math.min(tokens.length - 1, i + 10))}>
                +10
              </button>
              <button type="button" className="btn outline sm" onClick={openSaveSnippet}>
                <IconCards size={14} /> Stelle als Karte sichern
              </button>
            </div>

            <div className="rsvp-sliders">
              <label className="rsvp-wpm">
                <span>Tempo: <b>{wpm} WPM</b></span>
                <input type="range" min={150} max={700} step={10} value={wpm} onChange={(e) => setWpm(Number(e.target.value))} />
              </label>
              <label className="rsvp-progress">
                <span>Wort {idx + 1} / {tokens.length} ({pct} %) · Rest ca. {remainingFmt}</span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, tokens.length - 1)}
                  value={idx}
                  onChange={(e) => setIdx(Number(e.target.value))}
                />
              </label>
            </div>

            <p className="muted small" style={{ textAlign: 'center', margin: 0 }}>
              Tasten: <kbd>Leertaste</kbd> Start/Pause · <kbd>←</kbd>/<kbd>→</kbd> ±10 Wörter · <kbd>↑</kbd>/<kbd>↓</kbd> Tempo · <kbd>Esc</kbd> Schließen
            </p>
          </>
        )}

        {saveOpen && (
          <form className="rsvp-save-box" onSubmit={commitCard}>
            <b>Stelle als Lernkarte sichern</b>
            {courseDecks.length > 0 && (
              <select className="input sm" value={targetDeckId} onChange={(e) => setTargetDeckId(e.target.value)}>
                {courseDecks.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            )}
            <input
              className="input sm"
              placeholder="Frage / Begriff zu diesem Satz …"
              value={cardFront}
              onChange={(e) => setCardFront(e.target.value)}
              autoFocus
            />
            <textarea className="input sm" rows={3} value={cardBack} onChange={(e) => setCardBack(e.target.value)} />
            <div className="row-gap">
              <button type="submit" className="btn primary sm" disabled={!cardFront.trim() || !cardBack.trim()}>
                Speichern
              </button>
              <button type="button" className="btn ghost sm" onClick={() => setSaveOpen(false)}>
                Abbrechen
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
