import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildDocxBytes } from '../../lib/docxExport';
import { addCards, addCourseNote, addTodo, setScratchNotes, useStore, type ScratchNote } from '../../lib/store';
import {
  analyzeWriting,
  WRITING_TEMPLATES,
  type SentenceAnalysis,
  type WritingLang,
  type WritingTemplate,
} from '../../lib/writingAnalyzer';
import { CreateWithAI } from '../CreateWithAI';
import { Markdown } from '../Markdown';
import { SaveCardButton } from '../SaveCardButton';
import {
  IconCheck,
  IconCopy,
  IconDoc,
  IconDownload,
  IconEdit,
  IconEye,
  IconNote,
  IconPlus,
  IconSparkle,
  IconTrash,
} from '../Icons';

type ViewMode = 'write' | 'split' | 'preview';
type ToolMode = 'notes' | 'writing';
type WritingViewMode = 'edit' | 'heatmap';

const WORKSHOP_STYLES = `
.ws-mode-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.ws-templates {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ws-tpl-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.ws-confirm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border-radius: var(--r-md);
  border: 1px solid color-mix(in srgb, var(--primary) 40%, var(--line));
  background: color-mix(in srgb, var(--primary) 8%, var(--surface));
  font-size: 13px;
}
.ws-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface-2);
}
.ws-goal-box {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 200px;
}
.ws-goal-bar {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ink) 10%, var(--surface));
  overflow: hidden;
  min-width: 72px;
}
.ws-goal-bar > i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--primary);
  transition: width 0.25s ease, background 0.25s ease;
}
.ws-goal-bar.reached > i {
  background: var(--ok);
}
.ws-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(260px, 1fr);
  gap: 14px;
  align-items: start;
}
.ws-editor-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.ws-editor-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ws-heatmap-box {
  min-height: 300px;
  padding: 16px 18px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface);
  font-size: 14.5px;
  line-height: 1.85;
  color: var(--ink);
  white-space: pre-wrap;
  word-break: break-word;
}
.ws-sent {
  border-radius: 4px;
  padding: 1px 2px;
  transition: background 0.14s ease;
}
.ws-sent.len-short { background: transparent; }
.ws-sent.len-medium { background: color-mix(in srgb, var(--ok) 11%, transparent); }
.ws-sent.len-long { background: color-mix(in srgb, #f59e0b 20%, transparent); }
.ws-sent.len-veryLong { background: color-mix(in srgb, var(--danger) 20%, transparent); }
.ws-hl-passive {
  background: color-mix(in srgb, #7c3aed 22%, transparent);
  border-bottom: 2px solid #7c3aed;
  border-radius: 3px;
  padding: 0 2px;
  font-weight: 600;
}
.ws-hl-filler {
  background: color-mix(in srgb, #0284c7 20%, transparent);
  border-bottom: 2px dotted #0284c7;
  border-radius: 3px;
  padding: 0 2px;
}
.ws-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 11.5px;
  color: var(--muted);
}
.ws-legend-dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 3px;
  margin-right: 4px;
  vertical-align: middle;
}
.ws-sidebar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface-2);
}
.ws-kpis {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.ws-kpi {
  padding: 9px 10px;
  border-radius: var(--r-sm);
  background: var(--surface);
  border: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ws-kpi-val {
  font-size: 17px;
  font-weight: 750;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}
.ws-kpi-lbl {
  font-size: 11px;
  color: var(--muted);
}
.ws-flesch-easy { color: var(--ok-ink, var(--ok)); }
.ws-flesch-medium { color: var(--warn-ink, #b45309); }
.ws-flesch-hard { color: var(--bad-ink, var(--danger)); }
.ws-sec-title {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.ws-dist-bar {
  display: flex;
  height: 9px;
  border-radius: 999px;
  overflow: hidden;
  background: color-mix(in srgb, var(--ink) 8%, var(--surface));
  gap: 1px;
}
.ws-dist-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px;
  margin-top: 5px;
  font-size: 11px;
  color: var(--muted);
}
.ws-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.ws-mini-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: var(--r-full);
  background: var(--surface);
  border: 1px solid var(--line);
  font-size: 11.5px;
  color: var(--ink);
}
.ws-tips {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ws-tip {
  padding: 8px 10px;
  border-radius: var(--r-sm);
  background: var(--surface);
  border-left: 3px solid var(--primary);
  font-size: 12px;
  line-height: 1.42;
}
.ws-tip.ok { border-left-color: var(--ok); }
.ws-tip.warn { border-left-color: #d97706; }
.ws-tip b { display: block; color: var(--ink); margin-bottom: 2px; }
@media (max-width: 960px) {
  .ws-grid {
    grid-template-columns: 1fr;
  }
}
`;

const escHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Lightweight Markdown-to-HTML converter for clean `.docx` export via `buildDocxBytes`. */
function markdownToDocxHtml(md: string): string {
  const inline = (line: string) =>
    escHtml(line)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');

  const lines = md.split(/\r?\n/);
  const blocks: string[] = [];
  for (const raw of lines) {
    const t = raw.trim();
    if (!t) continue;
    const h = t.match(/^(#{1,3})\s+(.+)$/);
    if (h) {
      const level = h[1].length;
      blocks.push(`<h${level}>${inline(h[2])}</h${level}>`);
    } else if (/^[-*+]\s+(.+)$/.test(t)) {
      blocks.push(`<li>${inline(t.replace(/^[-*+]\s+/, ''))}</li>`);
    } else {
      blocks.push(`<p>${inline(t)}</p>`);
    }
  }
  return blocks.join('');
}

/** Renders a single sentence with optional passive & filler inline highlights. */
function renderHighlightedSentence(
  sent: SentenceAnalysis,
  showPassive: boolean,
  showFillers: boolean,
) {
  const marks: { start: number; end: number; kind: 'passive' | 'filler' }[] = [];
  if (showPassive) {
    for (const m of sent.passiveMatches) {
      marks.push({ start: m.start - sent.start, end: m.end - sent.start, kind: 'passive' });
    }
  }
  if (showFillers) {
    for (const m of sent.fillerMatches) {
      marks.push({ start: m.start - sent.start, end: m.end - sent.start, kind: 'filler' });
    }
  }
  if (!marks.length) return sent.text;

  marks.sort((a, b) => a.start - b.start || (a.kind === 'passive' ? -1 : 1));
  const nodes: JSX.Element[] = [];
  let cursor = 0;
  let k = 0;

  for (const m of marks) {
    if (m.start < cursor) continue;
    if (m.start > cursor) {
      nodes.push(<Fragment key={`t_${k++}`}>{sent.text.slice(cursor, m.start)}</Fragment>);
    }
    const piece = sent.text.slice(m.start, m.end);
    nodes.push(
      <mark
        key={`m_${k++}`}
        className={m.kind === 'passive' ? 'ws-hl-passive' : 'ws-hl-filler'}
        title={m.kind === 'passive' ? 'Passiv-Konstruktion' : 'Füllwort'}
      >
        {piece}
      </mark>,
    );
    cursor = m.end;
  }

  if (cursor < sent.text.length) {
    nodes.push(<Fragment key={`t_${k++}`}>{sent.text.slice(cursor)}</Fragment>);
  }
  return nodes;
}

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
  const [toolMode, setToolMode] = useState<ToolMode>('notes');
  const [activeId, setActiveId] = useState<string>(() => notes[0]?.id ?? 'n1');
  const [viewMode, setViewMode] = useState<ViewMode>(compact ? 'write' : 'split');
  const [deckId, setDeckId] = useState<string>(() => decks[0]?.id ?? '');
  const [savedMsg, setSavedMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [aiCardsOpen, setAiCardsOpen] = useState(false);

  // TOOL-05: Writing & Essay Workshop state
  const [writingLang, setWritingLang] = useState<WritingLang>('de');
  const [writingView, setWritingView] = useState<WritingViewMode>('edit');
  const [wordGoal, setWordGoal] = useState<number>(0);
  const [showLenHeatmap, setShowLenHeatmap] = useState(true);
  const [showPassiveHl, setShowPassiveHl] = useState(true);
  const [showFillerHl, setShowFillerHl] = useState(true);
  const [pendingTemplate, setPendingTemplate] = useState<WritingTemplate | null>(null);
  const [selectedExcerpt, setSelectedExcerpt] = useState('');
  const [exportCourseId, setExportCourseId] = useState<string>(() => courses[0]?.id ?? '');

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

  const writingAnalysis = useMemo(
    () => (toolMode === 'writing' ? analyzeWriting(draftBody, writingLang) : null),
    [toolMode, draftBody, writingLang],
  );

  const flashMsg = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(''), 2800);
  };

  const applyTemplateNow = (tpl: WritingTemplate, mode: 'replace' | 'append') => {
    const nextBody =
      mode === 'append' && draftBody.trim() ? `${draftBody.trimEnd()}\n\n${tpl.skeleton}` : tpl.skeleton;
    const nextTitle =
      mode === 'replace' && (!draftTitle.trim() || draftTitle === 'Schmierzettel' || draftTitle.startsWith('Notiz '))
        ? tpl.title
        : draftTitle;
    setDraftTitle(nextTitle);
    setDraftBody(nextBody);
    draftRef.current = { ...draftRef.current, id: active.id, title: nextTitle, body: nextBody, dirty: false };
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    patch({ title: nextTitle, body: nextBody });
    if (wordGoal === 0) setWordGoal(tpl.suggestedWords);
    setPendingTemplate(null);
    setWritingView('edit');
  };

  const requestTemplate = (tpl: WritingTemplate) => {
    if (!draftBody.trim()) {
      applyTemplateNow(tpl, 'replace');
    } else {
      setPendingTemplate(tpl);
    }
  };

  const exportDocx = () => {
    if (!draftBody.trim()) return;
    const title = draftTitle.trim() || 'Aufsatz';
    const html = markdownToDocxHtml(draftBody);
    const bytes = buildDocxBytes(title, html);
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9äöüß_-]+/gi, '-')
        .replace(/^-+|-+$/g, '') || 'aufsatz';
    const blob = new Blob([bytes.slice().buffer], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.docx`;
    a.click();
    URL.revokeObjectURL(url);
    flashMsg(`Als „${slug}.docx“ exportiert!`);
  };

  const saveAsCourseNote = () => {
    if (!draftBody.trim()) return;
    flushDraft();
    const targetCourseId = active.courseId || exportCourseId || courses[0]?.id;
    const title = draftTitle.trim() || 'Aufsatz-Entwurf';
    if (targetCourseId) {
      addCourseNote(targetCourseId, {
        title,
        mode: 'markdown',
        body: draftBody.trim(),
        tags: ['Schreib-Werkstatt'],
      });
      const cname = courses.find((c) => c.id === targetCourseId)?.name ?? 'Fach';
      flashMsg(`Als Kurs-Notiz in „${cname}“ gespeichert!`);
      return;
    }
    const created: ScratchNote = {
      id: 'n_' + Math.random().toString(36).slice(2, 8),
      title,
      body: draftBody.trim(),
      updatedAt: Date.now(),
    };
    setScratchNotes((list) => [created, ...list]);
    flashMsg('Als eigene Notiz gesichert!');
  };

  const captureTextareaSelection = (el: HTMLTextAreaElement) => {
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    if (end > start) {
      setSelectedExcerpt(el.value.slice(start, end).trim());
    } else {
      setSelectedExcerpt('');
    }
  };

  const capturePreviewSelection = () => {
    const sel = window.getSelection?.()?.toString().trim() ?? '';
    setSelectedExcerpt(sel);
  };

  const renderHeatmapContent = () => {
    if (!writingAnalysis || !draftBody.trim()) {
      return (
        <p className="muted small">
          Schreibe im Editor oder lade ein Struktur-Gerüst, um Satzlängen, Passiv und Füllwörter farbig einzublenden.
        </p>
      );
    }
    const nodes: JSX.Element[] = [];
    let cursor = 0;
    for (const sent of writingAnalysis.sentences) {
      if (sent.start > cursor) {
        nodes.push(<Fragment key={`gap_${sent.index}`}>{draftBody.slice(cursor, sent.start)}</Fragment>);
      }
      const lenCls = showLenHeatmap ? `len-${sent.lengthClass}` : '';
      const tipParts = [`${sent.wordCount} ${sent.wordCount === 1 ? 'Wort' : 'Wörter'}`];
      if (sent.hasPassive) tipParts.push('Passiv');
      if (sent.fillerMatches.length) tipParts.push(`${sent.fillerMatches.length} Füllwort(e)`);
      nodes.push(
        <span
          key={`s_${sent.index}`}
          className={`ws-sent ${lenCls}`}
          title={tipParts.join(' · ')}
        >
          {renderHighlightedSentence(sent, showPassiveHl, showFillerHl)}
        </span>,
      );
      cursor = sent.end;
    }
    if (cursor < draftBody.length) {
      nodes.push(<Fragment key="gap_end">{draftBody.slice(cursor)}</Fragment>);
    }
    return nodes;
  };

  const quoteFront = selectedExcerpt
    ? `Schlüsselzitat (${draftTitle.trim() || 'Aufsatz'}):`
    : draftTitle.trim() && draftTitle !== 'Schmierzettel'
      ? `Kerngedanke – ${draftTitle.trim()}`
      : 'Schlüsselstelle aus meinem Aufsatz';
  const quoteBack = selectedExcerpt
    ? `„${selectedExcerpt}“${draftTitle.trim() ? `\n\nQuelle / Entwurf: ${draftTitle.trim()}` : ''}`
    : draftBody.trim().slice(0, 420);

  const goalPct =
    wordGoal > 0 && writingAnalysis
      ? Math.min(100, Math.round((writingAnalysis.wordCount / wordGoal) * 100))
      : 0;
  const goalReached = wordGoal > 0 && (writingAnalysis?.wordCount ?? 0) >= wordGoal;

  return (
    <div className={`scratchpad ${compact ? 'compact' : ''}`}>
      <style>{WORKSHOP_STYLES}</style>

      <div className="ws-mode-bar">
        <div className="seg compact" role="tablist" aria-label="Notizblock oder Schreib-Werkstatt">
          <button
            type="button"
            role="tab"
            aria-selected={toolMode === 'notes'}
            className={toolMode === 'notes' ? 'on' : ''}
            onClick={() => setToolMode('notes')}
          >
            <IconNote size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            Notizblock
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={toolMode === 'writing'}
            className={toolMode === 'writing' ? 'on' : ''}
            onClick={() => setToolMode('writing')}
          >
            <IconEdit size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            Schreib- &amp; Aufsatz-Werkstatt
          </button>
        </div>
        {!compact && toolMode === 'notes' && (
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
        )}
      </div>

      {toolMode === 'notes' ? (
        <>
          {!compact && (
            <div className="panel-head">
              <div>
                <h2>Schmierzettel &amp; Notizblock</h2>
                <p className="muted small">
                  Markdown &amp; LaTeX-Formeln (<code>$a^2 + b^2 = c^2$</code>) – automatisch im Backup &amp; Sync gesichert.
                </p>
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
        </>
      ) : (
        <>
          {!compact && (
            <div className="panel-head">
              <div>
                <h2>Schreib- &amp; Aufsatz-Werkstatt</h2>
                <p className="muted small">
                  100 % offline &amp; lokal: Struktur-Gerüste, Lesbarkeit (Flesch/Amstad), Satzlängen-Heatmap, Passiv- &amp; Füllwort-Check.
                </p>
              </div>
            </div>
          )}

          <div className="scratchpad-head">
            <input
              className="input sm scratchpad-title"
              value={draftTitle}
              placeholder="Titel deines Aufsatzes / Fachtexts …"
              onChange={(e) => updateTitle(e.target.value)}
              onBlur={flushDraft}
            />
            {courses.length > 0 && (
              <select
                className="input sm scratchpad-course"
                aria-label="Fach zuordnen"
                value={active.courseId ?? exportCourseId}
                onChange={(e) => {
                  const val = e.target.value;
                  setExportCourseId(val);
                  patch({ courseId: val || undefined });
                }}
              >
                <option value="">Ohne Fach</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="ws-templates" aria-label="Struktur-Gerüste">
            {WRITING_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className="chip ws-tpl-chip"
                title={`${tpl.subtitle} (${tpl.badge})`}
                onClick={() => requestTemplate(tpl)}
              >
                <IconDoc size={12} />
                <span>{tpl.title}</span>
              </button>
            ))}
          </div>

          {pendingTemplate && (
            <div className="ws-confirm" role="alert">
              <span>
                Gerüst <b>„{pendingTemplate.title}“</b> laden – aktuellen Text ersetzen oder unten anhängen?
              </span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className="btn primary sm" onClick={() => applyTemplateNow(pendingTemplate, 'replace')}>
                  Ersetzen
                </button>
                <button type="button" className="btn outline sm" onClick={() => applyTemplateNow(pendingTemplate, 'append')}>
                  Anhängen
                </button>
                <button type="button" className="btn ghost sm" onClick={() => setPendingTemplate(null)}>
                  Abbrechen
                </button>
              </div>
            </div>
          )}

          <div className="ws-controls">
            <div className="seg compact" role="group" aria-label="Textsprache">
              {(['de', 'en', 'fr'] as WritingLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  className={writingLang === l ? 'on' : ''}
                  onClick={() => setWritingLang(l)}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="ws-goal-box">
              <label className="muted small" htmlFor="ws-word-goal" style={{ whiteSpace: 'nowrap' }}>
                Wortziel:
              </label>
              <input
                id="ws-word-goal"
                type="number"
                min={0}
                max={20000}
                step={50}
                className="input sm"
                style={{ width: 82 }}
                value={wordGoal || ''}
                placeholder="z. B. 500"
                onChange={(e) => setWordGoal(Math.max(0, Number(e.target.value) || 0))}
              />
              {[300, 500, 800].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`chip${wordGoal === preset ? ' on' : ''}`}
                  onClick={() => setWordGoal(wordGoal === preset ? 0 : preset)}
                >
                  {preset}
                </button>
              ))}
              {wordGoal > 0 && writingAnalysis && (
                <>
                  <span className={`ws-goal-bar${goalReached ? ' reached' : ''}`} aria-label={`Fortschritt ${goalPct} Prozent`}>
                    <i style={{ width: `${goalPct}%` }} />
                  </span>
                  <small className="muted" style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                    {writingAnalysis.wordCount}/{wordGoal} ({goalPct} %)
                  </small>
                </>
              )}
            </div>
          </div>

          <div className="ws-grid">
            <div className="ws-editor-col">
              <div className="ws-editor-bar">
                <div className="seg compact" role="tablist" aria-label="Editor oder Heatmap">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={writingView === 'edit'}
                    className={writingView === 'edit' ? 'on' : ''}
                    onClick={() => setWritingView('edit')}
                  >
                    <IconEdit size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
                    Schreiben
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={writingView === 'heatmap'}
                    className={writingView === 'heatmap' ? 'on' : ''}
                    onClick={() => setWritingView('heatmap')}
                  >
                    <IconEye size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
                    Heatmap-Vorschau
                  </button>
                </div>

                {writingView === 'heatmap' && (
                  <div className="chips">
                    <button
                      type="button"
                      className={`chip${showLenHeatmap ? ' on' : ''}`}
                      onClick={() => setShowLenHeatmap((v) => !v)}
                    >
                      Satzlänge
                    </button>
                    <button
                      type="button"
                      className={`chip${showPassiveHl ? ' on' : ''}`}
                      onClick={() => setShowPassiveHl((v) => !v)}
                    >
                      Passiv ({writingAnalysis?.passiveMatches.length ?? 0})
                    </button>
                    <button
                      type="button"
                      className={`chip${showFillerHl ? ' on' : ''}`}
                      onClick={() => setShowFillerHl((v) => !v)}
                    >
                      Füllwörter ({writingAnalysis?.fillerMatches.length ?? 0})
                    </button>
                  </div>
                )}
              </div>

              {writingView === 'edit' ? (
                <textarea
                  className="input scratchpad-area"
                  rows={compact ? 10 : 16}
                  style={{ fontFamily: 'var(--font)', fontSize: 14.5, lineHeight: 1.65 }}
                  placeholder="Schreibe hier deinen Aufsatz, Fachtext oder wähle oben ein Struktur-Gerüst … (Markiere eine Textstelle, um sie direkt als Zitat-Karte zu sichern.)"
                  value={draftBody}
                  onChange={(e) => updateBody(e.target.value)}
                  onSelect={(e) => captureTextareaSelection(e.currentTarget)}
                  onKeyUp={(e) => captureTextareaSelection(e.currentTarget)}
                  onBlur={flushDraft}
                />
              ) : (
                <>
                  <div
                    className="ws-heatmap-box"
                    onMouseUp={capturePreviewSelection}
                    aria-label="Satzlängen- und Stil-Heatmap"
                  >
                    {renderHeatmapContent()}
                  </div>
                  <div className="ws-legend">
                    <span>
                      <i className="ws-legend-dot" style={{ background: 'color-mix(in srgb, var(--ok) 35%, transparent)' }} />
                      Mittel (11–20 W.)
                    </span>
                    <span>
                      <i className="ws-legend-dot" style={{ background: 'color-mix(in srgb, #f59e0b 45%, transparent)' }} />
                      Lang (21–30 W.)
                    </span>
                    <span>
                      <i className="ws-legend-dot" style={{ background: 'color-mix(in srgb, var(--danger) 45%, transparent)' }} />
                      Sehr lang (&gt; 30 W.)
                    </span>
                    <span>
                      <i className="ws-legend-dot" style={{ background: '#7c3aed' }} />
                      Passiv
                    </span>
                    <span>
                      <i className="ws-legend-dot" style={{ background: '#0284c7' }} />
                      Füllwort
                    </span>
                  </div>
                </>
              )}
            </div>

            {writingAnalysis && (
              <aside className="ws-sidebar" aria-label="Live-Stilanalyse">
                <div className="ws-kpis">
                  <div className="ws-kpi">
                    <span className="ws-kpi-val">{writingAnalysis.wordCount}</span>
                    <span className="ws-kpi-lbl">
                      Wörter · {writingAnalysis.charCount} Z.
                    </span>
                  </div>
                  <div className="ws-kpi">
                    <span className="ws-kpi-val">
                      {writingAnalysis.sentenceCount}
                    </span>
                    <span className="ws-kpi-lbl">
                      Sätze · ~{writingAnalysis.readingTimeMinutes} Min. Lesezeit
                    </span>
                  </div>
                  <div className="ws-kpi">
                    <span className={`ws-kpi-val ws-flesch-${writingAnalysis.fleschLevel}`}>
                      {writingAnalysis.wordCount > 0 ? writingAnalysis.fleschScore : '–'}
                    </span>
                    <span className="ws-kpi-lbl">
                      Flesch ({writingLang.toUpperCase()}) · {writingAnalysis.fleschLabel}
                    </span>
                  </div>
                  <div className="ws-kpi">
                    <span className="ws-kpi-val">
                      {writingAnalysis.sentenceCount > 0 ? writingAnalysis.avgWordsPerSentence.toFixed(1) : '–'}
                    </span>
                    <span className="ws-kpi-lbl">Ø Wörter / Satz</span>
                  </div>
                </div>

                <div>
                  <h4 className="ws-sec-title">Satzlängen-Verteilung</h4>
                  {writingAnalysis.sentenceCount > 0 ? (
                    <>
                      <div className="ws-dist-bar">
                        {writingAnalysis.lengthDistribution.short > 0 && (
                          <span
                            style={{
                              flex: writingAnalysis.lengthDistribution.short,
                              background: 'color-mix(in srgb, var(--primary) 40%, var(--surface))',
                            }}
                            title={`Kurz (≤10 W.): ${writingAnalysis.lengthDistribution.short}`}
                          />
                        )}
                        {writingAnalysis.lengthDistribution.medium > 0 && (
                          <span
                            style={{
                              flex: writingAnalysis.lengthDistribution.medium,
                              background: 'var(--ok)',
                            }}
                            title={`Mittel (11–20 W.): ${writingAnalysis.lengthDistribution.medium}`}
                          />
                        )}
                        {writingAnalysis.lengthDistribution.long > 0 && (
                          <span
                            style={{
                              flex: writingAnalysis.lengthDistribution.long,
                              background: '#f59e0b',
                            }}
                            title={`Lang (21–30 W.): ${writingAnalysis.lengthDistribution.long}`}
                          />
                        )}
                        {writingAnalysis.lengthDistribution.veryLong > 0 && (
                          <span
                            style={{
                              flex: writingAnalysis.lengthDistribution.veryLong,
                              background: 'var(--danger)',
                            }}
                            title={`Sehr lang (>30 W.): ${writingAnalysis.lengthDistribution.veryLong}`}
                          />
                        )}
                      </div>
                      <div className="ws-dist-meta">
                        <span>Kurz: {writingAnalysis.lengthDistribution.short}</span>
                        <span>Mittel: {writingAnalysis.lengthDistribution.medium}</span>
                        <span>Lang: {writingAnalysis.lengthDistribution.long}</span>
                        <span>Sehr lang: {writingAnalysis.lengthDistribution.veryLong}</span>
                      </div>
                    </>
                  ) : (
                    <small className="muted">Noch keine Sätze analysiert.</small>
                  )}
                </div>

                <div>
                  <h4 className="ws-sec-title">Passiv &amp; Füllwörter</h4>
                  <div className="ws-chips">
                    <span className="ws-mini-chip">
                      Passiv: <b>{writingAnalysis.passiveSentenceCount}</b> Sätze (
                      {Math.round(writingAnalysis.passiveRatio * 100)} %)
                    </span>
                    <span className="ws-mini-chip">
                      Füllwörter: <b>{writingAnalysis.fillerMatches.length}</b>
                    </span>
                  </div>
                  {writingAnalysis.fillerSummary.length > 0 && (
                    <div className="ws-chips" style={{ marginTop: 6 }}>
                      {writingAnalysis.fillerSummary.slice(0, 6).map((f) => (
                        <span key={f.phrase} className="ws-mini-chip">
                          {f.phrase} <small className="muted">×{f.count}</small>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {writingAnalysis.topRepetitions.length > 0 && (
                  <div>
                    <h4 className="ws-sec-title">Häufigste Wortwiederholungen</h4>
                    <div className="ws-chips">
                      {writingAnalysis.topRepetitions.slice(0, 8).map((r) => (
                        <span key={r.word} className="ws-mini-chip">
                          {r.word} <small className="muted">×{r.count}</small>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="ws-sec-title">Konkrete Stil-Tipps</h4>
                  <div className="ws-tips">
                    {writingAnalysis.tips.map((tip) => (
                      <div key={tip.id} className={`ws-tip ${tip.severity}`}>
                        <b>{tip.title}</b>
                        <span>{tip.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            )}
          </div>

          <div className="scratchpad-foot">
            <button
              type="button"
              className="btn primary sm"
              disabled={!draftBody.trim()}
              onClick={saveAsCourseNote}
            >
              <IconNote size={13} /> {courses.length > 0 ? 'Als Kurs-Notiz speichern' : 'Als Notiz speichern'}
            </button>
            <button
              type="button"
              className="btn outline sm"
              disabled={!draftBody.trim()}
              onClick={exportDocx}
              title="Als Word-Dokument (.docx) exportieren"
            >
              <IconDownload size={13} /> .docx exportieren
            </button>
            <SaveCardButton
              front={quoteFront}
              back={quoteBack}
              defaultCourseId={active.courseId || exportCourseId || undefined}
              label={
                selectedExcerpt
                  ? `Zitat als Karte (${selectedExcerpt.length} Z.)`
                  : 'Schlüsselstelle als Karte'
              }
              compact
            />
            <button type="button" className="btn ghost sm" disabled={!draftBody.trim()} onClick={copyBody}>
              {copied ? <IconCheck size={13} /> : <IconCopy size={13} />} {copied ? 'Kopiert' : 'Kopieren'}
            </button>
            <button type="button" className="btn ghost sm" disabled={!draftBody.trim()} onClick={exportMarkdown} title="Als Markdown-Datei herunterladen">
              <IconDownload size={13} /> .md
            </button>
            {savedMsg && <small className="form-ok">{savedMsg}</small>}
          </div>
        </>
      )}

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
