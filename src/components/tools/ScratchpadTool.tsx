import { useCallback, useEffect, useRef, useState } from 'react';
import { addCards, addTodo, setScratchNotes, useStore, type ScratchNote } from '../../lib/store';
import { CreateWithAI } from '../CreateWithAI';
import { Markdown } from '../Markdown';
import { IconCheck, IconCopy, IconDownload, IconEye, IconPlus, IconSparkle, IconTrash } from '../Icons';

type ViewMode = 'write' | 'split' | 'preview';

const LEGACY_STORE_KEY = 'merkora.scratchpad.v1';
const EMPTY_NOTES: ScratchNote[] = [];
const FALLBACK_NOTE: ScratchNote = { id: 'n1', title: 'Schmierzettel', body: '', updatedAt: 0 };
const OPEN_CHECKLIST_RE = /^[ \t]*[-*]\s+\[\s\]\s+(.+)$/gm;

function readLegacyNotes(): ScratchNote[] | null {
  try {
    const raw = JSON.parse(localStorage.getItem(LEGACY_STORE_KEY) ?? 'null') as ScratchNote[] | null;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw.map((n, idx) => ({
        id: n.id || `legacy_${idx}`,
        title: typeof n.title === 'string' ? n.title : 'Schmierzettel',
        body: typeof n.body === 'string' ? n.body : '',
        ...(n.courseId ? { courseId: n.courseId } : {}),
        updatedAt: typeof n.updatedAt === 'number' ? n.updatedAt : Date.now(),
      }));
    }
  } catch {
    /* ignore legacy parse errors */
  }
  return null;
}

/**
 * Markdown + LaTeX scratchpad for Merkora Tools (with live Split-View studio) & floating popup window.
 * Stored in the central Merkora store (sync & backup safe), supports course links, checklist → to-do conversion,
 * `.md` export, live preview, clipboard copy, and 1-click saving as a flashcard into any deck.
 */
export function ScratchpadTool({ compact = false }: { compact?: boolean }) {
  const decks = useStore((s) => s.data.decks);
  const courses = useStore((s) => s.data.courses);
  const storeNotes = useStore((s) => s.data.scratchNotes ?? EMPTY_NOTES);

  // One-time migration from legacy localStorage to synced store
  useEffect(() => {
    if (storeNotes.length > 0) return;
    const migrated = readLegacyNotes();
    if (migrated?.length) {
      setScratchNotes(migrated);
      try {
        localStorage.removeItem(LEGACY_STORE_KEY);
      } catch {
        /* ignore */
      }
    } else {
      setScratchNotes([{ id: 'n1', title: 'Schmierzettel', body: '', updatedAt: Date.now() }]);
    }
  }, [storeNotes.length]);

  const notes = storeNotes.length ? storeNotes : [FALLBACK_NOTE];
  const [activeId, setActiveId] = useState<string>(() => notes[0]?.id ?? 'n1');
  const [viewMode, setViewMode] = useState<ViewMode>(compact ? 'write' : 'split');
  const [deckId, setDeckId] = useState<string>(() => decks[0]?.id ?? '');
  const [savedMsg, setSavedMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [aiCardsOpen, setAiCardsOpen] = useState(false);

  const active = notes.find((n) => n.id === activeId) ?? notes[0];
  const [draftTitle, setDraftTitle] = useState(active.title);
  const [draftBody, setDraftBody] = useState(active.body);
  const draftRef = useRef({ id: active.id, title: active.title, body: active.body, dirty: false });
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const patchById = useCallback((id: string, upd: Partial<ScratchNote>) => {
    setScratchNotes((list) => {
      const base = list.length ? list : [{ ...FALLBACK_NOTE, updatedAt: Date.now() }];
      return base.map((n) => (n.id === id ? { ...n, ...upd, updatedAt: Date.now() } : n));
    });
  }, []);

  const flushDraft = useCallback(() => {
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    const cur = draftRef.current;
    if (!cur.dirty) return;
    cur.dirty = false;
    patchById(cur.id, { title: cur.title, body: cur.body });
  }, [patchById]);

  const scheduleFlush = useCallback(() => {
    if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
    flushTimerRef.current = setTimeout(() => {
      flushDraft();
    }, 350);
  }, [flushDraft]);

  // Sync draft when switching notes or when external store changes arrive while idle
  useEffect(() => {
    if (draftRef.current.id !== active.id) {
      if (draftRef.current.dirty) flushDraft();
      draftRef.current = { id: active.id, title: active.title, body: active.body, dirty: false };
      setDraftTitle(active.title);
      setDraftBody(active.body);
    } else if (!draftRef.current.dirty) {
      if (draftRef.current.title !== active.title) {
        draftRef.current.title = active.title;
        setDraftTitle(active.title);
      }
      if (draftRef.current.body !== active.body) {
        draftRef.current.body = active.body;
        setDraftBody(active.body);
      }
    }
  }, [active.id, active.title, active.body, flushDraft]);

  // Flush pending edits on unmount
  useEffect(() => () => flushDraft(), [flushDraft]);

  const patch = (upd: Partial<ScratchNote>) => patchById(active.id, upd);

  const updateTitle = (title: string) => {
    setDraftTitle(title);
    draftRef.current = { ...draftRef.current, id: active.id, title, dirty: true };
    scheduleFlush();
  };

  const updateBody = (body: string) => {
    setDraftBody(body);
    draftRef.current = { ...draftRef.current, id: active.id, body, dirty: true };
    scheduleFlush();
  };

  const selectNote = (id: string) => {
    if (id === active.id) return;
    flushDraft();
    setActiveId(id);
  };

  const addNote = () => {
    flushDraft();
    const n: ScratchNote = {
      id: 'n_' + Math.random().toString(36).slice(2, 8),
      title: `Notiz ${notes.length + 1}`,
      body: '',
      updatedAt: Date.now(),
    };
    setScratchNotes((list) => [n, ...list]);
    setActiveId(n.id);
    if (viewMode === 'preview') setViewMode(compact ? 'write' : 'split');
  };

  const removeNote = (id: string) => {
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    if (notes.length <= 1) {
      draftRef.current = { id: active.id, title: 'Schmierzettel', body: '', dirty: false };
      setDraftTitle('Schmierzettel');
      setDraftBody('');
      patch({ body: '', title: 'Schmierzettel', courseId: undefined });
      return;
    }
    if (draftRef.current.id === id) draftRef.current.dirty = false;
    else flushDraft();
    const rest = notes.filter((n) => n.id !== id);
    setScratchNotes(rest, [id]);
    if (activeId === id) setActiveId(rest[0].id);
  };

  const insert = (snippet: string) => {
    const nextBody = draftBody ? `${draftBody}\n${snippet}` : snippet;
    setDraftBody(nextBody);
    draftRef.current = { ...draftRef.current, id: active.id, body: nextBody, dirty: false };
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    patch({ title: draftTitle, body: nextBody });
    if (viewMode === 'preview') setViewMode(compact ? 'write' : 'split');
  };

  const copyBody = async () => {
    if (!draftBody.trim()) return;
    try {
      await navigator.clipboard.writeText(draftBody);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  const exportMarkdown = () => {
    if (!draftBody.trim()) return;
    const rawName = (draftTitle || 'notiz')
      .toLowerCase()
      .replace(/[^a-z0-9äöüß_-]+/gi, '-')
      .replace(/^-+|-+$/g, '');
    const fileName = `${rawName || 'notiz'}.md`;
    const md = draftTitle.trim() ? `# ${draftTitle.trim()}\n\n${draftBody}` : draftBody;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const uncheckedLines = Array.from(draftBody.matchAll(OPEN_CHECKLIST_RE)).map((m) => m[1].trim()).filter(Boolean);

  const checklistToTodos = () => {
    if (!uncheckedLines.length) return;
    uncheckedLines.forEach((text) => {
      addTodo({ text, ...(active.courseId ? { courseId: active.courseId } : {}) });
    });
    const nextBody = draftBody.replace(/^([ \t]*[-*]\s+)\[\s\](\s+.+)$/gm, '$1[x]$2');
    setDraftBody(nextBody);
    draftRef.current = { ...draftRef.current, id: active.id, body: nextBody, dirty: false };
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    patch({ title: draftTitle, body: nextBody });
    setSavedMsg(`${uncheckedLines.length} ${uncheckedLines.length === 1 ? 'Aufgabe' : 'Aufgaben'} in To-dos übernommen!`);
    setTimeout(() => setSavedMsg(''), 2800);
  };

  const saveAsCard = () => {
    const targetDeck = deckId || decks[0]?.id;
    if (!targetDeck || !draftBody.trim()) return;
    const lines = draftBody.trim().split('\n').filter(Boolean);
    const front =
      draftTitle.trim() && draftTitle !== 'Schmierzettel'
        ? draftTitle.trim()
        : lines[0].replace(/^#+\s*/, '').slice(0, 140);
    const back = draftBody.trim();
    addCards(targetDeck, [{ front, back }]);
    const dName = decks.find((d) => d.id === targetDeck)?.name ?? 'Deck';
    setSavedMsg(`Als Karte in „${dName}“ gespeichert!`);
    setTimeout(() => setSavedMsg(''), 2800);
  };

  const wordCount = draftBody.trim() ? draftBody.trim().split(/\s+/).length : 0;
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
              Markdown &amp; LaTeX-Formeln (<code>$a^2 + b^2 = c^2$</code>) – automatisch im Backup &amp; Sync gesichert.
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
          <button key={n.id} type="button" className={'chip' + (n.id === active.id ? ' on' : '')} onClick={() => selectNote(n.id)}>
            {(n.id === active.id ? draftTitle : n.title) || 'Ohne Titel'}
          </button>
        ))}
        <button type="button" className="chip" onClick={addNote} title="Neue Notiz">
          <IconPlus size={12} /> Neu
        </button>
      </div>

      <div className="scratchpad-head">
        <input
          className="input sm scratchpad-title"
          value={draftTitle}
          placeholder="Titel der Notiz …"
          onChange={(e) => updateTitle(e.target.value)}
          onBlur={flushDraft}
        />
        {!compact && courses.length > 0 && (
          <select
            className="input sm scratchpad-course"
            aria-label="Fach zuordnen"
            value={active.courseId ?? ''}
            onChange={(e) => patch({ courseId: e.target.value || undefined })}
          >
            <option value="">Ohne Fach</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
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
            {wordCount} {wordCount === 1 ? 'Wort' : 'Wörter'} · {draftBody.length} Zeichen
          </small>
        </div>
      )}

      <div className={`scratchpad-workspace${effectiveView === 'split' ? ' split' : ''}`}>
        {showEditor && (
          <textarea
            className="input scratchpad-area"
            rows={compact ? 8 : 14}
            placeholder="Hier frei mitschreiben, Nebenrechnungen notieren oder Formeln testen …"
            value={draftBody}
            onChange={(e) => updateBody(e.target.value)}
            onBlur={flushDraft}
          />
        )}
        {showPreview && (
          <div className="scratchpad-preview md">
            {draftBody.trim() ? (
              <Markdown text={draftBody} />
            ) : (
              <p className="muted small">Live-Vorschau: tippe links Markdown oder Formeln wie $E = mc^2$.</p>
            )}
          </div>
        )}
      </div>

      <div className="scratchpad-foot">
        {!compact && (
          <>
            <button type="button" className="btn ghost sm" disabled={!draftBody.trim()} onClick={copyBody}>
              {copied ? <IconCheck size={13} /> : <IconCopy size={13} />} {copied ? 'Kopiert' : 'Kopieren'}
            </button>
            <button type="button" className="btn ghost sm" disabled={!draftBody.trim()} onClick={exportMarkdown} title="Als Markdown-Datei herunterladen">
              <IconDownload size={13} /> .md
            </button>
          </>
        )}
        {uncheckedLines.length > 0 && (
          <button type="button" className="btn outline sm" onClick={checklistToTodos}>
            <IconPlus size={13} /> Checkliste → To-dos ({uncheckedLines.length})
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
            <button type="button" className="btn outline sm" disabled={!draftBody.trim()} onClick={saveAsCard}>
              <IconCheck size={13} /> Als Karte speichern
            </button>
          </>
        )}
        <button
          type="button"
          className="btn outline sm"
          disabled={!draftBody.trim()}
          title="Aus dieser Notiz mit KI mehrere Karteikarten generieren"
          onClick={() => {
            flushDraft();
            setAiCardsOpen(true);
          }}
        >
          <IconSparkle size={13} /> KI-Karten aus Notiz
        </button>
        {savedMsg && <small className="form-ok">{savedMsg}</small>}
      </div>
      {aiCardsOpen && (
        <CreateWithAI
          deckId={deckId || undefined}
          courseId={active.courseId}
          initialTitle={draftTitle.trim() && draftTitle !== 'Schmierzettel' ? draftTitle.trim() : undefined}
          initialNotes={draftBody}
          onClose={() => setAiCardsOpen(false)}
        />
      )}
    </div>
  );
}
