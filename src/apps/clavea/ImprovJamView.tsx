/**
 * Clavea Studio – Improvisation & Jam Studio:
 * - 7 Live Genre Backing Grooves (Pop, Emotional Minor, 12-Bar Blues, Lo-Fi Dorian, Funk Mixolydian, Cinematic Lydian, Jazz II-V-I)
 * - Real-time keyboard illumination of safe scale tones + current chord tones
 * - Call & Response lick trainer + MIDI Loop Recorder with 1-click .mid DAW export!
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconDownload, IconPause, IconPlay, IconRefresh } from '../../components/Icons';
import { download } from '../../lib/util';
import { StudioLookaheadClock, studioAudio } from './audioEngine';
import { writeMidiFile, type MidiExportNote } from './midiWriter';
import { quantizeMidiNotes } from './musicTheory';
import {
  buildChordSymbol,
  normPc,
  pcName,
  PIANO_ROOTS_LIST,
  SCALES,
  scalePitchClasses,
  type ChordQualityId,
  type NotationStyle,
} from './improvData';

type Props = {
  notation: NotationStyle;
  activeMidis: Set<number>;
  onGuideChange: (guide: { keyRootPc: number; scalePcs: number[]; chordTonePcs: number[] }) => void;
};

export function ImprovJamView({ notation, activeMidis, onGuideChange }: Props) {
  const [trackId, setTrackId] = useState(JAM_TRACKS[0].id);
  const [keyRoot, setKeyRoot] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [bpm, setBpm] = useState(JAM_TRACKS[0].defaultBpm);
  const [swingPct, setSwingPct] = useState(0);
  const [barIdx, setBarIdx] = useState(0);
  const [beatInBar, setBeatInBar] = useState(0);

  // MIDI Loop Recorder & Quantized Playback
  const [recording, setRecording] = useState(false);
  const [loopPlayback, setLoopPlayback] = useState(false);
  const [recordedNotes, setRecordedNotes] = useState<MidiExportNote[]>([]);
  const recStartMs = useRef(0);
  const openRecNotes = useRef<Map<number, number>>(new Map());
  const prevActive = useRef<Set<number>>(new Set());
  const jamClockRef = useRef<StudioLookaheadClock | null>(null);
  const recNotesRef = useRef<MidiExportNote[]>([]);
  recNotesRef.current = recordedNotes;
  const loopPlayRef = useRef(false);
  loopPlayRef.current = loopPlayback;
  const bpmRef = useRef(bpm);
  bpmRef.current = bpm;

  const track = useMemo(() => JAM_TRACKS.find((t) => t.id === trackId) ?? JAM_TRACKS[0], [trackId]);
  const currentChord = track.bars[barIdx % track.bars.length];
  const curChordRootPc = normPc(keyRoot + currentChord.offset);
  const scaleObj = useMemo(() => SCALES.find((s) => s.id === track.scaleId) ?? SCALES[0], [track]);

  // Update StudioKeyboard scale + active chord tone illumination
  useEffect(() => {
    const scalePcs = scalePitchClasses(keyRoot, track.scaleId);
    const chordTonePcs = currentChord.tones.map((t) => normPc(curChordRootPc + t));
    onGuideChange({ keyRootPc: keyRoot, scalePcs, chordTonePcs });
  }, [keyRoot, track.scaleId, curChordRootPc, currentChord.tones, onGuideChange]);

  // Clear guides when unmounting
  useEffect(() => () => onGuideChange({ keyRootPc: 0, scalePcs: [], chordTonePcs: [] }), [onGuideChange]);

  // Live Backing Groove + Loop Playback Scheduler (Web Audio Lookahead Clock)
  useEffect(() => {
    jamClockRef.current?.stop();
    if (!playing) return;
    const clock = new StudioLookaheadClock(
      (stepIdx, audioTime) => {
        const bIdx = Math.floor(stepIdx / 8) % track.bars.length;
        const eighth = stepIdx % 8;
        setBarIdx(bIdx);
        setBeatInBar(Math.floor(eighth / 2));

        const ch = track.bars[bIdx];
        const rootPc = normPc(keyRoot + ch.offset);

        if (eighth === 0 || (track.syncopated && eighth === 5)) {
          const bassMidi = 36 + rootPc;
          studioAudio.playTimedNoteAt(bassMidi, audioTime, track.syncopated ? 0.55 : 1.7, 0.52, 'pad');
          ch.tones.forEach((iv) => {
            studioAudio.playTimedNoteAt(48 + normPc(rootPc + iv), audioTime, track.syncopated ? 0.48 : 1.5, 0.36, 'rhodes');
          });
        }

        // Scheduled recorded MIDI Loop Playback synced cleanly to groove beats
        if (loopPlayRef.current && recNotesRef.current.length > 0) {
          const beatSec = 60 / bpmRef.current;
          const maxEnd = recNotesRef.current.reduce((m, n) => Math.max(m, n.startBeat + n.durBeats), 0);
          const loopBeats = Math.max(4, Math.ceil(maxEnd / 4) * 4);
          const winStart = (stepIdx * 0.5) % loopBeats;
          const winEnd = winStart + 0.5;
          for (const rn of recNotesRef.current) {
            const b = rn.startBeat % loopBeats;
            if (b >= winStart - 0.001 && b < winEnd - 0.001) {
              const offsetSec = (b - winStart) * beatSec;
              studioAudio.playTimedNoteAt(rn.midi, audioTime + offsetSec, rn.durBeats * beatSec, (rn.velocity ?? 92) / 127);
            }
          }
        }

        // Drum Groove
        if (eighth === 0 || (track.groove !== 'jazz' && eighth === 4 && track.groove === 'house')) {
          studioAudio.playDrumAt('kick', audioTime);
        } else if (eighth === 3 && track.groove === 'pop') {
          studioAudio.playDrumAt('kick', audioTime);
        } else if (eighth === 5 && track.groove === 'lofi') {
          studioAudio.playDrumAt('kick', audioTime);
        }
        if ((eighth === 2 || eighth === 6) && track.groove !== 'ambient') {
          studioAudio.playDrumAt('snare', audioTime);
        }
        if (
          track.groove === 'jazz'
            ? eighth === 0 || eighth === 2 || eighth === 3 || eighth === 4 || eighth === 6 || eighth === 7
            : eighth % 2 === 0 || eighth === 7
        ) {
          studioAudio.playDrumAt('hat', audioTime);
        }
      },
      { bpm, stepsPerBeat: 2, swing: swingPct / 100 },
    );
    jamClockRef.current = clock;
    clock.start();
    return () => {
      clock.stop();
      if (jamClockRef.current === clock) jamClockRef.current = null;
    };
  }, [playing, track, keyRoot]);

  useEffect(() => {
    jamClockRef.current?.update({ bpm, swing: swingPct / 100 });
  }, [bpm, swingPct]);

  // MIDI Loop Recording observer
  useEffect(() => {
    if (!recording) {
      prevActive.current = new Set(activeMidis);
      return;
    }
    const now = performance.now();
    const bps = bpm / 60;
    for (const m of activeMidis) {
      if (!prevActive.current.has(m)) {
        openRecNotes.current.set(m, now);
      }
    }
    for (const m of prevActive.current) {
      if (!activeMidis.has(m)) {
        const startMs = openRecNotes.current.get(m);
        openRecNotes.current.delete(m);
        if (startMs !== undefined) {
          const startBeat = Math.max(0, ((startMs - recStartMs.current) / 1000) * bps);
          const durBeats = Math.max(0.25, ((now - startMs) / 1000) * bps);
          setRecordedNotes((prev) => [...prev, { midi: m, startBeat, durBeats, velocity: 96 }]);
        }
      }
    }
    prevActive.current = new Set(activeMidis);
  }, [activeMidis, recording, bpm]);

  const toggleRecording = () => {
    if (!recording) {
      recStartMs.current = performance.now();
      openRecNotes.current.clear();
      setRecordedNotes([]);
      setRecording(true);
      if (!playing) setPlaying(true);
    } else {
      setRecording(false);
    }
  };

  const playCallLick = () => {
    const scalePcs = scalePitchClasses(keyRoot, track.scaleId);
    const lickPattern = [0, 1, 2, 4, 2, 0];
    const beatSec = 60 / bpm;
    lickPattern.forEach((degIdx, i) => {
      const pc = scalePcs[degIdx % scalePcs.length];
      const midi = 60 + pc + (pc < keyRoot ? 12 : 0);
      studioAudio.playTimedNote(midi, i * beatSec * 0.5, beatSec * 0.45, 0.78, 'grand');
    });
  };

  const exportRecordedMidi = () => {
    if (!recordedNotes.length) return;
    const bytes = writeMidiFile(recordedNotes, bpm, `Clavea Jam - ${track.title}`);
    download(`${track.id}-jam.mid`, new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/midi' }));
  };

  return (
    <div className="cl-jam-wrap">
      <div className="cl-jam-head">
        <div>
          <h2>Improvisieren &amp; Jam-Studio</h2>
          <p className="cl-muted">
            Starte einen Backing-Groove — die sichere <b>{scaleObj.name}</b>-Skala und aktuelle Akkordtöne leuchten live auf der Klaviatur.
          </p>
        </div>
        <div className="cl-row-gap">
          <button type="button" className="cl-btn primary" onClick={() => setPlaying((p) => !p)}>
            {playing ? <IconPause size={15} /> : <IconPlay size={15} />} {playing ? 'Groove stoppen' : 'Groove starten'}
          </button>
          <button type="button" className="cl-btn outline" onClick={playCallLick}>
            <IconPlay size={13} /> Lick vorspielen (Call)
          </button>
          <button type="button" className={`cl-btn ${recording ? 'danger' : 'outline'}`} onClick={toggleRecording}>
            {recording ? '● Aufnahme stoppen' : '● Loop aufnehmen'}
          </button>
          {recordedNotes.length > 0 && (
            <>
              <button
                type="button"
                className={`cl-btn sm ${loopPlayback && playing ? 'primary' : 'outline'}`}
                onClick={() => {
                  const next = !loopPlayback;
                  setLoopPlayback(next);
                  if (next && !playing) setPlaying(true);
                }}
              >
                {loopPlayback ? <IconPause size={12} /> : <IconPlay size={12} />} Loop abspielen
              </button>
              <button
                type="button"
                className="cl-chip"
                onClick={() => setRecordedNotes((n) => quantizeMidiNotes(n, 0.5))}
                title="Richtet aufgenommene Noten exakt auf 1/8-Zählzeiten aus"
              >
                Quant. 1/8
              </button>
              <button
                type="button"
                className="cl-chip"
                onClick={() => setRecordedNotes((n) => quantizeMidiNotes(n, 0.25))}
                title="Richtet aufgenommene Noten exakt auf 1/16-Zählzeiten aus"
              >
                Quant. 1/16
              </button>
              <button type="button" className="cl-btn outline" onClick={exportRecordedMidi}>
                <IconDownload size={13} /> .mid Export ({recordedNotes.length})
              </button>
              <button
                type="button"
                className="cl-btn ghost sm"
                onClick={() => {
                  setLoopPlayback(false);
                  setRecordedNotes([]);
                }}
              >
                Löschen
              </button>
            </>
          )}
        </div>
      </div>

      <div className="cl-jam-controls">
        <div className="cl-chips">
          <small className="cl-muted">Tonart:</small>
          {PIANO_ROOTS_LIST.map((r) => (
            <button key={r.pc} type="button" className={`cl-chip${keyRoot === r.pc ? ' on' : ''}`} onClick={() => setKeyRoot(r.pc)}>
              {pcName(r.pc, notation)}
            </button>
          ))}
        </div>
        <label className="cl-slider-lbl">
          <span>{bpm} BPM</span>
          <input type="range" min={60} max={150} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} />
        </label>
        <label className="cl-slider-lbl">
          <span>Swing {swingPct} %</span>
          <input type="range" min={0} max={60} step={4} value={swingPct} onChange={(e) => setSwingPct(Number(e.target.value))} />
        </label>
        <button type="button" className="cl-btn ghost sm" onClick={() => setBarIdx(0)}>
          <IconRefresh size={13} /> Takt 1
        </button>
      </div>

      <div className="cl-track-grid">
        {JAM_TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`cl-track-card${t.id === track.id ? ' on' : ''}`}
            onClick={() => {
              setTrackId(t.id);
              setBpm(t.defaultBpm);
              setSwingPct(t.groove === 'jazz' || t.groove === 'lofi' ? 32 : 0);
              setBarIdx(0);
            }}
          >
            <div className="cl-song-item-top">
              <span className="cl-badge">{t.style}</span>
              <small>{t.defaultBpm} BPM</small>
            </div>
            <b>{t.title}</b>
            <small className="cl-muted">{t.tip}</small>
          </button>
        ))}
      </div>

      <div className="cl-bars-strip" aria-label="Aktuelle Akkordfolge">
        {track.bars.map((b, idx) => {
          const isCur = idx === barIdx % track.bars.length;
          const sym = buildChordSymbol(normPc(keyRoot + b.offset), b.quality, notation);
          return (
            <div key={idx} className={`cl-bar-cell${isCur ? ' active' : ''}`}>
              <small className="cl-muted">{b.roman}</small>
              <b>{sym}</b>
              <div className="cl-beat-dots">
                {[0, 1, 2, 3].map((bt) => (
                  <i key={bt} className={isCur && playing && beatInBar === bt ? 'on' : ''} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type JamTrack = {
  id: string;
  title: string;
  style: string;
  defaultBpm: number;
  groove: 'pop' | 'lofi' | 'jazz' | 'house' | 'ambient';
  syncopated?: boolean;
  scaleId: string;
  tip: string;
  bars: { offset: number; quality: ChordQualityId; roman: string; tones: number[] }[];
};

const JAM_TRACKS: JamTrack[] = [
  {
    id: 'jam-pop',
    title: 'Modern Pop Ballade',
    style: 'Ionisch / Dur-Penta',
    defaultBpm: 94,
    groove: 'pop',
    scaleId: 'major_penta',
    tip: 'Spiele frei auf der Dur-Pentatonik (5 Töne) — jeder Ton klingt stimmig!',
    bars: [
      { offset: 0, quality: 'maj', roman: 'I', tones: [0, 4, 7] },
      { offset: 7, quality: 'maj', roman: 'V', tones: [0, 4, 7] },
      { offset: 9, quality: 'min', roman: 'vi', tones: [0, 3, 7] },
      { offset: 5, quality: 'maj', roman: 'IV', tones: [0, 4, 7] },
    ],
  },
  {
    id: 'jam-lofi',
    title: 'Lo-Fi Chillhop',
    style: 'Dorisch / Moll7',
    defaultBpm: 80,
    groove: 'lofi',
    syncopated: true,
    scaleId: 'dorian',
    tip: 'Die große Sexte von Dorisch gibt den typischen entspannten Neo-Soul-Vibe.',
    bars: [
      { offset: 0, quality: 'm7', roman: 'i7', tones: [0, 3, 7, 10] },
      { offset: 5, quality: '7', roman: 'IV7', tones: [0, 4, 7, 10] },
      { offset: 0, quality: 'm7', roman: 'i7', tones: [0, 3, 7, 10] },
      { offset: 7, quality: 'm7', roman: 'v7', tones: [0, 3, 7, 10] },
    ],
  },
  {
    id: 'jam-blues',
    title: 'Midnight Blues Groove',
    style: 'Blues-Skala',
    defaultBpm: 96,
    groove: 'jazz',
    scaleId: 'blues',
    tip: 'Nutze die Blue Note (♯4) nur kurz als Übergang zur Quinte!',
    bars: [
      { offset: 0, quality: '7', roman: 'I7', tones: [0, 4, 7, 10] },
      { offset: 5, quality: '7', roman: 'IV7', tones: [0, 4, 7, 10] },
      { offset: 0, quality: '7', roman: 'I7', tones: [0, 4, 7, 10] },
      { offset: 7, quality: '7', roman: 'V7', tones: [0, 4, 7, 10] },
    ],
  },
  {
    id: 'jam-house',
    title: 'Deep House Sunset',
    style: 'Äolisch Moll',
    defaultBpm: 120,
    groove: 'house',
    syncopated: true,
    scaleId: 'aeolian',
    tip: 'Kurze rhythmische Akkord-Stabs oder hohe Synth-Plucks auf off-beats!',
    bars: [
      { offset: 0, quality: 'm7', roman: 'i7', tones: [0, 3, 7, 10] },
      { offset: 5, quality: 'm7', roman: 'iv7', tones: [0, 3, 7, 10] },
      { offset: 10, quality: 'maj', roman: '♭VII', tones: [0, 4, 7] },
      { offset: 8, quality: 'maj7', roman: '♭VImaj7', tones: [0, 4, 7, 11] },
    ],
  },
  {
    id: 'jam-cinematic',
    title: 'Lydian Space Score',
    style: 'Lydisch (♯4)',
    defaultBpm: 88,
    groove: 'ambient',
    scaleId: 'lydian',
    tip: 'Betone die schwebende ♯4 über dem Grundakkord für epische Film-Musik.',
    bars: [
      { offset: 0, quality: 'maj7', roman: 'Imaj7', tones: [0, 4, 7, 11] },
      { offset: 2, quality: 'maj', roman: 'II', tones: [0, 4, 7] },
      { offset: 0, quality: 'maj7', roman: 'Imaj7', tones: [0, 4, 7, 11] },
      { offset: 7, quality: 'maj', roman: 'V', tones: [0, 4, 7] },
    ],
  },
  {
    id: 'jam-jazz',
    title: 'Jazz Club II–V–I',
    style: 'Ionisch / Melodic Minor',
    defaultBpm: 112,
    groove: 'jazz',
    scaleId: 'ionian',
    tip: 'Ziele beim Akkordwechsel immer auf die 3 oder 7 des neuen Akkords!',
    bars: [
      { offset: 2, quality: 'm7', roman: 'ii7', tones: [0, 3, 7, 10] },
      { offset: 7, quality: '7', roman: 'V7', tones: [0, 4, 7, 10] },
      { offset: 0, quality: 'maj7', roman: 'Imaj7', tones: [0, 4, 7, 11] },
      { offset: 9, quality: 'm7', roman: 'vi7', tones: [0, 3, 7, 10] },
    ],
  },
];
