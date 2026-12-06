/**
 * Clavea Studio – Pure Chromatic Music Theory Engine (100% Node-safe):
 * - DE (H/B) & International (B/Bb) note spelling
 * - Real-time polyphonic chord detector (25+ chord qualities, slash inversions & Roman numeral analysis)
 * - 12 Scales & Church Modes + Genre/Mood compass for Producers
 * - Circle of Fifths, diatonic triads/7ths, Borrowed Chords (Modal Interchange)
 * - Voice-Leading progression voicer (root, smooth voice leading, open spread, 7th/9th, shell)
 */

export type NotationStyle = 'de' | 'int';
export type ScaleMode = 'major' | 'minor';

const NAMES_DE = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B', 'H'] as const;
const NAMES_INT = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

export function normPc(midiOrPc: number): number {
  return ((Math.round(midiOrPc) % 12) + 12) % 12;
}

export function pcName(pc: number, style: NotationStyle = 'de'): string {
  const n = normPc(pc);
  return style === 'de' ? NAMES_DE[n] : NAMES_INT[n];
}

export function midiToName(midi: number, style: NotationStyle = 'de'): string {
  const oct = Math.floor(midi / 12) - 1;
  return `${pcName(midi, style)}${oct}`;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export type ScaleDef = {
  id: string;
  name: string;
  category: 'Diatonisch' | 'Kirchentonarten' | 'Moll & Jazz' | 'Pentatonik & Blues';
  intervals: number[]; // pitch-class steps 0..11
  formula: string;
  characteristicDegree: string;
  mood: string;
  genres: string[];
};

export const SCALES: ScaleDef[] = [
  {
    id: 'ionian',
    name: 'Dur (Ionisch)',
    category: 'Diatonisch',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    formula: '1 · 2 · 3 · 4 · 5 · 6 · 7',
    characteristicDegree: 'Große Terz (3) & Leitton (7)',
    mood: 'Klar, hell, stabil, optimistisch',
    genres: ['Pop', 'Rock', 'Schlager', 'Klassik'],
  },
  {
    id: 'aeolian',
    name: 'Natürliches Moll (Äolisch)',
    category: 'Diatonisch',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    formula: '1 · 2 · ♭3 · 4 · 5 · ♭6 · ♭7',
    characteristicDegree: 'Kleine Sexte (♭6) + kleine Terz (♭3)',
    mood: 'Melancholisch, emotional, ernst',
    genres: ['Trap', 'Pop-Ballade', 'Soundtrack', 'Synthwave'],
  },
  {
    id: 'dorian',
    name: 'Dorisch',
    category: 'Kirchentonarten',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    formula: '1 · 2 · ♭3 · 4 · 5 · 6 · ♭7',
    characteristicDegree: 'Große Sexte (♮6) im Moll-Gewand',
    mood: 'Cool, groovig, urban, bittersweet',
    genres: ['Lo-Fi Hip-Hop', 'Neo-Soul', 'House', 'Funk'],
  },
  {
    id: 'phrygian',
    name: 'Phrygisch',
    category: 'Kirchentonarten',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    formula: '1 · ♭2 · ♭3 · 4 · 5 · ♭6 · ♭7',
    characteristicDegree: 'Kleine Sekunde (♭2) direkt über dem Grundton',
    mood: 'Düster, hypnotisch, spannungsgeladen, exotisch',
    genres: ['Drill / Dark Trap', 'Techno', 'Flamenco', 'Metal'],
  },
  {
    id: 'lydian',
    name: 'Lydisch',
    category: 'Kirchentonarten',
    intervals: [0, 2, 4, 6, 7, 9, 11],
    formula: '1 · 2 · 3 · ♯4 · 5 · 6 · 7',
    characteristicDegree: 'Übermäßige Quarte (♯4) – schwebender Glanz',
    mood: 'Traumhaft, weit, episch, futuristisch',
    genres: ['Film-Score', 'Ambient', 'Dream Pop', 'EDM'],
  },
  {
    id: 'mixolydian',
    name: 'Mixolydisch',
    category: 'Kirchentonarten',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    formula: '1 · 2 · 3 · 4 · 5 · 6 · ♭7',
    characteristicDegree: 'Kleine Septime (♭7) über Dur-Dreiklang',
    mood: 'Treibend, soulig, groovy, erdig',
    genres: ['Funk', 'Classic Rock', 'Disco', 'UK Garage'],
  },
  {
    id: 'locrian',
    name: 'Lokrisch',
    category: 'Kirchentonarten',
    intervals: [0, 1, 3, 5, 6, 8, 10],
    formula: '1 · ♭2 · ♭3 · 4 · ♭5 · ♭6 · ♭7',
    characteristicDegree: 'Verminderte Quinte (♭5) – kaum Ruhepunkt',
    mood: 'Instabil, unheimlich, atonal nah',
    genres: ['Dark Sounddesign', 'Industrial', 'Metal'],
  },
  {
    id: 'harmonic_minor',
    name: 'Harmonisch Moll',
    category: 'Moll & Jazz',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    formula: '1 · 2 · ♭3 · 4 · 5 · ♭6 · ♮7',
    characteristicDegree: 'Hiatus (♭6 → ♮7) als starker Leitton in Moll',
    mood: 'Dramatisch, klassisch, orientalischer Touch',
    genres: ['Klassik', 'Neoklassik', 'Dark Trap', 'Pop'],
  },
  {
    id: 'melodic_minor',
    name: 'Melodisch Moll (Jazz)',
    category: 'Moll & Jazz',
    intervals: [0, 2, 3, 5, 7, 9, 11],
    formula: '1 · 2 · ♭3 · 4 · 5 · ♮6 · ♮7',
    characteristicDegree: 'Moll-Terz mit Dur-Oberstruktur (6, 7)',
    mood: 'Edel, modern, komplex, jazzig',
    genres: ['Modern Jazz', 'Neo-Soul', 'Fusion'],
  },
  {
    id: 'major_penta',
    name: 'Dur-Pentatonik',
    category: 'Pentatonik & Blues',
    intervals: [0, 2, 4, 7, 9],
    formula: '1 · 2 · 3 · 5 · 6',
    characteristicDegree: 'Ohne Halbtöne – null Reibung',
    mood: 'Offen, eingängig, mühelos singbar',
    genres: ['Pop-Melodien', 'Country', 'Gospel', 'Rock'],
  },
  {
    id: 'minor_penta',
    name: 'Moll-Pentatonik',
    category: 'Pentatonik & Blues',
    intervals: [0, 3, 5, 7, 10],
    formula: '1 · ♭3 · 4 · 5 · ♭7',
    characteristicDegree: 'Allzweck-Solo-Skala ohne falsche Töne',
    mood: 'Kraftvoll, direkt, zeitlos',
    genres: ['Hip-Hop', 'Rock', 'R&B', 'Blues'],
  },
  {
    id: 'blues',
    name: 'Blues-Skala',
    category: 'Pentatonik & Blues',
    intervals: [0, 3, 5, 6, 7, 10],
    formula: '1 · ♭3 · 4 · ♭5 · 5 · ♭7',
    characteristicDegree: 'Blue Note (♭5) als Gleitton zur Quinte',
    mood: 'Ausdrucksstark, rau, gefühlvoll',
    genres: ['Blues', 'Jazz', 'Boom-Bap', 'Soul'],
  },
];

export function scalePitchClasses(rootPc: number, scaleId: string): number[] {
  const s = SCALES.find((x) => x.id === scaleId) ?? SCALES[0];
  return s.intervals.map((i) => normPc(rootPc + i));
}

// ---------- Circle of Fifths & Diatonic Chords ----------

export type CircleKeyInfo = {
  pc: number;
  relMinorPc: number;
  accidentals: string; // e.g. '0', '1♯', '2♭'
  accCount: number; // + for sharps, - for flats
};

export const CIRCLE_OF_FIFTHS: CircleKeyInfo[] = [
  { pc: 0, relMinorPc: 9, accidentals: '0 Vorzeichen', accCount: 0 }, // C / Am
  { pc: 7, relMinorPc: 4, accidentals: '1♯ (F♯)', accCount: 1 }, // G / Em
  { pc: 2, relMinorPc: 11, accidentals: '2♯ (F♯, C♯)', accCount: 2 }, // D / Hm
  { pc: 9, relMinorPc: 6, accidentals: '3♯', accCount: 3 }, // A / F#m
  { pc: 4, relMinorPc: 1, accidentals: '4♯', accCount: 4 }, // E / C#m
  { pc: 11, relMinorPc: 8, accidentals: '5♯', accCount: 5 }, // H / G#m
  { pc: 6, relMinorPc: 3, accidentals: '6♯ / 6♭', accCount: 6 }, // F# / D#m
  { pc: 1, relMinorPc: 10, accidentals: '5♭', accCount: -5 }, // Db / Bbm
  { pc: 8, relMinorPc: 5, accidentals: '4♭', accCount: -4 }, // Ab / Fm
  { pc: 3, relMinorPc: 0, accidentals: '3♭', accCount: -3 }, // Eb / Cm
  { pc: 10, relMinorPc: 7, accidentals: '2♭ (B, E♭)', accCount: -2 }, // Bb / Gm
  { pc: 5, relMinorPc: 2, accidentals: '1♭ (B)', accCount: -1 }, // F / Dm
];

export type ChordQualityId =
  | 'maj'
  | 'min'
  | 'dim'
  | 'aug'
  | 'sus2'
  | 'sus4'
  | '5'
  | '6'
  | 'm6'
  | 'maj7'
  | '7'
  | 'm7'
  | 'mMaj7'
  | 'm7b5'
  | 'dim7'
  | 'add9'
  | 'madd9'
  | 'maj9'
  | '9'
  | 'm9'
  | '7sus4';

type ChordPattern = {
  id: ChordQualityId;
  suffix: string;
  label: string;
  intervals: number[]; // mod 12 pitch classes (0 = root)
  priority: number;
};

const CHORD_PATTERNS: ChordPattern[] = [
  { id: 'maj', suffix: '', label: 'Dur', intervals: [0, 4, 7], priority: 100 },
  { id: 'min', suffix: 'm', label: 'Moll', intervals: [0, 3, 7], priority: 100 },
  { id: 'dim', suffix: '°', label: 'Vermindert', intervals: [0, 3, 6], priority: 90 },
  { id: 'aug', suffix: '+', label: 'Übermäßig', intervals: [0, 4, 8], priority: 85 },
  { id: 'sus4', suffix: 'sus4', label: 'Sus4', intervals: [0, 5, 7], priority: 88 },
  { id: 'sus2', suffix: 'sus2', label: 'Sus2', intervals: [0, 2, 7], priority: 86 },
  { id: '5', suffix: '5', label: 'Powerchord', intervals: [0, 7], priority: 70 },
  { id: 'maj7', suffix: 'maj7', label: 'Major 7', intervals: [0, 4, 7, 11], priority: 98 },
  { id: '7', suffix: '7', label: 'Dominant 7', intervals: [0, 4, 7, 10], priority: 97 },
  { id: 'm7', suffix: 'm7', label: 'Moll 7', intervals: [0, 3, 7, 10], priority: 97 },
  { id: 'mMaj7', suffix: 'm(maj7)', label: 'Moll-Major 7', intervals: [0, 3, 7, 11], priority: 90 },
  { id: 'm7b5', suffix: 'm7♭5', label: 'Halbvermindert', intervals: [0, 3, 6, 10], priority: 93 },
  { id: 'dim7', suffix: 'dim7', label: 'Vermindert 7', intervals: [0, 3, 6, 9], priority: 91 },
  { id: '6', suffix: '6', label: 'Dur 6', intervals: [0, 4, 7, 9], priority: 82 },
  { id: 'm6', suffix: 'm6', label: 'Moll 6', intervals: [0, 3, 7, 9], priority: 82 },
  { id: '7sus4', suffix: '7sus4', label: 'Dominant 7sus4', intervals: [0, 5, 7, 10], priority: 89 },
  { id: 'add9', suffix: 'add9', label: 'Add9', intervals: [0, 2, 4, 7], priority: 87 },
  { id: 'madd9', suffix: 'm(add9)', label: 'Moll Add9', intervals: [0, 2, 3, 7], priority: 87 },
  { id: 'maj9', suffix: 'maj9', label: 'Major 9', intervals: [0, 2, 4, 7, 11], priority: 96 },
  { id: '9', suffix: '9', label: 'Dominant 9', intervals: [0, 2, 4, 7, 10], priority: 95 },
  { id: 'm9', suffix: 'm9', label: 'Moll 9', intervals: [0, 2, 3, 7, 10], priority: 95 },
];

export type DetectedChord = {
  symbol: string;
  rootPc: number;
  bassPc: number;
  quality: ChordQualityId;
  qualityLabel: string;
  isSlash: boolean;
  roman: string;
  intervals: number[];
  suggestedScales: string[];
};

const MAJOR_ROMAN_STEPS: Record<number, { deg: string; upper: boolean }> = {
  0: { deg: 'I', upper: true },
  1: { deg: '♭II', upper: true },
  2: { deg: 'II', upper: false },
  3: { deg: '♭III', upper: true },
  4: { deg: 'III', upper: false },
  5: { deg: 'IV', upper: true },
  6: { deg: '♯IV', upper: false },
  7: { deg: 'V', upper: true },
  8: { deg: '♭VI', upper: true },
  9: { deg: 'VI', upper: false },
  10: { deg: '♭VII', upper: true },
  11: { deg: 'VII', upper: false },
};

function formatRoman(rootPc: number, quality: ChordQualityId, keyRoot: number, keyMode: ScaleMode): string {
  const rel = normPc(rootPc - keyRoot);
  const info = MAJOR_ROMAN_STEPS[rel] ?? { deg: '?', upper: true };
  const isMinorFamily = quality === 'min' || quality === 'm7' || quality === 'm6' || quality === 'm9' || quality === 'madd9' || quality === 'mMaj7';
  const isDim = quality === 'dim' || quality === 'm7b5' || quality === 'dim7';
  let base = isMinorFamily || isDim ? info.deg.toLowerCase() : info.deg.toUpperCase();
  if (keyMode === 'minor' && rel === 0 && isMinorFamily) base = 'i';
  if (quality === 'maj7' || quality === 'maj9') base += 'maj7';
  else if (quality === 'm7' || quality === 'm9') base += '7';
  else if (quality === '7' || quality === '9') base += '7';
  else if (quality === 'm7b5') base += 'ø7';
  else if (quality === 'dim') base += '°';
  else if (quality === 'dim7') base += '°7';
  else if (quality === 'aug') base += '+';
  return base;
}

function suggestScalesForQuality(quality: ChordQualityId): string[] {
  if (quality === 'maj' || quality === 'maj7' || quality === 'maj9' || quality === 'add9') return ['ionian', 'lydian', 'major_penta'];
  if (quality === 'min' || quality === 'm7' || quality === 'm9' || quality === 'madd9') return ['aeolian', 'dorian', 'minor_penta', 'blues'];
  if (quality === '7' || quality === '9' || quality === '7sus4') return ['mixolydian', 'blues', 'major_penta'];
  if (quality === 'm7b5' || quality === 'dim' || quality === 'dim7') return ['locrian', 'harmonic_minor'];
  return ['ionian', 'aeolian'];
}

/**
 * Detects a chord from arbitrary MIDI notes (supporting inversions, octaves, slash bass,
 * and Roman numeral function relative to `keyRoot`/`keyMode`).
 */
export function detectChord(
  midis: number[],
  keyRoot = 0,
  keyMode: ScaleMode = 'major',
  style: NotationStyle = 'de',
): DetectedChord | null {
  if (midis.length < 2) return null;
  const sorted = [...midis].sort((a, b) => a - b);
  const bassPc = normPc(sorted[0]);
  const uniqPcs = Array.from(new Set(sorted.map(normPc))).sort((a, b) => a - b);
  if (uniqPcs.length < 2) return null;

  let best: { pattern: ChordPattern; rootPc: number; score: number } | null = null;

  for (const candRoot of uniqPcs) {
    const rels = uniqPcs.map((p) => normPc(p - candRoot)).sort((a, b) => a - b);
    for (const pat of CHORD_PATTERNS) {
      if (rels.length !== pat.intervals.length) continue;
      if (!pat.intervals.every((iv, idx) => iv === rels[idx])) continue;
      let score = pat.priority;
      if (candRoot === bassPc) score += 12; // prefer root position when ambiguous (e.g. C6 vs Am7)
      if (!best || score > best.score) {
        best = { pattern: pat, rootPc: candRoot, score };
      }
    }
  }

  // Fallback for 7th/9th chords that omit the 5th (common shell/piano voicings: R + 3 + 7 + (9))
  if (!best && uniqPcs.length >= 3) {
    for (const candRoot of uniqPcs) {
      const rels = new Set(uniqPcs.map((p) => normPc(p - candRoot)));
      let pat: ChordPattern | undefined;
      if (rels.has(4) && rels.has(11) && rels.size === 3) pat = CHORD_PATTERNS.find((p) => p.id === 'maj7');
      else if (rels.has(4) && rels.has(10) && rels.size === 3) pat = CHORD_PATTERNS.find((p) => p.id === '7');
      else if (rels.has(3) && rels.has(10) && rels.size === 3) pat = CHORD_PATTERNS.find((p) => p.id === 'm7');
      if (pat) {
        const score = pat.priority - 15 + (candRoot === bassPc ? 10 : 0);
        if (!best || score > best.score) best = { pattern: pat, rootPc: candRoot, score };
      }
    }
  }

  if (!best) return null;
  const isSlash = best.rootPc !== bassPc;
  const rootTxt = pcName(best.rootPc, style);
  const symbol = `${rootTxt}${best.pattern.suffix}${isSlash ? `/${pcName(bassPc, style)}` : ''}`;
  return {
    symbol,
    rootPc: best.rootPc,
    bassPc,
    quality: best.pattern.id,
    qualityLabel: best.pattern.label,
    isSlash,
    roman: formatRoman(best.rootPc, best.pattern.id, keyRoot, keyMode),
    intervals: best.pattern.intervals,
    suggestedScales: suggestScalesForQuality(best.pattern.id),
  };
}

// ---------- Diatonic Chords, Modal Interchange & Voice Leading ----------

export type ProgChord = {
  rootPc: number;
  quality: ChordQualityId;
  roman: string;
  borrowed?: boolean;
};

export type VoicingStyle = 'root' | 'smooth' | 'open' | 'seventh' | 'shell';

export function buildChordSymbol(rootPc: number, quality: ChordQualityId, style: NotationStyle = 'de'): string {
  const pat = CHORD_PATTERNS.find((p) => p.id === quality) ?? CHORD_PATTERNS[0];
  return `${pcName(rootPc, style)}${pat.suffix}`;
}

export function diatonicChords(keyRoot: number, mode: ScaleMode = 'major', useSevenths = false): ProgChord[] {
  const steps = mode === 'major' ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10];
  const triads: ChordQualityId[] =
    mode === 'major' ? ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'] : ['min', 'dim', 'maj', 'min', 'min', 'maj', 'maj'];
  const sevenths: ChordQualityId[] =
    mode === 'major' ? ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'] : ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', '7'];
  const romans =
    mode === 'major'
      ? ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']
      : ['i', 'ii°', '♭III', 'iv', 'v', '♭VI', '♭VII'];

  return steps.map((st, idx) => {
    const q = (useSevenths ? sevenths : triads)[idx];
    return {
      rootPc: normPc(keyRoot + st),
      quality: q,
      roman: useSevenths && q !== 'maj' && q !== 'min' ? `${romans[idx]}${q === 'maj7' ? 'maj7' : '7'}` : romans[idx],
    };
  });
}

export function borrowedChords(keyRoot: number): ProgChord[] {
  return [
    { rootPc: normPc(keyRoot + 5), quality: 'min', roman: 'iv', borrowed: true },
    { rootPc: normPc(keyRoot + 8), quality: 'maj', roman: '♭VI', borrowed: true },
    { rootPc: normPc(keyRoot + 10), quality: 'maj', roman: '♭VII', borrowed: true },
    { rootPc: normPc(keyRoot + 2), quality: '7', roman: 'V7/V', borrowed: true },
    { rootPc: normPc(keyRoot + 4), quality: '7', roman: 'V7/vi', borrowed: true },
    { rootPc: normPc(keyRoot + 1), quality: 'maj7', roman: '♭IImaj7', borrowed: true },
  ];
}

function triadToSeventh(q: ChordQualityId, roman: string): ChordQualityId {
  if (q === 'maj') return roman === 'V' || roman.startsWith('V/') || roman.startsWith('V7') ? '7' : 'maj7';
  if (q === 'min') return 'm7';
  if (q === 'dim') return 'm7b5';
  return q;
}

function getChordIntervals(q: ChordQualityId): number[] {
  return CHORD_PATTERNS.find((p) => p.id === q)?.intervals ?? [0, 4, 7];
}

function chordInversionsNear(chord: ProgChord, baseOctaveMidi = 60, useSeventh = false): number[][] {
  const q = useSeventh ? triadToSeventh(chord.quality, chord.roman) : chord.quality;
  const ivs = getChordIntervals(q);
  const rootMidi = baseOctaveMidi + chord.rootPc;
  const base = ivs.map((iv) => rootMidi + iv);
  const candidates: number[][] = [];
  for (let shift = -1; shift <= 1; shift++) {
    for (let inv = 0; inv < base.length; inv++) {
      const notes = base.map((m, idx) => m + (idx < inv ? 12 : 0) + shift * 12).sort((a, b) => a - b);
      if (notes[0] >= 52 && notes[notes.length - 1] <= 81) candidates.push(notes);
    }
  }
  return candidates.length ? candidates : [base];
}

function voiceDistance(a: number[], b: number[]): number {
  const len = Math.max(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    const na = a[Math.min(i, a.length - 1)];
    const nb = b[Math.min(i, b.length - 1)];
    sum += Math.abs(na - nb);
  }
  return sum;
}

/**
 * Generates concrete MIDI voicings for a chord progression (`VoicingStyle`:
 * root, smooth voice leading, open spread, 7th/9th, or jazz shell).
 */
export function voiceProgression(chords: ProgChord[], style: VoicingStyle = 'smooth'): number[][] {
  if (!chords.length) return [];
  const out: number[][] = [];
  let prevRight: number[] | null = null;

  for (const ch of chords) {
    const bassMidi = 36 + (ch.rootPc >= 9 ? ch.rootPc - 12 : ch.rootPc); // C2..A2 range

    if (style === 'root') {
      const ivs = getChordIntervals(ch.quality);
      const rh = ivs.map((iv) => 60 + ch.rootPc + iv);
      out.push([bassMidi, ...rh]);
      prevRight = rh;
      continue;
    }

    if (style === 'shell') {
      const q7 = triadToSeventh(ch.quality, ch.roman);
      const ivs = getChordIntervals(q7);
      const third = ivs.find((x) => x === 3 || x === 4) ?? ivs[1] ?? 4;
      const seventh = ivs.find((x) => x === 10 || x === 11 || x === 9) ?? 7;
      const rh = [60 + ((ch.rootPc + third) % 12), 60 + ((ch.rootPc + seventh) % 12)];
      if (rh[1] <= rh[0]) rh[1] += 12;
      out.push([bassMidi, ...rh]);
      prevRight = rh;
      continue;
    }

    if (style === 'open') {
      const ivs = getChordIntervals(ch.quality);
      const rootMid = 48 + ch.rootPc;
      const thirdHigh = 60 + ch.rootPc + (ivs[1] ?? 4) + 12;
      const fifth = 60 + ch.rootPc + (ivs[2] ?? 7);
      const notes = [bassMidi, rootMid, fifth, thirdHigh].sort((a, b) => a - b);
      out.push(notes);
      prevRight = notes.slice(1);
      continue;
    }

    const useSeventh = style === 'seventh';
    const cands = chordInversionsNear(ch, 60, useSeventh);
    let chosen = cands[0];
    if (prevRight) {
      let bestDist = Infinity;
      for (const c of cands) {
        const d = voiceDistance(prevRight, c);
        if (d < bestDist) {
          bestDist = d;
          chosen = c;
        }
      }
    } else {
      // pick centermost inversion near E4 (64)
      chosen = cands.reduce((a, b) => {
        const avgA = a.reduce((s, x) => s + x, 0) / a.length;
        const avgB = b.reduce((s, x) => s + x, 0) / b.length;
        return Math.abs(avgB - 64) < Math.abs(avgA - 64) ? b : a;
      });
    }
    prevRight = chosen;
    out.push([bassMidi, ...chosen]);
  }
  return out;
}

export type ProducerPreset = {
  id: string;
  label: string;
  genre: string;
  mode: ScaleMode;
  bpm: number;
  groove: 'pop' | 'lofi' | 'jazz' | 'house' | 'ballad68';
  steps: { degIdx: number; custom?: { offset: number; quality: ChordQualityId; roman: string } }[];
};

export const PRODUCER_PRESETS: ProducerPreset[] = [
  {
    id: 'pop-anthem',
    label: 'Pop Anthem (I – V – vi – IV)',
    genre: 'Pop / EDM',
    mode: 'major',
    bpm: 118,
    groove: 'pop',
    steps: [{ degIdx: 0 }, { degIdx: 4 }, { degIdx: 5 }, { degIdx: 3 }],
  },
  {
    id: 'lofi-jazzy',
    label: 'Lo-Fi Chill (ii – V – I – vi)',
    genre: 'Lo-Fi / Hip-Hop',
    mode: 'major',
    bpm: 82,
    groove: 'lofi',
    steps: [{ degIdx: 1 }, { degIdx: 4 }, { degIdx: 0 }, { degIdx: 5 }],
  },
  {
    id: 'cinematic-epic',
    label: 'Epic Film-Score (I – ♭VI – ♭VII – I)',
    genre: 'Soundtrack / Trailer',
    mode: 'major',
    bpm: 96,
    groove: 'ballad68',
    steps: [
      { degIdx: 0 },
      { degIdx: 0, custom: { offset: 8, quality: 'maj', roman: '♭VI' } },
      { degIdx: 0, custom: { offset: 10, quality: 'maj', roman: '♭VII' } },
      { degIdx: 0 },
    ],
  },
  {
    id: 'emotional-minor',
    label: 'Emotional Minor (i – ♭VI – ♭III – ♭VII)',
    genre: 'Ballade / Future Bass',
    mode: 'minor',
    bpm: 100,
    groove: 'pop',
    steps: [{ degIdx: 0 }, { degIdx: 5 }, { degIdx: 2 }, { degIdx: 6 }],
  },
  {
    id: 'house-groove',
    label: 'Deep House Minor (i – iv – ♭VII – ♭VI)',
    genre: 'Deep House / Garage',
    mode: 'minor',
    bpm: 122,
    groove: 'house',
    steps: [{ degIdx: 0 }, { degIdx: 3 }, { degIdx: 6 }, { degIdx: 5 }],
  },
  {
    id: 'jazz-turnaround',
    label: 'Jazz Turnaround (I – vi – ii – V)',
    genre: 'Jazz / Neo-Soul',
    mode: 'major',
    bpm: 108,
    groove: 'jazz',
    steps: [{ degIdx: 0 }, { degIdx: 5 }, { degIdx: 1 }, { degIdx: 4 }],
  },
];

export function buildPresetChords(preset: ProducerPreset, keyRoot: number, sevenths = false): ProgChord[] {
  const scale = diatonicChords(keyRoot, preset.mode, sevenths);
  return preset.steps.map((s) => {
    if (s.custom) {
      return {
        rootPc: normPc(keyRoot + s.custom.offset),
        quality: s.custom.quality,
        roman: s.custom.roman,
        borrowed: true,
      };
    }
    return scale[s.degIdx % scale.length];
  });
}

export type ProducerPatternId = 'block' | 'pulse' | 'broken' | 'house' | 'arp_up' | 'arp_down';

export const PRODUCER_PATTERNS: Array<{ id: ProducerPatternId; label: string }> = [
  { id: 'block', label: 'Block-Akkorde' },
  { id: 'pulse', label: 'Pop-Pulse (Viertel)' },
  { id: 'broken', label: 'Lo-Fi Broken' },
  { id: 'house', label: 'House Stabs' },
  { id: 'arp_up', label: 'Arpeggio ↑' },
  { id: 'arp_down', label: 'Arpeggio ↓' },
];

export type RenderedPatternNote = {
  midi: number;
  startBeat: number;
  durBeats: number;
  velocity: number;
};

export function renderProgressionPattern(
  voicedChords: number[][],
  pattern: ProducerPatternId,
  beatsPerChord = 2,
): RenderedPatternNote[] {
  const out: RenderedPatternNote[] = [];
  voicedChords.forEach((chordRaw, slotIdx) => {
    const chord = [...chordRaw].sort((a, b) => a - b);
    if (!chord.length) return;
    const baseBeat = slotIdx * beatsPerChord;

    if (pattern === 'block') {
      chord.forEach((midi, i) => {
        out.push({
          midi,
          startBeat: baseBeat,
          durBeats: Math.max(0.5, beatsPerChord - 0.1),
          velocity: i === 0 ? 94 : 84,
        });
      });
    } else if (pattern === 'pulse') {
      const pulseCount = Math.max(1, Math.floor(beatsPerChord));
      for (let b = 0; b < pulseCount; b++) {
        chord.forEach((midi, i) => {
          out.push({
            midi,
            startBeat: baseBeat + b,
            durBeats: 0.72,
            velocity: b === 0 && i === 0 ? 94 : 78,
          });
        });
      }
    } else if (pattern === 'broken') {
      const bass = chord[0];
      const upper = chord.length > 1 ? chord.slice(1) : chord;
      out.push({ midi: bass, startBeat: baseBeat, durBeats: Math.max(1, beatsPerChord - 0.15), velocity: 92 });
      upper.slice(0, 3).forEach((midi, i) => {
        const off = 0.5 * (i + 1);
        if (off < beatsPerChord) {
          out.push({ midi, startBeat: baseBeat + off, durBeats: 0.65, velocity: 78 });
        }
      });
    } else if (pattern === 'house') {
      const hits = [0, 0.75, 1.5].filter((off) => off < beatsPerChord);
      hits.forEach((off, hi) => {
        chord.forEach((midi) => {
          out.push({
            midi,
            startBeat: baseBeat + off,
            durBeats: 0.38,
            velocity: hi === 0 ? 96 : 82,
          });
        });
      });
    } else {
      const seq = pattern === 'arp_down' ? [...chord].reverse() : chord;
      const steps = Math.max(1, Math.round(beatsPerChord * 2));
      for (let s = 0; s < steps; s++) {
        out.push({
          midi: seq[s % seq.length],
          startBeat: baseBeat + s * 0.5,
          durBeats: 0.44,
          velocity: s % 2 === 0 ? 90 : 76,
        });
      }
    }
  });
  return out;
}

export function quantizeMidiNotes<T extends { startBeat: number; durBeats: number }>(
  notes: readonly T[],
  gridBeats: 0.25 | 0.5,
): T[] {
  return notes.map((n) => ({
    ...n,
    startBeat: Math.max(0, Math.round(n.startBeat / gridBeats) * gridBeats),
    durBeats: Math.max(gridBeats, Math.round(n.durBeats / gridBeats) * gridBeats),
  }));
}
