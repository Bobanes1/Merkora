import { useEffect, useMemo, useState } from 'react';
import { Mascot } from '../components/Mascot';
import { Link } from 'react-router-dom';
import { ExamDialog } from '../components/ExamDialog';
import { IconCheck, IconChevron, IconClose, IconDownload, IconEdit, IconPlay, IconPlus, IconTarget, IconTrash } from '../components/Icons';
import { ConfirmModal } from '../components/Modal';
import { StudySession, weakestFirst, type SessionItem } from '../components/StudySession';
import { buildExamAutopilot, countdownText, dailyPlan, examAt, examCards, examDecks, pastExams, readiness, toIcs, upcomingExams, examForecast, forecastText } from '../lib/exams';
import { skillProgress } from '../lib/skills';
import { dueCountsByDay } from '../lib/appExtras';
import { useHomeworkDocs } from '../lib/useHomework';
import { useT } from '../lib/i18n';
import { levelOf } from '../lib/srs';
import { DEFAULT_STORED_GRADES, upsertExamGrade } from '../lib/grades';
import { deckUrl, deleteExam, setGrades, updateExam, useData, type Exam } from '../lib/store';
import { notify, undoable } from '../lib/undo';
import { dayKey, download } from '../lib/util';
import { homeworkChecklistProgress, updateHomeworkDocs, type HomeworkDoc } from '../lib/homework';

const WEEK = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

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

export default function CalendarPage({ embedded = false }: { embedded?: boolean }) {
  const data = useData();
  const { locale, l } = useT();
  const { docs: hwDocs } = useHomeworkDocs();
  const [showHomework, setShowHomework] = useState(true);
  const courseMap = useMemo(() => new Map(data.courses.map((c) => [c.id, c.name])), [data.courses]);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ exam?: Exam; date?: string } | null>(null);
  const [del, setDel] = useState<Exam | null>(null);
  const [practice, setPractice] = useState<{ title: string; items: SessionItem[] } | null>(null);
  const [showPast, setShowPast] = useState(false);
  useEffect(() => {
    if (!embedded) document.title = 'Prüfungen – Merkora';
  }, [embedded]);

  const upcoming = upcomingExams(data);
  const past = pastExams(data);
  const byDay = useMemo(() => {
    const m = new Map<string, Exam[]>();
    for (const e of data.exams) m.set(e.date, [...(m.get(e.date) ?? []), e]);
    return m;
  }, [data.exams]);
  // open to-dos with a date appear on their day too
  const todosByDay = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const t of data.todos ?? []) if (t.due && !t.doneAt) m.set(t.due, [...(m.get(t.due) ?? []), t.text]);
    return m;
  }, [data.todos]);
  // open homework with due dates appear on their day too (when enabled)
  const hwByDay = useMemo(() => {
    const m = new Map<string, HomeworkDoc[]>();
    if (!showHomework) return m;
    for (const h of hwDocs) {
      if (h.dueDate && h.status !== 'done') {
        m.set(h.dueDate, [...(m.get(h.dueDate) ?? []), h]);
      }
    }
    return m;
  }, [hwDocs, showHomework]);
  // due active cards per calendar day (for workload visibility before exams)
  const dueByDay = useMemo(() => dueCountsByDay(data.decks), [data.decks]);

  // Month grid starting on Monday
  const first = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + daysInMonth) / 7) * 7 }, (_, i) => {
    const day = i - first + 1;
    return day >= 1 && day <= daysInMonth ? new Date(month.getFullYear(), month.getMonth(), day) : null;
  });
  const today = dayKey(Date.now());
  const nowDate = new Date();
  const isCurrentMonth = month.getFullYear() === nowDate.getFullYear() && month.getMonth() === nowDate.getMonth();

  const jumpToday = () => {
    const d = new Date();
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelectedDay(today);
  };

  const startPractice = (e: Exam) => {
    const now = Date.now();
    const items = examDecks(data, e)
      .filter((d) => !d.archived)
      .flatMap((d) =>
        d.cards
          .filter((c) => !c.suspended)
          .map((c) => ({ deckId: d.id, cardId: c.id, due: c.srs.due, ease: c.srs.ease, learned: levelOf(c.srs) === 'mastered' })),
      );
    setPractice({ title: `Üben für „${e.title}“`, items: weakestFirst(items, now).slice(0, Math.max(20, dailyPlan(data, e).left)) });
  };

  if (practice) return <div className="page">{<StudySession title={practice.title} items={practice.items} onExit={() => setPractice(null)} />}</div>;

  const selExams = selectedDay ? byDay.get(selectedDay) ?? [] : [];
  const selHw = selectedDay ? hwByDay.get(selectedDay) ?? [] : [];
  const selTodos = selectedDay ? todosByDay.get(selectedDay) ?? [] : [];
  const selDue = selectedDay ? dueByDay.get(selectedDay) ?? 0 : 0;
  const selLabel = selectedDay
    ? new Date(`${selectedDay}T12:00:00`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <div className={embedded ? 'calendar-embedded' : 'page'}>
      <header className={embedded ? 'todos-head' : 'page-head'}>
        <div className="page-title">
          {!embedded && <h1>{l('Prüfungen & Termine', 'Exams & Dates', 'Examens & Dates')}</h1>}
          <p className="page-intro">
            {l(
              'Trag deine Prüfungstermine ein – Merkora plant, welche Karten bis dahin drankommen, und du kannst Probeprüfungen schreiben.',
              'Add your exam dates – Merkora schedules which cards come up by then and generates mock exams.',
              'Ajoutez vos examens – Merkora planifie les révisions jusqu’au jour J.',
            )}
          </p>
        </div>
        <div className="row-gap" style={{ flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`chip sm${showHomework ? ' on' : ''}`}
            aria-pressed={showHomework}
            onClick={() => setShowHomework((v) => !v)}
          >
            {l('Hausaufgaben', 'Homework', 'Devoirs')}
          </button>
          {data.exams.length > 0 && (
            <button
              type="button"
              className="btn outline"
              onClick={() => download('merkora-pruefungen.ics', toIcs(data.exams, data.decks), 'text/calendar')}
            >
              <IconDownload size={16} /> In Kalender exportieren
            </button>
          )}
          <button type="button" className="btn outline" onClick={() => setEdit({})}>
            <IconPlus size={16} /> Prüfung eintragen
          </button>
        </div>
      </header>

      <div className="calendar-grid-wrap">
        <section className="panel month">
          <div className="month-head">
            <button
              type="button"
              className="icon-btn flip"
              aria-label="Vorheriger Monat"
              onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
            >
              <IconChevron size={16} />
            </button>
            <b>{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</b>
            <button
              type="button"
              className="icon-btn"
              aria-label="Nächster Monat"
              onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
            >
              <IconChevron size={16} />
            </button>
            {!isCurrentMonth && (
              <button type="button" className="btn ghost sm" onClick={jumpToday} style={{ marginLeft: 'auto' }}>
                Heute
              </button>
            )}
          </div>
          <div className="month-grid">
            {WEEK.map((w) => (
              <span key={w} className="wd">
                {w}
              </span>
            ))}
            {cells.map((d, i) => {
              if (!d) return <span key={i} className="day empty" />;
              const k = dayKey(d.getTime());
              const exams = byDay.get(k) ?? [];
              const hws = hwByDay.get(k) ?? [];
              const todos = todosByDay.get(k) ?? [];
              const dueN = k >= today ? dueByDay.get(k) ?? 0 : 0;
              const isSel = selectedDay === k;
              const usedSlots = Math.min(2, exams.length);
              return (
                <button
                  type="button"
                  key={i}
                  className={`day ${k === today ? 'today' : ''} ${exams.length ? 'has-exam' : ''} ${hws.length ? 'has-hw' : ''} ${k < today ? 'past' : ''} ${isSel ? 'selected' : ''}`}
                  title={[...exams.map((e) => e.title), ...hws.map((h) => 'Hausaufgabe: ' + h.title), ...todos.map((t) => 'To-do: ' + t), ...(dueN ? [`${dueN} Karten fällig`] : [])].join(', ') || 'Tag anzeigen / Prüfung eintragen'}
                  onClick={() => setSelectedDay(k)}
                >
                  <span className="day-num-row">
                    <span>{d.getDate()}</span>
                    {dueN > 0 && <small className="day-due-badge" title={`${dueN} fällige Karten`}>{dueN}</small>}
                  </span>
                  {exams.slice(0, 2).map((e) => (
                    <i key={e.id}>{e.title}</i>
                  ))}
                  {hws.length > 0 && usedSlots < 2 && (
                    <i className="day-hw">
                      {hws.length === 1 ? hws[0].title : `${hws.length} Hausaufgaben`}
                    </i>
                  )}
                  {todos.length > 0 && usedSlots + (hws.length > 0 ? 1 : 0) < 2 && (
                    <i className="day-todo">
                      {todos.length === 1 ? todos[0] : `${todos.length} To-dos`}
                    </i>
                  )}
                </button>
              );
            })}
          </div>

          {selectedDay && (
            <div className="cal-day-detail">
              <div className="cal-day-head">
                <b>{selLabel}</b>
                <div className="row-gap">
                  <button type="button" className="btn primary sm" onClick={() => setEdit({ date: selectedDay })}>
                    <IconPlus size={13} /> Prüfung
                  </button>
                  <button type="button" className="icon-btn sm" aria-label="Tagesansicht schließen" onClick={() => setSelectedDay(null)}>
                    <IconClose size={14} />
                  </button>
                </div>
              </div>
              {selDue > 0 && (
                <p className="small muted" style={{ margin: '4px 0 8px' }}>
                  <b>{selDue}</b> {selDue === 1 ? 'Karte' : 'Karten'} an diesem Tag fällig
                </p>
              )}
              {selExams.length > 0 && (
                <div className="cal-day-list">
                  {selExams.map((e) => {
                    const linked = examDecks(data, e).filter((d) => !d.archived);
                    return (
                      <div key={e.id} className="cal-day-item">
                        <span className="grow">
                          <b>{e.title}</b>
                          {e.time && <small className="muted"> · {e.time} Uhr</small>}
                        </span>
                        {linked[0] && (
                          <Link to={deckUrl(data, linked[0], 'exam')} className="btn ghost sm">
                            <IconTarget size={13} /> Probeprüfung
                          </Link>
                        )}
                        <button type="button" className="btn ghost sm" onClick={() => setEdit({ exam: e })}>
                          <IconEdit size={13} /> Bearbeiten
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
              {selHw.length > 0 && (
                <div className="cal-day-list" style={{ marginTop: selExams.length ? 8 : 0 }}>
                  <small className="muted">{l('Fällige Hausaufgaben:', 'Due homework:', 'Devoirs dus :')}</small>
                  {selHw.map((h) => {
                    const cName = h.courseId ? courseMap.get(h.courseId) : undefined;
                    const cl = homeworkChecklistProgress(h);
                    return (
                      <div key={h.id} className="cal-day-item cal-day-hw">
                        <button
                          type="button"
                          className={`chw-check status-${h.status}`}
                          aria-label={l(`„${h.title}“ als erledigt markieren`, `Mark “${h.title}” done`, `Marquer « ${h.title} » comme terminé`)}
                          title={l('Als erledigt abhaken', 'Mark as done', 'Terminer')}
                          onClick={() => {
                            void updateHomeworkDocs((list) =>
                              list.map((x) => (x.id === h.id ? { ...x, status: x.status === 'done' ? 'open' : 'done', updatedAt: Date.now() } : x)),
                            );
                            notify(l(`„${h.title}“ abgehakt`, `“${h.title}” completed`, `« ${h.title} » terminé`));
                          }}
                        >
                          {h.status === 'done' && <IconCheck size={11} />}
                        </button>
                        <span className="grow">
                          <b>
                            {h.title}
                            {h.repeat && h.repeat !== 'none' && (
                              <span className="badge sm" style={{ marginLeft: 6 }} title={h.repeat === 'biweekly' ? 'Alle 2 Wochen' : 'Wöchentlich'}>
                                ↻ {h.repeat === 'biweekly' ? '14 T.' : '7 T.'}
                              </span>
                            )}
                          </b>
                          {cName && <small className="muted"> · {cName}</small>}
                          {cl.total > 0 && (
                            <small className="muted"> · ✓ {cl.done}/{cl.total}</small>
                          )}
                        </span>
                        <Link to={`/homework?doc=${encodeURIComponent(h.id)}`} className="btn ghost sm">
                          {l('Öffnen', 'Open', 'Ouvrir')}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
              {selTodos.length > 0 && (
                <div className="cal-day-todos">
                  <small className="muted">Offene To-dos:</small>
                  <ul>
                    {selTodos.map((t, idx) => (
                      <li key={idx}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
              {!selExams.length && !selHw.length && !selTodos.length && !selDue && (
                <div className="row-gap between" style={{ marginTop: 6, flexWrap: 'wrap' }}>
                  <p className="muted small" style={{ margin: 0 }}>
                    Keine Einträge an diesem Tag.
                  </p>
                  <button type="button" className="btn ghost sm" onClick={() => setEdit({ date: selectedDay })}>
                    <IconPlus size={13} /> Prüfung an diesem Tag
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="exam-list">
          <h2>Anstehende Prüfungen</h2>
          {upcoming.length === 0 && (
            <div className="empty">
              <Mascot mood="think" size={84} />
              <b>Keine Prüfungen eingetragen</b>
              <p className="muted">Trag deine Prüfungstermine ein und verknüpfe die passenden Decks. Merkora plant dann so, dass jede Karte vorher noch einmal drankommt.</p>
              <button type="button" className="btn primary" onClick={() => setEdit({})}>
                <IconPlus size={16} /> Prüfung eintragen
              </button>
            </div>
          )}
          {upcoming.map((e) => (
            <ExamCard key={e.id} exam={e} onEdit={() => setEdit({ exam: e })} onDelete={() => undoable(`Prüfung „${e.title}“ gelöscht`, () => deleteExam(e.id))} onPractice={() => startPractice(e)} />
          ))}
          {past.length > 0 && (
            <>
              <button type="button" className="link-btn" onClick={() => setShowPast((v) => !v)}>
                {showPast ? 'Vergangene Prüfungen ausblenden' : `Vergangene Prüfungen anzeigen (${past.length})`}
              </button>
              {showPast &&
                past.map((e) => (
                  <div key={e.id} className="exam-past">
                    <span>
                      {new Date(examAt(e)).toLocaleDateString(locale)} · <b>{e.title}</b> · {examCards(data, e).length} {l('Karten', 'cards', 'cartes')}
                    </span>
                    <button type="button" className="icon-btn" aria-label="Löschen" onClick={() => undoable(`Prüfung „${e.title}“ gelöscht`, () => deleteExam(e.id))}>
                      <IconTrash size={14} />
                    </button>
                  </div>
                ))}
            </>
          )}
        </section>
      </div>

      {edit && <ExamDialog exam={edit.exam} presetDate={edit.date} onClose={() => setEdit(null)} />}
      {del && (
        <ConfirmModal
          title="Prüfung löschen?"
          text={`„${del.title}“ wird entfernt. Die Decks und Karten bleiben erhalten.`}
          onClose={() => setDel(null)}
          onConfirm={() => deleteExam(del.id)}
        />
      )}
    </div>
  );
}
