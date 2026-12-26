import { Suspense, lazy, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { DeckCoverOf, CoverIconSvg } from '../components/DeckCover';
import { CourseStyleDialog } from '../components/CourseStyleDialog';
import { DeckSettingsModal } from '../components/DeckSettingsModal';
import { EmptyState, PanelSkeleton } from '../components/EmptyState';
import { Mascot } from '../components/Mascot';
import { isLeech } from '../lib/cardLinks';
import { estimateStudyMinutes, formatEstMinutes } from '../lib/deckTools';
import { cleanCardText } from '../lib/interference';
import { courseStyleOf } from '../lib/look';
import { allTags, hasTag } from '../lib/tags';
import { useGoBack } from '../lib/navHistory';
import { recordRecentItem } from '../lib/recentActivity';
import { notify, undoable } from '../lib/undo';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CreateWithAI } from '../components/CreateWithAI';
import { Mastery } from '../components/Mastery';
import { PortalMenu } from '../components/PortalMenu';
import { ExamDialog } from '../components/ExamDialog';
import {
  IconCalendar,
  IconCards,
  IconCheck,
  IconChevron,
  IconChevronDown,
  IconDoc,
  IconDownload,
  IconEdit,
  IconFolder,
  IconGlobe,
  IconGrid,
  IconImage,
  IconList,
  IconMic,
  IconMindmap,
  IconNote,
  IconPalette,
  IconPause,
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
import type { SessionItem } from '../components/StudySession';
const StudySession = lazy(() => import('../components/StudySession').then((m) => ({ default: m.StudySession })));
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
const CheatSheetModal = lazy(() => import('../components/CheatSheetModal').then((m) => ({ default: m.CheatSheetModal })));
const CitationStudioTool = lazy(() => import('../components/tools/CitationStudioTool').then((m) => ({ default: m.CitationStudioTool })));
const PresentationCoachTool = lazy(() => import('../components/tools/PresentationCoachTool').then((m) => ({ default: m.PresentationCoachTool })));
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
  updateCard,
  updateDeck,
  useData,
  type Card,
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
  | { kind: 'style-course'; course: Course }
  | { kind: 'rename-deck'; id: string; name: string }
  | { kind: 'rename-folder'; course: Course; folder: Folder }
  | { kind: 'move-deck'; deck: Deck }
  | { kind: 'deck-settings'; deck: Deck }
  | { kind: 'del-ws'; ws: Workspace }
  | { kind: 'del-course'; course: Course }
  | { kind: 'del-deck'; id: string; name: string }
  | { kind: 'del-folder'; course: Course; folder: Folder }
  | { kind: 'recap'; course: Course; viewOnly?: boolean }
  | { kind: 'exam'; courseId?: string }
  | null;

type LibFilter = 'all' | 'due' | 'hw' | 'exam' | 'leech' | 'pinned' | 'archived';

export default function Library() {
  const { ws, course } = useParams();
  const data = useData();
  const { t, l } = useT();
  const { docs: hwDocs } = useHomeworkDocs();
  const navigate = useNavigate();
  const goBack = useGoBack('/library');
  const [dialog, setDialog] = useState<Dialog>(null);
  const [create, setCreate] = useState<{ courseId?: string; back?: Course } | null>(null);
  const [lectureRec, setLectureRec] = useState<string | null>(null);
  const [webImportCourse, setWebImportCourse] = useState<string | null>(null);
  const [scannerCourse, setScannerCourse] = useState<string | null>(null);
  const [builder, setBuilder] = useState<{ open: boolean; courseId?: string }>({ open: false });
  const [session, setSession] = useState<{ title: string; items: SessionItem[] } | null>(null);
  const [libMode, setLibMode] = useState<'courses' | 'cards' | 'graph'>('courses');
  const [libQuery, setLibQuery] = useState('');
  const [libFilter, setLibFilter] = useState<LibFilter>('all');
  const [libNewMenu, setLibNewMenu] = useState(false);
  const importCourseRef = useRef<HTMLInputElement>(null);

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
  useEffect(() => {
    if (libParams.get('customSession') !== '1') return;
    setBuilder({ open: true, courseId: crs?.id });
    const next = new URLSearchParams(libParams);
    next.delete('customSession');
    setLibParams(next, { replace: true });
  }, [libParams, crs?.id, setLibParams]);
  const view = phone ? 'list' : (data.settings.libraryView ?? 'tiles');

  const archivedCourseCount = data.courses.filter((c) => c.archived).length;
  const totalCardCount = useMemo(
    () => data.decks.filter((d) => !d.archived).reduce((n, d) => n + d.cards.length, 0),
    [data.decks],
  );
  const exams = upcomingExams(data);

  useEffect(() => {
    document.title = `${crs?.name ?? workspace?.name ?? t('lib.title')} – Merkora`;
  }, [crs, workspace, t]);

  if ((ws && !workspace) || (course && !crs))
    return (
      <div className="page">
        <h1>{l('Nicht gefunden', 'Not found', 'Introuvable')}</h1>
        <p className="muted">{l('Diesen Bereich gibt es (auf diesem Gerät) nicht.', 'This area does not exist (on this device).', 'Cette section n’existe pas (sur cet appareil).')}</p>
        <Link className="btn primary" to="/library">
          {l('Zur Bibliothek', 'Back to Library', 'Retour à la bibliothèque')}
        </Link>
      </div>
    );

  if (session)
    return (
      <div className="page">
        <Suspense fallback={<PanelSkeleton lines={4} label="Lernsitzung wird geladen" />}>
          <StudySession title={session.title} items={session.items} onExit={() => setSession(null)} />
        </Suspense>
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
      if (libFilter === 'exam' && !exams.some((e) => e.courseIds?.includes(c.id) || cDecks.some((d) => examCovers(e, d)))) return false;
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
        <div className="row-gap" style={{ alignItems: 'center', marginBottom: 10 }}>
          <button type="button" className="btn ghost sm" onClick={goBack}>
            ‹ {l('Zurück', 'Back', 'Retour')}
          </button>
          <nav className="crumbs" style={{ margin: 0 }} aria-label={l('Pfad', 'Breadcrumb', 'Fil d’Ariane')}>
            <Link to="/library">{t('lib.title')}</Link>
            <span>›</span>
            {crs ? <Link to={`/library/${workspace.slug}`}>{workspace.name}</Link> : <span>{workspace.name}</span>}
            {crs && (
              <>
                <span>›</span>
                <span>{crs.name}</span>
              </>
            )}
          </nav>
        </div>
      )}

      {crs && workspace ? (
        <CourseView
          course={crs}
          workspace={workspace}
          setDialog={setDialog}
          onCreateAi={() => setCreate({ courseId: crs.id, back: crs })}
          onOpenBuilder={() => setBuilder({ open: true, courseId: crs.id })}
          onStudy={(title, items) => setSession({ title, items })}
        />
      ) : (
        <>
          <header className="page-head">
            <div className="page-title">
              <h1>{workspace?.name ?? t('lib.title')}</h1>
              {!workspace && (
                <p className="page-intro">
                  {l(
                    'Deine Fächer und Module mit Karteikarten, Notizen, Hausaufgaben, Skills und Lernmaterial – alles an einem Ort.',
                    'Your courses and modules with flashcards, notes, homework, skills and materials – all in one place.',
                    'Vos cours et modules avec cartes, notes, devoirs, compétences et documents – réunis ici.',
                  )}
                </p>
              )}
            </div>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <div className="seg compact" role="tablist" aria-label={l('Bibliotheksansicht', 'Library view', 'Vue bibliothèque')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={libMode === 'courses'}
                  className={libMode === 'courses' ? 'on' : ''}
                  onClick={() => setLibMode('courses')}
                >
                  {l('Fächer', 'Courses', 'Cours')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={libMode === 'cards'}
                  className={libMode === 'cards' ? 'on' : ''}
                  onClick={() => setLibMode('cards')}
                >
                  {l('Alle Karten', 'All cards', 'Toutes les cartes')}
                  {totalCardCount > 0 ? ` (${totalCardCount})` : ''}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={libMode === 'graph'}
                  className={libMode === 'graph' ? 'on' : ''}
                  onClick={() => setLibMode('graph')}
                >
                  <IconMindmap size={13} /> {l('Wissens-Graph', 'Knowledge Graph', 'Graphe')}
                </button>
              </div>
              {!phone && libMode === 'courses' && (
                <div className="seg view-toggle" role="radiogroup" aria-label={l('Darstellung', 'Layout', 'Mise en page')}>
                  <button type="button" role="radio" aria-checked={view === 'tiles'} className={view === 'tiles' ? 'on' : ''} title={t('lib.tiles')} onClick={() => setSettings({ libraryView: undefined })}>
                    <IconGrid size={15} /> <span>{t('lib.tiles')}</span>
                  </button>
                  <button type="button" role="radio" aria-checked={view === 'list'} className={view === 'list' ? 'on' : ''} title={t('lib.list')} onClick={() => setSettings({ libraryView: 'list' })}>
                    <IconList size={15} /> <span>{t('lib.list')}</span>
                  </button>
                </div>
              )}
              <button type="button" className="btn outline" onClick={() => setBuilder({ open: true })} disabled={!data.decks.length}>
                <IconShuffle size={16} /> {t('lib.round')}
              </button>
              <div className="add-wrap lib-new-wrap">
                <button type="button" className="btn outline" aria-expanded={libNewMenu} aria-haspopup="menu" onClick={() => setLibNewMenu((v) => !v)}>
                  <IconPlus size={16} /> {t('nav.new')} <IconChevronDown size={13} />
                </button>
                {libNewMenu && (
                  <PortalMenu className="add-menu course-new-menu" align="right" onClose={() => setLibNewMenu(false)}>
                    {workspace ? (
                      <button type="button" role="menuitem" className="nav-c5" onClick={() => (setLibNewMenu(false), setDialog({ kind: 'course', ws: workspace }))}>
                        <IconPlus size={15} /> {l('Neues Fach / Modul', 'New course / module', 'Nouveau cours')}
                      </button>
                    ) : (
                      <button type="button" role="menuitem" className="nav-c5" onClick={() => (setLibNewMenu(false), setDialog({ kind: 'ws' }))}>
                        <IconPlus size={15} /> {l('Neuer Workspace', 'New workspace', 'Nouvel espace')}
                      </button>
                    )}
                    <button type="button" role="menuitem" className="nav-c3" onClick={() => (setLibNewMenu(false), setCreate({}))}>
                      <IconSparkle size={15} /> {l('Mit KI erstellen', 'Create with AI', 'Créer avec l’IA')}
                    </button>
                    <button type="button" role="menuitem" className="nav-c2" onClick={() => (setLibNewMenu(false), setLectureRec(''))} title={l('Vorlesung live aufnehmen oder Audiodatei in Karten verwandeln', 'Record a lecture or convert audio to flashcards', 'Enregistrer un cours')}>
                      <IconMic size={15} /> {l('Audio / Vorlesung', 'Audio / Lecture', 'Audio / Cours')}
                    </button>
                    <button type="button" role="menuitem" className="nav-c4" onClick={() => (setLibNewMenu(false), setWebImportCourse(''))}>
                      <IconGlobe size={15} /> {l('YouTube / Web-Artikel', 'YouTube / Web article', 'YouTube / Article web')}
                    </button>
                    <button type="button" role="menuitem" className="nav-c6" onClick={() => (setLibNewMenu(false), setScannerCourse(''))}>
                      <IconImage size={15} /> {l('Foto- & Tafel-Scanner', 'Photo & board scanner', 'Scanner photo')}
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
                      <IconUpload size={15} /> {l('Fach importieren (.merkora-course)', 'Import course (.merkora-course)', 'Importer cours (.merkora-course)')}
                    </button>
                  </PortalMenu>
                )}
              </div>
              <input ref={importCourseRef} type="file" accept=".merkora-course,.json" hidden onChange={(e) => void importCourseFile(e)} />
            </div>
          </header>

          {libMode === 'cards' ? (
            <AllCardsBrowser
              workspaceId={workspace?.id}
              onStudy={(title, items) => setSession({ title, items })}
            />
          ) : libMode === 'graph' ? (
            <section className="panel">
              <Suspense fallback={<PanelSkeleton lines={4} label="Wissensgraph wird geladen" />}>
                <KnowledgeGraphView />
              </Suspense>
            </section>
          ) : (
            <>
          <div className="lib-filterbar">
            <div className="search lib-search">
              <IconSearch size={15} />
              <input
                type="search"
                placeholder={l('Fächer, Module oder Decks filtern …', 'Filter courses, modules or decks …', 'Filtrer cours ou paquets …')}
                value={libQuery}
                onChange={(e) => setLibQuery(e.target.value)}
                aria-label={l('Bibliothek filtern', 'Filter library', 'Filtrer la bibliothèque')}
              />
            </div>
            <div className="chips">
              {(
                [
                  ['all', l('Alle', 'All', 'Tout')],
                  ['due', l('Fällig', 'Due', 'À revoir')],
                  ['hw', l('Hausaufgaben offen', 'Open homework', 'Devoirs ouverts')],
                  ['exam', l('Prüfung bald', 'Upcoming exam', 'Examen proche')],
                  ['leech', l('Problemkarten', 'Leech cards', 'Cartes difficiles')],
                  ['pinned', l('Angeheftet', 'Pinned', 'Épinglés')],
                ] as [LibFilter, string][]
              ).map(([id, label]) => (
                <button key={id} type="button" className={`chip ${libFilter === id ? 'on' : ''}`} onClick={() => setLibFilter(id)}>
                  {label}
                </button>
              ))}
              {archivedCourseCount > 0 && (
                <button type="button" className={`chip ${libFilter === 'archived' ? 'on' : ''}`} onClick={() => setLibFilter(libFilter === 'archived' ? 'all' : 'archived')}>
                  {l('Archiv', 'Archive', 'Archives')} ({archivedCourseCount})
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
                      {courses.length} {courses.length === 1 ? l('Fach', 'course', 'cours') : l('Fächer', 'courses', 'cours')}
                    </small>
                  </h2>
                  <div className="row-gap">
                    <button type="button" className="icon-btn" aria-label={l('Workspace umbenennen', 'Rename workspace', 'Renommer l’espace')} onClick={() => setDialog({ kind: 'rename-ws', ws: w })}>
                      <IconEdit size={16} />
                    </button>
                    <button type="button" className="icon-btn" aria-label={l('Workspace löschen', 'Delete workspace', 'Supprimer l’espace')} onClick={() => undoable(l(`Workspace „${w.name}“ gelöscht`, `Workspace “${w.name}” deleted`, `Espace « ${w.name} » supprimé`), () => (deleteWorkspace(w.id), workspace?.id === w.id && navigate('/library')))}>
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
                      <b>{l('Neues Fach / Modul', 'New course / module', 'Nouveau cours')}</b>
                      <small>{l('Karten, Hausaufgaben & Skills bündeln', 'Bundle cards, homework & skills', 'Cartes, devoirs & compétences')}</small>
                    </button>
                  )}
                </div>
                )}
              </section>
            );
          })}
            </>
          )}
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
      {dialog?.kind === 'style-course' && (
        <CourseStyleDialog course={data.courses.find((x) => x.id === dialog.course.id) ?? dialog.course} onClose={() => setDialog(null)} />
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
      {dialog?.kind === 'exam' && <ExamDialog presetCourseId={dialog.courseId} onClose={() => setDialog(null)} />}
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
      {builder.open && (
        <SessionBuilder
          initialCourseId={builder.courseId}
          onClose={() => setBuilder({ open: false })}
          onStart={(title, items) => {
            setBuilder({ open: false });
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
  const { l } = useT();
  const { docs: hwDocs } = useHomeworkDocs();
  const [menuOpen, setMenuOpen] = useState(false);
  const decks = data.decks.filter((d) => d.courseId === course.id && !d.archived);
  const sum = courseSummary(course, decks, (d) => dueCards(d as Deck).length);
  const pct = sum.mastery;
  const due = sum.due;
  const openHw = hwDocs.filter((h) => h.courseId === course.id && h.status !== 'done').length;
  const skillCount = (data.skills ?? []).filter((s) => s.courseId === course.id).length;
  const exam = upcomingExams(data).find((e) => e.courseIds?.includes(course.id) || decks.some((d) => examCovers(e, d)));
  const baseUrl = `/library/${ws.slug}/${course.slug}`;
  const cStyle = courseStyleOf(course);
  return (
    <div className={`course-card${course.pinned ? ' pinned' : ''}${course.archived ? ' archived' : ''}`} style={{ ['--acc' as string]: `var(--c${cStyle.color})` }}>
      <Link to={baseUrl} className="course-card-link">
        <span className="course-icon">
          <CoverIconSvg icon={cStyle.icon} size={22} />
        </span>
        <b>
          {course.name}
          {course.pinned && <IconStar size={12} className="pin-star" />}
        </b>
        <small>
          {decks.length} {decks.length === 1 ? 'Deck' : 'Decks'}
          {sum.folders > 0 && ` · ${sum.folders} ${l('Ordner', 'folders', 'dossiers')}`} · {sum.cards} {l('Karten', 'cards', 'cartes')}
          {openHw > 0 ? ` · ${openHw} ${l('Aufgaben', 'tasks', 'devoirs')}` : ''}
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
            <span className="badge">{l('Archiviert', 'Archived', 'Archivé')}</span>
          ) : due > 0 ? (
            <span className="pill-count">{due} {l('fällig', 'due', 'à revoir')}</span>
          ) : (
            <span className="pill-ok">{l('Karten erledigt', 'All caught up', 'À jour')}</span>
          )}
          {openHw > 0 && <span className="hw-due-pill tone-warn">{openHw} {openHw === 1 ? l('Aufgabe', 'task', 'devoir') : l('Aufgaben', 'tasks', 'devoirs')}</span>}
          {exam && (
            <span className="exam-chip small">
              <IconCalendar size={12} /> {countdownText(exam)}
            </span>
          )}
        </span>
      </Link>
      {!course.archived && (
        <div className="course-card-quick">
          <Link to={`${baseUrl}?tab=cards`} className="course-quick-btn" title={l('Karteikarten & Decks öffnen', 'Open flashcards & decks', 'Ouvrir les cartes')}>
            <span className="course-quick-top">
              <IconCards size={14} />
              {due > 0 && <span className="course-quick-n">{due}</span>}
            </span>
            <span className="course-quick-lbl">{l('Karten', 'Cards', 'Cartes')}</span>
          </Link>
          <Link to={`${baseUrl}?tab=homework`} className="course-quick-btn" title={l('Hausaufgaben in diesem Fach', 'Homework in this course', 'Devoirs dans ce cours')}>
            <span className="course-quick-top">
              <IconDoc size={14} />
              {openHw > 0 && <span className="course-quick-n warn">{openHw}</span>}
            </span>
            <span className="course-quick-lbl">{l('Aufgaben', 'Homework', 'Devoirs')}</span>
          </Link>
          <Link to={`${baseUrl}?tab=skills`} className="course-quick-btn" title={l('Skills in diesem Fach', 'Skills in this course', 'Compétences')}>
            <span className="course-quick-top">
              <IconPractice size={14} />
              {skillCount > 0 && <span className="course-quick-n soft">{skillCount}</span>}
            </span>
            <span className="course-quick-lbl">Skills</span>
          </Link>
        </div>
      )}
      <div className="course-card-actions">
        {course.archived && (
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => setDialog({ kind: 'recap', course, viewOnly: true })}
            title={l('Semester-Rückblick ansehen', 'View semester recap', 'Voir bilan')}
          >
            {l('Rückblick', 'Recap', 'Bilan')}
          </button>
        )}
        <div className="add-wrap">
          <button
            type="button"
            className={`icon-btn${menuOpen ? ' on' : ''}`}
            aria-label={l(`Optionen für „${course.name}“`, `Options for “${course.name}”`, `Options pour « ${course.name} »`)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            title={l('Fach-Optionen', 'Course options', 'Options')}
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
          >
            ⋯
          </button>
          {menuOpen && (
            <PortalMenu className="cards-popover-menu" align="right" onClose={() => setMenuOpen(false)}>
              <button
                type="button"
                role="menuitem"
                className="nav-c4"
                onClick={() => {
                  setMenuOpen(false);
                  togglePinCourse(course.id);
                }}
              >
                {course.pinned ? <IconStar size={14} /> : <IconStarLine size={14} />}
                {course.pinned ? l('Nicht mehr anheften', 'Unpin course', 'Désépingler') : l('Anheften', 'Pin course', 'Épingler')}
              </button>
              <button
                type="button"
                role="menuitem"
                className="nav-c6"
                onClick={() => {
                  setMenuOpen(false);
                  setDialog({ kind: 'style-course', course });
                }}
              >
                <IconPalette size={14} /> {l('Farbe & Symbol', 'Color & icon', 'Couleur & icône')}
              </button>
              <button
                type="button"
                role="menuitem"
                className="nav-c5"
                onClick={() => {
                  setMenuOpen(false);
                  if (course.archived) toggleArchiveCourse(course.id);
                  else setDialog({ kind: 'recap', course });
                }}
              >
                <IconFolder size={14} />
                {course.archived ? l('Aus Archiv holen', 'Restore from archive', 'Restaurer') : l('Archivieren', 'Archive', 'Archiver')}
              </button>
              <button
                type="button"
                role="menuitem"
                className="nav-c2"
                onClick={() => {
                  setMenuOpen(false);
                  setDialog({ kind: 'rename-course', course });
                }}
              >
                <IconEdit size={14} /> {l('Umbenennen', 'Rename', 'Renommer')}
              </button>
              <div className="cards-menu-sep" />
              <button
                type="button"
                role="menuitem"
                className="danger nav-danger"
                onClick={() => {
                  setMenuOpen(false);
                  undoable(
                    l(`Fach „${course.name}“ gelöscht`, `Course “${course.name}” deleted`, `Cours « ${course.name} » supprimé`),
                    () => deleteCourse(course.id),
                  );
                }}
              >
                <IconTrash size={14} /> {l('Löschen', 'Delete', 'Supprimer')}
              </button>
            </PortalMenu>
          )}
        </div>
      </div>
    </div>
  );
}

/** Library as a list: one row per subject (sortable), folders and decks fold out below it. */
function CourseList({ courses, ws, setDialog }: { courses: Course[]; ws: Workspace; setDialog: (d: Dialog) => void }) {
  const data = useData();
  const { l } = useT();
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
        <small className="muted">{d.cards.length} {d.cards.length === 1 ? l('Karte', 'card', 'carte') : l('Karten', 'cards', 'cartes')}</small>
        {n > 0 && <span className="pill-count">{n}</span>}
      </Link>
    );
  };
  return (
    <div className="clist">
      <div className="clist-head">
        <span className="clist-name">{head('name', l('Fach / Modul', 'Course / Module', 'Cours / Module'))}</span>
        <span className="clist-num">{head('cards', l('Karten', 'Cards', 'Cartes'))}</span>
        <span className="clist-pct">{head('mastery', l('Fortschritt', 'Progress', 'Progrès'))}</span>
        <span className="clist-due">{head('due', l('Fällig', 'Due', 'À revoir'))}</span>
        <span className="clist-exam">{l('Prüfung', 'Exam', 'Examen')}</span>
        <span className="clist-act" />
      </div>
      {list.map(({ course: c, sum }) => {
        const decks = data.decks.filter((d) => d.courseId === c.id);
        const folders = (c.folders ?? []).filter((f) => decks.some((d) => d.folderId === f.id));
        const loose = decks.filter((d) => !d.folderId || !(c.folders ?? []).some((f) => f.id === d.folderId));
        const exam = exams.find((e) => e.courseIds?.includes(c.id) || decks.some((d) => examCovers(e, d)));
        const openHw = hwDocs.filter((h) => h.courseId === c.id && h.status !== 'done').length;
        const skillCount = (data.skills ?? []).filter((s) => s.courseId === c.id).length;
        const isOpen = open.has(c.id);
        const cStyle = courseStyleOf(c);
        return (
          <div key={c.id} className={'clist-course' + (isOpen ? ' open' : '')} style={{ ['--acc' as string]: `var(--c${cStyle.color})` }}>
            <div className="clist-row">
              <span className="clist-name">
                <button
                  type="button"
                  className="icon-btn clist-toggle"
                  aria-expanded={isOpen}
                  aria-label={isOpen ? l('Zuklappen', 'Collapse', 'Réduire') : l('Ordner und Decks zeigen', 'Show folders and decks', 'Afficher dossiers')}
                  disabled={!decks.length}
                  onClick={() => setOpen((o) => (o.has(c.id) ? new Set([...o].filter((x) => x !== c.id)) : new Set(o).add(c.id)))}
                >
                  <IconChevronDown size={15} className="fold-chev" />
                </button>
                <span className="clist-icon" style={{ color: 'var(--acc)', display: 'inline-flex' }} aria-hidden="true">
                  <CoverIconSvg icon={cStyle.icon} size={17} />
                </span>
                <Link to={`/library/${ws.slug}/${c.slug}`} title={c.name}>
                  {c.name}
                </Link>
              </span>
              <span className="clist-num">
                <small className="muted">
                  {sum.decks} {sum.decks === 1 ? 'Deck' : 'Decks'}
                  {openHw > 0 && ` · ${openHw} ${l('Aufg.', 'tasks', 'dev.')}`}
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
              <span className="clist-due">{sum.due > 0 ? <span className="pill-count">{sum.due}</span> : <span className="pill-ok">{l('erledigt', 'done', 'à jour')}</span>}</span>
              <span className="clist-exam">
                {exam && (
                  <span className="exam-chip small" title={exam.title}>
                    <IconCalendar size={12} /> {countdownText(exam)}
                  </span>
                )}
              </span>
              <span className="clist-act">
                <button type="button" className="icon-btn" aria-label={l('Farbe & Symbol ändern', 'Change color & icon', 'Couleur & icône')} onClick={() => setDialog({ kind: 'style-course', course: c })}>
                  <IconPalette size={15} />
                </button>
                <button type="button" className="icon-btn" aria-label={l('Fach umbenennen', 'Rename course', 'Renommer')} onClick={() => setDialog({ kind: 'rename-course', course: c })}>
                  <IconEdit size={15} />
                </button>
                <button type="button" className="icon-btn" aria-label={l('Fach löschen', 'Delete course', 'Supprimer')} onClick={() => undoable(l(`Fach „${c.name}“ gelöscht`, `Course “${c.name}” deleted`, `Cours « ${c.name} » supprimé`), () => deleteCourse(c.id))}>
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
        <IconPlus size={15} /> {l('Neues Fach / Modul', 'New course / module', 'Nouveau cours')}
      </button>
    </div>
  );
}

const COURSE_TABS: CourseTab[] = ['overview', 'cards', 'notes', 'homework', 'skills', 'docs', 'graph'];

/** Subject/Module hub page: 5 visible tabs (Übersicht | Karten | Aufgaben | Skills | Material & Notizen) + central "+ Neu" menu. */
function CourseView({
  course,
  workspace,
  setDialog,
  onCreateAi,
  onOpenBuilder,
  onStudy,
}: {
  course: Course;
  workspace: Workspace;
  setDialog: (d: Dialog) => void;
  onCreateAi: () => void;
  onOpenBuilder: () => void;
  onStudy: (title: string, items: SessionItem[]) => void;
}) {
  const data = useData();
  const { t, l } = useT();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    recordRecentItem({
      kind: 'course',
      id: course.id,
      title: course.name,
      sub: workspace.name,
      to: `/library/${workspace.slug}/${course.slug}`,
    });
  }, [course.id, course.name, course.slug, workspace.name, workspace.slug]);
  const [deckQuery, setDeckQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [dragDeckId, setDragDeckId] = useState<string | null>(null);
  const [overTarget, setOverTarget] = useState<string | null>(null);
  const [newMenu, setNewMenu] = useState(false);
  const [courseMenu, setCourseMenu] = useState(false);
  const [startSkillOpen, setStartSkillOpen] = useState(false);
  const [courseTool, setCourseTool] = useState<'cheatsheet' | 'citations' | 'presentation' | null>(null);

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

  const openTab = (nextTab: CourseTab, extra?: { deckId?: string; docId?: string; gapHunt?: boolean }) => {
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

    if (nextTab === 'graph' && extra?.gapHunt) {
      next.set('gapHunt', '1');
    } else if (nextTab !== 'graph') {
      next.delete('gapHunt');
    }
    if (next.toString() === searchParams.toString()) return;
    setSearchParams(next);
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
  const deck = decks.find((d) => d.id === selected) ?? decks[0];
  const cards = activeCourseDecks.flatMap((d) => d.cards);
  const pct = masteryPercent(cards);
  const due = activeCourseDecks.reduce((a, d) => a + dueCards(d).length, 0);
  const dueEst = formatEstMinutes(estimateStudyMinutes(due, data.reviews));
  const exam = upcomingExams(data).find((e) => e.courseIds?.includes(course.id) || activeCourseDecks.some((d) => examCovers(e, d)));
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
          <DeckCoverOf deck={d} size={34} />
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
            <PortalMenu className="cards-popover-menu" align="right" onClose={() => setOpenDeckMenu(null)}>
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
            </PortalMenu>
          )}
        </div>
      </div>
    );
  };

  const courseStyle = courseStyleOf(course);
  const mainTabId: 'overview' | 'cards' | 'homework' | 'skills' | 'docs' =
    tab === 'graph' ? 'cards' : tab === 'notes' ? 'docs' : tab;
  const visibleTabs: {
    id: 'overview' | 'cards' | 'homework' | 'skills' | 'docs';
    label: string;
    icon: typeof IconGrid;
    count?: number;
    pill?: boolean;
  }[] = [
    { id: 'overview', label: t('course.overview'), icon: IconGrid },
    { id: 'cards', label: l('Karten', 'Cards', 'Cartes'), icon: IconCards, count: activeCourseDecks.length },
    { id: 'homework', label: l('Aufgaben', 'Homework', 'Devoirs'), icon: IconDoc, count: hwCount, pill: true },
    { id: 'skills', label: t('course.skills'), icon: IconPractice, count: skillCount },
    { id: 'docs', label: l('Material & Notizen', 'Materials & Notes', 'Supports & Notes'), icon: IconFolder, count: docCount + noteCount },
  ];

  return (
    <div className="course-view" style={{ ['--acc' as string]: `var(--c${courseStyle.color})` }}>
      <header className="course-head course-hero">
        <div className="course-title">
          <div className="course-title-left">
            <button
              type="button"
              className="course-icon"
              style={{ border: 'none', cursor: 'pointer' }}
              title={l('Farbe & Symbol ändern', 'Customize color & icon', 'Couleur & icône')}
              aria-label={l('Farbe & Symbol ändern', 'Customize color & icon', 'Couleur & icône')}
              onClick={() => setDialog({ kind: 'style-course', course })}
            >
              <CoverIconSvg icon={courseStyle.icon} size={22} />
            </button>
            <h1>{course.name}</h1>
            {course.pinned && <IconStar size={14} className="pin-star" />}
          </div>

          <div className="course-title-acts">
            <div className="add-wrap">
              <button type="button" className="btn outline sm" aria-expanded={newMenu} onClick={() => (setCourseMenu(false), setNewMenu((v) => !v))}>
                <IconPlus size={14} /> {t('nav.new')} <IconChevronDown size={13} />
              </button>
              {newMenu && (
                <PortalMenu className="add-menu course-new-menu" align="right" onClose={() => setNewMenu(false)}>
                  <button type="button" role="menuitem" className="nav-c2" onClick={() => (setNewMenu(false), setDialog({ kind: 'deck', course }))}>
                    <IconCards size={15} /> {l('Neues Deck / Karteikarten', 'New deck / flashcards', 'Nouveau paquet')}
                  </button>
                  <button type="button" role="menuitem" className="nav-c3" onClick={() => (setNewMenu(false), onCreateAi())}>
                    <IconSparkle size={15} /> {l('Karteikarten mit KI', 'Flashcards with AI', 'Cartes avec IA')}
                  </button>
                  <button type="button" role="menuitem" className="nav-c1" onClick={() => (setNewMenu(false), openTab('notes'))}>
                    <IconNote size={15} /> {l('Notiz / Cornell', 'Note / Cornell', 'Note / Cornell')}
                  </button>
                  <button type="button" role="menuitem" className="nav-c4" onClick={() => (setNewMenu(false), openTab('homework'))}>
                    <IconDoc size={15} /> {l('Neue Hausaufgabe', 'New homework', 'Nouveau devoir')}
                  </button>
                  <button type="button" role="menuitem" className="nav-c3" onClick={() => (setNewMenu(false), setStartSkillOpen(true))}>
                    <IconPractice size={15} /> {l('Neuen Skill starten', 'Start new skill', 'Nouvelle compétence')}
                  </button>
                  <button type="button" role="menuitem" className="nav-c5" onClick={() => (setNewMenu(false), openTab('docs'))}>
                    <IconFolder size={15} /> {l('Material hochladen', 'Upload material', 'Importer document')}
                  </button>
                </PortalMenu>
              )}
            </div>
            {activeCourseDecks.length > 0 && (
              <button
                type="button"
                className="btn outline sm"
                title={l('Eigene Lernrunde für dieses Fach zusammenstellen', 'Build custom study round for this course', 'Session personnalisée')}
                onClick={onOpenBuilder}
              >
                <IconShuffle size={14} /> {l('Eigene Runde', 'Custom round', 'Session')}
              </button>
            )}
            {studyButton(
              `${l('Fach:', 'Course:', 'Cours :')} ${course.name}`,
              activeCourseDecks,
              (n) => (n ? `${l('Fach lernen', 'Study course', 'Réviser')} (${n}${dueEst ? ` · ${dueEst}` : ''})` : l('Fach üben', 'Practice course', 'S’entraîner')),
              'btn primary sm',
            )}
            <div className="add-wrap">
              <button
                type="button"
                className="btn ghost sm"
                aria-label={l('Fach-Optionen', 'Course options', 'Options du cours')}
                aria-expanded={courseMenu}
                aria-haspopup="menu"
                onClick={() => (setNewMenu(false), setCourseMenu((v) => !v))}
              >
                ⋯
              </button>
              {courseMenu && (
                <PortalMenu className="add-menu course-new-menu" align="right" onClose={() => setCourseMenu(false)}>
                  <button type="button" role="menuitem" onClick={() => (setCourseMenu(false), setDialog({ kind: 'style-course', course }))}>
                    <IconPalette size={15} /> {l('Farbe & Symbol', 'Color & icon', 'Couleur & icône')}
                  </button>
                  <button type="button" role="menuitem" onClick={() => (setCourseMenu(false), setDialog({ kind: 'rename-course', course }))}>
                    <IconEdit size={15} /> {l('Umbenennen', 'Rename', 'Renommer')}
                  </button>
                  <button type="button" role="menuitem" onClick={() => (setCourseMenu(false), togglePinCourse(course.id))}>
                    {course.pinned ? <IconStar size={15} /> : <IconStarLine size={15} />}
                    {course.pinned ? l('Nicht mehr anheften', 'Unpin course', 'Désépingler') : l('Anheften', 'Pin course', 'Épingler')}
                  </button>
                  <button type="button" role="menuitem" onClick={() => (setCourseMenu(false), setDialog({ kind: 'exam', courseId: course.id }))}>
                    <IconCalendar size={15} /> {l('Prüfung festlegen', 'Set exam date', 'Définir examen')}
                  </button>
                  <div className="cards-menu-sep" />
                  <button type="button" role="menuitem" onClick={() => (setCourseMenu(false), setCourseTool('cheatsheet'))}>
                    <IconDoc size={15} /> {l('A4-Spickzettel', 'A4 Cheat Sheet', 'Fiche A4')}
                  </button>
                  <button type="button" role="menuitem" onClick={() => (setCourseMenu(false), setCourseTool('citations'))}>
                    <IconNote size={15} /> {l('Zitier-Studio', 'Citation Studio', 'Studio citations')}
                  </button>
                  <button type="button" role="menuitem" onClick={() => (setCourseMenu(false), setCourseTool('presentation'))}>
                    <IconMic size={15} /> {l('Vortrags-Coach', 'Presentation Coach', 'Coach exposé')}
                  </button>
                  <div className="cards-menu-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setCourseMenu(false);
                      void exportCourseBundle(data, course.id, false).then((bundle) => {
                        download(`${course.slug || 'fach'}.merkora-course`, JSON.stringify(bundle, null, 2));
                        notify(l(`Fach-Paket „${course.name}.merkora-course“ erstellt`, `Course bundle “${course.name}.merkora-course” created`, `Paquet « ${course.name} » créé`));
                      });
                    }}
                  >
                    <IconDownload size={15} /> {l('Fach teilen (.merkora-course)', 'Share course (.merkora-course)', 'Partager (.merkora-course)')}
                  </button>
                  {!course.archived && (
                    <button type="button" role="menuitem" onClick={() => (setCourseMenu(false), setDialog({ kind: 'recap', course }))}>
                      <IconFolder size={15} /> {l('Semester-Archiv & Rückblick', 'Archive & recap', 'Archiver & bilan')}
                    </button>
                  )}
                  <div className="cards-menu-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    className="danger nav-danger"
                    onClick={() => {
                      setCourseMenu(false);
                      undoable(l(`Fach „${course.name}“ gelöscht`, `Course “${course.name}” deleted`, `Cours « ${course.name} » supprimé`), () => deleteCourse(course.id));
                      navigate('/library');
                    }}
                  >
                    <IconTrash size={15} /> {t('act.delete')}
                  </button>
                </PortalMenu>
              )}
            </div>
          </div>
        </div>

        <div className="course-meta-strip" aria-label={l('Fach-Kennzahlen', 'Course metrics', 'Indicateurs')}>
          <div className="course-meta-metrics">
            <span className="course-meta-item">
              <Mastery pct={pct} size={18} />
              <b>{pct} %</b> {l('beherrscht', 'mastered', 'maîtrisé')}
            </span>
            <span className="course-meta-dot" aria-hidden="true">·</span>
            <span className="course-meta-item">
              <b>{cards.length}</b> {l('Karten', 'cards', 'cartes')}
            </span>
            <span className="course-meta-dot" aria-hidden="true">·</span>
            {exam ? (
              <Link to="/planner?tab=calendar" className="course-meta-exam">
                <IconCalendar size={13} /> {exam.title} · {countdownText(exam)}
              </Link>
            ) : (
              <button type="button" className="course-meta-btn accent" onClick={() => setDialog({ kind: 'exam', courseId: course.id })}>
                <IconPlus size={12} /> {l('Prüfung festlegen', 'Set exam date', 'Définir examen')}
              </button>
            )}
          </div>
          <div className="row-gap" style={{ flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className="course-meta-btn"
              title={l('Kompakten A4-Spickzettel für dieses Fach erstellen & drucken', 'Build & print a compact A4 cheat sheet for this course', 'Créer une fiche A4 pour ce cours')}
              onClick={() => setCourseTool('cheatsheet')}
            >
              <IconDoc size={12} /> {l('A4-Spickzettel', 'A4 Cheat Sheet', 'Fiche A4')}
            </button>
            <button
              type="button"
              className="course-meta-btn"
              title={l('Quellen, APA/MLA/Chicago-Zitate & Literaturverzeichnis verwalten', 'Manage sources, citations & bibliography', 'Gérer sources et citations')}
              onClick={() => setCourseTool('citations')}
            >
              <IconNote size={12} /> {l('Zitier-Studio', 'Citation Studio', 'Citations')}
            </button>
            <button
              type="button"
              className="course-meta-btn"
              title={l('Vortrag planen, mit Timer proben & Prüfungsfragen trainieren', 'Plan talks, rehearse with timer & practice examiner Q&A', 'Préparer un exposé & questions')}
              onClick={() => setCourseTool('presentation')}
            >
              <IconMic size={12} /> {l('Vortrags-Coach', 'Presentation Coach', 'Exposé')}
            </button>
          </div>
        </div>

        <nav className="course-tabs" role="tablist" aria-label={l('Fach-Bereiche', 'Course sections', 'Sections du cours')}>
          {visibleTabs.map((item) => {
            const Icon = item.icon;
            const active = mainTabId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`course-tab${active ? ' on' : ''}`}
                onClick={() => openTab(item.id)}
              >
                <Icon size={14} />
                <span>{item.label}</span>
                {item.count ? (
                  <span className={item.pill ? 'pill-count' : 'count-badge'}>{item.count}</span>
                ) : null}
              </button>
            );
          })}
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
        />
      ) : tab === 'homework' ? (
        <Suspense fallback={<PanelSkeleton lines={4} label="Hausaufgaben-Studio wird geladen" />}>
          <HomeworkStudio courseId={course.id} />
        </Suspense>
      ) : tab === 'skills' ? (
        <section className="panel">
          <CourseSkills course={course} onOpenMaterial={() => openTab('docs')} />
        </section>
      ) : tab === 'docs' || tab === 'notes' ? (
        <section className="panel">
          <div className="row-gap between" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
            <div className="seg compact" role="tablist" aria-label={l('Material oder Notizen', 'Materials or Notes', 'Supports ou Notes')}>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'docs'}
                className={tab === 'docs' ? 'on' : ''}
                onClick={() => openTab('docs')}
              >
                <IconFolder size={13} /> {l('Dateien & Skripte', 'Files & Scripts', 'Fichiers')} ({docCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'notes'}
                className={tab === 'notes' ? 'on' : ''}
                onClick={() => openTab('notes')}
              >
                <IconNote size={13} /> {l('Notizen', 'Notes', 'Notes')} ({noteCount})
              </button>
            </div>
          </div>
          {tab === 'notes' ? (
            <Suspense fallback={<PanelSkeleton lines={4} label="Notizbuch wird geladen" />}>
              <CourseNotesPanel
                course={course}
                onOpenDocs={(opts) => {
                  const next = new URLSearchParams();
                  next.set('tab', 'docs');
                  if (opts?.docKey) next.set('docKey', opts.docKey);
                  if (opts?.page && opts.page > 0) next.set('page', String(opts.page));
                  setSearchParams(next);
                }}
              />
            </Suspense>
          ) : (
            <CourseDocs course={course} />
          )}
        </section>
      ) : (
        <>
          <div className="row-gap between" style={{ marginBottom: 10, flexWrap: 'wrap' }}>
            <div className="seg compact" role="tablist" aria-label={l('Kartenansicht', 'Cards view', 'Vue cartes')}>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'cards'}
                className={tab === 'cards' ? 'on' : ''}
                onClick={() => openTab('cards')}
              >
                <IconCards size={13} /> {l('Decks', 'Decks', 'Paquets')} ({activeCourseDecks.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'graph'}
                className={tab === 'graph' ? 'on' : ''}
                onClick={() => openTab('graph')}
              >
                <IconMindmap size={13} /> {t('course.graph')}
              </button>
            </div>
          </div>

          {tab === 'graph' ? (
            <section className="panel">
              <Suspense fallback={<PanelSkeleton lines={4} label="Wissensgraph wird geladen" />}>
                <KnowledgeGraphView courseId={course.id} initialGapHunt={searchParams.get('gapHunt') === '1'} />
              </Suspense>
            </section>
          ) : (
        <div className="course-split">
          <section className="panel course-decks">
            <div className="panel-head">
              <h2>
                {showArchived ? 'Archivierte Decks' : 'Alle Decks'} <span className="count-badge">{decks.length}</span>
              </h2>
              <div className="row-gap">
                {!showArchived && folders.length >= 2 && (
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => {
                      const allClosed = folders.every((f) => closed[f.id]);
                      const next: Record<string, boolean> = {};
                      for (const f of folders) next[f.id] = !allClosed;
                      setClosed(next);
                    }}
                  >
                    {folders.every((f) => closed[f.id]) ? 'Alle aufklappen' : 'Alle zuklappen'}
                  </button>
                )}
                <div className="add-wrap">
                  <button type="button" className="btn outline sm" onClick={() => setAddMenu((v) => !v)} aria-expanded={addMenu}>
                    <IconPlus size={14} /> Neu hinzufügen
                  </button>
                  {addMenu && (
                    <PortalMenu className="add-menu" align="right" onClose={() => setAddMenu(false)}>
                      <button type="button" role="menuitem" className="nav-c2" onClick={() => (setAddMenu(false), setDialog({ kind: 'deck', course }))}>
                        <IconCards size={15} /> Deck
                      </button>
                      <button type="button" role="menuitem" className="nav-c5" onClick={() => (setAddMenu(false), setDialog({ kind: 'folder', course }))}>
                        <IconFolder size={15} /> Ordner
                      </button>
                    </PortalMenu>
                  )}
                </div>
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
                const folderDue = inside.reduce((n, d) => n + dueCards(d).length, 0);
                const isClosed = !!closed[f.id];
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
                      <button
                        type="button"
                        className="cfolder-toggle"
                        aria-expanded={!isClosed}
                        onClick={() => setClosed((c) => ({ ...c, [f.id]: !c[f.id] }))}
                      >
                        {isClosed ? <IconChevron size={14} /> : <IconChevronDown size={14} />}
                        <IconFolder size={16} />
                        <b>{f.name}</b>
                        <small className="muted">{inside.length}</small>
                        {isClosed && folderDue > 0 && <span className="pill-count">{folderDue}</span>}
                      </button>
                      {studyButton(`Ordner: ${f.name}`, inside, (n) => (n ? `Ordner lernen (${n})` : 'Ordner üben'), 'btn outline sm cfolder-study')}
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
                  <Suspense fallback={<PanelSkeleton lines={4} label="Karten werden geladen" />}>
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
        </>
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
      {courseTool === 'cheatsheet' && (
        <Suspense fallback={null}>
          <CheatSheetModal initialCourseId={course.id} onClose={() => setCourseTool(null)} />
        </Suspense>
      )}
      {courseTool === 'citations' && (
        <Modal title={`${l('Zitier-Studio', 'Citation Studio', 'Studio citations')} · ${course.name}`} wide onClose={() => setCourseTool(null)}>
          <Suspense fallback={<PanelSkeleton lines={4} label="Zitier-Studio wird geladen" />}>
            <CitationStudioTool courseId={course.id} />
          </Suspense>
        </Modal>
      )}
      {courseTool === 'presentation' && (
        <Modal title={`${l('Vortrags-Coach', 'Presentation Coach', 'Coach exposé')} · ${course.name}`} wide onClose={() => setCourseTool(null)}>
          <Suspense fallback={<PanelSkeleton lines={4} label="Vortrags-Coach wird geladen" />}>
            <PresentationCoachTool courseId={course.id} />
          </Suspense>
        </Modal>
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

type GlobalCardFilter = 'all' | 'due' | 'leech' | 'marked' | 'suspended' | 'new';

/** Cross-course card overview (FEAT-08): filter by leeches, suspended, tags, course/deck, edit directly or start a practice round. */
function AllCardsBrowser({
  workspaceId,
  onStudy,
}: {
  workspaceId?: string;
  onStudy: (title: string, items: SessionItem[]) => void;
}) {
  const data = useData();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<GlobalCardFilter>('all');
  const [courseId, setCourseId] = useState('');
  const [deckId, setDeckId] = useState('');
  const [tag, setTag] = useState('');
  const [tagSearch, setTagSearch] = useState('');
  const [shownLimit, setShownLimit] = useState(60);
  const [editing, setEditing] = useState<{ deckId: string; card: Card } | null>(null);
  const [eFront, setEFront] = useState('');
  const [eBack, setEBack] = useState('');
  const [eHint, setEHint] = useState('');
  const [eTags, setETags] = useState('');
  const [eSuspended, setESuspended] = useState(false);
  const [eMarked, setEMarked] = useState(false);

  const visibleCourses = useMemo(
    () => data.courses.filter((c) => !c.archived && (!workspaceId || c.workspaceId === workspaceId)),
    [data.courses, workspaceId],
  );
  const courseMap = useMemo(() => new Map(visibleCourses.map((c) => [c.id, c])), [visibleCourses]);
  const activeDecks = useMemo(
    () =>
      data.decks.filter(
        (d) =>
          !d.archived &&
          courseMap.has(d.courseId) &&
          (!courseId || d.courseId === courseId),
      ),
    [data.decks, courseMap, courseId],
  );

  const now = Date.now();
  const allEntries = useMemo(() => {
    const out: { deck: Deck; course: Course; card: Card; frontText: string; backText: string }[] = [];
    for (const d of activeDecks) {
      if (deckId && d.id !== deckId) continue;
      const c = courseMap.get(d.courseId);
      if (!c) continue;
      for (const card of d.cards) {
        out.push({
          deck: d,
          course: c,
          card,
          frontText: cleanCardText(card.front),
          backText: cleanCardText(card.back),
        });
      }
    }
    return out;
  }, [activeDecks, courseMap, deckId]);

  const tags = useMemo(() => allTags(allEntries.map((e) => e.card)), [allEntries]);
  const filteredTags = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    return q ? tags.filter((t) => t.toLowerCase().includes(q)) : tags.slice(0, 24);
  }, [tags, tagSearch]);

  const counts = useMemo(() => {
    let due = 0;
    let leech = 0;
    let marked = 0;
    let suspended = 0;
    let fresh = 0;
    for (const e of allEntries) {
      if (e.card.suspended) suspended++;
      else {
        if (!e.card.srs.last) fresh++;
        else if (e.card.srs.due <= now) due++;
      }
      if (isLeech(e.card)) leech++;
      if (e.card.marked) marked++;
    }
    return { all: allEntries.length, due, leech, marked, suspended, new: fresh };
  }, [allEntries, now]);

  const matched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter(({ deck, course, card, frontText, backText }) => {
      if (filter === 'due' && (card.suspended || !card.srs.last || card.srs.due > now)) return false;
      if (filter === 'leech' && !isLeech(card)) return false;
      if (filter === 'marked' && !card.marked) return false;
      if (filter === 'suspended' && !card.suspended) return false;
      if (filter === 'new' && (card.suspended || !!card.srs.last)) return false;
      if (tag && !hasTag(card, tag)) return false;
      if (q) {
        const hay = `${frontText} ${backText} ${card.hint ?? ''} ${(card.tags ?? []).join(' ')} ${deck.name} ${course.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allEntries, filter, tag, query, now]);

  const playable = useMemo(
    () => (filter === 'suspended' ? matched : matched.filter((m) => !m.card.suspended)),
    [matched, filter],
  );

  const openEditor = (deck: Deck, card: Card) => {
    setEditing({ deckId: deck.id, card });
    setEFront(card.front);
    setEBack(card.back);
    setEHint(card.hint ?? '');
    setETags((card.tags ?? []).join(', '));
    setESuspended(!!card.suspended);
    setEMarked(!!card.marked);
  };

  const saveEditor = () => {
    if (!editing || !eFront.trim()) return;
    const nextTags = eTags
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    updateCard(editing.deckId, editing.card.id, {
      front: eFront.trim(),
      back: eBack.trim(),
      hint: eHint.trim() || undefined,
      tags: nextTags.length ? nextTags : undefined,
      suspended: eSuspended || undefined,
      marked: eMarked || undefined,
    });
    notify('Karte aktualisiert');
    setEditing(null);
  };

  return (
    <section className="panel" aria-label="Alle Karten durchsuchen">
      <div className="panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2>
            Alle Karten <span className="count-badge">{matched.length}</span>
          </h2>
          <p className="muted small">
            Finde, korrigiere oder übe Karten über alle Fächer hinweg – inklusive Problemkarten, Pausierte und Tags.
          </p>
        </div>
        {playable.length > 0 && (
          <button
            type="button"
            className="btn primary sm"
            onClick={() =>
              onStudy(
                filter === 'leech'
                  ? 'Problemkarten üben'
                  : filter === 'marked'
                    ? 'Markierte Karten'
                    : tag
                      ? `Karten mit #${tag}`
                      : 'Gefilterte Karten',
                playable.slice(0, 100).map((m) => ({ deckId: m.deck.id, cardId: m.card.id })),
              )
            }
          >
            <IconPlay size={13} /> Übungsrunde starten ({Math.min(100, playable.length)})
          </button>
        )}
      </div>

      <div className="row-gap" style={{ flexWrap: 'wrap', marginBottom: 10 }}>
        <div className="search grow" style={{ minWidth: 200 }}>
          <IconSearch size={14} />
          <input
            type="search"
            placeholder="Frage, Antwort, Tag, Deck oder Fach suchen …"
            value={query}
            onChange={(e) => (setQuery(e.target.value), setShownLimit(60))}
            aria-label="Alle Karten durchsuchen"
          />
        </div>
        <select
          className="input sm"
          style={{ width: 'auto', minWidth: 150 }}
          aria-label="Nach Fach filtern"
          value={courseId}
          onChange={(e) => (setCourseId(e.target.value), setDeckId(''), setShownLimit(60))}
        >
          <option value="">Alle Fächer</option>
          {visibleCourses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="input sm"
          style={{ width: 'auto', minWidth: 150 }}
          aria-label="Nach Deck filtern"
          value={deckId}
          onChange={(e) => (setDeckId(e.target.value), setShownLimit(60))}
        >
          <option value="">Alle Decks</option>
          {activeDecks.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div className="chips" style={{ marginBottom: 10 }}>
        {(
          [
            ['all', `Alle (${counts.all})`],
            ['due', `Fällig (${counts.due})`],
            ['leech', `Problemkarten (${counts.leech})`],
            ['marked', `Markiert (${counts.marked})`],
            ['suspended', `Pausiert (${counts.suspended})`],
            ['new', `Neu (${counts.new})`],
          ] as [GlobalCardFilter, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`chip sm${filter === id ? ' on' : ''}`}
            onClick={() => (setFilter(id), setShownLimit(60))}
          >
            {label}
          </button>
        ))}
      </div>

      {tags.length > 0 && (
        <div className="row-gap" style={{ flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
          {tags.length > 12 && (
            <input
              type="search"
              className="input sm"
              style={{ width: 160 }}
              placeholder="Tag filtern …"
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              aria-label="Tags durchsuchen"
            />
          )}
          {tag && (
            <button type="button" className="tag on" onClick={() => setTag('')}>
              #{tag} ×
            </button>
          )}
          {filteredTags
            .filter((t) => t !== tag)
            .slice(0, 20)
            .map((t) => (
              <button key={t} type="button" className="tag" onClick={() => (setTag(t), setShownLimit(60))}>
                #{t}
              </button>
            ))}
        </div>
      )}

      {matched.length === 0 ? (
        <EmptyState
          icon={<IconCards size={24} />}
          title="Keine passenden Karten gefunden"
          text="Passe Suche oder Filter an – oder erstelle neue Karten in einem deiner Fächer."
        />
      ) : (
        <div className="stack" style={{ gap: 8 }}>
          {matched.slice(0, shownLimit).map(({ deck, course, card, frontText, backText }) => (
            <div
              key={`${deck.id}-${card.id}`}
              className="row-gap between"
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--r-md, 12px)',
                border: '1px solid var(--line)',
                background: 'var(--surface)',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div className="grow min0" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div className="row-gap" style={{ flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <Link to={deckUrl(data, deck, 'cards')} className="small muted" style={{ fontWeight: 600 }}>
                    {course.name} › {deck.name}
                  </Link>
                  {isLeech(card) && <span className="badge warn">Problemkarte</span>}
                  {card.suspended && <span className="badge">Pausiert</span>}
                  {card.marked && <span className="pill">★ Markiert</span>}
                  {(card.tags ?? []).slice(0, 3).map((tg) => (
                    <button key={tg} type="button" className="tag" onClick={() => setTag(tg)}>
                      #{tg}
                    </button>
                  ))}
                </div>
                <b style={{ fontSize: 14, lineHeight: 1.35 }}>{frontText.slice(0, 180) || '(Ohne Vorderseite)'}</b>
                {backText && (
                  <span className="muted small" style={{ lineHeight: 1.35 }}>
                    {backText.slice(0, 200)}
                    {backText.length > 200 ? '…' : ''}
                  </span>
                )}
              </div>
              <div className="row-gap" style={{ flexShrink: 0 }}>
                <button
                  type="button"
                  className="icon-btn sm"
                  title={card.suspended ? 'Karte wieder aktivieren' : 'Karte pausieren'}
                  aria-label={card.suspended ? 'Aktivieren' : 'Pausieren'}
                  onClick={() => {
                    updateCard(deck.id, card.id, { suspended: !card.suspended || undefined });
                    notify(card.suspended ? 'Karte wieder aktiviert' : 'Karte pausiert');
                  }}
                >
                  {card.suspended ? <IconPlay size={13} /> : <IconPause size={13} />}
                </button>
                <button
                  type="button"
                  className="icon-btn sm"
                  title="Karte direkt bearbeiten"
                  aria-label="Karte bearbeiten"
                  onClick={() => openEditor(deck, card)}
                >
                  <IconEdit size={13} />
                </button>
              </div>
            </div>
          ))}
          {matched.length > shownLimit && (
            <button
              type="button"
              className="btn outline sm"
              style={{ alignSelf: 'center', marginTop: 4 }}
              onClick={() => setShownLimit((n) => n + 60)}
            >
              Weitere anzeigen ({matched.length - shownLimit} übrig)
            </button>
          )}
        </div>
      )}

      {editing && (
        <Modal
          title="Karte bearbeiten"
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className="btn ghost" onClick={() => setEditing(null)}>
                Abbrechen
              </button>
              <button type="button" className="btn primary" disabled={!eFront.trim()} onClick={saveEditor}>
                <IconCheck size={14} /> Speichern
              </button>
            </>
          }
        >
          <div className="stack" style={{ gap: 10 }}>
            <label className="stack" style={{ gap: 4 }}>
              <span className="small muted">Vorderseite</span>
              <textarea className="input" rows={3} value={eFront} onChange={(e) => setEFront(e.target.value)} />
            </label>
            <label className="stack" style={{ gap: 4 }}>
              <span className="small muted">Rückseite</span>
              <textarea className="input" rows={4} value={eBack} onChange={(e) => setEBack(e.target.value)} />
            </label>
            <label className="stack" style={{ gap: 4 }}>
              <span className="small muted">Hinweis / Eselsbrücke (optional)</span>
              <input className="input" value={eHint} onChange={(e) => setEHint(e.target.value)} />
            </label>
            <label className="stack" style={{ gap: 4 }}>
              <span className="small muted">Tags (kommagetrennt)</span>
              <input className="input" placeholder="z. B. klausur, kapitel-2" value={eTags} onChange={(e) => setETags(e.target.value)} />
            </label>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <label className="check-row small">
                <input type="checkbox" checked={eMarked} onChange={(e) => setEMarked(e.target.checked)} />
                <span>Markiert ★</span>
              </label>
              <label className="check-row small">
                <input type="checkbox" checked={eSuspended} onChange={(e) => setESuspended(e.target.checked)} />
                <span>Pausiert</span>
              </label>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
