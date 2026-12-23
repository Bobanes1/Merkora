import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { unifiedCourseMaterials } from '../../lib/courseDocs';
import { deckFileBlob } from '../../lib/deckFiles';
import { openPdf } from '../../lib/files';
import { GRADE_SCALES, gradeFor, type GradeScale } from '../../lib/mockExamCore';
import { addCourseNote, useData } from '../../lib/store';
import { notify } from '../../lib/undo';
import {
  IconCheck,
  IconChecklist,
  IconChevron,
  IconClock,
  IconDoc,
  IconImage,
  IconMinus,
  IconNote,
  IconPause,
  IconPlay,
  IconPlus,
  IconRefresh,
  IconShield,
  IconStop,
  IconTimer,
  IconTrash,
  IconUpload,
} from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type PastExamRunnerProps = {
  initialDocId?: string;
  courseId?: string;
  compact?: boolean;
};

type ExamPhase = 'setup' | 'exam' | 'review';

type LoadedDoc = {
  id?: string;
  name: string;
  kind: 'pdf' | 'image' | 'text';
  blob?: Blob;
  text?: string;
};

type ExamTask = {
  id: string;
  title: string;
  maxPoints: number;
  answer: string;
  earnedPoints: number;
  correctionNote: string;
  spentSec: number;
};

type OpenedPdf = Awaited<ReturnType<typeof openPdf>>;

function mkTaskId() {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
}

function defaultTasks(): ExamTask[] {
  return [
    { id: mkTaskId(), title: 'Aufgabe 1', maxPoints: 15, answer: '', earnedPoints: 0, correctionNote: '', spentSec: 0 },
    { id: mkTaskId(), title: 'Aufgabe 2', maxPoints: 20, answer: '', earnedPoints: 0, correctionNote: '', spentSec: 0 },
    { id: mkTaskId(), title: 'Aufgabe 3', maxPoints: 15, answer: '', earnedPoints: 0, correctionNote: '', spentSec: 0 },
    { id: mkTaskId(), title: 'Aufgabe 4', maxPoints: 10, answer: '', earnedPoints: 0, correctionNote: '', spentSec: 0 },
  ];
}

function formatClock(totalSec: number): string {
  const neg = totalSec < 0;
  const abs = Math.abs(Math.floor(totalSec));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const body =
    h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return neg ? `-${body}` : body;
}

function inferDocKind(name: string, mime?: string): 'pdf' | 'image' | 'text' {
  const lower = name.toLowerCase();
  const t = (mime ?? '').toLowerCase();
  if (lower.endsWith('.pdf') || t === 'application/pdf') return 'pdf';
  if (t.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/i.test(lower)) return 'image';
  return 'text';
}

const RUNNER_CSS = `
.per-root {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.per-panel {
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--surface);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.per-soft {
  background: var(--surface-2);
}
.per-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.per-grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 12px;
}
.per-exam-stage {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(270px, 1fr);
  gap: 14px;
  align-items: start;
}
.per-exam-stage.compact {
  grid-template-columns: 1fr;
}
@media (max-width: 860px) {
  .per-exam-stage {
    grid-template-columns: 1fr;
  }
}
.per-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}
.per-split.compact {
  grid-template-columns: 1fr;
}
@media (max-width: 860px) {
  .per-split {
    grid-template-columns: 1fr;
  }
}
.per-doc-box {
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: var(--surface-2);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.per-doc-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
  font-size: 12.5px;
}
.per-doc-canvas {
  max-height: 68vh;
  overflow: auto;
  padding: 12px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  background: color-mix(in srgb, var(--ink) 4%, var(--surface-2));
}
.per-doc-canvas img {
  display: block;
  border-radius: var(--r-sm);
  box-shadow: var(--shadow-sm);
  background: #fff;
  height: auto;
  transition: width 0.14s ease;
}
.per-timer {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--ink);
  padding: 4px 12px;
  border-radius: var(--r-md);
  background: var(--surface-2);
  border: 1px solid var(--line);
}
.per-timer.warn {
  background: var(--warn-soft);
  color: var(--warn-ink);
  border-color: color-mix(in srgb, var(--warn-ink) 35%, transparent);
}
.per-timer.danger {
  background: var(--bad-soft);
  color: var(--bad-ink);
  border-color: color-mix(in srgb, var(--danger) 40%, transparent);
}
.per-pace-track {
  position: relative;
  display: flex;
  gap: 3px;
  height: 10px;
  border-radius: var(--r-full);
  overflow: hidden;
  background: var(--surface-2);
}
.per-pace-seg {
  height: 100%;
  background: color-mix(in srgb, var(--primary) 26%, var(--surface-2));
  transition: background 0.18s ease;
}
.per-pace-seg.active {
  background: var(--primary);
}
.per-pace-seg.done {
  background: var(--ok);
}
.per-pace-marker {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--ink);
  pointer-events: none;
}
.per-task-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.per-task-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface);
  font-size: 12.5px;
  font-weight: 600;
}
.per-task-tab.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}
.per-task-row {
  display: grid;
  grid-template-columns: minmax(140px, 1fr) 92px 92px 32px;
  gap: 8px;
  align-items: center;
}
.per-grade-hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border-radius: var(--r-lg);
  border: 1px solid var(--line);
  background: var(--surface);
}
.per-grade-hero.pass {
  border-color: color-mix(in srgb, var(--ok) 45%, var(--line));
  background: color-mix(in srgb, var(--ok-soft) 65%, var(--surface));
}
.per-grade-hero.fail {
  border-color: color-mix(in srgb, var(--danger) 40%, var(--line));
  background: color-mix(in srgb, var(--bad-soft) 65%, var(--surface));
}
.per-pill-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: var(--r-full);
  font-size: 12px;
  font-weight: 600;
  background: var(--primary-soft);
  color: var(--primary-ink);
}
.per-review-card {
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: var(--surface);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.per-review-card.deducted {
  border-left: 3px solid var(--danger);
}
`;

function LocalDocumentViewer({ doc, emptyLabel }: { doc: LoadedDoc | null; emptyLabel: string }) {
  const [pdf, setPdf] = useState<OpenedPdf | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  // Open PDF or create direct object URL for image
  useEffect(() => {
    let alive = true;
    let openedRef: OpenedPdf | null = null;
    let directUrl: string | null = null;

    setErr('');
    setPage(1);
    setPdf(null);
    setImgUrl(null);

    if (!doc) return;

    if (doc.kind === 'image' && doc.blob) {
      directUrl = URL.createObjectURL(doc.blob);
      setImgUrl(directUrl);
    } else if (doc.kind === 'pdf' && doc.blob) {
      setLoading(true);
      void openPdf(doc.blob)
        .then((opened) => {
          if (!alive) {
            opened.close();
            return;
          }
          openedRef = opened;
          setPdf(opened);
        })
        .catch(() => {
          if (alive) setErr('PDF konnte nicht gerendert werden.');
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
    }

    return () => {
      alive = false;
      if (openedRef) openedRef.close();
      if (directUrl) URL.revokeObjectURL(directUrl);
    };
  }, [doc]);

  // Render active PDF page as crisp JPEG
  useEffect(() => {
    if (!pdf) return;
    let alive = true;
    let pageUrl: string | null = null;
    setLoading(true);
    void pdf
      .render(page, 1400)
      .then((blob) => {
        if (!alive) return;
        pageUrl = URL.createObjectURL(blob);
        setImgUrl(pageUrl);
      })
      .catch(() => {
        if (alive) setErr(`Seite ${page} konnte nicht dargestellt werden.`);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
      if (pageUrl) URL.revokeObjectURL(pageUrl);
    };
  }, [pdf, page]);

  if (!doc) {
    return (
      <div className="per-doc-box" style={{ padding: 24, textAlign: 'center' }}>
        <div className="muted" style={{ fontSize: 13 }}>{emptyLabel}</div>
      </div>
    );
  }

  return (
    <div className="per-doc-box">
      <div className="per-doc-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          {doc.kind === 'image' ? <IconImage size={14} /> : <IconDoc size={14} />}
          <strong style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 260 }}>
            {doc.name}
          </strong>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {pdf && pdf.pages > 1 && (
            <>
              <button
                type="button"
                className="btn ghost sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Vorherige Seite"
              >
                <IconChevron size={14} style={{ transform: 'rotate(180deg)' }} />
              </button>
              <span className="muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {page} / {pdf.pages}
              </span>
              <button
                type="button"
                className="btn ghost sm"
                disabled={page >= pdf.pages}
                onClick={() => setPage((p) => Math.min(pdf.pages, p + 1))}
                aria-label="Nächste Seite"
              >
                <IconChevron size={14} />
              </button>
            </>
          )}
          {doc.kind !== 'text' && (
            <>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setZoom((z) => Math.max(60, z - 15))}
                aria-label="Verkleinern"
              >
                <IconMinus size={13} />
              </button>
              <span className="muted" style={{ minWidth: 38, textAlign: 'center' }}>{zoom}%</span>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setZoom((z) => Math.min(180, z + 15))}
                aria-label="Vergrößern"
              >
                <IconPlus size={13} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="per-doc-canvas">
        {err ? (
          <div className="muted" style={{ color: 'var(--bad-ink)', padding: 16 }}>{err}</div>
        ) : doc.kind === 'text' ? (
          <pre
            style={{
              margin: 0,
              width: '100%',
              whiteSpace: 'pre-wrap',
              fontFamily: 'inherit',
              fontSize: 13.5,
              lineHeight: 1.6,
              color: 'var(--ink)',
            }}
          >
            {doc.text || 'Kein Textinhalt vorhanden.'}
          </pre>
        ) : loading && !imgUrl ? (
          <div className="muted" style={{ padding: 28 }}>Dokument wird geladen …</div>
        ) : imgUrl ? (
          <img
            src={imgUrl}
            alt={`${doc.name} – Seite ${page}`}
            style={{ width: `${zoom}%`, maxWidth: 'none' }}
          />
        ) : (
          <div className="muted" style={{ padding: 20 }}>Keine Vorschau verfügbar.</div>
        )}
      </div>
    </div>
  );
}

export function PastExamRunner({ initialDocId, courseId, compact = false }: PastExamRunnerProps) {
  const data = useData();
  const activeCourses = useMemo(() => data.courses.filter((c) => !c.archived), [data.courses]);

  const [selectedCourseId, setSelectedCourseId] = useState<string>(() => courseId ?? activeCourses[0]?.id ?? '');
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [examTitle, setExamTitle] = useState('Altklausur-Simulation');
  const [examDoc, setExamDoc] = useState<LoadedDoc | null>(null);
  const [solutionDoc, setSolutionDoc] = useState<LoadedDoc | null>(null);
  const [solutionChecklist, setSolutionChecklist] = useState('');
  const [totalMinutes, setTotalMinutes] = useState(60);
  const [scale, setScale] = useState<GradeScale>(() => data.settings.gradeScale ?? 'de');
  const [tasks, setTasks] = useState<ExamTask[]>(() => defaultTasks());

  // Exam running state (intentionally NO AI help!)
  const [activeTaskId, setActiveTaskId] = useState<string>('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  // Review state
  const [reviewLeftTab, setReviewLeftTab] = useState<'answers' | 'exam'>('answers');
  const [reviewRightTab, setReviewRightTab] = useState<'solution' | 'checklist'>('solution');
  const [loadBusy, setLoadBusy] = useState(false);

  const examFileRef = useRef<HTMLInputElement>(null);
  const solFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (courseId) setSelectedCourseId(courseId);
  }, [courseId]);

  // All course documents available from Merkora courses/decks
  const availableDocs = useMemo(() => {
    const scope = selectedCourseId
      ? activeCourses.filter((c) => c.id === selectedCourseId)
      : activeCourses;
    const all = scope.length ? scope : activeCourses;
    return all.flatMap((c) =>
      unifiedCourseMaterials(c, data.decks).map((m) => ({
        ...m,
        courseId: c.id,
        courseName: c.name,
      })),
    );
  }, [activeCourses, data.decks, selectedCourseId]);

  const loadStoredDoc = async (docId: string, target: 'exam' | 'solution') => {
    const found =
      availableDocs.find((d) => d.id === docId) ??
      activeCourses
        .flatMap((c) => unifiedCourseMaterials(c, data.decks).map((m) => ({ ...m, courseId: c.id, courseName: c.name })))
        .find((d) => d.id === docId);
    if (!found) return;

    setLoadBusy(true);
    try {
      const kind = inferDocKind(found.name, found.type);
      const blob = found.isFile ? await deckFileBlob(found.id) : null;
      const loaded: LoadedDoc = blob
        ? { id: found.id, name: found.name, kind: kind === 'text' ? inferDocKind(found.name, blob.type) : kind, blob, text: found.text }
        : { id: found.id, name: found.name, kind: 'text', text: found.text || 'Originaldatei ist lokal nicht gespeichert.' };
      if (target === 'exam') {
        setExamDoc(loaded);
        setExamTitle(found.name.replace(/\.[^.]+$/, ''));
        if (!courseId && found.courseId) setSelectedCourseId(found.courseId);
      } else {
        setSolutionDoc(loaded);
        setReviewRightTab('solution');
      }
      notify(target === 'exam' ? `Altklausur „${found.name}“ geladen.` : `Musterlösung „${found.name}“ geladen.`);
    } finally {
      setLoadBusy(false);
    }
  };

  // Auto-load initialDocId on mount if provided
  useEffect(() => {
    if (!initialDocId) return;
    void loadStoredDoc(initialDocId, 'exam');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDocId]);

  const handleLocalFile = (e: ChangeEvent<HTMLInputElement>, target: 'exam' | 'solution') => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const kind = inferDocKind(file.name, file.type);
    if (kind === 'text') {
      void file.text().then((txt) => {
        const doc: LoadedDoc = { name: file.name, kind: 'text', text: txt };
        if (target === 'exam') {
          setExamDoc(doc);
          setExamTitle(file.name.replace(/\.[^.]+$/, ''));
        } else {
          setSolutionDoc(doc);
          setReviewRightTab('solution');
        }
      });
    } else {
      const doc: LoadedDoc = { name: file.name, kind, blob: file };
      if (target === 'exam') {
        setExamDoc(doc);
        setExamTitle(file.name.replace(/\.[^.]+$/, ''));
      } else {
        setSolutionDoc(doc);
        setReviewRightTab('solution');
      }
    }
  };

  // Points & automatic time budget per task
  const totalPoints = useMemo(
    () => tasks.reduce((sum, t) => sum + Math.max(0, Number(t.maxPoints) || 0), 0),
    [tasks],
  );

  const taskBudgets = useMemo(() => {
    const map = new Map<string, number>();
    const safeTotal = Math.max(1, totalPoints);
    for (const t of tasks) {
      const share = Math.max(0, Number(t.maxPoints) || 0) / safeTotal;
      map.set(t.id, Math.max(1, Math.round(share * totalMinutes)));
    }
    return map;
  }, [tasks, totalPoints, totalMinutes]);

  // Live exam timer + per-task spent seconds
  useEffect(() => {
    if (phase !== 'exam' || paused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setTasks((prev) =>
        prev.map((t) => (t.id === activeTaskId ? { ...t, spentSec: t.spentSec + 1 } : t)),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, paused, activeTaskId]);

  const totalExamSec = Math.max(60, totalMinutes * 60);
  const remainingSec = totalExamSec - elapsedSec;
  const elapsedPct = Math.min(100, (elapsedSec / totalExamSec) * 100);
  const timerState: 'normal' | 'warn' | 'danger' =
    remainingSec <= Math.min(300, totalExamSec * 0.08)
      ? 'danger'
      : remainingSec <= totalExamSec * 0.2
        ? 'warn'
        : 'normal';

  const activeTask = tasks.find((t) => t.id === activeTaskId) ?? tasks[0];
  const activeTaskBudgetMin = activeTask ? (taskBudgets.get(activeTask.id) ?? 1) : 1;

  const startExam = () => {
    if (!tasks.length) {
      notify('Bitte lege mindestens eine Aufgabe an.');
      return;
    }
    setTasks((prev) => prev.map((t) => ({ ...t, spentSec: 0 })));
    setElapsedSec(0);
    setPaused(false);
    setConfirmSubmit(false);
    setActiveTaskId(tasks[0].id);
    setPhase('exam');
  };

  const finishExam = () => {
    setPaused(false);
    setConfirmSubmit(false);
    setReviewRightTab(solutionDoc ? 'solution' : 'checklist');
    setPhase('review');
  };

  const addTask = () => {
    setTasks((prev) => [
      ...prev,
      {
        id: mkTaskId(),
        title: `Aufgabe ${prev.length + 1}`,
        maxPoints: 10,
        answer: '',
        earnedPoints: 0,
        correctionNote: '',
        spentSec: 0,
      },
    ]);
  };

  const updateTask = (id: string, patch: Partial<ExamTask>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const removeTask = (id: string) => {
    if (tasks.length <= 1) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Review grading calculations
  const earnedTotal = useMemo(
    () => tasks.reduce((sum, t) => sum + Math.max(0, Math.min(t.maxPoints, Number(t.earnedPoints) || 0)), 0),
    [tasks],
  );
  const share = totalPoints > 0 ? earnedTotal / totalPoints : 0;
  const pct = Math.round(share * 100);
  const gradeResult = useMemo(() => gradeFor(share, scale), [share, scale]);
  const deductedCount = tasks.filter((t) => t.earnedPoints < t.maxPoints).length;

  const saveReviewToCourseNote = () => {
    const cid = selectedCourseId || activeCourses[0]?.id;
    if (!cid) {
      notify('Kein Kurs zum Speichern ausgewählt.');
      return;
    }
    const lines = [
      `## ${examTitle} – Auswertung`,
      `- **Ergebnis:** ${earnedTotal} / ${totalPoints} Punkte (${pct} %) → **Note: ${gradeResult.grade}** (${gradeResult.passed ? 'Bestanden' : 'Nicht bestanden'})`,
      `- **Bearbeitungszeit:** ${formatClock(elapsedSec)} von ${totalMinutes} Min`,
      '',
      '### Aufgaben',
      ...tasks.map(
        (t) =>
          `- **${t.title}:** ${t.earnedPoints} / ${t.maxPoints} Pkt${t.correctionNote.trim() ? ` — ${t.correctionNote.trim()}` : ''}`,
      ),
    ];
    addCourseNote(cid, {
      title: `Altklausur: ${examTitle}`,
      body: lines.join('\n'),
      tags: ['Altklausur'],
    });
    notify('Altklausur-Auswertung als Kurs-Notiz gespeichert.');
  };

  return (
    <div className="per-root">
      <style>{RUNNER_CSS}</style>

      {/* ==================== SETUP PHASE ==================== */}
      {phase === 'setup' && (
        <>
          <div className="per-panel">
            <div className="per-row">
              <div>
                <h3 style={{ fontSize: 16, color: 'var(--ink)' }}>Altklausur-Simulator</h3>
                <div className="muted" style={{ fontSize: 13 }}>
                  Übe mit echten Prüfungsbögen unter Echtbedingungen – bewusst ohne KI-Hilfe während der Klausur.
                </div>
              </div>
              <span className="per-pill-badge">
                <IconShield size={13} />
                <span>Ohne KI-Hilfe</span>
              </span>
            </div>

            <div className="per-grid-2">
              <div>
                <label className="field-label" htmlFor="per-title">Klausur-Titel</label>
                <input
                  id="per-title"
                  className="input"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="z. B. Analysis I – WS 2024/25"
                />
              </div>

              {!courseId && activeCourses.length > 0 && (
                <div>
                  <label className="field-label" htmlFor="per-course">Kurs</label>
                  <select
                    id="per-course"
                    className="input"
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                  >
                    <option value="">Alle Kurse</option>
                    {activeCourses.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Exam + Optional Solution Pickers */}
            <div className="per-grid-2">
              <div className="per-panel per-soft" style={{ padding: 12 }}>
                <div className="per-row">
                  <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>1. Altklausur (PDF / Bild)</strong>
                  <input
                    ref={examFileRef}
                    type="file"
                    accept=".pdf,image/*,.txt,.md"
                    style={{ display: 'none' }}
                    onChange={(e) => handleLocalFile(e, 'exam')}
                  />
                  <button type="button" className="btn sm" onClick={() => examFileRef.current?.click()}>
                    <IconUpload size={13} />
                    <span>Datei wählen</span>
                  </button>
                </div>

                {availableDocs.length > 0 && (
                  <select
                    className="input"
                    aria-label="Altklausur aus Kurs-Dateien wählen"
                    value={examDoc?.id ?? ''}
                    disabled={loadBusy}
                    onChange={(e) => {
                      if (e.target.value) void loadStoredDoc(e.target.value, 'exam');
                    }}
                  >
                    <option value="">Oder direkt aus Kurs-Dateien wählen …</option>
                    {availableDocs.map((d) => (
                      <option key={d.key} value={d.id}>
                        {d.courseName} · {d.name}
                      </option>
                    ))}
                  </select>
                )}

                <div className="muted" style={{ fontSize: 12.5 }}>
                  {examDoc ? (
                    <span style={{ color: 'var(--ok-ink)', fontWeight: 600 }}>
                      Geladen: {examDoc.name}
                    </span>
                  ) : (
                    'Optional: Du kannst auch mit einer gedruckten Papier-Klausur neben dir starten.'
                  )}
                </div>
              </div>

              <div className="per-panel per-soft" style={{ padding: 12 }}>
                <div className="per-row">
                  <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>2. Musterlösung (optional)</strong>
                  <input
                    ref={solFileRef}
                    type="file"
                    accept=".pdf,image/*,.txt,.md"
                    style={{ display: 'none' }}
                    onChange={(e) => handleLocalFile(e, 'solution')}
                  />
                  <button type="button" className="btn sm" onClick={() => solFileRef.current?.click()}>
                    <IconUpload size={13} />
                    <span>Datei wählen</span>
                  </button>
                </div>

                {availableDocs.length > 0 && (
                  <select
                    className="input"
                    aria-label="Musterlösung aus Kurs-Dateien wählen"
                    value={solutionDoc?.id ?? ''}
                    disabled={loadBusy}
                    onChange={(e) => {
                      if (e.target.value) void loadStoredDoc(e.target.value, 'solution');
                    }}
                  >
                    <option value="">Oder Musterlösung aus Kurs-Dateien …</option>
                    {availableDocs.map((d) => (
                      <option key={d.key} value={d.id}>
                        {d.courseName} · {d.name}
                      </option>
                    ))}
                  </select>
                )}

                <div className="muted" style={{ fontSize: 12.5 }}>
                  {solutionDoc ? (
                    <span style={{ color: 'var(--ok-ink)', fontWeight: 600 }}>
                      Versteckt bis zur Abgabe: {solutionDoc.name}
                    </span>
                  ) : (
                    'Wird erst in der Korrektur-Phase im Split-View sichtbar.'
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Time, Grade Scale & Tasks Setup */}
          <div className="per-panel">
            <div className="per-grid-2">
              <div>
                <label className="field-label" htmlFor="per-mins">Gesamtzeit (Minuten)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  {[45, 60, 90, 120].map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`btn sm${totalMinutes === m ? ' primary' : ''}`}
                      onClick={() => setTotalMinutes(m)}
                    >
                      {m} Min
                    </button>
                  ))}
                  <input
                    id="per-mins"
                    type="number"
                    min={5}
                    max={360}
                    className="input"
                    style={{ width: 84 }}
                    value={totalMinutes}
                    onChange={(e) => setTotalMinutes(Math.max(5, Math.min(360, Number(e.target.value) || 60)))}
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="per-scale">Notensystem (für Auswertung)</label>
                <select
                  id="per-scale"
                  className="input"
                  value={scale}
                  onChange={(e) => setScale(e.target.value as GradeScale)}
                >
                  {GRADE_SCALES.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="per-row">
                <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>
                  Aufgaben & automatische Zeit-Aufteilung ({totalPoints} Punkte gesamt)
                </strong>
                <button type="button" className="btn sm" onClick={addTask}>
                  <IconPlus size={13} />
                  <span>Aufgabe hinzufügen</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {tasks.map((t) => {
                  const budget = taskBudgets.get(t.id) ?? 1;
                  return (
                    <div key={t.id} className="per-task-row">
                      <input
                        className="input"
                        value={t.title}
                        aria-label="Aufgabenname"
                        onChange={(e) => updateTask(t.id, { title: e.target.value })}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          className="input"
                          aria-label="Maximalpunkte"
                          value={t.maxPoints}
                          onChange={(e) =>
                            updateTask(t.id, { maxPoints: Math.max(1, Number(e.target.value) || 1) })
                          }
                        />
                        <span className="muted" style={{ fontSize: 12 }}>Pkt</span>
                      </div>
                      <span className="muted" style={{ fontSize: 12.5, textAlign: 'right' }}>
                        ~{budget} Min
                      </span>
                      <button
                        type="button"
                        className="btn ghost sm"
                        disabled={tasks.length <= 1}
                        title="Aufgabe entfernen"
                        onClick={() => removeTask(t.id)}
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <button type="button" className="btn primary" onClick={startExam}>
                <IconPlay size={14} />
                <span>Prüfung starten ({totalMinutes} Min)</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* ==================== EXAM PHASE (NO AI!) ==================== */}
      {phase === 'exam' && (
        <>
          <div className="per-panel">
            <div className="per-row">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>{examTitle}</strong>
                <span className="muted" style={{ fontSize: 12.5 }}>
                  Empfehlung: ~{activeTaskBudgetMin} Min für {activeTask?.title} ({activeTask?.maxPoints} Pkt)
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <div className={`per-timer${timerState !== 'normal' ? ` ${timerState}` : ''}`} aria-live="off">
                  {formatClock(remainingSec)}
                </div>
                <button type="button" className="btn sm" onClick={() => setPaused((p) => !p)}>
                  {paused ? <IconPlay size={13} /> : <IconPause size={13} />}
                  <span>{paused ? 'Fortsetzen' : 'Pause'}</span>
                </button>
                {!confirmSubmit ? (
                  <button
                    type="button"
                    className="btn primary sm"
                    onClick={() => (remainingSec <= 0 ? finishExam() : setConfirmSubmit(true))}
                  >
                    <IconStop size={13} />
                    <span>Vorzeitig abgeben</span>
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <button type="button" className="btn primary sm" onClick={finishExam}>
                      Jetzt abgeben
                    </button>
                    <button type="button" className="btn ghost sm" onClick={() => setConfirmSubmit(false)}>
                      Weiter schreiben
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Subtle Pacing Bar */}
            <div>
              <div className="per-pace-track" title="Zeit-Budget nach Aufgaben">
                {tasks.map((t) => {
                  const pctWidth = totalPoints > 0 ? (t.maxPoints / totalPoints) * 100 : 100 / tasks.length;
                  const isActive = t.id === activeTask?.id;
                  const hasAnswer = t.answer.trim().length > 0;
                  return (
                    <div
                      key={t.id}
                      className={`per-pace-seg${isActive ? ' active' : hasAnswer ? ' done' : ''}`}
                      style={{ width: `${pctWidth}%` }}
                    />
                  );
                })}
                <div className="per-pace-marker" style={{ left: `${elapsedPct}%` }} />
              </div>

              <div className="per-task-tabs" style={{ marginTop: 8 }}>
                {tasks.map((t) => {
                  const budget = taskBudgets.get(t.id) ?? 1;
                  const isActive = t.id === activeTask?.id;
                  const answered = t.answer.trim().length > 0;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`per-task-tab${isActive ? ' active' : ''}`}
                      onClick={() => setActiveTaskId(t.id)}
                    >
                      {answered && <IconCheck size={12} />}
                      <span>{t.title}</span>
                      <span style={{ opacity: 0.78, fontWeight: 500 }}>~{budget}m</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className={`per-exam-stage${compact ? ' compact' : ''}`}>
            <LocalDocumentViewer
              doc={examDoc}
              emptyLabel="Keine digitale Klausur-Datei geladen – arbeite mit deinem Papierbogen und nutze rechts das Antwortfeld."
            />

            {activeTask && (
              <div className="per-panel">
                <div className="per-row">
                  <div>
                    <strong style={{ color: 'var(--ink)' }}>{activeTask.title}</strong>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {activeTask.maxPoints} Pkt · Budget ~{activeTaskBudgetMin} Min · bisher {formatClock(activeTask.spentSec)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={tasks.findIndex((t) => t.id === activeTask.id) === 0}
                      onClick={() => {
                        const i = tasks.findIndex((t) => t.id === activeTask.id);
                        if (i > 0) setActiveTaskId(tasks[i - 1].id);
                      }}
                    >
                      Zurück
                    </button>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={tasks.findIndex((t) => t.id === activeTask.id) === tasks.length - 1}
                      onClick={() => {
                        const i = tasks.findIndex((t) => t.id === activeTask.id);
                        if (i < tasks.length - 1) setActiveTaskId(tasks[i + 1].id);
                      }}
                    >
                      Nächste
                    </button>
                  </div>
                </div>

                <textarea
                  className="input"
                  rows={compact ? 10 : 16}
                  style={{ lineHeight: 1.6, resize: 'vertical' }}
                  placeholder={`Notizen, Rechenweg oder Antwort für ${activeTask.title} …`}
                  value={activeTask.answer}
                  onChange={(e) => updateTask(activeTask.id, { answer: e.target.value })}
                />

                <div className="muted" style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                  <span>Prüfungsmodus: Eigenständige Bearbeitung ohne Hilfsmittel</span>
                  <span>{activeTask.answer.trim() ? activeTask.answer.trim().split(/\s+/).length : 0} Wörter</span>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ==================== REVIEW / KORREKTUR PHASE ==================== */}
      {phase === 'review' && (
        <>
          <div className={`per-grade-hero ${gradeResult.passed ? 'pass' : 'fail'}`}>
            <div>
              <div className="muted" style={{ fontSize: 12.5, fontWeight: 600 }}>
                Korrektur · {examTitle}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 12, marginTop: 4 }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)' }}>
                  Note {gradeResult.grade}
                </span>
                <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>
                  {earnedTotal} / {totalPoints} Pkt ({pct} %)
                </span>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: gradeResult.passed ? 'var(--ok-ink)' : 'var(--bad-ink)',
                  }}
                >
                  {gradeResult.passed ? 'Bestanden' : 'Nicht bestanden'}
                </span>
              </div>
              <div className="muted" style={{ fontSize: 12.5, marginTop: 4, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <span>
                  <IconClock size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  Zeit: {formatClock(elapsedSec)} / {totalMinutes}:00
                </span>
                <span>
                  <IconTimer size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {deductedCount} {deductedCount === 1 ? 'Aufgabe' : 'Aufgaben'} mit Punktabzug
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <select
                className="input"
                aria-label="Notenskala wechseln"
                style={{ width: 'auto' }}
                value={scale}
                onChange={(e) => setScale(e.target.value as GradeScale)}
              >
                {GRADE_SCALES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
              <button type="button" className="btn sm" onClick={saveReviewToCourseNote}>
                <IconNote size={13} />
                <span>In Kurs-Notiz</span>
              </button>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setPhase('setup')}
              >
                <IconRefresh size={13} />
                <span>Neue Klausur</span>
              </button>
            </div>
          </div>

          {/* Split-View: Left = Answers/Exam, Right = Solution/Grading */}
          <div className={`per-split${compact ? ' compact' : ''}`}>
            {/* Left Side */}
            <div className="per-panel">
              <div className="per-row">
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className={`btn sm${reviewLeftTab === 'answers' ? ' primary' : ''}`}
                    onClick={() => setReviewLeftTab('answers')}
                  >
                    Deine Antworten
                  </button>
                  <button
                    type="button"
                    className={`btn sm${reviewLeftTab === 'exam' ? ' primary' : ''}`}
                    onClick={() => setReviewLeftTab('exam')}
                  >
                    Original-Klausur
                  </button>
                </div>
              </div>

              {reviewLeftTab === 'exam' ? (
                <LocalDocumentViewer doc={examDoc} emptyLabel="Keine Klausur-Datei hinterlegt." />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {tasks.map((t) => {
                    const deducted = t.earnedPoints < t.maxPoints;
                    return (
                      <div key={t.id} className={`per-review-card${deducted ? ' deducted' : ''}`}>
                        <div className="per-row">
                          <strong style={{ color: 'var(--ink)' }}>{t.title}</strong>
                          <span className="muted" style={{ fontSize: 12 }}>
                            Zeit: {formatClock(t.spentSec)} · Max {t.maxPoints} Pkt
                          </span>
                        </div>
                        <div
                          style={{
                            padding: '8px 10px',
                            borderRadius: 'var(--r-sm)',
                            background: 'var(--surface-2)',
                            whiteSpace: 'pre-wrap',
                            fontSize: 13.5,
                            minHeight: 42,
                          }}
                        >
                          {t.answer.trim() ? t.answer : <span className="muted">(Keine Antwort eingetragen)</span>}
                        </div>

                        {/* Point Scoring Controls */}
                        <div className="per-row" style={{ marginTop: 2 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <label className="muted" style={{ fontSize: 12.5 }} htmlFor={`pts-${t.id}`}>
                              Punkte:
                            </label>
                            <input
                              id={`pts-${t.id}`}
                              type="number"
                              min={0}
                              max={t.maxPoints}
                              step={0.5}
                              className="input"
                              style={{ width: 72, padding: '4px 7px' }}
                              value={t.earnedPoints}
                              onChange={(e) =>
                                updateTask(t.id, {
                                  earnedPoints: Math.max(0, Math.min(t.maxPoints, Number(e.target.value) || 0)),
                                })
                              }
                            />
                            <span className="muted" style={{ fontSize: 12.5 }}>/ {t.maxPoints}</span>
                            <button
                              type="button"
                              className="btn ghost sm"
                              onClick={() => updateTask(t.id, { earnedPoints: 0 })}
                            >
                              0
                            </button>
                            <button
                              type="button"
                              className="btn ghost sm"
                              onClick={() => updateTask(t.id, { earnedPoints: Math.round(t.maxPoints * 5) / 10 })}
                            >
                              ½
                            </button>
                            <button
                              type="button"
                              className="btn ghost sm"
                              onClick={() => updateTask(t.id, { earnedPoints: t.maxPoints })}
                            >
                              Voll
                            </button>
                          </div>

                          {deducted && (
                            <SaveCardButton
                              front={`${examTitle} – ${t.title}: Worauf kommt es bei dieser Aufgabe an?`}
                              back={
                                [
                                  t.correctionNote.trim() ? `Korrektur / Lösung:\n${t.correctionNote.trim()}` : '',
                                  solutionChecklist.trim() ? `Checkliste:\n${solutionChecklist.trim()}` : '',
                                  t.answer.trim() ? `Eigener Ansatz (${t.earnedPoints}/${t.maxPoints} Pkt):\n${t.answer.trim()}` : '',
                                ]
                                  .filter(Boolean)
                                  .join('\n\n') || `Musterlösung zu ${t.title} wiederholen (${t.earnedPoints}/${t.maxPoints} Pkt).`
                              }
                              hint={`Altklausur-Fehler (${t.earnedPoints}/${t.maxPoints} Pkt)`}
                              defaultCourseId={selectedCourseId || undefined}
                              label="Fehler als Lernkarte speichern"
                              compact
                            />
                          )}
                        </div>

                        <input
                          className="input"
                          style={{ fontSize: 12.5 }}
                          placeholder="Korrektur-Notiz: Was hat gefehlt oder welcher Fehler ist passiert?"
                          value={t.correctionNote}
                          onChange={(e) => updateTask(t.id, { correctionNote: e.target.value })}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Side: Solution PDF/Image or Checklist */}
            <div className="per-panel">
              <div className="per-row">
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className={`btn sm${reviewRightTab === 'solution' ? ' primary' : ''}`}
                    onClick={() => setReviewRightTab('solution')}
                  >
                    <IconDoc size={13} />
                    <span>Musterlösung</span>
                  </button>
                  <button
                    type="button"
                    className={`btn sm${reviewRightTab === 'checklist' ? ' primary' : ''}`}
                    onClick={() => setReviewRightTab('checklist')}
                  >
                    <IconChecklist size={13} />
                    <span>Text-Checkliste</span>
                  </button>
                </div>
                <input
                  ref={solFileRef}
                  type="file"
                  accept=".pdf,image/*,.txt,.md"
                  style={{ display: 'none' }}
                  onChange={(e) => handleLocalFile(e, 'solution')}
                />
                <button type="button" className="btn ghost sm" onClick={() => solFileRef.current?.click()}>
                  <IconUpload size={13} />
                  <span>{solutionDoc ? 'Wechseln' : 'Lösung laden'}</span>
                </button>
              </div>

              {reviewRightTab === 'solution' ? (
                <LocalDocumentViewer
                  doc={solutionDoc}
                  emptyLabel="Noch keine Musterlösung geladen. Lade oben ein PDF/Bild oder wechsle zur Text-Checkliste."
                />
              ) : (
                <textarea
                  className="input"
                  rows={16}
                  style={{ lineHeight: 1.6, resize: 'vertical' }}
                  placeholder={'Musterlösung / Bewertungs-Checkliste einfügen:\n- Aufgabe 1: Definition + Formel nennen\n- Aufgabe 2: Randfälle prüfen …'}
                  value={solutionChecklist}
                  onChange={(e) => setSolutionChecklist(e.target.value)}
                />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
