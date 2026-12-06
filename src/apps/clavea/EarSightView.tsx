/**
 * Clavea Studio – Endless Sheet-Music Sight-Reading, Real-Time Rhythm & Ear-Training View:
 * - Melodie vom Blatt (Endlos): 4-bar procedural scores across 11 key signatures (-5..+5)
 * - Rhythmus im Takt: count-in + live playhead evaluating pitch & timing accuracy
 * - Einzelnoten-Blitz: fast flashcard drill with adaptive weak-spot weighting
 * - Gehörbildung: interval & chord recognition via MIDI keyboard or click
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconPause, IconPlay, IconRefresh } from '../../components/Icons';
import { StudioLookaheadClock, studioAudio } from './audioEngine';
import {
  getWeakMidis,
  recordNoteAttempt,
  resetNoteStats,
  type NoteStatEntry,
} from './claveaStore';
import { midiToName, normPc, type NotationStyle } from './musicTheory';
import { generateSightPhrase, KEY_SIGNATURE_INFO, type SheetKeySig } from './sheetMusic';
import { SheetMusicView } from './SheetMusicView';
import { StaffNotation } from './StaffNotation';

type Props = {
  notation: NotationStyle;
  activeMidis: Set<number>;
  handsFree: boolean;
  noteStats: Record<number, NoteStatEntry>;
  onToggleHandsFree: (on: boolean) => void;
};

const INTERVALS = [
  { semi: 2, label: 'Große Sekunde (2)' },
  { semi: 3, label: 'Kleine Terz (♭3)' },
  { semi: 4, label: 'Große Terz (3)' },
  { semi: 5, label: 'Reine Quarte (4)' },
  { semi: 7, label: 'Reine Quinte (5)' },
  { semi: 8, label: 'Kleine Sexte (♭6)' },
  { semi: 9, label: 'Große Sexte (6)' },
  { semi: 11, label: 'Große Septime (7)' },
  { semi: 12, label: 'Oktave (8)' },
];

const EAR_CHORDS = [
  { id: 'maj', label: 'Dur (Major)', ivs: [0, 4, 7] },
  { id: 'min', label: 'Moll (Minor)', ivs: [0, 3, 7] },
  { id: 'dim', label: 'Vermindert (°)', ivs: [0, 3, 6] },
  { id: 'maj7', label: 'Major 7 (Maj7)', ivs: [0, 4, 7, 11] },
  { id: '7', label: 'Dominant 7 (7)', ivs: [0, 4, 7, 10] },
  { id: 'm7', label: 'Moll 7 (m7)', ivs: [0, 3, 7, 10] },
];

const KEY_LIST: SheetKeySig[] = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];

function randomSightMidi(clef: 'treble' | 'bass' | 'both', exclude?: number, weakMidis?: number[]): number {
  const treblePool = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77];
  const bassPool = [45, 47, 48, 50, 52, 53, 55, 57, 59, 60];
  const raw = clef === 'treble' ? treblePool : clef === 'bass' ? bassPool : [...bassPool, ...treblePool];
  const rawSet = new Set(raw);
  const weakInRange = (weakMidis ?? []).filter((m) => rawSet.has(m) && m !== exclude);
  if (weakInRange.length > 0 && Math.random() < 0.55) {
    return weakInRange[Math.floor(Math.random() * weakInRange.length)];
  }
  const pool = exclude !== undefined ? raw.filter((m) => m !== exclude) : raw;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function EarSightView({ notation, activeMidis, handsFree, noteStats, onToggleHandsFree }: Props) {
  const [subMode, setSubMode] = useState<'phrase' | 'rhythm' | 'sight' | 'ear'>('phrase');

  // Shared sight settings
  const [clef, setClef] = useState<'both' | 'treble' | 'bass'>('treble');
  const [keySig, setKeySig] = useState<SheetKeySig>(0);
  const [beatsPerMeasure, setBeatsPerMeasure] = useState<3 | 4>(4);
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
  const [showMnemonics, setShowMnemonics] = useState(false);
  const [focusWeak, setFocusWeak] = useState(false);

  const weakList = useMemo(() => getWeakMidis(noteStats, 6), [noteStats]);
  const weakMidiIds = useMemo(() => weakList.map((w) => w.midi), [weakList]);

  // Endless phrase mode state
  const [phrase, setPhrase] = useState(() =>
    generateSightPhrase({ bars: 4, beatsPerMeasure: 4, clef: 'treble', keySig: 0, difficulty: 1 }),
  );
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [phraseFeedback, setPhraseFeedback] = useState<'ok' | 'wrong' | null>(null);
  const [phrasesDone, setPhrasesDone] = useState(0);
  const [notesHitCount, setNotesHitCount] = useState(0);
  const lockedPhraseRef = useRef<Set<number>>(new Set());
  const phraseWrongLoggedRef = useRef(false);

  // Real-Time Rhythm Mode state
  const [rhythmBpm, setRhythmBpm] = useState(72);
  const [rhythmRunning, setRhythmRunning] = useState(false);
  const [rhythmCountIn, setRhythmCountIn] = useState<number | null>(null);
  const [rhythmBeat, setRhythmBeat] = useState<number | null>(null);
  const [rhythmCursor, setRhythmCursor] = useState(0);
  const [rhythmBadge, setRhythmBadge] = useState<{ kind: 'ok' | 'early' | 'late' | 'bad'; text: string } | null>(null);
  const [rhythmSummary, setRhythmSummary] = useState<{ hits: number; timedOk: number; total: number } | null>(null);

  const rhythmClockRef = useRef<StudioLookaheadClock | null>(null);
  const rhythmStartAudioRef = useRef(0);
  const rhythmBeatRef = useRef(0);
  const gradedEvRef = useRef<Set<number>>(new Set());
  const rhythmStatsRef = useRef({ hits: 0, timedOk: 0 });
  const lockedRhythmRef = useRef<Set<number>>(new Set());

  // Flashcard single-note state
  const [sightMidi, setSightMidi] = useState(() => randomSightMidi('treble'));
  const [sightRight, setSightRight] = useState(0);
  const [sightTotal, setSightTotal] = useState(0);
  const [sightFeedback, setSightFeedback] = useState<'ok' | 'wrong' | null>(null);
  const lockedSightRef = useRef<Set<number>>(new Set());
  const sightWrongLoggedRef = useRef(false);

  // Ear-training state
  const [earKind, setEarKind] = useState<'interval' | 'chord'>('interval');
  const [earBase, setEarBase] = useState(60);
  const [earAnswerIdx, setEarAnswerIdx] = useState(2);
  const [earPickedIdx, setEarPickedIdx] = useState<number | null>(null);
  const [earStreak, setEarStreak] = useState(0);
  const lockedEarRef = useRef<Set<number>>(new Set());
  const earTimerRef = useRef<number | null>(null);

  const stopRhythmRun = () => {
    rhythmClockRef.current?.stop();
    rhythmClockRef.current = null;
    setRhythmRunning(false);
    setRhythmCountIn(null);
    setRhythmBeat(null);
  };

  useEffect(() => () => {
    if (earTimerRef.current) window.clearTimeout(earTimerRef.current);
    rhythmClockRef.current?.stop();
  }, []);

  const regenPhrase = (
    nextClef = clef,
    nextKey = keySig,
    nextBeats = beatsPerMeasure,
    nextDiff = difficulty,
    useWeak = focusWeak,
  ) => {
    stopRhythmRun();
    setPhrase(
      generateSightPhrase({
        bars: 4,
        beatsPerMeasure: nextBeats,
        clef: nextClef,
        keySig: nextKey,
        difficulty: nextDiff,
        weakMidis: useWeak ? weakMidiIds : undefined,
      }),
    );
    setPhraseIdx(0);
    setPhraseFeedback(null);
    phraseWrongLoggedRef.current = false;
    setRhythmCursor(0);
    setRhythmBadge(null);
    setRhythmSummary(null);
    lockedPhraseRef.current = new Set(activeMidis);
  };

  // Unlock keys after release across all sub-modes
  useEffect(() => {
    for (const m of Array.from(lockedPhraseRef.current)) {
      if (!activeMidis.has(m)) lockedPhraseRef.current.delete(m);
    }
    for (const m of Array.from(lockedRhythmRef.current)) {
      if (!activeMidis.has(m)) lockedRhythmRef.current.delete(m);
    }
    for (const m of Array.from(lockedSightRef.current)) {
      if (!activeMidis.has(m)) lockedSightRef.current.delete(m);
    }
    for (const m of Array.from(lockedEarRef.current)) {
      if (!activeMidis.has(m)) lockedEarRef.current.delete(m);
    }
  }, [activeMidis]);

  // Phrase Mode Effect 1: Verify current chord/note event with fresh-press lock
  const currentPhraseEv = phrase.events[phraseIdx];
  useEffect(() => {
    if (subMode !== 'phrase' || !currentPhraseEv || phraseFeedback === 'ok' || activeMidis.size === 0) return;
    const req = currentPhraseEv.midis;
    if (req.some((m) => lockedPhraseRef.current.has(m))) return;

    const allHeld = req.every((m) => activeMidis.has(m));
    if (allHeld) {
      lockedPhraseRef.current = new Set(activeMidis);
      req.forEach((m) => recordNoteAttempt(m, true));
      phraseWrongLoggedRef.current = false;
      setNotesHitCount((n) => n + 1);
      setPhraseFeedback('ok');
    } else if (Array.from(activeMidis).some((m) => !lockedPhraseRef.current.has(m))) {
      if (!phraseWrongLoggedRef.current) {
        phraseWrongLoggedRef.current = true;
        req.forEach((m) => recordNoteAttempt(m, false));
      }
      setPhraseFeedback('wrong');
    }
  }, [activeMidis, subMode, currentPhraseEv, phraseFeedback]);

  // Phrase Mode Effect 2: Auto-advance cursor or generate next endless phrase
  useEffect(() => {
    if (subMode !== 'phrase' || phraseFeedback !== 'ok') return;
    const delay = phraseIdx + 1 >= phrase.events.length ? 420 : 210;
    const t = window.setTimeout(() => {
      phraseWrongLoggedRef.current = false;
      if (phraseIdx + 1 >= phrase.events.length) {
        setPhrasesDone((p) => p + 1);
        setPhrase(
          generateSightPhrase({
            bars: 4,
            beatsPerMeasure,
            clef,
            keySig,
            difficulty,
            weakMidis: focusWeak ? weakMidiIds : undefined,
          }),
        );
        setPhraseIdx(0);
      } else {
        setPhraseIdx((i) => i + 1);
      }
      setPhraseFeedback(null);
    }, delay);
    return () => window.clearTimeout(t);
  }, [subMode, phraseFeedback, phraseIdx, phrase.events.length, beatsPerMeasure, clef, keySig, difficulty, focusWeak, weakMidiIds]);

  // Rhythm Mode Clock + Animation loop
  const phraseTotalBeats = useMemo(
    () => Math.max(4, phrase.events.reduce((m, e) => Math.max(m, e.startBeat + e.durBeats), 0)),
    [phrase],
  );

  const startRhythmRun = () => {
    if (rhythmRunning) {
      stopRhythmRun();
      return;
    }
    const nextPhrase = generateSightPhrase({
      bars: 4,
      beatsPerMeasure,
      clef,
      keySig,
      difficulty,
      weakMidis: focusWeak ? weakMidiIds : undefined,
    });
    setPhrase(nextPhrase);
    setRhythmSummary(null);
    setRhythmBadge(null);
    setRhythmCursor(0);
    gradedEvRef.current.clear();
    rhythmStatsRef.current = { hits: 0, timedOk: 0 };
    lockedRhythmRef.current = new Set(activeMidis);
    setRhythmRunning(true);
    setRhythmCountIn(beatsPerMeasure);

    const clock = new StudioLookaheadClock(
      (stepIdx, audioTime) => {
        if (stepIdx < beatsPerMeasure) {
          studioAudio.playDrumAt(stepIdx === 0 ? 'accent' : 'click', audioTime);
          setRhythmCountIn(beatsPerMeasure - stepIdx);
        } else {
          if (stepIdx === beatsPerMeasure) {
            rhythmStartAudioRef.current = audioTime;
            setRhythmCountIn(null);
          }
          const beatNum = stepIdx - beatsPerMeasure;
          if (beatNum < phraseTotalBeats) {
            studioAudio.playDrumAt(beatNum % beatsPerMeasure === 0 ? 'accent' : 'click', audioTime);
          }
        }
      },
      { bpm: rhythmBpm, stepsPerBeat: 1 },
    );
    rhythmClockRef.current = clock;
    clock.start();
  };

  useEffect(() => {
    if (subMode !== 'rhythm' || !rhythmRunning || rhythmCountIn !== null) return;
    let raf = 0;
    const loop = () => {
      const elapsedSec = Math.max(0, studioAudio.getCurrentTime() - rhythmStartAudioRef.current);
      const curB = elapsedSec * (rhythmBpm / 60);
      rhythmBeatRef.current = curB;
      setRhythmBeat(curB);
      const upcomingIdx = phrase.events.findIndex((ev) => ev.startBeat >= curB - 0.18);
      if (upcomingIdx >= 0) setRhythmCursor(upcomingIdx);

      if (curB >= phraseTotalBeats + 0.5) {
        rhythmClockRef.current?.stop();
        rhythmClockRef.current = null;
        setRhythmRunning(false);
        setRhythmBeat(null);
        setRhythmSummary({
          hits: rhythmStatsRef.current.hits,
          timedOk: rhythmStatsRef.current.timedOk,
          total: phrase.events.length,
        });
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [subMode, rhythmRunning, rhythmCountIn, rhythmBpm, phrase.events, phraseTotalBeats]);

  // Evaluate key hits during active Rhythm Mode
  useEffect(() => {
    if (subMode !== 'rhythm' || !rhythmRunning || rhythmCountIn !== null || activeMidis.size === 0) return;
    const fresh = Array.from(activeMidis).filter((m) => !lockedRhythmRef.current.has(m));
    if (!fresh.length) return;
    lockedRhythmRef.current = new Set(activeMidis);

    const curB = rhythmBeatRef.current;
    let bestIdx = -1;
    let bestDist = 999;
    phrase.events.forEach((ev, idx) => {
      if (gradedEvRef.current.has(idx)) return;
      const d = Math.abs(ev.startBeat - curB);
      if (d < bestDist && d <= 0.95) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    if (bestIdx < 0) return;

    const targetEv = phrase.events[bestIdx];
    const pressed = fresh[0];
    const deltaMs = Math.round(((curB - targetEv.startBeat) / (rhythmBpm / 60)) * 1000);
    gradedEvRef.current.add(bestIdx);

    if (targetEv.midis.includes(pressed)) {
      recordNoteAttempt(pressed, true);
      rhythmStatsRef.current.hits++;
      if (Math.abs(deltaMs) <= 110) {
        rhythmStatsRef.current.timedOk++;
        setRhythmBadge({ kind: 'ok', text: `Perfekt (${deltaMs >= 0 ? '+' : ''}${deltaMs} ms)` });
      } else if (deltaMs < 0) {
        setRhythmBadge({ kind: 'early', text: `Zu früh (${Math.abs(deltaMs)} ms)` });
      } else {
        setRhythmBadge({ kind: 'late', text: `Zu spät (+${deltaMs} ms)` });
      }
    } else {
      recordNoteAttempt(targetEv.midis[0], false);
      setRhythmBadge({ kind: 'bad', text: `Falscher Ton (${midiToName(pressed, notation)})` });
    }
  }, [activeMidis, subMode, rhythmRunning, rhythmCountIn, phrase.events, rhythmBpm, notation]);

  // Flashcard Mode Effect 1: Verify live key presses
  useEffect(() => {
    if (subMode !== 'sight' || sightFeedback === 'ok' || activeMidis.size === 0) return;
    if (lockedSightRef.current.has(sightMidi)) return;

    if (activeMidis.has(sightMidi)) {
      lockedSightRef.current = new Set(activeMidis);
      recordNoteAttempt(sightMidi, true);
      sightWrongLoggedRef.current = false;
      setSightRight((r) => r + 1);
      setSightTotal((t) => t + 1);
      setSightFeedback('ok');
    } else if (Array.from(activeMidis).some((m) => !lockedSightRef.current.has(m))) {
      if (!sightWrongLoggedRef.current) {
        sightWrongLoggedRef.current = true;
        recordNoteAttempt(sightMidi, false);
      }
      setSightFeedback('wrong');
    }
  }, [activeMidis, subMode, sightMidi, sightFeedback]);

  // Flashcard Mode Effect 2: Auto-advance
  useEffect(() => {
    if (subMode !== 'sight' || sightFeedback !== 'ok') return;
    const t = window.setTimeout(() => {
      sightWrongLoggedRef.current = false;
      setSightFeedback(null);
      setSightMidi((cur) => randomSightMidi(clef, cur, focusWeak ? weakMidiIds : undefined));
    }, 280);
    return () => window.clearTimeout(t);
  }, [subMode, sightFeedback, clef, focusWeak, weakMidiIds]);

  const playEarPrompt = (base = earBase, idx = earAnswerIdx, kind = earKind) => {
    if (kind === 'interval') {
      const semi = INTERVALS[idx % INTERVALS.length].semi;
      studioAudio.playTimedNote(base, 0, 0.72, 0.72);
      studioAudio.playTimedNote(base + semi, 0.52, 0.85, 0.75);
    } else {
      const ivs = EAR_CHORDS[idx % EAR_CHORDS.length].ivs;
      ivs.forEach((iv, k) => studioAudio.playTimedNote(base + iv, k * 0.04, 1.25, 0.65));
    }
  };

  const nextEarRound = (kind = earKind) => {
    const nextBase = 56 + Math.floor(Math.random() * 10);
    const max = kind === 'interval' ? INTERVALS.length : EAR_CHORDS.length;
    const nextIdx = Math.floor(Math.random() * max);
    setEarBase(nextBase);
    setEarAnswerIdx(nextIdx);
    setEarPickedIdx(null);
    lockedEarRef.current = new Set(activeMidis);
    playEarPrompt(nextBase, nextIdx, kind);
  };

  const submitEarChoice = (idx: number) => {
    if (earPickedIdx !== null) return;
    setEarPickedIdx(idx);
    if (idx === earAnswerIdx) setEarStreak((s) => s + 1);
    else setEarStreak(0);
    if (handsFree) {
      if (earTimerRef.current) window.clearTimeout(earTimerRef.current);
      earTimerRef.current = window.setTimeout(() => nextEarRound(earKind), 950);
    }
  };

  // Allow answering Ear-Training directly on MIDI / Keyboard!
  useEffect(() => {
    if (subMode !== 'ear' || earPickedIdx !== null || activeMidis.size === 0) return;
    const freshMidis = Array.from(activeMidis).filter((m) => !lockedEarRef.current.has(m));
    if (!freshMidis.length) return;

    if (earKind === 'interval') {
      const targetMidi = earBase + INTERVALS[earAnswerIdx].semi;
      if (freshMidis.includes(targetMidi)) {
        lockedEarRef.current = new Set(activeMidis);
        submitEarChoice(earAnswerIdx);
      }
    } else {
      const reqPcs = EAR_CHORDS[earAnswerIdx].ivs.map((iv) => normPc(earBase + iv));
      const heldPcs = new Set(freshMidis.map(normPc));
      if (reqPcs.every((pc) => heldPcs.has(pc))) {
        lockedEarRef.current = new Set(activeMidis);
        submitEarChoice(earAnswerIdx);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMidis, subMode, earPickedIdx, earKind, earBase, earAnswerIdx]);

  const wrongPhraseHint = (() => {
    if (phraseFeedback !== 'wrong' || !currentPhraseEv || activeMidis.size === 0) return '';
    const m = Array.from(activeMidis).find((x) => !lockedPhraseRef.current.has(x));
    if (m === undefined) return '';
    const target = currentPhraseEv.midis[0];
    return `Gespielt: ${midiToName(m, notation)} · ${m < target ? '↑ höher' : '↓ tiefer'}`;
  })();

  const wrongSightHint = (() => {
    if (sightFeedback !== 'wrong' || activeMidis.size === 0) return '';
    const m = Array.from(activeMidis).find((x) => !lockedSightRef.current.has(x));
    if (m === undefined) return '';
    return `Gespielt: ${midiToName(m, notation)} · ${m < sightMidi ? '↑ höher' : '↓ tiefer'}`;
  })();

  const demoPhraseNote = () => {
    if (!currentPhraseEv) return;
    currentPhraseEv.midis.forEach((m, i) => studioAudio.playTimedNote(m, i * 0.03, 0.75, 0.7));
  };

  const options = earKind === 'interval' ? INTERVALS : EAR_CHORDS;

  return (
    <div className="cl-ear-wrap">
      <div className="cl-side-head">
        <div className="cl-seg">
          <button type="button" className={subMode === 'phrase' ? 'on' : ''} onClick={() => { stopRhythmRun(); setSubMode('phrase'); }}>
            Melodie vom Blatt (Endlos)
          </button>
          <button type="button" className={subMode === 'rhythm' ? 'on' : ''} onClick={() => setSubMode('rhythm')}>
            Rhythmus im Takt
          </button>
          <button type="button" className={subMode === 'sight' ? 'on' : ''} onClick={() => { stopRhythmRun(); setSubMode('sight'); }}>
            Einzelnoten-Blitz
          </button>
          <button type="button" className={subMode === 'ear' ? 'on' : ''} onClick={() => { stopRhythmRun(); setSubMode('ear'); }}>
            Gehörbildung
          </button>
        </div>

        <div className="cl-row-gap">
          <label className="cl-check">
            <input type="checkbox" checked={handsFree} onChange={(e) => onToggleHandsFree(e.target.checked)} />
            <span>Hands-Free Auto-Weiter</span>
          </label>

          {subMode !== 'ear' ? (
            <>
              <div className="cl-seg">
                {(['treble', 'bass', 'both'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={clef === c ? 'on' : ''}
                    onClick={() => {
                      setClef(c);
                      regenPhrase(c, keySig, beatsPerMeasure, difficulty);
                      setSightMidi(randomSightMidi(c, undefined, focusWeak ? weakMidiIds : undefined));
                      setSightFeedback(null);
                    }}
                  >
                    {c === 'both' ? 'Beide' : c === 'treble' ? 'Violin' : 'Bass'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={`cl-chip${showMnemonics ? ' on' : ''}`}
                onClick={() => setShowMnemonics((s) => !s)}
                title="Zeigt Eselsbrücken (F-A-C-E / A-C-E-G) am rechten Systemrand"
              >
                Eselsbrücke
              </button>
              <button
                type="button"
                className={`cl-chip${focusWeak ? ' on' : ''}`}
                onClick={() => {
                  const next = !focusWeak;
                  setFocusWeak(next);
                  regenPhrase(clef, keySig, beatsPerMeasure, difficulty, next);
                }}
                title="Gewichtet den Generator gezielt auf Noten mit niedriger Trefferquote"
              >
                Problemnoten-Fokus
              </button>
              <span className="cl-badge">
                {subMode === 'phrase'
                  ? `Linien: ${phrasesDone} · Noten: ${notesHitCount}`
                  : subMode === 'rhythm'
                    ? `${rhythmBpm} BPM`
                    : `Treffer: ${sightRight} / ${sightTotal}`}
              </span>
            </>
          ) : (
            <>
              <div className="cl-seg">
                <button
                  type="button"
                  className={earKind === 'interval' ? 'on' : ''}
                  onClick={() => {
                    setEarKind('interval');
                    nextEarRound('interval');
                  }}
                >
                  Intervalle
                </button>
                <button
                  type="button"
                  className={earKind === 'chord' ? 'on' : ''}
                  onClick={() => {
                    setEarKind('chord');
                    nextEarRound('chord');
                  }}
                >
                  Akkorde
                </button>
              </div>
              <span className="cl-badge">Serie: {earStreak}</span>
            </>
          )}
        </div>
      </div>

      {subMode !== 'ear' && weakList.length > 0 && (
        <div className="cl-weak-strip">
          <small className="cl-muted">Problemnoten:</small>
          {weakList.map((w) => (
            <span key={w.midi} className="cl-chip">
              {midiToName(w.midi, notation)} ({Math.round(w.acc * 100)} %)
            </span>
          ))}
          <button type="button" className="cl-btn ghost sm" onClick={resetNoteStats}>
            Zurücksetzen
          </button>
        </div>
      )}

      {subMode === 'phrase' || subMode === 'rhythm' ? (
        <section className="cl-card cl-sight-card">
          <div className="cl-sheet-controls">
            <label className="cl-field-inline">
              <span>Tonart:</span>
              <select
                className="cl-select sm"
                value={keySig}
                onChange={(e) => {
                  const k = Number(e.target.value) as SheetKeySig;
                  setKeySig(k);
                  regenPhrase(clef, k, beatsPerMeasure, difficulty);
                }}
              >
                {KEY_LIST.map((k) => {
                  const info = KEY_SIGNATURE_INFO[k];
                  return (
                    <option key={k} value={k}>
                      {notation === 'de' ? info.labelDe : info.labelInt}
                    </option>
                  );
                })}
              </select>
            </label>

            <div className="cl-seg" role="group" aria-label="Schwierigkeit">
              {([1, 2, 3] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={difficulty === d ? 'on' : ''}
                  onClick={() => {
                    setDifficulty(d);
                    regenPhrase(clef, keySig, beatsPerMeasure, d);
                  }}
                >
                  Stufe {d}
                </button>
              ))}
            </div>

            <div className="cl-seg" role="group" aria-label="Taktart">
              {([4, 3] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  className={beatsPerMeasure === b ? 'on' : ''}
                  onClick={() => {
                    setBeatsPerMeasure(b);
                    regenPhrase(clef, keySig, b, difficulty);
                  }}
                >
                  {b}/4
                </button>
              ))}
            </div>

            {subMode === 'rhythm' ? (
              <>
                <button type="button" className="cl-btn primary sm" onClick={startRhythmRun}>
                  {rhythmRunning ? <IconPause size={13} /> : <IconPlay size={13} />}{' '}
                  {rhythmCountIn !== null
                    ? `Einzähler: ${rhythmCountIn}`
                    : rhythmRunning
                      ? 'Stoppen'
                      : 'Rhythmus-Lauf starten'}
                </button>
                <label className="cl-slider-lbl">
                  <span>{rhythmBpm} BPM</span>
                  <input type="range" min={50} max={130} value={rhythmBpm} onChange={(e) => setRhythmBpm(Number(e.target.value))} />
                </label>
              </>
            ) : (
              <>
                <button type="button" className="cl-btn outline sm" onClick={demoPhraseNote}>
                  <IconPlay size={12} /> Ton vorhören
                </button>
                <button type="button" className="cl-btn ghost sm" onClick={() => regenPhrase()}>
                  <IconRefresh size={13} /> Neue Melodie
                </button>
              </>
            )}
          </div>

          <SheetMusicView
            events={phrase.events}
            currentIndex={subMode === 'rhythm' ? rhythmCursor : phraseIdx}
            clef={clef}
            keySig={keySig}
            beatsPerMeasure={beatsPerMeasure}
            barsPerSystem={4}
            notation={notation}
            feedback={
              subMode === 'rhythm'
                ? rhythmBadge?.kind === 'bad'
                  ? 'bad'
                  : rhythmBadge
                    ? 'ok'
                    : null
                : phraseFeedback === 'ok'
                  ? 'ok'
                  : phraseFeedback === 'wrong'
                    ? 'bad'
                    : null
            }
            showMnemonics={showMnemonics}
            title={subMode === 'rhythm' ? 'Rhythmus & Timing im Takt' : 'Endlos-Vom-Blatt-Training'}
            playheadBeat={subMode === 'rhythm' ? rhythmBeat : null}
          />

          <div className="cl-row-gap">
            {subMode === 'rhythm' ? (
              <>
                {rhythmBadge && (
                  <span className={`cl-timing-badge ${rhythmBadge.kind}`}>{rhythmBadge.text}</span>
                )}
                {rhythmSummary && (
                  <span className="cl-score-badge">
                    Ergebnis · Tonhöhe: {Math.round((rhythmSummary.hits / Math.max(1, rhythmSummary.total)) * 100)} % · Im Takt:{' '}
                    {Math.round((rhythmSummary.timedOk / Math.max(1, rhythmSummary.total)) * 100)} %
                  </span>
                )}
                {!rhythmBadge && !rhythmSummary && (
                  <span className="cl-muted">
                    Starte den Lauf: 1 Takt Einzähler, dann jede Note genau auf dem goldenen Playhead anschlagen.
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="cl-muted">
                  Note {Math.min(phrase.events.length, phraseIdx + 1)} / {phrase.events.length} · Ohne Tastenbeleuchtung direkt vom Notensystem spielen
                </span>
                {wrongPhraseHint && <span className="cl-direction-hint">{wrongPhraseHint}</span>}
              </>
            )}
          </div>
        </section>
      ) : subMode === 'sight' ? (
        <section className={`cl-card cl-sight-card${sightFeedback === 'ok' ? ' hit' : ''}`}>
          <b>Spiele die angezeigte Note auf deinem MIDI-Keyboard oder der Klaviatur — geht sofort automatisch weiter:</b>
          <div className="cl-sight-staff">
            <StaffNotation
              clef={clef}
              targetMidis={[sightMidi]}
              activeMidis={Array.from(activeMidis)}
              showMnemonics={showMnemonics}
              keySig={keySig}
            />
          </div>
          <div className="cl-row-gap">
            {sightFeedback === 'ok' && (
              <span className="cl-note-pill hit">
                <IconCheck size={13} /> {midiToName(sightMidi, notation)}
              </span>
            )}
            {wrongSightHint && <span className="cl-direction-hint">{wrongSightHint}</span>}
            <button
              type="button"
              className="cl-btn ghost sm"
              onClick={() => setSightMidi((c) => randomSightMidi(clef, c, focusWeak ? weakMidiIds : undefined))}
            >
              <IconRefresh size={13} /> Überspringen
            </button>
          </div>
        </section>
      ) : (
        <section className="cl-card cl-ear-card">
          <div className="cl-row-gap">
            <button type="button" className="cl-btn primary" onClick={() => playEarPrompt()}>
              <IconPlay size={14} /> Nochmal abspielen
            </button>
            <button type="button" className="cl-btn outline" onClick={() => nextEarRound()}>
              Nächste Frage →
            </button>
            <span className="cl-badge">
              Grundton: {midiToName(earBase, notation)} (direkt per MIDI nachspielen oder klicken)
            </span>
          </div>

          <div className="cl-ear-options">
            {options.map((opt, idx) => {
              const isPicked = earPickedIdx === idx;
              const isRight = idx === earAnswerIdx;
              const cls = [
                'cl-ear-opt',
                earPickedIdx !== null && isRight ? 'right' : '',
                isPicked && !isRight ? 'wrong' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={opt.label}
                  type="button"
                  className={cls}
                  disabled={earPickedIdx !== null}
                  onClick={() => submitEarChoice(idx)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
