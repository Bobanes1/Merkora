import { useEffect, useRef, useState } from 'react';
import { addCards, useStore } from '../../lib/store';
import { Markdown } from '../Markdown';
import { IconCheck, IconCopy, IconEye, IconPlus, IconTrash } from '../Icons';

type Note = { id: string; title: string; body: string; updatedAt: number };
type ViewMode = 'write' | 'split' | 'preview';

const STORE_KEY = 'merkora.scratchpad.v1';
const SCRATCH_WIN_ID = Math.random().toString(36).slice(2, 10);
const scratchChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('merkora-scratchpad-v1') : null;

function loadNotes(): Note[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as Note[] | null;
    if (Array.isArray(raw) && raw.length) return raw;
  } catch {
    /* default below */
  }
  return [{ id: 'n1', title: 'Schmierzettel', body: '', updatedAt: Date.now() }];
}

/**
 * Markdown + LaTeX scratchpad for Merkora Tools (with live Split-View studio) & floating popup window.
 * Supports multiple notes, live preview, clipboard copy, and 1-click saving as a flashcard into any deck.
 */
export function ScratchpadTool({ compact = false }: { compact?: boolean }) {
  const decks = useStore((s) => s.data.decks);
  const [notes, setNotes] = useState<Note[]>(loadNotes);
  const [activeId, setActiveId] = useState<string>(() => notes[0]?.id ?? 'n1');
  const [viewMode, setViewMode] = useState<ViewMode>(compact ? 'write' : 'split');
  const [deckId, setDeckId] = useState<string>(() => decks[0]?.id ?? '');
  const [savedMsg, setSavedMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const fromRemoteRef = useRef(false);

  useEffect(() => {
    if (fromRemoteRef.current) {
      fromRemoteRef.current = false;
      return;
    }
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(notes));
    } catch {
      /* ignore */
    }
    try {
      scratchChannel?.postMessage({ sender: SCRATCH_WIN_ID, notes });
    } catch {
      /* ignore */
    }
  }, [notes]);

  useEffect(() => {
    const onBc = (ev: MessageEvent) => {
      const msg = ev.data as { sender?: string; notes?: Note[] } | null;
      if (!msg || msg.sender === SCRATCH_WIN_ID || !Array.isArray(msg.notes) || !msg.notes.length) return;
      fromRemoteRef.current = true;
      setNotes(msg.notes);
    };
    const onStorage = (ev: StorageEvent) => {
      if (ev.key !== STORE_KEY || !ev.newValue) return;
      try {
        const parsed = JSON.parse(ev.newValue) as Note[] | null;
        if (Array.isArray(parsed) && parsed.length) {
          fromRemoteRef.current = true;
          setNotes(parsed);
        }
      } catch {
        /* ignore */
      }
    };
    scratchChannel?.addEventListener('message', onBc);
    window.addEventListener('storage', onStorage);
    return () => {
      scratchChannel?.removeEventListener('message', onBc);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const active = notes.find((n) => n.id === activeId) ?? notes[0];
  const patch = (upd: Partial<Note>) =>
    setNotes((list) => list.map((n) => (n.id === active.id ? { ...n, ...upd, updatedAt: Date.now() } : n)));

  const addNote = () => {
    const n: Note = {
      id: 'n_' + Math.random().toString(36).slice(2, 8),
      title: `Notiz ${notes.length + 1}`,
      body: '',
      updatedAt: Date.now(),
    };
    setNotes((list) => [n, ...list]);
    setActiveId(n.id);
    if (viewMode === 'preview') setViewMode(compact ? 'write' : 'split');
  };

  const removeNote = (id: string) => {
    if (notes.length <= 1) {
      patch({ body: '', title: 'Schmierzettel' });
      return;
    }
    const rest = notes.filter((n) => n.id !== id);
    setNotes(rest);
    if (activeId === id) setActiveId(rest[0].id);
  };

  const insert = (snippet: string) => {
    patch({ body: active.body ? `${active.body}\n${snippet}` : snippet });
    if (viewMode === 'preview') setViewMode(compact ? 'write' : 'split');
  };

  const copyBody = async () => {
    if (!active.body.trim()) return;
    try {
      await navigator.clipboard.writeText(active.body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  const saveAsCard = () => {
    const targetDeck = deckId || decks[0]?.id;
    if (!targetDeck || !active.body.trim()) return;
    const lines = active.body.trim().split('\n').filter(Boolean);
    const front =
      active.title.trim() && active.title !== 'Schmierzettel'
        ? active.title.trim()
        : lines[0].replace(/^#+\s*/, '').slice(0, 140);
    const back = active.body.trim();
    addCards(targetDeck, [{ front, back }]);
    const dName = decks.find((d) => d.id === targetDeck)?.name ?? 'Deck';
    setSavedMsg(`Als Karte in „${dName}“ gespeichert!`);
    setTimeout(() => setSavedMsg(''), 2800);
  };

  const wordCount = active.body.trim() ? active.body.trim().split(/\s+/).length : 0;
  const effectiveView: ViewMode = compact && viewMode === 'split' ? 'write' : viewMode;
  const showEditor = effectiveView === 'write' || effectiveView === 'split';
  const showPreview = effectiveView === 'preview' || effectiveView === 'split';

  return (
    <div className={`scratchpad ${compact ? 'compact' : ''}`}>
      {!compact && (
        <div className="panel-head">
          <div>
            <h2>Schmierzettel &amp; Notizblock</h2>
            <p className="muted small">
              Markdown &amp; LaTeX-Formeln (<code>$a^2 + b^2 = c^2$</code>) mit Live-Vorschau schreiben oder direkt als Karteikarte sichern.
            </p>
          </div>
          <div className="seg compact" role="tablist" aria-label="Notiz-Ansicht">
            <button type="button" role="tab" aria-selected={effectiveView === 'write'} className={effectiveView === 'write' ? 'on' : ''} onClick={() => setViewMode('write')}>
              Schreiben
            </button>
            <button type="button" role="tab" aria-selected={effectiveView === 'split'} className={effectiveView === 'split' ? 'on' : ''} onClick={() => setViewMode('split')}>
              Split
            </button>
            <button type="button" role="tab" aria-selected={effectiveView === 'preview'} className={effectiveView === 'preview' ? 'on' : ''} onClick={() => setViewMode('preview')}>
              Vorschau
            </button>
          </div>
        </div>
      )}

      <div className="scratchpad-tabs">
        {notes.map((n) => (
          <button key={n.id} type="button" className={'chip' + (n.id === active.id ? ' on' : '')} onClick={() => setActiveId(n.id)}>
            {n.title || 'Ohne Titel'}
          </button>
        ))}
        <button type="button" className="chip" onClick={addNote} title="Neue Notiz">
          <IconPlus size={12} /> Neu
        </button>
      </div>

      <div className="scratchpad-head">
        <input
          className="input sm scratchpad-title"
          value={active.title}
          placeholder="Titel der Notiz …"
          onChange={(e) => patch({ title: e.target.value })}
        />
        {compact && (
          <button
            type="button"
            className={'btn sm ' + (effectiveView === 'preview' ? 'primary' : 'ghost')}
            onClick={() => setViewMode(effectiveView === 'preview' ? 'write' : 'preview')}
            title="Markdown & Formeln anzeigen"
          >
            <IconEye size={14} />
          </button>
        )}
        <button type="button" className="icon-btn sm" onClick={() => removeNote(active.id)} title="Notiz löschen" aria-label="Notiz löschen">
          <IconTrash size={14} />
        </button>
      </div>

      {!compact && showEditor && (
        <div className="scratchpad-toolbar">
          <div className="chips">
            <button type="button" className="chip" onClick={() => insert('**Merksatz:** ')}>+ Merksatz</button>
            <button type="button" className="chip" onClick={() => insert('$$a^2 + b^2 = c^2$$')}>+ Formel</button>
            <button type="button" className="chip" onClick={() => insert('- [ ] ')}>+ Checkliste</button>
            <button type="button" className="chip" onClick={() => insert('```\n\n```')}>+ Code</button>
          </div>
          <small className="muted scratchpad-stats">
            {wordCount} {wordCount === 1 ? 'Wort' : 'Wörter'} · {active.body.length} Zeichen
          </small>
        </div>
      )}

      <div className={`scratchpad-workspace${effectiveView === 'split' ? ' split' : ''}`}>
        {showEditor && (
          <textarea
            className="input scratchpad-area"
            rows={compact ? 8 : 14}
            placeholder="Hier frei mitschreiben, Nebenrechnungen notieren oder Formeln testen …"
            value={active.body}
            onChange={(e) => patch({ body: e.target.value })}
          />
        )}
        {showPreview && (
          <div className="scratchpad-preview md">
            {active.body.trim() ? (
              <Markdown text={active.body} />
            ) : (
              <p className="muted small">Live-Vorschau: tippe links Markdown oder Formeln wie $E = mc^2$.</p>
            )}
          </div>
        )}
      </div>

      <div className="scratchpad-foot">
        {!compact && (
          <button type="button" className="btn ghost sm" disabled={!active.body.trim()} onClick={copyBody}>
            {copied ? <IconCheck size={13} /> : <IconCopy size={13} />} {copied ? 'Kopiert' : 'Kopieren'}
          </button>
        )}
        {decks.length > 0 && (
          <>
            <select className="input sm" aria-label="Ziel-Deck" value={deckId || decks[0]?.id || ''} onChange={(e) => setDeckId(e.target.value)}>
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <button type="button" className="btn outline sm" disabled={!active.body.trim()} onClick={saveAsCard}>
              <IconCheck size={13} /> Als Karte speichern
            </button>
          </>
        )}
        {savedMsg && <small className="form-ok">{savedMsg}</small>}
      </div>
    </div>
  );
}
