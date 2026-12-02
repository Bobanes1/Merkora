import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { unifiedCourseMaterials } from '../lib/courseDocs';
import { estimateStudyMinutes, formatEstMinutes } from '../lib/deckTools';
import { countdownText, examCovers, upcomingExams } from '../lib/exams';
import { createTaskHomework, cycleHomeworkStatus, formatDueLabel, sortHomeworkDocs, type HomeworkDoc } from '../lib/homework';
import { DOMAIN_LABEL } from '../lib/practice';
import { allAcross, dueAcross } from '../lib/sessions';
import { nextLesson, skillProgress } from '../lib/skills';
import { dueCards, newCardsLeft, useData, type Course, type Deck } from '../lib/store';
import { masteryPercent } from '../lib/stats';
import { useHomeworkDocs } from '../lib/useHomework';
import { dayKey } from '../lib/util';
import {
  IconCalendar,
  IconCards,
  IconChevron,
  IconDoc,
  IconFolder,
  IconMindmap,
  IconPlay,
  IconPlus,
  IconPractice,
  IconSparkle,
} from './Icons';
import { Mastery } from './Mastery';
import type { SessionItem } from './StudySession';

export type CourseTab = 'overview' | 'cards' | 'homework' | 'skills' | 'docs' | 'graph';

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
  onOpenTab: (tab: CourseTab, extra?: { deckId?: string; docId?: string }) => void;
  onStudy: (title: string, items: SessionItem[]) => void;
  onNewDeck: () => void;
  onCreateAi: () => void;
  onStartSkill: () => void;
  onNewExam: () => void;
};

/**
 * Full-width Fach/Modul hub overview combining Karteikarten, Hausaufgaben, and Skills
 * alongside Material & Prüfung quick-links.
 */
export function CourseOverview({ course, decks, onOpenTab, onStudy, onNewDeck, onCreateAi, onStartSkill, onNewExam }: Props) {
  const data = useData();
  const { docs: hwDocs, persist: persistHw } = useHomeworkDocs();
  const [hwTitle, setHwTitle] = useState('');
  const [hwDue, setHwDue] = useState('');

  const today = dayKey(Date.now());
  const allCards = decks.flatMap((d) => d.cards);
  const pct = masteryPercent(allCards);
  const dueCount = decks.reduce((n, d) => n + dueCards(d).length, 0);
  const dueEst = formatEstMinutes(estimateStudyMinutes(dueCount, data.reviews));
  const courseStudyItems = dueAcross(decks, (d) => newCardsLeft(d as Deck));

  const courseHw = sortHomeworkDocs(
    hwDocs.filter((h) => h.courseId === course.id),
    today,
  );
  const openHw = courseHw.filter((h) => h.status !== 'done');
  const doneHwCount = courseHw.length - openHw.length;

  const linkedSkills = (data.skills ?? []).filter((s) => s.courseId === course.id);
  const materials = unifiedCourseMaterials(course, data.decks);
  const exam = upcomingExams(data).find((e) => decks.some((d) => examCovers(e, d)));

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
      <div className="course-hub-grid">
        {/* Column 1: Karteikarten */}
        <section className="panel course-hub-col mode-cards" aria-label="Karteikarten">
          <div className="course-hub-head">
            <div className="course-hub-title">
              <span className="course-hub-ico" aria-hidden="true">
                <IconCards size={16} />
              </span>
              <h2>Karteikarten</h2>
              <span className="count-badge">{decks.length}</span>
            </div>
            <button type="button" className="btn ghost sm" onClick={() => onOpenTab('cards')}>
              Alle <IconChevron size={13} />
            </button>
          </div>

          <div className="course-hub-summary">
            <Mastery pct={pct} size={42} />
            <div className="grow">
              <b>{dueCount > 0 ? `${dueCount} heute fällig` : allCards.length ? 'Alles gelernt' : 'Noch keine Karten'}</b>
              <small className="muted">
                {allCards.length} Karten{dueEst && dueCount > 0 ? ` · ${dueEst}` : ` · ${pct} % Beherrschung`}
              </small>
            </div>
            {allCards.length > 0 && (
              <button
                type="button"
                className="btn primary sm"
                onClick={() =>
                  onStudy(
                    `Fach: ${course.name}`,
                    courseStudyItems.length ? courseStudyItems : allAcross(decks),
                  )
                }
              >
                <IconPlay size={12} /> {courseStudyItems.length ? 'Lernen' : 'Üben'}
              </button>
            )}
          </div>

          {decks.length > 0 ? (
            <ul className="course-hub-list">
              {decks.slice(0, 4).map((d) => {
                const n = dueCards(d).length;
                const dItems = dueAcross([d], (x) => newCardsLeft(x as Deck));
                return (
                  <li key={d.id} className="course-hub-item">
                    <button
                      type="button"
                      className="course-hub-item-main"
                      onClick={() => onOpenTab('cards', { deckId: d.id })}
                    >
                      <span className="course-hub-item-name">{d.name}</span>
                      <small className="muted">
                        {d.cards.length} {d.cards.length === 1 ? 'Karte' : 'Karten'}
                      </small>
                    </button>
                    {n > 0 && <span className="pill-count">{n}</span>}
                    {d.cards.length > 0 && (
                      <button
                        type="button"
                        className="icon-btn sm"
                        title={`„${d.name}“ direkt lernen`}
                        aria-label={`„${d.name}“ lernen`}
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
            <p className="muted small course-hub-empty">
              Noch kein Kartendeck in diesem Fach – erstelle ein Deck manuell oder direkt per KI aus deinen Unterlagen.
            </p>
          )}

          <div className="course-hub-actions">
            <button type="button" className="btn outline sm" onClick={onNewDeck}>
              <IconPlus size={14} /> Neues Deck
            </button>
            <button type="button" className="btn ghost sm" onClick={onCreateAi}>
              <IconSparkle size={14} /> Mit KI
            </button>
          </div>
        </section>

        {/* Column 2: Hausaufgaben */}
        <section className="panel course-hub-col mode-plan" aria-label="Hausaufgaben">
          <div className="course-hub-head">
            <div className="course-hub-title">
              <span className="course-hub-ico" aria-hidden="true">
                <IconDoc size={16} />
              </span>
              <h2>Hausaufgaben</h2>
              <span className="count-badge">{openHw.length}</span>
            </div>
            <button type="button" className="btn ghost sm" onClick={() => onOpenTab('homework')}>
              Studio <IconChevron size={13} />
            </button>
          </div>

          <form className="course-hub-hw-add" onSubmit={handleQuickHomework}>
            <input
              type="text"
              className="input sm grow"
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
              placeholder="Neue Hausaufgabe …"
              aria-label="Neue Hausaufgabe schnell erfassen"
            />
            <input
              type="date"
              className="input sm course-hub-date"
              value={hwDue}
              onChange={(e) => setHwDue(e.target.value)}
              aria-label="Abgabedatum (optional)"
              title="Abgabedatum (optional)"
            />
            <button type="submit" className="btn primary sm" disabled={!hwTitle.trim()} aria-label="Hausaufgabe hinzufügen">
              <IconPlus size={14} />
            </button>
          </form>

          {openHw.length > 0 ? (
            <ul className="course-hub-list">
              {openHw.slice(0, 4).map((hw) => {
                const due = formatDueLabel(hw.dueDate, today);
                return (
                  <li key={hw.id} className="course-hub-item">
                    <button
                      type="button"
                      className={`chw-check status-${hw.status}`}
                      title="Status wechseln"
                      aria-label={`Status von „${hw.title}“ ändern`}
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
                ? `Alle ${doneHwCount} Hausaufgaben in diesem Fach erledigt!`
                : 'Keine offenen Hausaufgaben – trage oben eine Aufgabe ein oder öffne das Studio für Arbeitsblätter.'}
            </p>
          )}

          <div className="course-hub-actions">
            <button type="button" className="btn outline sm" onClick={() => onOpenTab('homework')}>
              <IconDoc size={14} /> Arbeitsblatt / Studio öffnen
            </button>
          </div>
        </section>

        {/* Column 3: Skills */}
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
              Verwalten <IconChevron size={13} />
            </button>
          </div>

          {linkedSkills.length > 0 ? (
            <ul className="course-hub-list">
              {linkedSkills.slice(0, 4).map((s) => {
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
                          ? 'Wird geplant …'
                          : `${p.done}/${p.total} Lektionen${nxt ? ` · ${nxt.lesson.title}` : ' · Fertig'}`}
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
            <p className="muted small course-hub-empty">
              Noch kein Skill verknüpft. Starte einen interaktiven Lernpfad – bei Bedarf direkt aus deinen Fach-Unterlagen.
            </p>
          )}

          <div className="course-hub-actions">
            <button type="button" className="btn primary sm" onClick={onStartSkill}>
              <IconSparkle size={14} /> Neuen Skill starten
            </button>
          </div>
        </section>
      </div>

      {/* Material & Prüfung Strip */}
      <div className="course-hub-footer">
        <div className="panel course-hub-strip">
          <div className="course-hub-strip-info">
            <IconFolder size={17} />
            <div>
              <b>Material &amp; Wissens-Graph</b>
              <small className="muted">
                {materials.length > 0
                  ? `${materials.length} ${materials.length === 1 ? 'Unterlage' : 'Unterlagen'} im Fach gespeichert`
                  : 'PDFs, Skripte & Folien zentral für Karten und Skills ablegen'}
              </small>
            </div>
          </div>
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="btn outline sm" onClick={() => onOpenTab('docs')}>
              Material ({materials.length})
            </button>
            <button type="button" className="btn ghost sm" onClick={() => onOpenTab('graph')}>
              <IconMindmap size={14} /> Graph
            </button>
          </div>
        </div>

        <div className="panel course-hub-strip">
          <div className="course-hub-strip-info">
            <IconCalendar size={17} />
            <div>
              <b>Prüfungstermin</b>
              <small className="muted">
                {exam ? `${exam.title} · ${countdownText(exam)}` : 'Noch keine Prüfung für dieses Fach eingetragen'}
              </small>
            </div>
          </div>
          {exam ? (
            <Link to="/tools?tab=exams" className="btn outline sm">
              Im Planer öffnen
            </Link>
          ) : (
            <button type="button" className="btn outline sm" onClick={onNewExam}>
              <IconPlus size={14} /> Prüfung festlegen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
