import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { unifiedCourseMaterials } from '../lib/courseDocs';
import {
  cornellToFlashcards,
  findBacklinks,
  NOTE_SLASH_COMMANDS,
  resolveWikiLinks,
  toggleMarkdownChecklistAt,
  type CourseNote,
  type CourseNoteMode,
  type NoteSlashCommand,
} from '../lib/courseNotes';
import { cleanCardText } from '../lib/interference';
import { relatedCards } from '../lib/related';
import {
  addCards,
  addCourseNote,
  addDeck,
  deckUrl,
  deleteCourseNote,
  updateCourseNote,
  useData,
  type Course,
} from '../lib/store';
import { notify, undoable } from '../lib/undo';
import { CreateWithAI } from './CreateWithAI';
import { IconCards, IconDoc, IconEye, IconNote, IconPlus, IconSearch, IconSparkle, IconStar, IconStarLine, IconTrash } from './Icons';
import { Markdown } from './Markdown';
import { RsvpOverlay } from './RsvpOverlay';

type ViewMode = 'edit' | 'split' | 'preview';

const CHECKLIST_RE = /^(\s*[-*]\s+)\[([ xX])\]\s+(.*)$/;

/** Renders Markdown + LaTeX while making GFM task checkboxes (`- [ ]` / `- [x]`) directly clickable. */
function NotePreview({
  text,
  emptyLabel,
  onToggleCheck,
}: {
  text: string;
  emptyLabel: string;
  onToggleCheck?: (idx: number) => void;
}) {
  if (!text.trim()) return <Markdown text={emptyLabel} />;
  const lines = text.split('\n');
  const blocks: (
    | { kind: 'md'; text: string }
    | { kind: 'check'; index: number; checked: boolean; label: string }
  )[] = [];
  let mdBuf: string[] = [];
  let checkIdx = 0;

  const flushMd = () => {
    if (mdBuf.length) {
      blocks.push({ kind: 'md', text: mdBuf.join('\n') });
      mdBuf = [];
    }
  };

  for (const line of lines) {
    const m = CHECKLIST_RE.exec(line);
    if (m) {
      flushMd();
      blocks.push({ kind: 'check', index: checkIdx++, checked: m[2] !== ' ', label: m[3] });
    } else {
      mdBuf.push(line);
    }
  }
  flushMd();

  return (
    <div className="course-note-preview">
      {blocks.map((b, i) =>
        b.kind === 'check' ? (
          <label key={`c-${b.index}`} className={`cn-check-line${b.checked ? ' done' : ''}`}>
            <input
              type="checkbox"
              checked={b.checked}
              onChange={() => onToggleCheck?.(b.index)}
            />
            <span>{b.label}</span>
          </label>
        ) : (
          <Markdown key={`m-${i}`} text={b.text} />
        ),
      )}
    </div>
  );
}

/**
 * Integrated Course Notebook / Second Brain 2.0:
 * Markdown + Cornell Note-Taking, `/` Slash-Command Menu, Live Split View,
 * interactive checklists, [[Wiki-Links]] + PDF page jumps ([[Skript.pdf#p12]]),
 * Backlinks, and 0-token Cornell -> Flashcards.
 */
export function CourseNotesPanel({
  course,
  onOpenDocs,
}: {
  course: Course;
  onOpenDocs?: (opts?: { docKey?: string; page?: number }) => void;
}) {
  const data = useData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlNoteId = searchParams.get('note');
  const allNotes = data.courseNotes ?? [];
  const courseNotes = useMemo(
    () =>
      allNotes
        .filter((n) => n.courseId === course.id)
        .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt - a.updatedAt),
    [allNotes, course.id],
  );
  const courseDecks = useMemo(
    () => data.decks.filter((d) => d.courseId === course.id && !d.archived),
    [data.decks, course.id],
  );
  const materials = useMemo(() => unifiedCourseMaterials(course, data.decks), [course, data.decks]);

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (urlNoteId && courseNotes.some((n) => n.id === urlNoteId)) return urlNoteId;
    return courseNotes[0]?.id ?? null;
  });
  const titleInputRef = useRef<HTMLInputElement>(null);
  const lastUrlNoteRef = useRef<string | null>(null);
  useEffect(() => {
    if (!urlNoteId || urlNoteId === lastUrlNoteRef.current) return;
    if (courseNotes.some((n) => n.id === urlNoteId)) {
      lastUrlNoteRef.current = urlNoteId;
      setSelectedId(urlNoteId);
      setQuery('');
      requestAnimationFrame(() => titleInputRef.current?.focus());
    }
  }, [urlNoteId, courseNotes]);
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 1080 ? 'split' : 'edit',
  );
  const [linkPicker, setLinkPicker] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [aiCardsOpen, setAiCardsOpen] = useState(false);
  const [targetDeckId, setTargetDeckId] = useState<string>(() => courseDecks[0]?.id ?? '');

  // `/` Slash-Command Menu state
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [slash, setSlash] = useState<{ start: number; end: number; query: string } | null>(null);
  const [slashIdx, setSlashIdx] = useState(0);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courseNotes;
    return courseNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        n.cues.toLowerCase().includes(q),
    );
  }, [courseNotes, query]);

  const active: CourseNote | undefined =
    courseNotes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? courseNotes[0];

  const [draftTitle, setDraftTitle] = useState(active?.title ?? '');
  const [draftCues, setDraftCues] = useState(active?.cues ?? '');
  const [draftBody, setDraftBody] = useState(active?.body ?? '');
  const [draftSummary, setDraftSummary] = useState(active?.summary ?? '');
  const draftRef = useRef({
    id: active?.id ?? '',
    title: active?.title ?? '',
    cues: active?.cues ?? '',
    body: active?.body ?? '',
    summary: active?.summary ?? '',
    dirty: false,
  });
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushDraft = useCallback(() => {
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    const cur = draftRef.current;
    if (!cur.dirty || !cur.id) return;
    cur.dirty = false;
    updateCourseNote(cur.id, {
      title: cur.title,
      cues: cur.cues,
      body: cur.body,
      summary: cur.summary,
    });
  }, []);

  const scheduleFlush = useCallback(() => {
    if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
    flushTimerRef.current = setTimeout(() => {
      flushDraft();
    }, 350);
  }, [flushDraft]);

  useEffect(() => {
    const nextId = active?.id ?? '';
    if (draftRef.current.id !== nextId) {
      if (draftRef.current.dirty) flushDraft();
      const t = active?.title ?? '';
      const c = active?.cues ?? '';
      const b = active?.body ?? '';
      const s = active?.summary ?? '';
      draftRef.current = { id: nextId, title: t, cues: c, body: b, summary: s, dirty: false };
      setDraftTitle(t);
      setDraftCues(c);
      setDraftBody(b);
      setDraftSummary(s);
    } else if (active && !draftRef.current.dirty) {
      if (draftRef.current.title !== active.title) {
        draftRef.current.title = active.title;
        setDraftTitle(active.title);
      }
      if (draftRef.current.cues !== active.cues) {
        draftRef.current.cues = active.cues;
        setDraftCues(active.cues);
      }
      if (draftRef.current.body !== active.body) {
        draftRef.current.body = active.body;
        setDraftBody(active.body);
      }
      if (draftRef.current.summary !== active.summary) {
        draftRef.current.summary = active.summary;
        setDraftSummary(active.summary);
      }
    }
  }, [active, flushDraft]);

  useEffect(() => () => flushDraft(), [flushDraft]);

  const setDraftField = (field: 'title' | 'cues' | 'body' | 'summary', value: string) => {
    if (!active) return;
    if (field === 'title') setDraftTitle(value);
    else if (field === 'cues') setDraftCues(value);
    else if (field === 'body') setDraftBody(value);
    else setDraftSummary(value);
    draftRef.current = { ...draftRef.current, id: active.id, [field]: value, dirty: true };
    scheduleFlush();
  };

  const commitBodyNow = (nextBody: string) => {
    if (!active) return;
    setDraftBody(nextBody);
    draftRef.current = { ...draftRef.current, id: active.id, body: nextBody, dirty: false };
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    updateCourseNote(active.id, {
      title: draftRef.current.title,
      cues: draftRef.current.cues,
      body: nextBody,
      summary: draftRef.current.summary,
    });
  };

  const activeDraft: CourseNote | undefined = useMemo(
    () => (active ? { ...active, title: draftTitle, cues: draftCues, body: draftBody, summary: draftSummary } : undefined),
    [active, draftTitle, draftCues, draftBody, draftSummary],
  );

  const resolvedLinks = useMemo(
    () =>
      activeDraft
        ? resolveWikiLinks(
            activeDraft,
            allNotes,
            data.decks,
            materials.map((m) => ({ id: m.key, name: m.name })),
          )
        : [],
    [activeDraft, allNotes, data.decks, materials],
  );

  const backlinks = useMemo(
    () => (active ? findBacklinks(active, allNotes) : []),
    [active, allNotes],
  );

  const noteRelatedCards = useMemo(() => {
    if (!activeDraft || !courseDecks.length) return [];
    const term = [draftTitle, draftCues.split(/\r?\n/)[0] ?? ''].filter(Boolean).join(' ').trim();
    if (!term) return [];
    const entries = courseDecks.flatMap((deck) =>
      deck.cards
        .filter((c) => !c.suspended)
        .map((card) => ({ deck, card, front: card.front, back: card.back })),
    );
    return relatedCards(entries, term, 5);
  }, [activeDraft, courseDecks, draftTitle, draftCues]);

  const slashCommands = useMemo(() => {
    if (!slash) return [];
    const q = slash.query.trim().toLowerCase();
    if (!q) return NOTE_SLASH_COMMANDS;
    return NOTE_SLASH_COMMANDS.filter(
      (c) => c.label.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q),
    );
  }, [slash]);

  const createNote = (mode: CourseNoteMode) => {
    flushDraft();
    const n = addCourseNote(course.id, {
      title: mode === 'cornell' ? `Cornell-Notiz ${courseNotes.length + 1}` : `Notiz ${courseNotes.length + 1}`,
      mode,
      cues: mode === 'cornell' ? 'Hauptfrage 1?\nSchlüsselbegriff 2?' : '',
      body: mode === 'cornell' ? 'Antwort & Erklärung zu Punkt 1\n\nDetails & Beispiel zu Punkt 2' : '',
    });
    setSelectedId(n.id);
    if (viewMode === 'preview') setViewMode('edit');
  };

  const insertWikiLink = (label: string) => {
    if (!active) return;
    const token = `[[${label}]]`;
    const nextBody = draftBody
      ? `${draftBody}${draftBody.endsWith(' ') || draftBody.endsWith('\n') ? '' : ' '}${token}`
      : token;
    commitBodyNow(nextBody);
    setLinkPicker(false);
  };

  const handleBodyChange = (val: string, caretPos: number) => {
    if (!active) return;
    setDraftField('body', val);
    const before = val.slice(0, caretPos);
    const m = /(?:^|\s)\/([a-zA-ZäöüÄÖÜ0-9_-]{0,20})$/.exec(before);
    if (m) {
      const slashStart = caretPos - m[1].length - 1;
      setSlash({ start: slashStart, end: caretPos, query: m[1] });
      setSlashIdx(0);
    } else if (slash) {
      setSlash(null);
    }
  };

  const applySlashCommand = (cmd: NoteSlashCommand) => {
    if (!active || !slash) return;
    const before = draftBody.slice(0, slash.start);
    const after = draftBody.slice(slash.end);
    setSlash(null);
    if (cmd.openLinkPicker) {
      commitBodyNow(`${before}${after}`);
      setLinkPicker(true);
      return;
    }
    const next = `${before}${cmd.insert}${after}`;
    commitBodyNow(next);
    const nextCaret = before.length + (cmd.insert.includes('\n\n') ? cmd.insert.indexOf('\n\n') + 1 : cmd.insert.length);
    requestAnimationFrame(() => {
      const el = bodyRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  const handleBodyKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!slash || !slashCommands.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSlashIdx((i) => (i + 1) % slashCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSlashIdx((i) => (i - 1 + slashCommands.length) % slashCommands.length);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      applySlashCommand(slashCommands[Math.min(slashIdx, slashCommands.length - 1)]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setSlash(null);
    }
  };

  const rsvpText = useMemo(() => {
    const parts = [draftTitle, draftCues, draftBody, draftSummary].map((s) => s.trim()).filter(Boolean);
    return parts.join('\n\n').replace(/[#*_`>\[\]]+/g, ' ');
  }, [draftTitle, draftCues, draftBody, draftSummary]);
  const rsvpWordCount = useMemo(() => rsvpText.split(/\s+/).filter(Boolean).length, [rsvpText]);
  const aiNoteText = useMemo(() => {
    const parts = [
      draftCues.trim() ? `Leitfragen:\n${draftCues.trim()}` : '',
      draftBody.trim(),
      draftSummary.trim() ? `Zusammenfassung:\n${draftSummary.trim()}` : '',
    ].filter(Boolean);
    return parts.join('\n\n');
  }, [draftCues, draftBody, draftSummary]);

  const generateCardsFromCornell = () => {
    if (!activeDraft) return;
    flushDraft();
    const cards = cornellToFlashcards(activeDraft);
    if (!cards.length) {
      notify('Bitte links mindestens 1 Leitfrage oder Stichwort eintragen.');
      return;
    }
    let deckId = targetDeckId && courseDecks.some((d) => d.id === targetDeckId) ? targetDeckId : courseDecks[0]?.id;
    if (!deckId) {
      const created = addDeck(course.id, activeDraft.title || course.name);
      deckId = created.id;
      setTargetDeckId(deckId);
    }
    addCards(deckId, cards);
    notify(`${cards.length} ${cards.length === 1 ? 'Karteikarte' : 'Karteikarten'} aus Cornell-Notiz gespeichert`);
  };

  return (
    <div className="cn-shell">
      <aside className="cn-sidebar">
        <div className="row-gap" style={{ marginBottom: 8 }}>
          <button type="button" className="btn primary sm grow" onClick={() => createNote('markdown')}>
            <IconPlus size={13} /> Notiz
          </button>
          <button type="button" className="btn outline sm" onClick={() => createNote('cornell')} title="Cornell-Notiz mit Leitfragen-Spalte">
            + Cornell
          </button>
        </div>

        <div className="search cn-search">
          <IconSearch size={14} />
          <input
            type="search"
            placeholder="Notizen filtern …"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Notizen filtern"
          />
        </div>

        <div className="cn-list">
          {filteredNotes.length === 0 ? (
            <p className="muted small" style={{ padding: '12px 4px' }}>
              Noch keine Notizen in „{course.name}“. Starte eine Markdown- oder Cornell-Notiz mit <code>/</code>-Befehlen und <code>[[Verknüpfungen]]</code>.
            </p>
          ) : (
            filteredNotes.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`cn-item${active?.id === n.id ? ' on' : ''}`}
                onClick={() => (flushDraft(), setSelectedId(n.id), setSlash(null))}
              >
                <div className="cn-item-top">
                  <b>{active?.id === n.id ? draftTitle : n.title}</b>
                  {n.pinned && <IconStar size={11} />}
                </div>
                <small className="muted">
                  {n.mode === 'cornell' ? 'Cornell' : 'Markdown'} · {new Date(n.updatedAt).toLocaleDateString('de-DE')}
                </small>
              </button>
            ))
          )}
        </div>
      </aside>

      <div className="cn-editor-wrap">
        {!active ? (
          <div className="empty-box">
            <IconNote size={28} />
            <b>Second Brain für „{course.name}“</b>
            <p className="muted small">
              Schreibe strukturierte Markdown- oder Cornell-Notizen mit <code>/</code>-Schnellmenü, Live-Split, Checklisten und PDF-Zitaten wie <code>[[Skript.pdf#p12]]</code>.
            </p>
            <div className="row-gap center">
              <button type="button" className="btn primary sm" onClick={() => createNote('cornell')}>
                <IconPlus size={13} /> Cornell-Notiz starten
              </button>
              <button type="button" className="btn outline sm" onClick={() => createNote('markdown')}>
                <IconPlus size={13} /> Markdown-Notiz
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="cn-head">
              <input
                ref={titleInputRef}
                className="input cn-title-input"
                value={draftTitle}
                aria-label="Notiz-Titel"
                onChange={(e) => setDraftField('title', e.target.value)}
                onBlur={flushDraft}
              />
              <div className="seg compact" role="radiogroup" aria-label="Notiz-Modus">
                <button
                  type="button"
                  role="radio"
                  aria-checked={active.mode === 'markdown'}
                  className={active.mode === 'markdown' ? 'on' : ''}
                  onClick={() => updateCourseNote(active.id, { mode: 'markdown' })}
                >
                  Markdown
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={active.mode === 'cornell'}
                  className={active.mode === 'cornell' ? 'on' : ''}
                  onClick={() => updateCourseNote(active.id, { mode: 'cornell' })}
                >
                  Cornell
                </button>
              </div>
              <div className="seg compact" role="radiogroup" aria-label="Ansicht">
                {(
                  [
                    ['edit', 'Schreiben'],
                    ...(active.mode === 'markdown' ? ([['split', 'Split']] as const) : []),
                    ['preview', 'Vorschau'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={viewMode === m}
                    className={viewMode === m ? 'on' : ''}
                    onClick={() => setViewMode(m)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn outline sm"
                onClick={() => setLinkPicker((v) => !v)}
                title="[[Verknüpfung]] zu anderer Notiz, Deck oder PDF-Seite einfügen"
              >
                + [[Link]]
              </button>
              <button
                type="button"
                className="btn outline sm"
                disabled={!aiNoteText.trim()}
                title="Aus dieser Notiz mit KI ein Kartendeck erstellen"
                onClick={() => {
                  flushDraft();
                  setAiCardsOpen(true);
                }}
              >
                <IconSparkle size={13} /> KI-Karten aus Notiz
              </button>
              {rsvpWordCount >= 20 && (
                <button
                  type="button"
                  className="icon-btn sm"
                  title="Schnell lesen (Wort-für-Wort-Lesemodus)"
                  aria-label="Schnell lesen starten"
                  onClick={() => {
                    flushDraft();
                    setRsvpOpen(true);
                  }}
                >
                  <IconEye size={15} />
                </button>
              )}
              <button
                type="button"
                className="icon-btn sm"
                title={active.pinned ? 'Lösen' : 'Anheften'}
                aria-label={active.pinned ? 'Lösen' : 'Anheften'}
                onClick={() => updateCourseNote(active.id, { pinned: !active.pinned })}
              >
                {active.pinned ? <IconStar size={15} /> : <IconStarLine size={15} />}
              </button>
              <button
                type="button"
                className="icon-btn sm"
                title="Notiz löschen"
                aria-label="Notiz löschen"
                onClick={() => {
                  if (flushTimerRef.current) {
                    clearTimeout(flushTimerRef.current);
                    flushTimerRef.current = null;
                  }
                  draftRef.current.dirty = false;
                  undoable(`Notiz „${draftTitle || active.title}“ gelöscht`, () => deleteCourseNote(active.id));
                }}
              >
                <IconTrash size={15} />
              </button>
            </div>

            {linkPicker && (
              <div className="cn-link-picker">
                <small className="muted">Verknüpfen mit:</small>
                <div className="chips">
                  {courseNotes
                    .filter((n) => n.id !== active.id)
                    .map((n) => (
                      <button key={n.id} type="button" className="chip sm" onClick={() => insertWikiLink(n.title)}>
                        Notiz: {n.title}
                      </button>
                    ))}
                  {courseDecks.map((d) => (
                    <button key={d.id} type="button" className="chip sm" onClick={() => insertWikiLink(d.name)}>
                      Deck: {d.name}
                    </button>
                  ))}
                  {materials.map((m) => (
                    <button key={m.key} type="button" className="chip sm" onClick={() => insertWikiLink(`${m.name}#p1`)}>
                      Material: {m.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {slash && slashCommands.length > 0 && viewMode !== 'preview' && (
              <div className="cn-slash-menu" role="listbox" aria-label="Formatierungs-Befehle">
                <small className="muted" style={{ padding: '2px 6px' }}>
                  <code>/</code> Baustein einfügen (↑/↓ · Enter)
                </small>
                <div className="cn-slash-items">
                  {slashCommands.map((cmd, i) => (
                    <button
                      key={cmd.id}
                      type="button"
                      role="option"
                      aria-selected={i === slashIdx}
                      className={`cn-slash-item${i === slashIdx ? ' on' : ''}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applySlashCommand(cmd);
                      }}
                    >
                      <b>{cmd.label}</b>
                      <small className="muted">{cmd.hint}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {viewMode === 'preview' ? (
              <div className="cn-preview">
                {active.mode === 'cornell' ? (
                  <div className="cn-cornell-grid">
                    <div className="cn-cornell-cues">
                      <small className="field-label">Leitfragen &amp; Stichworte</small>
                      <Markdown text={draftCues || '_Noch keine Leitfragen_'} />
                    </div>
                    <div className="cn-cornell-body">
                      <small className="field-label">Notizen</small>
                      <NotePreview
                        text={draftBody}
                        emptyLabel="_Noch kein Inhalt_"
                        onToggleCheck={(idx) => commitBodyNow(toggleMarkdownChecklistAt(draftBody, idx))}
                      />
                    </div>
                  </div>
                ) : (
                  <NotePreview
                    text={draftBody}
                    emptyLabel="_Noch kein Inhalt_"
                    onToggleCheck={(idx) => commitBodyNow(toggleMarkdownChecklistAt(draftBody, idx))}
                  />
                )}
                {draftSummary && (
                  <div className="cn-cornell-summary">
                    <small className="field-label">Zusammenfassung</small>
                    <Markdown text={draftSummary} />
                  </div>
                )}
              </div>
            ) : active.mode === 'cornell' ? (
              <div className="cn-cornell-edit">
                <div className="cn-cornell-grid">
                  <div>
                    <label className="field-label" htmlFor="cn-cues">
                      Leitfragen / Stichworte (1 pro Zeile)
                    </label>
                    <textarea
                      id="cn-cues"
                      className="input cn-textarea"
                      rows={11}
                      placeholder={'Was ist das Hauptprinzip?\nWie lautet die Formel?\nWann gilt die Ausnahme?'}
                      value={draftCues}
                      onChange={(e) => setDraftField('cues', e.target.value)}
                      onBlur={flushDraft}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="cn-body">
                      Vorlesungsnotizen (tippe / für Bausteine)
                    </label>
                    <textarea
                      id="cn-body"
                      ref={bodyRef}
                      className="input cn-textarea"
                      rows={11}
                      placeholder={'Erklärung zu Frage 1 …\n\nTippe / für Checkliste, Formel oder [[Skript.pdf#p12]]'}
                      value={draftBody}
                      onChange={(e) => handleBodyChange(e.target.value, e.target.selectionStart ?? e.target.value.length)}
                      onKeyDown={handleBodyKeyDown}
                      onBlur={flushDraft}
                    />
                  </div>
                </div>
                <div style={{ marginTop: 8 }}>
                  <label className="field-label" htmlFor="cn-summary">
                    Zusammenfassung (in eigenen Worten)
                  </label>
                  <textarea
                    id="cn-summary"
                    className="input"
                    rows={2}
                    placeholder="Kernaussage dieser Seite in 1–3 Sätzen …"
                    value={draftSummary}
                    onChange={(e) => setDraftField('summary', e.target.value)}
                    onBlur={flushDraft}
                  />
                </div>
                <div className="cn-cornell-bar">
                  <div className="row-gap">
                    {courseDecks.length > 0 && (
                      <select
                        className="input sm"
                        aria-label="Ziel-Deck"
                        value={targetDeckId || courseDecks[0].id}
                        onChange={(e) => setTargetDeckId(e.target.value)}
                      >
                        {courseDecks.map((d) => (
                          <option key={d.id} value={d.id}>
                            Ziel: {d.name}
                          </option>
                        ))}
                      </select>
                    )}
                    <button type="button" className="btn outline sm" onClick={generateCardsFromCornell}>
                      <IconCards size={14} /> Aus Cornell → Karteikarten
                    </button>
                  </div>
                  <small className="muted">Erzeugt offline Lernkarten aus deinen Leitfragen &amp; Notizen.</small>
                </div>
              </div>
            ) : (
              <div className={viewMode === 'split' ? 'cn-split-grid' : undefined}>
                <textarea
                  ref={bodyRef}
                  className="input cn-textarea"
                  rows={15}
                  aria-label="Markdown-Notiz"
                  placeholder={'# Vorlesungsnotiz\nTippe / für Überschrift, Checkliste, Formel oder Merkbox.\nVerlinke per [[Anderes Thema]] oder [[Skript.pdf#p12]] …'}
                  value={draftBody}
                  onChange={(e) => handleBodyChange(e.target.value, e.target.selectionStart ?? e.target.value.length)}
                  onKeyDown={handleBodyKeyDown}
                  onBlur={flushDraft}
                />
                {viewMode === 'split' && (
                  <div className="cn-preview cn-split-preview" aria-label="Live-Vorschau">
                    <NotePreview
                      text={draftBody}
                      emptyLabel="_Live-Vorschau — beginne links zu schreiben oder tippe `/` …_"
                      onToggleCheck={(idx) => commitBodyNow(toggleMarkdownChecklistAt(draftBody, idx))}
                    />
                  </div>
                )}
              </div>
            )}

            {(resolvedLinks.length > 0 || backlinks.length > 0 || noteRelatedCards.length > 0) && (
              <div className="cn-links-bar">
                {resolvedLinks.length > 0 && (
                  <div className="cn-links-group">
                    <small className="muted">Verknüpfungen:</small>
                    {resolvedLinks.map((ref) => (
                      <button
                        key={ref.raw}
                        type="button"
                        className={`chip sm cn-link-chip kind-${ref.kind}`}
                        title={ref.kind === 'pdf' && ref.page ? `Öffnet Dokument direkt auf Seite ${ref.page}` : undefined}
                        onClick={() => {
                          if (ref.kind === 'note' && ref.targetId) setSelectedId(ref.targetId);
                          else if (ref.kind === 'deck' && ref.targetId) {
                            const d = data.decks.find((x) => x.id === ref.targetId);
                            if (d) navigate(deckUrl(data, d));
                          } else if (ref.kind === 'pdf') {
                            onOpenDocs?.({ docKey: ref.targetId ?? ref.target, page: ref.page });
                          }
                        }}
                      >
                        <IconDoc size={11} /> {ref.raw}
                      </button>
                    ))}
                  </div>
                )}
                {backlinks.length > 0 && (
                  <div className="cn-links-group">
                    <small className="muted">Backlinks:</small>
                    {backlinks.map((b) => (
                      <button key={b.id} type="button" className="chip sm" onClick={() => setSelectedId(b.id)}>
                        ← {b.title}
                      </button>
                    ))}
                  </div>
                )}
                {noteRelatedCards.length > 0 && (
                  <div className="cn-links-group">
                    <small className="muted">Verwandte Karten:</small>
                    {noteRelatedCards.map(({ deck, card }) => {
                      const frontLabel = cleanCardText(card.front);
                      const short = frontLabel.length > 44 ? `${frontLabel.slice(0, 43)}…` : frontLabel;
                      return (
                        <button
                          key={`${deck.id}-${card.id}`}
                          type="button"
                          className="chip sm"
                          title={`${deck.name}: ${frontLabel}`}
                          onClick={() => navigate(`${deckUrl(data, deck, 'cards')}&q=${encodeURIComponent(frontLabel.slice(0, 40))}`)}
                        >
                          <IconCards size={11} /> {short || deck.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      {rsvpOpen && active && (
        <RsvpOverlay
          fileId={`note-${active.id}`}
          fileName={draftTitle || active.title}
          text={rsvpText}
          courseId={course.id}
          onClose={() => setRsvpOpen(false)}
        />
      )}
      {aiCardsOpen && active && (
        <CreateWithAI
          courseId={course.id}
          initialTitle={draftTitle.trim() || active.title}
          initialNotes={aiNoteText}
          onClose={() => setAiCardsOpen(false)}
        />
      )}
    </div>
  );
}
