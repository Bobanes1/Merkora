import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconCalendar, IconCheck, IconChevron, IconChevronDown, IconEdit, IconPlay, IconTarget, IconTrash } from '../Icons';
import { PortalMenu } from '../PortalMenu';
import { buildExamAutopilot, countdownText, dailyPlan, daysUntil, examAt, examCards, examDecks, examForecast, forecastText, readiness } from '../../lib/exams';
import { DEFAULT_STORED_GRADES, upsertExamGrade } from '../../lib/grades';
import { useT } from '../../lib/i18n';
import { addDaysYmd, autoScheduleWeek, STUDY_BLOCK_KIND_LABEL, weekDates, type StudyBlock } from '../../lib/planner';
import { skillProgress } from '../../lib/skills';
import { addStudyBlocks, deckUrl, setGrades, updateExam, useData, type Exam } from '../../lib/store';
import { fmtMin } from '../../lib/timetable';
import { notify } from '../../lib/undo';
import { dayKey } from '../../lib/util';

export function ExamCard({
  exam,
  onEdit,
  onDelete,
  onPractice,
  onMockAll,
}: {
  exam: Exam;
  onEdit: () => void;
  onDelete: () => void;
  onPractice: () => void;
  onMockAll?: () => void;
}) {
  const data = useData();
  const navigate = useNavigate();
  const { locale } = useT();
  const [open, setOpen] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(false);
  const [gradeVal, setGradeVal] = useState(exam.grade != null ? String(exam.grade) : '');
  const [weightVal, setWeightVal] = useState(exam.gradeWeight ? String(exam.gradeWeight) : '');
  const [mockMenuOpen, setMockMenuOpen] = useState(false);
  const [planPreview, setPlanPreview] = useState<{ blocks: StudyBlock[]; excluded: Set<string> } | null>(null);
  const r = readiness(data, exam);
  const plan = dailyPlan(data, exam);
  const autopilot = buildExamAutopilot(data, exam);
  const forecast = examForecast(examCards(data, exam), data.reviews, examAt(exam));
  const decks = examDecks(data, exam).filter((d) => !d.archived);
  const when = new Date(examAt(exam)).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const whole = (exam.courseIds?.length ?? 0) + (exam.folderIds?.length ?? 0) > 0;
  const distinctCourseCount = new Set(decks.map((d) => d.courseId)).size;

  const openExamSchedulePreview = () => {
    const now = Date.now();
    const todayYmd = dayKey(now);
    const leftDays = daysUntil(exam, now);
    // Keep candidate visible in autoScheduleWeek even if the exam is > 21 days away
    const virtualExam: Exam = leftDays > 21 ? { ...exam, date: addDaysYmd(todayYmd, 14) } : exam;
    const baseSlice = {
      courses: data.courses,
      decks,
      skills: autopilot.skills.filter((s) => s.status === 'active'),
      exams: [virtualExam],
      todos: [],
      timetable: data.timetable,
      studyBlocks: data.studyBlocks,
      settings: data.settings,
    };
    const thisWeek = autoScheduleWeek(baseSlice, [], todayYmd, {
      maxBlocksPerDay: 2,
      blockMinutes: 45,
      now,
      includeWeekend: true,
    }).filter((b) => b.date <= exam.date);

    let proposed = [...thisWeek];
    const nextWeekStart = addDaysYmd(weekDates(todayYmd)[6], 1);
    if (proposed.length < 4 && exam.date >= nextWeekStart) {
      const nextWeek = autoScheduleWeek(
        { ...baseSlice, studyBlocks: [...(data.studyBlocks ?? []), ...proposed] },
        [],
        nextWeekStart,
        { maxBlocksPerDay: 2, blockMinutes: 45, now, includeWeekend: true },
      ).filter((b) => b.date <= exam.date);
      proposed = [...proposed, ...nextWeek];
    }

    const blocks = proposed.slice(0, 6).map((b) => ({
      ...b,
      examId: b.examId ?? exam.id,
    }));
    setPlanPreview({ blocks, excluded: new Set() });
  };

  const commitExamSchedule = () => {
    if (!planPreview) return;
    const chosen = planPreview.blocks.filter((b) => !planPreview.excluded.has(b.id));
    if (!chosen.length) return;
    addStudyBlocks(
      chosen.map(({ id: _id, updatedAt: _u, ...rest }) => {
        void _id;
        void _u;
        return rest;
      }),
    );
    notify(`${chosen.length} Lernblock${chosen.length === 1 ? '' : 's'} für „${exam.title}“ in den Kalender geplant`);
    setPlanPreview(null);
  };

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
              {daysUntil(exam) >= 0 && (
                <button type="button" className="btn outline sm" onClick={openExamSchedulePreview}>
                  <IconCalendar size={13} /> Lernblöcke in den Kalender planen
                </button>
              )}
              {autopilot.nextSkillLesson && (
                <Link to={`/skills/${autopilot.nextSkillLesson.skill.id}`} className="btn outline sm">
                  <IconPlay size={12} /> Skill-Lektion starten
                </Link>
              )}
              {decks.length === 1 && (
                <Link to={`${deckUrl(data, decks[0], 'exam')}&examId=${encodeURIComponent(exam.id)}`} className="btn outline sm">
                  <IconTarget size={14} /> Probeprüfung
                </Link>
              )}
              {decks.length > 1 && (
                <div className="add-wrap">
                  <button
                    type="button"
                    className="btn outline sm"
                    aria-expanded={mockMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMockMenuOpen((v) => !v)}
                  >
                    <IconTarget size={14} /> Probeprüfung ({decks.length} Decks) <IconChevronDown size={12} />
                  </button>
                  {mockMenuOpen && (
                    <PortalMenu className="cards-popover-menu exam-mock-menu" align="left" onClose={() => setMockMenuOpen(false)}>
                      <div className="exam-mock-menu-head">
                        <small className="muted">
                          {decks.length} verknüpfte Decks · {r.total} Karten
                        </small>
                      </div>
                      {onMockAll && r.total > 0 && (
                        <>
                          <button
                            type="button"
                            role="menuitem"
                            className="nav-c1"
                            onClick={() => {
                              setMockMenuOpen(false);
                              onMockAll();
                            }}
                          >
                            <IconPlay size={13} /> Kombi-Prüfung (alle {decks.length} Decks)
                          </button>
                          <div className="cards-menu-sep" />
                        </>
                      )}
                      {decks.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMockMenuOpen(false);
                            navigate(`${deckUrl(data, d, 'exam')}&examId=${encodeURIComponent(exam.id)}`);
                          }}
                        >
                          <IconTarget size={13} /> {d.name} ({d.cards.length})
                        </button>
                      ))}
                      {distinctCourseCount === 1 && (
                        <div className="exam-mock-menu-foot">
                          <small className="muted">Tipp: Im Tab „Probeprüfung“ kannst du „Ganzer Kurs“ für alle Decks wählen.</small>
                        </div>
                      )}
                    </PortalMenu>
                  )}
                </div>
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
            {planPreview && (
              <div className="exam-plan-preview" role="region" aria-label="Vorgeschlagene Lernblöcke">
                <div className="exam-plan-preview-head">
                  <b>Vorgeschlagene Lernblöcke vor der Prüfung</b>
                  <button type="button" className="link-btn small" onClick={() => setPlanPreview(null)}>
                    Schließen
                  </button>
                </div>
                {planPreview.blocks.length === 0 ? (
                  <p className="muted small" style={{ margin: 0 }}>
                    Keine freien Zeitfenster vor dem {exam.date} gefunden – oder es sind bereits Lernblöcke für diese Tage eingetragen.
                  </p>
                ) : (
                  <>
                    <div className="pl-weekplan-list compact">
                      {planPreview.blocks.map((b) => {
                        const checked = !planPreview.excluded.has(b.id);
                        const dt = new Date(`${b.date}T12:00:00`).toLocaleDateString(locale, {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                        });
                        return (
                          <label key={b.id} className={`pl-ics-row${checked ? '' : ' off'}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setPlanPreview((prev) => {
                                  if (!prev) return prev;
                                  const next = new Set(prev.excluded);
                                  if (next.has(b.id)) next.delete(b.id);
                                  else next.add(b.id);
                                  return { ...prev, excluded: next };
                                })
                              }
                            />
                            <div className="min0 grow">
                              <b className="ellipsis-line">{b.title}</b>
                              <small className="muted">
                                {dt} · {fmtMin(b.startMin)}–{fmtMin(b.endMin)} · {STUDY_BLOCK_KIND_LABEL[b.kind]}
                              </small>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    <div className="row-gap end">
                      <button type="button" className="btn ghost sm" onClick={() => setPlanPreview(null)}>
                        Abbrechen
                      </button>
                      <button
                        type="button"
                        className="btn primary sm"
                        disabled={planPreview.blocks.length === planPreview.excluded.size}
                        onClick={commitExamSchedule}
                      >
                        <IconCheck size={13} /> {planPreview.blocks.length - planPreview.excluded.size} Lernblöcke übernehmen
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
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
