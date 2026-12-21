import { useEffect, useMemo, useState } from 'react';
import { hasKey } from '../lib/ai';
import { setCompanionSession } from '../lib/companion';
import { CODE_LANG_LABEL, detectCodeLang, type HighlightLang } from '../lib/javaHighlight';
import { cancelSkillTask, gradeStageProject, makeStageProject, makeStageSheet, useSkillTask } from '../lib/skillRun';
import { collectSkillReferences, projectPassed, type Skill, type StageProject } from '../lib/skills';
import { updateSkill } from '../lib/store';
import { toolWindows } from '../lib/toolWindows';
import { useTrackStudyTime } from '../lib/studyTime';
import type { CaseGrade } from '../lib/tasks';
import { CodeEditor } from './CodeEditor';
import { IconCheck, IconPopout, IconSparkle } from './Icons';
import { Markdown } from './Markdown';
import { AiProgress } from './AiProgress';

/** Points with a German decimal comma („4,5“). */
const pts = (n: number) => String(Math.round(n * 2) / 2).replace('.', ',');

/** Detects whether a project should use the syntax-highlighted code editor and which language applies. */
function detectProjectCodeLang(skill: Skill, project: StageProject): HighlightLang | null {
  const meta = `${skill.title} ${skill.topic} ${project.title} ${project.brief}`.toLowerCase();
  const sample = `${project.starter ?? ''}\n${project.solution ?? ''}`;
  if (/\b(python|pyodide|pandas|numpy|flask|django)\b/.test(meta) || /\bdef\s+\w+\s*\(/.test(sample)) return 'python';
  if (/\b(sql|sqlite|postgres|postgresql|mysql|datenbank|select\b[\s\S]{0,40}\bfrom)\b/.test(meta) || /\bSELECT\s+.+\s+FROM\b/i.test(sample)) return 'sql';
  if (/\b(typescript|javascript|react|node\.?js|frontend|webentwicklung)\b/.test(meta) || /\b(const|let|function)\s+\w+|=>\s*\{/.test(sample)) return 'javascript';
  if (/\b(java|spring|jvm|objektorientiert.*java)\b/.test(meta) || skill.domain === 'java') return 'java';
  if (/\b(rstudio|tidyverse|ggplot|dplyr)\b/.test(meta) || /\bggplot\s*\(|<-/.test(sample)) return 'r';
  if (project.deliverable === 'code') {
    const detected = detectCodeLang(sample);
    return detected === 'plain' ? 'java' : detected;
  }
  return null;
}

function loadStepChecks(key: string): Record<number, boolean> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    const out: Record<number, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v) out[Number(k)] = true;
    }
    return out;
  } catch {
    return {};
  }
}

/** The mini project of a stage: brief, interactive checklist, multi-lang editor, AI grading + honest offline rubric self-check. */
export function ProjectView({ skill, stageId, onBack }: { skill: Skill; stageId: string; onBack: () => void }) {
  const stage = skill.stages.find((st) => st.id === stageId);
  const project = stage?.project;
  const t = useSkillTask(skill.id + ':project:' + stageId);
  const [answer, setAnswer] = useState(() => project?.submission ?? project?.starter ?? '');
  const stepsStorageKey = `merkora:proj-steps:${skill.id}:${stageId}`;
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>(() => loadStepChecks(stepsStorageKey));
  const [editorModeOverride, setEditorModeOverride] = useState<'code' | 'text' | null>(null);
  const [selfCheckOpen, setSelfCheckOpen] = useState(false);
  /** Per rubric criterion ratio: 0 | 0.5 | 1 */
  const [selfScores, setSelfScores] = useState<Record<number, 0 | 0.5 | 1>>({});
  const aiAvailable = hasKey();

  useTrackStudyTime(Boolean(project));
  useEffect(() => {
    if (stage && !project && !t.busy && aiAvailable) void makeStageProject(skill.id, stageId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId, !!project]);
  useEffect(() => {
    if (project && !answer) setAnswer(project.submission ?? project.starter ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!project]);
  useEffect(() => {
    setCheckedSteps(loadStepChecks(stepsStorageKey));
    setSelfCheckOpen(false);
    setSelfScores({});
    setEditorModeOverride(null);
  }, [stepsStorageKey]);

  const detectedLang = useMemo(
    () => (project ? detectProjectCodeLang(skill, project) : null),
    [skill, project],
  );

  if (!stage) return null;
  const g = project?.grade;
  const useCodeEditor =
    editorModeOverride === 'code' ||
    (editorModeOverride !== 'text' && Boolean(project && (project.deliverable === 'code' || detectedLang !== null)));
  const editorLang: HighlightLang = detectedLang ?? 'java';

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      try {
        window.localStorage.setItem(stepsStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const selfMax = project ? project.rubric.reduce((acc, r) => acc + r.points, 0) : 0;
  const selfTotal = project
    ? project.rubric.reduce((acc, r, i) => acc + r.points * (selfScores[i] ?? 0), 0)
    : 0;
  const selfRatedCount = project
    ? project.rubric.filter((_, i) => selfScores[i] !== undefined).length
    : 0;
  const selfPassed = selfMax > 0 && selfTotal / selfMax >= 0.7;

  const saveSelfGrade = () => {
    if (!project) return;
    const criteria = project.rubric.map((r, i) => {
      const ratio = selfScores[i] ?? 0;
      const earned = Math.round(r.points * ratio * 2) / 2;
      const feedback =
        ratio === 1
          ? 'Selbstcheck: Vollständig umgesetzt.'
          : ratio === 0.5
            ? 'Selbstcheck: Teilweise umgesetzt – lohnt sich noch kurz zu verfeinern.'
            : 'Selbstcheck: Noch offen.';
      return { criterion: r.criterion, points: earned, max: r.points, feedback };
    });
    const total = criteria.reduce((acc, c) => acc + c.points, 0);
    const max = criteria.reduce((acc, c) => acc + c.max, 0);
    const grade: CaseGrade = {
      criteria,
      total,
      max,
      summary:
        max > 0 && total / max >= 0.7
          ? 'Ehrliche Selbstprüfung bestanden (0 Tokens) – stark gearbeitet!'
          : 'Selbstprüfung gespeichert (0 Tokens) – ergänze die offenen Punkte und prüfe einfach nochmal.',
    };
    updateSkill(skill.id, (x) => ({
      stages: x.stages.map((st) =>
        st.id === stageId
          ? { ...st, project: { ...st.project!, submission: answer, grade, done: st.project?.done || projectPassed(grade) } }
          : st,
      ),
    }));
    setSelfCheckOpen(false);
  };

  const doneStepCount = project ? project.steps.filter((_, k) => checkedSteps[k]).length : 0;

  return (
    <div className="practice skill-project">
      <button type="button" className="btn ghost sm" onClick={onBack}>
        ‹ {skill.title}
      </button>
      {!project && !aiAvailable && (
        <section className="panel">
          <h2>Mini-Projekt offline</h2>
          <p className="muted">
            Für diese Stufe liegt noch kein gespeichertes Mini-Projekt vor. Sobald ein KI-Zugang aktiv ist, entwirft Pip automatisch ein passendes Projekt (Starter-Skills bringen ihre Missionen direkt offline mit).
          </p>
        </section>
      )}
      {!project && aiAvailable && (t.busy || !t.error) && (
        <AiProgress
          kind="project"
          since={t.since}
          note={t.note}
          onCancel={t.busy ? () => cancelSkillTask(skill.id + ':project:' + stageId) : undefined}
          text={`Pip entwirft dein Projekt zur Stufe „${stage.name}“ …`}
        />
      )}
      {t.error && !project && (
        <p className="err-msg">
          {t.error}{' '}
          <button type="button" className="link-btn" onClick={() => void makeStageProject(skill.id, stageId)}>
            Nochmal versuchen
          </button>
        </p>
      )}
      {project && (
        <>
          <section className="panel">
            <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
              <span className="badge">Mini-Projekt · {stage.name}</span>
              <button
                type="button"
                className="btn outline sm"
                onClick={() => {
                  const refs = collectSkillReferences(skill)
                    .filter((r) => r.kind !== 'panel')
                    .slice(0, 10)
                    .map((r) => ({ label: r.label, keys: r.value }));
                  setCompanionSession({
                    id: `project-${skill.id}-${stageId}`,
                    skillId: skill.id,
                    skillTitle: skill.title,
                    title: project.title,
                    brief: project.brief,
                    steps: (project.steps.length ? project.steps : [project.title]).map((text, idx) => ({
                      text,
                      done: Boolean(checkedSteps[idx]),
                    })),
                    ...(refs.length ? { shortcuts: refs } : {}),
                  });
                  toolWindows.open('companion');
                }}
                title="Öffnet den Live-Begleiter mit Checkliste neben deinem Programm"
              >
                <IconPopout size={13} /> Live-Begleiter öffnen
              </button>
            </div>
            <h2>{project.title}</h2>
            <Markdown text={project.brief} />
            <details className="project-rubric">
              <summary>Bewertungs-Kriterien ({selfMax} Punkte, ab 70 % geschafft)</summary>
              <ul>
                {project.rubric.map((r, k) => (
                  <li key={k}>
                    {r.criterion} <small className="muted">({r.points} P.)</small>
                  </li>
                ))}
              </ul>
            </details>
          </section>

          <div className={`project-workspace${project.steps.length > 0 ? ' has-steps' : ''}`}>
            {project.steps.length > 0 && (
              <aside className="panel project-checklist" aria-label="Projekt-Checkliste">
                <div className="row-between" style={{ marginBottom: 8 }}>
                  <h3 style={{ margin: 0 }}>Schritt-für-Schritt</h3>
                  <small className="muted">
                    {doneStepCount}/{project.steps.length}
                  </small>
                </div>
                <div className="project-checklist-items">
                  {project.steps.map((step, k) => {
                    const done = Boolean(checkedSteps[k]);
                    return (
                      <label key={k} className={`project-check-item${done ? ' is-done' : ''}`}>
                        <input type="checkbox" checked={done} onChange={() => toggleStep(k)} />
                        <span>
                          <b>{k + 1}.</b> {step}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </aside>
            )}

            <section className="panel project-editor-panel">
              <div className="row-between" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <h2 style={{ margin: 0 }}>Deine Lösung</h2>
                <div className="row-gap" style={{ gap: 6 }}>
                  {useCodeEditor && (
                    <span className="badge">{CODE_LANG_LABEL[editorLang] ?? editorLang}</span>
                  )}
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => setEditorModeOverride(useCodeEditor ? 'text' : 'code')}
                  >
                    {useCodeEditor ? 'Als Textfeld' : 'Code-Editor'}
                  </button>
                </div>
              </div>
              {useCodeEditor ? (
                <CodeEditor value={answer} onChange={setAnswer} lang={editorLang} label="Dein Code" />
              ) : (
                <textarea
                  className="input project-answer"
                  rows={12}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Schreib hier deine Lösung …"
                />
              )}
              <div className="row-gap" style={{ flexWrap: 'wrap', marginTop: 10 }}>
                {aiAvailable && (
                  <button
                    type="button"
                    className="btn primary"
                    disabled={t.busy || !answer.trim()}
                    onClick={() => void gradeStageProject(skill.id, stageId, answer)}
                  >
                    <IconSparkle size={15} /> {t.busy ? 'Pip bewertet …' : g ? 'Nochmal von Pip prüfen' : 'Mit Pip prüfen'}
                  </button>
                )}
                <button
                  type="button"
                  className={aiAvailable ? 'btn outline' : 'btn primary'}
                  disabled={!answer.trim()}
                  onClick={() => setSelfCheckOpen((o) => !o)}
                >
                  <IconCheck size={15} /> {selfCheckOpen ? 'Selbstprüfung schließen' : 'Selbst prüfen (0 Tokens)'}
                </button>
                {t.error && <small className="err-msg">{t.error}</small>}
              </div>
              {!aiAvailable && (
                <p className="muted small" style={{ marginTop: 6, marginBottom: 0 }}>
                  Offline-Modus aktiv: Prüfe deine Lösung direkt ehrlich mit der Bewertungs-Rubrik und Musterlösung (0 KI-Tokens).
                </p>
              )}
            </section>
          </div>

          {selfCheckOpen && (
            <section className="panel project-selfcheck" aria-label="Ehrliche Rubrik-Selbstprüfung">
              <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0 }}>Ehrliche Selbstprüfung (0 Tokens)</h2>
                <span className={`badge${selfPassed ? ' ok' : ''}`}>
                  {pts(selfTotal)} / {pts(selfMax)} P. ({selfMax ? Math.round((selfTotal / selfMax) * 100) : 0} %)
                </span>
              </div>
              <p className="muted small">
                Vergleiche deine Lösung ehrlich Punkt für Punkt mit den Kriterien und (optional) mit der Musterlösung. Ab 70 % gilt das Projekt als bestanden.
              </p>

              <div className="project-selfcheck-list">
                {project.rubric.map((r, i) => {
                  const picked = selfScores[i];
                  return (
                    <div key={i} className="project-selfcheck-row">
                      <div className="project-selfcheck-crit">
                        <b>{r.criterion}</b>
                        <small className="muted">max. {pts(r.points)} P.</small>
                      </div>
                      <div className="project-selfcheck-picks" role="radiogroup" aria-label={r.criterion}>
                        {([
                          { v: 0 as const, label: 'Noch offen (0)' },
                          { v: 0.5 as const, label: `Teilweise (${pts(r.points * 0.5)})` },
                          { v: 1 as const, label: `Erfüllt (${pts(r.points)})` },
                        ]).map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            role="radio"
                            aria-checked={picked === opt.v}
                            className={`chip${picked === opt.v ? ' on' : ''}`}
                            onClick={() => setSelfScores((prev) => ({ ...prev, [i]: opt.v }))}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {project.solution && (
                <details className="project-solution-reveal">
                  <summary>Musterlösung &amp; Hinweise zum Vergleichen anzeigen</summary>
                  <div style={{ marginTop: 8 }}>
                    <Markdown text={project.solution} />
                  </div>
                </details>
              )}

              <div className="row-gap" style={{ marginTop: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn primary"
                  disabled={selfRatedCount < project.rubric.length}
                  onClick={saveSelfGrade}
                >
                  <IconCheck size={15} /> Selbstbewertung speichern ({pts(selfTotal)}/{pts(selfMax)} P.)
                </button>
                {selfRatedCount < project.rubric.length && (
                  <small className="muted">
                    Bewerte alle {project.rubric.length} Kriterien ({selfRatedCount}/{project.rubric.length}).
                  </small>
                )}
              </div>
            </section>
          )}

          {g && (
            <section className={`panel project-grade ${projectPassed(g) ? 'ok' : ''}`}>
              <h2>
                {projectPassed(g) ? <IconCheck size={18} /> : null} {pts(g.total)} von {pts(g.max)} Punkten
                {projectPassed(g) ? ' – geschafft!' : ''}
              </h2>
              <ul className="project-criteria">
                {g.criteria.map((c, k) => (
                  <li key={k}>
                    <b>
                      {c.criterion}: {pts(c.points)}/{pts(c.max)}
                    </b>
                    <span className="muted">{c.feedback}</span>
                  </li>
                ))}
              </ul>
              {g.summary && <p>{g.summary}</p>}
            </section>
          )}
        </>
      )}
    </div>
  );
}

/** The cheat sheet of a passed stage: one page to look things up – also printable. */
export function SheetView({ skill, stageId, onBack }: { skill: Skill; stageId: string; onBack: () => void }) {
  const stage = skill.stages.find((st) => st.id === stageId);
  const t = useSkillTask(skill.id + ':sheet:' + stageId);
  useEffect(() => {
    if (stage && !stage.sheet && !t.busy) void makeStageSheet(skill.id, stageId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId, !!stage?.sheet]);
  if (!stage) return null;
  return (
    <div className="practice skill-sheet">
      <div className="row-gap no-print">
        <button type="button" className="btn ghost sm" onClick={onBack}>
          ‹ {skill.title}
        </button>
        {stage.sheet && (
          <button type="button" className="btn outline sm" onClick={() => window.print()}>
            Drucken
          </button>
        )}
      </div>
      {!stage.sheet && (t.busy || !t.error) && (
        <AiProgress
          kind="sheet"
          since={t.since}
          note={t.note}
          onCancel={t.busy ? () => cancelSkillTask(skill.id + ':sheet:' + stageId) : undefined}
          text={`Pip fasst die Stufe „${stage.name}“ zusammen …`}
        />
      )}
      {t.error && !stage.sheet && (
        <p className="err-msg">
          {t.error}{' '}
          <button type="button" className="link-btn" onClick={() => void makeStageSheet(skill.id, stageId)}>
            Nochmal versuchen
          </button>
        </p>
      )}
      {stage.sheet && (
        <article className="panel sheet-page">
          <small className="muted">
            Spickzettel · {skill.title} · Stufe {stage.name}
          </small>
          <Markdown text={stage.sheet} />
        </article>
      )}
    </div>
  );
}
