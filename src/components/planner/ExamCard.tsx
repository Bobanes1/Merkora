import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconChevron, IconEdit, IconPlay, IconTarget, IconTrash } from '../Icons';
import { buildExamAutopilot, countdownText, dailyPlan, examAt, examCards, examDecks, examForecast, forecastText, readiness } from '../../lib/exams';
import { DEFAULT_STORED_GRADES, upsertExamGrade } from '../../lib/grades';
import { useT } from '../../lib/i18n';
import { skillProgress } from '../../lib/skills';
import { deckUrl, setGrades, updateExam, useData, type Exam } from '../../lib/store';
import { notify } from '../../lib/undo';

export function ExamCard({ exam, onEdit, onDelete, onPractice }: { exam: Exam; onEdit: () => void; onDelete: () => void; onPractice: () => void }) {
  const data = useData();
  const { locale } = useT();
  const [open, setOpen] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(false);
  const [gradeVal, setGradeVal] = useState(exam.grade != null ? String(exam.grade) : '');
  const [weightVal, setWeightVal] = useState(exam.gradeWeight ? String(exam.gradeWeight) : '');
  const r = readiness(data, exam);
  const plan = dailyPlan(data, exam);
  const autopilot = buildExamAutopilot(data, exam);
  const forecast = examForecast(examCards(data, exam), data.reviews, examAt(exam));
  const decks = examDecks(data, exam).filter((d) => !d.archived);
  const when = new Date(examAt(exam)).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const whole = (exam.courseIds?.length ?? 0) + (exam.folderIds?.length ?? 0) > 0;
  return (
    <article className={'exam-card' + (open ? ' open' : '')}>
      <div className="exam-date">
        <b>{new Date(examAt(exam)).getDate()}</b>
        <small>{new Date(examAt(exam)).toLocaleDateString(locale, { month: 'short' })}</small>
      </div>
      <div className="grow">
        {/* compact: title, countdown and how ready – a click shows the details */}
        <button type="button" className="exam-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <IconChevron size={14} className="exam-chev" />
          <h3>{exam.title}</h3>
          <span className="pill-count">{countdownText(exam)}</span>
          {(r.total > 0 || autopilot.skillLessonsTotal > 0) && (
            <span className={`exam-ampel ${autopilot.status}`}>{autopilot.statusLabel}</span>
          )}
        </button>
        {(decks.length > 0 || autopilot.skills.length > 0) && (
          <div className="exam-ready">
            <span className="bar">
              <i style={{ width: `${autopilot.percentReady}%` }} />
            </span>
            <small>
              {autopilot.percentReady}% vorbereitet
              {autopilot.skillLessonsOpen > 0 ? ` · ${autopilot.skillLessonsOpen} Skill-Lektionen offen` : ''}
            </small>
          </div>
        )}
        {open && (
          <div className="exam-details">
            <p className="muted small">
              {when}
              {exam.time ? `, ${exam.time} Uhr` : ''}
              {exam.note ? ` · ${exam.note}` : ''}
            </p>
            {(decks.length > 0 || autopilot.skills.length > 0) ? (
              <>
                <p className="small">
                  {decks.length > 0 && (
                    plan.left > 0 ? (
                      <>
                        Heute noch <b>{plan.left} Karten</b> ({plan.doneToday} geschafft) · {r.open} von {r.total} Karten offen
                      </>
                    ) : (
                      <>Karten-Tagesziel erreicht ✓ · {r.open} von {r.total} Karten offen</>
                    )
                  )}
                  {decks.length > 0 && autopilot.skillLessonsOpen > 0 && ' · '}
                  {autopilot.skillLessonsOpen > 0 && (
                    <>
                      <b>{autopilot.skillLessonsPerDay} Skill-Lektion{autopilot.skillLessonsPerDay === 1 ? '' : 'en'}/Tag</b> ({autopilot.skillLessonsOpen} offen)
                    </>
                  )}
                </p>
                {decks.length > 0 && <p className={'small fc-text ' + forecast.kind}>{forecastText(forecast)}</p>}
                {whole && <p className="muted small">Ganze Kurse oder Ordner – neue Decks darin zählen automatisch mit.</p>}
                {(decks.length > 0 || autopilot.skills.length > 0) && (
                  <div className="exam-deck-links">
                    {decks.map((d) => (
                      <Link key={d.id} to={deckUrl(data, d, 'learn')} className="chip">
                        {d.name}
                      </Link>
                    ))}
                    {autopilot.skills.map((sk) => {
                      const sp = skillProgress(sk);
                      return (
                        <Link key={sk.id} to={`/skills/${sk.id}`} className="chip skill-chip">
                          ⚡ {sk.title} ({sp.done}/{sp.total})
                        </Link>
                      );
                    })}
                  </div>
                )}
                {autopilot.milestones.length > 0 && (
                  <ul className="exam-milestones" aria-label="Rückwärts-Meilensteine">
                    {autopilot.milestones.map((m) => (
                      <li key={m.label}>
                        <span className="exam-ms-date">
                          {new Date(m.date).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
                        </span>
                        <b>{m.label}</b>
                        <span className="muted">{m.summary}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="muted small">Noch keine Decks oder Skills verknüpft.</p>
            )}
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              {autopilot.nextSkillLesson && (
                <Link to={`/skills/${autopilot.nextSkillLesson.skill.id}`} className="btn outline sm">
                  <IconPlay size={12} /> Skill-Lektion starten
                </Link>
              )}
              {decks[0] && (
                <Link to={deckUrl(data, decks[0], 'exam')} className="btn outline sm">
                  <IconTarget size={14} /> Probeprüfung
                </Link>
              )}
              <button type="button" className="btn outline sm" onClick={() => setGradeOpen((v) => !v)}>
                {exam.grade != null ? `Note: ${exam.grade}` : 'Note eintragen'}
              </button>
              <button type="button" className="btn ghost sm" onClick={onEdit}>
                <IconEdit size={14} /> Bearbeiten
              </button>
              <button type="button" className="btn ghost sm danger-text" onClick={onDelete}>
                <IconTrash size={14} /> Löschen
              </button>
            </div>
            {gradeOpen && (
              <div className="row-gap" style={{ marginTop: 8, flexWrap: 'wrap' }}>
                <input
                  type="number"
                  step="0.05"
                  className="input sm"
                  style={{ width: 95 }}
                  placeholder="Note (z. B. 5.5)"
                  value={gradeVal}
                  onChange={(e) => setGradeVal(e.target.value)}
                />
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  className="input sm"
                  style={{ width: 105 }}
                  placeholder="ECTS / Gew."
                  value={weightVal}
                  onChange={(e) => setWeightVal(e.target.value)}
                />
                <button
                  type="button"
                  className="btn primary sm"
                  onClick={() => {
                    const g = Number(gradeVal.replace(',', '.'));
                    const w = weightVal ? Number(weightVal.replace(',', '.')) : undefined;
                    if (!Number.isFinite(g)) return;
                    updateExam(exam.id, { grade: g, ...(w && w > 0 ? { gradeWeight: w } : {}) });
                    setGrades((prev) => upsertExamGrade(prev ?? DEFAULT_STORED_GRADES, { id: exam.id, title: exam.title, courseId: exam.courseIds?.[0] }, g, w));
                    setGradeOpen(false);
                    notify(`Note ${g} in Notenrechner übernommen`);
                  }}
                >
                  Speichern &amp; in Notenrechner
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="exam-actions">
        {r.total > 0 && (
          <button type="button" className="btn primary sm" onClick={onPractice}>
            <IconPlay size={12} /> Üben
          </button>
        )}
      </div>
    </article>
  );
}
