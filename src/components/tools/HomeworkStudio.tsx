import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { unzipSync } from 'fflate';
import { complete, hasKey, supportsImages } from '../../lib/ai';
import { mediaDeleteMany, mediaGet, mediaPutMany } from '../../lib/db';
import { buildDocxBytes } from '../../lib/docxExport';
import { openPdf } from '../../lib/files';
import {
  homeworkTutorMessages,
  loadHomeworkDocs,
  saveHomeworkDocs,
  type HomeworkDoc,
  type HomeworkKind,
  type HomeworkStatus,
  type SheetAnnotation,
  type TutorAction,
} from '../../lib/homework';
import { docxHtml } from '../../lib/officeHtml';
import { buildMultiPagePdf, renderAnnotatedImageToJpeg } from '../../lib/pdfExport';
import {
  IconBulb,
  IconCheck,
  IconChevron,
  IconDoc,
  IconDownload,
  IconPlus,
  IconSparkle,
  IconTrash,
  IconUpload,
} from '../Icons';
import { Markdown } from '../Markdown';

type OpenedPdf = Awaited<ReturnType<typeof openPdf>>;
type SheetTool = 'select' | 'text' | 'pen' | 'highlight' | 'check' | 'cross' | 'rect' | 'arrow';

const INK_COLORS = [
  { hex: '#1d4ed8', label: 'Kugelschreiber Blau' },
  { hex: '#111827', label: 'Schwarz' },
  { hex: '#dc2626', label: 'Rot' },
  { hex: '#059669', label: 'Grün' },
  { hex: '#facc15', label: 'Marker Gelb' },
];

const STATUS_LABEL: Record<HomeworkStatus, string> = {
  open: 'Offen',
  progress: 'In Arbeit',
  done: 'Erledigt',
};

const ACCEPT_HW = '.pdf,.png,.jpg,.jpeg,.webp,.docx,.txt,.md';

const uidHw = () => `hw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
const uidAnn = () => `a_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function baseFileName(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 60) || 'hausaufgabe';
}

function plainToHtml(text: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return text
    .split(/\r?\n\r?\n/)
    .map((p) => `<p>${esc(p.trim()).replace(/\r?\n/g, '<br>')}</p>`)
    .join('\n');
}

function bytesToDataUrl(bytes: Uint8Array, mime: string): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:${mime};base64,${btoa(bin)}`;
}

/**
 * Merkora Hausaufgaben-Studio:
 * Upload worksheets (PDF, Photo/Scan, Word .docx, Text/Markdown), fill them out directly
 * (visual sheet annotations or live rich document editor), ask the AI Tutor for step-by-step
 * explanations / hints / solution checks, and download the completed PDF or DOCX.
 */
export function HomeworkStudio() {
  const [docs, setDocs] = useState<HomeworkDoc[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busyImport, setBusyImport] = useState(false);
  const [importErr, setImportErr] = useState('');
  const [dragOver, setDragOver] = useState(false);

  // Active workspace state
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [tool, setTool] = useState<SheetTool>('text');
  const [ink, setInk] = useState('#1d4ed8');
  const [strokeW, setStrokeW] = useState(3);
  const [fontSize, setFontSize] = useState(16);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<SheetAnnotation | null>(null);
  const [tutorOpen, setTutorOpen] = useState(true);
  const [sendPageImg, setSendPageImg] = useState(() => supportsImages());
  const [chatInput, setChatInput] = useState('');
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorErr, setTutorErr] = useState('');
  const [exportBusy, setExportBusy] = useState(false);

  // PDF / Image page rendering state
  const [pdf, setPdf] = useState<OpenedPdf | null>(null);
  const [pageUrl, setPageUrl] = useState<string | null>(null);
  const [pageBlob, setPageBlob] = useState<Blob | null>(null);
  const [sheetSize, setSheetSize] = useState<{ w: number; h: number }>({ w: 800, h: 1120 });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const docEditRef = useRef<HTMLDivElement>(null);
  const moveRef = useRef<{ id: string; lastX: number; lastY: number } | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void loadHomeworkDocs().then((list) => {
      setDocs(list.sort((a, b) => b.updatedAt - a.updatedAt));
      setLoaded(true);
    });
  }, []);

  const persistDocs = (updater: (prev: HomeworkDoc[]) => HomeworkDoc[]) => {
    setDocs((prev) => {
      const next = updater(prev);
      void saveHomeworkDocs(next);
      return next;
    });
  };

  const activeDoc = useMemo(() => docs.find((d) => d.id === activeId) ?? null, [docs, activeId]);
  const updateActiveDoc = (fn: (d: HomeworkDoc) => HomeworkDoc) => {
    if (!activeId) return;
    persistDocs((list) => list.map((d) => (d.id === activeId ? { ...fn(d), updatedAt: Date.now() } : d)));
  };

  // Sync contentEditable document HTML when switching active document
  useEffect(() => {
    if (!activeDoc || (activeDoc.kind !== 'docx' && activeDoc.kind !== 'text')) return;
    if (docEditRef.current) {
      docEditRef.current.innerHTML = DOMPurify.sanitize(activeDoc.docHtml ?? '<p></p>');
    }
  }, [activeDoc?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load PDF or Image media when opening a visual worksheet
  useEffect(() => {
    if (!activeDoc || (activeDoc.kind !== 'pdf' && activeDoc.kind !== 'image')) {
      setPdf(null);
      setPageUrl(null);
      setPageBlob(null);
      return;
    }
    let alive = true;
    let opened: OpenedPdf | null = null;
    let objUrl: string | null = null;
    setPage(1);
    setSelectedId(null);
    setDraft(null);
    setPageUrl(null);
    setPageBlob(null);

    void (async () => {
      if (!activeDoc.mediaId) return;
      const rec = await mediaGet(activeDoc.mediaId);
      if (!rec || !alive) return;
      if (activeDoc.kind === 'pdf') {
        opened = await openPdf(rec.blob);
        if (!alive) {
          opened.close();
          return;
        }
        setPdf(opened);
      } else {
        setPageBlob(rec.blob);
        objUrl = URL.createObjectURL(rec.blob);
        setPageUrl(objUrl);
      }
    })();

    return () => {
      alive = false;
      opened?.close();
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [activeDoc?.id, activeDoc?.kind, activeDoc?.mediaId]);

  // Render active PDF page & extract page text on demand for AI Tutor context
  useEffect(() => {
    if (!pdf || !activeDoc || activeDoc.kind !== 'pdf') return;
    let alive = true;
    let url: string | null = null;

    void (async () => {
      const blob = await pdf.render(page, 1400);
      if (!alive) return;
      setPageBlob(blob);
      url = URL.createObjectURL(blob);
      setPageUrl(url);

      if (!activeDoc.pageTexts[page]) {
        const items = await pdf.getPageTextItems(page).catch(() => []);
        const text = items.map((s) => s.str).join(' ').replace(/\s+/g, ' ').trim();
        if (alive && text) {
          updateActiveDoc((d) => ({ ...d, pageTexts: { ...d.pageTexts, [page]: text } }));
        }
      }
    })();

    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [pdf, page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeDoc?.chat.length, tutorBusy]);

  const handleFile = async (file: File) => {
    setBusyImport(true);
    setImportErr('');
    try {
      const lower = file.name.toLowerCase();
      const id = uidHw();
      const title = file.name.replace(/\.[^.]+$/, '');
      const now = Date.now();
      let kind: HomeworkKind = 'text';
      let mediaId: string | undefined;
      let pageCount = 1;
      let docHtml: string | undefined;
      const pageTexts: Record<number, string> = {};

      if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
        kind = 'pdf';
        mediaId = `hwm_${id}`;
        await mediaPutMany([{ id: mediaId, rec: { blob: file, name: file.name, type: file.type || 'application/pdf' } }]);
        const opened = await openPdf(file);
        pageCount = opened.pages;
        try {
          const items = await opened.getPageTextItems(1).catch(() => []);
          const t1 = items.map((s) => s.str).join(' ').replace(/\s+/g, ' ').trim();
          if (t1) pageTexts[1] = t1;
        } finally {
          opened.close();
        }
      } else if (/\.(png|jpe?g|webp)$/i.test(lower) || file.type.startsWith('image/')) {
        kind = 'image';
        mediaId = `hwm_${id}`;
        await mediaPutMany([{ id: mediaId, rec: { blob: file, name: file.name, type: file.type || 'image/png' } }]);
      } else if (lower.endsWith('.docx')) {
        kind = 'docx';
        const bytes = new Uint8Array(await file.arrayBuffer());
        const unzipped = unzipSync(bytes);
        docHtml = DOMPurify.sanitize(docxHtml(unzipped));
      } else {
        kind = 'text';
        const txt = await file.text();
        docHtml = plainToHtml(txt);
      }

      const newDoc: HomeworkDoc = {
        id,
        title,
        fileName: file.name,
        kind,
        ...(mediaId ? { mediaId } : {}),
        status: 'progress',
        pageCount,
        pageTexts,
        annotations: {},
        ...(docHtml !== undefined ? { docHtml } : {}),
        chat: [],
        createdAt: now,
        updatedAt: now,
      };
      persistDocs((prev) => [newDoc, ...prev]);
      setActiveId(id);
    } catch (e) {
      setImportErr(e instanceof Error ? e.message : 'Datei konnte nicht geladen werden.');
    } finally {
      setBusyImport(false);
    }
  };

  const createBlankHomework = () => {
    const id = uidHw();
    const now = Date.now();
    const doc: HomeworkDoc = {
      id,
      title: 'Neues Aufgabenblatt',
      fileName: 'aufgabenblatt.docx',
      kind: 'docx',
      status: 'progress',
      pageCount: 1,
      pageTexts: {},
      annotations: {},
      docHtml:
        '<h2>Aufgabenblatt</h2><p><b>Aufgabe 1:</b> Schreibe hier die Aufgabenstellung oder deine Lösung hinein …</p><p><span class="hw-ans">Antwort: </span></p>',
      chat: [],
      createdAt: now,
      updatedAt: now,
    };
    persistDocs((prev) => [doc, ...prev]);
    setActiveId(id);
  };

  const deleteHomework = async (doc: HomeworkDoc) => {
    if (doc.mediaId) {
      await mediaDeleteMany([doc.mediaId]).catch(() => undefined);
    }
    if (activeId === doc.id) setActiveId(null);
    persistDocs((prev) => prev.filter((d) => d.id !== doc.id));
  };

  const onFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) void handleFile(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void handleFile(f);
  };

  // ---------- Sheet Annotation Interaction (normalized 0..1 coordinates) ----------
  const pageAnns: SheetAnnotation[] = activeDoc ? activeDoc.annotations[page] ?? [] : [];
  const setPageAnns = (fn: (list: SheetAnnotation[]) => SheetAnnotation[]) => {
    updateActiveDoc((d) => ({
      ...d,
      annotations: { ...d.annotations, [page]: fn(d.annotations[page] ?? []) },
    }));
  };

  const toNorm = (clientX: number, clientY: number): [number, number] => {
    const el = stageRef.current;
    if (!el) return [0.5, 0.5];
    const r = el.getBoundingClientRect();
    return [
      Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width))),
      Math.max(0, Math.min(1, (clientY - r.top) / Math.max(1, r.height))),
    ];
  };

  const onSheetDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    const [x, y] = toNorm(e.clientX, e.clientY);
    if (tool === 'select') {
      setSelectedId(null);
      return;
    }
    if (tool === 'text') {
      const item: SheetAnnotation = {
        id: uidAnn(),
        kind: 'text',
        color: ink === '#facc15' ? '#1d4ed8' : ink,
        x,
        y,
        text: '',
        fontSize,
      };
      setPageAnns((list) => [...list, item]);
      setSelectedId(item.id);
      return;
    }
    if (tool === 'check' || tool === 'cross') {
      const item: SheetAnnotation =
        tool === 'check'
          ? { id: uidAnn(), kind: 'check', color: '#059669', x, y, size: 18 }
          : { id: uidAnn(), kind: 'cross', color: '#dc2626', x, y, size: 18 };
      setPageAnns((list) => [...list, item]);
      setSelectedId(item.id);
      return;
    }
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    if (tool === 'pen') {
      setDraft({ id: uidAnn(), kind: 'pen', color: ink, width: strokeW, points: [[x, y]] });
    } else if (tool === 'highlight') {
      setDraft({ id: uidAnn(), kind: 'highlight', color: ink === '#111827' ? '#facc15' : ink, width: strokeW, points: [[x, y]] });
    } else if (tool === 'rect') {
      setDraft({ id: uidAnn(), kind: 'rect', color: ink, width: strokeW, x1: x, y1: y, x2: x, y2: y });
    } else {
      setDraft({ id: uidAnn(), kind: 'arrow', color: ink, width: strokeW, x1: x, y1: y, x2: x, y2: y });
    }
  };

  const onSheetMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const [x, y] = toNorm(e.clientX, e.clientY);
    if (moveRef.current) {
      const { id, lastX, lastY } = moveRef.current;
      const dx = x - lastX;
      const dy = y - lastY;
      moveRef.current = { id, lastX: x, lastY: y };
      setPageAnns((list) =>
        list.map((it) => {
          if (it.id !== id) return it;
          if (it.kind === 'pen' || it.kind === 'highlight') {
            return { ...it, points: it.points.map(([px, py]) => [px + dx, py + dy] as [number, number]) };
          }
          if (it.kind === 'rect' || it.kind === 'arrow') {
            return { ...it, x1: it.x1 + dx, y1: it.y1 + dy, x2: it.x2 + dx, y2: it.y2 + dy };
          }
          return { ...it, x: it.x + dx, y: it.y + dy };
        }),
      );
      return;
    }
    if (!draft) return;
    if (draft.kind === 'pen' || draft.kind === 'highlight') {
      setDraft({ ...draft, points: [...draft.points, [x, y]] });
    } else if (draft.kind === 'rect' || draft.kind === 'arrow') {
      setDraft({ ...draft, x2: x, y2: y });
    }
  };

  const onSheetUp = () => {
    moveRef.current = null;
    if (draft) {
      setPageAnns((list) => [...list, draft]);
      setDraft(null);
    }
  };

  const startGrab = (id: string, e: ReactPointerEvent) => {
    if (tool !== 'select') return;
    e.stopPropagation();
    setSelectedId(id);
    const [x, y] = toNorm(e.clientX, e.clientY);
    moveRef.current = { id, lastX: x, lastY: y };
  };

  // ---------- Exports (Filled PDF / PNG / DOCX / HTML) ----------
  const exportFilledPdf = async () => {
    if (!activeDoc || exportBusy) return;
    setExportBusy(true);
    try {
      const renderedPages = [];
      if (activeDoc.kind === 'pdf' && pdf) {
        for (let pNo = 1; pNo <= pdf.pages; pNo++) {
          const blob = await pdf.render(pNo, 1500);
          const jpg = await renderAnnotatedImageToJpeg(blob, activeDoc.annotations[pNo] ?? []);
          renderedPages.push(jpg);
        }
      } else if (activeDoc.kind === 'image' && pageBlob) {
        const jpg = await renderAnnotatedImageToJpeg(pageBlob, activeDoc.annotations[1] ?? []);
        renderedPages.push(jpg);
      }
      if (!renderedPages.length) return;
      const pdfBytes = buildMultiPagePdf(renderedPages);
      downloadBlob(new Blob([pdfBytes.slice().buffer], { type: 'application/pdf' }), `${baseFileName(activeDoc.title)}_ausgefuellt.pdf`);
    } finally {
      setExportBusy(false);
    }
  };

  const exportCurrentPagePng = async () => {
    if (!activeDoc || !pageBlob || exportBusy) return;
    setExportBusy(true);
    try {
      const jpg = await renderAnnotatedImageToJpeg(pageBlob, activeDoc.annotations[page] ?? [], 0.95);
      downloadBlob(new Blob([jpg.jpegBytes.slice().buffer], { type: 'image/jpeg' }), `${baseFileName(activeDoc.title)}_seite_${page}.jpg`);
    } finally {
      setExportBusy(false);
    }
  };

  const exportFilledDocx = () => {
    if (!activeDoc) return;
    const html = docEditRef.current?.innerHTML ?? activeDoc.docHtml ?? '';
    const bytes = buildDocxBytes(activeDoc.title, html);
    downloadBlob(
      new Blob([bytes.slice().buffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),
      `${baseFileName(activeDoc.title)}_ausgefuellt.docx`,
    );
  };

  const exportFilledHtml = () => {
    if (!activeDoc) return;
    const html = docEditRef.current?.innerHTML ?? activeDoc.docHtml ?? '';
    const full = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${activeDoc.title}</title><style>body{font-family:Manrope,Arial,sans-serif;max-width:780px;margin:32px auto;line-height:1.55;color:#111827;padding:0 18px}.hw-ans{color:#0f6cbd;font-weight:600}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cbd5e1;padding:6px 10px}</style></head><body><h1>${activeDoc.title}</h1>${html}</body></html>`;
    downloadBlob(new Blob([full], { type: 'text/html;charset=utf-8' }), `${baseFileName(activeDoc.title)}_ausgefuellt.html`);
  };

  // ---------- AI Homework Tutor ----------
  const askTutor = async (action: TutorAction, customQ = '') => {
    if (!activeDoc || tutorBusy) return;
    if (!hasKey('chat')) {
      setTutorErr('Bitte hinterlege zuerst einen KI-API-Key in den Einstellungen.');
      return;
    }
    setTutorOpen(true);
    setTutorBusy(true);
    setTutorErr('');
    const labels: Record<TutorAction, string> = {
      explain: 'Erkläre mir die Aufgaben auf dieser Seite.',
      hint: 'Gib mir einen Tipp für den nächsten Schritt.',
      check: 'Bitte prüfe meine eingetragenen Antworten.',
      solution: 'Zeige mir den Lösungsweg zum Vergleichen.',
      chat: customQ.trim(),
    };
    const userDisplay = labels[action];
    if (action === 'chat') setChatInput('');

    try {
      let pageImgDataUrl: string | undefined;
      if (sendPageImg && supportsImages() && pageBlob && (activeDoc.kind === 'pdf' || activeDoc.kind === 'image')) {
        const rendered = await renderAnnotatedImageToJpeg(pageBlob, activeDoc.annotations[page] ?? [], 0.72);
        pageImgDataUrl = bytesToDataUrl(rendered.jpegBytes, 'image/jpeg');
      }
      const prompt = homeworkTutorMessages(activeDoc, page, action, customQ, pageImgDataUrl);
      const reply = await complete(prompt.messages, { system: prompt.system, purpose: 'chat', maxTokens: 2000 });
      const now = Date.now();
      updateActiveDoc((d) => ({
        ...d,
        chat: [...d.chat, { role: 'user', text: userDisplay, at: now }, { role: 'assistant', text: reply, at: Date.now() }],
      }));
    } catch (e) {
      setTutorErr(e instanceof Error ? e.message : 'KI-Anfrage fehlgeschlagen.');
    } finally {
      setTutorBusy(false);
    }
  };

  const insertReplyIntoWorksheet = (replyText: string) => {
    if (!activeDoc) return;
    const clean = replyText.replace(/[#*_`]/g, '').trim().slice(0, 600);
    if (activeDoc.kind === 'pdf' || activeDoc.kind === 'image') {
      const item: SheetAnnotation = {
        id: uidAnn(),
        kind: 'text',
        color: '#1d4ed8',
        x: 0.08,
        y: 0.14 + ((pageAnns.length % 6) * 0.09),
        text: clean.slice(0, 260),
        fontSize: 15,
      };
      setPageAnns((list) => [...list, item]);
      setSelectedId(item.id);
      setTool('select');
    } else if (docEditRef.current) {
      const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      docEditRef.current.innerHTML += `<p><span class="hw-ans">${esc(clean).replace(/\n/g, '<br>')}</span></p>`;
      const html = docEditRef.current.innerHTML;
      updateActiveDoc((d) => ({ ...d, docHtml: html }));
    }
  };

  const execDocCmd = (cmd: string, value?: string) => {
    docEditRef.current?.focus();
    document.execCommand(cmd, false, value);
    if (docEditRef.current) {
      const html = docEditRef.current.innerHTML;
      updateActiveDoc((d) => ({ ...d, docHtml: html }));
    }
  };

  // ==================== VIEW 1: HOMEWORK OVERVIEW ====================
  if (!activeDoc) {
    return (
      <section className="panel hw-studio">
        <div className="panel-head">
          <div>
            <h2>Hausaufgaben-Studio</h2>
            <p className="muted small">
              Lade Arbeitsblätter (PDF, Foto, Word) hoch, fülle sie direkt aus, lass dir Aufgaben von der KI erklären &amp; prüfen und lade sie ausgefüllt wieder herunter.
            </p>
          </div>
          <div className="row-gap">
            <button type="button" className="btn outline sm" onClick={createBlankHomework}>
              <IconPlus size={14} /> Leeres Blatt
            </button>
            <button type="button" className="btn primary sm" onClick={() => fileInputRef.current?.click()} disabled={busyImport}>
              <IconUpload size={14} /> {busyImport ? 'Wird geladen …' : 'Dokument hochladen'}
            </button>
          </div>
        </div>

        <input ref={fileInputRef} type="file" accept={ACCEPT_HW} hidden onChange={onFileInput} />

        <div
          className={`hw-dropzone${dragOver ? ' over' : ''}`}
          onDragOver={(e) => (e.preventDefault(), setDragOver(true))}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
        >
          <IconUpload size={26} />
          <b>Arbeitsblatt hier ablegen oder auswählen</b>
          <small className="muted">PDF-Arbeitsblätter · Fotos / Scans (PNG, JPG) · Word (.docx) · Text / Markdown</small>
        </div>

        {importErr && <div className="alert bad">{importErr}</div>}

        {loaded && docs.length > 0 && (
          <div className="hw-list">
            <div className="hw-list-title">Deine gespeicherten Hausaufgaben ({docs.length})</div>
            <div className="hw-grid">
              {docs.map((d) => {
                const annCount = Object.values(d.annotations).reduce((n, list) => n + list.length, 0);
                return (
                  <div key={d.id} className="hw-card" onClick={() => setActiveId(d.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setActiveId(d.id)}>
                    <div className="hw-card-top">
                      <span className={`hw-kind kind-${d.kind}`}>{d.kind.toUpperCase()}</span>
                      <span className={`badge ${d.status === 'done' ? 'ok' : d.status === 'progress' ? 'warn' : ''}`}>
                        {STATUS_LABEL[d.status]}
                      </span>
                      <button
                        type="button"
                        className="icon-btn sm"
                        style={{ marginLeft: 'auto' }}
                        aria-label={`„${d.title}“ löschen`}
                        onClick={(e) => {
                          e.stopPropagation();
                          void deleteHomework(d);
                        }}
                      >
                        <IconTrash size={14} />
                      </button>
                    </div>
                    <b className="hw-card-name">{d.title}</b>
                    <small className="muted">
                      {d.kind === 'pdf' || d.kind === 'image'
                        ? `${d.pageCount} ${d.pageCount === 1 ? 'Seite' : 'Seiten'} · ${annCount} Einträge`
                        : 'Bearbeitbares Dokument'}
                      {' · '}
                      {new Date(d.updatedAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}
                    </small>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    );
  }

  // ==================== VIEW 2: ACTIVE HOMEWORK WORKSPACE ====================
  const isSheet = activeDoc.kind === 'pdf' || activeDoc.kind === 'image';
  const allSheetItems = draft ? [...pageAnns, draft] : pageAnns;
  const textItems = pageAnns.filter((a): a is Extract<SheetAnnotation, { kind: 'text' }> => a.kind === 'text');

  return (
    <section className="panel hw-workspace">
      <header className="hw-topbar">
        <button type="button" className="btn ghost sm" onClick={() => setActiveId(null)}>
          ← Alle Hausaufgaben
        </button>

        <input
          className="input sm hw-title-input"
          value={activeDoc.title}
          aria-label="Titel der Hausaufgabe"
          onChange={(e) => updateActiveDoc((d) => ({ ...d, title: e.target.value }))}
        />

        <select
          className="input sm hw-status-select"
          value={activeDoc.status}
          aria-label="Status"
          onChange={(e) => updateActiveDoc((d) => ({ ...d, status: e.target.value as HomeworkStatus }))}
        >
          <option value="open">Offen</option>
          <option value="progress">In Arbeit</option>
          <option value="done">Erledigt</option>
        </select>

        <div className="row-gap" style={{ marginLeft: 'auto', flexWrap: 'wrap' }}>
          {isSheet ? (
            <>
              <button type="button" className="btn primary sm" onClick={() => void exportFilledPdf()} disabled={exportBusy}>
                <IconDownload size={14} /> {exportBusy ? 'Exportiere …' : 'Ausgefülltes PDF'}
              </button>
              <button type="button" className="btn outline sm" onClick={() => void exportCurrentPagePng()} disabled={exportBusy || !pageBlob}>
                Seite als Bild
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn primary sm" onClick={exportFilledDocx}>
                <IconDownload size={14} /> Als Word (.docx)
              </button>
              <button type="button" className="btn outline sm" onClick={exportFilledHtml}>
                HTML / Drucken
              </button>
            </>
          )}
          <button
            type="button"
            className={`btn sm ${tutorOpen ? 'outline' : 'ghost'}`}
            onClick={() => setTutorOpen((o) => !o)}
          >
            <IconSparkle size={14} /> KI-Tutor
          </button>
        </div>
      </header>

      {/* Toolbar */}
      {isSheet ? (
        <div className="hw-toolbar">
          <div className="seg compact wrap" role="tablist" aria-label="Blatt-Werkzeuge">
            {(
              [
                ['select', 'Auswahl'],
                ['text', 'Text T'],
                ['pen', 'Stift'],
                ['highlight', 'Marker'],
                ['check', '✓'],
                ['cross', '✗'],
                ['rect', 'Box'],
                ['arrow', 'Pfeil'],
              ] as [SheetTool, string][]
            ).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tool === id} className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>
                {label}
              </button>
            ))}
          </div>

          <div className="wb-colors" aria-label="Farbe">
            {INK_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                className={`wb-swatch${ink === c.hex ? ' on' : ''}`}
                style={{ background: c.hex }}
                title={c.label}
                aria-label={c.label}
                onClick={() => setInk(c.hex)}
              />
            ))}
          </div>

          {tool === 'text' ? (
            <div className="seg compact" aria-label="Schriftgröße">
              {(
                [
                  [13, 'S'],
                  [16, 'M'],
                  [21, 'L'],
                ] as [number, string][]
              ).map(([sz, lbl]) => (
                <button key={sz} type="button" className={fontSize === sz ? 'on' : ''} onClick={() => setFontSize(sz)}>
                  {lbl}
                </button>
              ))}
            </div>
          ) : (
            <div className="wb-widths" role="radiogroup" aria-label="Strichstärke">
              {(
                [
                  [1.8, 6, 'Fein'],
                  [3, 10, 'Mittel'],
                  [5.2, 15, 'Stark'],
                ] as [number, number, string][]
              ).map(([val, px, label]) => {
                const on = Math.abs(strokeW - val) < 0.6;
                return (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className={`wb-width-btn${on ? ' on' : ''}`}
                    title={`Strichstärke: ${label}`}
                    onClick={() => setStrokeW(val)}
                  >
                    <span className="wb-width-dot" style={{ width: px, height: px, background: ink }} />
                  </button>
                );
              })}
            </div>
          )}

          <div className="row-gap" style={{ marginLeft: 'auto' }}>
            <button type="button" className="btn ghost sm" disabled={pageAnns.length === 0} onClick={() => setPageAnns((l) => l.slice(0, -1))}>
              Rückgängig
            </button>
            {selectedId && (
              <button type="button" className="btn ghost sm" onClick={() => (setPageAnns((l) => l.filter((x) => x.id !== selectedId)), setSelectedId(null))}>
                <IconTrash size={13} /> Löschen
              </button>
            )}
            <div className="hw-zoom">
              <button type="button" className="icon-btn sm" aria-label="Verkleinern" onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.15) * 100) / 100))}>
                −
              </button>
              <span className="mono small">{Math.round(zoom * 100)} %</span>
              <button type="button" className="icon-btn sm" aria-label="Vergrößern" onClick={() => setZoom((z) => Math.min(1.6, Math.round((z + 0.15) * 100) / 100))}>
                +
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hw-toolbar">
          <button type="button" className="btn ghost sm" onClick={() => execDocCmd('bold')} title="Fett">
            <b>B</b>
          </button>
          <button type="button" className="btn ghost sm" onClick={() => execDocCmd('italic')} title="Kursiv">
            <i>I</i>
          </button>
          <button type="button" className="btn ghost sm" onClick={() => execDocCmd('underline')} title="Unterstrichen">
            <u>U</u>
          </button>
          <button type="button" className="btn ghost sm" onClick={() => execDocCmd('insertUnorderedList')} title="Aufzählung">
            • Liste
          </button>
          <button
            type="button"
            className="btn outline sm"
            onClick={() => execDocCmd('foreColor', '#0f6cbd')}
            title="Schreibfarbe auf Blau stellen (damit deine Antworten sofort sichtbar sind)"
          >
            Antwort-Blau
          </button>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              if (!docEditRef.current) return;
              docEditRef.current.innerHTML += '<p><span class="hw-ans">Lösung: </span></p>';
              updateActiveDoc((d) => ({ ...d, docHtml: docEditRef.current?.innerHTML ?? d.docHtml }));
            }}
          >
            <IconPlus size={13} /> Antwort-Zeile
          </button>
        </div>
      )}

      <div className={`hw-body${tutorOpen ? ' with-tutor' : ''}`}>
        {/* Main Document / Worksheet Area */}
        <div className="hw-main">
          {isSheet ? (
            <>
              {activeDoc.pageCount > 1 && (
                <div className="hw-pager">
                  <button type="button" className="btn ghost sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                    <IconChevron size={13} className="rot180" /> Vorherige
                  </button>
                  <span className="mono small">
                    Seite {page} / {activeDoc.pageCount}
                  </span>
                  <button type="button" className="btn ghost sm" disabled={page >= activeDoc.pageCount} onClick={() => setPage((p) => Math.min(activeDoc.pageCount, p + 1))}>
                    Nächste <IconChevron size={13} />
                  </button>
                </div>
              )}

              <div className="hw-sheet-scroll">
                {pageUrl ? (
                  <div
                    ref={stageRef}
                    className={`hw-sheet-stage tool-${tool}`}
                    style={{ width: `${Math.round(780 * zoom)}px` }}
                  >
                    <img
                      src={pageUrl}
                      alt={`Seite ${page} von ${activeDoc.title}`}
                      className="hw-sheet-img"
                      draggable={false}
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        if (img.naturalWidth && img.naturalHeight) {
                          setSheetSize({ w: img.naturalWidth, h: img.naturalHeight });
                        }
                      }}
                    />

                    {/* Vector Overlay (Pen, Highlighter, Box, Arrow, Check, Cross) */}
                    <svg
                      className="hw-sheet-svg"
                      viewBox={`0 0 1000 ${Math.round((1000 * sheetSize.h) / Math.max(1, sheetSize.w))}`}
                      onPointerDown={onSheetDown}
                      onPointerMove={onSheetMove}
                      onPointerUp={onSheetUp}
                    >
                      <defs>
                        <marker id="hw-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
                          <path d="M0 1 L10 5 L0 9 z" fill="currentColor" />
                        </marker>
                      </defs>
                      {(() => {
                        const vh = Math.round((1000 * sheetSize.h) / Math.max(1, sheetSize.w));
                        return allSheetItems.map((it) => {
                          if (it.kind === 'text') return null;
                          const isSel = it.id === selectedId;
                          const grab = {
                            onPointerDown: (ev: ReactPointerEvent) => startGrab(it.id, ev),
                            style: { cursor: tool === 'select' ? 'move' : undefined },
                          };
                          if (it.kind === 'pen' || it.kind === 'highlight') {
                            const d = it.points
                              .map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${(px * 1000).toFixed(1)} ${(py * vh).toFixed(1)}`)
                              .join(' ');
                            return (
                              <path
                                key={it.id}
                                d={d}
                                fill="none"
                                stroke={it.color}
                                strokeOpacity={it.kind === 'highlight' ? 0.34 : 1}
                                strokeWidth={it.kind === 'highlight' ? it.width * 5.2 : isSel ? it.width + 1.5 : it.width}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                {...grab}
                              />
                            );
                          }
                          if (it.kind === 'rect') {
                            const x = Math.min(it.x1, it.x2) * 1000;
                            const y = Math.min(it.y1, it.y2) * vh;
                            const w = Math.abs(it.x2 - it.x1) * 1000;
                            const h = Math.abs(it.y2 - it.y1) * vh;
                            return (
                              <rect
                                key={it.id}
                                x={x}
                                y={y}
                                width={w}
                                height={h}
                                rx={4}
                                fill="none"
                                stroke={it.color}
                                strokeWidth={isSel ? it.width + 1.5 : it.width}
                                {...grab}
                              />
                            );
                          }
                          if (it.kind === 'arrow') {
                            return (
                              <line
                                key={it.id}
                                x1={it.x1 * 1000}
                                y1={it.y1 * vh}
                                x2={it.x2 * 1000}
                                y2={it.y2 * vh}
                                stroke={it.color}
                                color={it.color}
                                strokeWidth={isSel ? it.width + 1.5 : it.width}
                                strokeLinecap="round"
                                markerEnd="url(#hw-arrow)"
                                {...grab}
                              />
                            );
                          }
                          const cx = it.x * 1000;
                          const cy = it.y * vh;
                          const r = it.size || 18;
                          if (it.kind === 'check') {
                            return (
                              <path
                                key={it.id}
                                d={`M${cx - r * 0.55} ${cy + r * 0.05} L${cx - r * 0.12} ${cy + r * 0.5} L${cx + r * 0.62} ${cy - r * 0.45}`}
                                fill="none"
                                stroke={it.color}
                                strokeWidth={isSel ? 4.5 : 3.2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                {...grab}
                              />
                            );
                          }
                          return (
                            <g key={it.id} stroke={it.color} strokeWidth={isSel ? 4.5 : 3.2} strokeLinecap="round" {...grab}>
                              <line x1={cx - r * 0.48} y1={cy - r * 0.48} x2={cx + r * 0.48} y2={cy + r * 0.48} />
                              <line x1={cx + r * 0.48} y1={cy - r * 0.48} x2={cx - r * 0.48} y2={cy + r * 0.48} />
                            </g>
                          );
                        });
                      })()}
                    </svg>

                    {/* Editable Inline Text Boxes placed directly on the worksheet */}
                    {textItems.map((it) => {
                      const isSel = it.id === selectedId;
                      return (
                        <div
                          key={it.id}
                          className={`hw-text-box${isSel ? ' sel' : ''}`}
                          style={{
                            left: `${it.x * 100}%`,
                            top: `${it.y * 100}%`,
                            color: it.color,
                            fontSize: `${Math.round((it.fontSize || 16) * 0.78 * zoom)}px`,
                          }}
                          onPointerDown={(e) => {
                            if (tool === 'select') startGrab(it.id, e);
                            else e.stopPropagation();
                            setSelectedId(it.id);
                          }}
                        >
                          <textarea
                            rows={Math.max(1, it.text.split('\n').length)}
                            value={it.text}
                            autoFocus={isSel && it.text === ''}
                            placeholder="Antwort tippen …"
                            onChange={(e) =>
                              setPageAnns((list) =>
                                list.map((x) => (x.id === it.id && x.kind === 'text' ? { ...x, text: e.target.value } : x)),
                              )
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="hw-loading">
                    <IconDoc size={22} /> Arbeitsblatt wird gerendert …
                  </div>
                )}
              </div>
              <p className="muted small" style={{ margin: 0 }}>
                Tipp: Wähle <b>Text T</b> und klicke auf eine freie Zeile im Arbeitsblatt, um direkt hinein zu schreiben – oder nutze <b>Stift</b> &amp; <b>Marker</b>.
              </p>
            </>
          ) : (
            <div className="hw-doc-paper-wrap">
              <div
                ref={docEditRef}
                className="hw-doc-paper"
                contentEditable
                suppressContentEditableWarning
                aria-label="Bearbeitbares Hausaufgaben-Dokument"
                onInput={(e) => {
                  const html = e.currentTarget.innerHTML;
                  updateActiveDoc((d) => ({ ...d, docHtml: html }));
                }}
              />
            </div>
          )}
        </div>

        {/* Collapsible AI Homework Tutor Sidebar */}
        {tutorOpen && (
          <aside className="hw-tutor" aria-label="KI-Hausaufgaben-Tutor">
            <div className="hw-tutor-head">
              <div>
                <b>
                  <IconSparkle size={14} /> KI-Hausaufgaben-Tutor
                </b>
                <small className="muted">Erklären, Tipps &amp; Lösungs-Check</small>
              </div>
              {activeDoc.chat.length > 0 && (
                <button type="button" className="btn ghost sm" onClick={() => updateActiveDoc((d) => ({ ...d, chat: [] }))}>
                  Leeren
                </button>
              )}
            </div>

            {!hasKey('chat') ? (
              <div className="hw-tutor-nokey">
                <p className="muted small">
                  Für KI-Erklärungen und Lösungs-Checks kannst du einen API-Key hinterlegen. Hochladen, Bearbeiten &amp; Download funktionieren jederzeit 100 % offline.
                </p>
                <Link to="/settings#ki" className="btn outline sm">
                  KI in Einstellungen verbinden
                </Link>
              </div>
            ) : (
              <>
                <div className="hw-tutor-actions">
                  <button type="button" className="btn outline sm" disabled={tutorBusy} onClick={() => void askTutor('explain')}>
                    <IconBulb size={13} /> Erklären
                  </button>
                  <button type="button" className="btn outline sm" disabled={tutorBusy} onClick={() => void askTutor('hint')}>
                    Tipp geben
                  </button>
                  <button type="button" className="btn outline sm" disabled={tutorBusy} onClick={() => void askTutor('check')}>
                    <IconCheck size={13} /> Lösung prüfen
                  </button>
                  <button type="button" className="btn ghost sm" disabled={tutorBusy} onClick={() => void askTutor('solution')}>
                    Musterlösung
                  </button>
                </div>

                {isSheet && supportsImages() && (
                  <label className="hw-vision-opt">
                    <input type="checkbox" checked={sendPageImg} onChange={(e) => setSendPageImg(e.target.checked)} />
                    <span className="small muted">Aktuelle Seite als Bild mitsenden (sieht Formeln &amp; Handschrift)</span>
                  </label>
                )}

                {tutorErr && <div className="alert bad small">{tutorErr}</div>}

                <div className="hw-chat-list" ref={chatScrollRef}>
                  {activeDoc.chat.length === 0 ? (
                    <div className="hw-chat-empty">
                      <p className="muted small">
                        Wähle oben eine Schnell-Aktion oder stelle unten eine konkrete Frage (z. B. <i>„Wie stelle ich Gleichung 2b nach x um?“</i>).
                      </p>
                    </div>
                  ) : (
                    activeDoc.chat.map((m, idx) => (
                      <div key={idx} className={`hw-msg role-${m.role}`}>
                        {m.role === 'assistant' ? (
                          <>
                            <Markdown text={m.text} />
                            <button type="button" className="btn ghost sm hw-insert-btn" onClick={() => insertReplyIntoWorksheet(m.text)}>
                              <IconPlus size={12} /> Ins Blatt einfügen
                            </button>
                          </>
                        ) : (
                          <span>{m.text}</span>
                        )}
                      </div>
                    ))
                  )}
                  {tutorBusy && <div className="hw-msg role-assistant muted small">Tutor denkt nach …</div>}
                </div>

                <form
                  className="hw-chat-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (chatInput.trim()) void askTutor('chat', chatInput);
                  }}
                >
                  <input
                    className="input sm"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Frage zur Aufgabe stellen …"
                    disabled={tutorBusy}
                  />
                  <button type="submit" className="btn primary sm" disabled={tutorBusy || !chatInput.trim()}>
                    Fragen
                  </button>
                </form>
              </>
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
