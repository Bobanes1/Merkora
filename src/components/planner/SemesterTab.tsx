import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { countdownText, upcomingExams } from '../../lib/exams';
import { usesUniTerms } from '../../lib/focusProfiles';
import { fmtGrade } from '../../lib/grades';
import { summarizeSemester, type CourseModuleSummary } from '../../lib/planner';
import { updateCourseMeta, useData, type Course } from '../../lib/store';
import { useHomeworkDocs } from '../../lib/useHomework';
import { courseStyleOf } from '../../lib/look';
import { notify } from '../../lib/undo';
import { CoverIconSvg } from '../DeckCover';
import { IconCalendar, IconCheck, IconEdit } from '../Icons';
import { Modal } from '../Modal';

const STATUS_LABEL: Record<'active' | 'passed' | 'planned', string> = {
  active: 'Laufend',
  passed: 'Bestanden',
  planned: 'Geplant',
};

export function SemesterTab() {
  const data = useData();
  const uniTerms = usesUniTerms(data.settings.focusProfile);
  const { docs: hwDocs } = useHomeworkDocs();
  const [semesterFilter, setSemesterFilter] = useState('__all__');
  const [editing, setEditing] = useState<Course | null>(null);

  const [mEcts, setMEcts] = useState('');
  const [mSemester, setMSemester] = useState('');
  const [mStatus, setMStatus] = useState<'active' | 'passed' | 'planned'>('active');
  const [mTarget, setMTarget] = useState('');

  const summary = useMemo(
    () => summarizeSemester(data.courses, data.exams, data.grades, semesterFilter),
    [data.courses, data.exams, data.grades, semesterFilter],
  );
  const wsMap = useMemo(() => new Map(data.workspaces.map((w) => [w.id, w])), [data.workspaces]);
  const upcoming = useMemo(() => upcomingExams(data), [data]);
  const openHwCount = useMemo(() => hwDocs.filter((h) => h.status !== 'done').length, [hwDocs]);
  const activeCoursesCount = useMemo(() => data.courses.filter((c) => !c.archived).length, [data.courses]);

  const openEdit = (row: CourseModuleSummary) => {
    setEditing(row.course);
    setMEcts(row.ects > 0 ? String(row.ects) : '');
    setMSemester(row.semester);
    setMStatus(row.status);
    setMTarget(row.targetGrade !== null ? String(row.targetGrade) : '');
  };

  const saveEdit = () => {
    if (!editing) return;
    const ectsNum = Number(mEcts.trim().replace(',', '.'));
    const targetNum = Number(mTarget.trim().replace(',', '.'));
    updateCourseMeta(editing.id, {
      ...(uniTerms ? { ects: Number.isFinite(ectsNum) && ectsNum > 0 ? ectsNum : undefined } : {}),
      semester: mSemester.trim() || undefined,
      moduleStatus: mStatus,
      targetGrade: mTarget.trim() && Number.isFinite(targetNum) ? targetNum : undefined,
    });
    notify(`${uniTerms ? 'Modul-Daten' : 'Fach-Daten'} für „${editing.name}“ gespeichert`);
    setEditing(null);
  };

  const ectsPct =
    summary.ectsTotal > 0 ? Math.min(100, Math.round((summary.ectsPassed / summary.ectsTotal) * 100)) : 0;

  return (
    <div className="pl-semester">
      <div className="pl-sem-head">
        <div className="chips" role="tablist" aria-label={uniTerms ? 'Semester filtern' : 'Zeitraum filtern'}>
          <button
            type="button"
            className={`chip sm${semesterFilter === '__all__' ? ' on' : ''}`}
            onClick={() => setSemesterFilter('__all__')}
          >
            {uniTerms ? 'Alle Module' : 'Alle Fächer'} ({activeCoursesCount})
          </button>
          {summary.semesters.map((sem) => (
            <button
              key={sem}
              type="button"
              className={`chip sm${semesterFilter === sem ? ' on' : ''}`}
              onClick={() => setSemesterFilter(sem)}
            >
              {sem}
            </button>
          ))}
        </div>
        <Link to="/planner?tab=calendar" className="btn outline sm">
          <IconCalendar size={14} /> Kalender &amp; Prüfungen öffnen
        </Link>
      </div>

      <div className="pl-kpi-grid">
        {uniTerms ? (
          <article className="pl-kpi">
            <span className="small muted">ECTS / Credits</span>
            <b>
              {summary.ectsPassed} / {summary.ectsTotal} ECTS
            </b>
            {summary.ectsTotal > 0 && (
              <div className="bar mini" aria-hidden="true">
                <i style={{ width: `${ectsPct}%` }} />
              </div>
            )}
            <small className="muted">
              {summary.ectsActive > 0 ? `${summary.ectsActive} laufend` : 'ECTS per „Modul bearbeiten“ pflegen'}
            </small>
          </article>
        ) : (
          <article className="pl-kpi">
            <span className="small muted">Aktive Fächer</span>
            <b>{summary.courses.length}</b>
            <small className="muted">
              {summary.courses.filter((c) => c.status === 'active').length} laufend · {summary.courses.filter((c) => c.status === 'passed').length} abgeschlossen
            </small>
          </article>
        )}

        <article className="pl-kpi">
          <span className="small muted">Gewichteter Schnitt</span>
          <b>{summary.average !== null ? fmtGrade(summary.average) : '—'}</b>
          <small className="muted">
            {summary.gradedCount > 0
              ? `Aus ${summary.gradedCount} benoteten ${uniTerms ? 'Modulen' : 'Fächern'}`
              : 'Noch keine Noten erfasst'}
          </small>
        </article>

        <article className="pl-kpi">
          <span className="small muted">Nächste Prüfung</span>
          <b>{upcoming[0] ? countdownText(upcoming[0]) : 'Keine'}</b>
          <small className="muted">{upcoming[0] ? upcoming[0].title : 'Trage Termine im Kalender ein'}</small>
        </article>

        <article className="pl-kpi">
          <span className="small muted">Offene Abgaben</span>
          <b>{openHwCount}</b>
          <small className="muted">Hausaufgaben &amp; Übungsblätter</small>
        </article>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>{uniTerms ? 'Module & Kurse' : 'Fächer & Übersicht'}</h2>
            <p className="muted small">
              {uniTerms
                ? 'Ordne Kursen Semester, ECTS, Zielnoten und Status zu – dein Schnitt und deine Planung nutzen diese Werte direkt.'
                : 'Ordne deinen Fächern Zeitraum, Zielnoten und Status zu – dein Schnitt und deine Planung nutzen diese Werte direkt.'}
            </p>
          </div>
        </div>

        {summary.courses.length === 0 ? (
          <p className="muted small">
            {uniTerms ? 'Keine passenden Kurse in diesem Semester.' : 'Keine passenden Fächer in diesem Zeitraum.'}
          </p>
        ) : (
          <div className="pl-mod-grid">
            {summary.courses.map((row) => {
              const st = courseStyleOf(row.course);
              const ws = wsMap.get(row.course.workspaceId);
              const decksCount = data.decks.filter((d) => d.courseId === row.course.id && !d.archived).length;
              const nextEx = row.upcomingExams[0];
              return (
                <article key={row.course.id} className="pl-mod-card" style={{ ['--acc' as string]: `var(--c${st.color})` }}>
                  <div className="pl-mod-top">
                    <span className="pl-mod-ico" aria-hidden="true">
                      <CoverIconSvg icon={st.icon} size={18} />
                    </span>
                    <div className="grow">
                      {ws ? (
                        <Link to={`/library/${ws.slug}/${row.course.slug}`} className="pl-mod-name">
                          {row.course.name}
                        </Link>
                      ) : (
                        <b className="pl-mod-name">{row.course.name}</b>
                      )}
                      <div className="pl-mod-pills">
                        <span className={`pl-status-pill ${row.status}`}>{STATUS_LABEL[row.status]}</span>
                        {uniTerms && row.ects > 0 && <span className="pill">{row.ects} ECTS</span>}
                        {row.semester && <span className="pill">{row.semester}</span>}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn sm"
                      aria-label={`${row.course.name} bearbeiten`}
                      title={uniTerms ? 'Semester, ECTS & Zielnote bearbeiten' : 'Zeitraum, Status & Zielnote bearbeiten'}
                      onClick={() => openEdit(row)}
                    >
                      <IconEdit size={14} />
                    </button>
                  </div>

                  <div className="pl-mod-foot">
                    <span className="small muted">{decksCount} Decks</span>
                    {row.grade !== null ? (
                      <span className="small">
                        <IconCheck size={12} /> Note: <b>{fmtGrade(row.grade)}</b>
                      </span>
                    ) : row.targetGrade !== null ? (
                      <span className="small muted">Ziel: {fmtGrade(row.targetGrade)}</span>
                    ) : null}
                    {nextEx && <span className="small muted">{countdownText(nextEx)}</span>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {editing && (
        <Modal
          title={`${uniTerms ? 'Modul' : 'Fach'}: ${editing.name}`}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className="btn ghost" onClick={() => setEditing(null)}>
                Abbrechen
              </button>
              <button type="button" className="btn primary" onClick={saveEdit}>
                Speichern
              </button>
            </>
          }
        >
          <div className="stack" style={{ gap: 10 }}>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              {uniTerms && (
                <label className="stack grow" style={{ gap: 4, minWidth: 140 }}>
                  <span className="small muted">ECTS / Credits</span>
                  <input
                    className="input"
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder="z. B. 6"
                    value={mEcts}
                    onChange={(e) => setMEcts(e.target.value)}
                  />
                </label>
              )}
              <label className="stack grow" style={{ gap: 4, minWidth: 160 }}>
                <span className="small muted">{uniTerms ? 'Semester / Zeitraum' : 'Schuljahr / Zeitraum'}</span>
                <input
                  className="input"
                  list="merkora-semesters"
                  placeholder={uniTerms ? 'z. B. HS 2026' : 'z. B. 2025/26 · 2. Halbjahr'}
                  value={mSemester}
                  onChange={(e) => setMSemester(e.target.value)}
                />
                <datalist id="merkora-semesters">
                  {summary.semesters.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </label>
            </div>

            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <label className="stack grow" style={{ gap: 4, minWidth: 140 }}>
                <span className="small muted">Status</span>
                <select
                  className="input"
                  value={mStatus}
                  onChange={(e) => setMStatus(e.target.value as 'active' | 'passed' | 'planned')}
                >
                  <option value="active">Laufend</option>
                  <option value="passed">Bestanden</option>
                  <option value="planned">Geplant</option>
                </select>
              </label>
              <label className="stack grow" style={{ gap: 4, minWidth: 140 }}>
                <span className="small muted">Zielnote (optional)</span>
                <input
                  className="input"
                  type="number"
                  step="0.1"
                  placeholder="z. B. 5.0"
                  value={mTarget}
                  onChange={(e) => setMTarget(e.target.value)}
                />
              </label>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
