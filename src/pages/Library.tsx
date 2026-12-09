import { Suspense, lazy, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { DeckCoverOf } from '../components/DeckCover';
import { DeckSettingsModal } from '../components/DeckSettingsModal';
import { Mascot } from '../components/Mascot';
import { isLeech } from '../lib/cardLinks';
import { estimateStudyMinutes, formatEstMinutes } from '../lib/deckTools';
import { notify, undoable } from '../lib/undo';
import { accentFor } from '../lib/util';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CreateWithAI } from '../components/CreateWithAI';
import { Mastery } from '../components/Mastery';
import { ExamDialog } from '../components/ExamDialog';
import {
  IconCalendar,
  IconCards,
  IconChevron,
  IconChevronDown,
  IconDoc,
  IconDownload,
  IconEdit,
  IconFolder,
  IconGrid,
  IconImage,
  IconList,
  IconMic,
  IconMindmap,
  IconNote,
  IconPlay,
  IconPlus,
  IconPractice,
  IconSearch,
  IconSettings,
  IconShuffle,
  IconSparkle,
  IconStar,
  IconStarLine,
  IconTrash,
  IconUpload,
} from '../components/Icons';
import { ConfirmModal, Modal, PromptModal } from '../components/Modal';
import { NewDeckModal } from '../components/NewDeck';
import { LectureRecorderModal } from '../components/LectureRecorderModal';
import { SemesterRecapModal } from '../components/SemesterRecapModal';
import { SessionBuilder } from '../components/SessionBuilder';
import { StartSkillModal } from '../components/StartSkillModal';
import { StudySession, type SessionItem } from '../components/StudySession';
import { countdownText, examCovers, upcomingExams } from '../lib/exams';
import { courseSummary, masteryPercent, sortCourses, type CourseSort } from '../lib/stats';
import { allAcross, dueAcross } from '../lib/sessions';
import { combineMaterialsText, unifiedCourseMaterials } from '../lib/courseDocs';
import { materialAsDeckFile } from '../lib/deckFiles';
import { CourseDocs } from '../components/CourseDocs';
import { CourseOverview, type CourseTab } from '../components/CourseOverview';
import { CourseSkills } from '../components/CourseSkills';

const HomeworkStudio = lazy(() => import('../components/tools/HomeworkStudio').then((m) => ({ default: m.HomeworkStudio })));
const KnowledgeGraphView = lazy(() => import('../components/KnowledgeGraphView').then((m) => ({ default: m.KnowledgeGraphView })));
const CourseNotesPanel = lazy(() => import('../components/CourseNotesPanel').then((m) => ({ default: m.CourseNotesPanel })));
const WebImportModal = lazy(() => import('../components/WebImportModal').then((m) => ({ default: m.WebImportModal })));
const PhotoScannerModal = lazy(() => import('../components/PhotoScannerModal').then((m) => ({ default: m.PhotoScannerModal })));
const CardsTab = lazy(() => import('./tabs/CardsTab'));
import { useHomeworkDocs } from '../lib/useHomework';
import { exportCourseBundle, importCourseBundleMedia, materializeCourseBundle } from '../lib/shareBundles';
import { usePhone } from '../lib/phone';
import { useT } from '../lib/i18n';
import {
  addCourse,
  addFolder,
  addWorkspace,
  deckUrl,
  deleteCourse,
  deleteDeck,
  deleteFolder,
  deleteWorkspace,
  dueCards,
  importBundledCourse,
  moveDeck,
  newCardsLeft,
  renameCourse,
  renameFolder,
  renameWorkspace,
  reorderDecks,
  setSettings,
  toggleArchiveCourse,
  togglePinCourse,
  togglePinDeck,
  updateDeck,
  useData,
  type Course,
  type Deck,
  type DeckFile,
  type Folder,
  type Workspace,
} from '../lib/store';
import { download, uniqueSlug } from '../lib/util';
import { shortNames } from '../lib/deckNames';

type Dialog =
  | { kind: 'ws' }
  | { kind: 'course'; ws: Workspace }
  | { kind: 'deck'; course?: Course; folderId?: string }
  | { kind: 'folder'; course: Course }
  | { kind: 'rename-ws'; ws: Workspace }
  | { kind: 'rename-course'; course: Course }
  | { kind: 'rename-deck'; id: string; name: string }
  | { kind: 'rename-folder'; course: Course; folder: Folder }
  | { kind: 'move-deck'; deck: Deck }
  | { kind: 'deck-settings'; deck: Deck }
  | { kind: 'del-ws'; ws: Workspace }
  | { kind: 'del-course'; course: Course }
  | { kind: 'del-deck'; id: string; name: string }
  | { kind: 'del-folder'; course: Course; folder: Folder }
  | { kind: 'recap'; course: Course; viewOnly?: boolean }
  | { kind: 'exam' }
  | null;

type LibFilter = 'all' | 'due' | 'hw' | 'exam' | 'leech' | 'pinned' | 'archived';

export default function Library() {
  const { ws, course } = useParams();
  const data = useData();
  const { t } = useT();
  const { docs: hwDocs } = useHomeworkDocs();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [create, setCreate] = useState<{ courseId?: string; back?: Course } | null>(null);
  const [lectureRec, setLectureRec] = useState<string | null>(null);
  const [webImportCourse, setWebImportCourse] = useState<string | null>(null);
  const [scannerCourse, setScannerCourse] = useState<string | null>(null);
  const [builder, setBuilder] = useState(false);
  const [session, setSession] = useState<{ title: string; items: SessionItem[] } | null>(null);
  const [libQuery, setLibQuery] = useState('');
  const [libFilter, setLibFilter] = useState<LibFilter>('all');
  const [libNewMenu, setLibNewMenu] = useState(false);
  const importCourseRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!libNewMenu) return;
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement | null)?.closest('.lib-new-wrap')) setLibNewMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLibNewMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [libNewMenu]);

  const importCourseFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text()) as unknown;
      const targetWs = workspace ?? data.workspaces[0] ?? addWorkspace('Studium');
      const mat = materializeCourseBundle(parsed, targetWs.id, data.courses);
      await importCourseBundleMedia(mat.media);
      importBundledCourse(mat);
      notify(`Fach „${mat.course.name}“ (${mat.decks.length} Decks) importiert`);
      navigate(`/library/${targetWs.slug}/${mat.course.slug}`);
    } catch (err) {
      notify(`Import fehlgeschlagen: ${(err as Error).message}`);
    }
  };

  const workspace = ws ? data.workspaces.find((w) => w.slug === ws) : undefined;
  const crs = workspace && course ? data.courses.find((c) => c.workspaceId === workspace.id && c.slug === course) : undefined;
  const shownWs = workspace ? [workspace] : data.workspaces;
  const phone = usePhone();
  const [libParams, setLibParams] = useSearchParams();
  useEffect(() => {
    if (libParams.get('newCourse') !== '1' || crs) return;
    const targetWs = workspace ?? data.workspaces[0];
    setDialog(targetWs ? { kind: 'course', ws: targetWs } : { kind: 'ws' });
    const next = new URLSearchParams(libParams);
    next.delete('newCourse');
    setLibParams(next, { replace: true });
  }, [libParams, crs, workspace, data.workspaces, setLibParams]);
  const view = phone ? 'list' : (data.settings.libraryView ?? 'tiles');

  const archivedCourseCount = data.courses.filter((c) => c.archived).length;
  const openHwCount = hwDocs.filter((h) => h.status !== 'done').length;
  const exams = upcomingExams(data);

  useEffect(() => {
    document.title = `${crs?.name ?? workspace?.name ?? 'Bibliothek'} – Merkora`;
  }, [crs, workspace]);

  if ((ws && !workspace) || (course && !crs))
    return (
      <div className="page">
        <h1>Nicht gefunden</h1>
        <p className="muted">Diesen Bereich gibt es (auf diesem Gerät) nicht.</p>
        <Link className="btn primary" to="/library">
          Zur Bibliothek
        </Link>
      </div>
    );

  if (session)
    return (
      <div className="page">
        <StudySession title={session.title} items={session.items} onExit={() => setSession(null)} />
      </div>
    );

  const qLower = libQuery.trim().toLowerCase();
  const filterCourses = (list: Course[]) => {
    const matched = list.filter((c) => {
      if (libFilter === 'archived') return !!c.archived;
      if (c.archived) return false;
      const cDecks = data.decks.filter((d) => d.courseId === c.id && !d.archived);
      if (libFilter === 'pinned' && !c.pinned && !cDecks.some((d) => d.pinned)) return false;
      if (libFilter === 'due' && cDecks.reduce((n, d) => n + dueCards(d).length, 0) === 0) return false;
      if (libFilter === 'hw' && !hwDocs.some((h) => h.courseId === c.id && h.status !== 'done')) return false;
      if (libFilter === 'exam' && !exams.some((e) => cDecks.some((d) => examCovers(e, d)))) return false;
      if (libFilter === 'leech' && !cDecks.some((d) => d.cards.some(isLeech))) return false;
      if (qLower) {
        const hitCourse = c.name.toLowerCase().includes(qLower);
        const hitDeck = cDecks.some((d) => d.name.toLowerCase().includes(qLower));
        if (!hitCourse && !hitDeck) return false;
      }
      return true;
    });
    return [...matched].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  };

  return (
    <div className={crs ? 'page wide' : 'page'}>
      {workspace && (
        <nav className="crumbs" aria-label="Pfad">
          <Link to="/library">Bibliothek</Link>
          <span>›</span>
          {crs ? <Link to={`/library/${workspace.slug}`}>{workspace.name}</Link> : <span>{workspace.name}</span>}
          {crs && (
            <>
              <span>›</span>
              <span>{crs.name}</span>
            </>
          )}
        </nav>
      )}

      {crs && workspace ? (
        <CourseView
          course={crs}
          workspace={workspace}
          setDialog={setDialog}
          onCreateAi={() => setCreate({ courseId: crs.id, back: crs })}
          onStudy={(title, items) => setSession({ title, items })}
        />
      ) : (
        <>
          <header className="page-head">
            <div className="page-title">
              <h1>{workspace?.name ?? t('lib.title')}</h1>
              {!workspace && (
                <p className="page-intro">
                  Deine Fächer und Module mit Karteikarten, Notizen, Hausaufgaben, Skills und Lernmaterial – alles an einem Ort.
                </p>
              )}
            </div>
            <div className="row-gap">
              {!phone && (
              <div className="seg view-toggle" role="radiogroup" aria-label="Ansicht">
                <button type="button" role="radio" aria-checked={view === 'tiles'} className={view === 'tiles' ? 'on' : ''} title={t('lib.tiles')} onClick={() => setSettings({ libraryView: undefined })}>
                  <IconGrid size={15} /> <span>{t('lib.tiles')}</span>
                </button>
                <button type="button" role="radio" aria-checked={view === 'list'} className={view === 'list' ? 'on' : ''} title={t('lib.list')} onClick={() => setSettings({ libraryView: 'list' })}>
                  <IconList size={15} /> <span>{t('lib.list')}</span>
                </button>
              </div>
              )}
              <Link to="/homework" className="btn outline">
                <IconDoc size={16} /> {t('lib.homework')}{openHwCount > 0 ? ` (${openHwCount})` : ''}
              </Link>
              <button type="button" className="btn outline" onClick={() => setBuilder(true)} disabled={!data.decks.length}>
                <IconShuffle size={16} /> {t('lib.round')}
              </button>
              <div className="add-wrap lib-new-wrap">
                <button type="button" className="btn outline" aria-expanded={libNewMenu} aria-haspopup="menu" onClick={() => setLibNewMenu((v) => !v)}>
                  <IconPlus size={16} /> {t('nav.new')} <IconChevronDown size={13} />
                </button>
                {libNewMenu && (
                  <div className="add-menu course-new-menu" role="menu">
                    {workspace ? (
                      <button type="button" role="menuitem" className="nav-c5" onClick={() => (setLibNewMenu(false), setDialog({ kind: 'course', ws: workspace }))}>
                        <IconPlus size={15} /> Neues Fach / Modul
                      </button>
                    ) : (
                      <button type="button" role="menuitem" className="nav-c5" onClick={() => (setLibNewMenu(false), setDialog({ kind: 'ws' }))}>
                        <IconPlus size={15} /> Neuer Workspace
                      </button>
                    )}
                    <button type="button" role="menuitem" className="nav-c3" onClick={() => (setLibNewMenu(false), setCreate({}))}>
                      <IconSparkle size={15} /> Mit KI erstellen
                    </button>
                    <button type="button" role="menuitem" className="nav-c2" onClick={() => (setLibNewMenu(false), setLectureRec(''))} title="Vorlesung live aufnehmen oder Audiodatei in Karten verwandeln">
                      <IconMic size={15} /> Audio / Vorlesung
                    </button>
                    <button type="button" role="menuitem" className="nav-c4" onClick={() => (setLibNewMenu(false), setWebImportCourse(''))}>
                      🌐 YouTube / Web-Artikel
                    </button>
                    <button type="button" role="menuitem" className="nav-c6" onClick={() => (setLibNewMenu(false), setScannerCourse(''))}>
                      <IconImage size={15} /> Foto- &amp; Tafel-Scanner
                    </button>
                    <div className="cards-menu-sep" />
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-c1"
                      onClick={() => {
                        setLibNewMenu(false);
                        importCourseRef.current?.click();
                      }}
                    >
                      <IconUpload size={15} /> Fach importieren (.merkora-course)
                    </button>
                  </div>
                )}
              </div>
              <input ref={importCourseRef} type="file" accept=".merkora-course,.json" hidden onChange={(e) => void importCourseFile(e)} />
            </div>
          </header>

          <div className="lib-filterbar">
            <div className="search lib-search">
              <IconSearch size={15} />
              <input
                type="search"
                placeholder="Fächer, Module oder Decks filtern …"
                value={libQuery}
                onChange={(e) => setLibQuery(e.target.value)}
                aria-label="Bibliothek filtern"
              />
            </div>
            <div className="chips">
              {(
                [
                  ['all', 'Alle'],
                  ['due', 'Fällig'],
                  ['hw', 'Hausaufgaben offen'],
                  ['exam', 'Prüfung bald'],
                  ['leech', 'Problemkarten'],
                  ['pinned', 'Angeheftet'],
                ] as [LibFilter, string][]
              ).map(([id, label]) => (
                <button key={id} type="button" className={`chip ${libFilter === id ? 'on' : ''}`} onClick={() => setLibFilter(id)}>
                  {label}
                </button>
              ))}
              {archivedCourseCount > 0 && (
                <button type="button" className={`chip ${libFilter === 'archived' ? 'on' : ''}`} onClick={() => setLibFilter(libFilter === 'archived' ? 'all' : 'archived')}>
                  Archiv ({archivedCourseCount})
                </button>
              )}
            </div>
          </div>

          {shownWs.map((w) => {
            const rawCourses = data.courses.filter((c) => c.workspaceId === w.id);
            const courses = filterCourses(rawCourses);
            if ((qLower || libFilter !== 'all') && courses.length === 0) return null;
            return (
              <section key={w.id} className="ws-block">
                <div className="ws-head">
                  <h2>
                    <IconFolder size={18} /> <Link to={`/library/${w.slug}`}>{w.name}</Link>
                    <small className="muted">
                      {courses.length} {courses.length === 1 ? 'Fach' : 'Fächer'}
                    </small>
                  </h2>
                  <div className="row-gap">
                    <button type="button" className="icon-btn" aria-label="Workspace umbenennen" onClick={() => setDialog({ kind: 'rename-ws', ws: w })}>
                      <IconEdit size={16} />
                    </button>
                    <button type="button" className="icon-btn" aria-label="Workspace löschen" onClick={() => undoable(`Workspace „${w.name}“ gelöscht`, () => (deleteWorkspace(w.id), workspace?.id === w.id && navigate('/library')))}>
                      <IconTrash size={16} />
                    </button>
                  </div>
                </div>
                {view === 'list' ? (
                  <CourseList courses={courses} ws={w} setDialog={setDialog} />
                ) : (
                <div className="course-grid">
                  {courses.map((c) => (
                    <CourseCard key={c.id} course={c} ws={w} setDialog={setDialog} />
                  ))}
                  {libFilter !== 'archived' && (
                    <button type="button" className="course-card add" onClick={() => setDialog({ kind: 'course', ws: w })}>
                      <IconPlus size={22} />
                      <b>Neues Fach / Modul</b>
                      <small>Karten, Hausaufgaben &amp; Skills bündeln</small>
                    </button>
                  )}
                </div>
                )}
              </section>
            );
          })}
        </>
      )}

      {dialog?.kind === 'ws' && (
        <PromptModal title="Neuer Workspace" label="Name" confirm="Erstellen" onClose={() => setDialog(null)} onSubmit={(v) => addWorkspace(v)} />
      )}
      {dialog?.kind === 'course' && (
        <PromptModal
          title="Neues Fach / Modul"
          label="Name des Fachs / Moduls"
          confirm="Erstellen"
          onClose={() => setDialog(null)}
          onSubmit={(v) => {
            const c = addCourse(dialog.ws.id, v);
            navigate(`/library/${dialog.ws.slug}/${c.slug}`);
          }}
        />
      )}
      {dialog?.kind === 'folder' && (
        <PromptModal title="Neuer Ordner" label="Name des Ordners" confirm="Erstellen" onClose={() => setDialog(null)} onSubmit={(v) => addFolder(dialog.course.id, v)} />
      )}
      {dialog?.kind === 'deck' && (
        <NewDeckModal
          course={dialog.course}
          folderId={dialog.folderId}
          onClose={() => setDialog(null)}
          onAi={(courseId) => {
            const c = data.courses.find((x) => x.id === courseId);
            setCreate({ courseId, back: c });
          }}
        />
      )}
      {dialog?.kind === 'rename-ws' && (
        <PromptModal title="Workspace umbenennen" label="Name" initial={dialog.ws.name} onClose={() => setDialog(null)} onSubmit={(v) => renameWorkspace(dialog.ws.id, v)} />
      )}
      {dialog?.kind === 'rename-course' && (
        <PromptModal title="Kurs umbenennen" label="Name" initial={dialog.course.name} onClose={() => setDialog(null)} onSubmit={(v) => renameCourse(dialog.course.id, v)} />
      )}
      {dialog?.kind === 'rename-folder' && (
        <PromptModal
          title="Ordner umbenennen"
          label="Name"
          initial={dialog.folder.name}
          onClose={() => setDialog(null)}
          onSubmit={(v) => renameFolder(dialog.course.id, dialog.folder.id, v)}
        />
      )}
      {dialog?.kind === 'rename-deck' && (
        <PromptModal
          title="Deck umbenennen"
          label="Name"
          initial={dialog.name}
          onClose={() => setDialog(null)}
          onSubmit={(v) => {
            const deck = data.decks.find((d) => d.id === dialog.id)!;
            const taken = data.decks.filter((d) => d.courseId === deck.courseId && d.id !== deck.id).map((d) => d.slug);
            updateDeck(dialog.id, { name: v, slug: uniqueSlug(v, taken) });
          }}
        />
      )}
      {dialog?.kind === 'move-deck' && <MoveDeckModal deck={dialog.deck} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'deck-settings' && (
        <DeckSettingsModal deck={data.decks.find((x) => x.id === dialog.deck.id) ?? dialog.deck} onClose={() => setDialog(null)} />
      )}
      {dialog?.kind === 'del-ws' && (
        <ConfirmModal
          title="Workspace löschen?"
          text={`„${dialog.ws.name}“ mit allen Kursen, Decks und Karten wird gelöscht.`}
          onClose={() => setDialog(null)}
          onConfirm={() => {
            deleteWorkspace(dialog.ws.id);
            if (workspace?.id === dialog.ws.id) navigate('/library');
          }}
        />
      )}
      {dialog?.kind === 'del-course' && (
        <ConfirmModal
          title="Kurs löschen?"
          text={`„${dialog.course.name}“ mit allen Decks und Karten wird gelöscht.`}
          onClose={() => setDialog(null)}
          onConfirm={() => {
            deleteCourse(dialog.course.id);
            if (crs?.id === dialog.course.id) navigate('/library');
          }}
        />
      )}
      {dialog?.kind === 'del-folder' && (
        <ConfirmModal
          title="Ordner löschen?"
          text={`Der Ordner „${dialog.folder.name}“ wird entfernt. Seine Decks bleiben im Kurs erhalten.`}
          confirm="Ordner löschen"
          onClose={() => setDialog(null)}
          onConfirm={() => deleteFolder(dialog.course.id, dialog.folder.id)}
        />
      )}
      {dialog?.kind === 'del-deck' && (
        <ConfirmModal title="Deck löschen?" text={`„${dialog.name}“ mit allen Karten wird gelöscht.`} onClose={() => setDialog(null)} onConfirm={() => deleteDeck(dialog.id)} />
      )}
      {dialog?.kind === 'exam' && <ExamDialog onClose={() => setDialog(null)} />}
      {lectureRec !== null && <LectureRecorderModal courseId={lectureRec || undefined} onClose={() => setLectureRec(null)} />}
      {webImportCourse !== null && (
        <Suspense fallback={null}>
          <WebImportModal courseId={webImportCourse || undefined} onClose={() => setWebImportCourse(null)} />
        </Suspense>
      )}
      {scannerCourse !== null && (
        <Suspense fallback={null}>
          <PhotoScannerModal courseId={scannerCourse || undefined} onClose={() => setScannerCourse(null)} />
        </Suspense>
      )}
      {dialog?.kind === 'recap' && (
        <SemesterRecapModal
          data={data}
          course={dialog.course}
          viewOnly={dialog.viewOnly}
          onConfirm={(summary) => {
            toggleArchiveCourse(dialog.course.id, summary);
            notify(`„${dialog.course.name}“ ins Semester-Archiv gelegt`);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {create && (
        <CreateWithAI
          courseId={create.courseId}
          onClose={() => setCreate(null)}
          onBack={
            create.back
              ? () => {
                  const back = create.back!;
                  setCreate(null);
                  setDialog({ kind: 'deck', course: back });
                }
              : undefined
          }
        />
      )}
      {builder && (
        <SessionBuilder
          onClose={() => setBuilder(false)}
          onStart={(title, items) => {
            setBuilder(false);
            setSession({ title, items });
          }}
        />
      )}
    </div>
  );
}

/** A subject/module as a card: folder look, decks, open homework, linked skills, progress, pin/archive & quick-jump buttons. */
function CourseCard({ course, ws, setDialog }: { course: Course; ws: Workspace; setDialog: (d: Dialog) => void }) {
  const data = useData();
  const { docs: hwDocs } = useHomeworkDocs();
  const decks = data.decks.filter((d) => d.courseId === course.id && !d.archived);
  const sum = courseSummary(course, decks, (d) => dueCards(d as Deck).length);
  const pct = sum.mastery;
  const due = sum.due;
  const openHw = hwDocs.filter((h) => h.courseId === course.id && h.status !== 'done').length;
  const skillCount = (data.skills ?? []).filter((s) => s.courseId === course.id).length;
  const exam = upcomingExams(data).find((e) => decks.some((d) => examCovers(e, d)));
  const baseUrl = `/library/${ws.slug}/${course.slug}`;
  return (
    <div className={`course-card${course.pinned ? ' pinned' : ''}${course.archived ? ' archived' : ''}`} style={{ ['--acc' as string]: `var(--c${accentFor(course.id)})` }}>
      <Link to={baseUrl} className="course-card-link">
        <span className="course-icon">
          <IconFolder size={22} />
        </span>
        <b>
          {course.name}
          {course.pinned && <IconStar size={12} className="pin-star" />}
        </b>
        <small>
          {decks.length} {decks.length === 1 ? 'Deck' : 'Decks'}
          {sum.folders > 0 && ` · ${sum.folders} Ordner`} · {sum.cards} Karten
          {openHw > 0 ? ` · ${openHw} Aufgaben` : ''}
          {skillCount > 0 ? ` · ${skillCount} Skills` : ''}
        </small>
        <span className="course-bar">
          <span className="bar">
            <i style={{ width: `${pct}%` }} />
          </span>
          <small>{pct}%</small>
        </span>
        <span className="course-tags">
          {course.archived ? (
            <span className="badge">Archiviert</span>
          ) : due > 0 ? (
            <span className="pill-count">{due} fällig</span>
          ) : (
            <span className="pill-ok">Karten erledigt</span>
          )}
          {openHw > 0 && <span className="hw-due-pill tone-warn">{openHw} {openHw === 1 ? 'Aufgabe' : 'Aufgaben'}</span>}
          {exam && (
            <span className="exam-chip small">
              <IconCalendar size={12} /> {countdownText(exam)}
            </span>
          )}
        </span>
      </Link>
      {!course.archived && (
        <div className="course-card-quick">
          <Link to={`${baseUrl}?tab=cards`} className="course-quick-btn" title="Karteikarten & Decks öffnen">
            <IconCards size={13} />
            <span>Karten</span>
            {due > 0 && <span className="course-quick-n">{due}</span>}
          </Link>
          <Link to={`${baseUrl}?tab=homework`} className="course-quick-btn" title="Hausaufgaben in diesem Fach">
            <IconDoc size={13} />
            <span>Aufgaben</span>
            {openHw > 0 && <span className="course-quick-n warn">{openHw}</span>}
          </Link>
          <Link to={`${baseUrl}?tab=skills`} className="course-quick-btn" title="Skills in diesem Fach">
            <IconPractice size={13} />
            <span>Skills</span>
            {skillCount > 0 && <span className="course-quick-n soft">{skillCount}</span>}
          </Link>
        </div>
      )}
      <div className="course-card-actions">
        <button type="button" className={'icon-btn' + (course.pinned ? ' on' : '')} aria-label={course.pinned ? 'Lösen' : 'Anheften'} title={course.pinned ? 'Nicht mehr anheften' : 'Oben anheften'} onClick={() => togglePinCourse(course.id)}>
          {course.pinned ? <IconStar size={14} /> : <IconStarLine size={14} />}
        </button>
        {course.archived && (
          <button type="button" className="btn ghost sm" onClick={() => setDialog({ kind: 'recap', course, viewOnly: true })} title="Semester-Rückblick ansehen">
            Rückblick
          </button>
        )}
        <button
          type="button"
          className="icon-btn"
          aria-label={course.archived ? 'Aus Archiv holen' : 'Archivieren'}
          title={course.archived ? 'Aus Archiv holen' : 'Semester abschließen & archivieren'}
          onClick={() => (course.archived ? toggleArchiveCourse(course.id) : setDialog({ kind: 'recap', course }))}
        >
          <IconFolder size={14} />
        </button>
        <button type="button" className="icon-btn" aria-label="Fach umbenennen" onClick={() => setDialog({ kind: 'rename-course', course })}>
          <IconEdit size={15} />
        </button>
        <button type="button" className="icon-btn" aria-label="Fach löschen" onClick={() => undoable(`Fach „${course.name}“ gelöscht`, () => deleteCourse(course.id))}>
          <IconTrash size={15} />
        </button>
      </div>
    </div>
  );
}

/** Library as a list: one row per subject (sortable), folders and decks fold out below it. */
function CourseList({ courses, ws, setDialog }: { courses: Course[]; ws: Workspace; setDialog: (d: Dialog) => void }) {
  const data = useData();
  const { docs: hwDocs } = useHomeworkDocs();
  const [sort, setSort] = useState<{ by: CourseSort; asc: boolean }>({ by: 'name', asc: true });
  const [open, setOpen] = useState<Set<string>>(new Set());
  const exams = upcomingExams(data);
  const list = sortCourses(
    courses.map((c) => ({ course: c, name: c.name, sum: courseSummary(c, data.decks, (d) => dueCards(d as Deck).length) })),
    sort.by,
    sort.asc,
  );
  const head = (by: CourseSort, label: string) => (
    <button
      type="button"
      className={'clist-sort' + (sort.by === by ? ' on' : '')}
      aria-sort={sort.by === by ? (sort.asc ? 'ascending' : 'descending') : undefined}
      onClick={() => setSort((s) => ({ by, asc: s.by === by ? !s.asc : by === 'name' }))}
    >
      {label}
      {sort.by === by ? (sort.asc ? ' ↑' : ' ↓') : ''}
    </button>
  );
  const deckLink = (d: Deck, indent: boolean) => {
    const n = dueCards(d).length;
    return (
      <Link key={d.id} to={deckUrl(data, d)} className={'clist-deck' + (indent ? ' deep' : '')}>
        <IconCards size={14} />
        <span className="clist-deck-name" title={d.name}>
          {d.name}
        </span>
        <small className="muted">{d.cards.length} {d.cards.length === 1 ? 'Karte' : 'Karten'}</small>
        {n > 0 && <span className="pill-count">{n}</span>}
      </Link>
    );
  };
  return (
    <div className="clist">
      <div className="clist-head">
        <span className="clist-name">{head('name', 'Fach / Modul')}</span>
        <span className="clist-num">{head('cards', 'Karten')}</span>
        <span className="clist-pct">{head('mastery', 'Fortschritt')}</span>
        <span className="clist-due">{head('due', 'Fällig')}</span>
        <span className="clist-exam">Prüfung</span>
        <span className="clist-act" />
      </div>
      {list.map(({ course: c, sum }) => {
        const decks = data.decks.filter((d) => d.courseId === c.id);
        const folders = (c.folders ?? []).filter((f) => decks.some((d) => d.folderId === f.id));
        const loose = decks.filter((d) => !d.folderId || !(c.folders ?? []).some((f) => f.id === d.folderId));
        const exam = exams.find((e) => decks.some((d) => examCovers(e, d)));
        const openHw = hwDocs.filter((h) => h.courseId === c.id && h.status !== 'done').length;
        const skillCount = (data.skills ?? []).filter((s) => s.courseId === c.id).length;
        const isOpen = open.has(c.id);
        return (
          <div key={c.id} className={'clist-course' + (isOpen ? ' open' : '')}>
            <div className="clist-row">
              <span className="clist-name">
                <button
                  type="button"
                  className="icon-btn clist-toggle"
                  aria-expanded={isOpen}
                  aria-label={isOpen ? 'Zuklappen' : 'Ordner und Decks zeigen'}
                  disabled={!decks.length}
                  onClick={() => setOpen((o) => (o.has(c.id) ? new Set([...o].filter((x) => x !== c.id)) : new Set(o).add(c.id)))}
                >
                  <IconChevronDown size={15} className="fold-chev" />
                </button>
                <IconFolder size={17} className="clist-icon" />
                <Link to={`/library/${ws.slug}/${c.slug}`} title={c.name}>
                  {c.name}
                </Link>
              </span>
              <span className="clist-num">
                <small className="muted">
                  {sum.decks} {sum.decks === 1 ? 'Deck' : 'Decks'}
                  {openHw > 0 && ` · ${openHw} Aufg.`}
                  {skillCount > 0 && ` · ${skillCount} Skills`} ·{' '}
                </small>
                {sum.cards}
              </span>
              <span className="clist-pct">
                <span className="bar mini">
                  <i style={{ width: `${sum.mastery}%` }} />
                </span>
                <small>{sum.mastery}%</small>
              </span>
              <span className="clist-due">{sum.due > 0 ? <span className="pill-count">{sum.due}</span> : <span className="pill-ok">erledigt</span>}</span>
              <span className="clist-exam">
                {exam && (
                  <span className="exam-chip small" title={exam.title}>
                    <IconCalendar size={12} /> {countdownText(exam)}
                  </span>
                )}
              </span>
              <span className="clist-act">
                <button type="button" className="icon-btn" aria-label="Fach umbenennen" onClick={() => setDialog({ kind: 'rename-course', course: c })}>
                  <IconEdit size={15} />
                </button>
                <button type="button" className="icon-btn" aria-label="Fach löschen" onClick={() => undoable(`Fach „${c.name}“ gelöscht`, () => deleteCourse(c.id))}>
                  <IconTrash size={15} />
                </button>
              </span>
            </div>
            {isOpen && (
              <div className="clist-body">
                {folders.map((f) => (
                  <div key={f.id} className="clist-folder">
                    <span className="clist-folder-name">
                      <IconFolder size={14} /> <b>{f.name}</b>
                    </span>
                    {decks.filter((d) => d.folderId === f.id).map((d) => deckLink(d, true))}
                  </div>
                ))}
                {loose.map((d) => deckLink(d, false))}
              </div>
            )}
          </div>
        );
      })}
      <button type="button" className="clist-add" onClick={() => setDialog({ kind: 'course', ws })}>
        <IconPlus size={15} /> Neues Fach / Modul
      </button>
    </div>
  );
}

const COURSE_TABS: CourseTab[] = ['overview', 'cards', 'notes', 'homework', 'skills', 'docs', 'graph'];

/** Subject/Module hub page: full-width tabs (Übersicht | Karteikarten | Hausaufgaben | Skills | Material | Graph) + central "+ Neu" menu. */
function CourseView({
  course,
  workspace,
  setDialog,
  onCreateAi,
  onStudy,
}: {
  course: Course;
  workspace: Workspace;
  setDialog: (d: Dialog) => void;
  onCreateAi: () => void;
  onStudy: (title: string, items: SessionItem[]) => void;
}) {
  const data = useData();
  const { t } = useT();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [deckQuery, setDeckQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [dragDeckId, setDragDeckId] = useState<string | null>(null);
  const [overTarget, setOverTarget] = useState<string | null>(null);
  const [newMenu, setNewMenu] = useState(false);
  const [startSkillOpen, setStartSkillOpen] = useState(false);

  const rawTab = searchParams.get('tab');
  const tab: CourseTab = COURSE_TABS.includes(rawTab as CourseTab) ? (rawTab as CourseTab) : 'overview';

  const rawCourseDecks = data.decks.filter((d) => d.courseId === course.id);
  const archivedCount = rawCourseDecks.filter((d) => d.archived).length;
  const sortGroup = (list: Deck[]) =>
    [...list].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (a.order ?? 1e9) - (b.order ?? 1e9) || a.createdAt - b.createdAt);
  const decks = sortGroup(
    rawCourseDecks.filter((d) => {
      if (showArchived ? !d.archived : d.archived) return false;
      if (deckQuery.trim() && !d.name.toLowerCase().includes(deckQuery.trim().toLowerCase())) return false;
      return true;
    }),
  );
  const activeCourseDecks = sortGroup(rawCourseDecks.filter((d) => !d.archived));
  const [selected, setSelected] = useState<string | null>(() => searchParams.get('deck'));
  useEffect(() => {
    const qDeck = searchParams.get('deck');
    if (qDeck && qDeck !== selected) setSelected(qDeck);
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  const openTab = (nextTab: CourseTab, extra?: { deckId?: string; docId?: string }) => {
    const next = new URLSearchParams(searchParams);
    if (nextTab === 'overview') next.delete('tab');
    else next.set('tab', nextTab);

    if (extra?.deckId) {
      setSelected(extra.deckId);
      next.set('deck', extra.deckId);
    } else if (nextTab !== 'cards') {
      next.delete('deck');
    }

    if (extra?.docId) {
      next.set('doc', extra.docId);
    } else if (nextTab !== 'homework') {
      next.delete('doc');
    }
    setSearchParams(next, { replace: true });
  };

  const phone = usePhone();
  const { docs: hwDocs } = useHomeworkDocs();
  const materials = unifiedCourseMaterials(course, data.decks);
  const docCount = materials.length;
  const hwCount = hwDocs.filter((h) => h.courseId === course.id && h.status !== 'done').length;
  const skillCount = (data.skills ?? []).filter((s) => s.courseId === course.id).length;
  const noteCount = (data.courseNotes ?? []).filter((n) => n.courseId === course.id).length;
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [addMenu, setAddMenu] = useState(false);
  const [openDeckMenu, setOpenDeckMenu] = useState<string | null>(null);

  useEffect(() => {
    if (!openDeckMenu && !newMenu) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (openDeckMenu && !target?.closest('.cdeck-more-wrap')) setOpenDeckMenu(null);
      if (newMenu && !target?.closest('.course-title-acts .add-wrap')) setNewMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDeckMenu(null);
        setNewMenu(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [openDeckMenu, newMenu]);
  const deck = decks.find((d) => d.id === selected) ?? decks[0];
  const cards = activeCourseDecks.flatMap((d) => d.cards);
  const pct = masteryPercent(cards);
  const due = activeCourseDecks.reduce((a, d) => a + dueCards(d).length, 0);
  const dueEst = formatEstMinutes(estimateStudyMinutes(due, data.reviews));
  const exam = upcomingExams(data).find((e) => activeCourseDecks.some((d) => examCovers(e, d)));
  const folders = course.folders ?? [];
  const names = shortNames(decks);
  const loose = decks.filter((d) => !d.folderId || !folders.some((f) => f.id === d.folderId));

  const combinedMaterialText = combineMaterialsText(materials, 60000);
  const linkedFiles: DeckFile[] = materials
    .map((m) => materialAsDeckFile(m))
    .filter((f): f is DeckFile => f !== null);

  // a whole folder or course in one round: due cards first; with nothing due, practise all of them
  const studyButton = (title: string, group: Deck[], label: (n: number) => string, cls = 'btn outline sm') => {
    const items = dueAcross(group, (d) => newCardsLeft(d as Deck));
    const total = group.reduce((a, d) => a + d.cards.length, 0);
    if (!total) return null;
    return (
      <button
        type="button"
        className={cls}
        title={items.length ? `${items.length} fällige Karten aus ${group.length} Decks lernen` : 'Alles erledigt – trotzdem alle Karten üben (ohne den Plan zu verschieben)'}
        onClick={() => onStudy(title, items.length ? items : allAcross(group))}
      >
        <IconPlay size={12} /> {label(items.length)}
      </button>
    );
  };

  const dropIntoFolder = (folderId: string | undefined) => {
    if (!dragDeckId) return;
    moveDeck(dragDeckId, folderId, course.id);
    setDragDeckId(null);
    setOverTarget(null);
  };

  const dropOntoDeck = (target: Deck) => {
    if (!dragDeckId || dragDeckId === target.id) return;
    const dragged = rawCourseDecks.find((x) => x.id === dragDeckId);
    if (!dragged) return;
    if (dragged.folderId !== target.folderId) {
      moveDeck(dragDeckId, target.folderId, course.id);
    }
    const siblings = sortGroup(rawCourseDecks.filter((x) => x.folderId === target.folderId && !x.archived));
    const ids = siblings.map((x) => x.id).filter((id) => id !== dragDeckId);
    const toIdx = ids.indexOf(target.id);
    ids.splice(toIdx < 0 ? ids.length : toIdx, 0, dragDeckId);
    reorderDecks(ids);
    setDragDeckId(null);
    setOverTarget(null);
  };

  const deckRow = (d: Deck) => {
    const n = dueCards(d).length;
    const deckPct = masteryPercent(d.cards);
    const menuOpen = openDeckMenu === d.id;
    return (
      <div
        key={d.id}
        draggable
        onDragStart={(e) => {
          setOpenDeckMenu(null);
          setDragDeckId(d.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragOver={(e) => {
          if (!dragDeckId || dragDeckId === d.id) return;
          e.preventDefault();
          e.stopPropagation();
          setOverTarget('deck:' + d.id);
        }}
        onDragLeave={() => overTarget === 'deck:' + d.id && setOverTarget(null)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          dropOntoDeck(d);
        }}
        onDragEnd={() => (setDragDeckId(null), setOverTarget(null))}
        className={`cdeck${deck?.id === d.id ? ' on' : ''}${d.pinned ? ' pinned' : ''}${overTarget === 'deck:' + d.id ? ' drag-over' : ''}${menuOpen ? ' menu-open' : ''}`}
      >
        <button
          type="button"
          className="cdeck-main"
          title={deck?.id === d.id ? 'Klicken zum Öffnen · ziehbar zum Sortieren' : 'Vorschau wählen · ziehbar in Ordner oder zum Sortieren'}
          onClick={() => {
            if (phone || deck?.id === d.id) return navigate(deckUrl(data, d));
            setSelected(d.id);
          }}
        >
          <DeckCoverOf deck={d} size={24} />
          <span className="cdeck-info">
            <span className="cdeck-top">
              <span className="cdeck-name" title={d.name}>
                {names.get(d.id)}
                {d.pinned && <IconStar size={11} className="pin-star" />}
              </span>
              {n > 0 && <span className="pill-count">{n}</span>}
            </span>
            <span className="cdeck-sub">
              <small>
                {d.cards.length} {d.cards.length === 1 ? 'Karte' : 'Karten'} · {deckPct} %
              </small>
              <span className="cdeck-bar" aria-hidden="true">
                <i style={{ width: `${deckPct}%` }} />
              </span>
            </span>
          </span>
        </button>

        <div className="cdeck-more-wrap">
          <button
            type="button"
            className={`icon-btn cdeck-more${menuOpen ? ' on' : ''}`}
            aria-label={`Aktionen für „${d.name}“`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            title="Deck-Aktionen"
            onClick={(e) => {
              e.stopPropagation();
              setOpenDeckMenu(menuOpen ? null : d.id);
            }}
          >
            ⋯
          </button>
          {menuOpen && (
            <div className="cards-popover-menu" role="menu">
              <button
                type="button"
                role="menuitem"
                className="nav-c4"
                onClick={() => {
                  setOpenDeckMenu(null);
                  togglePinDeck(d.id);
                }}
              >
                {d.pinned ? <IconStar size={14} /> : <IconStarLine size={14} />}
                {d.pinned ? 'Aus Favoriten lösen' : 'Oben anheften'}
              </button>
              <button
                type="button"
                role="menuitem"
                className="nav-c6"
                onClick={() => {
                  setOpenDeckMenu(null);
                  setDialog({ kind: 'deck-settings', deck: d });
                }}
              >
                <IconSettings size={14} /> Deck-Einstellungen
              </button>
              <button
                type="button"
                role="menuitem"
                className="nav-c5"
                onClick={() => {
                  setOpenDeckMenu(null);
                  setDialog({ kind: 'move-deck', deck: d });
                }}
              >
                <IconFolder size={14} /> Verschieben
              </button>
              <button
                type="button"
                role="menuitem"
                className="nav-c2"
                onClick={() => {
                  setOpenDeckMenu(null);
                  setDialog({ kind: 'rename-deck', id: d.id, name: d.name });
                }}
              >
                <IconEdit size={14} /> Umbenennen
              </button>
              <div className="cards-menu-sep" />
              <button
                type="button"
                role="menuitem"
                className="danger nav-danger"
                onClick={() => {
                  setOpenDeckMenu(null);
                  undoable(`Deck „${d.name}“ gelöscht`, () => deleteDeck(d.id));
                }}
              >
                <IconTrash size={14} /> Löschen
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="course-view" style={{ ['--acc' as string]: `var(--c${accentFor(course.id)})` }}>
      <header className="course-head course-hero">
        <div className="course-title">
          <div className="course-title-left">
            <span className="course-icon" aria-hidden="true">
              <IconFolder size={22} />
            </span>
            <h1>{course.name}</h1>
            <button type="button" className="icon-btn sm" aria-label="Fach umbenennen" title="Fach umbenennen" onClick={() => setDialog({ kind: 'rename-course', course })}>
              <IconEdit size={15} />
            </button>
          </div>

          <div className="course-title-acts">
            <div className="add-wrap">
              <button type="button" className="btn outline sm" aria-expanded={newMenu} onClick={() => setNewMenu((v) => !v)}>
                <IconPlus size={14} /> Neu <IconChevronDown size={13} />
              </button>
              {newMenu && (
                <div className="add-menu course-new-menu" role="menu">
                  <button type="button" role="menuitem" className="nav-c2" onClick={() => (setNewMenu(false), setDialog({ kind: 'deck', course }))}>
                    <IconCards size={15} /> Neues Deck / Karteikarten
                  </button>
                  <button type="button" role="menuitem" className="nav-c3" onClick={() => (setNewMenu(false), onCreateAi())}>
                    <IconSparkle size={15} /> Karteikarten mit KI
                  </button>
                  <button type="button" role="menuitem" className="nav-c1" onClick={() => (setNewMenu(false), openTab('notes'))}>
                    <IconNote size={15} /> Notiz / Cornell
                  </button>
                  <button type="button" role="menuitem" className="nav-c4" onClick={() => (setNewMenu(false), openTab('homework'))}>
                    <IconDoc size={15} /> Neue Hausaufgabe
                  </button>
                  <button type="button" role="menuitem" className="nav-c3" onClick={() => (setNewMenu(false), setStartSkillOpen(true))}>
                    <IconPractice size={15} /> Neuen Skill starten
                  </button>
                  <button type="button" role="menuitem" className="nav-c5" onClick={() => (setNewMenu(false), openTab('docs'))}>
                    <IconFolder size={15} /> Material hochladen
                  </button>
                  <div className="cards-menu-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    className="nav-c1"
                    onClick={() => {
                      setNewMenu(false);
                      void exportCourseBundle(data, course.id, false).then((bundle) => {
                        download(`${course.slug || 'fach'}.merkora-course`, JSON.stringify(bundle, null, 2));
                        notify(`Fach-Paket „${course.name}.merkora-course“ erstellt`);
                      });
                    }}
                  >
                    <IconDownload size={15} /> Fach teilen (.merkora-course)
                  </button>
                  {!course.archived && (
                    <button type="button" role="menuitem" className="nav-c6" onClick={() => (setNewMenu(false), setDialog({ kind: 'recap', course }))}>
                      <IconFolder size={15} /> Semester-Archiv &amp; Rückblick
                    </button>
                  )}
                </div>
              )}
            </div>
            {studyButton(`Fach: ${course.name}`, activeCourseDecks, (n) => (n ? `Fach lernen (${n}${dueEst ? ` · ${dueEst}` : ''})` : 'Fach üben'), 'btn primary sm')}
          </div>
        </div>

        <div className="course-meta-strip" aria-label="Fach-Kennzahlen">
          <span className="course-meta-item">
            <Mastery pct={pct} size={20} />
            <b>{pct} %</b> beherrscht
          </span>
          <span className="course-meta-dot" aria-hidden="true">·</span>
          <span className="course-meta-item">
            <b>{due}</b> fällig{dueEst ? ` (${dueEst})` : ''}
          </span>
          <span className="course-meta-dot" aria-hidden="true">·</span>
          <span className="course-meta-item">
            <b>{cards.length}</b> Karten
          </span>
          <span className="course-meta-dot" aria-hidden="true">·</span>
          <button type="button" className="course-meta-btn" onClick={() => openTab('homework')}>
            <b>{hwCount}</b> {hwCount === 1 ? 'Aufgabe' : 'Aufgaben'}
          </button>
          <span className="course-meta-dot" aria-hidden="true">·</span>
          <button type="button" className="course-meta-btn" onClick={() => openTab('skills')}>
            <b>{skillCount}</b> {skillCount === 1 ? 'Skill' : 'Skills'}
          </button>
          <span className="course-meta-dot" aria-hidden="true">·</span>
          {exam ? (
            <Link to="/tools?tab=exams" className="course-meta-exam">
              <IconCalendar size={13} /> {exam.title} · {countdownText(exam)}
            </Link>
          ) : (
            <button type="button" className="course-meta-btn accent" onClick={() => setDialog({ kind: 'exam' })}>
              <IconPlus size={12} /> Prüfung festlegen
            </button>
          )}
        </div>

        <nav className="course-tabs" role="tablist" aria-label="Fach-Bereiche">
          <button type="button" role="tab" aria-selected={tab === 'overview'} className={`course-tab nav-c1${tab === 'overview' ? ' on' : ''}`} onClick={() => openTab('overview')}>
            <IconGrid size={15} /> {t('course.overview')}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'cards'} className={`course-tab nav-c2${tab === 'cards' ? ' on' : ''}`} onClick={() => openTab('cards')}>
            <IconCards size={15} /> {t('course.cards')}
            {activeCourseDecks.length > 0 && <span className="count-badge">{activeCourseDecks.length}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'notes'} className={`course-tab nav-c1${tab === 'notes' ? ' on' : ''}`} onClick={() => openTab('notes')}>
            <IconNote size={15} /> {t('course.notes')}
            {noteCount > 0 && <span className="count-badge">{noteCount}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'homework'} className={`course-tab nav-c4${tab === 'homework' ? ' on' : ''}`} onClick={() => openTab('homework')}>
            <IconDoc size={15} /> {t('course.homework')}
            {hwCount > 0 && <span className="pill-count">{hwCount}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'skills'} className={`course-tab nav-c3${tab === 'skills' ? ' on' : ''}`} onClick={() => openTab('skills')}>
            <IconPractice size={15} /> {t('course.skills')}
            {skillCount > 0 && <span className="count-badge">{skillCount}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'docs'} className={`course-tab nav-c5${tab === 'docs' ? ' on' : ''}`} onClick={() => openTab('docs')}>
            <IconFolder size={15} /> {t('course.material')}
            {docCount > 0 && <span className="count-badge">{docCount}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'graph'} className={`course-tab nav-c6${tab === 'graph' ? ' on' : ''}`} onClick={() => openTab('graph')}>
            <IconMindmap size={15} /> {t('course.graph')}
          </button>
        </nav>
      </header>

      {tab === 'overview' ? (
        <CourseOverview
          course={course}
          decks={activeCourseDecks}
          onOpenTab={openTab}
          onStudy={onStudy}
          onNewDeck={() => setDialog({ kind: 'deck', course })}
          onCreateAi={onCreateAi}
          onStartSkill={() => setStartSkillOpen(true)}
          onNewExam={() => setDialog({ kind: 'exam' })}
        />
      ) : tab === 'notes' ? (
        <section className="panel">
          <Suspense fallback={<div className="muted small">Notizbuch wird geladen …</div>}>
            <CourseNotesPanel course={course} onOpenDocs={() => openTab('docs')} />
          </Suspense>
        </section>
      ) : tab === 'homework' ? (
        <Suspense fallback={<section className="panel muted small">Hausaufgaben-Studio wird geladen …</section>}>
          <HomeworkStudio courseId={course.id} />
        </Suspense>
      ) : tab === 'skills' ? (
        <section className="panel">
          <CourseSkills course={course} onOpenMaterial={() => openTab('docs')} />
        </section>
      ) : tab === 'docs' ? (
        <section className="panel">
          <CourseDocs course={course} />
        </section>
      ) : tab === 'graph' ? (
        <section className="panel">
          <Suspense fallback={<div className="muted small">Wissens-Graph wird geladen …</div>}>
            <KnowledgeGraphView courseId={course.id} />
          </Suspense>
        </section>
      ) : (
        <div className="course-split">
          <section className="panel course-decks">
            <div className="panel-head">
              <h2>
                {showArchived ? 'Archivierte Decks' : 'Alle Decks'} <span className="count-badge">{decks.length}</span>
              </h2>
              <div className="add-wrap">
                <button type="button" className="btn outline sm" onClick={() => setAddMenu((v) => !v)} aria-expanded={addMenu}>
                  <IconPlus size={14} /> Neu hinzufügen
                </button>
                {addMenu && (
                  <div className="add-menu" role="menu" onMouseLeave={() => setAddMenu(false)}>
                    <button type="button" role="menuitem" className="nav-c2" onClick={() => (setAddMenu(false), setDialog({ kind: 'deck', course }))}>
                      <IconCards size={15} /> Deck
                    </button>
                    <button type="button" role="menuitem" className="nav-c5" onClick={() => (setAddMenu(false), setDialog({ kind: 'folder', course }))}>
                      <IconFolder size={15} /> Ordner
                    </button>
                  </div>
                )}
              </div>
            </div>

            {(rawCourseDecks.length > 3 || archivedCount > 0) && (
              <div className="cdeck-filter-row">
                <div className="search grow">
                  <IconSearch size={14} />
                  <input
                    type="search"
                    placeholder="Decks suchen …"
                    value={deckQuery}
                    onChange={(e) => setDeckQuery(e.target.value)}
                    aria-label="Decks im Fach suchen"
                  />
                </div>
                {archivedCount > 0 && (
                  <button type="button" className={`chip ${showArchived ? 'on' : ''}`} onClick={() => setShowArchived((v) => !v)}>
                    Archiv ({archivedCount})
                  </button>
                )}
              </div>
            )}

            {!showArchived &&
              folders.map((f) => {
                const inside = decks.filter((d) => d.folderId === f.id);
                const isClosed = closed[f.id];
                const isOver = overTarget === 'folder:' + f.id;
                return (
                  <div
                    key={f.id}
                    className={`cfolder${isOver ? ' drag-over' : ''}`}
                    onDragOver={(e) => {
                      if (!dragDeckId) return;
                      e.preventDefault();
                      setOverTarget('folder:' + f.id);
                    }}
                    onDragLeave={() => isOver && setOverTarget(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      dropIntoFolder(f.id);
                    }}
                  >
                    <div className="cfolder-head">
                      <button type="button" className="cfolder-toggle" onClick={() => setClosed((c) => ({ ...c, [f.id]: !c[f.id] }))}>
                        {isClosed ? <IconChevron size={14} /> : <IconChevronDown size={14} />}
                        <IconFolder size={16} />
                        <b>{f.name}</b>
                        <small className="muted">{inside.length}</small>
                      </button>
                      {studyButton(`Ordner: ${f.name}`, inside, (n) => (n ? `Lernen ${n}` : 'Üben'), 'btn ghost sm cfolder-study')}
                      <span className="cdeck-actions">
                        <button type="button" className="icon-btn" aria-label="Deck in diesem Ordner" title="Neues Deck in diesem Ordner" onClick={() => setDialog({ kind: 'deck', course, folderId: f.id })}>
                          <IconPlus size={14} />
                        </button>
                        <button type="button" className="icon-btn" aria-label="Ordner umbenennen" onClick={() => setDialog({ kind: 'rename-folder', course, folder: f })}>
                          <IconEdit size={14} />
                        </button>
                        <button type="button" className="icon-btn" aria-label="Ordner löschen" onClick={() => undoable(`Ordner „${f.name}“ entfernt – die Decks bleiben im Fach`, () => deleteFolder(course.id, f.id))}>
                          <IconTrash size={14} />
                        </button>
                      </span>
                    </div>
                    {!isClosed && (
                      <div className="cfolder-body">{inside.length ? inside.map(deckRow) : <p className="muted small">Leer – ziehe Decks per Drag &amp; Drop hierher.</p>}</div>
                    )}
                  </div>
                );
              })}
            <div
              className={`cdeck-loose-zone${overTarget === 'loose' ? ' drag-over' : ''}`}
              onDragOver={(e) => {
                if (!dragDeckId) return;
                e.preventDefault();
                setOverTarget('loose');
              }}
              onDragLeave={() => overTarget === 'loose' && setOverTarget(null)}
              onDrop={(e) => {
                e.preventDefault();
                dropIntoFolder(undefined);
              }}
            >
              {loose.map(deckRow)}
              {dragDeckId && folders.length > 0 && <small className="muted cdeck-drop-hint">Hier ablegen, um aus Ordner zu lösen</small>}
            </div>
            {!decks.length && (
              <div className="empty">
                <Mascot mood="wave" size={84} />
                <b>{showArchived ? 'Keine archivierten Decks' : deckQuery ? 'Kein Deck gefunden' : 'Noch keine Decks'}</b>
                {!showArchived && !deckQuery && (
                  <>
                    <p className="muted">Lege direkt ein Deck an, erstelle Karten mit KI oder lade zuerst Unterlagen hoch.</p>
                    <div className="row-gap" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button type="button" className="btn outline" onClick={() => setDialog({ kind: 'deck', course })}>
                        <IconPlus size={16} /> Neues Deck
                      </button>
                      <button type="button" className="btn outline" onClick={() => openTab('docs')}>
                        <IconFolder size={15} /> Dateien hochladen
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </section>

          {!phone && (
            <section className="panel course-preview">
              {deck ? (
                <>
                  <div className="preview-head">
                    <div className="preview-head-title">
                      <h2 title={deck.name}>{names.get(deck.id) ?? deck.name}</h2>
                      <span className="count-badge">{deck.cards.length}</span>
                    </div>
                    <div className="preview-head-acts">
                      <Link to={deckUrl(data, deck, 'cards')} className="btn ghost sm">
                        Deck öffnen
                      </Link>
                      <button type="button" className="btn primary sm" onClick={() => navigate(deckUrl(data, deck, 'learn'))}>
                        <IconPlay size={12} /> Lernen
                      </button>
                    </div>
                  </div>
                  <Suspense fallback={<div className="tool-skeleton" aria-busy="true" />}>
                    <CardsTab key={deck.id} deck={deck} embedded onLearn={() => navigate(deckUrl(data, deck, 'learn'))} />
                  </Suspense>
                </>
              ) : (
                <div className="empty">
                  <Mascot mood="wave" size={76} />
                  <b>Wähle ein Deck aus</b>
                  <p className="muted">Klicke links auf ein Kartendeck oder erstelle ein neues Deck für {course.name}.</p>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {startSkillOpen && (
        <StartSkillModal
          initialTopic={course.name}
          material={combinedMaterialText}
          files={linkedFiles}
          courseId={course.id}
          onClose={() => setStartSkillOpen(false)}
        />
      )}
    </div>
  );
}

/** Move a deck into a folder or another course. */
function MoveDeckModal({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  const data = useData();
  const [courseId, setCourseId] = useState(deck.courseId);
  const [folderId, setFolderId] = useState(deck.folderId ?? '');
  const course = data.courses.find((c) => c.id === courseId);
  return (
    <Modal
      title={`„${deck.name}“ verschieben`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              moveDeck(deck.id, folderId || undefined, courseId);
              onClose();
            }}
          >
            Verschieben
          </button>
        </>
      }
    >
      <label className="field-label" htmlFor="mv-course">
        Kurs
      </label>
      <select
        id="mv-course"
        className="input"
        value={courseId}
        onChange={(e) => {
          setCourseId(e.target.value);
          setFolderId('');
        }}
      >
        {data.courses.map((c) => (
          <option key={c.id} value={c.id}>
            {data.workspaces.find((w) => w.id === c.workspaceId)?.name} › {c.name}
          </option>
        ))}
      </select>
      <label className="field-label" htmlFor="mv-folder">
        Ordner
      </label>
      <select id="mv-folder" className="input" value={folderId} onChange={(e) => setFolderId(e.target.value)}>
        <option value="">– direkt im Kurs –</option>
        {(course?.folders ?? []).map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>
      {!(course?.folders ?? []).length && <p className="muted small">Dieser Kurs hat noch keine Ordner. Lege sie in der Kursansicht über „Neu hinzufügen › Ordner“ an.</p>}
    </Modal>
  );
}
