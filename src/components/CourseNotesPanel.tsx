import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { unifiedCourseMaterials } from '../lib/courseDocs';
import {
  cornellToFlashcards,
  findBacklinks,
  resolveWikiLinks,
  type CourseNote,
  type CourseNoteMode,
} from '../lib/courseNotes';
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
import { IconCards, IconDoc, IconNote, IconPlus, IconSearch, IconStar, IconStarLine, IconTrash } from './Icons';
import { Markdown } from './Markdown';

/**
 * Integrated Course Notebook / Second Brain:
 * Markdown + Cornell Note-Taking, [[Wiki-Links]], Backlinks, and 0-token Cornell -> Flashcards.
 */
export function CourseNotesPanel({
  course,
  onOpenDocs,
}: {
  course: Course;
  onOpenDocs?: () => void;
}) {
  const data = useData();
  const navigate = useNavigate();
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

  const [selectedId, setSelectedId] = useState<string | null>(() => courseNotes[0]?.id ?? null);
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState(false);
  const [linkPicker, setLinkPicker] = useState(false);
  const [targetDeckId, setTargetDeckId] = useState<string>(() => courseDecks[0]?.id ?? '');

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

  const resolvedLinks = useMemo(
    () =>
      active
        ? resolveWikiLinks(
            active,
            allNotes,
            data.decks,
            materials.map((m) => ({ id: m.key, name: m.name })),
          )
        : [],
    [active, allNotes, data.decks, materials],
  );

  const backlinks = useMemo(
    () => (active ? findBacklinks(active, allNotes) : []),
    [active, allNotes],
  );

  const createNote = (mode: CourseNoteMode) => {
    const n = addCourseNote(course.id, {
      title: mode === 'cornell' ? `Cornell-Notiz ${courseNotes.length + 1}` : `Notiz ${courseNotes.length + 1}`,
      mode,
      cues: mode === 'cornell' ? 'Hauptfrage 1?\nSchlüsselbegriff 2?' : '',
      body: mode === 'cornell' ? 'Antwort & Erklärung zu Punkt 1\n\nDetails & Beispiel zu Punkt 2' : '',
    });
    setSelectedId(n.id);
    setPreview(false);
  };

  const insertWikiLink = (label: string) => {
    if (!active) return;
    const token = `[[${label}]]`;
    const nextBody = active.body ? `${active.body}${active.body.endsWith(' ') || active.body.endsWith('\n') ? '' : ' '}${token}` : token;
    updateCourseNote(active.id, { body: nextBody });
    setLinkPicker(false);
  };

  const generateCardsFromCornell = () => {
    if (!active) return;
    const cards = cornellToFlashcards(active);
    if (!cards.length) {
      notify('Bitte links mindestens 1 Leitfrage oder Stichwort eintragen.');
      return;
    }
    let deckId = targetDeckId && courseDecks.some((d) => d.id === targetDeckId) ? targetDeckId : courseDecks[0]?.id;
    if (!deckId) {
      const created = addDeck(course.id, active.title || course.name);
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
              Noch keine Notizen in „{course.name}“. Starte eine Markdown- oder Cornell-Notiz mit <code>[[Verknüpfungen]]</code>.
            </p>
          ) : (
            filteredNotes.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`cn-item${active?.id === n.id ? ' on' : ''}`}
                onClick={() => setSelectedId(n.id)}
              >
                <div className="cn-item-top">
                  <b>{n.title}</b>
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
              Schreibe strukturierte Markdown- oder Cornell-Notizen, verknüpfe Skript-Seiten per <code>[[Skript S. 12]]</code> und wandle Cornell-Leitfragen offline mit 1 Klick in Karteikarten um.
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
                className="input cn-title-input"
                value={active.title}
                aria-label="Notiz-Titel"
                onChange={(e) => updateCourseNote(active.id, { title: e.target.value })}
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
              <button type="button" className={`btn ${preview ? 'soft' : 'ghost'} sm`} onClick={() => setPreview((v) => !v)}>
                {preview ? 'Bearbeiten' : 'Vorschau'}
              </button>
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
                onClick={() => undoable(`Notiz „${active.title}“ gelöscht`, () => deleteCourseNote(active.id))}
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
                    <button key={m.key} type="button" className="chip sm" onClick={() => insertWikiLink(`${m.name} S. 1`)}>
                      Material: {m.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {preview ? (
              <div className="cn-preview">
                {active.mode === 'cornell' ? (
                  <div className="cn-cornell-grid">
                    <div className="cn-cornell-cues">
                      <small className="field-label">Leitfragen &amp; Stichworte</small>
                      <Markdown text={active.cues || '_Noch keine Leitfragen_'} />
                    </div>
                    <div className="cn-cornell-body">
                      <small className="field-label">Notizen</small>
                      <Markdown text={active.body || '_Noch kein Inhalt_'} />
                    </div>
                  </div>
                ) : (
                  <Markdown text={active.body || '_Noch kein Inhalt_'} />
                )}
                {active.summary && (
                  <div className="cn-cornell-summary">
                    <small className="field-label">Zusammenfassung</small>
                    <Markdown text={active.summary} />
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
                      value={active.cues}
                      onChange={(e) => updateCourseNote(active.id, { cues: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="cn-body">
                      Vorlesungsnotizen (Absätze passend zu den Fragen)
                    </label>
                    <textarea
                      id="cn-body"
                      className="input cn-textarea"
                      rows={11}
                      placeholder={'Erklärung zu Frage 1 …\n\nErklärung zu Frage 2 … [[Deckname]]'}
                      value={active.body}
                      onChange={(e) => updateCourseNote(active.id, { body: e.target.value })}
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
                    value={active.summary}
                    onChange={(e) => updateCourseNote(active.id, { summary: e.target.value })}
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
                  <small className="muted">Erzeugt offline FSRS-Karten aus deinen Leitfragen &amp; Notizen.</small>
                </div>
              </div>
            ) : (
              <textarea
                className="input cn-textarea"
                rows={15}
                aria-label="Markdown-Notiz"
                placeholder={'# Vorlesungsnotiz\nSchreibe in Markdown, LaTeX ($a^2+b^2=c^2$) und verlinke mit [[Anderes Thema]] oder [[Skript S. 12]] …'}
                value={active.body}
                onChange={(e) => updateCourseNote(active.id, { body: e.target.value })}
              />
            )}

            {(resolvedLinks.length > 0 || backlinks.length > 0) && (
              <div className="cn-links-bar">
                {resolvedLinks.length > 0 && (
                  <div className="cn-links-group">
                    <small className="muted">Verknüpfungen:</small>
                    {resolvedLinks.map((ref) => (
                      <button
                        key={ref.raw}
                        type="button"
                        className={`chip sm cn-link-chip kind-${ref.kind}`}
                        onClick={() => {
                          if (ref.kind === 'note' && ref.targetId) setSelectedId(ref.targetId);
                          else if (ref.kind === 'deck' && ref.targetId) {
                            const d = data.decks.find((x) => x.id === ref.targetId);
                            if (d) navigate(deckUrl(data, d));
                          } else if (ref.kind === 'pdf') {
                            onOpenDocs?.();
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
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
