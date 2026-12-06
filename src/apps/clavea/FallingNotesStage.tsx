/**
 * Clavea Studio – 60-FPS Falling-Notes Player (Synthesia-Style):
 * - Pixel-aligned to StudioKeyboard via computeKeyGeometry
 * - Wait-Mode (pauses exactly on the hit line until expected keys are pressed) & Real-Time Flow Mode
 * - Hand filter (both / right / left), Tempo 25-130%, A-B Measure Loop, Song Browser (12 songs)
 * - Built-in .mid File Upload / Drag-&-Drop parser!
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconPause, IconPlay, IconRefresh, IconUpload } from '../../components/Icons';
import { StudioLookaheadClock, studioAudio } from './audioEngine';
import { recordNoteAttempt, recordSongBest, type KeyCount } from './claveaStore';
import { parseMidiFile } from './midiParser';
import { midiToName, type NotationStyle } from './musicTheory';
import { CLAVEA_SONGS, type ClaveaSong, type SongLevel } from './songs';
import { computeKeyGeometry, keyRangeForCount, type KeyboardTarget } from './StudioKeyboard';
import { StaffNotation } from './StaffNotation';
import { SheetMusicView } from './SheetMusicView';
import { songNotesToSheetEvents, type SheetKeySig } from './sheetMusic';

type HandFilter = 'both' | 'right' | 'left';
type SongViewMode = 'sheet' | 'combo' | 'bars';

function keyPcToSheetSig(keyPc: number): SheetKeySig {
  if (keyPc === 7) return 1;
  if (keyPc === 2) return 2;
  if (keyPc === 5) return -1;
  if (keyPc === 10) return -2;
  return 0;
}

type Props = {
  keyCount: KeyCount;
  notation: NotationStyle;
  activeMidis: Set<number>;
  songBestPct: Record<string, number>;
  onTargetsChange: (targets: KeyboardTarget[]) => void;
};

export function FallingNotesStage({
  keyCount,
  notation,
  activeMidis,
  songBestPct,
  onTargetsChange,
}: Props) {
  const [customSongs, setCustomSongs] = useState<ClaveaSong[]>([]);
  const allSongs = useMemo(() => [...customSongs, ...CLAVEA_SONGS], [customSongs]);
  const [levelFilter, setLevelFilter] = useState<'all' | SongLevel>('all');
  const [songId, setSongId] = useState(CLAVEA_SONGS[0].id);
  const [playing, setPlaying] = useState(false);
  const [waitMode, setWaitMode] = useState(true);
  const [countInOn, setCountInOn] = useState(true);
  const [countInVal, setCountInVal] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<SongViewMode>('combo');
  const [showKeyHints, setShowKeyHints] = useState(true);
  const [hand, setHand] = useState<HandFilter>('both');
  const [tempoPct, setTempoPct] = useState(100);
  const [loopOn, setLoopOn] = useState(false);
  const [loopStartBar, setLoopStartBar] = useState(1);
  const [loopEndBar, setLoopEndBar] = useState(4);
  const [curBeat, setCurBeat] = useState(0);
  const [waitStatus, setWaitStatus] = useState<string>('');
  const [hits, setHits] = useState(0);
  const [totalChecked, setTotalChecked] = useState(0);
  const [songSummary, setSongSummary] = useState<{
    accuracyPct: number;
    rightPct: number;
    leftPct: number;
    worstBarStart: number;
    worstBarEnd: number;
    totalNotes: number;
  } | null>(null);
  const [importErr, setImportErr] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const song = useMemo(() => allSongs.find((s) => s.id === songId) ?? allSongs[0], [allSongs, songId]);
  const [minMidi, maxMidi] = useMemo(() => keyRangeForCount(keyCount), [keyCount]);
  const geom = useMemo(() => computeKeyGeometry(minMidi, maxMidi), [minMidi, maxMidi]);

  const playableNotes = useMemo(
    () => song.notes.filter((n) => hand === 'both' || n.hand === hand),
    [song, hand],
  );
  const totalBeats = useMemo(
    () => Math.max(4, song.notes.reduce((m, n) => Math.max(m, n.startBeat + n.durBeats), 0)),
    [song],
  );
  const beatsPerBar = song.timeSig === '3/4' ? 3 : 4;
  const maxBars = Math.max(2, Math.ceil(totalBeats / beatsPerBar));
  const songKeySig = useMemo(() => keyPcToSheetSig(song.keyPc), [song.keyPc]);
  const sheetEvents = useMemo(
    () => songNotesToSheetEvents(playableNotes, beatsPerBar),
    [playableNotes, beatsPerBar]
  );

  // Track refs for smooth 60-FPS animation loop
  const curBeatRef = useRef(0);
  const passedIndicesRef = useRef<Set<number>>(new Set());
  const activeRef = useRef(activeMidis);
  activeRef.current = activeMidis;
  const showKeyHintsRef = useRef(showKeyHints);
  showKeyHintsRef.current = showKeyHints;
  const measureMissesRef = useRef<Record<number, number>>({});
  const handStatsRef = useRef({ rightOk: 0, rightTot: 0, leftOk: 0, leftTot: 0 });
  const countInClockRef = useRef<StudioLookaheadClock | null>(null);
  const warnedWaitBeatRef = useRef<number>(-1);

  const stopCountIn = () => {
    countInClockRef.current?.stop();
    countInClockRef.current = null;
    setCountInVal(null);
  };

  const seekToBeat = (targetBeat: number) => {
    stopCountIn();
    const clamped = Math.max(0, Math.min(totalBeats, targetBeat));
    curBeatRef.current = clamped;
    setCurBeat(clamped);
    setSongSummary(null);
    setWaitStatus('');
    warnedWaitBeatRef.current = -1;
    passedIndicesRef.current.clear();
    playableNotes.forEach((n, idx) => {
      if (n.startBeat < clamped - 0.05) passedIndicesRef.current.add(idx);
    });
  };

  const resetSong = () => {
    stopCountIn();
    setPlaying(false);
    const startB = loopOn ? (loopStartBar - 1) * beatsPerBar : 0;
    curBeatRef.current = startB;
    setCurBeat(startB);
    passedIndicesRef.current.clear();
    if (startB > 0) {
      playableNotes.forEach((n, idx) => {
        if (n.startBeat < startB - 0.05) passedIndicesRef.current.add(idx);
      });
    }
    measureMissesRef.current = {};
    handStatsRef.current = { rightOk: 0, rightTot: 0, leftOk: 0, leftTot: 0 };
    warnedWaitBeatRef.current = -1;
    setHits(0);
    setTotalChecked(0);
    setWaitStatus('');
    setSongSummary(null);
    onTargetsChange([]);
  };

  const handleTogglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (countInVal !== null) {
      stopCountIn();
      return;
    }
    setSongSummary(null);
    if (curBeatRef.current >= totalBeats - 0.05) {
      seekToBeat(loopOn ? (loopStartBar - 1) * beatsPerBar : 0);
    }
    if (!waitMode && countInOn) {
      const effectiveBpm = Math.max(40, Math.min(220, (song.bpm * tempoPct) / 100));
      let countStep = 0;
      const clock = new StudioLookaheadClock(
        (stepIdx, audioTime) => {
          if (stepIdx < beatsPerBar) {
            studioAudio.playDrumAt(stepIdx === 0 ? 'accent' : 'click', audioTime);
            setCountInVal(beatsPerBar - stepIdx);
          } else if (countStep === 0) {
            countStep = 1;
            clock.stop();
            countInClockRef.current = null;
            setCountInVal(null);
            setPlaying(true);
          }
        },
        { bpm: effectiveBpm, stepsPerBeat: 1 },
      );
      countInClockRef.current = clock;
      clock.start();
    } else {
      setPlaying(true);
    }
  };

  useEffect(() => () => stopCountIn(), []);

  useEffect(() => {
    resetSong();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songId, hand]);

  // Compute next target notes at/near current playhead so StudioKeyboard highlights fingers + colors
  useEffect(() => {
    if (!showKeyHints || (!playing && curBeat === 0)) {
      onTargetsChange([]);
      return;
    }
    const nextNote = playableNotes.find((_, idx) => !passedIndicesRef.current.has(idx));
    if (!nextNote) {
      onTargetsChange([]);
      return;
    }
    const group = playableNotes.filter((n) => Math.abs(n.startBeat - nextNote.startBeat) < 0.08);
    onTargetsChange(group.map((n) => ({ midi: n.midi, hand: n.hand, finger: n.finger })));
  }, [playing, curBeat, playableNotes, onTargetsChange, showKeyHints]);

  // Playback + Wait-Mode + 60-FPS Canvas renderer
  useEffect(() => {
    let raf = 0;
    let lastTs = performance.now();
    const playedAccompaniment = new Set<number>();

    const renderFrame = (nowTs: number) => {
      const dtSec = Math.min(0.06, Math.max(0, (nowTs - lastTs) / 1000));
      lastTs = nowTs;

      if (playing) {
        const bps = ((song.bpm * tempoPct) / 100) / 60;
        let nextBeat = curBeatRef.current + dtSec * bps;

        // Check Wait-Mode barrier: any unpassed playable note whose startBeat <= nextBeat
        if (waitMode) {
          const barrierIdx = playableNotes.findIndex((_, idx) => !passedIndicesRef.current.has(idx));
          if (barrierIdx >= 0) {
            const bBeat = playableNotes[barrierIdx].startBeat;
            if (nextBeat >= bBeat) {
              const chordGroupIdx = playableNotes
                .map((n, idx) => ({ n, idx }))
                .filter((x) => !passedIndicesRef.current.has(x.idx) && Math.abs(x.n.startBeat - bBeat) < 0.08);
              const allPressed = chordGroupIdx.every((x) => activeRef.current.has(x.n.midi));
              if (allPressed) {
                chordGroupIdx.forEach((x) => {
                  passedIndicesRef.current.add(x.idx);
                  recordNoteAttempt(x.n.midi, true);
                  if (x.n.hand === 'left') {
                    handStatsRef.current.leftOk++;
                    handStatsRef.current.leftTot++;
                  } else {
                    handStatsRef.current.rightOk++;
                    handStatsRef.current.rightTot++;
                  }
                  setHits((h) => h + 1);
                  setTotalChecked((t) => t + 1);
                });
                warnedWaitBeatRef.current = -1;
                setWaitStatus('');
              } else {
                nextBeat = bBeat;
                if (activeRef.current.size > 0 && Math.abs(warnedWaitBeatRef.current - bBeat) > 0.05) {
                  warnedWaitBeatRef.current = bBeat;
                  const barNum = Math.floor(bBeat / beatsPerBar) + 1;
                  measureMissesRef.current[barNum] = (measureMissesRef.current[barNum] ?? 0) + 1;
                  chordGroupIdx.forEach((x) => recordNoteAttempt(x.n.midi, false));
                }
                const names = chordGroupIdx.map((x) => midiToName(x.n.midi, notation)).join(' + ');
                setWaitStatus(showKeyHintsRef.current ? `Warte auf: ${names}` : 'Warte auf Noteneingabe vom Blatt');
              }
            }
          }
        } else {
          // Real-Time Flow Mode: play song audio notes cleanly as playhead passes them
          song.notes.forEach((n, idx) => {
            if (!playedAccompaniment.has(idx) && curBeatRef.current <= n.startBeat && nextBeat >= n.startBeat) {
              playedAccompaniment.add(idx);
              // Play muted hand automatically so learner can practice 1 hand with backing!
              if (hand !== 'both' && n.hand !== hand) {
                const durSec = Math.max(0.18, n.durBeats / bps);
                studioAudio.playTimedNote(n.midi, 0, durSec, 0.52);
              }
              if (hand === 'both' || n.hand === hand) {
                const hit = activeRef.current.has(n.midi);
                recordNoteAttempt(n.midi, hit);
                if (n.hand === 'left') {
                  handStatsRef.current.leftTot++;
                  if (hit) handStatsRef.current.leftOk++;
                } else {
                  handStatsRef.current.rightTot++;
                  if (hit) handStatsRef.current.rightOk++;
                }
                if (!hit) {
                  const barNum = Math.floor(n.startBeat / beatsPerBar) + 1;
                  measureMissesRef.current[barNum] = (measureMissesRef.current[barNum] ?? 0) + 1;
                }
                setTotalChecked((t) => t + 1);
                if (hit) setHits((h) => h + 1);
              }
            }
          });
        }

        // Loop or finish
        const endBeat = loopOn ? Math.min(totalBeats, loopEndBar * beatsPerBar) : totalBeats + 0.5;
        if (nextBeat >= endBeat) {
          if (loopOn) {
            nextBeat = (loopStartBar - 1) * beatsPerBar;
            passedIndicesRef.current.clear();
            playedAccompaniment.clear();
          } else {
            setPlaying(false);
            const finalTotal = Math.max(1, playableNotes.length);
            const finalScore = waitMode ? 100 : Math.round((hits / finalTotal) * 100);
            const effectivePct = Math.max(finalScore, totalChecked > 0 ? Math.round((hits / totalChecked) * 100) : 0);
            recordSongBest(song.id, effectivePct);
            const hs = handStatsRef.current;
            let worstStart = 1;
            let worstScore = -1;
            for (let b = 1; b <= Math.max(1, maxBars - 1); b++) {
              const pairMiss = (measureMissesRef.current[b] ?? 0) + (measureMissesRef.current[b + 1] ?? 0);
              if (pairMiss > worstScore) {
                worstScore = pairMiss;
                worstStart = b;
              }
            }
            const worstEnd = Math.min(maxBars, worstStart + 1);
            setSongSummary({
              accuracyPct: totalChecked > 0 ? Math.round((hits / totalChecked) * 100) : 100,
              rightPct: hs.rightTot > 0 ? Math.round((hs.rightOk / hs.rightTot) * 100) : 100,
              leftPct: hs.leftTot > 0 ? Math.round((hs.leftOk / hs.leftTot) * 100) : 100,
              worstBarStart: worstScore > 0 ? worstStart : 1,
              worstBarEnd: worstScore > 0 ? worstEnd : Math.min(maxBars, 4),
              totalNotes: playableNotes.length,
            });
          }
        }

        curBeatRef.current = nextBeat;
        setCurBeat(nextBeat);
      }

      // Draw Falling-Notes Piano Roll
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
            canvas.width = Math.round(rect.width * dpr);
            canvas.height = Math.round(rect.height * dpr);
          }
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);
            const w = rect.width;
            const h = rect.height;
            ctx.clearRect(0, 0, w, h);

            const pxPerBeat = Math.max(36, h / 6.5);
            const hitY = h - 18;
            const nowBeat = curBeatRef.current;

            // Subtle octave grid lines (every C)
            for (let m = minMidi; m <= maxMidi; m++) {
              if (m % 12 === 0) {
                const g = geom.get(m);
                if (g) {
                  const x = (g.xPct / 100) * w;
                  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
                  ctx.lineWidth = 1;
                  ctx.beginPath();
                  ctx.moveTo(x, 0);
                  ctx.lineTo(x, h);
                  ctx.stroke();
                }
              }
            }

            // Measure horizontal beat lines
            const minVisibleBeat = Math.floor(nowBeat);
            const maxVisibleBeat = Math.ceil(nowBeat + h / pxPerBeat) + 1;
            for (let b = minVisibleBeat; b <= maxVisibleBeat; b++) {
              const y = hitY - (b - nowBeat) * pxPerBeat;
              const isBar = b % beatsPerBar === 0;
              ctx.strokeStyle = isBar ? 'rgba(148, 163, 184, 0.24)' : 'rgba(148, 163, 184, 0.08)';
              ctx.lineWidth = isBar ? 1.3 : 1;
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(w, y);
              ctx.stroke();
            }

            // Hit Line
            ctx.strokeStyle = waitStatus ? '#f59e0b' : '#22d3ee';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, hitY);
            ctx.lineTo(w, hitY);
            ctx.stroke();

            // Falling Note Bars
            for (const n of song.notes) {
              const g = geom.get(n.midi);
              if (!g) continue;
              const yBottom = hitY - (n.startBeat - nowBeat) * pxPerBeat;
              const barH = Math.max(10, n.durBeats * pxPerBeat - 3);
              const yTop = yBottom - barH;
              if (yBottom < -10 || yTop > h + 10) continue;

              const muted = hand !== 'both' && n.hand !== hand;
              const x = (g.xPct / 100) * w + 1;
              const bw = Math.max(4, (g.wPct / 100) * w - 2);
              const isRight = n.hand === 'right';
              ctx.fillStyle = muted
                ? 'rgba(148, 163, 184, 0.25)'
                : isRight
                  ? '#22d3ee'
                  : '#f59e0b';

              ctx.beginPath();
              const r = Math.min(6, bw / 2, barH / 2);
              ctx.roundRect(x, yTop, bw, barH, r);
              ctx.fill();

              if (!muted && bw >= 16 && barH >= 15) {
                ctx.fillStyle = '#090d16';
                ctx.font = 'bold 10px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(n.finger ? String(n.finger) : midiToName(n.midi, notation), x + bw / 2, yBottom - 4);
              }
            }

            ctx.restore();
          }
        }
      }

      raf = window.requestAnimationFrame(renderFrame);
    };

    raf = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(raf);
  }, [
    playing,
    waitMode,
    hand,
    tempoPct,
    loopOn,
    loopStartBar,
    loopEndBar,
    song,
    playableNotes,
    totalBeats,
    beatsPerBar,
    geom,
    minMidi,
    maxMidi,
    notation,
    waitStatus,
    hits,
    totalChecked,
  ]);

  const handleMidiImport = async (file?: File) => {
    if (!file) return;
    setImportErr('');
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const parsed = parseMidiFile(buf, file.name);
      const custom: ClaveaSong = {
        id: `midi-${Date.now()}`,
        title: parsed.title,
        composer: 'Importierte MIDI-Datei',
        level: 'intermediate',
        bpm: parsed.bpm,
        keyPc: 0,
        timeSig: '4/4',
        description: `${parsed.notes.length} Noten importiert (${parsed.bpm} BPM).`,
        notes: parsed.notes,
      };
      setCustomSongs((prev) => [custom, ...prev]);
      setSongId(custom.id);
    } catch (e) {
      setImportErr((e as Error).message || 'MIDI-Datei konnte nicht gelesen werden.');
    }
  };

  const filteredSongs = allSongs.filter((s) => levelFilter === 'all' || s.level === levelFilter);
  const upcomingMidis = playableNotes
    .filter((n) => Math.abs(n.startBeat - curBeat) < 0.7)
    .slice(0, 6)
    .map((n) => n.midi);

  const currentSheetIdx = useMemo(() => {
    if (!sheetEvents.length) return 0;
    const unpassed = playableNotes.find((_, idx) => !passedIndicesRef.current.has(idx));
    const targetBeat = waitMode && unpassed ? unpassed.startBeat : curBeat;
    const idx = sheetEvents.findIndex((ev) => ev.startBeat >= targetBeat - 0.08);
    return idx >= 0 ? idx : sheetEvents.length - 1;
  }, [sheetEvents, playableNotes, waitMode, curBeat]);

  const sheetClef: 'treble' | 'bass' | 'both' =
    hand === 'right' ? 'treble' : hand === 'left' ? 'bass' : 'both';

  return (
    <div
      className="cl-songs-grid"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const f = Array.from(e.dataTransfer.files).find((x) => /\.mid(i)?$/i.test(x.name));
        if (f) void handleMidiImport(f);
      }}
    >
      <aside className="cl-song-sidebar">
        <div className="cl-side-head">
          <b>Repertoire ({allSongs.length})</b>
          <input
            ref={fileRef}
            type="file"
            accept=".mid,.midi"
            hidden
            onChange={(e) => {
              void handleMidiImport(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button type="button" className="cl-btn outline sm" onClick={() => fileRef.current?.click()}>
            <IconUpload size={13} /> .mid laden
          </button>
        </div>

        <div className="cl-chips">
          {(
            [
              ['all', 'Alle'],
              ['beginner', 'Einsteiger'],
              ['intermediate', 'Mittel'],
              ['advanced', 'Profi'],
            ] as const
          ).map(([lvl, label]) => (
            <button key={lvl} type="button" className={`cl-chip${levelFilter === lvl ? ' on' : ''}`} onClick={() => setLevelFilter(lvl)}>
              {label}
            </button>
          ))}
        </div>

        {importErr && <div className="cl-err">{importErr}</div>}

        <div className="cl-song-list">
          {filteredSongs.map((s) => {
            const best = songBestPct[s.id];
            return (
              <button
                key={s.id}
                type="button"
                className={`cl-song-item${s.id === song.id ? ' on' : ''}`}
                onClick={() => setSongId(s.id)}
              >
                <div className="cl-song-item-top">
                  <span className={`cl-lvl ${s.level}`}>
                    {s.level === 'beginner' ? 'Einsteiger' : s.level === 'intermediate' ? 'Mittel' : 'Profi'}
                  </span>
                  <small>{s.bpm} BPM</small>
                </div>
                <b>{s.title}</b>
                <small className="cl-muted">{s.composer}</small>
                {best !== undefined && (
                  <span className="cl-song-best">
                    <IconCheck size={11} /> Bestwert: {best} %
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      <div className="cl-stage-col">
        <div className="cl-transport">
          <div className="cl-transport-left">
            <button type="button" className="cl-btn primary" onClick={handleTogglePlay}>
              {playing ? <IconPause size={15} /> : <IconPlay size={15} />}{' '}
              {countInVal !== null ? `Einzählen (${countInVal})` : playing ? 'Pause' : 'Starten'}
            </button>
            <button type="button" className="cl-btn ghost" onClick={resetSong} title="Zum Anfang">
              <IconRefresh size={14} /> Reset
            </button>
            <button
              type="button"
              className={`cl-chip${waitMode ? ' on' : ''}`}
              onClick={() => setWaitMode((w) => !w)}
              title="Wait-Mode wartet an jeder Note, bis du die richtige Taste drückst"
            >
              Wait-Mode {waitMode ? 'AN' : 'AUS'}
            </button>
            {!waitMode && (
              <button
                type="button"
                className={`cl-chip${countInOn ? ' on' : ''}`}
                onClick={() => setCountInOn((c) => !c)}
                title="Zählt vor dem Start 1 Takt laut vor"
              >
                Einzähler
              </button>
            )}
          </div>

          <div className="cl-transport-mid">
            <div className="cl-seg" role="group" aria-label="Darstellung">
              {(
                [
                  ['sheet', 'Notenblatt'],
                  ['combo', 'Kombi'],
                  ['bars', 'Balken'],
                ] as const
              ).map(([m, lbl]) => (
                <button key={m} type="button" className={viewMode === m ? 'on' : ''} onClick={() => setViewMode(m)}>
                  {lbl}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`cl-chip${showKeyHints ? ' on' : ''}`}
              onClick={() => setShowKeyHints((v) => !v)}
              title="Wenn AUS, bleiben die Klaviertasten unbeleuchtet – ideal für echtes Vom-Blatt-Spielen"
            >
              Tasten-Hilfe: {showKeyHints ? 'AN' : 'AUS'}
            </button>

            <div className="cl-seg">
              {(
                [
                  ['both', 'Beide'],
                  ['right', 'Rechts'],
                  ['left', 'Links'],
                ] as const
              ).map(([h, lbl]) => (
                <button key={h} type="button" className={hand === h ? 'on' : ''} onClick={() => setHand(h)}>
                  {lbl}
                </button>
              ))}
            </div>

            <label className="cl-slider-lbl">
              <span>Tempo {tempoPct} %</span>
              <input type="range" min={25} max={130} step={5} value={tempoPct} onChange={(e) => setTempoPct(Number(e.target.value))} />
            </label>

            <button type="button" className={`cl-chip${loopOn ? ' on' : ''}`} onClick={() => setLoopOn((l) => !l)}>
              Loop T.{loopStartBar}–{loopEndBar}
            </button>
            {loopOn && (
              <div className="cl-loop-inputs">
                <input
                  type="number"
                  min={1}
                  max={maxBars - 1}
                  value={loopStartBar}
                  aria-label="Loop Start-Takt"
                  onChange={(e) => setLoopStartBar(Math.max(1, Math.min(loopEndBar - 1, Number(e.target.value) || 1)))}
                />
                <span>–</span>
                <input
                  type="number"
                  min={loopStartBar + 1}
                  max={maxBars}
                  value={loopEndBar}
                  aria-label="Loop End-Takt"
                  onChange={(e) => setLoopEndBar(Math.max(loopStartBar + 1, Math.min(maxBars, Number(e.target.value) || maxBars)))}
                />
              </div>
            )}
          </div>
        </div>

        <div className="cl-song-banner">
          <div>
            <b>{song.title}</b> <span className="cl-muted">· {song.description}</span>
          </div>
          <div className="cl-song-status">
            {countInVal !== null && <span className="cl-countin-badge">Einzähler: {countInVal}</span>}
            {waitStatus && <span className="cl-wait-badge">{waitStatus}</span>}
            {totalChecked > 0 && (
              <span className="cl-score-badge">Treffer: {Math.round((hits / totalChecked) * 100)} %</span>
            )}
          </div>
        </div>

        <div className="cl-scrubber-row">
          <small className="cl-muted">
            Takt {Math.min(maxBars, Math.floor(curBeat / beatsPerBar) + 1)} / {maxBars}
          </small>
          <input
            type="range"
            className="cl-scrubber"
            min={0}
            max={totalBeats}
            step={0.5}
            aria-label="Song-Position"
            value={Math.min(totalBeats, curBeat)}
            onChange={(e) => seekToBeat(Number(e.target.value))}
          />
          <small className="cl-muted">Klicke auf einen Takt im Notenblatt zum Springen</small>
        </div>

        {songSummary && (
          <div className="cl-song-summary">
            <div>
              <b>Stück beendet · Gesamt: {songSummary.accuracyPct} %</b>{' '}
              <span className="cl-muted">
                (Rechts {songSummary.rightPct} % · Links {songSummary.leftPct} % · {songSummary.totalNotes} Noten)
              </span>
            </div>
            <div className="cl-row-gap">
              <button
                type="button"
                className="cl-btn outline sm"
                onClick={() => {
                  setLoopStartBar(songSummary.worstBarStart);
                  setLoopEndBar(songSummary.worstBarEnd);
                  setLoopOn(true);
                  seekToBeat((songSummary.worstBarStart - 1) * beatsPerBar);
                }}
              >
                Schwierigste Stelle loopen (Takt {songSummary.worstBarStart}–{songSummary.worstBarEnd})
              </button>
              <button type="button" className="cl-btn primary sm" onClick={resetSong}>
                Nochmal spielen
              </button>
            </div>
          </div>
        )}

        {(viewMode === 'sheet' || viewMode === 'combo') && (
          <SheetMusicView
            events={sheetEvents}
            currentIndex={currentSheetIdx}
            clef={sheetClef}
            keySig={songKeySig}
            beatsPerMeasure={beatsPerBar}
            barsPerSystem={4}
            notation={notation}
            title={song.title}
            onMeasureClick={(m) => seekToBeat(m * beatsPerBar)}
            playheadBeat={!waitMode && playing ? curBeat : null}
          />
        )}

        {(viewMode === 'combo' || viewMode === 'bars') && (
          <div className="cl-canvas-box">
            <canvas ref={canvasRef} className="cl-roll-canvas" />
            {viewMode === 'bars' && (
              <div className="cl-mini-staff">
                <StaffNotation targetMidis={upcomingMidis} activeMidis={Array.from(activeMidis)} keySig={songKeySig} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
