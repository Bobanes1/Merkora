import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createAudioContext } from '../../lib/audioCtx';
import {
  chordNotes,
  midiOf,
  noteName,
  parseNote,
  scaleNotes,
  spell,
  transpose,
  type Note,
} from '../../lib/music';
import { playNote, preloadPianoSamples, type PianoVoice } from '../../lib/musicAudio';
import {
  IconBulb,
  IconCheck,
  IconMusic,
  IconPlus,
  IconRefresh,
  IconSpeaker,
  IconStop,
  IconTarget,
  IconTrash,
  IconPlay,
} from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type MusicLabMode = 'cadence' | 'melody' | 'groove';
export type MusicTimeSig = '4/4' | '3/4';

export type MusicLabViewProps = {
  compact?: boolean;
  initialMode?: MusicLabMode;
  musicalKey?: string;
  timeSig?: MusicTimeSig;
  bpm?: number;
  slots?: string[];
  palette?: string[];
  expected?: string[];
  ask?: string;
  onSolved?: () => void;
  defaultCourseId?: string;
};

/* ============================================================================
   Offline WebAudio Drum Synthesizer (Kick, Snare, Hi-Hat)
   ============================================================================ */

type DrumTrack = 'kick' | 'snare' | 'hat';

let drumCtx: AudioContext | null = null;
let drumNoiseBuf: AudioBuffer | null = null;

function getDrumAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!drumCtx) {
    try {
      drumCtx = createAudioContext();
    } catch {
      return null;
    }
  }
  if (drumCtx.state === 'suspended') void drumCtx.resume();
  return drumCtx;
}

function getDrumNoise(a: AudioContext): AudioBuffer {
  if (drumNoiseBuf && drumNoiseBuf.sampleRate === a.sampleRate) return drumNoiseBuf;
  const len = Math.floor(a.sampleRate * 0.25);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  drumNoiseBuf = buf;
  return buf;
}

function playDrumHit(track: DrumTrack, accent = false) {
  const a = getDrumAudio();
  if (!a) return;
  const t = a.currentTime;
  const boost = accent ? 1.18 : 1.0;

  if (track === 'kick') {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.55 * boost, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    osc.stop(t + 0.26);

    // Punch click
    const click = a.createOscillator();
    const cg = a.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(620, t);
    click.frequency.exponentialRampToValueAtTime(110, t + 0.025);
    cg.gain.setValueAtTime(0.18 * boost, t);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    click.connect(cg).connect(a.destination);
    click.start(t);
    click.stop(t + 0.035);
    return;
  }

  if (track === 'snare') {
    const noise = a.createBufferSource();
    noise.buffer = getDrumNoise(a);
    const bp = a.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 0.85;
    const ng = a.createGain();
    ng.gain.setValueAtTime(0.36 * boost, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    noise.connect(bp).connect(ng).connect(a.destination);
    noise.start(t);
    noise.stop(t + 0.18);

    const body = a.createOscillator();
    const bg = a.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(205, t);
    body.frequency.exponentialRampToValueAtTime(125, t + 0.07);
    bg.gain.setValueAtTime(0.24 * boost, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    body.connect(bg).connect(a.destination);
    body.start(t);
    body.stop(t + 0.12);
    return;
  }

  // Hi-Hat
  const noise = a.createBufferSource();
  noise.buffer = getDrumNoise(a);
  const hp = a.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 6800;
  const hg = a.createGain();
  hg.gain.setValueAtTime(0.18 * boost, t);
  hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
  noise.connect(hp).connect(hg).connect(a.destination);
  noise.start(t);
  noise.stop(t + 0.065);
}

/* ============================================================================
   Key, Scale & Roman-Numeral Harmony Theory (built on src/lib/music.ts)
   ============================================================================ */

type KeyInfo = {
  id: string;
  label: string;
  rootStr: string;
  root: Note;
  isMinor: boolean;
};

const KEY_OPTIONS: { id: string; label: string; rootStr: string; isMinor: boolean }[] = [
  { id: 'C-Dur', label: 'C-Dur', rootStr: 'C4', isMinor: false },
  { id: 'G-Dur', label: 'G-Dur', rootStr: 'G4', isMinor: false },
  { id: 'D-Dur', label: 'D-Dur', rootStr: 'D4', isMinor: false },
  { id: 'F-Dur', label: 'F-Dur', rootStr: 'F4', isMinor: false },
  { id: 'B-Dur', label: 'B-Dur', rootStr: 'B3', isMinor: false },
  { id: 'A-Dur', label: 'A-Dur', rootStr: 'A3', isMinor: false },
  { id: 'a-Moll', label: 'a-Moll', rootStr: 'A3', isMinor: true },
  { id: 'e-Moll', label: 'e-Moll', rootStr: 'E4', isMinor: true },
  { id: 'd-Moll', label: 'd-Moll', rootStr: 'D4', isMinor: true },
  { id: 'g-Moll', label: 'g-Moll', rootStr: 'G3', isMinor: true },
];

function parseMusicalKey(raw?: string): KeyInfo {
  const s = (raw ?? 'C-Dur').trim();
  const exact = KEY_OPTIONS.find((k) => k.id.toLowerCase() === s.toLowerCase());
  if (exact) {
    return { ...exact, root: parseNote(exact.rootStr) ?? { letter: 0, acc: 0, octave: 4 } };
  }

  const isMinor =
    /moll|minor/i.test(s) ||
    /^[A-Ha-h](?:is|es|s|#|b)?m$/.test(s) ||
    (/^[a-h](?:is|es|s)?$/.test(s) && s[0] === s[0].toLowerCase());

  const rootMatch = /^([A-Ha-h](?:is|es|s|#|b)?)/.exec(s);
  const parsed = rootMatch ? parseNote(`${rootMatch[1]}4`) : null;
  if (parsed) {
    const baseName = noteName(parsed);
    const label = isMinor ? `${baseName.toLowerCase()}-Moll` : `${baseName}-Dur`;
    const adjustedOctave = midiOf(parsed) >= 69 ? 3 : 4;
    const root: Note = { ...parsed, octave: adjustedOctave };
    return { id: label, label, rootStr: `${baseName}${adjustedOctave}`, root, isMinor };
  }

  return {
    id: 'C-Dur',
    label: 'C-Dur',
    rootStr: 'C4',
    root: { letter: 0, acc: 0, octave: 4 },
    isMinor: false,
  };
}

type RomanDef = {
  symbol: string;
  degree: number; // 0..6
  semitoneOffset?: number; // for chromatic chords like bVII
  quality: string; // key in CHORDS
  funcLabel: string;
};

const ROMAN_TABLE: Record<string, RomanDef> = {
  I: { symbol: 'I', degree: 0, quality: 'Dur', funcLabel: 'T' },
  i: { symbol: 'i', degree: 0, quality: 'Moll', funcLabel: 't' },
  II: { symbol: 'II', degree: 1, quality: 'Dur', funcLabel: 'DD' },
  ii: { symbol: 'ii', degree: 1, quality: 'Moll', funcLabel: 'Sp' },
  'ii°': { symbol: 'ii°', degree: 1, quality: 'vermindert', funcLabel: 's°' },
  III: { symbol: 'III', degree: 2, quality: 'Dur', funcLabel: 'tP' },
  iii: { symbol: 'iii', degree: 2, quality: 'Moll', funcLabel: 'Dp' },
  IV: { symbol: 'IV', degree: 3, quality: 'Dur', funcLabel: 'S' },
  iv: { symbol: 'iv', degree: 3, quality: 'Moll', funcLabel: 's' },
  V: { symbol: 'V', degree: 4, quality: 'Dur', funcLabel: 'D' },
  v: { symbol: 'v', degree: 4, quality: 'Moll', funcLabel: 'd' },
  V7: { symbol: 'V7', degree: 4, quality: 'Dominantseptakkord', funcLabel: 'D⁷' },
  VI: { symbol: 'VI', degree: 5, quality: 'Dur', funcLabel: 'tG' },
  vi: { symbol: 'vi', degree: 5, quality: 'Moll', funcLabel: 'Tp' },
  VII: { symbol: 'VII', degree: 6, quality: 'Dur', funcLabel: 'dP' },
  'vii°': { symbol: 'vii°', degree: 6, quality: 'vermindert', funcLabel: 'D°' },
  bVII: { symbol: 'bVII', degree: 6, semitoneOffset: 10, quality: 'Dur', funcLabel: '♭VII' },
};

function normalizeRoman(raw: string): string {
  const t = raw.trim();
  if (!t || t === '?' || t === '-') return '?';
  const cleaned = t.replace(/dim$/i, '°').replace(/o$/i, '°');
  if (ROMAN_TABLE[cleaned]) return cleaned;
  // Case-preserving fuzzy match for V7 / bVII
  if (/^v7$/i.test(cleaned)) return 'V7';
  if (/^bvii$/i.test(cleaned)) return 'bVII';
  return cleaned;
}

type ResolvedChord = {
  roman: string;
  chordName: string;
  funcLabel: string;
  notes: Note[];
  midis: number[];
  spelled: string;
};

function resolveRomanChord(romanRaw: string, keyInfo: KeyInfo): ResolvedChord | null {
  const sym = normalizeRoman(romanRaw);
  const def = ROMAN_TABLE[sym];
  if (!def) return null;

  const sc = scaleNotes(keyInfo.root, keyInfo.isMinor ? 'natürliches Moll' : 'Dur');
  let chordRoot: Note;
  if (def.semitoneOffset !== undefined) {
    chordRoot = transpose(keyInfo.root, def.semitoneOffset, def.degree);
  } else {
    chordRoot = sc[def.degree] ?? keyInfo.root;
  }

  // Keep voicing in a warm piano register (around C4..G4)
  while (midiOf(chordRoot) > 68) {
    chordRoot = { ...chordRoot, octave: chordRoot.octave - 1 };
  }
  while (midiOf(chordRoot) < 55) {
    chordRoot = { ...chordRoot, octave: chordRoot.octave + 1 };
  }

  const notes = chordNotes(chordRoot, def.quality);
  const rootName = noteName(chordRoot);
  const chordName =
    def.quality === 'Dur'
      ? `${rootName}-Dur`
      : def.quality === 'Moll'
        ? `${rootName.toLowerCase()}-Moll`
        : def.quality === 'Dominantseptakkord'
          ? `${rootName}7`
          : def.quality === 'vermindert'
            ? `${rootName.toLowerCase()}°`
            : `${rootName} ${def.quality}`;

  // Bass note one octave below root + close triad/seventh
  const bassMidi = Math.max(40, midiOf(chordRoot) - 12);
  const upperMidis = notes.map(midiOf);
  const midis = [bassMidi, ...upperMidis];

  return {
    roman: sym,
    chordName,
    funcLabel: def.funcLabel,
    notes,
    midis,
    spelled: spell(notes),
  };
}

function defaultPaletteForKey(isMinor: boolean): string[] {
  return isMinor
    ? ['i', 'ii°', 'III', 'iv', 'V', 'V7', 'VI', 'VII']
    : ['I', 'ii', 'iii', 'IV', 'V', 'V7', 'vi', 'vii°'];
}

/* ============================================================================
   Built-in Mission & Pattern Presets
   ============================================================================ */

type CadencePreset = {
  id: string;
  title: string;
  key: string;
  slots: string[];
  palette: string[];
  expected: string[];
  ask: string;
  hint: string;
};

const CADENCE_PRESETS: CadencePreset[] = [
  {
    id: 'authentic',
    title: 'Authentische Kadenz',
    key: 'C-Dur',
    slots: ['I', 'IV', '?', 'I'],
    palette: ['I', 'ii', 'iii', 'IV', 'V', 'V7', 'vi'],
    expected: ['I', 'IV', 'V', 'I'],
    ask: 'Vollende die klassische authentische Kadenz (T – S – D – T): Welche Stufe fehlt im 3. Takt?',
    hint: 'Nach der Subdominante (IV) baut die Dominante (V) Spannung auf und löst sich zur Tonika (I) auf.',
  },
  {
    id: 'repair',
    title: 'Schiefen Akkord reparieren',
    key: 'G-Dur',
    slots: ['I', 'V', 'vii°', 'IV'],
    palette: ['I', 'ii', 'iii', 'IV', 'V', 'V7', 'vi', 'vii°'],
    expected: ['I', 'V', 'vi', 'IV'],
    ask: 'Im 3. Takt klingt der verminderte Akkord (vii°) schief — ersetze ihn durch die passende Moll-Parallele!',
    hint: 'Die Tonikaparallele ist die 6. Stufe (vi = e-Moll in G-Dur): I – V – vi – IV.',
  },
  {
    id: 'pop',
    title: 'Pop-Progression I–V–vi–IV',
    key: 'C-Dur',
    slots: ['I', '?', '?', 'IV'],
    palette: ['I', 'ii', 'iii', 'IV', 'V', 'V7', 'vi'],
    expected: ['I', 'V', 'vi', 'IV'],
    ask: 'Baue die berühmte 4-Chord-Pop-Progression I – V – vi – IV in den mittleren beiden Takten.',
    hint: 'Takt 2 bekommt die Dominante (V = G-Dur), Takt 3 die Tonikaparallele (vi = a-Moll).',
  },
  {
    id: 'blues',
    title: 'Blues-Turnaround',
    key: 'F-Dur',
    slots: ['I', 'IV', '?', '?'],
    palette: ['I', 'ii', 'IV', 'V', 'V7', 'vi'],
    expected: ['I', 'IV', 'V7', 'I'],
    ask: 'Schließe den Blues-Turnaround mit Dominantseptakkord (V7) und Auflösung auf die Tonika (I) ab.',
    hint: 'Im 3. Takt sorgt V7 (C7 in F-Dur) mit dem Tritonus für Blues-Spannung, Takt 4 löst nach I (F-Dur) auf.',
  },
];

type GroovePreset = {
  id: string;
  title: string;
  timeSig: MusicTimeSig;
  bpm: number;
  tracks: Record<DrumTrack, boolean[]>;
};

function bits(s: string): boolean[] {
  return s.split('').map((ch) => ch === '1');
}

const GROOVE_PRESETS: GroovePreset[] = [
  {
    id: 'rock',
    title: 'Rock-Backbeat (4/4)',
    timeSig: '4/4',
    bpm: 104,
    tracks: {
      kick: bits('10001000'),
      snare: bits('00100010'),
      hat: bits('11111111'),
    },
  },
  {
    id: 'pop-sync',
    title: 'Pop-Groove (4/4)',
    timeSig: '4/4',
    bpm: 112,
    tracks: {
      kick: bits('10010100'),
      snare: bits('00100010'),
      hat: bits('11111111'),
    },
  },
  {
    id: 'waltz',
    title: 'Walzer (3/4)',
    timeSig: '3/4',
    bpm: 116,
    tracks: {
      kick: bits('100000100000'),
      snare: bits('001010001010'),
      hat: bits('101010101010'),
    },
  },
  {
    id: 'clear',
    title: 'Leeren',
    timeSig: '4/4',
    bpm: 100,
    tracks: {
      kick: bits('00000000'),
      snare: bits('00000000'),
      hat: bits('00000000'),
    },
  },
];

function resizeGroove(
  prev: Record<DrumTrack, boolean[]>,
  steps: number,
): Record<DrumTrack, boolean[]> {
  const fit = (arr: boolean[]) =>
    Array.from({ length: steps }, (_, i) => (i < arr.length ? arr[i] : false));
  return { kick: fit(prev.kick), snare: fit(prev.snare), hat: fit(prev.hat) };
}

/* ============================================================================
   Main Component: MusicLabView
   ============================================================================ */

export function MusicLabView({
  compact = false,
  initialMode = 'cadence',
  musicalKey = 'C-Dur',
  timeSig = '4/4',
  bpm = 104,
  slots,
  palette,
  expected,
  ask,
  onSolved,
  defaultCourseId,
}: MusicLabViewProps) {
  const [mode, setMode] = useState<MusicLabMode>(initialMode);
  const [keyId, setKeyId] = useState<string>(() => parseMusicalKey(musicalKey).id);
  const [activeTimeSig, setActiveTimeSig] = useState<MusicTimeSig>(timeSig);
  const [tempo, setTempo] = useState<number>(() => Math.max(60, Math.min(160, bpm)));
  const [voice, setVoice] = useState<PianoVoice>('grand');
  const [playStyle, setPlayStyle] = useState<'block' | 'arpeggio'>('block');
  const [loopOn, setLoopOn] = useState<boolean>(true);

  // Playback state
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState<number>(-1);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef<number>(0);

  // Cadence state
  const [cadenceSlots, setCadenceSlots] = useState<string[]>(() =>
    slots && slots.length >= 2
      ? slots.slice(0, 8).map(normalizeRoman)
      : ['I', 'IV', 'V', 'I'],
  );
  const [selectedSlot, setSelectedSlot] = useState<number>(() => {
    const init = slots && slots.length >= 2 ? slots.map(normalizeRoman) : ['I', 'IV', 'V', 'I'];
    const q = init.indexOf('?');
    return q >= 0 ? q : 0;
  });
  const [activePreset, setActivePreset] = useState<CadencePreset | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Melody state: 8 steps, each holds degree index 0..7 (C4..C5) or null for rest
  const [melodySteps, setMelodySteps] = useState<(number | null)[]>(() => [0, 2, 4, 2, 5, 4, 2, 0]);

  // Groove state: 8 steps (4/4) or 12 steps (3/4)
  const grooveStepCount = activeTimeSig === '3/4' ? 12 : 8;
  const [groove, setGroove] = useState<Record<DrumTrack, boolean[]>>(() =>
    timeSig === '3/4'
      ? GROOVE_PRESETS[2].tracks
      : GROOVE_PRESETS[0].tracks,
  );

  // Check / Solved feedback
  const [checkState, setCheckState] = useState<{ ok: boolean; msg: string } | null>(null);
  const solvedRef = useRef<string | null>(null);

  const keyInfo = useMemo(() => parseMusicalKey(keyId), [keyId]);

  // 8-note scale (root octave 4 .. root octave 5) for Melody Sequencer
  const melodyScale = useMemo<Note[]>(() => {
    const baseRoot: Note = { letter: keyInfo.root.letter, acc: keyInfo.root.acc, octave: 4 };
    const seven = scaleNotes(baseRoot, keyInfo.isMinor ? 'natürliches Moll' : 'Dur');
    const topOctave: Note = { ...baseRoot, octave: 5 };
    return [...seven, topOctave];
  }, [keyInfo]);

  const activePalette = useMemo(() => {
    if (palette && palette.length > 0) return palette.map(normalizeRoman);
    if (activePreset) return activePreset.palette;
    return defaultPaletteForKey(keyInfo.isMinor);
  }, [palette, activePreset, keyInfo.isMinor]);

  const activeExpected = expected ?? activePreset?.expected;
  const effectiveAsk =
    ask ??
    activePreset?.ask ??
    (mode === 'cadence'
      ? 'Baue Akkordfolgen aus der Stufen-Palette, höre sie als Block oder Arpeggio und teste verschiedene Tonarten.'
      : mode === 'melody'
        ? 'Klicke ins 8-Step-Tonleiter-Raster, um eigene Melodien in der gewählten Tonart zu komponieren.'
        : 'Programmiere Grundschlag (Kick), Akzent (Snare) und Puls (Hi-Hat) im 4/4- oder 3/4-Walzer-Takt.');

  // Sync external props when task changes
  const propsKey = useMemo(
    () => JSON.stringify({ initialMode, musicalKey, timeSig, bpm, slots, expected }),
    [initialMode, musicalKey, timeSig, bpm, slots, expected],
  );

  useEffect(() => {
    stopPlayback();
    setMode(initialMode);
    setKeyId(parseMusicalKey(musicalKey).id);
    setActiveTimeSig(timeSig);
    setTempo(Math.max(60, Math.min(160, bpm)));
    if (slots && slots.length >= 2) {
      const norm = slots.slice(0, 8).map(normalizeRoman);
      setCadenceSlots(norm);
      const firstBlank = norm.indexOf('?');
      setSelectedSlot(firstBlank >= 0 ? firstBlank : 0);
    }
    setActivePreset(null);
    setCheckState(null);
    setShowHint(false);
    solvedRef.current = null;
  }, [propsKey]);

  // Resize groove array cleanly when switching 4/4 <-> 3/4
  useEffect(() => {
    setGroove((prev) => resizeGroove(prev, grooveStepCount));
  }, [grooveStepCount]);

  // Preload Yamaha C5 samples in background on mount
  useEffect(() => {
    preloadPianoSamples();
  }, []);

  const stopPlayback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPlaying(false);
    setPlayhead(-1);
    stepRef.current = 0;
  }, []);

  useEffect(() => () => stopPlayback(), [stopPlayback]);

  // Refs for live playback reading freshest state without restarting timer
  const liveStateRef = useRef({
    mode,
    cadenceSlots,
    melodySteps,
    groove,
    grooveStepCount,
    keyInfo,
    melodyScale,
    voice,
    playStyle,
    loopOn,
    tempo,
    activeTimeSig,
  });
  liveStateRef.current = {
    mode,
    cadenceSlots,
    melodySteps,
    groove,
    grooveStepCount,
    keyInfo,
    melodyScale,
    voice,
    playStyle,
    loopOn,
    tempo,
    activeTimeSig,
  };

  const triggerStep = useCallback((idx: number) => {
    const st = liveStateRef.current;
    setPlayhead(idx);

    if (st.mode === 'cadence') {
      const sym = st.cadenceSlots[idx];
      if (!sym || sym === '?') return;
      const resolved = resolveRomanChord(sym, st.keyInfo);
      if (!resolved) return;
      const barSec = (60 / st.tempo) * (st.activeTimeSig === '3/4' ? 2 : 2);
      if (st.playStyle === 'arpeggio') {
        const gap = Math.min(0.14, barSec / (resolved.midis.length + 1));
        resolved.midis.forEach((m, i) => {
          playNote(m, i * gap, Math.max(0.55, barSec - i * gap * 0.6), 0.2, st.voice);
        });
      } else {
        resolved.midis.forEach((m, i) => {
          playNote(m, 0, Math.max(0.7, barSec * 0.95), i === 0 ? 0.19 : 0.15, st.voice);
        });
      }
      return;
    }

    if (st.mode === 'melody') {
      const deg = st.melodySteps[idx];
      if (deg !== null && deg >= 0 && deg < st.melodyScale.length) {
        const stepSec = 60 / st.tempo / 2;
        playNote(midiOf(st.melodyScale[deg]), 0, Math.max(0.35, stepSec * 1.3), 0.24, st.voice);
      }
      return;
    }

    // Groove mode
    const accent = idx === 0 || (st.activeTimeSig === '3/4' && idx === 6);
    if (st.groove.kick[idx]) playDrumHit('kick', accent);
    if (st.groove.snare[idx]) playDrumHit('snare', false);
    if (st.groove.hat[idx]) playDrumHit('hat', accent);
  }, []);

  const stepDurationMs = useMemo(() => {
    if (mode === 'cadence') {
      // 2 beats per chord slot so cadences feel musical and lively
      return Math.round((60000 / tempo) * 2);
    }
    // Eighth-note steps for melody and groove
    return Math.round(60000 / tempo / 2);
  }, [mode, tempo]);

  const totalSteps = mode === 'cadence' ? cadenceSlots.length : mode === 'melody' ? melodySteps.length : grooveStepCount;

  const startPlayback = useCallback(() => {
    preloadPianoSamples();
    if (timerRef.current !== null) window.clearInterval(timerRef.current);

    setPlaying(true);
    stepRef.current = 0;
    triggerStep(0);

    timerRef.current = window.setInterval(() => {
      const st = liveStateRef.current;
      const len =
        st.mode === 'cadence'
          ? st.cadenceSlots.length
          : st.mode === 'melody'
            ? st.melodySteps.length
            : st.grooveStepCount;
      const next = stepRef.current + 1;
      if (next >= len) {
        if (!st.loopOn) {
          stopPlayback();
          return;
        }
        stepRef.current = 0;
        triggerStep(0);
      } else {
        stepRef.current = next;
        triggerStep(next);
      }
    }, stepDurationMs);
  }, [stepDurationMs, stopPlayback, triggerStep]);

  // Update playback interval seamlessly if BPM or mode changes while playing
  useEffect(() => {
    if (!playing) return;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      const st = liveStateRef.current;
      const len =
        st.mode === 'cadence'
          ? st.cadenceSlots.length
          : st.mode === 'melody'
            ? st.melodySteps.length
            : st.grooveStepCount;
      const next = stepRef.current + 1;
      if (next >= len) {
        if (!st.loopOn) {
          stopPlayback();
          return;
        }
        stepRef.current = 0;
        triggerStep(0);
      } else {
        stepRef.current = next;
        triggerStep(next);
      }
    }, stepDurationMs);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [playing, stepDurationMs, stopPlayback, triggerStep]);

  const switchMode = (next: MusicLabMode) => {
    stopPlayback();
    setMode(next);
    setCheckState(null);
  };

  const previewChord = (roman: string) => {
    preloadPianoSamples();
    const res = resolveRomanChord(roman, keyInfo);
    if (!res) return;
    if (playStyle === 'arpeggio') {
      res.midis.forEach((m, i) => playNote(m, i * 0.08, 0.9, 0.2, voice));
    } else {
      res.midis.forEach((m, i) => playNote(m, 0, 1.05, i === 0 ? 0.19 : 0.15, voice));
    }
  };

  const assignChordToSlot = (roman: string) => {
    const norm = normalizeRoman(roman);
    previewChord(norm);
    setCheckState(null);
    setCadenceSlots((prev) => {
      const next = [...prev];
      const targetIdx = Math.min(selectedSlot, next.length - 1);
      next[targetIdx] = norm;
      return next;
    });
    setSelectedSlot((prev) => (prev + 1 < cadenceSlots.length ? prev + 1 : prev));
  };

  const loadCadencePreset = (preset: CadencePreset) => {
    stopPlayback();
    setMode('cadence');
    setActivePreset(preset);
    setKeyId(preset.key);
    setCadenceSlots([...preset.slots]);
    const blank = preset.slots.indexOf('?');
    setSelectedSlot(blank >= 0 ? blank : 0);
    setCheckState(null);
    setShowHint(false);
    solvedRef.current = null;
  };

  const toggleMelodyCell = (stepIdx: number, degIdx: number) => {
    preloadPianoSamples();
    setCheckState(null);
    setMelodySteps((prev) => {
      const next = [...prev];
      if (next[stepIdx] === degIdx) {
        next[stepIdx] = null;
      } else {
        next[stepIdx] = degIdx;
        playNote(midiOf(melodyScale[degIdx]), 0, 0.45, 0.24, voice);
      }
      return next;
    });
  };

  const toggleGrooveCell = (track: DrumTrack, stepIdx: number) => {
    setCheckState(null);
    setGroove((prev) => {
      const nextTrack = [...prev[track]];
      nextTrack[stepIdx] = !nextTrack[stepIdx];
      if (nextTrack[stepIdx]) playDrumHit(track, stepIdx === 0);
      return { ...prev, [track]: nextTrack };
    });
  };

  const loadGroovePreset = (preset: GroovePreset) => {
    stopPlayback();
    setActiveTimeSig(preset.timeSig);
    setTempo(preset.bpm);
    setGroove({
      kick: [...preset.tracks.kick],
      snare: [...preset.tracks.snare],
      hat: [...preset.tracks.hat],
    });
    setCheckState(null);
  };

  // Deterministic answer verification against `expected`
  const handleCheckExpected = () => {
    if (!activeExpected || activeExpected.length === 0) return;

    let ok = false;
    let msg = '';

    if (mode === 'cadence') {
      const want = activeExpected.map(normalizeRoman);
      const got = cadenceSlots.map(normalizeRoman);
      const mismatches: number[] = [];
      for (let i = 0; i < Math.max(want.length, got.length); i++) {
        if (want[i] !== got[i]) mismatches.push(i + 1);
      }
      ok = mismatches.length === 0 && got.length === want.length;
      msg = ok
        ? `Perfekt! Kadenz ${got.join(' – ')} in ${keyInfo.label} stimmt exakt.`
        : got.includes('?')
          ? 'Fülle erst alle leeren Akkord-Slots (?) aus.'
          : `Noch nicht ganz: Prüfe Takt ${mismatches.join(', ')}.`;
    } else if (mode === 'melody') {
      const want = activeExpected.map((x) => x.trim());
      const matches = want.every((w, i) => {
        const deg = melodySteps[i];
        if (w === '-' || w === '' || w === '?') return deg === null;
        const asNum = Number(w);
        if (Number.isInteger(asNum) && asNum >= 1 && asNum <= 8) return deg === asNum - 1;
        const n = parseNote(w);
        if (n && deg !== null) return midiOf(n) === midiOf(melodyScale[deg]);
        return deg !== null && noteName(melodyScale[deg]).toLowerCase() === w.toLowerCase();
      });
      ok = matches;
      msg = ok
        ? 'Melodie stimmt exakt mit der Zielvorgabe überein!'
        : 'Noch nicht exakt: Vergleiche Tonhöhen und Pausen Schritt für Schritt.';
    } else {
      // Groove expected: 3 bitstrings [kick, snare, hat]
      if (activeExpected.length === 3 && activeExpected.every((s) => /^[01]+$/.test(s.trim()))) {
        const gotBits = [
          groove.kick.map((b) => (b ? '1' : '0')).join(''),
          groove.snare.map((b) => (b ? '1' : '0')).join(''),
          groove.hat.map((b) => (b ? '1' : '0')).join(''),
        ];
        ok = activeExpected.every((w, i) => w.trim() === gotBits[i]);
      } else {
        // Fallback: per-step symbols like 'K+H', 'S+H', 'H', '-'
        ok = activeExpected.every((tok, idx) => {
          const t = tok.toUpperCase();
          const wantK = t.includes('K');
          const wantS = t.includes('S');
          const wantH = t.includes('H');
          return groove.kick[idx] === wantK && groove.snare[idx] === wantS && groove.hat[idx] === wantH;
        });
      }
      msg = ok
        ? 'Groove-Pattern sitzt exakt im Takt!'
        : 'Noch nicht ganz: Überprüfe Grundschlag, Akzent und Hi-Hat-Puls.';
    }

    setCheckState({ ok, msg });
    if (ok) {
      const key = `${mode}:${activeExpected.join('|')}`;
      if (solvedRef.current !== key) {
        solvedRef.current = key;
        onSolved?.();
      }
    }
  };

  // Active chord readout for playhead / selected slot
  const activeCadenceIdx = playhead >= 0 && mode === 'cadence' ? playhead : selectedSlot;
  const activeCadenceChord = useMemo(() => {
    const sym = cadenceSlots[activeCadenceIdx];
    return sym && sym !== '?' ? resolveRomanChord(sym, keyInfo) : null;
  }, [cadenceSlots, activeCadenceIdx, keyInfo]);

  // Flashcard payload for SaveCardButton
  const cardPayload = useMemo(() => {
    if (mode === 'cadence') {
      const resolvedList = cadenceSlots.map((s) => {
        const r = resolveRomanChord(s, keyInfo);
        return r ? `${r.roman} (${r.chordName})` : '?';
      });
      return {
        front: `Welche Akkorde bilden die Kadenz ${cadenceSlots.join(' – ')} in ${keyInfo.label}?`,
        back: `${resolvedList.join(' → ')}${activeCadenceChord ? `\nBeispieltöne ${activeCadenceChord.chordName}: ${activeCadenceChord.spelled}` : ''}`,
        hint: `Tonart ${keyInfo.label}: Grundstufe I = ${resolveRomanChord(keyInfo.isMinor ? 'i' : 'I', keyInfo)?.chordName ?? keyInfo.label}.`,
      };
    }
    if (mode === 'melody') {
      const notesStr = melodySteps
        .map((d) => (d === null ? '–' : `${noteName(melodyScale[d])}${melodyScale[d].octave}`))
        .join(' · ');
      return {
        front: `Tonleiter & Melodie-Motiv in ${keyInfo.label} (8 Steps):`,
        back: `Melodie: ${notesStr}\nTonleiter: ${spell(melodyScale)}`,
        hint: `Grundton ${noteName(melodyScale[0])} bis Oktave ${noteName(melodyScale[7])}.`,
      };
    }
    const fmtTrack = (arr: boolean[]) => arr.map((b, i) => (b ? i + 1 : '·')).join(' ');
    return {
      front: `Rhythmus-Groove im ${activeTimeSig}-Takt (${tempo} BPM): Wie verteilen sich Kick, Snare & Hi-Hat?`,
      back: `Grundschlag (Kick): ${fmtTrack(groove.kick)}\nAkzent (Snare): ${fmtTrack(groove.snare)}\nPuls (Hi-Hat): ${fmtTrack(groove.hat)}`,
      hint: activeTimeSig === '3/4' ? 'Walzer: Betonung auf Zählzeit 1 (Bum-Tschak-Tschak).' : '4/4-Backbeat: Kick auf 1 & 3, Snare-Akzent auf 2 & 4.',
    };
  }, [mode, cadenceSlots, keyInfo, activeCadenceChord, melodySteps, melodyScale, activeTimeSig, tempo, groove]);

  const boxStyle: CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: compact ? 10 : 14,
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? 9 : 12,
    color: 'var(--text)',
  };

  return (
    <div style={boxStyle}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <strong style={{ fontSize: 14.5, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <IconMusic size={16} /> Harmonie-, Kadenz- &amp; Groove-Werkbank
          </strong>
          <div className="muted" style={{ fontSize: 12 }}>
            {effectiveAsk}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={playing ? 'btn sm' : 'btn primary sm'}
            style={playing ? { borderColor: 'var(--bad, #dc2626)', color: 'var(--bad-ink)', background: 'var(--bad-soft)' } : undefined}
            onClick={playing ? stopPlayback : startPlayback}
          >
            {playing ? <IconStop size={14} /> : <IconPlay size={14} />}
            {playing ? 'Stopp' : 'Abspielen'}
          </button>
          <SaveCardButton
            front={cardPayload.front}
            back={cardPayload.back}
            hint={cardPayload.hint}
            defaultCourseId={defaultCourseId}
            compact
          />
        </div>
      </div>

      {/* Mode Switcher + Global Transport Controls */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '7px 10px',
        }}
      >
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {(
            [
              { id: 'cadence', label: 'Kadenz & Harmonie' },
              { id: 'melody', label: 'Melodie-Sequencer' },
              { id: 'groove', label: 'Groove-Werkbank' },
            ] as { id: MusicLabMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={mode === tab.id ? 'btn primary sm' : 'btn ghost sm'}
              onClick={() => switchMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: 12 }}>
          {mode !== 'groove' && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span className="muted">Tonart</span>
              <select
                className="input"
                style={{ padding: '3px 7px', fontSize: 12, width: 'auto' }}
                value={KEY_OPTIONS.some((k) => k.id === keyInfo.id) ? keyInfo.id : 'C-Dur'}
                onChange={(e) => setKeyId(e.target.value)}
              >
                {KEY_OPTIONS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {mode !== 'groove' && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span className="muted">Klang</span>
              <select
                className="input"
                style={{ padding: '3px 7px', fontSize: 12, width: 'auto' }}
                value={voice}
                onChange={(e) => setVoice(e.target.value as PianoVoice)}
              >
                <option value="grand">Yamaha C5 Flügel</option>
                <option value="rhodes">E-Piano (Rhodes)</option>
                <option value="warm">Weicher Synth</option>
              </select>
            </label>
          )}

          {mode === 'groove' && (
            <div style={{ display: 'flex', gap: 4 }}>
              {(['4/4', '3/4'] as MusicTimeSig[]).map((ts) => (
                <button
                  key={ts}
                  type="button"
                  className={activeTimeSig === ts ? 'btn primary sm' : 'btn ghost sm'}
                  onClick={() => setActiveTimeSig(ts)}
                >
                  {ts === '3/4' ? '3/4 Walzer' : '4/4 Takt'}
                </button>
              ))}
            </div>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="muted" style={{ fontVariantNumeric: 'tabular-nums' }}>{tempo} BPM</span>
            <input
              type="range"
              min={60}
              max={160}
              step={2}
              value={tempo}
              onChange={(e) => setTempo(Number(e.target.value))}
              style={{ width: compact ? 66 : 84 }}
            />
          </label>

          <button
            type="button"
            className={loopOn ? 'btn sm' : 'btn ghost sm'}
            style={loopOn ? { borderColor: 'var(--primary)', color: 'var(--primary-ink)', background: 'var(--primary-soft)' } : undefined}
            onClick={() => setLoopOn((l) => !l)}
            title="Endlosschleife ein-/ausschalten"
          >
            Loop {loopOn ? 'an' : 'aus'}
          </button>
        </div>
      </div>

      {/* Playhead Light Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${totalSteps}, 1fr)`, gap: 4 }}>
        {Array.from({ length: totalSteps }, (_, i) => {
          const active = playhead === i;
          return (
            <div
              key={i}
              style={{
                height: 6,
                borderRadius: 99,
                background: active ? 'var(--primary)' : 'var(--border)',
                boxShadow: active ? '0 0 10px var(--primary)' : 'none',
                transition: 'background 90ms ease, box-shadow 90ms ease',
              }}
            />
          );
        })}
      </div>

      {/* ====================================================================
          MODE 1: CADENCE & HARMONY WORKBENCH
         ==================================================================== */}
      {mode === 'cadence' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Mission Presets + Block/Arpeggio */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', justifyContent: 'space-between' }}>
            {!expected ? (
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {CADENCE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={activePreset?.id === p.id ? 'btn sm' : 'btn ghost sm'}
                    style={
                      activePreset?.id === p.id
                        ? { borderColor: 'var(--primary)', color: 'var(--primary-ink)', background: 'var(--primary-soft)' }
                        : undefined
                    }
                    onClick={() => loadCadencePreset(p)}
                  >
                    <IconTarget size={13} /> {p.title}
                  </button>
                ))}
              </div>
            ) : (
              <span className="muted" style={{ fontSize: 11.5, fontWeight: 600 }}>
                Zielaufgabe in {keyInfo.label} ({cadenceSlots.length} Takte)
              </span>
            )}

            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <button
                type="button"
                className={playStyle === 'block' ? 'btn primary sm' : 'btn ghost sm'}
                onClick={() => setPlayStyle('block')}
              >
                Block
              </button>
              <button
                type="button"
                className={playStyle === 'arpeggio' ? 'btn primary sm' : 'btn ghost sm'}
                onClick={() => setPlayStyle('arpeggio')}
              >
                Arpeggio
              </button>
              {!activeExpected && (
                <>
                  <button
                    type="button"
                    className="btn ghost sm"
                    disabled={cadenceSlots.length >= 8}
                    onClick={() => setCadenceSlots((prev) => (prev.length < 8 ? [...prev, '?'] : prev))}
                    title="Takt hinzufügen (max. 8)"
                  >
                    <IconPlus size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn ghost sm"
                    disabled={cadenceSlots.length <= 4}
                    onClick={() => {
                      setCadenceSlots((prev) => (prev.length > 4 ? prev.slice(0, -1) : prev));
                      setSelectedSlot((s) => Math.min(s, Math.max(0, cadenceSlots.length - 2)));
                    }}
                    title="Letzten Takt entfernen (min. 4)"
                  >
                    <IconTrash size={13} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Chord Slots */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(cadenceSlots.length, compact ? 4 : 8)}, minmax(0, 1fr))`,
              gap: 7,
            }}
          >
            {cadenceSlots.map((sym, idx) => {
              const resolved = sym !== '?' ? resolveRomanChord(sym, keyInfo) : null;
              const isSelected = selectedSlot === idx;
              const isPlayingHere = playhead === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedSlot(idx);
                    if (sym !== '?') previewChord(sym);
                  }}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    padding: compact ? '9px 6px' : '12px 8px',
                    borderRadius: 10,
                    cursor: 'pointer',
                    background: isPlayingHere
                      ? 'var(--primary-soft)'
                      : isSelected
                        ? 'var(--surface-2)'
                        : 'var(--surface)',
                    border: `2px solid ${
                      isPlayingHere
                        ? 'var(--primary)'
                        : isSelected
                          ? 'var(--primary)'
                          : 'var(--border)'
                    }`,
                    boxShadow: isPlayingHere ? '0 0 0 3px var(--primary-soft)' : 'none',
                    color: 'var(--ink)',
                    transition: 'all 120ms ease',
                  }}
                >
                  <span style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 600 }}>Takt {idx + 1}</span>
                  <strong style={{ fontSize: 18, color: sym === '?' ? 'var(--muted)' : 'var(--ink)' }}>
                    {sym}
                  </strong>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--primary)' }}>
                    {resolved ? resolved.chordName : 'Wähle Stufe'}
                  </span>
                  {resolved && (
                    <span
                      style={{
                        fontSize: 10,
                        padding: '1px 6px',
                        borderRadius: 99,
                        background: 'var(--surface-2)',
                        border: '1px solid var(--border)',
                        color: 'var(--muted)',
                        fontWeight: 700,
                      }}
                    >
                      {resolved.funcLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Chord Info Bar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
              padding: '7px 11px',
              borderRadius: 9,
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              fontSize: 12,
            }}
          >
            {activeCadenceChord ? (
              <span>
                <strong style={{ color: 'var(--ink)' }}>
                  Takt {activeCadenceIdx + 1}: {activeCadenceChord.roman} · {activeCadenceChord.chordName}
                </strong>{' '}
                <span className="muted">({activeCadenceChord.funcLabel}) — Töne: {activeCadenceChord.spelled}</span>
              </span>
            ) : (
              <span className="muted">Takt {selectedSlot + 1} ausgewählt — klicke unten auf eine Stufe zum Einsetzen.</span>
            )}
            <span className="muted" style={{ fontSize: 11 }}>
              <IconSpeaker size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
              Klick auf Stufe = Vorhören &amp; Einsetzen
            </span>
          </div>

          {/* Roman-Numeral Palette */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {activePalette.map((roman) => {
              const info = resolveRomanChord(roman, keyInfo);
              return (
                <button
                  key={roman}
                  type="button"
                  className="btn sm"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '6px 11px',
                    height: 'auto',
                    lineHeight: 1.2,
                  }}
                  onClick={() => assignChordToSlot(roman)}
                  title={info ? `${info.roman}: ${info.chordName} (${info.spelled})` : roman}
                >
                  <strong style={{ fontSize: 13.5 }}>{roman}</strong>
                  <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>{info?.chordName ?? ''}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ====================================================================
          MODE 2: MELODY STEP SEQUENCER (8 Steps × Scale C4–C5)
         ==================================================================== */}
      {mode === 'melody' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  setMelodySteps([0, 2, 4, 7, 4, 2, 4, 0]);
                  setCheckState(null);
                }}
              >
                Dreiklang-Motiv
              </button>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  setMelodySteps([0, 1, 2, 3, 4, 5, 6, 7]);
                  setCheckState(null);
                }}
              >
                Tonleiter aufwärts
              </button>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  setMelodySteps([0, 2, 4, 3, 2, 1, 2, 0]);
                  setCheckState(null);
                }}
              >
                Frage &amp; Antwort
              </button>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  setMelodySteps(new Array<number | null>(8).fill(null));
                  setCheckState(null);
                }}
              >
                <IconRefresh size={13} /> Leeren
              </button>
            </div>
            <span className="muted" style={{ fontSize: 11.5 }}>
              Tonleiter {keyInfo.label}: {spell(melodyScale)}
            </span>
          </div>

          {/* 8 × 8 Grid (top row = octave degree 7, bottom row = root degree 0) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 8,
            }}
          >
            {[7, 6, 5, 4, 3, 2, 1, 0].map((degIdx) => {
              const n = melodyScale[degIdx];
              const isTonic = degIdx === 0 || degIdx === 7;
              return (
                <div
                  key={degIdx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '54px repeat(8, minmax(0, 1fr))',
                    gap: 4,
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: isTonic ? 800 : 600,
                      color: isTonic ? 'var(--primary)' : 'var(--muted)',
                      textAlign: 'right',
                      paddingRight: 4,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {noteName(n)}{n.octave}
                  </span>
                  {melodySteps.map((activeDeg, stepIdx) => {
                    const isOn = activeDeg === degIdx;
                    const isNow = playhead === stepIdx;
                    return (
                      <button
                        key={stepIdx}
                        type="button"
                        aria-label={`Step ${stepIdx + 1}, ${noteName(n)}${n.octave}`}
                        onClick={() => toggleMelodyCell(stepIdx, degIdx)}
                        style={{
                          height: compact ? 22 : 26,
                          borderRadius: 6,
                          cursor: 'pointer',
                          border: `1px solid ${
                            isNow
                              ? 'var(--primary)'
                              : isOn
                                ? 'var(--primary)'
                                : isTonic
                                  ? 'rgba(100,116,139,0.38)'
                                  : 'var(--border)'
                          }`,
                          background: isOn
                            ? isNow
                              ? 'var(--primary)'
                              : 'var(--primary)'
                            : isNow
                              ? 'var(--primary-soft)'
                              : 'var(--surface)',
                          opacity: isOn ? (isNow ? 1 : 0.88) : 1,
                          boxShadow: isOn && isNow ? '0 0 10px var(--primary)' : 'none',
                          transition: 'all 80ms ease',
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}
            {/* Step Numbers */}
            <div style={{ display: 'grid', gridTemplateColumns: '54px repeat(8, minmax(0, 1fr))', gap: 4, marginTop: 2 }}>
              <span />
              {melodySteps.map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    textAlign: 'center',
                    fontSize: 10.5,
                    fontWeight: playhead === idx ? 800 : 600,
                    color: playhead === idx ? 'var(--primary)' : 'var(--muted)',
                  }}
                >
                  {idx + 1}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODE 3: MULTI-TRACK GROOVE WORKBENCH (Kick / Snare / Hi-Hat)
         ==================================================================== */}
      {mode === 'groove' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {GROOVE_PRESETS.map((gp) => (
              <button key={gp.id} type="button" className="btn ghost sm" onClick={() => loadGroovePreset(gp)}>
                {gp.title}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 9,
              overflowX: 'auto',
              maxWidth: '100%',
            }}
          >
            {/* Beat Ruler */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `112px repeat(${grooveStepCount}, minmax(0, 1fr))`,
                gap: 4,
              }}
            >
              <span className="muted" style={{ fontSize: 10.5, fontWeight: 700 }}>
                Zählzeit ({activeTimeSig})
              </span>
              {Array.from({ length: grooveStepCount }, (_, i) => {
                const label =
                  activeTimeSig === '3/4'
                    ? i % 2 === 0
                      ? `${((i / 2) % 3) + 1}`
                      : '+'
                    : i % 2 === 0
                      ? `${i / 2 + 1}`
                      : '+';
                const isDownbeat = i === 0 || (activeTimeSig === '3/4' && i === 6);
                return (
                  <span
                    key={i}
                    style={{
                      textAlign: 'center',
                      fontSize: 10.5,
                      fontWeight: playhead === i || isDownbeat ? 800 : 600,
                      color: playhead === i ? 'var(--primary)' : isDownbeat ? 'var(--ink)' : 'var(--muted)',
                    }}
                  >
                    {label}
                  </span>
                );
              })}
            </div>

            {(
              [
                { id: 'hat', label: 'Puls (Hi-Hat)', color: '#0ea5e9' },
                { id: 'snare', label: 'Akzent (Snare)', color: '#f59e0b' },
                { id: 'kick', label: 'Grundschlag (Kick)', color: '#22c55e' },
              ] as { id: DrumTrack; label: string; color: string }[]
            ).map((row) => (
              <div
                key={row.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: `112px repeat(${grooveStepCount}, minmax(0, 1fr))`,
                  gap: 4,
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ justifyContent: 'flex-start', padding: '4px 7px', fontSize: 11.5 }}
                  onClick={() => playDrumHit(row.id, true)}
                  title={`${row.label} anhören`}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 99,
                      background: row.color,
                      display: 'inline-block',
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.label}</span>
                </button>
                {groove[row.id].map((on, stepIdx) => {
                  const isNow = playhead === stepIdx;
                  const isBarStart = activeTimeSig === '3/4' && stepIdx === 6;
                  return (
                    <button
                      key={stepIdx}
                      type="button"
                      aria-label={`${row.label} Step ${stepIdx + 1}`}
                      onClick={() => toggleGrooveCell(row.id, stepIdx)}
                      style={{
                        height: compact ? 28 : 32,
                        borderRadius: 7,
                        cursor: 'pointer',
                        marginLeft: isBarStart ? 3 : 0,
                        border: `1.5px solid ${
                          isNow ? 'var(--primary)' : on ? row.color : 'var(--border)'
                        }`,
                        background: on
                          ? row.color
                          : isNow
                            ? 'var(--primary-soft)'
                            : 'var(--surface)',
                        opacity: on ? (isNow ? 1 : 0.86) : 1,
                        boxShadow: on && isNow ? `0 0 10px ${row.color}` : 'none',
                        transition: 'all 80ms ease',
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Deterministic Goal Check Bar (whenever `expected` or preset is active) */}
      {activeExpected && activeExpected.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn primary sm" onClick={handleCheckExpected}>
                <IconCheck size={14} /> Lösung prüfen
              </button>
              {activePreset?.hint && (
                <button type="button" className="btn ghost sm" onClick={() => setShowHint((h) => !h)}>
                  <IconBulb size={14} /> {showHint ? 'Tipp ausblenden' : 'Tipp'}
                </button>
              )}
            </div>

            {checkState && (
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: 99,
                  background: checkState.ok ? 'var(--ok-soft)' : 'var(--bad-soft)',
                  color: checkState.ok ? 'var(--ok-ink)' : 'var(--bad-ink)',
                  border: `1px solid ${checkState.ok ? 'var(--ok)' : 'var(--bad, #dc2626)'}`,
                }}
              >
                {checkState.ok ? '✓ ' : '✗ '}
                {checkState.msg}
              </span>
            )}
          </div>

          {showHint && activePreset?.hint && (
            <div
              style={{
                padding: '7px 10px',
                borderRadius: 8,
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                fontSize: 12,
                color: 'var(--muted)',
              }}
            >
              {activePreset.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
