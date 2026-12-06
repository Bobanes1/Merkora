/**
 * Sketchcraft Studio – Duolingo-Style 5-Stage Drawing Path & Hands-Free Lesson Player:
 * - Winding S-curve skill tree across 20 drawing fundamentals lessons
 * - Real-time stroke evaluation (lines, ellipses, perspective rays, symmetry, pressure)
 * - 2-Effect Hands-Free Auto-Advance so stylus users never have to tap "Next"
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { IconCheck, IconEye, IconEyeOff, IconPlay, IconRefresh, IconSkip } from '../../components/Icons';
import { SketchCanvas } from './SketchCanvas';
import {
  SKETCH_LESSONS,
  SKETCH_STAGES,
  type SketchLesson,
  type SketchStep,
} from './sketchCurriculum';
import {
  recordSkillScore,
  recordSketchLessonStars,
  updateSketchSettings,
  type SketchSettings,
} from './sketchStore';
import {
  evaluateEllipseStroke,
  evaluateLineStroke,
  evaluatePerspectiveStroke,
  evaluatePressureStroke,
  evaluateSymmetryStroke,
  type EvalResult,
  type StrokeRecord,
} from './strokeMath';

type Props = {
  settings: SketchSettings;
  lessonStars: Record<string, number>;
};

const CURVE_OFFSETS = [0, 44, 62, 24, -26, -60, -40, 8];

export function SketchCurriculumView({ settings, lessonStars }: Props) {
  const nextRecommended = useMemo(
    () => SKETCH_LESSONS.find((l) => !(lessonStars[l.id] > 0)) ?? SKETCH_LESSONS[0],
    [lessonStars],
  );

  const [viewMode, setViewMode] = useState<'path' | 'lesson'>('path');
  const [lessonId, setLessonId] = useState(nextRecommended.id);
  const [stepIdx, setStepIdx] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [strokes, setStrokes] = useState<StrokeRecord[]>([]);
  const [lastEval, setLastEval] = useState<EvalResult | null>(null);
  const [perspRay, setPerspRay] = useState<{ mx: number; my: number; vpX: number; vpY: number; ok: boolean } | null>(null);
  const [justPassed, setJustPassed] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const lesson: SketchLesson =
    SKETCH_LESSONS.find((l) => l.id === lessonId) ?? SKETCH_LESSONS[0];
  const step: SketchStep | undefined = viewMode === 'lesson' && !completed ? lesson.steps[stepIdx] : undefined;
  const stageObj = SKETCH_STAGES.find((s) => s.id === lesson.stage) ?? SKETCH_STAGES[0];

  const startLesson = (id: string) => {
    setLessonId(id);
    setStepIdx(0);
    setCompleted(false);
    setStrokes([]);
    setLastEval(null);
    setPerspRay(null);
    setJustPassed(false);
    setAttempts(0);
    setCountdown(null);
    setViewMode('lesson');
  };

  // Isolated Effect 2: Hands-Free Auto-Advance when step is passed
  useEffect(() => {
    if (viewMode !== 'lesson' || !justPassed || completed) return;
    const t = window.setTimeout(() => {
      setJustPassed(false);
      setStrokes([]);
      setLastEval(null);
      setPerspRay(null);
      if (stepIdx + 1 >= lesson.steps.length) {
        const stars = attempts <= lesson.steps.length + 2 ? 3 : attempts <= lesson.steps.length + 6 ? 2 : 1;
        setCompleted(true);
        recordSketchLessonStars(lesson.id, stars);
        if (settings.handsFree) setCountdown(3);
      } else {
        setStepIdx((i) => i + 1);
      }
    }, settings.handsFree ? 480 : 650);
    return () => window.clearTimeout(t);
  }, [viewMode, justPassed, completed, stepIdx, lesson.steps.length, lesson.id, attempts, settings.handsFree]);

  // Hands-Free Auto-Countdown between lessons
  useEffect(() => {
    if (viewMode !== 'lesson' || !completed || countdown === null) return;
    if (countdown <= 0) {
      const idx = SKETCH_LESSONS.findIndex((x) => x.id === lesson.id);
      const next = SKETCH_LESSONS[(idx + 1) % SKETCH_LESSONS.length];
      startLesson(next.id);
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(t);
  }, [viewMode, completed, countdown, lesson.id]);

  const handleStrokeComplete = (stroke: StrokeRecord) => {
    if (!step || justPassed || stroke.tool === 'eraser') return;
    setStrokes([stroke]);
    setAttempts((a) => a + 1);

    let res: EvalResult;
    if (step.kind === 'line' && step.start && step.end) {
      res = evaluateLineStroke(stroke.points, step.start, step.end, step.passThreshold);
      recordSkillScore('line', res.score);
      setPerspRay(null);
    } else if (step.kind === 'ellipse' && step.center && step.rx && step.ry) {
      res = evaluateEllipseStroke(stroke.points, step.center, step.rx, step.ry, step.angleRad ?? 0, step.passThreshold);
      recordSkillScore('ellipse', res.score);
      setPerspRay(null);
    } else if (step.kind === 'perspective' && step.vanishingPoints?.length) {
      const pRes = evaluatePerspectiveStroke(stroke.points, step.vanishingPoints, step.passThreshold);
      res = pRes;
      recordSkillScore('perspective', res.score);
      const p0 = stroke.points[0];
      const p1 = stroke.points[stroke.points.length - 1];
      const vp = step.vanishingPoints[pRes.nearestVpIndex] ?? step.vanishingPoints[0];
      setPerspRay({ mx: (p0.x + p1.x) / 2, my: (p0.y + p1.y) / 2, vpX: vp.x, vpY: vp.y, ok: pRes.passed });
    } else if (step.kind === 'symmetry' && typeof step.axisX === 'number' && step.referencePoints) {
      res = evaluateSymmetryStroke(stroke.points, step.axisX, step.referencePoints, step.passThreshold);
      recordSkillScore('symmetry', res.score);
      setPerspRay(null);
    } else if (step.kind === 'pressure' && step.start && step.end) {
      res = evaluatePressureStroke(stroke.points, step.start, step.end, step.passThreshold);
      recordSkillScore('line', res.score);
      setPerspRay(null);
    } else {
      res = { score: 80, passed: true, feedback: 'Gut!', details: '80 %' };
    }

    setLastEval(res);
    if (res.passed) {
      setJustPassed(true);
    }
  };

  const renderOverlay = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      if (!step) return;

      // Horizon & Vanishing Points are always shown so perspective remains spatial
      if (typeof step.horizonY === 'number') {
        ctx.save();
        ctx.strokeStyle = 'rgba(56,189,248,0.38)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, step.horizonY);
        ctx.lineTo(w, step.horizonY);
        ctx.stroke();
        ctx.restore();
      }

      if (step.vanishingPoints?.length) {
        step.vanishingPoints.forEach((vp, idx) => {
          ctx.save();
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(vp.x, vp.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fde68a';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText(`VP${idx + 1}`, vp.x + 10, vp.y - 8);
          ctx.restore();
        });
      }

      if (step.extraGuideLines?.length) {
        ctx.save();
        ctx.strokeStyle = 'rgba(148,163,184,0.45)';
        ctx.lineWidth = 1.8;
        for (const g of step.extraGuideLines) {
          ctx.beginPath();
          ctx.moveTo(g.x1, g.y1);
          ctx.lineTo(g.x2, g.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Symmetry axis + reference contour (always shown as half-pattern)
      if (step.kind === 'symmetry' && typeof step.axisX === 'number' && step.referencePoints) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56,189,248,0.4)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(step.axisX, 20);
        ctx.lineTo(step.axisX, h - 20);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        step.referencePoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.restore();
      }

      // Optional ghost overlay (user can disable for blind training)
      if (settings.showGhost) {
        ctx.save();
        ctx.strokeStyle = 'rgba(245,158,11,0.34)';
        ctx.setLineDash([7, 6]);
        ctx.lineWidth = 2.2;
        if ((step.kind === 'line' || step.kind === 'pressure' || step.kind === 'perspective') && step.start && step.end) {
          ctx.beginPath();
          ctx.moveTo(step.start.x, step.start.y);
          ctx.lineTo(step.end.x, step.end.y);
          ctx.stroke();
          ctx.setLineDash([]);
          [step.start, step.end].forEach((pt, idx) => {
            ctx.fillStyle = idx === 0 ? '#22d3ee' : '#f59e0b';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (step.kind === 'ellipse' && step.center && step.rx && step.ry) {
          ctx.beginPath();
          ctx.ellipse(step.center.x, step.center.y, step.rx, step.ry, step.angleRad ?? 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (step.kind === 'symmetry' && typeof step.axisX === 'number' && step.referencePoints) {
          ctx.beginPath();
          step.referencePoints.forEach((p, i) => {
            const mx = 2 * step.axisX! - p.x;
            if (i === 0) ctx.moveTo(mx, p.y);
            else ctx.lineTo(mx, p.y);
          });
          ctx.stroke();
        }
        ctx.restore();
      }

      // Perspective validation ray feedback
      if (perspRay) {
        ctx.save();
        ctx.strokeStyle = perspRay.ok ? 'rgba(52,211,153,0.75)' : 'rgba(248,113,113,0.75)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(perspRay.mx, perspRay.my);
        ctx.lineTo(perspRay.vpX, perspRay.vpY);
        ctx.stroke();
        ctx.restore();
      }

      // Stage 5: 8-head figure proportion ticks & Loomis brow/chin markers
      if (lesson.id === 'sc-5-figure-prop') {
        ctx.save();
        ctx.strokeStyle = 'rgba(148,163,184,0.22)';
        ctx.fillStyle = 'rgba(148,163,184,0.65)';
        ctx.font = 'bold 10px sans-serif';
        ctx.lineWidth = 1;
        const labels = ['Scheitel', '1K Kinn', '2K Brust', '3K Taille', '4K Hüfte', '5K Obersch.', '6K Knie', '7K Wade', '8K Sohle'];
        for (let i = 0; i <= 8; i++) {
          const y = 55 + (i * 390) / 8;
          ctx.beginPath();
          ctx.moveTo(270, y);
          ctx.lineTo(530, y);
          ctx.stroke();
          ctx.fillText(labels[i] ?? `${i}K`, 214, y + 3);
        }
        ctx.restore();
      } else if (lesson.id === 'sc-5-loomis-ball') {
        ctx.save();
        ctx.strokeStyle = 'rgba(56,189,248,0.3)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(255, 215);
        ctx.lineTo(545, 215);
        ctx.moveTo(395, 340);
        ctx.lineTo(475, 405);
        ctx.stroke();
        ctx.fillStyle = 'rgba(125,211,252,0.7)';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('Brauenlinie', 255, 208);
        ctx.fillText('Kinn', 436, 408);
        ctx.restore();
      }
    },
    [step, settings.showGhost, perspRay, lesson.id],
  );

  // ==================== DUOLINGO SKILL TREE ====================
  if (viewMode === 'path') {
    const totalStars = Object.values(lessonStars).reduce((a, b) => a + b, 0);
    const maxStars = SKETCH_LESSONS.length * 3;
    const finishedCount = SKETCH_LESSONS.filter((l) => (lessonStars[l.id] ?? 0) > 0).length;
    let nodeIdx = 0;

    return (
      <div className="sc-path-wrap">
        <div className="sc-path-hero">
          <div className="sc-path-stats">
            <span className="sc-badge">{finishedCount} / {SKETCH_LESSONS.length} Lektionen</span>
            <span className="sc-star-pill">★ {totalStars} / {maxStars}</span>
            <label className="sc-check" title="Geht nach bestandenem Strich automatisch weiter">
              <input
                type="checkbox"
                checked={settings.handsFree}
                onChange={(e) => updateSketchSettings({ handsFree: e.target.checked })}
              />
              <span>Hands-Free Auto-Weiter</span>
            </label>
          </div>
          <button type="button" className="sc-btn primary" onClick={() => startLesson(nextRecommended.id)}>
            <IconPlay size={14} /> Weiterlernen: {nextRecommended.title}
          </button>
        </div>

        <div className="sc-path-scroll">
          {SKETCH_STAGES.map((st) => {
            const lessons = SKETCH_LESSONS.filter((l) => l.stage === st.id);
            const doneCount = lessons.filter((l) => (lessonStars[l.id] ?? 0) > 0).length;
            return (
              <section key={st.id} className={`sc-path-chapter stage-${st.id}`}>
                <header className="sc-chapter-banner">
                  <div>
                    <small>Kapitel {st.id} · {doneCount}/{lessons.length} fertig</small>
                    <h3>{st.title.replace(/^\d+\.\s*/, '')}</h3>
                    <p>{st.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    className="sc-btn outline sm"
                    onClick={() => startLesson((lessons.find((l) => !(lessonStars[l.id] > 0)) ?? lessons[0]).id)}
                  >
                    <IconPlay size={12} /> Üben
                  </button>
                </header>

                <div className="sc-path-nodes">
                  {lessons.map((l) => {
                    const stars = lessonStars[l.id] ?? 0;
                    const done = stars > 0;
                    const isCur = l.id === nextRecommended.id;
                    const off = CURVE_OFFSETS[nodeIdx % CURVE_OFFSETS.length];
                    nodeIdx++;
                    return (
                      <div key={l.id} className="sc-path-node-row" style={{ '--offset-x': `${off}px` } as React.CSSProperties}>
                        {isCur && <span className="sc-node-callout">HIER WEITER</span>}
                        <button
                          type="button"
                          className={`sc-path-node${done ? ' done' : ''}${isCur ? ' current' : ''}`}
                          onClick={() => startLesson(l.id)}
                          aria-label={l.title}
                        >
                          <span className="sc-node-ring">
                            {done ? <IconCheck size={22} /> : <IconPlay size={20} />}
                          </span>
                          <span className="sc-node-stars" aria-hidden="true">
                            {[1, 2, 3].map((k) => (
                              <i key={k} className={k <= stars ? 'on' : ''}>★</i>
                            ))}
                          </span>
                        </button>
                        <div className="sc-node-label">
                          <b>{l.title}</b>
                          <small className="sc-muted">{l.focus}</small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== FOCUSED STYLUS LESSON PLAYER ====================
  const pct = completed ? 100 : Math.round(((stepIdx + (justPassed ? 1 : 0)) / Math.max(1, lesson.steps.length)) * 100);
  const nextObj = SKETCH_LESSONS[(SKETCH_LESSONS.findIndex((x) => x.id === lesson.id) + 1) % SKETCH_LESSONS.length];

  return (
    <div className="sc-lesson-focus">
      <div className="sc-lesson-topbar">
        <button type="button" className="sc-btn ghost sm" onClick={() => setViewMode('path')}>
          ← Lernpfad
        </button>

        <div className="sc-prog-wrap">
          <div className="sc-prog-track">
            <div className="sc-prog-fill" style={{ width: `${pct}%` }} />
          </div>
          <small className="sc-muted">{completed ? 'Fertig' : `${stepIdx + 1} / ${lesson.steps.length}`}</small>
        </div>

        <div className="sc-row-gap">
          <button
            type="button"
            className={`sc-chip${settings.showGhost ? ' on' : ''}`}
            onClick={() => updateSketchSettings({ showGhost: !settings.showGhost })}
            title="Hilfslinien ein/aus (Blind-Übung)"
          >
            {settings.showGhost ? <IconEye size={13} /> : <IconEyeOff size={13} />} Vorlage
          </button>
          <label className="sc-slider-lbl">
            <span>Stabilisator {Math.round(settings.stabilizer * 100)} %</span>
            <input
              type="range"
              min={0}
              max={85}
              value={Math.round(settings.stabilizer * 100)}
              onChange={(e) => updateSketchSettings({ stabilizer: Number(e.target.value) / 100 })}
            />
          </label>
          <button type="button" className="sc-btn ghost sm" onClick={() => startLesson(lesson.id)} title="Neu starten">
            <IconRefresh size={13} />
          </button>
        </div>
      </div>

      {completed ? (
        <div className="sc-card sc-done-card">
          <div className="sc-stars-big">{'★'.repeat(lessonStars[lesson.id] ?? 3)}</div>
          <span className="sc-badge">{stageObj.title}</span>
          <h2>{lesson.title} gemeistert!</h2>
          <p className="sc-muted">
            {settings.handsFree && countdown !== null
              ? `Weiter zu „${nextObj.title}“ in ${countdown} s …`
              : 'Bereit für die nächste Zeichen-Übung.'}
          </p>
          <div className="sc-row-gap">
            <button type="button" className="sc-btn outline" onClick={() => startLesson(lesson.id)}>
              Nochmal üben
            </button>
            <button type="button" className="sc-btn primary" onClick={() => startLesson(nextObj.id)}>
              Nächste Lektion →
            </button>
          </div>
        </div>
      ) : step && (
        <div className={`sc-card sc-lesson-board${justPassed ? ' hit' : ''}`}>
          <div className="sc-lesson-head">
            <div>
              <span className="sc-badge">{lesson.title}</span>
              <h2>{step.prompt}</h2>
              <p className="sc-muted">{step.tip}</p>
            </div>
            <div className="sc-row-gap">
              {lastEval && (
                <span className={`sc-score-pill ${lastEval.passed ? 'ok' : 'warn'}`}>
                  {lastEval.details}
                </span>
              )}
              <button
                type="button"
                className="sc-btn ghost sm"
                onClick={() => {
                  setStrokes([]);
                  setLastEval(null);
                  setPerspRay(null);
                }}
              >
                Löschen
              </button>
              <button
                type="button"
                className="sc-btn ghost sm"
                onClick={() => setJustPassed(true)}
                title="Schritt überspringen"
              >
                <IconSkip size={13} /> Weiter
              </button>
            </div>
          </div>

          {lastEval && (
            <div className={`sc-feedback-bar ${lastEval.passed ? 'ok' : 'warn'}`} role="status">
              {lastEval.feedback} (Ziel: mind. {step.passThreshold} %)
            </div>
          )}

          <div className="sc-canvas-frame">
            <SketchCanvas
              strokes={strokes}
              tool={settings.tool === 'eraser' ? 'pencil' : settings.tool}
              color="#f8fafc"
              size={settings.size}
              opacity={0.95}
              stabilizer={settings.stabilizer}
              onStrokeComplete={handleStrokeComplete}
              renderOverlay={renderOverlay}
            />
          </div>
        </div>
      )}
    </div>
  );
}
