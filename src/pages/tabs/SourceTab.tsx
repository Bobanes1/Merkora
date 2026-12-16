import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { CreateWithAI } from '../../components/CreateWithAI';
import { FileViewer } from '../../components/FileViewer';
import { IconDoc, IconDownload, IconNote, IconSparkle, IconStar, IconTrash, IconUpload } from '../../components/Icons';
import { ConfirmModal } from '../../components/Modal';
import { PdfStudio } from '../../components/PdfStudio';
import { StartSkillModal } from '../../components/StartSkillModal';
import { materialFrom } from '../../lib/ai';
import { fileSize } from '../../lib/courseDocs';
import { attachFiles, deckFileBlob, removeDeckFile } from '../../lib/deckFiles';
import { FILE_KIND_LABEL, fileKind, type FileKind } from '../../lib/fileKind';
import { MATERIAL_ACCEPT, readFileText } from '../../lib/files';
import { updateDeck, type Deck, type DeckFile } from '../../lib/store';
import { download } from '../../lib/util';

type FilterGroup = 'all' | 'pdf' | 'slides' | 'docs' | 'image' | 'text';

const FILTER_LABELS: Record<FilterGroup, string> = {
  all: 'Alle',
  pdf: 'PDF',
  slides: 'Folien',
  docs: 'Dokumente',
  image: 'Bilder',
  text: 'Text',
};

function groupOfKind(k: FileKind): Exclude<FilterGroup, 'all'> {
  if (k === 'pdf') return 'pdf';
  if (k === 'powerpoint' || k === 'odp') return 'slides';
  if (k === 'word' || k === 'odt' || k === 'csv') return 'docs';
  if (k === 'image') return 'image';
  return 'text';
}

export default function SourceTab({ deck, onStudyCards }: { deck: Deck; onStudyCards?: (ids: string[], label: string) => void }) {
  const [text, setText] = useState(deck.source);
  const [saved, setSaved] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ai, setAi] = useState(false);
  const [skillModal, setSkillModal] = useState(false);
  const [pending, setPending] = useState<File[] | null>(null);
  const [dragOver, setDragOver] = useState(false);

  // Two-state Material Hub: null -> overview grid; fileId -> continuous-scroll PdfStudio
  const [activePdfId, setActivePdfId] = useState<string | null>(null);
  const [viewerFile, setViewerFile] = useState<DeckFile | null>(null);
  const [delFile, setDelFile] = useState<DeckFile | null>(null);
  const [textOpen, setTextOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<FilterGroup>('all');

  const files = deck.files ?? [];
  const hasFiles = files.length > 0;
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText(deck.source);
    setSaved(true);
  }, [deck.id, deck.source]);

  useEffect(() => {
    if (saved) return;
    const t = setTimeout(() => {
      updateDeck(deck.id, { source: text });
      setSaved(true);
    }, 600);
    return () => clearTimeout(t);
  }, [text, saved, deck.id]);

  // If the currently opened PDF was removed, cleanly return to the overview
  useEffect(() => {
    if (activePdfId && !files.some((f) => f.id === activePdfId)) {
      setActivePdfId(null);
    }
  }, [activePdfId, files]);

  const cardCountsByFile = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of deck.cards) {
      const fid = c.sourceRef?.fileId;
      if (fid) map.set(fid, (map.get(fid) ?? 0) + 1);
    }
    return map;
  }, [deck.cards]);

  const hlCountsByFile = useMemo(() => {
    const map = new Map<string, number>();
    for (const h of deck.highlights ?? []) {
      map.set(h.fileId, (map.get(h.fileId) ?? 0) + 1);
    }
    return map;
  }, [deck.highlights]);

  const availableGroups = useMemo(() => {
    const present = new Set<Exclude<FilterGroup, 'all'>>();
    for (const f of files) present.add(groupOfKind(fileKind(f.name, f.type ?? 'application/pdf')));
    return (['pdf', 'slides', 'docs', 'image', 'text'] as const).filter((g) => present.has(g));
  }, [files]);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files.filter((f) => {
      const k = fileKind(f.name, f.type ?? 'application/pdf');
      if (group !== 'all' && groupOfKind(k) !== group) return false;
      if (q && !f.name.toLowerCase().includes(q) && !FILE_KIND_LABEL[k].toLowerCase().includes(q)) return false;
      return true;
    });
  }, [files, group, query]);

  const onFiles = (list?: FileList | File[] | null) => {
    const all = Array.from(list ?? []);
    if (!all.length) return;
    if (text.trim()) setPending(all);
    else void addFiles(all, true);
  };

  /** Keeps the files and appends their text (only if `withText`); a broken file does not stop the others. */
  const addFiles = async (all: File[], withText: boolean) => {
    setPending(null);
    setBusy(true);
    setError('');
    const failed: string[] = [];
    for (const f of all) {
      if (!withText) continue;
      try {
        const t = await readFileText(f);
        setText((prev) => (prev.trim() ? prev + '\n\n' : '') + t);
        setSaved(false);
      } catch (e) {
        failed.push(`${f.name}: ${(e as Error).message}`);
      }
    }
    try {
      await attachFiles(deck.id, all);
    } catch (e) {
      failed.push(`Datei konnte nicht gespeichert werden: ${(e as Error).message}`);
    }
    setBusy(false);
    if (failed.length) setError(failed.join('\n'));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer?.files?.length) {
      void onFiles(e.dataTransfer.files);
    }
  };

  const skillMaterial = text.trim() || materialFrom(deck.source, deck.cards);

  const textEditor = (
    <div className="mat-text-wrap">
      <textarea
        className="input source-text"
        rows={hasFiles ? 12 : 16}
        placeholder="Füge hier Notizen, Skript-Auszüge oder Text aus PDF, Word oder PowerPoint ein …"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
      />
      <p className="muted small" style={{ margin: '6px 0 0' }}>
        {text.length.toLocaleString('de-DE')} Zeichen · automatisch gespeichert als Grundlage für KI-Karten &amp; Skills
      </p>
    </div>
  );

  return (
    <div
      className={`panel source${dragOver ? ' mat-drop-active' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!dragOver) setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false);
      }}
      onDrop={handleDrop}
    >
      <div className="toolbar">
        <div>
          <b className="toolbar-title">Lernmaterial</b>
          <p className="muted small">
            {hasFiles ? `${files.length} ${files.length === 1 ? 'Datei' : 'Dateien'} · ` : ''}
            {text.length.toLocaleString('de-DE')} Zeichen · {saved ? 'Gespeichert' : 'Wird gespeichert …'}
          </p>
        </div>
        <span className="grow" />
        <button type="button" className="btn outline sm" onClick={() => fileRef.current?.click()} disabled={busy}>
          <IconUpload size={15} /> {busy ? 'Wird gelesen …' : 'Dateien hinzufügen'}
        </button>
        <button type="button" className="btn outline sm" onClick={() => setSkillModal(true)} disabled={skillMaterial.trim().length < 20}>
          <IconStar size={14} /> Als Skill starten
        </button>
        <button type="button" className="btn primary sm" onClick={() => setAi(true)} disabled={text.trim().length < 40}>
          <IconSparkle size={15} /> Karten daraus erstellen
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          accept={MATERIAL_ACCEPT}
          onChange={(e) => {
            void onFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {pending && (
        <div className="form-warn source-ask">
          Im Lernmaterial steht schon Text. Sollen die Dateien nur gespeichert werden (zum Ansehen), oder soll ihr Text zusätzlich angehängt werden?
          <div className="source-ask-actions">
            <button type="button" className="btn primary sm" onClick={() => void addFiles(pending, false)}>
              Nur Dateien speichern
            </button>
            <button type="button" className="btn outline sm" onClick={() => void addFiles(pending, true)}>
              Text auch anhängen
            </button>
            <button type="button" className="btn ghost sm" onClick={() => setPending(null)}>
              Abbrechen
            </button>
          </div>
        </div>
      )}

      {activePdfId ? (
        <PdfStudio
          deck={deck}
          initialFileId={activePdfId}
          onStudyCards={onStudyCards}
          onBack={() => setActivePdfId(null)}
        />
      ) : (
        <div className="mat-hub">
          {hasFiles ? (
            <>
              {files.length >= 2 && (
                <div className="mat-filter-bar">
                  <input
                    type="search"
                    className="input sm mat-search"
                    placeholder="Dateien durchsuchen …"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  {availableGroups.length > 1 && (
                    <div className="mat-filter-pills" role="tablist" aria-label="Dateityp filtern">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={group === 'all'}
                        className={`chip sm${group === 'all' ? ' on' : ''}`}
                        onClick={() => setGroup('all')}
                      >
                        Alle ({files.length})
                      </button>
                      {availableGroups.map((g) => (
                        <button
                          key={g}
                          type="button"
                          role="tab"
                          aria-selected={group === g}
                          className={`chip sm${group === g ? ' on' : ''}`}
                          onClick={() => setGroup(g)}
                        >
                          {FILTER_LABELS[g]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="mat-grid">
                {filteredFiles.map((f) => {
                  const k = fileKind(f.name, f.type ?? 'application/pdf');
                  const isPdf = k === 'pdf';
                  const cardsCount = cardCountsByFile.get(f.id) ?? 0;
                  const hlCount = hlCountsByFile.get(f.id) ?? 0;
                  return (
                    <article key={f.id} className={`mat-card${isPdf ? ' is-pdf' : ''}`}>
                      <button
                        type="button"
                        className="mat-card-main"
                        onClick={() => {
                          if (isPdf) setActivePdfId(f.id);
                          else setViewerFile(f);
                        }}
                        title={isPdf ? `${f.name} im PDF-Lesemodus öffnen` : `${f.name} ansehen`}
                      >
                        <div className="mat-card-top">
                          <span className={`file-ico k-${k}`} aria-hidden="true">
                            <IconDoc size={18} />
                          </span>
                          <span className="mat-kind-badge">{FILE_KIND_LABEL[k]}</span>
                        </div>
                        <b className="mat-card-title">{f.name}</b>
                        <small className="muted">
                          {fileSize(f.size)} · {new Date(f.addedAt).toLocaleDateString('de-DE')}
                        </small>
                        <div className="mat-card-pills">
                          {isPdf && <span className="mat-pill primary">Durchscrollen &amp; markieren</span>}
                          {cardsCount > 0 && (
                            <span className="mat-pill">
                              {cardsCount} {cardsCount === 1 ? 'Karte' : 'Karten'}
                            </span>
                          )}
                          {hlCount > 0 && (
                            <span className="mat-pill">
                              {hlCount} {hlCount === 1 ? 'Markierung' : 'Markierungen'}
                            </span>
                          )}
                        </div>
                      </button>
                      <div className="mat-card-acts">
                        <button
                          type="button"
                          className="icon-btn sm"
                          aria-label={`${f.name} herunterladen`}
                          title="Herunterladen"
                          onClick={() => void deckFileBlob(f.id).then((b) => b && download(f.name, b, f.type))}
                        >
                          <IconDownload size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn sm"
                          aria-label={`${f.name} entfernen`}
                          title="Entfernen"
                          onClick={() => setDelFile(f)}
                        >
                          <IconTrash size={14} />
                        </button>
                      </div>
                    </article>
                  );
                })}

                <article className={`mat-card is-text${textOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="mat-card-main"
                    onClick={() => setTextOpen((v) => !v)}
                    aria-expanded={textOpen}
                  >
                    <div className="mat-card-top">
                      <span className="file-ico k-text" aria-hidden="true">
                        <IconNote size={18} />
                      </span>
                      <span className="mat-kind-badge">Textquelle</span>
                    </div>
                    <b className="mat-card-title">Herausgelesener Text &amp; Notizen</b>
                    <small className="muted">
                      {text.length.toLocaleString('de-DE')} Zeichen · {textOpen ? 'Ausblenden' : 'Ansehen & bearbeiten'}
                    </small>
                    {text.trim() && (
                      <p className="mat-text-preview">{text.trim().slice(0, 110)}{text.trim().length > 110 ? ' …' : ''}</p>
                    )}
                  </button>
                </article>
              </div>

              {filteredFiles.length === 0 && (
                <p className="muted small" style={{ margin: '4px 0 0' }}>
                  Keine passende Datei für diese Filterauswahl gefunden.
                </p>
              )}

              {textOpen && textEditor}
            </>
          ) : (
            <>
              <button type="button" className="mat-dropzone" onClick={() => fileRef.current?.click()} disabled={busy}>
                <IconUpload size={20} />
                <span>
                  <b>PDFs, Folien, Word-Dokumente oder Bilder hinzufügen</b>
                  <small className="muted">Hier klicken oder Dateien einfach hineinziehen – PDFs lassen sich komplett durchscrollen.</small>
                </span>
              </button>
              {textEditor}
            </>
          )}
        </div>
      )}

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {viewerFile && <FileViewer file={viewerFile} deck={deck} onClose={() => setViewerFile(null)} />}
      {delFile && (
        <ConfirmModal
          title="Datei entfernen?"
          text={`„${delFile.name}“ wird aus dem Deck entfernt. Der daraus gelesene Text und deine Karten bleiben.`}
          confirm="Entfernen"
          onClose={() => setDelFile(null)}
          onConfirm={() => void removeDeckFile(deck.id, delFile.id)}
        />
      )}
      {ai && <CreateWithAI deckId={deck.id} onClose={() => setAi(false)} />}
      {skillModal && (
        <StartSkillModal
          initialTopic={deck.name}
          material={skillMaterial}
          files={deck.files}
          courseId={deck.courseId}
          onClose={() => setSkillModal(false)}
        />
      )}
    </div>
  );
}
