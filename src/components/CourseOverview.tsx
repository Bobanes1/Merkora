import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { unifiedCourseMaterials } from '../lib/courseDocs';
import { countdownText, examCovers, upcomingExams } from '../lib/exams';
import { createTaskHomework, cycleHomeworkStatus, formatDueLabel, sortHomeworkDocs, type HomeworkDoc } from '../lib/homework';
import { useT } from '../lib/i18n';
import { atRiskCardIds, buildCourseGraph } from '../lib/knowledgeGraph';
import { DOMAIN_LABEL } from '../lib/practice';
import { allAcross, dueAcross } from '../lib/sessions';
import { nextLesson, skillProgress } from '../lib/skills';
import { deckUrl, dueCards, newCardsLeft, useData, type Course, type Deck } from '../lib/store';
import { masteryPercent } from '../lib/stats';
import { useHomeworkDocs } from '../lib/useHomework';
import { dayKey } from '../lib/util';
import { type QuickLink } from '../lib/quickLinks';
import { DatePicker } from './DatePicker';
import {
  IconCalendar,
  IconCards,
  IconChevron,
  IconDoc,
  IconEdit,
  IconFolder,
  IconGlobe,
  IconNote,
  IconPlay,
  IconPlus,
  IconPopout,
  IconPractice,
  IconSparkle,
  IconTarget,
} from './Icons';
import { openQuickLink, QuickLinkDialog, QuickLinkIcon } from './QuickLinks';
import type { SessionItem } from './StudySession';

export type CourseTab = 'overview' | 'cards' | 'notes' | 'homework' | 'skills' | 'docs' | 'graph';

const KIND_LABEL: Record<HomeworkDoc['kind'], string> = {
  task: 'Aufgabe',
  pdf: 'PDF',
  image: 'Bild',
  docx: 'DOCX',
  text: 'Blatt',
};

type Props = {
  course: Course;
  decks: Deck[];
  onOpenTab: (tab: CourseTab, extra?: { deckId?: string; docId?: string; gapHunt?: boolean }) => void;
  onStudy: (title: string, items: SessionItem[]) => void;
  onNewDeck: () => void;
  onCreateAi: () => void;
  onStartSkill: () => void;
};

/**
 * Clean, duplicate-free 2×2 Bento overview for a subject/module:
 * Flashcards, Homework, Skills, and Notes & Materials.
 */
export function CourseOverview({ course, decks, onOpenTab, onStudy, onNewDeck, onCreateAi, onStartSkill }: Props) {
  const data = useData();
  const { l } = useT();
  const { docs: hwDocs, persist: persistHw } = useHomeworkDocs();
  const [hwTitle, setHwTitle] = useState('');
  const [hwDue, setHwDue] = useState('');
  const [linkDialog, setLinkDialog] = useState<null | { link?: QuickLink }>(null);
  const [now] = useState(() => Date.now());
  const courseLinks = (data.quickLinks ?? []).filter((ql) => ql.courseId === course.id);
  const courseGraph = useMemo(() => buildCourseGraph(data, course.id, now), [data, course.id, now]);
  const atRiskCards = useMemo(() => atRiskCardIds(courseGraph, 65), [courseGraph]);
  const courseExams = useMemo(
    () =>
      upcomingExams(data, now)
        .filter((e) => e.courseIds?.includes(course.id) || decks.some((d) => examCovers(e, d)))
        .slice(0, 3),
    [data, course.id, decks, now],
  );

  const today = dayKey(Date.now());
  const courseHw = sortHomeworkDocs(
    hwDocs.filter((h) => h.courseId === course.id),
    today,
  );
  const openHw = courseHw.filter((h) => h.status !== 'done');
  const doneHwCount = courseHw.length - openHw.length;

  const linkedSkills = (data.skills ?? []).filter((s) => s.courseId === course.id);
  const courseNotes = [...(data.courseNotes ?? [])]
    .filter((n) => n.courseId === course.id)
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const materials = unifiedCourseMaterials(course, data.decks);

  const handleQuickHomework = (e: FormEvent) => {
    e.preventDefault();
    const clean = hwTitle.trim();
    if (!clean) return;
    const item = createTaskHomework({
      title: clean,
      courseId: course.id,
      dueDate: hwDue || undefined,
    });
    persistHw((list) => [item, ...list]);
    setHwTitle('');
    setHwDue('');
  };

  const toggleHw = (hw: HomeworkDoc) => {
    const next = cycleHomeworkStatus(hw.status);
    persistHw((list) => list.map((d) => (d.id === hw.id ? { ...d, status: next, updatedAt: Date.now() } : d)));
  };

  return (
    <div className="course-hub">
      {(decks.length > 0 || courseExams.length > 0) && (
        <div
          className="row-gap"
          style={{ flexWrap: 'wrap', alignItems: 'center', marginBottom: 12, gap: 8 }}
          aria-label={l('Vergessens-Radar & Prüfungen', 'Forgetting Radar & Exams', 'Radar & Examens')}
        >
          {decks.length > 0 && (
            <button
              type="button"
              className={`chip sm${atRiskCards.length > 0 ? ' on' : ''}`}
              title={l('Kurs-Graph direkt im Lücken-Jagd-Modus öffnen', 'Open Course Graph directly in Gap-Hunt mode', 'Ouvrir le graphe en mode Chasse aux lacunes')}
              onClick={() => onOpenTab('graph', { gapHunt: true })}
            >
              <IconTarget size={13} />{' '}
              {atRiskCards.length > 0
                ? l(
                    `Vergessens-Radar: ${atRiskCards.length} gefährdete ${atRiskCards.length === 1 ? 'Karte' : 'Karten'} · Lücken-Jagd`,
                    `Forgetting Radar: ${atRiskCards.length} at-risk ${atRiskCards.length === 1 ? 'card' : 'cards'} · Gap-Hunt`,
                    `Radar : ${atRiskCards.length} cartes à risque · Lacunes`,
                  )
                : l(
                    `Vergessens-Radar: Stabil (${courseGraph.avgRetention} %)`,
                    `Forgetting Radar: Stable (${courseGraph.avgRetention}%)`,
                    `Radar : Stable (${courseGraph.avgRetention} %)`,
                  )}
            </button>
          )}
          {courseExams.map((ex) => (
            <Link
              key={ex.id}
              to={`/planner?tab=calendar&exam=${encodeURIComponent(ex.id)}`}
              className="exam-chip small"
              title={`${ex.title} (${ex.date})`}
            >
              <IconCalendar size={12} /> {ex.title} · {countdownText(ex)}
            </Link>
          ))}
        </div>
      )}
      <div className="course-hub-grid">
        {/* Card 1: Karteikarten */}
        <section className="panel course-hub-col mode-cards" aria-label={l('Karteikarten', 'Flashcards', 'Cartes')}>
          <div className="course-hub-head">
            <div className="course-hub-title">
              <span className="course-hub-ico" aria-hidden="true">
                <IconCards size={16} />
              </span>
              <h2>{l('Karteikarten', 'Flashcards', 'Cartes')}</h2>
              <span className="count-badge">{decks.length}</span>
            </div>
            <button type="button" className="btn ghost sm" onClick={() => onOpenTab('cards')}>
              {l('Alle', 'All', 'Tout')} <IconChevron size={13} />
            </button>
          </div>

          {decks.length > 0 ? (
            <ul className="course-hub-list">
              {decks.slice(0, 5).map((d) => {
                const n = dueCards(d).length;
                const dPct = masteryPercent(d.cards);
                const dItems = dueAcross([d], (x) => newCardsLeft(x as Deck));
                return (
                  <li key={d.id} className="course-hub-item">
                    <Link to={deckUrl(data, d)} className="course-hub-item-main">
                      <span className="course-hub-item-name">{d.name}</span>
                      <small className="muted">
                        {d.cards.length} {d.cards.length === 1 ? l('Karte', 'card', 'carte') : l('Karten', 'cards', 'cartes')} · {dPct} %
                      </small>
                    </Link>
                    {n > 0 && <span className="pill-count">{n}</span>}
                    {d.cards.length > 0 && (
                      <button
                        type="button"
                        className="icon-btn sm"
                        title={l(`„${d.name}“ direkt lernen`, `Study “${d.name}”`, `Réviser « ${d.name} »`)}
                        aria-label={l(`„${d.name}“ lernen`, `Study “${d.name}”`, `Réviser « ${d.name} »`)}
                        onClick={() => onStudy(d.name, dItems.length ? dItems : allAcross([d]))}
                      >
                        <IconPlay size={13} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <>
              <p className="muted small course-hub-empty">
                {l('Noch kein Kartendeck in diesem Fach.', 'No flashcard decks in this course yet.', 'Aucun paquet dans ce cours.')}
              </p>
              <div className="course-hub-actions">
                <button type="button" className="btn outline sm" onClick={onNewDeck}>
                  <IconPlus size={14} /> {l('Neues Deck', 'New deck', 'Nouveau paquet')}
                </button>
                <button type="button" className="btn ghost sm" onClick={onCreateAi}>
                  <IconSparkle size={14} /> {l('Mit KI', 'With AI', 'Avec IA')}
                </button>
              </div>
            </>
          )}
        </section>

        {/* Card 2: Hausaufgaben */}
        <section className="panel course-hub-col mode-plan" aria-label={l('Hausaufgaben', 'Homework', 'Devoirs')}>
          <div className="course-hub-head">
            <div className="course-hub-title">
              <span className="course-hub-ico" aria-hidden="true">
                <IconDoc size={16} />
              </span>
              <h2>{l('Hausaufgaben', 'Homework', 'Devoirs')}</h2>
              <span className="count-badge">{openHw.length}</span>
            </div>
            <button type="button" className="btn ghost sm" onClick={() => onOpenTab('homework')}>
              {l('Alle', 'All', 'Tout')} <IconChevron size={13} />
            </button>
          </div>

          <form className="course-hub-hw-add" onSubmit={handleQuickHomework}>
            <input
              type="text"
              className="input sm grow"
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
              placeholder={l('Neue Hausaufgabe …', 'New homework …', 'Nouveau devoir …')}
              aria-label={l('Neue Hausaufgabe schnell erfassen', 'Quick-add homework', 'Ajouter un devoir')}
            />
            <DatePicker
              value={hwDue}
              placeholder={l('Fällig', 'Due', 'Échéance')}
              compact
              className="course-hub-date"
              ariaLabel={l('Abgabedatum (optional)', 'Due date (optional)', 'Date limite')}
              title={l('Abgabedatum (optional)', 'Due date (optional)', 'Date limite')}
              onChange={setHwDue}
            />
            <button type="submit" className="btn primary sm" disabled={!hwTitle.trim()} aria-label={l('Hausaufgabe hinzufügen', 'Add homework', 'Ajouter')}>
              <IconPlus size={14} />
            </button>
          </form>

          {openHw.length > 0 ? (
            <ul className="course-hub-list">
              {openHw.slice(0, 5).map((hw) => {
                const due = formatDueLabel(hw.dueDate, today);
                return (
                  <li key={hw.id} className="course-hub-item">
                    <button
                      type="button"
                      className={`chw-check status-${hw.status}`}
                      title={l('Status wechseln', 'Toggle status', 'Changer le statut')}
                      aria-label={l(`Status von „${hw.title}“ ändern`, `Toggle “${hw.title}”`, `Changer « ${hw.title} »`)}
                      onClick={() => toggleHw(hw)}
                    >
                      {hw.status === 'progress' ? <span className="chw-dot" /> : null}
                    </button>
                    <button
                      type="button"
                      className="course-hub-item-main"
                      onClick={() => onOpenTab('homework', { docId: hw.id })}
                    >
                      <span className="course-hub-item-name">{hw.title}</span>
                      <span className="course-hub-hw-meta">
                        {hw.kind !== 'task' && <span className={`hw-kind kind-${hw.kind}`}>{KIND_LABEL[hw.kind]}</span>}
                        {due && <span className={`hw-due-pill tone-${due.tone}`}>{due.text}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="muted small course-hub-empty">
              {doneHwCount > 0
                ? l(`Alle ${doneHwCount} Hausaufgaben in diesem Fach erledigt!`, `All ${doneHwCount} assignments completed!`, `Tous les ${doneHwCount} devoirs terminés !`)
                : l('Keine offenen Aufgaben – oben direkt eintragen.', 'No open assignments – add one above.', 'Aucun devoir en cours – ajoutez-en un ci-dessus.')}
            </p>
          )}
        </section>

        {/* Card 3: Skills */}
        <section className="panel course-hub-col mode-practice" aria-label="Skills">
          <div className="course-hub-head">
            <div className="course-hub-title">
              <span className="course-hub-ico" aria-hidden="true">
                <IconPractice size={16} />
              </span>
              <h2>Skills</h2>
              <span className="count-badge">{linkedSkills.length}</span>
            </div>
            <button type="button" className="btn ghost sm" onClick={() => onOpenTab('skills')}>
              {l('Alle', 'All', 'Tout')} <IconChevron size={13} />
            </button>
          </div>

          {linkedSkills.length > 0 ? (
            <ul className="course-hub-list">
              {linkedSkills.slice(0, 5).map((s) => {
                const p = skillProgress(s);
                const nxt = nextLesson(s);
                return (
                  <li key={s.id} className="course-hub-item">
                    <Link to={`/skills/${s.id}`} className="course-hub-item-main">
                      <span className="course-hub-skill-top">
                        <span className={`badge ${s.domain}`} data-domain={s.domain}>
                          {DOMAIN_LABEL[s.domain]}
                        </span>
                        <span className="course-hub-item-name">{s.title}</span>
                      </span>
                      <small className="muted">
                        {s.status === 'planning'
                          ? l('Wird geplant …', 'Planning …', 'Planification …')
                          : `${p.done}/${p.total} ${l('Lektionen', 'lessons', 'leçons')}${nxt ? ` · ${nxt.lesson.title}` : ` · ${l('Fertig', 'Done', 'Terminé')}`}`}
                      </small>
                      {s.status === 'active' && p.total > 0 && (
                        <span className="bar mini" aria-hidden="true">
                          <i style={{ width: `${Math.round(p.share * 100)}%` }} />
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <>
              <p className="muted small course-hub-empty">
                {l('Noch kein Skill verknüpft. Starte einen interaktiven Lernpfad aus deinen Unterlagen.', 'No linked skills yet. Start an interactive learning path from your materials.', 'Aucune compétence liée. Lancez un parcours interactif.')}
              </p>
              <div className="course-hub-actions">
                <button type="button" className="btn outline sm" onClick={onStartSkill}>
                  <IconSparkle size={14} /> {l('Neuen Skill starten', 'Start new skill', 'Nouvelle compétence')}
                </button>
              </div>
            </>
          )}
        </section>

        {/* Card 4: Notizen & Material */}
        <section className="panel course-hub-col" aria-label={l('Notizen & Material', 'Notes & Materials', 'Notes & Supports')}>
          <div className="course-hub-head">
            <div className="course-hub-title">
              <span className="course-hub-ico" aria-hidden="true">
                <IconFolder size={16} />
              </span>
              <h2>{l('Notizen & Material', 'Notes & Materials', 'Notes & Supports')}</h2>
              <span className="count-badge">{courseNotes.length + materials.length}</span>
            </div>
            <div className="course-hub-head-acts">
              <button type="button" className="btn ghost sm" onClick={() => onOpenTab('notes')}>
                {l('Notizen', 'Notes', 'Notes')}
              </button>
              <button type="button" className="btn ghost sm" onClick={() => onOpenTab('docs')}>
                {l('Material', 'Materials', 'Supports')} <IconChevron size={13} />
              </button>
            </div>
          </div>

          {courseNotes.length > 0 || materials.length > 0 ? (
            <ul className="course-hub-list">
              {courseNotes.slice(0, 3).map((n) => (
                <li key={`note-${n.id}`} className="course-hub-item">
                  <button type="button" className="course-hub-item-main" onClick={() => onOpenTab('notes')}>
                    <span className="course-hub-item-name">{n.title || l('Ohne Titel', 'Untitled note', 'Sans titre')}</span>
                    <small className="muted">
                      {n.mode === 'cornell' ? 'Cornell' : l('Notiz', 'Note', 'Note')}
                    </small>
                  </button>
                </li>
              ))}
              {materials.slice(0, Math.max(2, 5 - Math.min(3, courseNotes.length))).map((m) => (
                <li key={m.key} className="course-hub-item">
                  <button type="button" className="course-hub-item-main" onClick={() => onOpenTab('docs')}>
                    <span className="course-hub-item-name">{m.name}</span>
                    <small className="muted">
                      {m.name.includes('.') ? m.name.split('.').pop()!.toUpperCase() : m.isFile ? l('Datei', 'File', 'Fichier') : l('Material', 'Material', 'Support')}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="muted small course-hub-empty">
                {l('PDFs, Skripte & Cornell-Notizen zentral für Karten und Skills ablegen.', 'Store PDFs, slides and notes in one place for flashcards & skills.', 'Centralisez PDF, supports et notes pour vos cartes.')}
              </p>
              <div className="course-hub-actions">
                <button type="button" className="btn outline sm" onClick={() => onOpenTab('notes')}>
                  <IconNote size={14} /> {l('Notiz', 'Note', 'Note')}
                </button>
                <button type="button" className="btn ghost sm" onClick={() => onOpenTab('docs')}>
                  <IconFolder size={14} /> {l('Material', 'Materials', 'Supports')}
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      {courseLinks.length > 0 ? (
        <div className="course-links-bar" aria-label={l('Kurs-Links', 'Course links', 'Liens du cours')}>
          <span className="course-links-label">
            <IconGlobe size={14} /> {l('Kurs-Links', 'Course links', 'Liens du cours')}
          </span>
          {courseLinks.map((ql) => (
            <div key={ql.id} className="course-link-chip" style={{ '--ql-c': `var(--c${ql.color ?? 1})` } as React.CSSProperties}>
              <button
                type="button"
                className="course-link-open"
                title={ql.url}
                onClick={() => void openQuickLink(ql)}
              >
                <QuickLinkIcon link={ql} size={16} />
                <span>{ql.title}</span>
                <IconPopout size={11} className="course-link-ext" />
              </button>
              <button
                type="button"
                className="course-link-edit"
                aria-label={l(`${ql.title} bearbeiten`, `Edit ${ql.title}`, `Modifier ${ql.title}`)}
                onClick={() => setLinkDialog({ link: ql })}
              >
                <IconEdit size={12} />
              </button>
            </div>
          ))}
          <button type="button" className="btn ghost sm" onClick={() => setLinkDialog({})}>
            <IconPlus size={13} /> {l('Link', 'Link', 'Lien')}
          </button>
        </div>
      ) : (
        <div className="course-links-bar is-empty">
          <button type="button" className="btn ghost sm" onClick={() => setLinkDialog({})}>
            <IconGlobe size={14} />{' '}
            {l(
              'Website für dieses Fach verknüpfen (z. B. Moodle, Skript-Portal)',
              'Link a website to this course (e.g. Moodle, portal)',
              'Associer un site à ce cours (ex. Moodle)',
            )}
          </button>
        </div>
      )}

      {linkDialog && (
        <QuickLinkDialog
          initial={linkDialog.link}
          defaultCourseId={course.id}
          defaultPin={false}
          onClose={() => setLinkDialog(null)}
        />
      )}
    </div>
  );
}
