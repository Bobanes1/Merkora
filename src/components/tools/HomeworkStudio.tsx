import { Suspense, lazy, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { canGoBackNow } from '../../lib/navHistory';
import { PortalMenu } from '../PortalMenu';
import DOMPurify from 'dompurify';
import { complete, hasKey, supportsImages } from '../../lib/ai';
import { mediaDeleteMany, mediaGet } from '../../lib/db';
import { buildDocxBytes } from '../../lib/docxExport';
import { openPdf } from '../../lib/files';
import {
  createTaskHomework,
  cycleHomeworkStatus,
  dueBucket,
  formatDueLabel,
  homeworkChecklistProgress,
  homeworkTutorMessages,
  nextRecurringHomework,
  sortHomeworkDocs,
  uidHomework,
  type HomeworkDoc,
  type HomeworkDueBucket,
  type HomeworkRepeat,
  type HomeworkStatus,
  type SheetAnnotation,
  type TutorAction,
} from '../../lib/homework';
import { deckFileBlob } from '../../lib/deckFiles';
import { ACCEPT_HOMEWORK_FILES, importHomeworkFile, parseHomeworkFile } from '../../lib/homeworkImport';
import { useHomeworkDocs } from '../../lib/useHomework';
import { pickAndLinkLocalFolder, supportsLiveFolders } from '../../lib/localFolders';
import { buildMultiPagePdf, renderAnnotatedImageToJpeg } from '../../lib/pdfExport';
import { deleteHomeworkDoc, useStore } from '../../lib/store';
import { useTrackStudyTime } from '../../lib/studyTime';
import { notify, undoable } from '../../lib/undo';
import { accentFor, dayKey } from '../../lib/util';
import { DatePicker } from '../DatePicker';
import { EmptyState } from '../EmptyState';
import { LocalFoldersPanel } from '../LocalFoldersPanel';
import { MaterialFolderPicker } from '../MaterialFolderPicker';
import { SaveCardButton } from '../SaveCardButton';
import { SelectMenu } from '../SelectMenu';
import {
  IconBulb,
  IconCalendar,
  IconCheck,
  IconChecklist,
  IconChevron,
  IconDoc,
  IconDownload,
  IconEdit,
  IconFolder,
  IconGrid,
  IconImage,
  IconMore,
  IconNote,
  IconPlus,
  IconSparkle,
  IconTimer,
  IconTrash,
  IconUpload,
} from '../Icons';
import { Markdown } from '../Markdown';

const PastExamRunner = lazy(() => import('./PastExamRunner').then((m) => ({ default: m.PastExamRunner })));

type OpenedPdf = Awaited<ReturnType<typeof openPdf>>;
type SheetTool = 'select' | 'text' | 'pen' | 'highlight' | 'check' | 'cross' | 'rect' | 'arrow';
type GroupMode = 'course' | 'due';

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

const STATUS_NEXT_LABEL: Record<HomeworkStatus, string> = {
  open: 'Als „In Arbeit“ markieren',
  progress: 'Als erledigt markieren',
  done: 'Wieder öffnen',
};

const KIND_LABEL: Record<HomeworkDoc['kind'], string> = {
  task: 'Aufgabe',
  pdf: 'PDF',
  image: 'Bild',
  docx: 'DOCX',
  text: 'Blatt',
};

const KIND_STYLE: Record<HomeworkDoc['kind'], { icon: typeof IconDoc; color: string }> = {
  task: { icon: IconChecklist, color: 'nav-c4' },
  pdf: { icon: IconDoc, color: 'nav-c1' },
  image: { icon: IconImage, color: 'nav-c3' },
  docx: { icon: IconNote, color: 'nav-c2' },
  text: { icon: IconNote, color: 'nav-c5' },
};

const BUCKET_META: Record<HomeworkDueBucket, { label: string; tone?: 'bad' | 'warn' }> = {
  overdue: { label: 'Überfällig', tone: 'bad' },
  today: { label: 'Heute fällig', tone: 'warn' },
  week: { label: 'Diese Woche' },
  later: { label: 'Später' },
  nodate: { label: 'Ohne Abgabedatum' },
  done: { label: 'Erledigt' },
};

const DUE_GROUP_COLOR: Record<HomeworkDueBucket, string> = {
  overdue: 'nav-danger',
  today: 'nav-c4',
  week: 'nav-c4',
  later: 'nav-c2',
  nodate: 'nav-c2',
  done: 'nav-c5',
};

function courseVars(courseId?: string) {
  if (!courseId) return undefined;
  const idx = accentFor(courseId);
  return {
    ['--nc' as string]: `var(--c${idx})`,
    ['--nc-soft' as string]: `var(--c${idx}-soft)`,
    ['--nc-ink' as string]: `var(--c${idx}-ink)`,
  };
}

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

function bytesToDataUrl(bytes: Uint8Array, mime: string): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:${mime};base64,${btoa(bin)}`;
}

/**
 * Merkora Hausaufgaben-Hub & Studio:
 * - Central overview grouped by Library subject (Fach/Modul) or due date (Fälligkeit)
 * - Supports quick assignments (with due date & notes) AND interactive worksheets (PDF, Photo, Word, Blank)
 * - Built-in AI Homework Tutor + export of completed PDF / JPG / DOCX / HTML
 */
export function HomeworkStudio({ courseId }: { courseId?: string } = {}) {
  const data = useStore((s) => s.data);
  const courses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);
  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c])), [data.courses]);
  const wsMap = useMemo(() => new Map(data.workspaces.map((w) => [w.id, w])), [data.workspaces]);
  const embeddedCourse = courseId ? courseMap.get(courseId) : undefined;

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { docs, loaded, persist: persistDocs } = useHomeworkDocs();

  const [activeId, setActiveId] = useState<string | null>(() => searchParams.get('doc'));
  const [studioMode, setStudioMode] = useState<'homework' | 'exam'>(() => (searchParams.get('mode') === 'exam' ? 'exam' : 'homework'));
  useTrackStudyTime(Boolean(activeId) || studioMode === 'exam');
  const [groupBy, setGroupBy] = useState<GroupMode>('course');
  const [courseFilter, setCourseFilter] = useState<string>(() => courseId ?? searchParams.get('course') ?? '__all__');
  const [showDone, setShowDone] = useState(false);
  const [rowMenuId, setRowMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Quick-add form state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCourse, setQuickCourse] = useState<string>(() => courseId ?? searchParams.get('course') ?? '');
  const [matPickerOpen, setMatPickerOpen] = useState(false);
  const [quickDue, setQuickDue] = useState('');
  const [quickRepeat, setQuickRepeat] = useState<HomeworkRepeat>('none');
  const [busyImport, setBusyImport] = useState(false);
  const [importErr, setImportErr] = useState('');
  const [dragOver, setDragOver] = useState(false);

  // Active workspace state
  const [subtaskInput, setSubtaskInput] = useState('');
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
  const attachInputRef = useRef<HTMLInputElement>(null);
  const quickTitleRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const docEditRef = useRef<HTMLDivElement>(null);
  const moveRef = useRef<{ id: string; lastX: number; lastY: number } | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Sync URL query params (?doc=... / ?course=... / ?new=1 / ?mode=exam&docId=...&courseId=...)
  useEffect(() => {
    const qDoc = searchParams.get('doc');
    const qCourse = searchParams.get('courseId') ?? searchParams.get('course');
    const qNew = searchParams.get('new');
    const qMode = searchParams.get('mode');
    if (qMode === 'exam' && studioMode !== 'exam') setStudioMode('exam');
    else if (qMode !== 'exam' && qDoc && studioMode !== 'homework') setStudioMode('homework');
    if (qDoc !== activeId) setActiveId(qDoc);
    if (!courseId && qCourse) {
      setCourseFilter(qCourse);
      setQuickCourse(qCourse);
    }
    if (qNew === '1') {
      setStudioMode('homework');
      setActiveId(null);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      next.delete('mode');
      setSearchParams(next, { replace: true });
      requestAnimationFrame(() => quickTitleRef.current?.focus());
    }
  }, [searchParams, courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const switchStudioMode = (nextMode: 'homework' | 'exam') => {
    setStudioMode(nextMode);
    const next = new URLSearchParams(searchParams);
    if (nextMode === 'exam') {
      next.set('mode', 'exam');
      next.delete('doc');
      setActiveId(null);
    } else {
      next.delete('mode');
      next.delete('docId');
    }
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  };

  const examDocId = searchParams.get('docId') || undefined;
  const examCourseId = courseId ?? searchParams.get('courseId') ?? searchParams.get('course') ?? (courseFilter !== '__all__' && courseFilter !== '__none__' ? courseFilter : undefined);

  const modeSwitcher = (
    <div className="seg compact" role="tablist" aria-label="Studio-Modus">
      <button
        type="button"
        role="tab"
        aria-selected={studioMode === 'homework'}
        className={studioMode === 'homework' ? 'on' : ''}
        onClick={() => switchStudioMode('homework')}
      >
        <IconChecklist size={13} /> Hausaufgaben
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={studioMode === 'exam'}
        className={studioMode === 'exam' ? 'on' : ''}
        onClick={() => switchStudioMode('exam')}
      >
        <IconTimer size={13} /> Altklausur-Simulator
      </button>
    </div>
  );

  // Close delete confirmation on Escape
  useEffect(() => {
    if (!confirmDeleteId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmDeleteId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmDeleteId]);

  const openDoc = (id: string | null) => {
    setActiveId(id);
    const next = new URLSearchParams(searchParams);
    if (id) next.set('doc', id);
    else next.delete('doc');
    if (next.toString() === searchParams.toString()) return;
    setSearchParams(next);
  };

  const goBackDoc = () => {
    if (canGoBackNow()) navigate(-1);
    else openDoc(null);
  };

  const activeDoc = useMemo(
    () => docs.find((d) => d.id === activeId && (!courseId || d.courseId === courseId)) ?? null,
    [docs, activeId, courseId],
  );
  const updateActiveDoc = (fn: (d: HomeworkDoc) => HomeworkDoc) => {
    if (!activeId) return;
    persistDocs((list) => list.map((d) => (d.id === activeId ? { ...fn(d), updatedAt: Date.now() } : d)));
  };

  // Sync contentEditable document HTML when switching active document or converting from task -> docx
  useEffect(() => {
    if (!activeDoc || (activeDoc.kind !== 'docx' && activeDoc.kind !== 'text')) return;
    if (docEditRef.current) {
      docEditRef.current.innerHTML = DOMPurify.sanitize(activeDoc.docHtml ?? '<p></p>');
    }
  }, [activeDoc?.id, activeDoc?.kind]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const defaultCourseForNew = (): string | undefined => {
    if (courseId) return courseId;
    if (quickCourse) return quickCourse;
    if (courseFilter !== '__all__' && courseFilter !== '__none__') return courseFilter;
    return undefined;
  };

  const handleFile = async (file: File, overrideCourseId?: string) => {
    setBusyImport(true);
    setImportErr('');
    try {
      const newDoc = await importHomeworkFile(file, {
        courseId: overrideCourseId ?? defaultCourseForNew(),
        dueDate: quickDue || undefined,
      });
      persistDocs((prev) => [newDoc, ...prev]);
      setQuickDue('');
      openDoc(newDoc.id);
    } catch (e) {
      setImportErr(e instanceof Error ? e.message : 'Datei konnte nicht geladen werden.');
    } finally {
      setBusyImport(false);
    }
  };

  const attachFileToActive = async (file: File) => {
    if (!activeDoc) return;
    setBusyImport(true);
    setImportErr('');
    try {
      const parsed = await parseHomeworkFile(file, activeDoc.id);
      if (activeDoc.mediaId && activeDoc.mediaId !== parsed.mediaId) {
        await mediaDeleteMany([activeDoc.mediaId]).catch(() => undefined);
      }
      updateActiveDoc((d) => ({
        ...d,
        fileName: parsed.fileName,
        kind: parsed.kind,
        mediaId: parsed.mediaId,
        pageCount: parsed.pageCount,
        pageTexts: parsed.pageTexts,
        annotations: {},
        docHtml: parsed.docHtml,
        status: d.status === 'open' ? 'progress' : d.status,
      }));
    } catch (e) {
      setImportErr(e instanceof Error ? e.message : 'Datei konnte nicht angehängt werden.');
    } finally {
      setBusyImport(false);
    }
  };

  const convertActiveTaskToBlankSheet = () => {
    if (!activeDoc) return;
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const noteHtml = activeDoc.notes?.trim()
      ? `<p><b>Aufgabenstellung:</b> ${esc(activeDoc.notes.trim()).replace(/\n/g, '<br>')}</p>`
      : '';
    updateActiveDoc((d) => ({
      ...d,
      kind: 'docx',
      fileName: `${baseFileName(d.title)}.docx`,
      docHtml: `<h2>${esc(d.title)}</h2>${noteHtml}<p><span class="hw-ans">Antwort: </span></p>`,
      status: d.status === 'open' ? 'progress' : d.status,
    }));
  };

  const addQuickTask = () => {
    const clean = quickTitle.trim();
    if (!clean) return;
    const item = createTaskHomework({
      title: clean,
      courseId: defaultCourseForNew(),
      dueDate: quickDue || undefined,
      repeat: quickRepeat,
    });
    persistDocs((prev) => [item, ...prev]);
    setQuickTitle('');
    setQuickDue('');
    setQuickRepeat('none');
  };

  const createBlankHomework = () => {
    const id = uidHomework();
    const now = Date.now();
    const cid = defaultCourseForNew();
    const doc: HomeworkDoc = {
      id,
      title: quickTitle.trim() || 'Neues Aufgabenblatt',
      fileName: 'aufgabenblatt.docx',
      kind: 'docx',
      status: 'progress',
      ...(cid ? { courseId: cid } : {}),
      ...(quickDue ? { dueDate: quickDue } : {}),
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
    setQuickTitle('');
    setQuickDue('');
    openDoc(id);
  };

  const spawnNextIfRecurring = (doc: HomeworkDoc, prevDocs: HomeworkDoc[]): HomeworkDoc[] => {
    const fol = nextRecurringHomework(doc);
    if (!fol) return prevDocs;
    const alreadyExists = prevDocs.some(
      (x) => x.seriesId && fol.seriesId && x.seriesId === fol.seriesId && x.seriesNumber === fol.seriesNumber,
    );
    if (alreadyExists) return prevDocs;
    notify(`Nächste Folge angelegt: ${fol.title} (${fol.dueDate})`);
    return [fol, ...prevDocs];
  };

  const toggleDocStatus = (doc: HomeworkDoc) => {
    const next = cycleHomeworkStatus(doc.status);
    persistDocs((prev) => {
      const updated = prev.map((d) => (d.id === doc.id ? { ...d, status: next, updatedAt: Date.now() } : d));
      return next === 'done' ? spawnNextIfRecurring(doc, updated) : updated;
    });
  };

  const deleteHomework = (doc: HomeworkDoc) => {
    undoable(`Hausaufgabe „${doc.title}“ gelöscht`, () => {
      if (activeId === doc.id) openDoc(null);
      deleteHomeworkDoc(doc.id);
    });
  };

  const onFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) void handleFile(f);
  };

  const onAttachInput = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) void attachFileToActive(f);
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
    if (activeDoc.kind === 'task') {
      updateActiveDoc((d) => ({
        ...d,
        notes: d.notes ? `${d.notes}\n\n${clean}` : clean,
      }));
    } else if (activeDoc.kind === 'pdf' || activeDoc.kind === 'image') {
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

  const courseLinkOf = (cid?: string): string | null => {
    if (!cid) return null;
    const c = courseMap.get(cid);
    if (!c) return null;
    const ws = wsMap.get(c.workspaceId);
    return ws ? `/library/${ws.slug}/${c.slug}?tab=homework` : null;
  };

  // ==================== VIEW 0: PAST EXAM SIMULATOR (TOOL-02) ====================
  if (studioMode === 'exam' && !activeDoc) {
    return (
      <section className={`panel hw-studio${courseId ? ' embedded' : ''}`}>
        <div className="panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2>Altklausur-Simulator{embeddedCourse ? ` · ${embeddedCourse.name}` : ''}</h2>
            <p className="muted small">
              Löse echte Altklausuren unter realistischem Zeitdruck (ohne KI-Hilfe) und werte danach im Split-View mit Musterlösung &amp; Punkteschema aus.
            </p>
          </div>
          {modeSwitcher}
        </div>
        <Suspense fallback={<div className="tool-skeleton" aria-busy="true" />}>
          <PastExamRunner initialDocId={examDocId} courseId={examCourseId} compact={Boolean(courseId)} />
        </Suspense>
      </section>
    );
  }

  // ==================== VIEW 1: CENTRAL HOMEWORK HUB ====================
  if (!activeDoc) {
    const today = dayKey(Date.now());
    const sortedAll = sortHomeworkDocs(docs, today);
    const scopedDocs = courseId ? sortedAll.filter((d) => d.courseId === courseId) : sortedAll;
    const openCount = scopedDocs.filter((d) => d.status !== 'done').length;
    const doneCount = scopedDocs.length - openCount;

    const visibleDocs = scopedDocs.filter((d) => {
      if (!showDone && d.status === 'done') return false;
      if (courseId) return true;
      if (courseFilter === '__none__') return !d.courseId || !courseMap.has(d.courseId);
      if (courseFilter !== '__all__') return d.courseId === courseFilter;
      return true;
    });

    const renderHwRow = (d: HomeworkDoc, showCourseChip: boolean) => {
      const c = d.courseId ? courseMap.get(d.courseId) : undefined;
      const due = d.status !== 'done' ? formatDueLabel(d.dueDate, today) : null;
      const isDone = d.status === 'done';
      const annCount = Object.values(d.annotations).reduce((n, list) => n + list.length, 0);
      const clProg = homeworkChecklistProgress(d);
      const ks = KIND_STYLE[d.kind];
      const KindIcon = ks.icon;
      const isMenuOpen = rowMenuId === d.id;
      const isConfirm = confirmDeleteId === d.id;

      return (
        <div key={d.id} className={`chw-card status-${d.status}${isConfirm ? ' confirming' : ''}`}>
          <div className="chw-row">
            <button
              type="button"
              className={`chw-check status-${d.status}`}
              title={`Status: ${STATUS_LABEL[d.status]} (klicken zum Wechseln)`}
              aria-label={`Status von „${d.title}“ ändern`}
              onClick={() => toggleDocStatus(d)}
            >
              {isDone ? <IconCheck size={12} /> : d.status === 'progress' ? <span className="chw-dot" /> : null}
            </button>

            <span className={`hw-kind-ico ${ks.color}`} aria-hidden="true" title={KIND_LABEL[d.kind]}>
              <KindIcon size={15} />
            </span>

            <button type="button" className="chw-main" onClick={() => openDoc(d.id)}>
              <div className="chw-title-line">
                <b className={isDone ? 'done' : ''}>{d.title}</b>
                {showCourseChip && c && (
                  <span className="hw-course-chip" style={courseVars(c.id)}>
                    {c.name}
                  </span>
                )}
                {d.kind !== 'task' && <span className={`hw-kind kind-${d.kind}`}>{KIND_LABEL[d.kind]}</span>}
                {d.status === 'progress' && <span className="chw-state-chip">In Arbeit</span>}
              </div>
              {(d.notes || annCount > 0 || clProg.total > 0) && (
                <p className="chw-notes">
                  {d.notes ? d.notes : clProg.total > 0 ? `${clProg.done}/${clProg.total} Teilschritte erledigt` : `${d.pageCount} ${d.pageCount === 1 ? 'Seite' : 'Seiten'} · ${annCount} Einträge`}
                </p>
              )}
              {clProg.total > 0 && (
                <div className="hw-cl-mini">
                  <span className="bar mini" aria-hidden="true">
                    <i style={{ width: `${Math.round((clProg.done / clProg.total) * 100)}%` }} />
                  </span>
                  <small className="muted">
                    ✓ {clProg.done}/{clProg.total}
                  </small>
                </div>
              )}
            </button>

            <div className="chw-right">
              {due && (
                <span className={`hw-due-pill tone-${due.tone}`}>
                  <IconCalendar size={11} /> {due.text}
                </span>
              )}
              <button type="button" className="btn ghost sm" onClick={() => openDoc(d.id)}>
                {d.kind === 'task' ? 'Öffnen' : 'Bearbeiten'}
              </button>

              <div className="hw-menu-wrap">
                <button
                  type="button"
                  className="icon-btn sm"
                  aria-haspopup="menu"
                  aria-expanded={isMenuOpen}
                  aria-label={`Aktionen für „${d.title}“`}
                  onClick={() => setRowMenuId((cur) => (cur === d.id ? null : d.id))}
                >
                  <IconMore size={15} />
                </button>

                {isMenuOpen && (
                  <PortalMenu className="add-menu hw-row-menu" align="right" onClose={() => setRowMenuId(null)}>
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-c2"
                      onClick={() => {
                        setRowMenuId(null);
                        openDoc(d.id);
                      }}
                    >
                      <IconEdit size={14} /> {d.kind === 'task' ? 'Öffnen' : 'Bearbeiten'}
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-c5"
                      onClick={() => {
                        setRowMenuId(null);
                        toggleDocStatus(d);
                      }}
                    >
                      <IconCheck size={14} /> {STATUS_NEXT_LABEL[d.status]}
                    </button>
                    <div className="cards-menu-sep" />
                    <button
                      type="button"
                      role="menuitem"
                      className="danger nav-danger"
                      onClick={() => {
                        setRowMenuId(null);
                        setConfirmDeleteId(d.id);
                      }}
                    >
                      <IconTrash size={14} /> Löschen …
                    </button>
                  </PortalMenu>
                )}
              </div>
            </div>
          </div>

          {isConfirm && (
            <div className="hw-confirm-bar" role="alert">
              <span>
                Hausaufgabe <b>„{d.title}“</b> wirklich löschen?
              </span>
              <div className="hw-confirm-acts">
                <button type="button" className="btn outline sm" onClick={() => setConfirmDeleteId(null)}>
                  Abbrechen
                </button>
                <button
                  type="button"
                  className="btn danger sm"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    void deleteHomework(d);
                  }}
                >
                  <IconTrash size={13} /> Endgültig löschen
                </button>
              </div>
            </div>
          )}
        </div>
      );
    };

    // Build subject groups or due-date groups
    const courseGroups: { key: string; title: string; courseId?: string; items: HomeworkDoc[] }[] = [];
    if (groupBy === 'course') {
      for (const c of courses) {
        const items = visibleDocs.filter((d) => d.courseId === c.id);
        if (items.length > 0 || courseFilter === c.id) {
          courseGroups.push({ key: c.id, title: c.name, courseId: c.id, items });
        }
      }
      const unlinked = visibleDocs.filter((d) => !d.courseId || !courseMap.has(d.courseId));
      if (unlinked.length > 0 || courseFilter === '__none__') {
        courseGroups.push({ key: '__none__', title: 'Allgemein (ohne Fach)', items: unlinked });
      }
    }

    const dueBuckets: HomeworkDueBucket[] = ['overdue', 'today', 'week', 'later', 'nodate', 'done'];
    const dueGroups =
      groupBy === 'due'
        ? dueBuckets
            .map((b) => ({
              bucket: b,
              meta: BUCKET_META[b],
              items: visibleDocs.filter((d) => dueBucket(d, today) === b),
            }))
            .filter((g) => g.items.length > 0)
        : [];

    const unlinkedOpenCount = sortedAll.filter((d) => d.status !== 'done' && (!d.courseId || !courseMap.has(d.courseId))).length;

    return (
      <section
        className={`panel hw-studio${courseId ? ' embedded' : ''}${dragOver ? ' drag-over' : ''}`}
        onDragOver={(e) => (e.preventDefault(), setDragOver(true))}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <div className="panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2>{courseId ? `Hausaufgaben${embeddedCourse ? ` in ${embeddedCourse.name}` : ''}` : 'Hausaufgaben'}</h2>
            <p className="muted small">
              {courseId
                ? 'Aufgaben verwalten, Arbeitsblätter (PDF, Foto, Word) ausfüllen, KI-Tutor nutzen & exportieren.'
                : 'Alle Hausaufgaben deiner Fächer & Module an einem Ort – mit Abgabedatum, Arbeitsblatt-Editor, KI-Tutor und Export.'}
            </p>
          </div>
          <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
            {modeSwitcher}
            {!courseId && (
              <div className="hw-group-tabs" role="tablist" aria-label="Gruppierung">
                <button
                  type="button"
                  role="tab"
                  aria-selected={groupBy === 'course'}
                  className={`hw-group-tab nav-c2${groupBy === 'course' ? ' on' : ''}`}
                  onClick={() => setGroupBy('course')}
                >
                  <IconFolder size={14} /> Nach Fächern
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={groupBy === 'due'}
                  className={`hw-group-tab nav-c4${groupBy === 'due' ? ' on' : ''}`}
                  onClick={() => setGroupBy('due')}
                >
                  <IconCalendar size={14} /> Nach Fälligkeit
                </button>
              </div>
            )}
          </div>
        </div>

        <input ref={fileInputRef} type="file" accept={ACCEPT_HOMEWORK_FILES} hidden onChange={onFileInput} />

        {/* Cleanly Separated Creation Bar: Task Input Left + Worksheet Actions Right */}
        <div className="hw-create-bar">
          <div className="hw-quick-add">
            <input
              ref={quickTitleRef}
              className="input sm grow"
              placeholder="Neue Hausaufgabe eintragen (z. B. Mathe S. 42 Nr. 1–4) …"
              aria-label="Titel der neuen Hausaufgabe"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addQuickTask()}
            />
            {!courseId && courses.length > 0 && (
              <SelectMenu
                compact
                className="hw-course-select"
                ariaLabel="Fach auswählen"
                value={quickCourse}
                options={[
                  { value: '', label: 'Ohne Fach' },
                  ...courses.map((c, idx) => ({ value: c.id, label: c.name, dotColor: `var(--c${(idx % 6) + 1})` })),
                ]}
                onChange={setQuickCourse}
              />
            )}
            <DatePicker
              value={quickDue}
              onChange={setQuickDue}
              placeholder="Abgabedatum"
              compact
              className="chw-date"
              ariaLabel="Abgabedatum (optional)"
              title="Abgabedatum (optional)"
            />
            <SelectMenu
              compact
              className="hw-repeat-select"
              ariaLabel="Wiederholung"
              value={quickRepeat}
              options={[
                { value: 'none', label: 'Einmalig' },
                { value: 'weekly', label: 'Wöchentlich' },
                { value: 'biweekly', label: 'Alle 2 Wochen' },
              ]}
              onChange={(val) => setQuickRepeat(val as HomeworkRepeat)}
            />
            <button type="button" className="btn primary sm" disabled={!quickTitle.trim()} onClick={addQuickTask}>
              <IconPlus size={14} /> Aufgabe
            </button>
          </div>

          <div className="hw-sheet-actions" aria-label="Arbeitsblatt-Aktionen">
            <button
              type="button"
              className="hw-sheet-btn nav-c3"
              onClick={() => fileInputRef.current?.click()}
              disabled={busyImport}
              title="PDF, Foto/Scan, Word (.docx) oder Text als Arbeitsblatt laden"
            >
              <IconUpload size={14} />
              <span>{busyImport ? 'Lädt …' : 'Arbeitsblatt'}</span>
            </button>
            <button
              type="button"
              className="hw-sheet-btn nav-c5"
              onClick={createBlankHomework}
              title="Neues leeres Aufgabenblatt erstellen"
            >
              <IconDoc size={14} />
              <span>Leeres Blatt</span>
            </button>
            {supportsLiveFolders() && (
              <button
                type="button"
                className="hw-sheet-btn nav-c4"
                onClick={() => void pickAndLinkLocalFolder(courseId ?? '__global__', 'homework', true)}
                title="Lokalen Ordner mit Übungs-/Hausaufgabenblättern verknüpfen"
              >
                <IconFolder size={14} />
                <span>Ordner</span>
              </button>
            )}
            <button
              type="button"
              className={`hw-sheet-btn nav-c2${matPickerOpen ? ' active' : ''}`}
              aria-expanded={matPickerOpen}
              onClick={() => setMatPickerOpen((o) => !o)}
              title="Datei aus einem Modul-Materialordner als Arbeitsblatt übernehmen"
            >
              <IconFolder size={14} />
              <span>Materialordner</span>
            </button>
          </div>
        </div>

        {matPickerOpen && (
          <MaterialFolderPicker
            courseId={courseId ?? (courseFilter !== '__all__' && courseFilter !== '__none__' ? courseFilter : undefined)}
            filesOnly
            single
            onClose={() => setMatPickerOpen(false)}
            onPick={async (items, pickedCid) => {
              const item = items[0];
              if (!item) return;
              const blob = await deckFileBlob(item.id);
              if (!blob) {
                setImportErr(`Datei „${item.name}“ ist auf diesem Gerät noch nicht geladen.`);
                return;
              }
              const file = new File([blob], item.name, { type: item.type || blob.type });
              await handleFile(file, pickedCid);
              setMatPickerOpen(false);
            }}
          />
        )}

        {importErr && <div className="alert bad">{importErr}</div>}

        {/* Sidebar-Style Subject Filter Strip */}
        {courseId ? (
          doneCount > 0 && (
            <div className="hw-filter-bar" role="region" aria-label="Erledigte filtern">
              <button
                type="button"
                className={`hw-filter-pill nav-c5 hw-done-toggle${showDone ? ' on' : ''}`}
                onClick={() => setShowDone((v) => !v)}
              >
                <IconCheck size={13} />
                <span>Erledigte ({doneCount})</span>
              </button>
            </div>
          )
        ) : (
          (courses.length > 0 || doneCount > 0) && (
            <div className="hw-filter-bar" role="region" aria-label="Nach Fach filtern">
              <button
                type="button"
                className={`hw-filter-pill nav-c2${courseFilter === '__all__' ? ' on' : ''}`}
                onClick={() => setCourseFilter('__all__')}
              >
                <IconGrid size={13} />
                <span>Alle Fächer ({openCount})</span>
              </button>
              {courses.map((c) => {
                const cnt = sortedAll.filter((d) => d.status !== 'done' && d.courseId === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    style={courseVars(c.id)}
                    className={`hw-filter-pill${courseFilter === c.id ? ' on' : ''}`}
                    onClick={() => {
                      setCourseFilter(c.id);
                      setQuickCourse(c.id);
                    }}
                  >
                    <IconFolder size={13} />
                    <span>
                      {c.name}
                      {cnt > 0 ? ` (${cnt})` : ''}
                    </span>
                  </button>
                );
              })}
              {unlinkedOpenCount > 0 && (
                <button
                  type="button"
                  className={`hw-filter-pill nav-c4${courseFilter === '__none__' ? ' on' : ''}`}
                  onClick={() => setCourseFilter('__none__')}
                >
                  <IconDoc size={13} />
                  <span>Ohne Fach ({unlinkedOpenCount})</span>
                </button>
              )}
              {doneCount > 0 && (
                <button
                  type="button"
                  className={`hw-filter-pill nav-c5 hw-done-toggle${showDone ? ' on' : ''}`}
                  onClick={() => setShowDone((v) => !v)}
                >
                  <IconCheck size={13} />
                  <span>Erledigte ({doneCount})</span>
                </button>
              )}
            </div>
          )
        )}

        <LocalFoldersPanel
          mode="homework"
          courseId={courseId}
          onOpenAsHomework={async (file, cid) => {
            await handleFile(file, cid);
          }}
        />

        {loaded && scopedDocs.length === 0 ? (
          <div
            className={`hw-dropzone${dragOver ? ' over' : ''}`}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('button')) return;
              fileInputRef.current?.click();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          >
            <span className="hw-drop-ico" aria-hidden="true">
              <IconUpload size={26} />
            </span>
            <b>Erste Hausaufgabe anlegen oder Arbeitsblatt hier ablegen</b>
            <small className="muted">
              Trage oben eine Hausaufgabe{courseId ? '' : ' für ein Fach'} ein oder ziehe eine Datei hierher, um sie direkt auszufüllen &amp; vom KI-Tutor erklären zu lassen.
            </small>
            <div className="hw-drop-formats" aria-hidden="true">
              <span>PDF</span>
              <span>Foto / Scan</span>
              <span>Word (.docx)</span>
              <span>Text</span>
            </div>
            <div className="hw-drop-acts">
              <button type="button" className="btn primary sm" onClick={() => fileInputRef.current?.click()}>
                <IconUpload size={14} /> Arbeitsblatt hochladen
              </button>
              <button type="button" className="btn outline sm" onClick={createBlankHomework}>
                <IconDoc size={14} /> Leeres Blatt erstellen
              </button>
            </div>
          </div>
        ) : visibleDocs.length === 0 ? (
          <EmptyState
            icon={<IconCheck size={24} />}
            title={openCount === 0 ? 'Alle Hausaufgaben erledigt!' : 'Keine offenen Hausaufgaben in dieser Auswahl'}
            text={
              doneCount > 0 && !showDone
                ? `Du hast ${doneCount} erledigte Hausaufgaben – klicke auf „Erledigte anzeigen“, um sie einzublenden.`
                : 'Lege oben eine neue Aufgabe an oder ziehe ein Arbeitsblatt direkt hier hinein.'
            }
            action={
              doneCount > 0 && !showDone ? (
                <button type="button" className="btn outline sm" onClick={() => setShowDone(true)}>
                  Erledigte anzeigen ({doneCount})
                </button>
              ) : undefined
            }
          />
        ) : courseId ? (
          <div className="chw-list">{visibleDocs.map((d) => renderHwRow(d, false))}</div>
        ) : groupBy === 'course' ? (
          <div className="hw-groups">
            {courseGroups.map((g) => {
              const link = courseLinkOf(g.courseId);
              return (
                <section key={g.key} className="hw-group">
                  <div className="hw-group-head">
                    <span className="hw-group-title">
                      <span
                        className={`hw-group-ico${g.courseId ? '' : ' nav-c4'}`}
                        style={g.courseId ? courseVars(g.courseId) : undefined}
                        aria-hidden="true"
                      >
                        <IconFolder size={14} />
                      </span>
                      <b>{g.title}</b>
                      <span className="count-badge">{g.items.length}</span>
                    </span>
                    {link && (
                      <Link to={link} className="small-link">
                        Zum Fach <IconChevron size={11} />
                      </Link>
                    )}
                  </div>
                  <div className="chw-list">{g.items.map((d) => renderHwRow(d, false))}</div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="hw-groups">
            {dueGroups.map((g) => (
              <section key={g.bucket} className="hw-group">
                <div className="hw-group-head">
                  <span className={`hw-group-title${g.meta.tone ? ` tone-${g.meta.tone}` : ''}`}>
                    <span className={`hw-group-ico ${DUE_GROUP_COLOR[g.bucket]}`} aria-hidden="true">
                      <IconCalendar size={14} />
                    </span>
                    <b>{g.meta.label}</b>
                    <span className="count-badge">{g.items.length}</span>
                  </span>
                </div>
                <div className="chw-list">{g.items.map((d) => renderHwRow(d, true))}</div>
              </section>
            ))}
          </div>
        )}
      </section>
    );
  }

  // ==================== VIEW 2: ACTIVE HOMEWORK WORKSPACE ====================
  const isSheet = activeDoc.kind === 'pdf' || activeDoc.kind === 'image';
  const isTask = activeDoc.kind === 'task';
  const allSheetItems = draft ? [...pageAnns, draft] : pageAnns;
  const textItems = pageAnns.filter((a): a is Extract<SheetAnnotation, { kind: 'text' }> => a.kind === 'text');
  const worksheetCardFront =
    isSheet && activeDoc.pageCount > 1 ? `${activeDoc.title} (Seite ${page})` : activeDoc.title;
  const worksheetCardBack = (() => {
    if (isSheet) {
      const typed = textItems.map((t) => t.text.trim()).filter(Boolean).join('\n');
      if (typed) return typed;
      const pt = activeDoc.pageTexts[page]?.trim();
      if (pt) return pt.slice(0, 600);
      return activeDoc.notes?.trim() || `Arbeitsblatt: ${activeDoc.title}`;
    }
    if (isTask) {
      const notes = activeDoc.notes?.trim();
      if (notes) return notes;
      const steps = (activeDoc.checklist ?? []).map((x) => `- ${x.text}`).join('\n');
      return steps || activeDoc.title;
    }
    const rawHtml = docEditRef.current?.innerHTML ?? activeDoc.docHtml ?? '';
    const plain = rawHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return plain.slice(0, 600) || activeDoc.title;
  })();

  return (
    <section className={`panel hw-workspace${courseId ? ' embedded' : ''}`}>
      <input ref={attachInputRef} type="file" accept={ACCEPT_HOMEWORK_FILES} hidden onChange={onAttachInput} />

      <header className="hw-topbar">
        <button type="button" className="btn ghost sm" onClick={goBackDoc}>
          ← Zurück
        </button>

        <input
          className="input sm hw-title-input"
          value={activeDoc.title}
          aria-label="Titel der Hausaufgabe"
          onChange={(e) => updateActiveDoc((d) => ({ ...d, title: e.target.value }))}
        />

        {!courseId && courses.length > 0 && (
          <SelectMenu
            compact
            className="hw-course-select"
            ariaLabel="Fach"
            value={activeDoc.courseId ?? ''}
            options={[
              { value: '', label: 'Ohne Fach' },
              ...courses.map((c, idx) => ({ value: c.id, label: c.name, dotColor: `var(--c${(idx % 6) + 1})` })),
            ]}
            onChange={(val) => updateActiveDoc((d) => ({ ...d, courseId: val || undefined }))}
          />
        )}

        <DatePicker
          value={activeDoc.dueDate ?? ''}
          onChange={(v) => updateActiveDoc((d) => ({ ...d, dueDate: v || undefined }))}
          placeholder="Abgabedatum"
          compact
          className="chw-date"
          ariaLabel="Abgabedatum"
          title="Abgabedatum"
        />

        <SelectMenu
          compact
          className="hw-status-select"
          ariaLabel="Status"
          value={activeDoc.status}
          options={[
            { value: 'open', label: 'Offen', dotColor: 'var(--muted)' },
            { value: 'progress', label: 'In Arbeit', dotColor: 'var(--warn)' },
            { value: 'done', label: 'Erledigt', dotColor: 'var(--ok)' },
          ]}
          onChange={(val) => {
            const next = val as HomeworkStatus;
            persistDocs((prev) => {
              const updated = prev.map((d) => (d.id === activeDoc.id ? { ...d, status: next, updatedAt: Date.now() } : d));
              return next === 'done' && activeDoc.status !== 'done' ? spawnNextIfRecurring(activeDoc, updated) : updated;
            });
          }}
        />

        <SelectMenu
          compact
          className="hw-repeat-select"
          ariaLabel="Wiederholung"
          value={activeDoc.repeat ?? 'none'}
          options={[
            { value: 'none', label: 'Einmalig' },
            { value: 'weekly', label: 'Wöchentlich' },
            { value: 'biweekly', label: 'Alle 2 Wochen' },
          ]}
          onChange={(val) => updateActiveDoc((d) => ({ ...d, repeat: val as HomeworkRepeat, seriesId: d.seriesId ?? `series_${d.id}` }))}
        />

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
          ) : isTask ? (
            <button type="button" className="btn primary sm" onClick={() => attachInputRef.current?.click()} disabled={busyImport}>
              <IconUpload size={14} /> {busyImport ? 'Lädt …' : 'Arbeitsblatt anhängen'}
            </button>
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
          <SaveCardButton
            compact
            defaultCourseId={activeDoc.courseId}
            front={worksheetCardFront}
            back={worksheetCardBack}
          />
          <button
            type="button"
            className={`btn sm ${tutorOpen ? 'outline' : 'ghost'}`}
            onClick={() => setTutorOpen((o) => !o)}
          >
            <IconSparkle size={14} /> KI-Tutor
          </button>
        </div>
      </header>

      {importErr && <div className="alert bad">{importErr}</div>}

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
      ) : isTask ? null : (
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
          {(() => {
            const checklist = activeDoc.checklist ?? [];
            const clDone = checklist.filter((s) => s.done).length;
            const addSub = () => {
              const txt = subtaskInput.trim();
              if (!txt) return;
              updateActiveDoc((d) => ({
                ...d,
                checklist: [...(d.checklist ?? []), { id: uidHomework(), text: txt, done: false }],
              }));
              setSubtaskInput('');
            };
            return (
              <div className="hw-checklist-card">
                <div className="hw-checklist-head">
                  <b>
                    <IconChecklist size={14} /> Teilschritte
                  </b>
                  {checklist.length > 0 && (
                    <span className="pill-count soft">
                      {clDone}/{checklist.length}
                    </span>
                  )}
                  {checklist.length > 0 && (
                    <span className="bar mini grow" aria-hidden="true" style={{ maxWidth: 140 }}>
                      <i style={{ width: `${Math.round((clDone / checklist.length) * 100)}%` }} />
                    </span>
                  )}
                </div>
                {checklist.length > 0 && (
                  <ul className="hw-checklist-list">
                    {checklist.map((item) => (
                      <li key={item.id} className={item.done ? 'done' : undefined}>
                        <button
                          type="button"
                          className={`chw-check${item.done ? ' status-done' : ''}`}
                          aria-label={item.done ? `${item.text} wieder öffnen` : `${item.text} abhaken`}
                          onClick={() =>
                            updateActiveDoc((d) => ({
                              ...d,
                              checklist: (d.checklist ?? []).map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)),
                            }))
                          }
                        >
                          {item.done && <IconCheck size={11} />}
                        </button>
                        <span className="grow">{item.text}</span>
                        <button
                          type="button"
                          className="icon-btn xs"
                          aria-label="Teilschritt entfernen"
                          onClick={() =>
                            updateActiveDoc((d) => ({
                              ...d,
                              checklist: (d.checklist ?? []).filter((x) => x.id !== item.id),
                            }))
                          }
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <form
                  className="hw-checklist-add"
                  onSubmit={(e) => {
                    e.preventDefault();
                    addSub();
                  }}
                >
                  <input
                    className="input sm grow"
                    value={subtaskInput}
                    placeholder="Teilschritt ergänzen (z. B. Quellen sammeln) …"
                    onChange={(e) => setSubtaskInput(e.target.value)}
                  />
                  <button type="submit" className="btn ghost sm" disabled={!subtaskInput.trim()}>
                    <IconPlus size={13} /> Hinzufügen
                  </button>
                </form>
              </div>
            );
          })()}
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
          ) : isTask ? (
            <div className="hw-task-panel">
              <label className="field-label" htmlFor="hw-task-notes">
                Aufgabenstellung &amp; Notizen
              </label>
              <textarea
                id="hw-task-notes"
                className="input hw-task-textarea"
                rows={8}
                placeholder="Schreibe hier die Aufgabenstellung, Buchseiten, Rechenschritte oder Notizen hinein – der KI-Tutor rechts kann dir direkt dabei helfen …"
                value={activeDoc.notes ?? ''}
                onChange={(e) => updateActiveDoc((d) => ({ ...d, notes: e.target.value }))}
              />
              <div className="hw-task-attach">
                <div>
                  <b>Arbeitsblatt hinzufügen (optional)</b>
                  <p className="muted small">
                    Lade ein PDF, Foto/Scan oder Word-Dokument hoch, um es direkt auszufüllen und ausgefüllt herunterzuladen – oder starte ein leeres Aufgabenblatt.
                  </p>
                </div>
                <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                  <button type="button" className="btn primary sm" onClick={() => attachInputRef.current?.click()} disabled={busyImport}>
                    <IconUpload size={14} /> {busyImport ? 'Lädt …' : 'PDF / Foto / Word anhängen'}
                  </button>
                  <button type="button" className="btn outline sm" onClick={convertActiveTaskToBlankSheet}>
                    <IconDoc size={14} /> Leeres Aufgabenblatt öffnen
                  </button>
                </div>
              </div>
            </div>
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
                    activeDoc.chat.map((m, idx) => {
                      const prevMsg = idx > 0 ? activeDoc.chat[idx - 1] : undefined;
                      const tutorFront =
                        prevMsg && prevMsg.role === 'user'
                          ? `${activeDoc.title}: ${prevMsg.text}`
                          : activeDoc.title;
                      return (
                        <div key={idx} className={`hw-msg role-${m.role}`}>
                          {m.role === 'assistant' ? (
                            <>
                              <Markdown text={m.text} />
                              <div className="row-gap" style={{ flexWrap: 'wrap', marginTop: 6 }}>
                                <button type="button" className="btn ghost sm hw-insert-btn" onClick={() => insertReplyIntoWorksheet(m.text)}>
                                  <IconPlus size={12} /> Ins Blatt einfügen
                                </button>
                                <SaveCardButton
                                  compact
                                  defaultCourseId={activeDoc.courseId}
                                  front={tutorFront}
                                  back={m.text}
                                />
                              </div>
                            </>
                          ) : (
                            <span>{m.text}</span>
                          )}
                        </div>
                      );
                    })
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
