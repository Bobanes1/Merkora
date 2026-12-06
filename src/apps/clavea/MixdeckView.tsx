/**
 * Clavea Studio – Dual-Deck DJ Mixdeck with Duolingo Learning Path (4 Stages / 12 Lessons),
 * Real-Time Beatmatching by Ear, 3-Band EQ Kills, Crossfader & Interactive Camelot Wheel.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconPause, IconPlay, IconRefresh, IconUpload } from '../../components/Icons';
import { recordDjLessonStars } from './claveaStore';
import type { NotationStyle } from './musicTheory';
import { claveaDj, type DeckEqState, type DeckId } from './synthAudio';
import {
  buildDjEqCurvePath,
  CAMELOT_WHEEL,
  camelotCompatible,
  DJ_BUILTIN_TRACKS,
  DJ_LESSONS,
  DJ_STAGES,
  evaluateBeatmatch,
  evaluateDjStep,
} from './synthMixData';

type Props = {
  notation: NotationStyle;
  djStars: Record<string, number>;
  handsFree: boolean;
};

type DeckUiState = {
  trackId: string;
  customTitle: string;
  camelot: string;
  playing: boolean;
  pitchPct: number;
  effectiveBpm: number;
  progress: number;
  peaks: number[];
  eq: DeckEqState;
};

const CURVE_OFFSETS = [0, 44, 62, 24, -26, -60, -40, 8];

const DEFAULT_EQ: DeckEqState = {
  low: 0,
  mid: 0,
  high: 0,
  killLow: false,
  killMid: false,
  killHigh: false,
};

const initDeckState = (idx: number): DeckUiState => {
  const tr = DJ_BUILTIN_TRACKS[idx] ?? DJ_BUILTIN_TRACKS[0];
  return {
    trackId: tr.id,
    customTitle: '',
    camelot: tr.camelot,
    playing: false,
    pitchPct: 0,
    effectiveBpm: tr.bpm,
    progress: 0,
    peaks: [],
    eq: { ...DEFAULT_EQ },
  };
};

export function MixdeckView({ notation, djStars, handsFree }: Props) {
  const nextRecommended = useMemo(
    () => DJ_LESSONS.find((l) => !(djStars[l.id] > 0)) ?? DJ_LESSONS[0],
    [djStars],
  );

  const [mode, setMode] = useState<'path' | 'free'>('path');
  const [lessonView, setLessonView] = useState<'tree' | 'active'>('tree');
  const [lessonId, setLessonId] = useState(nextRecommended.id);
  const [stepIdx, setStepIdx] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [justPassed, setJustPassed] = useState(false);
  const [stepArmed, setStepArmed] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const [deckA, setDeckA] = useState<DeckUiState>(() => initDeckState(0));
  const [deckB, setDeckB] = useState<DeckUiState>(() => initDeckState(1));
  const [crossfader, setCrossfader] = useState(0);
  const [blindBeatmatch, setBlindBeatmatch] = useState(false);
  const [matchResult, setMatchResult] = useState<{ score: number; passed: boolean; feedback: string } | null>(null);

  const waveRefA = useRef<HTMLCanvasElement | null>(null);
  const waveRefB = useRef<HTMLCanvasElement | null>(null);
  const fileRefA = useRef<HTMLInputElement | null>(null);
  const fileRefB = useRef<HTMLInputElement | null>(null);

  const lesson = DJ_LESSONS.find((l) => l.id === lessonId) ?? DJ_LESSONS[0];
  const lessonStep =
    mode === 'path' && lessonView === 'active' && !completed ? lesson.steps[stepIdx] : undefined;
  const stageObj = DJ_STAGES.find((s) => s.id === lesson.stage) ?? DJ_STAGES[0];

  // Load default built-in beats on mount, clean up audio on unmount
  useEffect(() => {
    claveaDj.loadBuiltinTrack('A', DJ_BUILTIN_TRACKS[0]);
    claveaDj.loadBuiltinTrack('B', DJ_BUILTIN_TRACKS[1]);
    return () => claveaDj.stopAll();
  }, []);

  // Poll audio playback progress & draw waveforms
  useEffect(() => {
    let raf = 0;
    let lastDraw = 0;
    const drawWave = (canvas: HTMLCanvasElement | null, peaks: number[], progress: number, accent: string) => {
      if (!canvas) return;
      const w = 320;
      const h = 58;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, w, h);

      const list = peaks.length ? peaks : Array.from({ length: 80 }, (_, i) => (i % 4 === 0 ? 0.85 : 0.4));
      const bw = w / list.length;
      for (let i = 0; i < list.length; i += 4) {
        ctx.fillStyle = i % 16 === 0 ? 'rgba(248, 250, 252, 0.22)' : 'rgba(148, 163, 184, 0.12)';
        ctx.fillRect(Math.round(i * bw), 0, 1, h);
      }
      list.forEach((pk, i) => {
        const bh = Math.max(4, pk * (h - 10));
        const ratio = i / list.length;
        ctx.fillStyle = ratio <= progress ? accent : 'rgba(148,163,184,0.34)';
        ctx.fillRect(i * bw, (h - bh) / 2, Math.max(1.5, bw - 1), bh);
      });

      const px = progress * w;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px - 1, 0, 2, h);
    };

    const tick = (ts: number) => {
      if (ts - lastDraw > 36) {
        lastDraw = ts;
        const sa = claveaDj.getDeckSnapshot('A');
        const sb = claveaDj.getDeckSnapshot('B');
        setDeckA((p) => ({
          ...p,
          playing: sa.playing,
          effectiveBpm: sa.effectiveBpm,
          progress: sa.progress,
          peaks: sa.peaks,
        }));
        setDeckB((p) => ({
          ...p,
          playing: sb.playing,
          effectiveBpm: sb.effectiveBpm,
          progress: sb.progress,
          peaks: sb.peaks,
        }));
        drawWave(waveRefA.current, sa.peaks, sa.progress, '#22d3ee');
        drawWave(waveRefB.current, sb.peaks, sb.progress, '#f59e0b');
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const setDeckState = (id: DeckId, updater: (prev: DeckUiState) => DeckUiState) => {
    if (id === 'A') setDeckA(updater);
    else setDeckB(updater);
  };

  const selectTrack = (id: DeckId, trackId: string) => {
    const tr = DJ_BUILTIN_TRACKS.find((x) => x.id === trackId) ?? DJ_BUILTIN_TRACKS[0];
    claveaDj.loadBuiltinTrack(id, tr);
    claveaDj.setPitchPct(id, 0);
    setDeckState(id, (p) => ({
      ...p,
      trackId: tr.id,
      customTitle: '',
      camelot: tr.camelot,
      pitchPct: 0,
      effectiveBpm: tr.bpm,
    }));
  };

  const handleFile = async (id: DeckId, file?: File) => {
    if (!file) return;
    await claveaDj.loadAudioFile(id, file);
    setDeckState(id, (p) => ({ ...p, customTitle: file.name, playing: false }));
  };

  const startLesson = (id: string) => {
    const target = DJ_LESSONS.find((l) => l.id === id) ?? DJ_LESSONS[0];
    const trA = DJ_BUILTIN_TRACKS.find((x) => x.id === target.trackAId) ?? DJ_BUILTIN_TRACKS[0];
    const trB = DJ_BUILTIN_TRACKS.find((x) => x.id === target.trackBId) ?? DJ_BUILTIN_TRACKS[1];

    claveaDj.loadBuiltinTrack('A', trA);
    claveaDj.loadBuiltinTrack('B', trB);
    claveaDj.setPitchPct('A', 0);
    claveaDj.setPitchPct('B', target.initPitchB);
    claveaDj.setEq('A', DEFAULT_EQ);
    claveaDj.setEq('B', DEFAULT_EQ);
    const initXf = target.initCrossfader ?? 0;
    claveaDj.setCrossfader(initXf);

    setDeckA({
      trackId: trA.id,
      customTitle: '',
      camelot: trA.camelot,
      playing: false,
      pitchPct: 0,
      effectiveBpm: trA.bpm,
      progress: 0,
      peaks: [],
      eq: { ...DEFAULT_EQ },
    });
    setDeckB({
      trackId: trB.id,
      customTitle: '',
      camelot: trB.camelot,
      playing: false,
      pitchPct: target.initPitchB,
      effectiveBpm: trB.bpm * (1 + target.initPitchB / 100),
      progress: 0,
      peaks: [],
      eq: { ...DEFAULT_EQ },
    });
    setCrossfader(initXf);
    setBlindBeatmatch(false);
    setMatchResult(null);
    setLessonId(id);
    setStepIdx(0);
    setCompleted(false);
    setJustPassed(false);
    setCountdown(null);
    setStepArmed(true);
    setMode('path');
    setLessonView('active');
  };

  // Live DJ Lesson step evaluation
  const djEval = useMemo(() => {
    if (!lessonStep) return { score: 0, passed: false, feedback: '' };
    return evaluateDjStep(lessonStep, {
      bpmA: deckA.effectiveBpm,
      bpmB: deckB.effectiveBpm,
      crossfader,
      camelotA: deckA.camelot,
      camelotB: deckB.camelot,
      eqA: deckA.eq,
      eqB: deckB.eq,
    });
  }, [lessonStep, deckA.effectiveBpm, deckB.effectiveBpm, crossfader, deckA.camelot, deckB.camelot, deckA.eq, deckB.eq]);

  // Effect 1: Mark step passed when live deck controls match objective
  useEffect(() => {
    if (!lessonStep || !stepArmed || justPassed || completed) return;
    if (djEval.passed) {
      setStepArmed(false);
      setJustPassed(true);
    }
  }, [lessonStep, stepArmed, justPassed, completed, djEval.passed]);

  // Effect 2: Auto-advance to next step / complete lesson (isolated from deck progress ticks)
  useEffect(() => {
    if (mode !== 'path' || lessonView !== 'active' || !justPassed || completed) return;
    const t = window.setTimeout(() => {
      setJustPassed(false);
      if (stepIdx + 1 >= lesson.steps.length) {
        setCompleted(true);
        recordDjLessonStars(lesson.id, 3);
        if (handsFree) setCountdown(3);
      } else {
        setStepIdx((i) => i + 1);
        setStepArmed(true);
      }
    }, handsFree ? 580 : 750);
    return () => window.clearTimeout(t);
  }, [mode, lessonView, justPassed, completed, stepIdx, lesson.steps.length, lesson.id, handsFree]);

  // Auto-countdown between DJ lessons
  useEffect(() => {
    if (mode !== 'path' || lessonView !== 'active' || !completed || countdown === null) return;
    if (countdown <= 0) {
      const idx = DJ_LESSONS.findIndex((x) => x.id === lesson.id);
      const next = DJ_LESSONS[(idx + 1) % DJ_LESSONS.length];
      startLesson(next.id);
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lessonView, completed, countdown, lesson.id]);

  const startBeatmatchChallenge = () => {
    setMatchResult(null);
    const randomPitch = Number(((Math.random() * 10 - 5) || 3.2).toFixed(1));
    claveaDj.setPitchPct('A', 0);
    claveaDj.setPitchPct('B', randomPitch);
    setDeckA((p) => ({ ...p, pitchPct: 0 }));
    setDeckB((p) => ({ ...p, pitchPct: randomPitch }));
    claveaDj.setCrossfader(0);
    setCrossfader(0);
    if (!deckA.playing) claveaDj.togglePlay('A');
    if (!deckB.playing) claveaDj.togglePlay('B');
    setBlindBeatmatch(true);
  };

  const checkBeatmatch = () => {
    const sa = claveaDj.getDeckSnapshot('A');
    const sb = claveaDj.getDeckSnapshot('B');
    const res = evaluateBeatmatch(sa.effectiveBpm, sb.effectiveBpm);
    setMatchResult({ score: res.score, passed: res.passed, feedback: res.feedback });
    setBlindBeatmatch(false);
  };

  const syncBtoA = () => {
    const baseB = DJ_BUILTIN_TRACKS.find((x) => x.id === deckB.trackId)?.bpm ?? deckB.effectiveBpm;
    const neededPitch = (deckA.effectiveBpm / Math.max(40, baseB) - 1) * 100;
    const clamped = Math.max(-8, Math.min(8, Number(neededPitch.toFixed(1))));
    claveaDj.setPitchPct('B', clamped);
    setDeckB((p) => ({ ...p, pitchPct: clamped }));
  };

  const camelotStatus = camelotCompatible(deckA.camelot, deckB.camelot);
  const showPathTree = mode === 'path' && lessonView === 'tree';
  const isBlindLesson = Boolean(lessonStep?.hideBpmB);
  const djPct = completed
    ? 100
    : Math.round(((stepIdx + (justPassed ? 1 : 0)) / Math.max(1, lesson.steps.length)) * 100);
  const nextDjObj = DJ_LESSONS[(DJ_LESSONS.findIndex((x) => x.id === lesson.id) + 1) % DJ_LESSONS.length];

  const renderDeck = (
    id: DeckId,
    st: DeckUiState,
    waveRef: React.RefObject<HTMLCanvasElement>,
    fileRef: React.RefObject<HTMLInputElement>,
  ) => {
    const hideBpm = id === 'B' && (blindBeatmatch || isBlindLesson);
    const wheelDeg = Math.round(st.progress * 720);
    return (
      <section className={`cl-card cl-deck-card deck-${id.toLowerCase()}`}>
        <div className="cl-side-head">
          <b>Deck {id}</b>
          <div className="cl-row-gap">
            <span className="cl-badge">{st.camelot}</span>
            <span className="cl-badge">{hideBpm ? '??? BPM' : `${st.effectiveBpm.toFixed(1)} BPM`}</span>
          </div>
        </div>

        <div className="cl-row-gap">
          <select
            className="cl-select sm"
            aria-label={`Deck ${id} Track`}
            value={st.trackId}
            onChange={(e) => selectTrack(id, e.target.value)}
            style={{ flex: '1 1 130px' }}
          >
            {DJ_BUILTIN_TRACKS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.bpm} · {t.camelot})
              </option>
            ))}
          </select>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            hidden
            onChange={(e) => {
              void handleFile(id, e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button type="button" className="cl-btn outline sm" onClick={() => fileRef.current?.click()} title="Eigene MP3/WAV-Datei laden">
            <IconUpload size={12} /> Audio
          </button>
        </div>

        {st.customTitle && <small className="cl-muted">Geladen: {st.customTitle}</small>}

        <canvas ref={waveRef} className="cl-waveform-canvas" />

        <div className="cl-deck-mid">
          <div
            className={`cl-jogwheel${st.playing ? ' spin' : ''}`}
            style={{ transform: `rotate(${wheelDeg}deg)` }}
            aria-label={`Deck ${id} Jogwheel`}
          >
            <div className="cl-jog-marker" />
          </div>

          <div className="cl-deck-transport">
            <div className="cl-row-gap">
              <button type="button" className="cl-btn primary sm" onClick={() => claveaDj.togglePlay(id)}>
                {st.playing ? <IconPause size={13} /> : <IconPlay size={13} />} {st.playing ? 'Pause' : 'Play'}
              </button>
              <button type="button" className="cl-btn ghost sm" onClick={() => claveaDj.cueToStart(id)}>
                Cue
              </button>
            </div>
            <div className="cl-row-gap">
              <button type="button" className="cl-chip" onClick={() => claveaDj.nudgeDeck(id, -3)} title="Kurz abbremsen">
                « Nudge −
              </button>
              <button type="button" className="cl-chip" onClick={() => claveaDj.nudgeDeck(id, 3)} title="Kurz anschieben">
                Nudge + »
              </button>
            </div>
            <label className="cl-slider-lbl">
              <span>Pitch {st.pitchPct >= 0 ? `+${st.pitchPct.toFixed(1)}` : st.pitchPct.toFixed(1)} %</span>
              <input
                type="range"
                min={-8}
                max={8}
                step={0.1}
                value={st.pitchPct}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  claveaDj.setPitchPct(id, pct);
                  setDeckState(id, (p) => ({
                    ...p,
                    pitchPct: pct,
                    effectiveBpm: (DJ_BUILTIN_TRACKS.find((x) => x.id === p.trackId)?.bpm ?? 122) * (1 + pct / 100),
                  }));
                }}
              />
            </label>
          </div>
        </div>

        <svg
          className="cl-dj-eq-svg"
          viewBox="0 0 160 40"
          role="img"
          aria-label={`Deck ${id} 3-Band EQ Verlauf`}
        >
          <line x1="0" y1="15" x2="160" y2="15" stroke="rgba(148,163,184,0.22)" strokeDasharray="3 3" />
          <path
            d={buildDjEqCurvePath(st.eq, 160, 40)}
            fill="none"
            stroke={id === 'A' ? '#22d3ee' : '#f59e0b'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="cl-dj-eq">
          {(
            [
              ['low', 'killLow', 'LOW'],
              ['mid', 'killMid', 'MID'],
              ['high', 'killHigh', 'HIGH'],
            ] as const
          ).map(([bandKey, killKey, lbl]) => {
            const killed = st.eq[killKey];
            const val = st.eq[bandKey];
            return (
              <div key={bandKey} className="cl-eq-band-row">
                <button
                  type="button"
                  className={`cl-kill-btn${killed ? ' on' : ''}`}
                  onClick={() => {
                    const nextEq = { ...st.eq, [killKey]: !killed };
                    claveaDj.setEq(id, { [killKey]: !killed });
                    setDeckState(id, (p) => ({ ...p, eq: nextEq }));
                  }}
                >
                  {lbl} {killed ? 'OFF' : 'KILL'}
                </button>
                <input
                  type="range"
                  min={-24}
                  max={6}
                  step={1}
                  value={val}
                  aria-label={`Deck ${id} ${lbl} EQ`}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    const nextEq = { ...st.eq, [bandKey]: v };
                    claveaDj.setEq(id, { [bandKey]: v });
                    setDeckState(id, (p) => ({ ...p, eq: nextEq }));
                  }}
                />
                <small className="cl-muted">{val > 0 ? `+${val}` : val} dB</small>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="cl-dj-wrap">
      <div className="cl-side-head">
        <div className="cl-row-gap">
          <div className="cl-seg">
            <button type="button" className={mode === 'path' ? 'on' : ''} onClick={() => setMode('path')}>
              Lernpfad ({DJ_LESSONS.length})
            </button>
            <button type="button" className={mode === 'free' ? 'on' : ''} onClick={() => setMode('free')}>
              Freies Mixdeck
            </button>
          </div>

          {mode === 'free' && (
            <>
              <button type="button" className="cl-btn primary sm" onClick={startBeatmatchChallenge}>
                <IconPlay size={13} /> Beatmatch-Challenge (Nach Gehör)
              </button>
              {blindBeatmatch && (
                <button type="button" className="cl-btn outline sm" onClick={checkBeatmatch}>
                  <IconCheck size={13} /> Timing &amp; Tempo prüfen
                </button>
              )}
              <button type="button" className="cl-chip" onClick={syncBtoA} title="Passt Deck B automatisch an das Tempo von Deck A an">
                Sync B → A
              </button>
            </>
          )}
        </div>

        <span className={`cl-badge${camelotStatus.compatible ? ' ok' : ''}`}>
          Camelot ({deckA.camelot} → {deckB.camelot}): {camelotStatus.relation}
        </span>
      </div>

      {/* 1. DUOLINGO SKILL TREE FOR DJ MIXDECK */}
      {showPathTree ? (() => {
        const totalStars = Object.values(djStars).reduce((a, b) => a + b, 0);
        const maxStars = DJ_LESSONS.length * 3;
        const doneCount = DJ_LESSONS.filter((l) => (djStars[l.id] ?? 0) > 0).length;
        let gIdx = 0;

        return (
          <div className="cl-path-wrap">
            <div className="cl-path-hero">
              <div className="cl-path-stats">
                <span className="cl-badge">{doneCount} / {DJ_LESSONS.length} DJ-Lektionen</span>
                <span className="cl-star-pill">★ {totalStars} / {maxStars}</span>
              </div>
              <button type="button" className="cl-btn primary" onClick={() => startLesson(nextRecommended.id)}>
                <IconPlay size={14} /> Weiterlernen: {nextRecommended.title}
              </button>
            </div>

            <div className="cl-path-scroll">
              {DJ_STAGES.map((stage) => {
                const lessons = DJ_LESSONS.filter((l) => l.stage === stage.id);
                const stageDone = lessons.filter((l) => (djStars[l.id] ?? 0) > 0).length;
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
                        onClick={() => startLesson((lessons.find((l) => !(djStars[l.id] > 0)) ?? lessons[0]).id)}
                      >
                        <IconPlay size={12} /> Üben
                      </button>
                    </header>

                    <div className="cl-path-nodes">
                      {lessons.map((l) => {
                        const stars = djStars[l.id] ?? 0;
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
      })() : (
        <>
          {/* 2. FOCUSED DJ LESSON COACH BAR (ABOVE LIVE MIXER) */}
          {mode === 'path' && lessonView === 'active' && (
            <div className="cl-lesson-focus" style={{ maxWidth: '100%' }}>
              <div className="cl-lesson-topbar">
                <button
                  type="button"
                  className="cl-btn ghost sm"
                  onClick={() => {
                    claveaDj.stopAll();
                    setLessonView('tree');
                  }}
                >
                  ← DJ-Lernpfad
                </button>
                <div className="cl-lesson-prog-wrap">
                  <div className="cl-lesson-prog-track">
                    <div className="cl-lesson-prog-fill" style={{ width: `${djPct}%` }} />
                  </div>
                  <small className="cl-muted">{completed ? 'Fertig' : `${stepIdx + 1} / ${lesson.steps.length}`}</small>
                </div>
                <button type="button" className="cl-btn ghost sm" onClick={() => startLesson(lesson.id)} title="Neu starten">
                  <IconRefresh size={13} />
                </button>
              </div>

              {completed ? (
                <div className="cl-curr-done cl-card">
                  <div className="cl-stars-big">{'★'.repeat(djStars[lesson.id] ?? 3)}</div>
                  <span className="cl-badge">{stageObj.title}</span>
                  <h2>{lesson.title} gemeistert!</h2>
                  <p className="cl-muted">
                    {handsFree && countdown !== null
                      ? `Weiter zu „${nextDjObj.title}“ in ${countdown} s …`
                      : 'Bereit für die nächste DJ-Lektion.'}
                  </p>
                  <div className="cl-row-gap">
                    <button type="button" className="cl-btn outline" onClick={() => startLesson(lesson.id)}>
                      Nochmal üben
                    </button>
                    <button type="button" className="cl-btn primary" onClick={() => startLesson(nextDjObj.id)}>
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
                    <span className={`cl-score-badge${djEval.passed ? ' ok' : ''}`}>
                      {djEval.passed && <IconCheck size={12} />} {djEval.score} % · {djEval.feedback}
                    </span>
                  </div>
                </section>
              )}
            </div>
          )}

          {matchResult && mode === 'free' && (
            <div className={`cl-song-summary${matchResult.passed ? '' : ' warn'}`}>
              <b>Beatmatch: {matchResult.score} % · {matchResult.feedback}</b>
            </div>
          )}

          {/* LIVE DUAL-DECK MIXER CONSOLE */}
          <div className="cl-dj-grid">
            {renderDeck('A', deckA, waveRefA, fileRefA)}

            <section className="cl-card cl-mixer-center">
              <b>Master-Mixer &amp; Camelot Wheel</b>
              <label className="cl-slider-lbl" style={{ width: '100%', justifyContent: 'space-between' }}>
                <span>A</span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.02}
                  value={crossfader}
                  aria-label="Crossfader"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setCrossfader(v);
                    claveaDj.setCrossfader(v);
                  }}
                  style={{ flex: '1 1 120px' }}
                />
                <span>B</span>
              </label>

              <svg viewBox="0 0 260 260" className="cl-camelot-svg" role="img" aria-label="Camelot Wheel">
                {Array.from({ length: 12 }, (_, idx) => {
                  const num = idx + 1;
                  const angle = ((num - 1) * 30 - 90) * (Math.PI / 180);
                  const outerEntry = CAMELOT_WHEEL.find((c) => c.num === num && c.letter === 'B')!;
                  const innerEntry = CAMELOT_WHEEL.find((c) => c.num === num && c.letter === 'A')!;
                  const ox = 130 + Math.cos(angle) * 96;
                  const oy = 130 + Math.sin(angle) * 96;
                  const ix = 130 + Math.cos(angle) * 58;
                  const iy = 130 + Math.sin(angle) * 58;

                  const nodeFill = (code: string, isInner: boolean) => {
                    if (code === deckA.camelot) return '#22d3ee';
                    if (code === deckB.camelot) return '#f59e0b';
                    if (camelotCompatible(deckA.camelot, code).compatible) return 'rgba(16,185,129,0.28)';
                    return isInner ? '#111827' : '#182235';
                  };

                  const textFill = (code: string) =>
                    code === deckA.camelot || code === deckB.camelot ? '#090d16' : '#e2e8f0';

                  return (
                    <g key={num}>
                      <g
                        className="cl-circle-node"
                        onClick={() => setDeckB((p) => ({ ...p, camelot: outerEntry.code }))}
                      >
                        <circle cx={ox} cy={oy} r={17} fill={nodeFill(outerEntry.code, false)} stroke="#334155" strokeWidth={1.3} />
                        <text x={ox} y={oy + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill={textFill(outerEntry.code)}>
                          {outerEntry.code}
                        </text>
                      </g>
                      <g
                        className="cl-circle-node"
                        onClick={() => setDeckB((p) => ({ ...p, camelot: innerEntry.code }))}
                      >
                        <circle cx={ix} cy={iy} r={14} fill={nodeFill(innerEntry.code, true)} stroke="#334155" strokeWidth={1.2} />
                        <text x={ix} y={iy + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={textFill(innerEntry.code)}>
                          {innerEntry.code}
                        </text>
                      </g>
                    </g>
                  );
                })}
                <text x="130" y="126" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#22d3ee">
                  A: {deckA.camelot}
                </text>
                <text x="130" y="141" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#f59e0b">
                  B: {deckB.camelot}
                </text>
              </svg>

              <small className="cl-muted" style={{ textAlign: 'center' }}>
                Grüne Felder passen harmonisch zu Deck A ({notation === 'de' ? CAMELOT_WHEEL.find((c) => c.code === deckA.camelot)?.nameDe : CAMELOT_WHEEL.find((c) => c.code === deckA.camelot)?.nameInt}). Klicke ein Feld zum Testen auf Deck B.
              </small>
            </section>

            {renderDeck('B', deckB, waveRefB, fileRefB)}
          </div>
        </>
      )}
    </div>
  );
}
