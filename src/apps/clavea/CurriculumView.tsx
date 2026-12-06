/**
 * Clavea Studio – Duolingo-Style Learning Path & Hands-Free Lesson Player:
 * - Winding S-curve 5-stage visual skill tree with chapter banners, stars & pulsing next node
 * - Zero-Touch Hands-Free flow: instant step auto-advance (~280 ms), smart fresh-press guard
 *   (so holding a key never skips the next step), directional hint (↑ höher / ↓ tiefer),
 *   auto-countdown between lessons, and piano-key shortcuts (High C = Next, Low C = Repeat).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconPlay, IconRefresh } from '../../components/Icons';
import { studioAudio } from './audioEngine';
import { recordLessonStars, recordNoteAttempt } from './claveaStore';
import { CURRICULUM_LESSONS, CURRICULUM_STAGES, type CurriculumLesson } from './curriculum';
import { midiToName, type NotationStyle } from './musicTheory';
import { lessonStepsToSheetEvents } from './sheetMusic';
import { SheetMusicView } from './SheetMusicView';
import { StaffNotation } from './StaffNotation';
import type { KeyboardTarget } from './StudioKeyboard';

type Props = {
  notation: NotationStyle;
  activeMidis: Set<number>;
  lessonStars: Record<string, number>;
  handsFree: boolean;
  onToggleHandsFree: (on: boolean) => void;
  onTargetsChange: (targets: KeyboardTarget[]) => void;
};

// S-curve horizontal offsets (px) for a natural winding Duolingo path
const CURVE_OFFSETS = [0, 44, 62, 24, -26, -60, -40, 8];

export function CurriculumView({
  notation,
  activeMidis,
  lessonStars,
  handsFree,
  onToggleHandsFree,
  onTargetsChange,
}: Props) {
  const nextRecommended = useMemo(
    () => CURRICULUM_LESSONS.find((l) => !(lessonStars[l.id] > 0)) ?? CURRICULUM_LESSONS[0],
    [lessonStars],
  );

  const [viewMode, setViewMode] = useState<'path' | 'lesson'>('path');
  const [lessonId, setLessonId] = useState<string>(nextRecommended.id);
  const [stepIdx, setStepIdx] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [justHit, setJustHit] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [blindMode, setBlindMode] = useState(false);
  const [showMnemonics, setShowMnemonics] = useState(false);

  const advanceTimer = useRef<number | null>(null);
  // Notes that must be released before re-counting for the next step (prevents held-key double-skip)
  const lockedMidisRef = useRef<Set<number>>(new Set());
  const armedRef = useRef(true);
  const lastWrongMidisRef = useRef<string>('');

  const lesson: CurriculumLesson =
    CURRICULUM_LESSONS.find((l) => l.id === lessonId) ?? CURRICULUM_LESSONS[0];
  const step = viewMode === 'lesson' && !completed ? lesson.steps[stepIdx] : undefined;
  const stageObj = CURRICULUM_STAGES.find((s) => s.id === lesson.stage) ?? CURRICULUM_STAGES[0];
  const lessonSheetEvents = useMemo(
    () => (lesson.sheetLesson ? lessonStepsToSheetEvents(lesson.steps, lesson.beatsPerMeasure ?? 4) : []),
    [lesson],
  );
  const hideNames = Boolean(step?.hideNoteNames || blindMode);
  const hideKeys = Boolean(step?.hideKeyHints || blindMode);

  const startLesson = (id: string) => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    setLessonId(id);
    setStepIdx(0);
    setCompleted(false);
    setJustHit(false);
    setCountdown(null);
    setMistakes(0);
    lockedMidisRef.current = new Set(activeMidis);
    lastWrongMidisRef.current = '';
    setViewMode('lesson');
  };

  const backToPath = () => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    setCountdown(null);
    onTargetsChange([]);
    setViewMode('path');
  };

  // Sync expected keys onto StudioKeyboard (stays blank in blind sight-reading mode)
  useEffect(() => {
    if (viewMode !== 'lesson' || !step || hideKeys) {
      onTargetsChange([]);
      return;
    }
    onTargetsChange(
      step.targetMidis.map((m) => ({
        midi: m,
        hand: step.hand === 'left' || m < 60 ? 'left' : 'right',
      })),
    );
  }, [viewMode, step, hideKeys, onTargetsChange]);

  // Unlock keys once the player releases them between steps
  useEffect(() => {
    for (const m of Array.from(lockedMidisRef.current)) {
      if (!activeMidis.has(m)) {
        lockedMidisRef.current.delete(m);
      }
    }
    if (lockedMidisRef.current.size === 0) armedRef.current = true;
  }, [activeMidis]);

  // Compute live coaching hint if player presses wrong key(s)
  const wrongHint = (() => {
    if (!step || justHit || activeMidis.size === 0) return '';
    const targets = new Set(step.targetMidis);
    const wrong = Array.from(activeMidis).filter((m) => !targets.has(m) && !lockedMidisRef.current.has(m));
    if (!wrong.length) return '';
    const avgTarget = step.targetMidis.reduce((s, x) => s + x, 0) / step.targetMidis.length;
    const sample = wrong[wrong.length - 1];
    const dir = sample < avgTarget ? '↑ höher' : sample > avgTarget ? '↓ tiefer' : '';
    return `Gespielt: ${midiToName(sample, notation)} ${dir}`.trim();
  })();

  useEffect(() => {
    if (!wrongHint) return;
    if (lastWrongMidisRef.current !== wrongHint) {
      lastWrongMidisRef.current = wrongHint;
      setMistakes((m) => m + 1);
      if (step && step.targetMidis.length > 0) {
        recordNoteAttempt(step.targetMidis[0], false);
      }
    }
  }, [wrongHint, step]);

  // Effect 1: Detect hit when target keys are freshly held (only updates state, never cancels advance timer)
  useEffect(() => {
    if (viewMode !== 'lesson' || !step || completed || justHit) return;
    const blockedByHold = step.targetMidis.some((m) => lockedMidisRef.current.has(m));
    if (blockedByHold) return;

    const allHeld = step.targetMidis.every((m) => activeMidis.has(m));
    if (!allHeld) return;

    lastWrongMidisRef.current = '';
    lockedMidisRef.current = new Set(step.targetMidis);
    step.targetMidis.forEach((m) => recordNoteAttempt(m, true));
    setJustHit(true);
  }, [viewMode, activeMidis, step, completed, justHit]);

  // Effect 2: Advance after brief visual confirmation (isolated from activeMidis so releasing the key won't cancel it)
  useEffect(() => {
    if (viewMode !== 'lesson' || !justHit || completed) return;
    const delay = handsFree ? 240 : 360;
    const t = window.setTimeout(() => {
      setJustHit(false);
      if (stepIdx + 1 >= lesson.steps.length) {
        const earnedStars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
        setCompleted(true);
        recordLessonStars(lesson.id, earnedStars);
        onTargetsChange([]);
        if (handsFree) setCountdown(3);
      } else {
        setStepIdx((i) => i + 1);
      }
    }, delay);
    advanceTimer.current = t;
    return () => {
      window.clearTimeout(t);
    };
  }, [viewMode, justHit, completed, stepIdx, lesson.steps.length, lesson.id, handsFree, mistakes, onTargetsChange]);

  const goToNextLesson = () => {
    const idx = CURRICULUM_LESSONS.findIndex((x) => x.id === lesson.id);
    const next = CURRICULUM_LESSONS[(idx + 1) % CURRICULUM_LESSONS.length];
    startLesson(next.id);
  };

  // Piano-Key Shortcuts when lesson is completed (High key >= 84 = Next, Low key <= 48 = Repeat)
  useEffect(() => {
    if (viewMode !== 'lesson' || !completed) return;
    for (const m of activeMidis) {
      if (lockedMidisRef.current.has(m)) continue;
      if (m >= 84) {
        goToNextLesson();
        return;
      }
      if (m <= 48) {
        startLesson(lesson.id);
        return;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, completed, activeMidis, lesson.id]);

  // Hands-Free Auto-Countdown between lessons (isolated from activeMidis)
  useEffect(() => {
    if (viewMode !== 'lesson' || !completed || !handsFree || countdown === null) return;
    if (countdown <= 0) {
      goToNextLesson();
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, completed, handsFree, countdown]);

  const demoStep = () => {
    if (!step) return;
    if (step.mode === 'chord') {
      step.targetMidis.forEach((m) => studioAudio.playTimedNote(m, 0, 1.05, 0.72));
    } else {
      studioAudio.playTimedNote(step.targetMidis[0], 0, 0.85, 0.78);
    }
  };

  const finishedCount = Object.keys(lessonStars).length;
  const totalStars = Object.values(lessonStars).reduce((s, x) => s + x, 0);
  const maxStars = CURRICULUM_LESSONS.length * 3;

  // ==================== PATH MAP VIEW (Duolingo Style) ====================
  if (viewMode === 'path') {
    let globalNodeIdx = 0;
    return (
      <div className="cl-path-wrap">
        <div className="cl-path-topcard">
          <div className="cl-path-stats">
            <span className="cl-badge">{finishedCount} / {CURRICULUM_LESSONS.length} Lektionen</span>
            <span className="cl-star-pill">★ {totalStars} / {maxStars}</span>
            <label className="cl-check" title="Geht nach jeder richtig gespielten Taste sofort automatisch weiter">
              <input type="checkbox" checked={handsFree} onChange={(e) => onToggleHandsFree(e.target.checked)} />
              <span>Hands-Free Auto-Weiter</span>
            </label>
          </div>
          <button type="button" className="cl-btn primary" onClick={() => startLesson(nextRecommended.id)}>
            <IconPlay size={14} /> Weiterlernen: {nextRecommended.title}
          </button>
        </div>

        <div className="cl-path-scroll">
          {CURRICULUM_STAGES.map((stage) => {
            const lessons = CURRICULUM_LESSONS.filter((l) => l.stage === stage.id);
            const stageDone = lessons.filter((l) => (lessonStars[l.id] ?? 0) > 0).length;
            return (
              <section key={stage.id} className={`cl-path-chapter stage-${stage.id}`}>
                <header className="cl-chapter-banner">
                  <div>
                    <small>Kapitel {stage.id} · {stageDone}/{lessons.length} fertig</small>
                    <h3>{stage.title.replace(/^\d+\.\s*/, '')}</h3>
                    <p>{stage.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    className="cl-btn outline sm"
                    onClick={() => startLesson((lessons.find((l) => !(lessonStars[l.id] > 0)) ?? lessons[0]).id)}
                  >
                    <IconPlay size={12} /> Üben
                  </button>
                </header>

                <div className="cl-path-nodes">
                  {lessons.map((l) => {
                    const stars = lessonStars[l.id] ?? 0;
                    const done = stars > 0;
                    const isCurrent = l.id === nextRecommended.id;
                    const offset = CURVE_OFFSETS[globalNodeIdx % CURVE_OFFSETS.length];
                    globalNodeIdx++;
                    return (
                      <div
                        key={l.id}
                        className="cl-path-node-row"
                        style={{ '--offset-x': `${offset}px` } as React.CSSProperties}
                      >
                        {isCurrent && <span className="cl-node-callout">HIER WEITER</span>}
                        <button
                          type="button"
                          className={`cl-path-node${done ? ' done' : ''}${isCurrent ? ' current' : ''}`}
                          onClick={() => startLesson(l.id)}
                          aria-label={l.title}
                        >
                          <span className="cl-node-ring">
                            {done ? <IconCheck size={22} /> : <IconPlay size={20} />}
                          </span>
                          <span className="cl-node-stars" aria-hidden="true">
                            {[1, 2, 3].map((k) => (
                              <i key={k} className={k <= stars ? 'on' : ''}>★</i>
                            ))}
                          </span>
                        </button>
                        <div className="cl-node-label">
                          <b>{l.title}</b>
                          <small className="cl-muted">{l.focus}</small>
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

  // ==================== FOCUSED HANDS-FREE LESSON PLAYER ====================
  const stepPct = completed ? 100 : Math.round(((stepIdx + (justHit ? 1 : 0)) / Math.max(1, lesson.steps.length)) * 100);
  const idxInCourse = CURRICULUM_LESSONS.findIndex((x) => x.id === lesson.id);
  const nextLessonObj = CURRICULUM_LESSONS[(idxInCourse + 1) % CURRICULUM_LESSONS.length];

  return (
    <div className="cl-lesson-focus">
      <div className="cl-lesson-topbar">
        <button type="button" className="cl-btn ghost sm" onClick={backToPath}>
          ← Lernpfad
        </button>

        <div className="cl-lesson-prog-wrap" aria-label="Lektionsfortschritt">
          <div className="cl-lesson-prog-track">
            <div className="cl-lesson-prog-fill" style={{ width: `${stepPct}%` }} />
          </div>
          <small className="cl-muted">
            {completed ? 'Fertig' : `${stepIdx + 1} / ${lesson.steps.length}`}
          </small>
        </div>

        <div className="cl-row-gap">
          <button
            type="button"
            className={`cl-chip${blindMode ? ' on' : ''}`}
            onClick={() => setBlindMode((b) => !b)}
            title="Versteckt Notennamen & Tasten-Markierungen, damit du rein vom Notenblatt liest"
          >
            Nur vom Notenblatt {blindMode ? 'AN' : 'AUS'}
          </button>
          <button
            type="button"
            className={`cl-chip${showMnemonics ? ' on' : ''}`}
            onClick={() => setShowMnemonics((m) => !m)}
            title="Zeigt Einsteiger-Eselsbrücken (F-A-C-E / A-C-E-G) am rechten Rand"
          >
            Eselsbrücke
          </button>
          <label className="cl-check" title="Geht nach richtigem Ton automatisch zum nächsten Schritt & zur nächsten Lektion">
            <input type="checkbox" checked={handsFree} onChange={(e) => onToggleHandsFree(e.target.checked)} />
            <span>Hands-Free</span>
          </label>
          <button type="button" className="cl-btn ghost sm" onClick={() => startLesson(lesson.id)} title="Lektion neu starten">
            <IconRefresh size={13} />
          </button>
        </div>
      </div>

      {completed ? (
        <div className="cl-curr-done cl-card">
          <div className="cl-stars-big">{'★'.repeat(lessonStars[lesson.id] ?? 3)}</div>
          <span className="cl-badge">{stageObj.title}</span>
          <h2>{lesson.title} gemeistert!</h2>
          <p className="cl-muted">
            {handsFree && countdown !== null
              ? `Weiter zu „${nextLessonObj.title}“ in ${countdown} s …`
              : 'Bereit für die nächste Lektion im Lernpfad.'}
          </p>
          <div className="cl-row-gap">
            <button type="button" className="cl-btn outline" onClick={() => startLesson(lesson.id)}>
              Nochmal (Tiefe Taste ≤ C3)
            </button>
            <button type="button" className="cl-btn primary" onClick={goToNextLesson}>
              Nächste Lektion (Hohe Taste ≥ C6) →
            </button>
          </div>
        </div>
      ) : step && (
        <div className={`cl-step-card cl-music-stand${justHit ? ' hit' : ''}`}>
          <div className="cl-step-meta">
            <span className="cl-badge">{lesson.title}</span>
            {step.fingerHint && <span className="cl-badge">Finger: {step.fingerHint}</span>}
            <button type="button" className="cl-btn outline sm" onClick={demoStep}>
              <IconPlay size={12} /> Vorhören
            </button>
          </div>

          <h2 className="cl-stand-prompt">{step.prompt}</h2>
          <p className="cl-muted">{step.tip}</p>

          {hideNames ? (
            <div className="cl-blind-pill">
              Spiele {step.targetMidis.length > 1 ? `${step.targetMidis.length} Noten gleichzeitig` : 'die markierte Note'} direkt vom Notenblatt
            </div>
          ) : (
            <div className="cl-target-pills">
              {step.targetMidis.map((m) => {
                const pressed = activeMidis.has(m) && !lockedMidisRef.current.has(m);
                return (
                  <span key={m} className={`cl-note-pill big${pressed ? ' hit' : ''}`}>
                    {pressed && <IconCheck size={14} />} {midiToName(m, notation)}
                  </span>
                );
              })}
            </div>
          )}

          {wrongHint && !justHit && (
            <div className="cl-direction-hint" role="status">
              {wrongHint}
            </div>
          )}

          {lesson.sheetLesson ? (
            <SheetMusicView
              events={lessonSheetEvents}
              currentIndex={stepIdx}
              clef={lesson.clef ?? 'both'}
              keySig={lesson.keySig ?? 0}
              beatsPerMeasure={lesson.beatsPerMeasure ?? 4}
              barsPerSystem={4}
              notation={notation}
              feedback={justHit ? 'ok' : wrongHint ? 'bad' : null}
              showMnemonics={showMnemonics}
            />
          ) : (
            (step.showStaff || blindMode || lesson.stage <= 3) && (
              <div className="cl-curr-staff">
                <StaffNotation
                  targetMidis={step.targetMidis}
                  activeMidis={Array.from(activeMidis)}
                  showMnemonics={showMnemonics}
                  keySig={lesson.keySig ?? 0}
                />
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
