/**
 * Clavea Studio – Synthlab with Duolingo Learning Path (4 Stages / 12 Lessons),
 * Subtractive Synthesizer, 60-FPS Oscilloscope/Spectrum, Patch Challenges & EQ Ear Trainer.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconPlay, IconRefresh } from '../../components/Icons';
import { recordSynthLessonStars } from './claveaStore';
import { claveaSynth } from './synthAudio';
import {
  buildFilterCurvePath,
  EQ_BANDS,
  evaluateSynthStep,
  scorePatchSimilarity,
  SYNTH_CHALLENGES,
  SYNTH_LESSONS,
  SYNTH_PRESETS,
  SYNTH_STAGES,
  type SynthPatch,
  type SynthWave,
} from './synthMixData';

type Props = {
  activeMidis: Set<number>;
  synthStars: Record<string, number>;
  handsFree: boolean;
};

const WAVES: Array<{ id: SynthWave; label: string }> = [
  { id: 'sawtooth', label: 'Saw' },
  { id: 'square', label: 'Square' },
  { id: 'triangle', label: 'Tri' },
  { id: 'sine', label: 'Sine' },
];

const CURVE_OFFSETS = [0, 44, 62, 24, -26, -60, -40, 8];

export function SynthLabView({ activeMidis, synthStars, handsFree }: Props) {
  const nextRecommended = useMemo(
    () => SYNTH_LESSONS.find((l) => !(synthStars[l.id] > 0)) ?? SYNTH_LESSONS[0],
    [synthStars],
  );

  const [subMode, setSubMode] = useState<'path' | 'free' | 'challenge' | 'eq'>('path');
  const [lessonView, setLessonView] = useState<'tree' | 'active'>('tree');
  const [lessonId, setLessonId] = useState(nextRecommended.id);
  const [stepIdx, setStepIdx] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [justPassed, setJustPassed] = useState(false);
  const [stepArmed, setStepArmed] = useState(false);
  const [eqPickedLessonHz, setEqPickedLessonHz] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const [patch, setPatch] = useState<SynthPatch>(() => ({ ...SYNTH_PRESETS[0].patch }));
  const [challengeIdx, setChallengeIdx] = useState(0);

  // Free EQ Trainer state
  const [eqGainDb, setEqGainDb] = useState(10);
  const [eqTargetIdx, setEqTargetIdx] = useState(2);
  const [eqPickedIdx, setEqPickedIdx] = useState<number | null>(null);
  const [eqStreak, setEqStreak] = useState(0);

  const scopeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevMidisRef = useRef<Set<number>>(new Set());
  const patchRef = useRef(patch);
  patchRef.current = patch;

  const lesson = SYNTH_LESSONS.find((l) => l.id === lessonId) ?? SYNTH_LESSONS[0];
  const lessonStep =
    subMode === 'path' && lessonView === 'active' && !completed ? lesson.steps[stepIdx] : undefined;
  const stageObj = SYNTH_STAGES.find((s) => s.id === lesson.stage) ?? SYNTH_STAGES[0];

  // Route MIDI / QWERTY notes into synth
  useEffect(() => {
    for (const m of activeMidis) {
      if (!prevMidisRef.current.has(m)) claveaSynth.noteOn(m, patchRef.current, 0.82);
    }
    for (const m of prevMidisRef.current) {
      if (!activeMidis.has(m)) claveaSynth.noteOff(m);
    }
    prevMidisRef.current = new Set(activeMidis);
  }, [activeMidis]);

  useEffect(() => () => claveaSynth.allNotesOff(), []);

  // 60-FPS Oscilloscope & Spectrum
  useEffect(() => {
    let raf = 0;
    const timeBuf = new Uint8Array(512);
    const freqBuf = new Uint8Array(512);
    const draw = () => {
      const canvas = scopeCanvasRef.current;
      const analyser = claveaSynth.analyser;
      if (canvas) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = 680;
        const h = 104;
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.fillStyle = '#080c15';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(148,163,184,0.16)';
          ctx.beginPath();
          ctx.moveTo(w / 2, 8);
          ctx.lineTo(w / 2, h - 8);
          ctx.moveTo(8, h / 2);
          ctx.lineTo(w / 2 - 8, h / 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(148,163,184,0.55)';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText('OSZILLOSKOP', 12, 16);
          ctx.fillText('SPEKTRUM', w / 2 + 12, 16);

          if (analyser) {
            analyser.getByteTimeDomainData(timeBuf);
            analyser.getByteFrequencyData(freqBuf);
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2;
            ctx.beginPath();
            const leftW = w / 2 - 16;
            for (let i = 0; i < 256; i++) {
              const x = 8 + (i / 255) * leftW;
              const v = (timeBuf[i] - 128) / 128;
              const y = h / 2 + v * (h * 0.38);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();

            const rightStart = w / 2 + 10;
            const bars = 36;
            const barW = (w / 2 - 24) / bars;
            for (let i = 0; i < bars; i++) {
              const mag = freqBuf[i * 3] / 255;
              const bh = Math.max(2, mag * (h - 26));
              ctx.fillStyle = mag > 0.65 ? '#f59e0b' : '#818cf8';
              ctx.fillRect(rightStart + i * barW, h - 8 - bh, Math.max(2, barW - 2), bh);
            }
          }
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const startLesson = (id: string) => {
    const target = SYNTH_LESSONS.find((l) => l.id === id) ?? SYNTH_LESSONS[0];
    setLessonId(id);
    setStepIdx(0);
    setCompleted(false);
    setJustPassed(false);
    setEqPickedLessonHz(null);
    setMistakes(0);
    setCountdown(null);
    setPatch({ ...target.startPatch });
    setStepArmed(true);
    setSubMode('path');
    setLessonView('active');
    if (target.steps[0]?.kind === 'eq_pick' && target.steps[0].eqHz) {
      claveaSynth.playEqTestBurst(target.steps[0].eqHz, target.steps[0].eqGainDb ?? 10, true);
    }
  };

  // Evaluate current Synth Lesson param step
  const lessonEval = useMemo(() => {
    if (!lessonStep) return { score: 0, passed: false, feedback: '' };
    if (lessonStep.kind === 'eq_pick') {
      const ok = eqPickedLessonHz !== null && eqPickedLessonHz === lessonStep.eqHz;
      return {
        score: ok ? 100 : 0,
        passed: ok,
        feedback: ok ? 'Frequenz exakt erhört!' : 'Höre Mit EQ (A) vs. Bypass (B) und wähle das geboostete Band.',
      };
    }
    return evaluateSynthStep(lessonStep, patch);
  }, [lessonStep, patch, eqPickedLessonHz]);

  // Effect 1: Trigger pass state cleanly when target satisfied
  useEffect(() => {
    if (!lessonStep || !stepArmed || justPassed || completed) return;
    if (lessonEval.passed) {
      setStepArmed(false);
      setJustPassed(true);
      if (lessonStep.kind === 'param') claveaSynth.playPreviewRiff(patchRef.current);
    }
  }, [lessonStep, stepArmed, justPassed, completed, lessonEval.passed]);

  // Effect 2: Auto-Advance after confirmation delay (isolated from patch sliders!)
  useEffect(() => {
    if (subMode !== 'path' || lessonView !== 'active' || !justPassed || completed) return;
    const t = window.setTimeout(() => {
      setJustPassed(false);
      setEqPickedLessonHz(null);
      if (stepIdx + 1 >= lesson.steps.length) {
        const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
        setCompleted(true);
        recordSynthLessonStars(lesson.id, stars);
        if (handsFree) setCountdown(3);
      } else {
        const nextSt = lesson.steps[stepIdx + 1];
        setStepIdx((i) => i + 1);
        setStepArmed(true);
        if (nextSt?.kind === 'eq_pick' && nextSt.eqHz) {
          claveaSynth.playEqTestBurst(nextSt.eqHz, nextSt.eqGainDb ?? 10, true);
        }
      }
    }, handsFree ? 550 : 750);
    return () => window.clearTimeout(t);
  }, [subMode, lessonView, justPassed, completed, stepIdx, lesson, mistakes, handsFree]);

  // Countdown between completed lessons
  useEffect(() => {
    if (subMode !== 'path' || lessonView !== 'active' || !completed || countdown === null) return;
    if (countdown <= 0) {
      const idx = SYNTH_LESSONS.findIndex((x) => x.id === lesson.id);
      const next = SYNTH_LESSONS[(idx + 1) % SYNTH_LESSONS.length];
      startLesson(next.id);
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subMode, lessonView, completed, countdown, lesson.id]);

  const challenge = SYNTH_CHALLENGES[challengeIdx] ?? SYNTH_CHALLENGES[0];
  const challengeEval = useMemo(
    () => scorePatchSimilarity(patch, challenge.targetPatch),
    [patch, challenge],
  );

  const selectChallenge = (idx: number) => {
    setChallengeIdx(idx);
    setPatch({ ...SYNTH_CHALLENGES[idx].startPatch });
  };

  const nextEqRound = () => {
    const next = Math.floor(Math.random() * EQ_BANDS.length);
    setEqTargetIdx(next);
    setEqPickedIdx(null);
    claveaSynth.playEqTestBurst(EQ_BANDS[next].hz, eqGainDb, true);
  };

  const pickEqBand = (idx: number) => {
    if (eqPickedIdx !== null) return;
    setEqPickedIdx(idx);
    if (idx === eqTargetIdx) setEqStreak((s) => s + 1);
    else setEqStreak(0);
  };

  const showPathTree = subMode === 'path' && lessonView === 'tree';
  const showActiveEqLesson = subMode === 'path' && lessonView === 'active' && lessonStep?.kind === 'eq_pick';
  const showSynthRack =
    subMode === 'free' ||
    subMode === 'challenge' ||
    (subMode === 'path' && lessonView === 'active' && !completed && lessonStep?.kind === 'param');

  const synthLessonPct = completed
    ? 100
    : Math.round(((stepIdx + (justPassed ? 1 : 0)) / Math.max(1, lesson.steps.length)) * 100);
  const nextSynthObj =
    SYNTH_LESSONS[(SYNTH_LESSONS.findIndex((x) => x.id === lesson.id) + 1) % SYNTH_LESSONS.length];

  return (
    <div className="cl-synth-wrap">
      <div className="cl-side-head">
        <div className="cl-seg">
          <button
            type="button"
            className={subMode === 'path' ? 'on' : ''}
            onClick={() => setSubMode('path')}
          >
            Lernpfad ({SYNTH_LESSONS.length})
          </button>
          <button type="button" className={subMode === 'free' ? 'on' : ''} onClick={() => setSubMode('free')}>
            Freier Synth
          </button>
          <button
            type="button"
            className={subMode === 'challenge' ? 'on' : ''}
            onClick={() => {
              setSubMode('challenge');
              setPatch({ ...challenge.startPatch });
            }}
          >
            Sound nachbauen ({SYNTH_CHALLENGES.length})
          </button>
          <button type="button" className={subMode === 'eq' ? 'on' : ''} onClick={() => setSubMode('eq')}>
            EQ-Gehörtrainer
          </button>
        </div>

        <div className="cl-row-gap">
          {subMode !== 'eq' && !showPathTree ? (
            <button type="button" className="cl-btn primary sm" onClick={() => claveaSynth.playPreviewRiff(patch)}>
              <IconPlay size={13} /> Test-Riff abspielen
            </button>
          ) : subMode === 'eq' ? (
            <span className="cl-badge">EQ-Serie: {eqStreak}</span>
          ) : null}
        </div>
      </div>

      {!showPathTree && <canvas ref={scopeCanvasRef} className="cl-scope-canvas" />}

      {/* 1. DUOLINGO SKILL TREE FOR SYNTH & EQ */}
      {showPathTree && (() => {
        const totalStars = Object.values(synthStars).reduce((a, b) => a + b, 0);
        const maxStars = SYNTH_LESSONS.length * 3;
        const doneCount = SYNTH_LESSONS.filter((l) => (synthStars[l.id] ?? 0) > 0).length;
        let gIdx = 0;

        return (
          <div className="cl-path-wrap">
            <div className="cl-path-hero">
              <div className="cl-path-stats">
                <span className="cl-badge">{doneCount} / {SYNTH_LESSONS.length} Sound-Lektionen</span>
                <span className="cl-star-pill">★ {totalStars} / {maxStars}</span>
              </div>
              <button type="button" className="cl-btn primary" onClick={() => startLesson(nextRecommended.id)}>
                <IconPlay size={14} /> Weiterlernen: {nextRecommended.title}
              </button>
            </div>

            <div className="cl-path-scroll">
              {SYNTH_STAGES.map((stage) => {
                const lessons = SYNTH_LESSONS.filter((l) => l.stage === stage.id);
                const stageDone = lessons.filter((l) => (synthStars[l.id] ?? 0) > 0).length;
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
                        onClick={() => startLesson((lessons.find((l) => !(synthStars[l.id] > 0)) ?? lessons[0]).id)}
                      >
                        <IconPlay size={12} /> Üben
                      </button>
                    </header>

                    <div className="cl-path-nodes">
                      {lessons.map((l) => {
                        const stars = synthStars[l.id] ?? 0;
                        const done = stars > 0;
                        const isCur = l.id === nextRecommended.id;
                        const off = CURVE_OFFSETS[gIdx % CURVE_OFFSETS.length];
                        gIdx++;
                        return (
                          <div key={l.id} className="cl-path-node-row" style={{ '--offset-x': `${off}px` } as React.CSSProperties}>
                            {isCur && <span className="cl-node-callout">HIER WEITER</span>}
                            <button
                              type="button"
                              className={`cl-path-node${done ? ' done' : ''}${isCur ? ' current' : ''}`}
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
      })()}

      {/* 2. FOCUSED DUOLINGO SYNTH LESSON HEADER */}
      {subMode === 'path' && lessonView === 'active' && (
        <div className="cl-lesson-focus" style={{ maxWidth: '100%' }}>
          <div className="cl-lesson-topbar">
            <button type="button" className="cl-btn ghost sm" onClick={() => setLessonView('tree')}>
              ← Synth-Lernpfad
            </button>
            <div className="cl-lesson-prog-wrap">
              <div className="cl-lesson-prog-track">
                <div className="cl-lesson-prog-fill" style={{ width: `${synthLessonPct}%` }} />
              </div>
              <small className="cl-muted">{completed ? 'Fertig' : `${stepIdx + 1} / ${lesson.steps.length}`}</small>
            </div>
            <button type="button" className="cl-btn ghost sm" onClick={() => startLesson(lesson.id)} title="Neu starten">
              <IconRefresh size={13} />
            </button>
          </div>

          {completed ? (
            <div className="cl-curr-done cl-card">
              <div className="cl-stars-big">{'★'.repeat(synthStars[lesson.id] ?? 3)}</div>
              <span className="cl-badge">{stageObj.title}</span>
              <h2>{lesson.title} gemeistert!</h2>
              <p className="cl-muted">
                {handsFree && countdown !== null
                  ? `Weiter zu „${nextSynthObj.title}“ in ${countdown} s …`
                  : 'Bereit für die nächste Sound-Design-Lektion.'}
              </p>
              <div className="cl-row-gap">
                <button type="button" className="cl-btn outline" onClick={() => startLesson(lesson.id)}>
                  Nochmal üben
                </button>
                <button type="button" className="cl-btn primary" onClick={() => startLesson(nextSynthObj.id)}>
                  Nächste Lektion →
                </button>
              </div>
            </div>
          ) : lessonStep && (
            <section className={`cl-card cl-challenge-card${justPassed ? ' hit' : ''}`}>
              <div className="cl-side-head">
                <div>
                  <span className="cl-badge">{lesson.title}</span>
                  <h3 style={{ margin: '6px 0 2px' }}>{lessonStep.prompt}</h3>
                  <small className="cl-muted">{lessonStep.tip}</small>
                </div>
                <span className={`cl-score-badge${lessonEval.passed ? ' ok' : ''}`}>
                  {lessonEval.passed && <IconCheck size={12} />} {lessonEval.score} % · {lessonEval.feedback}
                </span>
              </div>
            </section>
          )}
        </div>
      )}

      {/* EQ LESSON PAD (inside Stage 4 of Lernpfad) */}
      {showActiveEqLesson && lessonStep?.eqHz && (
        <section className="cl-card">
          <div className="cl-row-gap">
            <button
              type="button"
              className="cl-btn primary"
              onClick={() => claveaSynth.playEqTestBurst(lessonStep.eqHz!, lessonStep.eqGainDb ?? 10, true)}
            >
              <IconPlay size={14} /> Mit EQ abspielen (A)
            </button>
            <button
              type="button"
              className="cl-btn outline"
              onClick={() => claveaSynth.playEqTestBurst(lessonStep.eqHz!, lessonStep.eqGainDb ?? 10, false)}
            >
              <IconPlay size={14} /> Bypass – Ohne EQ (B)
            </button>
          </div>
          <div className="cl-eq-grid">
            {EQ_BANDS.map((band) => {
              const picked = eqPickedLessonHz === band.hz;
              const isRight = band.hz === lessonStep.eqHz;
              const cls = [
                'cl-eq-btn',
                picked && isRight ? 'right' : '',
                picked && !isRight ? 'wrong' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={band.hz}
                  type="button"
                  className={cls}
                  disabled={justPassed}
                  onClick={() => {
                    setEqPickedLessonHz(band.hz);
                    if (band.hz !== lessonStep.eqHz) setMistakes((m) => m + 1);
                  }}
                >
                  <b>{band.label}</b>
                  <small className="cl-muted">{band.character}</small>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* FREE EQ EAR TRAINER */}
      {subMode === 'eq' && (
        <section className="cl-card">
          <div className="cl-side-head">
            <div>
              <b>EQ-Frequenz-Trainer: Welche Frequenz wurde geboostet (+{eqGainDb} dB)?</b>
              <p className="cl-muted" style={{ margin: '2px 0 0' }}>
                Wechsle per A/B zwischen „Mit EQ“ und „Bypass“, um den Frequenz-Charakter direkt im Mix zu hören.
              </p>
            </div>
            <div className="cl-seg">
              {([10, 7, 5] as const).map((db) => (
                <button key={db} type="button" className={eqGainDb === db ? 'on' : ''} onClick={() => setEqGainDb(db)}>
                  +{db} dB
                </button>
              ))}
            </div>
          </div>

          <div className="cl-row-gap">
            <button
              type="button"
              className="cl-btn primary"
              onClick={() => claveaSynth.playEqTestBurst(EQ_BANDS[eqTargetIdx].hz, eqGainDb, true)}
            >
              <IconPlay size={14} /> Mit EQ abspielen (A)
            </button>
            <button
              type="button"
              className="cl-btn outline"
              onClick={() => claveaSynth.playEqTestBurst(EQ_BANDS[eqTargetIdx].hz, eqGainDb, false)}
            >
              <IconPlay size={14} /> Bypass – Ohne EQ (B)
            </button>
            <button type="button" className="cl-btn ghost" onClick={nextEqRound}>
              <IconRefresh size={13} /> Nächste Frequenz →
            </button>
          </div>

          <div className="cl-eq-grid">
            {EQ_BANDS.map((band, idx) => {
              const picked = eqPickedIdx === idx;
              const right = idx === eqTargetIdx;
              const cls = [
                'cl-eq-btn',
                eqPickedIdx !== null && right ? 'right' : '',
                picked && !right ? 'wrong' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={band.hz}
                  type="button"
                  className={cls}
                  disabled={eqPickedIdx !== null}
                  onClick={() => pickEqBand(idx)}
                >
                  <b>{band.label}</b>
                  <small className="cl-muted">{band.character}</small>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* CHALLENGE BANNER OR PRESET BAR */}
      {subMode === 'challenge' && (
        <section className={`cl-card cl-challenge-card${challengeEval.passed ? ' hit' : ''}`}>
          <div className="cl-chips">
            {SYNTH_CHALLENGES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                className={`cl-chip${challengeIdx === idx ? ' on' : ''}`}
                onClick={() => selectChallenge(idx)}
              >
                {c.title}
              </button>
            ))}
          </div>
          <div className="cl-side-head">
            <div>
              <b>{challenge.title}</b>
              <p className="cl-muted" style={{ margin: '2px 0 0' }}>{challenge.hint}</p>
            </div>
            <div className="cl-row-gap">
              <button type="button" className="cl-btn outline sm" onClick={() => claveaSynth.playPreviewRiff(challenge.targetPatch)}>
                <IconPlay size={12} /> Ziel-Sound (A)
              </button>
              <button type="button" className="cl-btn primary sm" onClick={() => claveaSynth.playPreviewRiff(patch)}>
                <IconPlay size={12} /> Mein Sound (B)
              </button>
              <span className={`cl-score-badge${challengeEval.passed ? ' ok' : ''}`}>
                {challengeEval.passed && <IconCheck size={12} />} {challengeEval.score} %
              </span>
            </div>
          </div>
          <div className="cl-feedback-row">
            <div className="cl-lesson-prog-track" style={{ flex: '1 1 160px' }}>
              <div className="cl-lesson-prog-fill" style={{ width: `${challengeEval.score}%` }} />
            </div>
            <span className="cl-muted">{challengeEval.feedback}</span>
          </div>
        </section>
      )}

      {subMode === 'free' && (
        <div className="cl-chips">
          <small className="cl-muted">Presets:</small>
          {SYNTH_PRESETS.map((pr) => (
            <button
              key={pr.id}
              type="button"
              className="cl-chip"
              onClick={() => {
                const next = { ...pr.patch };
                setPatch(next);
                claveaSynth.playPreviewRiff(next);
              }}
            >
              {pr.name}
            </button>
          ))}
        </div>
      )}

      {/* LIVE INTERACTIVE SYNTH RACK */}
      {showSynthRack && (
        <div className="cl-synth-rack">
          <section className="cl-card">
            <b>Oszillatoren (Osc 1 + 2)</b>
            <div className="cl-row-gap">
              <small className="cl-muted">Osc 1:</small>
              <div className="cl-seg">
                {WAVES.map((w) => (
                  <button
                    key={`w1-${w.id}`}
                    type="button"
                    className={patch.wave1 === w.id ? 'on' : ''}
                    onClick={() => setPatch((p) => ({ ...p, wave1: w.id }))}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="cl-row-gap">
              <small className="cl-muted">Osc 2:</small>
              <div className="cl-seg">
                {WAVES.map((w) => (
                  <button
                    key={`w2-${w.id}`}
                    type="button"
                    className={patch.wave2 === w.id ? 'on' : ''}
                    onClick={() => setPatch((p) => ({ ...p, wave2: w.id }))}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="cl-slider-lbl">
              <span>Detune {patch.detune} ct</span>
              <input type="range" min={-35} max={35} value={patch.detune} onChange={(e) => setPatch((p) => ({ ...p, detune: Number(e.target.value) }))} />
            </label>
            <label className="cl-slider-lbl">
              <span>Osc 2 Mix {Math.round(patch.mix2 * 100)} %</span>
              <input type="range" min={0} max={100} value={Math.round(patch.mix2 * 100)} onChange={(e) => setPatch((p) => ({ ...p, mix2: Number(e.target.value) / 100 }))} />
            </label>
          </section>

          <section className="cl-card">
            <b>Lowpass Filter</b>
            <svg
              className="cl-filter-svg"
              viewBox="0 0 220 56"
              role="img"
              aria-label={`Filterverlauf Cutoff ${Math.round(patch.cutoffHz)} Hz, Resonanz Q ${patch.resonance.toFixed(1)}`}
            >
              <line x1="0" y1="33" x2="220" y2="33" stroke="rgba(148,163,184,0.22)" strokeDasharray="3 3" />
              <line
                x1={Math.max(
                  2,
                  Math.min(
                    218,
                    ((Math.log10(Math.max(40, patch.cutoffHz)) - Math.log10(40)) /
                      (Math.log10(14000) - Math.log10(40))) *
                      220,
                  ),
                )}
                y1="2"
                x2={Math.max(
                  2,
                  Math.min(
                    218,
                    ((Math.log10(Math.max(40, patch.cutoffHz)) - Math.log10(40)) /
                      (Math.log10(14000) - Math.log10(40))) *
                      220,
                  ),
                )}
                y2="54"
                stroke="rgba(34,211,238,0.45)"
                strokeWidth="1.2"
              />
              <path
                d={buildFilterCurvePath(patch.cutoffHz, patch.resonance, 220, 56)}
                fill="none"
                stroke="#22d3ee"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <label className="cl-slider-lbl">
              <span>Cutoff {Math.round(patch.cutoffHz)} Hz</span>
              <input type="range" min={80} max={10000} step={20} value={patch.cutoffHz} onChange={(e) => setPatch((p) => ({ ...p, cutoffHz: Number(e.target.value) }))} />
            </label>
            <label className="cl-slider-lbl">
              <span>Resonanz Q {patch.resonance.toFixed(1)}</span>
              <input type="range" min={0.5} max={15} step={0.2} value={patch.resonance} onChange={(e) => setPatch((p) => ({ ...p, resonance: Number(e.target.value) }))} />
            </label>
            <b style={{ marginTop: 4 }}>Filter-LFO</b>
            <label className="cl-slider-lbl">
              <span>LFO Tempo {patch.lfoRate.toFixed(1)} Hz</span>
              <input type="range" min={0.2} max={12} step={0.2} value={patch.lfoRate} onChange={(e) => setPatch((p) => ({ ...p, lfoRate: Number(e.target.value) }))} />
            </label>
            <label className="cl-slider-lbl">
              <span>LFO Tiefe {patch.lfoDepth} Hz</span>
              <input type="range" min={0} max={2000} step={25} value={patch.lfoDepth} onChange={(e) => setPatch((p) => ({ ...p, lfoDepth: Number(e.target.value) }))} />
            </label>
          </section>

          <section className="cl-card">
            <b>ADSR Hüllkurve</b>
            <label className="cl-slider-lbl">
              <span>Attack {Math.round(patch.attack * 1000)} ms</span>
              <input type="range" min={5} max={1200} step={5} value={Math.round(patch.attack * 1000)} onChange={(e) => setPatch((p) => ({ ...p, attack: Number(e.target.value) / 1000 }))} />
            </label>
            <label className="cl-slider-lbl">
              <span>Decay {Math.round(patch.decay * 1000)} ms</span>
              <input type="range" min={40} max={1500} step={10} value={Math.round(patch.decay * 1000)} onChange={(e) => setPatch((p) => ({ ...p, decay: Number(e.target.value) / 1000 }))} />
            </label>
            <label className="cl-slider-lbl">
              <span>Sustain {Math.round(patch.sustain * 100)} %</span>
              <input type="range" min={0} max={100} value={Math.round(patch.sustain * 100)} onChange={(e) => setPatch((p) => ({ ...p, sustain: Number(e.target.value) / 100 }))} />
            </label>
            <label className="cl-slider-lbl">
              <span>Release {Math.round(patch.release * 1000)} ms</span>
              <input type="range" min={50} max={2200} step={10} value={Math.round(patch.release * 1000)} onChange={(e) => setPatch((p) => ({ ...p, release: Number(e.target.value) / 1000 }))} />
            </label>
          </section>
        </div>
      )}
    </div>
  );
}
