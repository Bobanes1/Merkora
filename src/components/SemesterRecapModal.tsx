import { useState } from 'react';
import { estimateStudyMinutes, formatEstMinutes } from '../lib/deckTools';
import { effectiveModuleGrade } from '../lib/grades';
import { masteryPercent } from '../lib/stats';
import { levelOf } from '../lib/srs';
import type { Course, CourseArchiveSummary, Data } from '../lib/store';
import { IconTrophy } from './Icons';
import { Modal } from './Modal';

export function buildArchiveSummary(data: Data, course: Course): CourseArchiveSummary {
  const decks = data.decks.filter((d) => d.courseId === course.id);
  const deckIds = new Set(decks.map((d) => d.id));
  const cards = decks.flatMap((d) => d.cards);
  const activeCards = cards.filter((c) => !c.suspended);
  const cardsLearned = activeCards.filter((c) => levelOf(c.srs) !== 'new').length;
  const reviewsCount = data.reviews.filter((r) => deckIds.has(r.deckId)).length;
  const studyMinutes = Math.round(estimateStudyMinutes(reviewsCount, data.reviews));
  const mocksPassed = decks.reduce((a, d) => a + (d.mockHistory ?? []).filter((m) => m.passed).length, 0);
  const matchedGrade = data.grades?.items.find(
    (g) => g.courseId === course.id || g.name.trim().toLowerCase() === course.name.trim().toLowerCase(),
  );
  const linkedGrade = matchedGrade
    ? effectiveModuleGrade(matchedGrade, data.grades?.rounding ?? 'exact')
    : null;
  return {
    archivedAt: Date.now(),
    cardsTotal: activeCards.length,
    cardsLearned,
    mastery: masteryPercent(activeCards),
    studyMinutes,
    mocksPassed,
    grade: linkedGrade,
  };
}

/**
 * Shown when archiving a course (to capture a reflective Semester-Rückblick)
 * OR when inspecting the saved archive summary of an archived course.
 */
export function SemesterRecapModal({
  data,
  course,
  viewOnly = false,
  onConfirm,
  onClose,
}: {
  data: Data;
  course: Course;
  viewOnly?: boolean;
  onConfirm?: (summary: CourseArchiveSummary) => void;
  onClose: () => void;
}) {
  const stats = course.archiveSummary ?? buildArchiveSummary(data, course);
  const [note, setNote] = useState(course.archiveSummary?.note ?? '');

  return (
    <Modal
      title={`Semester-Rückblick: ${course.name}`}
      onClose={onClose}
      footer={
        viewOnly ? (
          <button type="button" className="btn primary" onClick={onClose}>
            Schließen
          </button>
        ) : (
          <>
            <button type="button" className="btn ghost" onClick={onClose}>
              Abbrechen
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                onConfirm?.({ ...stats, note: note.trim() || undefined, archivedAt: Date.now() });
                onClose();
              }}
            >
              Fach ins Semester-Archiv legen
            </button>
          </>
        )
      }
    >
      <div className="recap-grid">
        <div className="recap-kpi">
          <b>{stats.mastery} %</b>
          <small>Beherrschung</small>
        </div>
        <div className="recap-kpi">
          <b>{stats.cardsLearned} / {stats.cardsTotal}</b>
          <small>Karten gelernt</small>
        </div>
        <div className="recap-kpi">
          <b>{stats.studyMinutes > 0 ? formatEstMinutes(stats.studyMinutes) : '—'}</b>
          <small>Lernzeit (ca.)</small>
        </div>
        <div className="recap-kpi">
          <b>{stats.mocksPassed}</b>
          <small>Probeprüfungen bestanden</small>
        </div>
      </div>
      {stats.grade != null && (
        <p className="recap-grade-pill">
          <IconTrophy size={15} /> Eingetragene Note: <b>{stats.grade}</b>
        </p>
      )}
      {viewOnly ? (
        stats.note && (
          <div className="panel soft" style={{ marginTop: 10 }}>
            <small className="muted">Deine Notiz zum Semester</small>
            <p style={{ margin: '4px 0 0' }}>{stats.note}</p>
          </div>
        )
      ) : (
        <div style={{ marginTop: 12 }}>
          <label className="field-label" htmlFor="recap-note">
            Kurzes Fazit für später (optional)
          </label>
          <textarea
            id="recap-note"
            className="input"
            rows={2}
            placeholder="z. B. Prüfung gut gelaufen – Altklausuren waren Gold wert."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      )}
    </Modal>
  );
}
