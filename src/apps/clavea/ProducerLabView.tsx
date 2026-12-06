/**
 * Clavea Studio – Producer & Music Theory Workstation:
 * 1. Interactive SVG Circle of Fifths (switch key, view accidentals & relative minor)
 * 2. Real-time MIDI Chord & Roman Function Detector
 * 3. DAW Chord Progression Builder with Automatic Smooth Voice Leading & 1-Click .mid Export!
 * 4. Scales & Modes Compass with Genre Tags & Keyboard Illumination
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconDownload, IconPause, IconPlay, IconPlus, IconTrash } from '../../components/Icons';
import { download } from '../../lib/util';
import { StudioLookaheadClock, studioAudio } from './audioEngine';
import {
  saveProducerProgression,
  type SavedProgression,
} from './claveaStore';
import { writeMidiFile, type MidiExportNote } from './midiWriter';
import {
  borrowedChords,
  buildChordSymbol,
  buildPresetChords,
  CIRCLE_OF_FIFTHS,
  detectChord,
  diatonicChords,
  pcName,
  PRODUCER_PATTERNS,
  PRODUCER_PRESETS,
  renderProgressionPattern,
  SCALES,
  scalePitchClasses,
  voiceProgression,
  type NotationStyle,
  type ProducerPatternId,
  type ProgChord,
  type ScaleMode,
  type VoicingStyle,
} from './musicTheory';

type Props = {
  notation: NotationStyle;
  activeMidis: Set<number>;
  savedProgressions: SavedProgression[];
  onGuideChange: (guide: { keyRootPc: number; scalePcs: number[]; chordTonePcs: number[] }) => void;
};

const VOICING_LABELS: { id: VoicingStyle; label: string }[] = [
  { id: 'smooth', label: 'Smooth Voice Leading' },
  { id: 'seventh', label: 'Jazz 7th Voice Leading' },
  { id: 'shell', label: 'Shell Voicing (3+7)' },
  { id: 'open', label: 'Open Spread (Cinematisch)' },
  { id: 'root', label: 'Grundstellung' },
];

export function ProducerLabView({ notation, activeMidis, savedProgressions, onGuideChange }: Props) {
  const [keyRoot, setKeyRoot] = useState(0); // C
  const [keyMode, setKeyMode] = useState<ScaleMode>('major');
  const [useSevenths, setUseSevenths] = useState(false);
  const [voicing, setVoicing] = useState<VoicingStyle>('smooth');
  const [pattern, setPattern] = useState<ProducerPatternId>('block');
  const [bpm, setBpm] = useState(110);
  const [activeScaleId, setActiveScaleId] = useState('ionian');
  const [prog, setProg] = useState<ProgChord[]>(() => buildPresetChords(PRODUCER_PRESETS[0], 0, false));
  const [playingSlot, setPlayingSlot] = useState<number | null>(null);
  const [playingLoop, setPlayingLoop] = useState(false);
  const prodClockRef = useRef<StudioLookaheadClock | null>(null);

  const liveChord = useMemo(
    () => detectChord(Array.from(activeMidis), keyRoot, keyMode, notation),
    [activeMidis, keyRoot, keyMode, notation],
  );

  const diatonic = useMemo(() => diatonicChords(keyRoot, keyMode, useSevenths), [keyRoot, keyMode, useSevenths]);
  const borrowed = useMemo(() => borrowedChords(keyRoot), [keyRoot]);
  const voicedMidis = useMemo(() => voiceProgression(prog, voicing), [prog, voicing]);
  const patternEvents = useMemo(() => renderProgressionPattern(voicedMidis, pattern, 2), [voicedMidis, pattern]);
  const selectedScale = useMemo(() => SCALES.find((s) => s.id === activeScaleId) ?? SCALES[0], [activeScaleId]);

  const patternRef = useRef(patternEvents);
  patternRef.current = patternEvents;
  const slotCountRef = useRef(voicedMidis.length);
  slotCountRef.current = voicedMidis.length;
  const bpmRef = useRef(bpm);
  bpmRef.current = bpm;

  useEffect(() => {
    const scalePcs = scalePitchClasses(keyRoot, activeScaleId);
    const activeSlotNotes = playingSlot !== null ? voicedMidis[playingSlot] ?? [] : [];
    const chordTonePcs = activeSlotNotes.map((m) => ((m % 12) + 12) % 12);
    onGuideChange({ keyRootPc: keyRoot, scalePcs, chordTonePcs });
  }, [keyRoot, activeScaleId, playingSlot, voicedMidis, onGuideChange]);

  useEffect(() => () => onGuideChange({ keyRootPc: 0, scalePcs: [], chordTonePcs: [] }), [onGuideChange]);

  // Web Audio Lookahead Clock for tight 16th-note Pattern & Groove Loop Playback
  useEffect(() => {
    prodClockRef.current?.stop();
    if (!playingLoop || !voicedMidis.length) {
      setPlayingSlot(null);
      return;
    }
    const clock = new StudioLookaheadClock(
      (stepIdx, audioTime) => {
        const totalSixteenths = Math.max(8, slotCountRef.current * 8);
        const modStep = stepIdx % totalSixteenths;
        const stepBeat = modStep * 0.25;
        const slot = Math.floor(stepBeat / 2) % Math.max(1, slotCountRef.current);
        setPlayingSlot(slot);

        const beatSec = 60 / bpmRef.current;
        for (const ev of patternRef.current) {
          if (Math.abs(ev.startBeat - stepBeat) < 0.04) {
            studioAudio.playTimedNoteAt(ev.midi, audioTime, ev.durBeats * beatSec, ev.velocity / 127);
          }
        }
        if (modStep % 8 === 0) studioAudio.playDrumAt('kick', audioTime);
        if (modStep % 8 === 2 || modStep % 8 === 6) studioAudio.playDrumAt('hat', audioTime);
      },
      { bpm, stepsPerBeat: 4 },
    );
    prodClockRef.current = clock;
    clock.start();
    return () => {
      clock.stop();
      if (prodClockRef.current === clock) prodClockRef.current = null;
      setPlayingSlot(null);
    };
  }, [playingLoop, voicedMidis.length]);

  useEffect(() => {
    prodClockRef.current?.update({ bpm });
  }, [bpm]);

  const previewChordMidis = (midis: number[]) => {
    midis.forEach((m, i) => studioAudio.playTimedNote(m, i * 0.018, 1.35, 0.62));
  };

  const addChordToProg = (ch: ProgChord) => {
    const next = [...prog, ch].slice(0, 8);
    setProg(next);
    const voiced = voiceProgression(next, voicing);
    previewChordMidis(voiced[voiced.length - 1] ?? []);
  };

  const exportProgressionMidi = () => {
    const notes: MidiExportNote[] = patternEvents.map((e) => ({
      midi: e.midi,
      startBeat: e.startBeat,
      durBeats: e.durBeats,
      velocity: e.velocity,
    }));
    const keyTitle = `${pcName(keyRoot, notation)} ${keyMode === 'major' ? 'Dur' : 'Moll'}`;
    const bytes = writeMidiFile(notes, bpm, `Clavea Progression (${keyTitle} - ${pattern})`);
    download(`clavea-${keyTitle.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.mid`, new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/midi' }));
  };

  const saveCurrentProg = () => {
    if (!prog.length) return;
    const label = prog.map((c) => buildChordSymbol(c.rootPc, c.quality, notation)).join(' – ');
    saveProducerProgression({
      id: `prog-${Date.now()}`,
      name: `${pcName(keyRoot, notation)} ${keyMode === 'major' ? 'Dur' : 'Moll'}: ${label}`,
      keyRoot,
      keyMode,
      bpm,
      voicing,
      chords: prog,
    });
  };

  const keyInfo = CIRCLE_OF_FIFTHS.find((k) => k.pc === keyRoot) ?? CIRCLE_OF_FIFTHS[0];

  return (
    <div className="cl-prod-grid">
      {/* Left column: Circle of Fifths + Scale/Mode Atlas */}
      <div className="cl-prod-col">
        <section className="cl-card">
          <div className="cl-side-head">
            <b>Quintenzirkel &amp; Tonart</b>
            <div className="cl-seg">
              <button type="button" className={keyMode === 'major' ? 'on' : ''} onClick={() => (setKeyMode('major'), setActiveScaleId('ionian'))}>
                Dur
              </button>
              <button type="button" className={keyMode === 'minor' ? 'on' : ''} onClick={() => (setKeyMode('minor'), setActiveScaleId('aeolian'))}>
                Moll
              </button>
            </div>
          </div>

          <div className="cl-circle-wrap">
            <svg viewBox="0 0 260 260" className="cl-circle-svg" role="img" aria-label="Quintenzirkel">
              {CIRCLE_OF_FIFTHS.map((k, idx) => {
                const angle = (idx * 30 - 90) * (Math.PI / 180);
                const rOuter = 96;
                const rInner = 60;
                const ox = 130 + Math.cos(angle) * rOuter;
                const oy = 130 + Math.sin(angle) * rOuter;
                const ix = 130 + Math.cos(angle) * rInner;
                const iy = 130 + Math.sin(angle) * rInner;
                const activeMaj = keyRoot === k.pc && keyMode === 'major';
                const activeMin = keyRoot === k.relMinorPc && keyMode === 'minor';
                return (
                  <g key={k.pc}>
                    <g
                      className="cl-circle-node"
                      onClick={() => {
                        setKeyRoot(k.pc);
                        setKeyMode('major');
                        setActiveScaleId('ionian');
                      }}
                    >
                      <circle cx={ox} cy={oy} r={19} fill={activeMaj ? '#22d3ee' : '#182235'} stroke={activeMaj ? '#fff' : '#334155'} strokeWidth={1.5} />
                      <text x={ox} y={oy + 4.5} textAnchor="middle" fill={activeMaj ? '#090d16' : '#e2e8f0'} fontSize={12} fontWeight={700}>
                        {pcName(k.pc, notation)}
                      </text>
                    </g>
                    <g
                      className="cl-circle-node"
                      onClick={() => {
                        setKeyRoot(k.relMinorPc);
                        setKeyMode('minor');
                        setActiveScaleId('aeolian');
                      }}
                    >
                      <circle cx={ix} cy={iy} r={14} fill={activeMin ? '#f59e0b' : '#111827'} stroke={activeMin ? '#fff' : '#334155'} strokeWidth={1.2} />
                      <text x={ix} y={iy + 3.5} textAnchor="middle" fill={activeMin ? '#090d16' : '#94a3b8'} fontSize={9.5} fontWeight={600}>
                        {pcName(k.relMinorPc, notation)}m
                      </text>
                    </g>
                  </g>
                );
              })}
              <text x={130} y={126} textAnchor="middle" fill="#f8fafc" fontSize={13} fontWeight={700}>
                {pcName(keyRoot, notation)} {keyMode === 'major' ? 'Dur' : 'Moll'}
              </text>
              <text x={130} y={142} textAnchor="middle" fill="#94a3b8" fontSize={10}>
                {keyMode === 'major' ? keyInfo.accidentals : 'Nat. Moll'}
              </text>
            </svg>
          </div>
        </section>

        <section className="cl-card">
          <div className="cl-side-head">
            <b>Modi- &amp; Skalen-Atlas</b>
            <small className="cl-muted">Leuchtet live auf Klaviatur</small>
          </div>
          <div className="cl-chips">
            {SCALES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`cl-chip${activeScaleId === s.id ? ' on' : ''}`}
                onClick={() => setActiveScaleId(s.id)}
              >
                {s.name}
              </button>
            ))}
          </div>
          <div className="cl-mode-info">
            <div className="cl-mode-head">
              <b>{pcName(keyRoot, notation)} {selectedScale.name}</b>
              <span className="cl-badge">{selectedScale.formula}</span>
            </div>
            <small className="cl-muted">{selectedScale.mood} · Charakter: {selectedScale.characteristicDegree}</small>
            <div className="cl-chips">
              {selectedScale.genres.map((g) => (
                <span key={g} className="cl-genre-tag">{g}</span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Right column: Live Chord Analyzer + Progression Builder + MIDI DAW Export */}
      <div className="cl-prod-col">
        <section className="cl-card cl-analyzer-card">
          <div className="cl-side-head">
            <b>Live-MIDI-Akkorderkenner &amp; Funktion</b>
            <span className="cl-muted">{pcName(keyRoot, notation)} {keyMode === 'major' ? 'Dur' : 'Moll'}</span>
          </div>
          {liveChord ? (
            <div className="cl-chord-readout">
              <div>
                <div className="cl-chord-big">{liveChord.symbol}</div>
                <small className="cl-muted">{liveChord.qualityLabel}{liveChord.isSlash ? ' · Umkehrung / Slash' : ''}</small>
              </div>
              <div className="cl-row-gap">
                <div className="cl-roman-badge">{liveChord.roman}</div>
                <button
                  type="button"
                  className="cl-btn outline sm"
                  onClick={() =>
                    addChordToProg({
                      rootPc: liveChord.rootPc,
                      quality: liveChord.quality,
                      roman: liveChord.roman,
                    })
                  }
                >
                  <IconPlus size={12} /> Übernehmen
                </button>
              </div>
            </div>
          ) : (
            <div className="cl-chord-empty">
              Greife 2+ Tasten auf deinem MIDI-Keyboard oder der Klaviatur — Akkordname, Umkehrung &amp; römische Stufe erscheinen live.
            </div>
          )}
        </section>

        <section className="cl-card">
          <div className="cl-side-head">
            <b>DAW Akkord-Baukasten &amp; Voice Leading</b>
            <div className="cl-row-gap">
              <button type="button" className={`cl-chip${useSevenths ? ' on' : ''}`} onClick={() => setUseSevenths((v) => !v)}>
                7th Chords
              </button>
              <button type="button" className="cl-btn primary sm" onClick={() => setPlayingLoop((p) => !p)}>
                {playingLoop ? <IconPause size={13} /> : <IconPlay size={13} />} {playingLoop ? 'Stopp' : 'Loop'}
              </button>
              <button type="button" className="cl-btn outline sm" disabled={!prog.length} onClick={exportProgressionMidi}>
                <IconDownload size={13} /> .mid Export
              </button>
            </div>
          </div>

          <div className="cl-chips">
            <small className="cl-muted">Stufen:</small>
            {diatonic.map((d, i) => (
              <button key={i} type="button" className="cl-deg-btn" onClick={() => addChordToProg(d)}>
                <small>{d.roman}</small>
                <b>{buildChordSymbol(d.rootPc, d.quality, notation)}</b>
              </button>
            ))}
          </div>

          <div className="cl-chips">
            <small className="cl-muted">Modal Interchange:</small>
            {borrowed.map((b, i) => (
              <button key={i} type="button" className="cl-deg-btn borrowed" onClick={() => addChordToProg(b)}>
                <small>{b.roman}</small>
                <b>{buildChordSymbol(b.rootPc, b.quality, notation)}</b>
              </button>
            ))}
          </div>

          <div className="cl-prod-presets">
            <small className="cl-muted">Presets:</small>
            {PRODUCER_PRESETS.map((pr) => (
              <button
                key={pr.id}
                type="button"
                className="cl-chip"
                onClick={() => {
                  setKeyMode(pr.mode);
                  setBpm(pr.bpm);
                  setProg(buildPresetChords(pr, keyRoot, useSevenths));
                }}
              >
                {pr.label}
              </button>
            ))}
          </div>

          <div className="cl-prog-slots">
            {prog.map((ch, idx) => {
              const midis = voicedMidis[idx] ?? [];
              return (
                <div key={idx} className={`cl-prog-slot${playingSlot === idx ? ' on' : ''}`}>
                  <button
                    type="button"
                    className="cl-slot-main"
                    onClick={() => {
                      setPlayingSlot(idx);
                      previewChordMidis(midis);
                    }}
                  >
                    <small className="cl-muted">{ch.roman}</small>
                    <b>{buildChordSymbol(ch.rootPc, ch.quality, notation)}</b>
                  </button>
                  <button
                    type="button"
                    className="cl-slot-del"
                    aria-label="Akkord entfernen"
                    onClick={() => setProg((cur) => cur.filter((_, k) => k !== idx))}
                  >
                    <IconTrash size={12} />
                  </button>
                </div>
              );
            })}
            {prog.length === 0 && (
              <span className="cl-muted small">Klicke oben auf Stufen oder Presets, um deine Spur aufzubauen.</span>
            )}
          </div>

          <div className="cl-jam-controls">
            <select
              className="cl-select"
              aria-label="Voicing-Stil"
              value={voicing}
              onChange={(e) => setVoicing(e.target.value as VoicingStyle)}
            >
              {VOICING_LABELS.map((v) => (
                <option key={v.id} value={v.id}>
                  Voicing: {v.label}
                </option>
              ))}
            </select>
            <select
              className="cl-select"
              aria-label="Pattern-Rhythmus"
              value={pattern}
              onChange={(e) => setPattern(e.target.value as ProducerPatternId)}
            >
              {PRODUCER_PATTERNS.map((p) => (
                <option key={p.id} value={p.id}>
                  Pattern: {p.label}
                </option>
              ))}
            </select>
            <label className="cl-slider-lbl">
              <span>{bpm} BPM</span>
              <input type="range" min={60} max={150} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} />
            </label>
            <button type="button" className="cl-btn ghost sm" onClick={saveCurrentProg}>
              <IconPlus size={12} /> Speichern
            </button>
            <button type="button" className="cl-btn ghost sm" onClick={() => setProg([])}>
              Leeren
            </button>
          </div>

          {savedProgressions.length > 0 && (
            <div className="cl-chips">
              <small className="cl-muted">Gespeichert:</small>
              {savedProgressions.slice(0, 4).map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className="cl-chip"
                  onClick={() => {
                    setKeyRoot(sp.keyRoot);
                    setKeyMode(sp.keyMode);
                    setBpm(sp.bpm);
                    setVoicing(sp.voicing);
                    setProg(sp.chords);
                  }}
                >
                  {sp.name}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
