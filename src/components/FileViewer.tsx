import { invoke } from '@tauri-apps/api/core';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { audioTranscribeInfo, hasKey, transcribeAudio } from '../lib/ai';
import { cardFrontText } from '../lib/content';
import { fileSize, stemOfName } from '../lib/courseDocs';
import { deckFileBlob } from '../lib/deckFiles';
import { inTauri, isAndroid, openLocalPath } from '../lib/desktop';
import { FILE_KIND_LABEL, fileKind } from '../lib/fileKind';
import { openPdf } from '../lib/files';
import type { Slide } from '../lib/officeHtml';
import {
  PDF_HIGHLIGHT_COLORS,
  PDF_PEN_COLORS,
  buildAnnotatedPdfBytes,
  emptyPdfAnnotations,
  eraseNearPoint,
  simplifyStrokePoints,
  type PdfAnnotationDoc,
  type PdfMarginNote,
} from '../lib/pdfAnnotations';
import { addCards, addCourseMaterials, addCourseNote, addDeck, setPdfAnnotations, useData, type Deck, type DeckFile } from '../lib/store';
import { notify } from '../lib/undo';
import { download } from '../lib/util';
import { CreateWithAI } from './CreateWithAI';
import { IconCards, IconCheck, IconClose, IconDownload, IconNote, IconPlay, IconPlus, IconSparkle } from './Icons';
import { Markdown } from './Markdown';
import { RsvpOverlay } from './RsvpOverlay';
import { SlideViewer } from './SlideViewer';
import { StartSkillModal } from './StartSkillModal';
import { useFocusTrap } from './useFocusTrap';

type Content =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'error'; text: string }
  | { kind: 'pdf'; blob: Blob }
  | { kind: 'image'; blob: Blob }
  | { kind: 'audio'; blob: Blob }
  | { kind: 'video'; blob: Blob }
  | { kind: 'binary'; blob: Blob }
  | { kind: 'html'; html: string }
  | { kind: 'slides'; slides: Slide[] }
  | { kind: 'markdown'; text: string }
  | { kind: 'table'; rows: string[][] }
  | { kind: 'text'; text: string };

async function load(file: DeckFile, directBlob?: Blob): Promise<Content> {
  const blob = directBlob ?? (await deckFileBlob(file.id));
  if (!blob) return { kind: 'missing' };
  const k = fileKind(file.name, file.type ?? 'application/pdf');
  if (k === 'pdf') return { kind: 'pdf', blob };
  if (k === 'image') return { kind: 'image', blob };
  if (k === 'audio') return { kind: 'audio', blob };
  if (k === 'video') return { kind: 'video', blob };
  if (k === 'other') return { kind: 'binary', blob };
  if (k === 'word' || k === 'powerpoint' || k === 'odt' || k === 'odp') {
    const [{ unzipSync }, office, text] = await Promise.all([import('fflate'), import('../lib/officeHtml'), import('../lib/officeText')]);
    const zip = unzipSync(new Uint8Array(await blob.arrayBuffer()));
    if (k === 'word') return { kind: 'html', html: office.docxHtml(zip) };
    if (k === 'powerpoint') return { kind: 'slides', slides: office.pptxSlides(zip) };
    return { kind: 'text', text: text.odfText(zip) };
  }
  const t = await blob.text();
  if (k === 'markdown') return { kind: 'markdown', text: t };
  if (k === 'csv') {
    const { csvRows } = await import('../lib/officeHtml');
    return { kind: 'table', rows: csvRows(t) };
  }
  if (k === 'html') return { kind: 'text', text: new DOMParser().parseFromString(t, 'text/html').body.innerText };
  return { kind: 'text', text: t };
}

type AnnoTool = 'view' | 'highlight' | 'pen' | 'note' | 'eraser';

/** A PDF as a document: every page below each other, drawn only when it comes into view; zoom + vector annotations. */
function PdfDocument({
  blob,
  fileId,
  fileName,
  initialPage,
  onPageChange,
  onMakeCard,
}: {
  blob: Blob;
  fileId: string;
  fileName: string;
  initialPage?: number;
  onPageChange?: (n: number) => void;
  onMakeCard?: (front: string, back: string, page: number) => void;
}) {
  const data = useData();
  const [doc, setDoc] = useState<Awaited<ReturnType<typeof openPdf>> | null>(null);
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(initialPage && initialPage > 0 ? initialPage : 1);
  const didJumpRef = useRef(false);
  const [urls, setUrls] = useState<Record<number, string>>({});
  const [tool, setTool] = useState<AnnoTool>('view');
  const [hlColor, setHlColor] = useState<string>(PDF_HIGHLIGHT_COLORS[0]);
  const [penColor, setPenColor] = useState<string>(PDF_PEN_COLORS[0]);
  const [draftStroke, setDraftStroke] = useState<{ page: number; points: [number, number][]; kind: 'pen' | 'highlighter'; color: string } | null>(null);
  const [erasingPage, setErasingPage] = useState<number | null>(null);
  const [undoStack, setUndoStack] = useState<PdfAnnotationDoc[]>([]);
  const [activeNote, setActiveNote] = useState<{ id?: string; page: number; x: number; y: number; text: string } | null>(null);
  const [exporting, setExporting] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pending = useRef(new Set<string>());

  const savedAnno = data.pdfAnnotations?.find((x) => x.id === fileId) ?? emptyPdfAnnotations(fileId, fileName);
  const hasAnnotations = savedAnno.strokes.length > 0 || savedAnno.highlights.length > 0 || savedAnno.notes.length > 0;

  const commitAnno = (next: PdfAnnotationDoc) => {
    setUndoStack((s) => [...s.slice(-19), savedAnno]);
    setPdfAnnotations(next);
  };

  const undoAnno = () => {
    const prev = undoStack[undoStack.length - 1];
    if (!prev) return;
    setUndoStack((s) => s.slice(0, -1));
    setPdfAnnotations(prev);
  };

  const exportAnnotatedPdf = async () => {
    setExporting(true);
    try {
      const raw = new Uint8Array(await blob.arrayBuffer());
      const out = await buildAnnotatedPdfBytes(raw, savedAnno);
      const stem = fileName.replace(/\.pdf$/i, '') || 'dokument';
      download(`${stem}-annotiert.pdf`, new Blob([new Uint8Array(out)], { type: 'application/pdf' }), 'application/pdf');
      notify('Annotiertes PDF exportiert');
    } catch (e) {
      notify(`Export fehlgeschlagen: ${(e as Error).message}`);
    } finally {
      setExporting(false);
    }
  };

  const normCoords = (e: ReactPointerEvent<SVGSVGElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    const y = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
    return [x, y];
  };

  const onSvgDown = (pageNum: number, e: ReactPointerEvent<SVGSVGElement>) => {
    if (tool === 'view') return;
    e.preventDefault();
    const [nx, ny] = normCoords(e);
    if (tool === 'note') {
      setActiveNote({ page: pageNum, x: nx, y: ny, text: '' });
      return;
    }
    if (tool === 'eraser') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setErasingPage(pageNum);
      commitAnno(eraseNearPoint(savedAnno, pageNum, nx, ny));
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraftStroke({
      page: pageNum,
      points: [[nx, ny]],
      kind: tool === 'highlight' ? 'highlighter' : 'pen',
      color: tool === 'highlight' ? hlColor : penColor,
    });
  };

  const onSvgMove = (pageNum: number, e: ReactPointerEvent<SVGSVGElement>) => {
    if (erasingPage === pageNum) {
      const [nx, ny] = normCoords(e);
      const erased = eraseNearPoint(savedAnno, pageNum, nx, ny);
      if (erased.strokes.length !== savedAnno.strokes.length || erased.highlights.length !== savedAnno.highlights.length) {
        setPdfAnnotations(erased);
      }
      return;
    }
    if (!draftStroke || draftStroke.page !== pageNum) return;
    const [nx, ny] = normCoords(e);
    setDraftStroke((d) => (d ? { ...d, points: [...d.points, [nx, ny]] } : null));
  };

  const onSvgUp = (pageNum: number) => {
    if (erasingPage === pageNum) {
      setErasingPage(null);
      return;
    }
    if (!draftStroke || draftStroke.page !== pageNum) return;
    const pts = simplifyStrokePoints(draftStroke.points);
    setDraftStroke(null);
    if (pts.length < 2) return;
    commitAnno({
      ...savedAnno,
      strokes: [
        ...savedAnno.strokes,
        {
          id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          page: pageNum,
          color: draftStroke.color,
          width: draftStroke.kind === 'highlighter' ? 0.022 : 0.0038,
          kind: draftStroke.kind,
          points: pts,
        },
      ],
      updatedAt: Date.now(),
    });
  };

  const saveNoteDraft = () => {
    if (!activeNote) return;
    const clean = activeNote.text.trim();
    if (!clean) {
      setActiveNote(null);
      return;
    }
    if (activeNote.id) {
      commitAnno({
        ...savedAnno,
        notes: savedAnno.notes.map((n) => (n.id === activeNote.id ? { ...n, text: clean } : n)),
        updatedAt: Date.now(),
      });
    } else {
      const created: PdfMarginNote = {
        id: `pn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        page: activeNote.page,
        x: activeNote.x,
        y: activeNote.y,
        text: clean,
        color: hlColor,
        createdAt: Date.now(),
      };
      commitAnno({ ...savedAnno, notes: [...savedAnno.notes, created], updatedAt: Date.now() });
    }
    setActiveNote(null);
  };

  useEffect(() => {
    onPageChange?.(page);
  }, [page, onPageChange]);

  useEffect(() => {
    let alive = true;
    let opened: Awaited<ReturnType<typeof openPdf>> | null = null;
    openPdf(blob)
      .then((d) => (alive ? (opened = d, setDoc(d)) : d.close()))
      .catch(() => alive && setError('Dieses PDF konnte nicht geöffnet werden.'));
    return () => {
      alive = false;
      opened?.close();
    };
  }, [blob]);
  useEffect(() => () => Object.values(urls).forEach((u) => URL.revokeObjectURL(u)), []); // eslint-disable-line react-hooks/exhaustive-deps

  // draw pages close to the view (sharp for the current zoom)
  useEffect(() => {
    if (!doc || !box.current) return;
    const width = Math.min(2400, Math.round((box.current.clientWidth * zoom * (window.devicePixelRatio || 1)) / 100));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const n = Number((e.target as HTMLElement).dataset.page);
          if (e.isIntersecting && e.intersectionRatio > 0.4) setPage(n);
          const key = `${n}:${width}`;
          if (!e.isIntersecting || pending.current.has(key)) continue;
          pending.current.add(key);
          void doc.render(n, width).then((b) => setUrls((u) => ({ ...u, [n]: URL.createObjectURL(b) })));
        }
      },
      { root: box.current, rootMargin: '600px 0px', threshold: [0, 0.4] },
    );
    box.current.querySelectorAll('[data-page]').forEach((el) => io.observe(el));
    if (initialPage && initialPage > 1 && !didJumpRef.current) {
      didJumpRef.current = true;
      const target = Math.max(1, Math.min(doc.pages, initialPage));
      setPage(target);
      requestAnimationFrame(() => {
        box.current?.querySelector(`[data-page="${target}"]`)?.scrollIntoView({ block: 'start' });
      });
    }
    return () => io.disconnect();
  }, [doc, zoom, initialPage]);

  if (error) return <p className="fv-msg">{error}</p>;
  if (!doc) return <p className="fv-msg">PDF wird geöffnet …</p>;
  const go = (n: number) => box.current?.querySelector(`[data-page="${Math.max(1, Math.min(doc.pages, n))}"]`)?.scrollIntoView({ block: 'start' });
  const activeColors = tool === 'pen' ? PDF_PEN_COLORS : PDF_HIGHLIGHT_COLORS;
  const activeColor = tool === 'pen' ? penColor : hlColor;

  return (
    <div className="fv-pdf">
      <div className="fv-bar fv-anno-bar">
        <button type="button" className="icon-btn" aria-label="Kleiner" onClick={() => setZoom((z) => Math.max(50, z - 25))}>
          −
        </button>
        <button type="button" className="btn ghost sm" onClick={() => setZoom(100)} title="Auf Breite">
          {zoom} %
        </button>
        <button type="button" className="icon-btn" aria-label="Größer" onClick={() => setZoom((z) => Math.min(250, z + 25))}>
          +
        </button>

        <span className="fv-anno-sep" aria-hidden="true" />

        <div className="seg compact" role="toolbar" aria-label="PDF-Annotation">
          {(
            [
              ['view', 'Lesen'],
              ['highlight', 'Textmarker'],
              ['pen', 'Stift'],
              ['note', 'Notiz'],
              ['eraser', 'Radierer'],
            ] as [AnnoTool, string][]
          ).map(([id, label]) => (
            <button key={id} type="button" className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>
              {label}
            </button>
          ))}
        </div>

        {(tool === 'highlight' || tool === 'pen' || tool === 'note') && (
          <div className="fv-anno-colors" role="group" aria-label="Farbe wählen">
            {activeColors.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Farbe ${c}`}
                className={`fv-anno-dot${activeColor === c ? ' on' : ''}`}
                style={{ background: c }}
                onClick={() => (tool === 'pen' ? setPenColor(c) : setHlColor(c))}
              />
            ))}
          </div>
        )}

        {undoStack.length > 0 && (
          <button type="button" className="btn ghost sm" onClick={undoAnno} title="Letzte Markierung rückgängig">
            ↶ Rückgängig
          </button>
        )}

        {hasAnnotations && (
          <button type="button" className="btn outline sm" disabled={exporting} onClick={() => void exportAnnotatedPdf()} title="PDF mit eingebrannten Markierungen speichern">
            <IconDownload size={13} /> {exporting ? 'Export …' : 'Annotiertes PDF'}
          </button>
        )}

        <span className="grow" />
        <button
          type="button"
          className="btn ghost sm"
          title="Seiten-Verweis [[Datei#pSeite]] für Kurs-Notizen kopieren"
          onClick={() => {
            const ref = `[[${fileName}#p${page}]]`;
            void navigator.clipboard?.writeText?.(ref);
            notify(`Zitat-Link kopiert: ${ref}`);
          }}
        >
          [[#p{page}]]
        </button>
        <label className="fv-page">
          Seite{' '}
          <input
            type="number"
            min={1}
            max={doc.pages}
            value={page}
            onChange={(e) => {
              const n = Number(e.target.value);
              setPage(n);
              go(n);
            }}
          />{' '}
          / {doc.pages}
        </label>
      </div>
      <div className="fv-scroll" ref={box}>
        {Array.from({ length: doc.pages }, (_, i) => i + 1).map((n) => {
          const pageStrokes = savedAnno.strokes.filter((s) => s.page === n);
          const pageHighlights = savedAnno.highlights.filter((h) => h.page === n);
          const pageNotes = savedAnno.notes.filter((x) => x.page === n);
          const liveDraft = draftStroke?.page === n ? draftStroke : null;

          return (
            <div key={n} className="fv-page-box" data-page={n} style={{ width: `${zoom}%` }}>
              {urls[n] ? (
                <div className="fv-page-stage">
                  <img src={urls[n]} alt={`Seite ${n}`} draggable={false} />
                  <svg
                    className={`fv-anno-svg tool-${tool}`}
                    viewBox="0 0 1000 1000"
                    preserveAspectRatio="none"
                    onPointerDown={(e) => onSvgDown(n, e)}
                    onPointerMove={(e) => onSvgMove(n, e)}
                    onPointerUp={() => onSvgUp(n)}
                    onPointerCancel={() => onSvgUp(n)}
                  >
                    {pageHighlights.map((h) => (
                      <rect
                        key={h.id}
                        x={h.x * 1000}
                        y={h.y * 1000}
                        width={h.w * 1000}
                        height={h.h * 1000}
                        fill={h.color}
                        fillOpacity={0.35}
                      />
                    ))}
                    {pageStrokes.map((s) => (
                      <polyline
                        key={s.id}
                        fill="none"
                        stroke={s.color}
                        strokeOpacity={s.kind === 'highlighter' ? 0.38 : 0.92}
                        strokeWidth={s.width * 1000}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={s.points.map(([px, py]) => `${px * 1000},${py * 1000}`).join(' ')}
                      />
                    ))}
                    {liveDraft && liveDraft.points.length >= 2 && (
                      <polyline
                        fill="none"
                        stroke={liveDraft.color}
                        strokeOpacity={liveDraft.kind === 'highlighter' ? 0.38 : 0.92}
                        strokeWidth={(liveDraft.kind === 'highlighter' ? 0.022 : 0.0038) * 1000}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={liveDraft.points.map(([px, py]) => `${px * 1000},${py * 1000}`).join(' ')}
                      />
                    )}
                  </svg>

                  {pageNotes.map((pn) => (
                    <button
                      key={pn.id}
                      type="button"
                      className="fv-anno-pin"
                      style={{ left: `${pn.x * 100}%`, top: `${pn.y * 100}%`, borderColor: pn.color }}
                      title={pn.text}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveNote({ id: pn.id, page: n, x: pn.x, y: pn.y, text: pn.text });
                      }}
                    >
                      📝
                    </button>
                  ))}

                  {activeNote && activeNote.page === n && (
                    <div
                      className="fv-anno-popover"
                      style={{ left: `${Math.min(72, activeNote.x * 100)}%`, top: `${Math.min(78, activeNote.y * 100)}%` }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <textarea
                        className="input sm"
                        rows={3}
                        autoFocus
                        placeholder="Randnotiz auf dieser Folie …"
                        value={activeNote.text}
                        onChange={(e) => setActiveNote({ ...activeNote, text: e.target.value })}
                      />
                      <div className="row-gap" style={{ marginTop: 6, flexWrap: 'wrap' }}>
                        <button type="button" className="btn primary sm" onClick={saveNoteDraft}>
                          Speichern
                        </button>
                        {onMakeCard && activeNote.text.trim() && (
                          <button
                            type="button"
                            className="btn outline sm"
                            onClick={() => {
                              const txt = activeNote.text.trim();
                              saveNoteDraft();
                              onMakeCard(txt.split('\n')[0].slice(0, 70), txt, n);
                            }}
                          >
                            <IconCards size={12} /> Karteikarte
                          </button>
                        )}
                        {activeNote.id && (
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => {
                              commitAnno({
                                ...savedAnno,
                                notes: savedAnno.notes.filter((x) => x.id !== activeNote.id),
                                updatedAt: Date.now(),
                              });
                              setActiveNote(null);
                            }}
                          >
                            Löschen
                          </button>
                        )}
                        <button type="button" className="btn ghost sm" onClick={() => setActiveNote(null)}>
                          ×
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="fv-page-ph">Seite {n}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Full-screen view of a material file: PDF (document or slides), Word, PowerPoint, text, Markdown, CSV. */
export function FileViewer({
  file,
  deck,
  courseId,
  blob: directBlob,
  localPath,
  initialPage,
  onClose,
}: {
  file: DeckFile;
  deck?: Deck;
  courseId?: string;
  blob?: Blob;
  localPath?: string;
  initialPage?: number;
  onClose: () => void;
}) {
  const data = useData();
  const [content, setContent] = useState<Content>({ kind: 'loading' });
  const [mode, setMode] = useState<'doc' | 'slides'>('doc');
  const [msg, setMsg] = useState('');
  const [split, setSplit] = useState(false);
  const [curPage, setCurPage] = useState(1);
  const resolvedCourseId = courseId ?? deck?.courseId;
  const courseDecks = resolvedCourseId ? data.decks.filter((d) => d.courseId === resolvedCourseId && !d.archived) : deck ? [deck] : [];
  const [targetDeckId, setTargetDeckId] = useState(() => deck?.id ?? courseDecks[0]?.id ?? '');
  const [splitFront, setSplitFront] = useState('');
  const [splitBack, setSplitBack] = useState('');
  const [aiFromSplit, setAiFromSplit] = useState<string | null>(null);
  const [rsvpText, setRsvpText] = useState<string | null>(null);
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const viewerRef = useRef<HTMLDivElement>(null);
  const kind = fileKind(file.name, file.type ?? 'application/pdf');

  useEffect(() => {
    let alive = true;
    load(file, directBlob)
      .then((c) => alive && setContent(c))
      .catch((e) => alive && setContent({ kind: 'error', text: `Die Datei konnte nicht angezeigt werden: ${(e as Error).message}` }));
    return () => {
      alive = false;
    };
  }, [file.id, directBlob]); // eslint-disable-line react-hooks/exhaustive-deps

  const isTopLayer = () =>
    aiFromSplit === null && rsvpText === null && !document.querySelector('.modal-backdrop, .mk-select-menu');

  useFocusTrap(
    viewerRef,
    true,
    (e) => {
      if (!e.defaultPrevented && isTopLayer()) onClose();
    },
    { isTop: isTopLayer },
  );

  const save = async () => {
    const blob = directBlob ?? (await deckFileBlob(file.id));
    if (blob) download(file.name, blob, file.type);
  };
  const openOutside = async () => {
    if (localPath) {
      try {
        await openLocalPath(localPath);
      } catch (e) {
        setMsg(String(e));
      }
      return;
    }
    try {
      await invoke('open_media_file', { id: file.id, name: file.name });
    } catch (e) {
      setMsg(String(e));
    }
  };

  const openRsvp = async () => {
    setMsg('');
    if (content.kind === 'html') {
      const txt = new DOMParser().parseFromString(content.html, 'text/html').body.textContent ?? '';
      setRsvpText(txt.trim());
      return;
    }
    if (content.kind === 'pdf') {
      setRsvpBusy(true);
      try {
        const doc = await openPdf(content.blob);
        try {
          const chunks: string[] = [];
          const start = Math.max(1, Math.min(doc.pages, curPage));
          for (let p = start; p <= doc.pages; p++) {
            const spans = await doc.getPageTextItems(p);
            chunks.push(spans.map((s) => s.str).join(' '));
          }
          setRsvpText(chunks.join('\n').trim());
        } finally {
          doc.close();
        }
      } catch (e) {
        setMsg(`Text konnte für RSVP nicht gelesen werden: ${(e as Error).message}`);
      } finally {
        setRsvpBusy(false);
      }
    }
  };

  return createPortal(
    <div ref={viewerRef} tabIndex={-1} className="file-viewer" role="dialog" aria-modal="true" aria-label={file.name}>
      <header className="fv-head">
        <span className={'fv-kind k-' + kind}>{FILE_KIND_LABEL[kind]}</span>
        <b className="fv-name" title={file.name}>
          {file.name}
        </b>
        {kind === 'pdf' && deck && content.kind === 'pdf' && (
          <div className="seg compact fv-mode" role="radiogroup" aria-label="Ansicht">
            <button type="button" role="radio" aria-checked={mode === 'doc'} className={mode === 'doc' ? 'on' : ''} onClick={() => setMode('doc')}>
              Dokument
            </button>
            <button type="button" role="radio" aria-checked={mode === 'slides'} className={mode === 'slides' ? 'on' : ''} onClick={() => setMode('slides')}>
              Folien
            </button>
          </div>
        )}
        {(kind === 'pdf' || kind === 'word') && (content.kind === 'pdf' || content.kind === 'html') && (
          <button
            type="button"
            className="btn outline sm"
            disabled={rsvpBusy}
            onClick={() => void openRsvp()}
            title="Schnell-Lesemodus (150–700 WPM) direkt für dieses Dokument"
          >
            <IconPlay size={13} /> {rsvpBusy ? 'Lese Text …' : 'RSVP-Lesemodus'}
          </button>
        )}
        {kind === 'pdf' && (resolvedCourseId || deck) && typeof window !== 'undefined' && window.innerWidth >= 900 && (
          <button
            type="button"
            className={`btn ${split ? 'soft' : 'ghost'} sm`}
            onClick={() => setSplit((v) => !v)}
            title="Links Skript lesen, rechts direkt Karten ins Deck speichern"
          >
            <IconCards size={14} /> Split-Screen: Skript &amp; Karten
          </button>
        )}
        {inTauri && !isAndroid && (
          <button type="button" className="btn ghost sm" onClick={() => void openOutside()} title="Mit dem Standard-Programm des Computers öffnen">
            Extern öffnen
          </button>
        )}
        <button type="button" className="btn ghost sm" onClick={() => void save()}>
          <IconDownload size={14} /> Herunterladen
        </button>
        <button type="button" className="icon-btn" aria-label="Schließen" onClick={onClose}>
          <IconClose size={20} />
        </button>
      </header>
      {msg && <p className="form-error fv-note">{msg}</p>}
      <div className={`fv-body${split ? ' fv-split' : ''}`}>
        <div className="fv-split-main">
          {content.kind === 'loading' && <p className="fv-msg">Wird geöffnet …</p>}
          {content.kind === 'missing' && <p className="fv-msg">Diese Datei ist auf diesem Gerät nicht gespeichert (vielleicht noch nicht synchronisiert).</p>}
          {content.kind === 'error' && <p className="fv-msg">{content.text}</p>}
          {content.kind === 'pdf' &&
            (mode === 'slides' && deck ? (
              <div className="fv-slides-wrap">
                <SlideViewer deck={deck} fileId={file.id} />
              </div>
            ) : (
              <PdfDocument
                blob={content.blob}
                fileId={file.id}
                fileName={file.name}
                initialPage={initialPage}
                onPageChange={setCurPage}
                onMakeCard={(front, back, pg) => {
                  setCurPage(pg);
                  setSplitFront(front);
                  setSplitBack(back);
                  setSplit(true);
                }}
              />
            ))}
          {content.kind === 'image' && <ImageDocument blob={content.blob} alt={file.name} />}
          {content.kind === 'audio' && <AudioDocument blob={content.blob} file={file} courseId={resolvedCourseId} />}
          {content.kind === 'video' && <VideoDocument blob={content.blob} file={file} />}
          {content.kind === 'binary' && <BinaryDocument blob={content.blob} file={file} />}
          {content.kind === 'html' && <article className="fv-doc" dangerouslySetInnerHTML={{ __html: content.html }} />}
          {content.kind === 'slides' && (
            <div className="fv-deck">
              <p className="muted small">Vereinfachte Ansicht – das genaue Layout zeigt PowerPoint{inTauri && !isAndroid ? ' („Extern öffnen“)' : ''}.</p>
              {content.slides.map((s) => (
                <section key={s.n} className="fv-slide">
                  <small className="muted">Folie {s.n}</small>
                  {s.title && <h3>{s.title}</h3>}
                  {s.points.length > 0 && (
                    <ul>
                      {s.points.map((p, i) => (
                        <li key={i} style={{ marginLeft: p.level * 18 }}>
                          {p.text}
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.images.map((src, i) => (
                    <img key={i} src={src} alt="" />
                  ))}
                  {!s.title && !s.points.length && !s.images.length && <p className="muted small">(leere Folie)</p>}
                </section>
              ))}
            </div>
          )}
          {content.kind === 'markdown' && (
            <article className="fv-doc">
              <Markdown text={content.text} />
            </article>
          )}
          {content.kind === 'table' && (
            <div className="fv-doc fv-table">
              <table>
                <tbody>
                  {content.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) => (i === 0 ? <th key={j}>{c}</th> : <td key={j}>{c}</td>))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {content.kind === 'text' && <pre className="fv-doc fv-text">{content.text}</pre>}
        </div>
        {split && (() => {
          const activeDeck = courseDecks.find((d) => d.id === targetDeckId) ?? courseDecks[0];
          const saveSplitCard = () => {
            let did = activeDeck?.id;
            if (!did && resolvedCourseId) {
              const created = addDeck(resolvedCourseId, file.name.replace(/\.[^.]+$/, ''));
              did = created.id;
              setTargetDeckId(did);
            }
            if (!did || !splitFront.trim() || !splitBack.trim()) return;
            addCards(did, [
              {
                front: splitFront.trim(),
                back: splitBack.trim(),
                sourceRef: { fileId: file.id, fileName: file.name, page: curPage, excerpt: splitBack.trim().slice(0, 140) },
              },
            ]);
            setSplitFront('');
            setSplitBack('');
            notify(`Karte auf S. ${curPage} gespeichert`);
          };
          return (
            <aside className="fv-split-pane" aria-label="Karten zum Skript">
              <div className="fv-split-head">
                <b>Karten · Seite {curPage}</b>
                <select className="input sm" value={activeDeck?.id ?? ''} onChange={(e) => setTargetDeckId(e.target.value)} aria-label="Ziel-Deck">
                  {courseDecks.length === 0 ? (
                    <option value="">Neues Deck wird erstellt</option>
                  ) : (
                    courseDecks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.cards.length})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="fv-split-form">
                <input
                  className="input sm"
                  placeholder="Frage / Begriff …"
                  value={splitFront}
                  onChange={(e) => setSplitFront(e.target.value)}
                />
                <textarea
                  className="input sm"
                  rows={3}
                  placeholder="Antwort / Notiz aus dieser Folie …"
                  value={splitBack}
                  onChange={(e) => setSplitBack(e.target.value)}
                />
                <div className="row-gap">
                  <button type="button" className="btn primary sm grow" disabled={!splitFront.trim() || !splitBack.trim()} onClick={saveSplitCard}>
                    <IconPlus size={13} /> Als Karte speichern (S. {curPage})
                  </button>
                  {hasKey('gen') && (
                    <button
                      type="button"
                      className="btn outline sm"
                      disabled={!splitBack.trim() && !splitFront.trim()}
                      title="Aus diesem Ausschnitt Karten mit KI generieren"
                      onClick={() => setAiFromSplit([splitFront.trim(), splitBack.trim()].filter(Boolean).join('\n\n'))}
                    >
                      <IconSparkle size={13} /> KI
                    </button>
                  )}
                </div>
              </div>
              <div className="fv-split-list">
                <small className="muted">
                  {activeDeck ? `${activeDeck.cards.length} Karten in „${activeDeck.name}“` : 'Noch keine Karten im Deck'}
                </small>
                {(activeDeck?.cards ?? []).slice(-12).reverse().map((c) => (
                  <div key={c.id} className="fv-split-card">
                    <b>{cardFrontText(c).slice(0, 90)}</b>
                    {c.sourceRef?.page && <small className="muted">S. {c.sourceRef.page}</small>}
                  </div>
                ))}
              </div>
              {aiFromSplit !== null && (
                <CreateWithAI
                  deckId={activeDeck?.id}
                  courseId={resolvedCourseId}
                  initialNotes={aiFromSplit}
                  onClose={() => setAiFromSplit(null)}
                />
              )}
            </aside>
          );
        })()}
      </div>
      {rsvpText !== null && (
        <RsvpOverlay
          fileId={file.id}
          fileName={file.name}
          text={rsvpText}
          pageHint={kind === 'pdf' ? curPage : undefined}
          courseId={resolvedCourseId}
          deck={deck}
          onClose={() => setRsvpText(null)}
        />
      )}
    </div>,
    document.body,
  );
}

function ImageDocument({ blob, alt }: { blob: Blob; alt: string }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  if (!url) return null;
  return (
    <div className="fv-doc" style={{ display: 'flex', justifyContent: 'center', padding: 16 }}>
      <img src={url} alt={alt} style={{ maxWidth: '100%', maxHeight: '78vh', borderRadius: 10, objectFit: 'contain' }} />
    </div>
  );
}

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

function AudioDocument({ blob, file, courseId }: { blob: Blob; file: DeckFile; courseId?: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState('');
  const [rate, setRate] = useState<number>(1);
  const [transcript, setTranscript] = useState(file.text ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [openDeck, setOpenDeck] = useState(false);
  const [openSkill, setOpenSkill] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const transcribeInfo = audioTranscribeInfo();
  const baseTitle = stemOfName(file.name);

  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, [rate, url]);

  const runTranscribe = async () => {
    setBusy(true);
    setErr('');
    try {
      const txt = await transcribeAudio(blob, file.name);
      if (!txt) {
        setErr('Es wurde kein Text in der Audiodatei erkannt.');
        return;
      }
      setTranscript(txt);
      setNoteSaved(false);
      if (courseId) {
        addCourseMaterials(courseId, [
          {
            id: file.id,
            name: file.name,
            size: file.size,
            addedAt: file.addedAt,
            type: file.type ?? blob.type ?? 'audio/webm',
            text: txt,
            isFile: true,
          },
        ]);
        notify('Transkript zur Aufnahme gespeichert');
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const saveToNote = () => {
    if (!courseId || !transcript.trim()) return;
    addCourseNote(courseId, {
      title: baseTitle,
      mode: 'markdown',
      body: `🎙️ Audio: [[${file.name}]]\n\n${transcript.trim()}`,
    });
    setNoteSaved(true);
    notify(`Transkript als Kurs-Notiz „${baseTitle}“ gespeichert`);
  };

  return (
    <div className="fv-doc" style={{ maxWidth: 680, margin: '24px auto', display: 'grid', gap: 14 }}>
      <div
        style={{
          padding: '18px 20px',
          borderRadius: 'var(--r-lg)',
          border: '1px solid var(--line)',
          background: 'var(--surface-2)',
          display: 'grid',
          gap: 12,
        }}
      >
        <div className="row-gap between" style={{ flexWrap: 'wrap' }}>
          <div>
            <b style={{ display: 'block', fontSize: 15 }}>{file.name}</b>
            <small className="muted">Audio-Aufnahme · {fileSize(file.size || blob.size)}</small>
          </div>
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="btn outline sm" onClick={() => download(file.name, blob, file.type || blob.type || 'audio/webm')}>
              <IconDownload size={14} /> Herunterladen
            </button>
            <button
              type="button"
              className="btn ghost sm"
              disabled={busy}
              title={transcribeInfo.model ? `Modell: ${transcribeInfo.model} · Automatische Spracherkennung` : transcribeInfo.label}
              onClick={() => void runTranscribe()}
            >
              <IconSparkle size={14} /> {busy ? 'Transkribiert …' : transcribeInfo.label}
            </button>
          </div>
        </div>
        {url && <audio ref={audioRef} controls src={url} style={{ width: '100%' }} />}
        <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
          <small className="muted">Tempo:</small>
          <div className="seg compact" role="group" aria-label="Abspielgeschwindigkeit">
            {PLAYBACK_RATES.map((r) => (
              <button key={r} type="button" className={rate === r ? 'on' : ''} onClick={() => setRate(r)}>
                {r}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {err && (
        <div className="form-error" role="alert">
          {err}
        </div>
      )}

      {transcript.trim() ? (
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 'var(--r-md)',
            border: '1px solid var(--line)',
            background: 'var(--surface)',
            display: 'grid',
            gap: 10,
          }}
        >
          <div className="row-gap between" style={{ flexWrap: 'wrap' }}>
            <small className="muted">Gespeicherte Notizen / Transkript</small>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <button type="button" className="btn primary sm" onClick={() => setOpenDeck(true)}>
                <IconCards size={13} /> Kartendeck erstellen
              </button>
              <button type="button" className="btn outline sm" onClick={() => setOpenSkill(true)}>
                <IconSparkle size={13} /> Skill starten
              </button>
              {courseId && (
                <button type="button" className="btn outline sm" disabled={noteSaved} onClick={saveToNote}>
                  {noteSaved ? <IconCheck size={13} /> : <IconNote size={13} />} {noteSaved ? 'In Kurs-Notiz' : 'In Kurs-Notiz'}
                </button>
              )}
            </div>
          </div>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.55 }}>{transcript}</pre>
        </div>
      ) : (
        <p className="muted small" style={{ margin: 0, textAlign: 'center' }}>
          Reine Audio-Aufnahme ohne Transkript – du kannst sie jederzeit hier anhören, herunterladen oder per KI transkribieren.
        </p>
      )}

      {openDeck && (
        <CreateWithAI
          courseId={courseId}
          initialTitle={baseTitle}
          initialMaterials={[{ name: file.name, text: transcript.trim(), file }]}
          onClose={() => setOpenDeck(false)}
        />
      )}
      {openSkill && (
        <StartSkillModal
          initialTopic={baseTitle}
          material={transcript.trim()}
          files={[file]}
          courseId={courseId}
          onClose={() => setOpenSkill(false)}
        />
      )}
    </div>
  );
}

function VideoDocument({ blob, file }: { blob: Blob; file: DeckFile }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return (
    <div className="fv-doc" style={{ display: 'grid', gap: 12, justifyItems: 'center', padding: 16 }}>
      {url && <video controls src={url} style={{ maxWidth: '100%', maxHeight: '72vh', borderRadius: 10 }} />}
      <button type="button" className="btn outline sm" onClick={() => download(file.name, blob, file.type || blob.type || 'video/mp4')}>
        <IconDownload size={14} /> Video herunterladen ({fileSize(file.size || blob.size)})
      </button>
    </div>
  );
}

function BinaryDocument({ blob, file }: { blob: Blob; file: DeckFile }) {
  const ext = (file.name.match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toUpperCase();
  return (
    <div
      className="fv-doc"
      style={{
        maxWidth: 520,
        margin: '36px auto',
        padding: '24px 22px',
        borderRadius: 'var(--r-lg)',
        border: '1px solid var(--line)',
        background: 'var(--surface-2)',
        textAlign: 'center',
        display: 'grid',
        gap: 12,
        justifyItems: 'center',
      }}
    >
      <b style={{ fontSize: 16 }}>{file.name}</b>
      <small className="muted">
        {ext ? `${ext}-Datei` : 'Kursdatei'} · {fileSize(file.size || blob.size)}
      </small>
      <p className="muted small" style={{ margin: 0 }}>
        Diese Datei ist sicher in deinem Kurs gespeichert. Für eine Vorschau außerhalb von Merkora kannst du sie direkt herunterladen.
      </p>
      <button type="button" className="btn primary sm" onClick={() => download(file.name, blob, file.type || blob.type || 'application/octet-stream')}>
        <IconDownload size={14} /> Datei herunterladen
      </button>
    </div>
  );
}
