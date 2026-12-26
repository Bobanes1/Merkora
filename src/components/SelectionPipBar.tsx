import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { askPipSelection, hasKey } from '../lib/ai';
import { speak, stopSpeaking, useCanSpeak } from '../lib/speech';
import { addCards, useData } from '../lib/store';
import { notify } from '../lib/undo';
import { IconBulb, IconCards, IconCheck, IconClose, IconSparkle, IconSpeaker } from './Icons';
import { Markdown } from './Markdown';
import { detectReferenceHint, ReferenceDrawer, type ReferenceTab } from './ReferenceDrawer';

type PanelMode = 'bar' | 'explain' | 'example' | 'card';

type SelState = {
  text: string;
  context: string;
  x: number;
  y: number;
};

const ALLOWED_ROOT_SELECTOR = '#main-content, .fv-body, .md, .md-body, .course-note-preview, .pdf-text-layer, .sk-bite, .card-face';
const BLOCKED_SELECTOR = 'input, textarea, select, [contenteditable="true"], .sel-pip-root, .modal:not(.fv-modal)';

function isInsideEditableOrBlocked(node: Node | null): boolean {
  const el = node instanceof HTMLElement ? node : node?.parentElement;
  if (!el) return true;
  if (el.closest(BLOCKED_SELECTOR)) return true;
  return !el.closest(ALLOWED_ROOT_SELECTOR);
}

/**
 * Global floating "Markieren & Pip fragen" toolbar:
 * highlight any passage (3–450 chars) in notes, summaries, skills, PDFs or cards
 * to explain it, get an everyday example, save as a flashcard, or hear it read aloud.
 */
export function SelectionPipBar() {
  const data = useData();
  const canSpeak = useCanSpeak();
  const enabled = data.settings.selectionPipBar !== false;
  const activeDecks = data.decks.filter((d) => !d.archived);

  const [sel, setSel] = useState<SelState | null>(null);
  const [mode, setMode] = useState<PanelMode>('bar');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState('');
  const [err, setErr] = useState('');

  const [deckId, setDeckId] = useState('');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [refDrawer, setRefDrawer] = useState<{ query: string; tab: ReferenceTab } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const aiAbortRef = useRef<AbortController | null>(null);

  const abortAi = () => {
    if (aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
    }
  };

  const dismiss = () => {
    abortAi();
    setSel(null);
    setMode('bar');
    setAnswer('');
    setErr('');
    setLoading(false);
  };

  useEffect(() => () => abortAi(), []);

  useEffect(() => {
    if (!enabled) {
      dismiss();
      return;
    }

    const inspectSelection = () => {
      const s = window.getSelection();
      if (!s || s.isCollapsed || s.rangeCount === 0) return;
      if (isInsideEditableOrBlocked(s.anchorNode)) return;
      const text = s.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 3 || text.length > 450) return;
      const range = s.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;

      const anchorEl = s.anchorNode instanceof HTMLElement ? s.anchorNode : s.anchorNode?.parentElement;
      const context = (anchorEl?.closest('p, li, section, article, .sk-bite, .card-face')?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 320);

      const x = Math.max(160, Math.min(window.innerWidth - 160, rect.left + rect.width / 2));
      const y = rect.top > 72 ? rect.top - 10 : rect.bottom + 46;
      abortAi();
      setSel({ text, context, x, y });
      setMode('bar');
      setAnswer('');
      setErr('');
      setLoading(false);
    };

    const onMouseUp = (e: MouseEvent) => {
      if (rootRef.current?.contains(e.target as Node)) return;
      window.setTimeout(inspectSelection, 10);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (rootRef.current?.contains(e.target as Node)) return;
      window.setTimeout(inspectSelection, 80);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current?.contains(e.target as Node)) return;
      abortAi();
      setSel(null);
      setMode('bar');
      setAnswer('');
      setErr('');
      setLoading(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };

    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('touchend', onTouchEnd);
    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled]);

  const refHint = useMemo(() => (sel ? detectReferenceHint(sel.text) : { tab: 'law' as ReferenceTab, highlighted: false }), [sel]);

  if (!enabled && !refDrawer) return null;

  const openOfflineLookup = () => {
    if (!sel) return;
    const q = sel.text.slice(0, 120);
    const tab = refHint.tab;
    dismiss();
    setRefDrawer({ query: q, tab });
  };

  const runAi = async (kind: 'explain' | 'example') => {
    if (!sel) return;
    abortAi();
    const ac = new AbortController();
    aiAbortRef.current = ac;
    setMode(kind);
    setAnswer('');
    setErr('');
    if (!hasKey('chat')) {
      setErr('Keine KI eingerichtet – unter Einstellungen › KI kannst du einen Schlüssel hinterlegen oder ein lokales Modell aktivieren.');
      return;
    }
    setLoading(true);
    try {
      const res = await askPipSelection(sel.text, kind, sel.context);
      if (ac.signal.aborted) return;
      setAnswer(res.trim());
    } catch (e) {
      if (ac.signal.aborted) return;
      setErr((e as Error).message || 'Pip konnte gerade nicht antworten.');
    } finally {
      if (!ac.signal.aborted) setLoading(false);
    }
  };

  const openCardForm = (prefillBack?: string) => {
    if (!sel) return;
    const cleanFront = sel.text.length <= 90 ? `Was bedeutet „${sel.text}“?` : sel.text.slice(0, 90) + ' …';
    setDeckId((cur) => (cur && activeDecks.some((d) => d.id === cur) ? cur : activeDecks[0]?.id ?? ''));
    setFront(cleanFront);
    setBack(prefillBack?.trim() || sel.text);
    setMode('card');
  };

  const saveCard = () => {
    const target = deckId || activeDecks[0]?.id;
    if (!target || !front.trim() || !back.trim()) return;
    addCards(target, [{ front: front.trim(), back: back.trim() }]);
    const dName = activeDecks.find((d) => d.id === target)?.name ?? 'Deck';
    notify(`Karte in „${dName}“ gespeichert`);
    dismiss();
  };

  const popTop = sel ? Math.max(12, Math.min(window.innerHeight - 280, sel.y + 8)) : 12;
  const popLeft = sel ? Math.max(12, Math.min(window.innerWidth - 352, sel.x - 170)) : 12;

  return (
    <>
      {enabled && sel && createPortal(
    <div ref={rootRef} className="sel-pip-root" role="region" aria-label="Markieren und Pip fragen">
      {mode === 'bar' ? (
        <div
          className="sel-pip-bar"
          style={{ left: sel.x, top: sel.y }}
          onMouseDown={(e) => e.preventDefault()}
        >
          <button
            type="button"
            className={`sel-pip-btn${refHint.highlighted ? ' is-ref-hit' : ''}`}
            style={
              refHint.highlighted
                ? {
                    background: 'var(--accent-soft, rgba(99, 102, 241, 0.16))',
                    color: 'var(--accent, #4f46e5)',
                    fontWeight: 600,
                  }
                : undefined
            }
            title={
              refHint.tab === 'law'
                ? 'Offline in DE/CH/AT-Gesetzen nachschlagen (0 Token)'
                : 'Offline im 5-Sprachen-Wörterbuch nachschlagen (0 Token)'
            }
            onClick={openOfflineLookup}
          >
            📖 Nachschlagen
          </button>
          <button type="button" className="sel-pip-btn" onClick={() => void runAi('explain')}>
            <IconSparkle size={13} /> Erklären
          </button>
          <button type="button" className="sel-pip-btn" onClick={() => void runAi('example')}>
            <IconBulb size={13} /> Beispiel
          </button>
          <button type="button" className="sel-pip-btn" onClick={() => openCardForm()}>
            <IconCards size={13} /> Als Karte
          </button>
          {canSpeak && (
            <button
              type="button"
              className="sel-pip-btn"
              title="Markierten Text vorlesen"
              onClick={() => {
                stopSpeaking();
                void speak(sel.text);
              }}
            >
              <IconSpeaker size={13} /> Vorlesen
            </button>
          )}
        </div>
      ) : (
        <div className="sel-pip-pop" style={{ left: popLeft, top: popTop }}>
          <div className="sel-pip-pop-head">
            <b>
              {mode === 'explain' ? 'Pip erklärt' : mode === 'example' ? 'Alltagsbeispiel' : 'Als Karteikarte speichern'}
            </b>
            <button type="button" className="icon-btn sm" aria-label="Schließen" onClick={dismiss}>
              <IconClose size={14} />
            </button>
          </div>

          <small className="sel-pip-quote">„{sel.text.length > 120 ? sel.text.slice(0, 120) + '…' : sel.text}“</small>

          {(mode === 'explain' || mode === 'example') && (
            <div className="sel-pip-pop-body">
              {loading && <p className="muted small">Pip denkt kurz nach …</p>}
              {err && <p className="form-error small">{err}</p>}
              {answer && (
                <>
                  <Markdown text={answer} />
                  <div className="sel-pip-pop-acts">
                    {mode === 'explain' && (
                      <button type="button" className="btn ghost sm" onClick={() => void runAi('example')}>
                        <IconBulb size={13} /> Beispiel dazu
                      </button>
                    )}
                    <button type="button" className="btn outline sm" onClick={() => openCardForm(answer)}>
                      <IconCards size={13} /> Als Karte merken
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {mode === 'card' && (
            <div className="sel-pip-pop-body">
              {activeDecks.length > 0 ? (
                <>
                  <select className="input sm" value={deckId || activeDecks[0].id} onChange={(e) => setDeckId(e.target.value)} aria-label="Ziel-Deck">
                    {activeDecks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <input
                    className="input sm"
                    value={front}
                    onChange={(e) => setFront(e.target.value)}
                    placeholder="Vorderseite (Frage) …"
                  />
                  <textarea
                    className="input sm"
                    rows={3}
                    value={back}
                    onChange={(e) => setBack(e.target.value)}
                    placeholder="Rückseite (Antwort) …"
                  />
                  <div className="sel-pip-pop-acts">
                    <button type="button" className="btn ghost sm" onClick={dismiss}>
                      Abbrechen
                    </button>
                    <button type="button" className="btn primary sm" disabled={!front.trim() || !back.trim()} onClick={saveCard}>
                      <IconCheck size={13} /> Speichern
                    </button>
                  </div>
                </>
              ) : (
                <p className="muted small">Lege zuerst ein Deck an, um daraus direkt Karten zu speichern.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>,
    document.body,
      )}
      {refDrawer && (
        <ReferenceDrawer
          open
          initialTab={refDrawer.tab}
          initialQuery={refDrawer.query}
          onClose={() => setRefDrawer(null)}
        />
      )}
    </>
  );
}
