import { useEffect, useMemo, useState } from 'react';
import {
  CITATION_KINDS,
  CITATION_STYLES,
  citationDraftFromDoc,
  createCitationEntry,
  fetchDoiMetadata,
  formatBibliography,
  formatCitation,
  formatInTextCitation,
  loadCitations,
  parseAuthorListInput,
  saveCitations,
  sortCitationsForStyle,
  toBibTex,
  type CitationEntry,
  type CitationKind,
  type CitationQuote,
  type CitationStyle,
} from '../../lib/citations';
import { unifiedCourseMaterials } from '../../lib/courseDocs';
import { addCourseNote, updateCourseNote, useData } from '../../lib/store';
import { notify } from '../../lib/undo';
import { download } from '../../lib/util';
import {
  IconCheck,
  IconCopy,
  IconDoc,
  IconDownload,
  IconEdit,
  IconGlobe,
  IconNote,
  IconPlus,
  IconSearch,
  IconTrash,
} from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type CitationStudioToolProps = {
  courseId?: string;
  compact?: boolean;
  onInsertNote?: (snippet: string) => void;
};

type FormDraft = {
  editingId: string | null;
  kind: CitationKind;
  authorsText: string;
  year: string;
  title: string;
  container: string;
  publisher: string;
  volume: string;
  issue: string;
  pages: string;
  doi: string;
  isbn: string;
  url: string;
  accessed: string;
  courseId: string;
};

function emptyDraft(courseId?: string): FormDraft {
  return {
    editingId: null,
    kind: 'article',
    authorsText: '',
    year: String(new Date().getFullYear()),
    title: '',
    container: '',
    publisher: '',
    volume: '',
    issue: '',
    pages: '',
    doi: '',
    isbn: '',
    url: '',
    accessed: new Date().toISOString().slice(0, 10),
    courseId: courseId ?? '',
  };
}

function entryToDraft(e: CitationEntry): FormDraft {
  return {
    editingId: e.id,
    kind: e.kind,
    authorsText: e.authors.join('; '),
    year: e.year,
    title: e.title,
    container: e.container ?? '',
    publisher: e.publisher ?? '',
    volume: e.volume ?? '',
    issue: e.issue ?? '',
    pages: e.pages ?? '',
    doi: e.doi ?? '',
    isbn: e.isbn ?? '',
    url: e.url ?? '',
    accessed: e.accessed ?? '',
    courseId: e.courseId ?? '',
  };
}

const CITATION_STYLES_CSS = `
.cit-root {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.cit-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.cit-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cit-pill {
  padding: 5px 11px;
  border-radius: var(--r-full);
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--text);
  font-size: 12.5px;
  font-weight: 600;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
.cit-pill:hover {
  border-color: var(--line-strong);
  background: var(--tint);
}
.cit-pill.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}
.cit-panel {
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--surface);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.cit-panel-soft {
  background: var(--surface-2);
}
.cit-doi-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.cit-doi-row .input {
  flex: 1;
  min-width: 210px;
}
.cit-form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 10px;
}
.cit-form-span {
  grid-column: 1 / -1;
}
.cit-doc-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cit-doc-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface);
  font-size: 12.5px;
  max-width: 260px;
}
.cit-doc-chip:hover {
  border-color: var(--primary);
  background: var(--tint);
}
.cit-doc-chip > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cit-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.cit-item {
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--surface);
  padding: 13px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.cit-ref-text {
  font-size: 14px;
  line-height: 1.55;
  color: var(--ink);
  word-break: break-word;
}
.cit-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.cit-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.cit-intext-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: var(--r-md);
  background: var(--surface-2);
  font-size: 13px;
}
.cit-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  padding: 3px 8px;
  color: var(--ink);
}
.cit-quotes {
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px dashed var(--line);
  padding-top: 10px;
}
.cit-quote-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-left: 3px solid var(--primary);
  border-radius: 0 var(--r-sm) var(--r-sm) 0;
  background: var(--tint);
  font-size: 13px;
}
.cit-pre {
  margin: 0;
  padding: 12px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface-2);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 300px;
  overflow: auto;
}
.cit-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: var(--r-full);
  background: var(--primary-soft);
  color: var(--primary-ink);
  font-size: 11.5px;
  font-weight: 600;
}
.cit-err {
  padding: 8px 11px;
  border-radius: var(--r-md);
  background: var(--bad-soft);
  color: var(--bad-ink);
  font-size: 13px;
}
`;

export function CitationStudioTool({ courseId, compact = false, onInsertNote }: CitationStudioToolProps) {
  const data = useData();
  const activeCourses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);
  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c])), [data.courses]);

  const [entries, setEntries] = useState<CitationEntry[]>(() => loadCitations());
  const [style, setStyle] = useState<CitationStyle>('apa7');
  const [filterCourseId, setFilterCourseId] = useState<string>(courseId ?? '__all__');
  const [search, setSearch] = useState('');
  const [doiInput, setDoiInput] = useState('');
  const [doiBusy, setDoiBusy] = useState(false);
  const [doiErr, setDoiErr] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState<FormDraft>(() => emptyDraft(courseId));
  const [pageByEntry, setPageByEntry] = useState<Record<string, string>>({});
  const [openQuotesId, setOpenQuotesId] = useState<string | null>(null);
  const [quoteText, setQuoteText] = useState('');
  const [quotePage, setQuotePage] = useState('');
  const [quoteNote, setQuoteNote] = useState('');
  const [exportTab, setExportTab] = useState<'none' | 'bib' | 'bibtex'>('none');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (courseId) {
      setFilterCourseId(courseId);
      setDraft((d) => (d.editingId ? d : { ...d, courseId }));
    }
  }, [courseId]);

  const persist = (next: CitationEntry[]) => {
    setEntries(next);
    saveCitations(next);
  };

  const targetCourseId =
    (filterCourseId !== '__all__' ? filterCourseId : undefined) ??
    courseId ??
    activeCourses[0]?.id;

  // Course PDFs/documents available for 1-click citation import
  const courseDocsList = useMemo(() => {
    const scopeCourses = targetCourseId
      ? activeCourses.filter((c) => c.id === targetCourseId)
      : activeCourses;
    return scopeCourses.flatMap((c) =>
      unifiedCourseMaterials(c, data.decks)
        .filter((m) => m.isFile || m.text.length > 0)
        .map((m) => ({ ...m, courseId: c.id, courseName: c.name })),
    );
  }, [activeCourses, data.decks, targetCourseId]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = entries.filter((e) => {
      if (filterCourseId !== '__all__' && e.courseId !== filterCourseId) return false;
      if (!q) return true;
      const hay = [
        e.title,
        e.year,
        e.container ?? '',
        e.publisher ?? '',
        e.doi ?? '',
        ...e.authors,
        ...(e.quotes ?? []).map((qt) => `${qt.text} ${qt.note ?? ''}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
    return sortCitationsForStyle(list, style);
  }, [entries, filterCourseId, search, style]);

  const bibliographyText = useMemo(() => formatBibliography(filteredEntries, style), [filteredEntries, style]);
  const bibTexText = useMemo(() => toBibTex(filteredEntries), [filteredEntries]);

  const copyText = async (text: string, id: string, label = 'Kopiert') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      notify(label);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      notify('Kopieren nicht möglich – bitte manuell markieren.');
    }
  };

  const handleDoiLookup = async () => {
    setDoiErr('');
    if (!doiInput.trim()) {
      setDoiErr('Bitte gib eine DOI ein.');
      return;
    }
    setDoiBusy(true);
    try {
      const res = await fetchDoiMetadata(doiInput);
      if (!res.ok) {
        setDoiErr(res.error);
        if (res.offline) setShowForm(true);
        return;
      }
      const created = createCitationEntry({
        ...res.data,
        ...(targetCourseId ? { courseId: targetCourseId } : {}),
      });
      persist([created, ...entries]);
      setDoiInput('');
      notify(`Quelle „${created.title.slice(0, 42)}“ per DOI hinzugefügt.`);
    } finally {
      setDoiBusy(false);
    }
  };

  const handleImportCourseDoc = (doc: { name: string; text: string; courseId: string; courseName: string }) => {
    const prefill = citationDraftFromDoc(doc, doc.courseName, doc.courseId);
    const exists = entries.some(
      (e) => e.title.toLowerCase() === prefill.title.toLowerCase() && e.courseId === doc.courseId,
    );
    if (exists) {
      notify('Dieses Kurs-Dokument ist bereits in deiner Literaturliste.');
      return;
    }
    const created = createCitationEntry(prefill);
    persist([created, ...entries]);
    notify(`„${created.title}“ aus Kurs-Material übernommen.`);
  };

  const handleSaveDraft = () => {
    if (!draft.title.trim()) {
      notify('Bitte gib mindestens einen Titel an.');
      return;
    }
    const authors = parseAuthorListInput(draft.authorsText);
    const payload = {
      courseId: draft.courseId || undefined,
      kind: draft.kind,
      authors,
      year: draft.year.trim(),
      title: draft.title.trim(),
      container: draft.container.trim() || undefined,
      publisher: draft.publisher.trim() || undefined,
      volume: draft.volume.trim() || undefined,
      issue: draft.issue.trim() || undefined,
      pages: draft.pages.trim() || undefined,
      doi: draft.doi.trim() || undefined,
      isbn: draft.isbn.trim() || undefined,
      url: draft.url.trim() || undefined,
      accessed: draft.accessed.trim() || undefined,
    };

    if (draft.editingId) {
      persist(entries.map((e) => (e.id === draft.editingId ? { ...e, ...payload } : e)));
      notify('Quelle aktualisiert.');
    } else {
      const created = createCitationEntry(payload);
      persist([created, ...entries]);
      notify('Quelle gespeichert.');
    }
    setDraft(emptyDraft(targetCourseId));
    setShowForm(false);
  };

  const handleDeleteEntry = (id: string) => {
    persist(entries.filter((e) => e.id !== id));
    notify('Quelle entfernt.');
  };

  const handleAddQuote = (entryId: string) => {
    if (!quoteText.trim()) return;
    const nextQuote: CitationQuote = {
      id: `q_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      text: quoteText.trim(),
      page: quotePage.trim(),
      ...(quoteNote.trim() ? { note: quoteNote.trim() } : {}),
    };
    persist(
      entries.map((e) => (e.id === entryId ? { ...e, quotes: [...(e.quotes ?? []), nextQuote] } : e)),
    );
    setQuoteText('');
    setQuotePage('');
    setQuoteNote('');
    notify('Direktzitat gespeichert.');
  };

  const handleDeleteQuote = (entryId: string, quoteId: string) => {
    persist(
      entries.map((e) =>
        e.id === entryId ? { ...e, quotes: (e.quotes ?? []).filter((q) => q.id !== quoteId) } : e,
      ),
    );
  };

  const insertIntoCourseNote = (snippet: string, noteTitle = 'Literatur & Zitate', entryCourseId?: string) => {
    if (onInsertNote) {
      onInsertNote(snippet);
      notify('Beleg in Notiz eingefügt.');
      return;
    }
    const cid = entryCourseId ?? targetCourseId;
    if (!cid) {
      void copyText(snippet, 'fallback-note', 'Kein Kurs gewählt – Beleg in Zwischenablage kopiert.');
      return;
    }
    const existing = (data.courseNotes ?? []).find(
      (n) => n.courseId === cid && n.title.trim().toLowerCase() === noteTitle.toLowerCase(),
    );
    if (existing) {
      const nextBody = existing.body.trim() ? `${existing.body.trim()}\n\n${snippet}` : snippet;
      updateCourseNote(existing.id, { body: nextBody });
      notify(`An Kurs-Notiz „${existing.title}“ angehängt.`);
    } else {
      addCourseNote(cid, { title: noteTitle, body: snippet, tags: ['Literatur'] });
      const cname = courseMap.get(cid)?.name;
      notify(cname ? `Neue Kurs-Notiz „${noteTitle}“ in ${cname} erstellt.` : `Notiz „${noteTitle}“ erstellt.`);
    }
  };

  const activeStyleMeta = CITATION_STYLES.find((s) => s.id === style) ?? CITATION_STYLES[0];

  return (
    <div className="cit-root">
      <style>{CITATION_STYLES_CSS}</style>

      {/* Top Style Switcher & Course Scope */}
      <div className="cit-bar">
        <div className="cit-pills" role="tablist" aria-label="Zitierstil">
          {CITATION_STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={style === s.id}
              className={`cit-pill${style === s.id ? ' active' : ''}`}
              title={s.hint}
              onClick={() => setStyle(s.id)}
            >
              {compact ? s.short : s.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {!courseId && activeCourses.length > 0 && (
            <select
              className="input"
              aria-label="Kurs filtern"
              style={{ width: 'auto', minWidth: 150, paddingBlock: 5 }}
              value={filterCourseId}
              onChange={(e) => setFilterCourseId(e.target.value)}
            >
              <option value="__all__">Alle Kurse ({entries.length})</option>
              {activeCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            className={`btn sm${showForm ? ' primary' : ''}`}
            onClick={() => {
              if (showForm) {
                setShowForm(false);
                setDraft(emptyDraft(targetCourseId));
              } else {
                setDraft(emptyDraft(targetCourseId));
                setShowForm(true);
              }
            }}
          >
            <IconPlus size={14} />
            <span>{showForm ? 'Formular schließen' : 'Quelle manuell'}</span>
          </button>
        </div>
      </div>

      {/* DOI Lookup & 1-Click Course PDF Import */}
      <div className="cit-panel cit-panel-soft">
        <div className="cit-doi-row">
          <IconGlobe size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
          <input
            type="text"
            className="input"
            value={doiInput}
            placeholder="DOI eingeben (z. B. 10.1038/s41586-020-2649-2) für automatischen Abruf …"
            onChange={(e) => setDoiInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleDoiLookup();
            }}
          />
          <button type="button" className="btn primary sm" disabled={doiBusy} onClick={() => void handleDoiLookup()}>
            {doiBusy ? 'Suche …' : 'Per DOI laden'}
          </button>
        </div>

        {doiErr && <div className="cit-err">{doiErr}</div>}

        {courseDocsList.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="field-label" style={{ margin: 0 }}>
              1-Klick aus Kurs-PDFs & Materialien übernehmen:
            </span>
            <div className="cit-doc-chips">
              {courseDocsList.slice(0, compact ? 5 : 10).map((doc) => (
                <button
                  key={doc.key}
                  type="button"
                  className="cit-doc-chip"
                  title={`${doc.courseName} · ${doc.name}`}
                  onClick={() => handleImportCourseDoc(doc)}
                >
                  <IconDoc size={13} style={{ flexShrink: 0, color: 'var(--primary)' }} />
                  <span>{doc.name}</span>
                  <IconPlus size={12} style={{ flexShrink: 0, opacity: 0.7 }} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Manual Source Form */}
      {showForm && (
        <div className="cit-panel">
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>
            {draft.editingId ? 'Quelle bearbeiten' : 'Neue Quelle erfassen'}
          </div>
          <div className="cit-form-grid">
            <div>
              <label className="field-label" htmlFor="cit-kind">Quellentyp</label>
              <select
                id="cit-kind"
                className="input"
                value={draft.kind}
                onChange={(e) => setDraft({ ...draft, kind: e.target.value as CitationKind })}
              >
                {CITATION_KINDS.map((k) => (
                  <option key={k.id} value={k.id}>{k.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="cit-year">Jahr</label>
              <input
                id="cit-year"
                className="input"
                value={draft.year}
                placeholder="z. B. 2024"
                onChange={(e) => setDraft({ ...draft, year: e.target.value })}
              />
            </div>
            {activeCourses.length > 0 && (
              <div>
                <label className="field-label" htmlFor="cit-course">Kurs (optional)</label>
                <select
                  id="cit-course"
                  className="input"
                  value={draft.courseId}
                  onChange={(e) => setDraft({ ...draft, courseId: e.target.value })}
                >
                  <option value="">Ohne Kurs</option>
                  {activeCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="cit-form-span">
              <label className="field-label" htmlFor="cit-authors">Autor:innen (mit Semikolon trennen, z. B. Müller, Anna; Schmidt, Max)</label>
              <input
                id="cit-authors"
                className="input"
                value={draft.authorsText}
                placeholder="Nachname, Vorname; Nachname, Vorname"
                onChange={(e) => setDraft({ ...draft, authorsText: e.target.value })}
              />
            </div>
            <div className="cit-form-span">
              <label className="field-label" htmlFor="cit-title">Titel *</label>
              <input
                id="cit-title"
                className="input"
                value={draft.title}
                placeholder="Titel des Werks, Artikels oder Skripts"
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-container">
                {draft.kind === 'article' ? 'Zeitschrift' : draft.kind === 'chapter' ? 'Sammelband / Buch' : 'Website / Modul'}
              </label>
              <input
                id="cit-container"
                className="input"
                value={draft.container}
                placeholder="z. B. Nature / Einführung in …"
                onChange={(e) => setDraft({ ...draft, container: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-pub">Verlag / Institution</label>
              <input
                id="cit-pub"
                className="input"
                value={draft.publisher}
                placeholder="z. B. Springer"
                onChange={(e) => setDraft({ ...draft, publisher: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-vol">Jahrgang / Band</label>
              <input
                id="cit-vol"
                className="input"
                value={draft.volume}
                placeholder="z. B. 14"
                onChange={(e) => setDraft({ ...draft, volume: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-issue">Heft / Ausgabe</label>
              <input
                id="cit-issue"
                className="input"
                value={draft.issue}
                placeholder="z. B. 2"
                onChange={(e) => setDraft({ ...draft, issue: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-pages">Seiten</label>
              <input
                id="cit-pages"
                className="input"
                value={draft.pages}
                placeholder="z. B. 112–128"
                onChange={(e) => setDraft({ ...draft, pages: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-doi">DOI</label>
              <input
                id="cit-doi"
                className="input"
                value={draft.doi}
                placeholder="10.xxxx/..."
                onChange={(e) => setDraft({ ...draft, doi: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-isbn">ISBN</label>
              <input
                id="cit-isbn"
                className="input"
                value={draft.isbn}
                placeholder="978-3-..."
                onChange={(e) => setDraft({ ...draft, isbn: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-url">URL</label>
              <input
                id="cit-url"
                className="input"
                value={draft.url}
                placeholder="https://..."
                onChange={(e) => setDraft({ ...draft, url: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cit-acc">Abrufdatum</label>
              <input
                id="cit-acc"
                type="date"
                className="input"
                value={draft.accessed}
                onChange={(e) => setDraft({ ...draft, accessed: e.target.value })}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                setShowForm(false);
                setDraft(emptyDraft(targetCourseId));
              }}
            >
              Abbrechen
            </button>
            <button type="button" className="btn primary sm" onClick={handleSaveDraft}>
              {draft.editingId ? 'Änderungen speichern' : 'Quelle hinzufügen'}
            </button>
          </div>
        </div>
      )}

      {/* Search & Export Toolbar */}
      <div className="cit-bar">
        <div style={{ position: 'relative', flex: 1, minWidth: 190 }}>
          <IconSearch
            size={14}
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}
          />
          <input
            type="search"
            className="input"
            style={{ paddingLeft: 32 }}
            value={search}
            placeholder="Quellen, Autor:innen oder Zitate durchsuchen …"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="cit-actions">
          <button
            type="button"
            className={`btn sm${exportTab === 'bib' ? ' primary' : ''}`}
            disabled={filteredEntries.length === 0}
            onClick={() => setExportTab((t) => (t === 'bib' ? 'none' : 'bib'))}
          >
            <IconDoc size={14} />
            <span>Literaturverzeichnis ({filteredEntries.length})</span>
          </button>
          <button
            type="button"
            className={`btn sm${exportTab === 'bibtex' ? ' primary' : ''}`}
            disabled={filteredEntries.length === 0}
            onClick={() => setExportTab((t) => (t === 'bibtex' ? 'none' : 'bibtex'))}
          >
            <span>BibTeX</span>
          </button>
        </div>
      </div>

      {/* Export Drawer */}
      {exportTab !== 'none' && filteredEntries.length > 0 && (
        <div className="cit-panel">
          <div className="cit-meta-row">
            <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>
              {exportTab === 'bib'
                ? `Literaturverzeichnis · ${activeStyleMeta.label} (${filteredEntries.length} Quellen)`
                : `BibTeX-Export (${filteredEntries.length} Einträge)`}
            </strong>
            <div className="cit-actions">
              <button
                type="button"
                className="btn sm primary"
                onClick={() =>
                  void copyText(
                    exportTab === 'bib' ? bibliographyText : bibTexText,
                    `export-${exportTab}`,
                    exportTab === 'bib' ? 'Literaturverzeichnis kopiert.' : 'BibTeX kopiert.',
                  )
                }
              >
                {copiedId === `export-${exportTab}` ? <IconCheck size={14} /> : <IconCopy size={14} />}
                <span>Kopieren</span>
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() => {
                  const content = exportTab === 'bib' ? bibliographyText : bibTexText;
                  const ext = exportTab === 'bib' ? 'txt' : 'bib';
                  download(`literatur-${style}.${ext}`, content);
                }}
              >
                <IconDownload size={14} />
                <span>.{exportTab === 'bib' ? 'txt' : 'bib'}</span>
              </button>
              {exportTab === 'bib' && (
                <button
                  type="button"
                  className="btn sm"
                  onClick={() =>
                    insertIntoCourseNote(
                      `## Literaturverzeichnis (${activeStyleMeta.label})\n\n${bibliographyText}`,
                      'Literaturverzeichnis',
                    )
                  }
                >
                  <IconNote size={14} />
                  <span>Als Kurs-Notiz</span>
                </button>
              )}
            </div>
          </div>
          <pre className="cit-pre">{exportTab === 'bib' ? bibliographyText : bibTexText}</pre>
        </div>
      )}

      {/* Source List */}
      {filteredEntries.length === 0 ? (
        <div className="cit-panel cit-panel-soft" style={{ textAlign: 'center', padding: '26px 16px' }}>
          <div style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>Noch keine Quellen gespeichert</div>
          <div className="muted" style={{ fontSize: 13 }}>
            Gib oben eine DOI ein, übernimm ein Kurs-PDF mit 1 Klick oder lege deine erste Quelle manuell an.
          </div>
        </div>
      ) : (
        <div className="cit-list">
          {filteredEntries.map((entry, idx) => {
            const fullRef = formatCitation(entry, style, idx + 1);
            const pageVal = pageByEntry[entry.id] ?? '';
            const inText = formatInTextCitation(entry, style, pageVal, idx + 1);
            const firstAuthor = entry.authors[0] ? entry.authors[0].split(',')[0].trim() : entry.title.slice(0, 32);
            const firstQuote = entry.quotes?.[0];
            const cardFront = `Welche zentrale Aussage bzw. These stammt von ${firstAuthor} (${entry.year || 'o. J.'})?`;
            const cardBack = firstQuote
              ? `„${firstQuote.text}“ ${formatInTextCitation(entry, style, firstQuote.page, idx + 1)}\n\n${firstQuote.note ? `${firstQuote.note}\n\n` : ''}Quelle: ${fullRef}`
              : `${entry.title}\n\nQuelle: ${fullRef}`;
            const kindLabel = CITATION_KINDS.find((k) => k.id === entry.kind)?.label ?? entry.kind;
            const entryCourse = entry.courseId ? courseMap.get(entry.courseId)?.name : undefined;
            const quotesOpen = openQuotesId === entry.id;

            return (
              <div key={entry.id} className="cit-item">
                <div className="cit-meta-row">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <span className="cit-badge">{kindLabel}</span>
                    {entryCourse && <span className="muted" style={{ fontSize: 12 }}>{entryCourse}</span>}
                    {entry.quotes && entry.quotes.length > 0 && (
                      <span className="muted" style={{ fontSize: 12 }}>
                        · {entry.quotes.length} {entry.quotes.length === 1 ? 'Zitat' : 'Zitate'}
                      </span>
                    )}
                  </div>
                  <div className="cit-actions">
                    <button
                      type="button"
                      className="btn ghost sm"
                      title="Vollbeleg kopieren"
                      onClick={() => void copyText(fullRef, `full-${entry.id}`, 'Vollbeleg kopiert.')}
                    >
                      {copiedId === `full-${entry.id}` ? <IconCheck size={14} /> : <IconCopy size={14} />}
                      <span>Vollbeleg</span>
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      title="Bearbeiten"
                      onClick={() => {
                        setDraft(entryToDraft(entry));
                        setShowForm(true);
                      }}
                    >
                      <IconEdit size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      title="Löschen"
                      onClick={() => handleDeleteEntry(entry.id)}
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                </div>

                <div className="cit-ref-text">{fullRef}</div>

                {/* Live In-Text Reference + Note Insert + Flashcard Bridge */}
                <div className="cit-intext-bar">
                  <span className="muted" style={{ fontSize: 12 }}>Kurzbeleg:</span>
                  <code className="cit-code">{inText}</code>
                  <input
                    type="text"
                    className="input"
                    style={{ width: 76, padding: '3px 7px', fontSize: 12.5 }}
                    placeholder="S. …"
                    aria-label="Seitenzahl für Kurzbeleg"
                    value={pageVal}
                    onChange={(e) => setPageByEntry((prev) => ({ ...prev, [entry.id]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => void copyText(inText, `in-${entry.id}`, 'Kurzbeleg kopiert.')}
                  >
                    {copiedId === `in-${entry.id}` ? <IconCheck size={13} /> : <IconCopy size={13} />}
                    <span>Kopieren</span>
                  </button>
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => insertIntoCourseNote(inText, 'Literatur & Zitate', entry.courseId)}
                  >
                    <IconNote size={13} />
                    <span>In Notiz</span>
                  </button>
                  <SaveCardButton
                    front={cardFront}
                    back={cardBack}
                    hint={inText}
                    defaultCourseId={entry.courseId ?? targetCourseId}
                    label="Thesen-Karte"
                    compact
                  />
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => setOpenQuotesId(quotesOpen ? null : entry.id)}
                  >
                    <span>{quotesOpen ? 'Zitate ausblenden' : `Direktzitate (${entry.quotes?.length ?? 0})`}</span>
                  </button>
                </div>

                {/* Direct Quotes Panel */}
                {quotesOpen && (
                  <div className="cit-quotes">
                    {(entry.quotes ?? []).map((q) => {
                      const qCite = formatInTextCitation(entry, style, q.page, idx + 1);
                      const qFormatted = `„${q.text}“ ${qCite}`;
                      return (
                        <div key={q.id} className="cit-quote-row">
                          <div style={{ flex: 1, minWidth: 180 }}>
                            <div style={{ color: 'var(--ink)' }}>„{q.text}“</div>
                            <div className="muted" style={{ fontSize: 12, marginTop: 3 }}>
                              {qCite}
                              {q.note ? ` · ${q.note}` : ''}
                            </div>
                          </div>
                          <div className="cit-actions">
                            <button
                              type="button"
                              className="btn ghost sm"
                              onClick={() => void copyText(qFormatted, `q-${q.id}`, 'Direktzitat kopiert.')}
                            >
                              {copiedId === `q-${q.id}` ? <IconCheck size={13} /> : <IconCopy size={13} />}
                            </button>
                            <button
                              type="button"
                              className="btn ghost sm"
                              title="Direktzitat in Kurs-Notiz einfügen"
                              onClick={() =>
                                insertIntoCourseNote(`> ${qFormatted}${q.note ? `\n> *Notiz: ${q.note}*` : ''}`, 'Literatur & Zitate', entry.courseId)
                              }
                            >
                              <IconNote size={13} />
                            </button>
                            <SaveCardButton
                              front={`Wofür steht dieses Zitat von ${firstAuthor} (${entry.year || 'o. J.'})?\n\n„${q.text}“`}
                              back={`${q.note ? `${q.note}\n\n` : ''}${qFormatted}\n${fullRef}`}
                              hint={qCite}
                              defaultCourseId={entry.courseId ?? targetCourseId}
                              label="Karte"
                              compact
                            />
                            <button
                              type="button"
                              className="btn ghost sm"
                              title="Zitat löschen"
                              onClick={() => handleDeleteQuote(entry.id, q.id)}
                            >
                              <IconTrash size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start' }}>
                      <textarea
                        className="input"
                        rows={2}
                        style={{ flex: '2 1 220px' }}
                        placeholder="Direktzitat einfügen …"
                        value={quoteText}
                        onChange={(e) => setQuoteText(e.target.value)}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: '1 1 140px' }}>
                        <input
                          className="input"
                          placeholder="Seite (z. B. 42)"
                          value={quotePage}
                          onChange={(e) => setQuotePage(e.target.value)}
                        />
                        <input
                          className="input"
                          placeholder="Eigene Notiz (optional)"
                          value={quoteNote}
                          onChange={(e) => setQuoteNote(e.target.value)}
                        />
                      </div>
                      <button
                        type="button"
                        className="btn primary sm"
                        disabled={!quoteText.trim()}
                        onClick={() => handleAddQuote(entry.id)}
                      >
                        <IconPlus size={14} />
                        <span>Zitat speichern</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
