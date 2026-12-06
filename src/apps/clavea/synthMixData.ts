// Pure, Node-safe Sound-Design Presets, Patch Similarity Scorer,
// EQ Ear-Training Bands, Camelot Wheel & DJ Track / Beatmatch Helpers.

export type SynthWave = 'sine' | 'triangle' | 'sawtooth' | 'square';

export type SynthPatch = {
  wave1: SynthWave;
  wave2: SynthWave;
  detune: number; // cents -40..+40
  mix2: number; // 0..1
  cutoffHz: number; // 80..12000
  resonance: number; // 0.5..16
  attack: number; // sec 0.005..1.5
  decay: number; // sec 0.05..2.0
  sustain: number; // 0..1
  release: number; // sec 0.05..2.5
  lfoRate: number; // Hz 0.2..14
  lfoDepth: number; // Hz 0..2400
};

export const SYNTH_PRESETS: Array<{ id: string; name: string; category: string; patch: SynthPatch }> = [
  {
    id: 'warm-bass',
    name: 'Warm Analog Bass',
    category: 'Bass',
    patch: {
      wave1: 'sawtooth',
      wave2: 'square',
      detune: 8,
      mix2: 0.35,
      cutoffHz: 520,
      resonance: 2.8,
      attack: 0.01,
      decay: 0.35,
      sustain: 0.55,
      release: 0.22,
      lfoRate: 1.5,
      lfoDepth: 0,
    },
  },
  {
    id: 'pluck',
    name: 'Crisp Pluck',
    category: 'Melodie',
    patch: {
      wave1: 'sawtooth',
      wave2: 'triangle',
      detune: 12,
      mix2: 0.45,
      cutoffHz: 2600,
      resonance: 1.8,
      attack: 0.008,
      decay: 0.28,
      sustain: 0.08,
      release: 0.24,
      lfoRate: 2.0,
      lfoDepth: 0,
    },
  },
  {
    id: 'dream-pad',
    name: 'Dreamy Wide Pad',
    category: 'Pad / Ambient',
    patch: {
      wave1: 'sawtooth',
      wave2: 'sawtooth',
      detune: 22,
      mix2: 0.85,
      cutoffHz: 1450,
      resonance: 1.4,
      attack: 0.65,
      decay: 0.8,
      sustain: 0.82,
      release: 1.4,
      lfoRate: 0.8,
      lfoDepth: 280,
    },
  },
  {
    id: 'acid-lead',
    name: 'Acid Squelch',
    category: 'Techno / Acid',
    patch: {
      wave1: 'sawtooth',
      wave2: 'square',
      detune: 0,
      mix2: 0.15,
      cutoffHz: 850,
      resonance: 11.5,
      attack: 0.01,
      decay: 0.25,
      sustain: 0.35,
      release: 0.18,
      lfoRate: 4.5,
      lfoDepth: 950,
    },
  },
  {
    id: 'sub-bass',
    name: 'Pure 808 Sub',
    category: 'Sub / Hip-Hop',
    patch: {
      wave1: 'sine',
      wave2: 'triangle',
      detune: 0,
      mix2: 0.2,
      cutoffHz: 280,
      resonance: 1.0,
      attack: 0.015,
      decay: 0.5,
      sustain: 0.72,
      release: 0.4,
      lfoRate: 1.0,
      lfoDepth: 0,
    },
  },
  {
    id: 'chiptune',
    name: 'Retro Square Lead',
    category: 'Lead',
    patch: {
      wave1: 'square',
      wave2: 'square',
      detune: 14,
      mix2: 0.5,
      cutoffHz: 6500,
      resonance: 1.2,
      attack: 0.008,
      decay: 0.2,
      sustain: 0.78,
      release: 0.15,
      lfoRate: 6.0,
      lfoDepth: 0,
    },
  },
];

export const SYNTH_CHALLENGES: Array<{
  id: string;
  title: string;
  hint: string;
  startPatch: SynthPatch;
  targetPatch: SynthPatch;
  passScore: number;
}> = [
  {
    id: 'ch-bright-saw',
    title: '1. Dumpfer Synth → Heller Saw Lead',
    hint: 'Öffne den Filter-Cutoff weit über 4000 Hz, damit die Obertöne strahlen.',
    passScore: 78,
    startPatch: { ...SYNTH_PRESETS[0].patch, cutoffHz: 320, wave2: 'sawtooth', sustain: 0.8 },
    targetPatch: { ...SYNTH_PRESETS[0].patch, cutoffHz: 5200, wave2: 'sawtooth', sustain: 0.8 },
  },
  {
    id: 'ch-pluck',
    title: '2. Organ → Knackiger EDM Pluck',
    hint: 'Senke Sustain fast auf 0 und stelle kurzes Attack (~10 ms) & mittleren Decay ein.',
    passScore: 78,
    startPatch: { ...SYNTH_PRESETS[1].patch, sustain: 0.85, cutoffHz: 1100 },
    targetPatch: { ...SYNTH_PRESETS[1].patch },
  },
  {
    id: 'ch-pad',
    title: '3. Hartes Synth-Signal → Weiches Flächen-Pad',
    hint: 'Erhöhe Attack deutlich (>0.5 s), verlängere Release (>1.1 s) & nutze zwei verstimmte Sägezähne.',
    passScore: 76,
    startPatch: { ...SYNTH_PRESETS[5].patch, attack: 0.01, release: 0.15, cutoffHz: 4800 },
    targetPatch: { ...SYNTH_PRESETS[2].patch },
  },
  {
    id: 'ch-acid',
    title: '4. Resonanz & Acid-Wobble',
    hint: 'Drehe Resonanz hoch (>9) und aktiviere LFO-Tiefe (~900 Hz) auf dem Filter.',
    passScore: 76,
    startPatch: { ...SYNTH_PRESETS[0].patch, resonance: 1.5, lfoDepth: 0 },
    targetPatch: { ...SYNTH_PRESETS[3].patch },
  },
  {
    id: 'ch-sub',
    title: '5. Clean Sub-Bass bauen',
    hint: 'Stelle Osc 1 auf Sinus (Sine) und senke Cutoff unter 350 Hz.',
    passScore: 78,
    startPatch: { ...SYNTH_PRESETS[5].patch, cutoffHz: 5500 },
    targetPatch: { ...SYNTH_PRESETS[4].patch },
  },
  {
    id: 'ch-chip',
    title: '6. Retro Chiptune Square Lead',
    hint: 'Wähle Rechteck-Wellenformen (Square), offenen Filter (>5000 Hz) und etwas Detune.',
    passScore: 78,
    startPatch: { ...SYNTH_PRESETS[4].patch, cutoffHz: 600 },
    targetPatch: { ...SYNTH_PRESETS[5].patch },
  },
];

export function scorePatchSimilarity(
  user: SynthPatch,
  target: SynthPatch,
): { score: number; passed: boolean; feedback: string } {
  const waveScore = (user.wave1 === target.wave1 ? 22 : 0) + (user.wave2 === target.wave2 ? 6 : 0);

  const octDiff = Math.abs(Math.log2(Math.max(60, user.cutoffHz) / Math.max(60, target.cutoffHz)));
  const cutoffScore = Math.max(0, 26 - octDiff * 11);

  const resDiff = Math.abs(user.resonance - target.resonance);
  const resScore = Math.max(0, 12 - resDiff * 1.6);

  const atkDiff = Math.abs(user.attack - target.attack);
  const susDiff = Math.abs(user.sustain - target.sustain);
  const relDiff = Math.abs(user.release - target.release);
  const envScore = Math.max(0, 24 - atkDiff * 24 - susDiff * 16 - relDiff * 10);

  const lfoDiff = Math.abs(user.lfoDepth - target.lfoDepth);
  const lfoScore = Math.max(0, 10 - lfoDiff / 140);

  const score = Math.round(Math.max(0, Math.min(100, waveScore + cutoffScore + resScore + envScore + lfoScore)));
  const passed = score >= 78;

  let feedback = 'Exzellent nachgebaut — Klangcharakter passt!';
  if (!passed) {
    if (user.wave1 !== target.wave1) {
      feedback = `Wellenform Osc 1 anpassen (aktuell ${user.wave1}, besser anders schalten).`;
    } else if (cutoffScore < 15) {
      feedback = user.cutoffHz < target.cutoffHz ? 'Filter-Cutoff weiter öffnen (heller).' : 'Filter-Cutoff weiter schließen (wärmer).';
    } else if (envScore < 14) {
      feedback = 'ADSR-Hüllkurve (Attack / Sustain / Release) genauer angleichen.';
    } else if (resScore < 7 || lfoScore < 5) {
      feedback = 'Filter-Resonanz oder LFO-Tiefe nachregeln.';
    } else {
      feedback = 'Fast geschafft — schraube Filter & Hüllkurve noch feiner ab.';
    }
  }

  return { score, passed, feedback };
}

export const EQ_BANDS: Array<{ hz: number; label: string; character: string }> = [
  { hz: 125, label: '125 Hz', character: 'Sub-Fundament & Bass-Wärme' },
  { hz: 250, label: '250 Hz', character: 'Tiefe Mitten / „Boxiness“' },
  { hz: 500, label: '500 Hz', character: 'Mitten-Fülle / Holzig' },
  { hz: 1000, label: '1 kHz', character: 'Nasal / Mittige Präsenz' },
  { hz: 2000, label: '2 kHz', character: 'Attack & Durchsetzung' },
  { hz: 4000, label: '4 kHz', character: 'Klangschärfe / Sprach-Klarheit' },
  { hz: 8000, label: '8 kHz', character: 'Air, Glanz & Brillanz' },
];

export type CamelotEntry = {
  code: string;
  num: number;
  letter: 'A' | 'B';
  nameDe: string;
  nameInt: string;
  pc: number;
};

// All 24 Camelot keys (Minor = A, Major = B) ordered cleanly by hour 1..12
export const CAMELOT_WHEEL: CamelotEntry[] = [
  { code: '1A', num: 1, letter: 'A', nameDe: 'as-Moll', nameInt: 'G#m', pc: 8 },
  { code: '1B', num: 1, letter: 'B', nameDe: 'H-Dur', nameInt: 'B', pc: 11 },
  { code: '2A', num: 2, letter: 'A', nameDe: 'es-Moll', nameInt: 'Ebm', pc: 3 },
  { code: '2B', num: 2, letter: 'B', nameDe: 'Fis-Dur', nameInt: 'F#', pc: 6 },
  { code: '3A', num: 3, letter: 'A', nameDe: 'b-Moll', nameInt: 'Bbm', pc: 10 },
  { code: '3B', num: 3, letter: 'B', nameDe: 'Des-Dur', nameInt: 'Db', pc: 1 },
  { code: '4A', num: 4, letter: 'A', nameDe: 'f-Moll', nameInt: 'Fm', pc: 5 },
  { code: '4B', num: 4, letter: 'B', nameDe: 'As-Dur', nameInt: 'Ab', pc: 8 },
  { code: '5A', num: 5, letter: 'A', nameDe: 'c-Moll', nameInt: 'Cm', pc: 0 },
  { code: '5B', num: 5, letter: 'B', nameDe: 'Es-Dur', nameInt: 'Eb', pc: 3 },
  { code: '6A', num: 6, letter: 'A', nameDe: 'g-Moll', nameInt: 'Gm', pc: 7 },
  { code: '6B', num: 6, letter: 'B', nameDe: 'B-Dur', nameInt: 'Bb', pc: 10 },
  { code: '7A', num: 7, letter: 'A', nameDe: 'd-Moll', nameInt: 'Dm', pc: 2 },
  { code: '7B', num: 7, letter: 'B', nameDe: 'F-Dur', nameInt: 'F', pc: 5 },
  { code: '8A', num: 8, letter: 'A', nameDe: 'a-Moll', nameInt: 'Am', pc: 9 },
  { code: '8B', num: 8, letter: 'B', nameDe: 'C-Dur', nameInt: 'C', pc: 0 },
  { code: '9A', num: 9, letter: 'A', nameDe: 'e-Moll', nameInt: 'Em', pc: 4 },
  { code: '9B', num: 9, letter: 'B', nameDe: 'G-Dur', nameInt: 'G', pc: 7 },
  { code: '10A', num: 10, letter: 'A', nameDe: 'h-Moll', nameInt: 'Bm', pc: 11 },
  { code: '10B', num: 10, letter: 'B', nameDe: 'D-Dur', nameInt: 'D', pc: 2 },
  { code: '11A', num: 11, letter: 'A', nameDe: 'fis-Moll', nameInt: 'F#m', pc: 6 },
  { code: '11B', num: 11, letter: 'B', nameDe: 'A-Dur', nameInt: 'A', pc: 9 },
  { code: '12A', num: 12, letter: 'A', nameDe: 'cis-Moll', nameInt: 'C#m', pc: 1 },
  { code: '12B', num: 12, letter: 'B', nameDe: 'E-Dur', nameInt: 'E', pc: 4 },
];

function parseCamelot(code: string): { num: number; letter: 'A' | 'B' } | null {
  const m = /^(\d{1,2})([AB])$/i.exec(code.trim());
  if (!m) return null;
  const num = Number(m[1]);
  const letter = m[2].toUpperCase() as 'A' | 'B';
  if (num < 1 || num > 12) return null;
  return { num, letter };
}

export function camelotCompatible(
  codeA: string,
  codeB: string,
): { compatible: boolean; relation: string } {
  const a = parseCamelot(codeA);
  const b = parseCamelot(codeB);
  if (!a || !b) return { compatible: false, relation: 'Unbekannt' };

  if (a.num === b.num && a.letter === b.letter) {
    return { compatible: true, relation: 'Perfekt · Gleiche Tonart' };
  }
  if (a.num === b.num && a.letter !== b.letter) {
    return { compatible: true, relation: 'Harmonisch · Parallele Dur/Moll' };
  }
  if (a.letter === b.letter) {
    const diff = (b.num - a.num + 12) % 12;
    if (diff === 1) return { compatible: true, relation: 'Energie-Boost (+1 Schritt)' };
    if (diff === 11) return { compatible: true, relation: 'Sanfter Übergang (−1 Schritt)' };
  }
  return { compatible: false, relation: 'Tonart-Bruch (nutze Filter/Loop-Mix)' };
}

export type DjTrackSpec = {
  id: string;
  title: string;
  genre: string;
  bpm: number;
  camelot: string;
  rootMidi: number;
  minor: boolean;
  style: 'house' | 'tech' | 'boombap' | 'acid' | 'disco' | 'melodic';
};

export const DJ_BUILTIN_TRACKS: DjTrackSpec[] = [
  { id: 'dj-sunset-house', title: 'Sunset Deep House', genre: 'Deep House', bpm: 122, camelot: '8A', rootMidi: 45, minor: true, style: 'house' },
  { id: 'dj-berlin-tech', title: 'Berlin Warehouse 126', genre: 'Tech House', bpm: 126, camelot: '9A', rootMidi: 40, minor: true, style: 'tech' },
  { id: 'dj-sunrise-chords', title: 'Sunrise Piano Uplift', genre: 'Melodic House', bpm: 124, camelot: '8B', rootMidi: 48, minor: false, style: 'melodic' },
  { id: 'dj-disco-funk', title: 'Midnight Disco Groove', genre: 'Nu-Disco', bpm: 118, camelot: '7A', rootMidi: 38, minor: true, style: 'disco' },
  { id: 'dj-acid-drive', title: 'Acid Line 128', genre: 'Techno', bpm: 128, camelot: '10A', rootMidi: 47, minor: true, style: 'acid' },
  { id: 'dj-lofi-boom', title: 'Tape Boom-Bap 94', genre: 'Hip-Hop', bpm: 94, camelot: '11A', rootMidi: 42, minor: true, style: 'boombap' },
];

export function evaluateBeatmatch(
  bpmA: number,
  bpmB: number,
): { bpmDiff: number; score: number; passed: boolean; feedback: string } {
  const bpmDiff = Number(Math.abs(bpmA - bpmB).toFixed(2));
  const score = Math.round(Math.max(0, Math.min(100, 100 - bpmDiff * 18)));
  const passed = bpmDiff <= 0.7;
  const feedback = passed
    ? `Beatmatch sitzt (${bpmDiff.toFixed(1)} BPM Abweichung)!`
    : bpmB < bpmA
      ? `Deck B läuft ${bpmDiff.toFixed(1)} BPM zu langsam — Pitch nach (+) schieben.`
      : `Deck B läuft ${bpmDiff.toFixed(1)} BPM zu schnell — Pitch zurück (−) ziehen.`;
  return { bpmDiff, score, passed, feedback };
}

// ===================== DUOLINGO LERNPFAD: SYNTH & EQ (4 STUFEN · 12 LEKTIONEN) =====================

export type SynthRule = {
  wave1?: SynthWave;
  wave2?: SynthWave;
  minCutoff?: number;
  maxCutoff?: number;
  minRes?: number;
  minAttack?: number;
  maxAttack?: number;
  minSustain?: number;
  maxSustain?: number;
  minRelease?: number;
  minLfoDepth?: number;
  minMix2?: number;
  minAbsDetune?: number;
};

export type SynthLessonStep = {
  id: string;
  kind: 'param' | 'eq_pick';
  prompt: string;
  tip: string;
  rule?: SynthRule;
  eqHz?: number;
  eqGainDb?: number;
};

export type SynthCurriculumLesson = {
  id: string;
  stage: number;
  title: string;
  focus: string;
  startPatch: SynthPatch;
  steps: SynthLessonStep[];
};

export const SYNTH_STAGES = [
  { id: 1, title: '1. Wellenformen & Oszillatoren', subtitle: 'Sine, Saw, Square, Triangle & fettes Detuning' },
  { id: 2, title: '2. Filter, Cutoff & LFO', subtitle: 'Obertöne formen, Resonanz-Spitzen & Bewegung' },
  { id: 3, title: '3. ADSR-Hüllkurven & Sounds', subtitle: 'Plucks, Pads & Leads exakt mit Attack/Decay/Release bauen' },
  { id: 4, title: '4. EQ-Gehörbildung', subtitle: 'Bass, Mitten & Höhen am Klangcharakter sofort erkennen' },
] as const;

export const SYNTH_LESSONS: SynthCurriculumLesson[] = [
  // Stufe 1
  {
    id: 'syn-1-waves',
    stage: 1,
    title: 'Die 4 Grund-Wellenformen',
    focus: 'Osc 1 gezielt wechseln & hören',
    startPatch: { ...SYNTH_PRESETS[4].patch, cutoffHz: 6000 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Stelle Osc 1 auf Saw (Sägezahn) – voll an Obertönen', tip: 'Ideal für fette Leads, Strings & House-Bässe.', rule: { wave1: 'sawtooth' } },
      { id: 's2', kind: 'param', prompt: 'Wechsle Osc 1 auf Square (Rechteck) – hohler Retro-Klang', tip: 'Klingt wie klassische Arcade-/Chiptune-Synthesizer.', rule: { wave1: 'square' } },
      { id: 's3', kind: 'param', prompt: 'Schalte Osc 1 auf Sine (Sinus) – reiner Grundton', tip: 'Keine Obertöne, sauberer Sub-Bass.', rule: { wave1: 'sine' } },
    ],
  },
  {
    id: 'syn-1-subbass',
    stage: 1,
    title: '808 Sub-Bass formen',
    focus: 'Sinus + tiefer Lowpass-Filter',
    startPatch: { ...SYNTH_PRESETS[5].patch, cutoffHz: 4500 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Stelle Osc 1 auf Sine (Sinus) für druckvollen Tiefbass', tip: 'Vermeidet störende Resonanzen in den Mitten.', rule: { wave1: 'sine' } },
      { id: 's2', kind: 'param', prompt: 'Schließe den Filter-Cutoff unter 320 Hz', tip: 'So bleiben nur die tiefen Bass-Frequenzen übrig.', rule: { maxCutoff: 320 } },
    ],
  },
  {
    id: 'syn-1-detune',
    stage: 1,
    title: 'Schwebung & Breite (Detune)',
    focus: 'Osc 2 einmischen & leicht verstimmen',
    startPatch: { ...SYNTH_PRESETS[0].patch, mix2: 0, detune: 0, cutoffHz: 3400 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Drehe „Osc 2 Mix“ auf mindestens 50 % hoch', tip: 'Erst mit einem zweiten Oszillator entsteht echter Chor-Effekt.', rule: { minMix2: 0.5 } },
      { id: 's2', kind: 'param', prompt: 'Verstimme Osc 2 („Detune“) um mind. ±12 Cent', tip: 'Hörst du sofort die lebendige Schwebung (Supersaw)?', rule: { minMix2: 0.45, minAbsDetune: 12 } },
    ],
  },

  // Stufe 2
  {
    id: 'syn-2-cutoff',
    stage: 2,
    title: 'Cutoff: Warm vs. Strahlend',
    focus: 'Lowpass-Filter dynamisch steuern',
    startPatch: { ...SYNTH_PRESETS[0].patch, cutoffHz: 1200 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Öffne den Filter-Cutoff über 4.500 Hz für maximalen Glanz', tip: 'Lässt alle brillanten Obertöne des Sägezahns durch.', rule: { minCutoff: 4500 } },
      { id: 's2', kind: 'param', prompt: 'Schließe den Cutoff unter 450 Hz für warmen Lo-Fi Bass', tip: 'So schaffst du im Mix Platz für Vocals & Melodien.', rule: { maxCutoff: 450 } },
    ],
  },
  {
    id: 'syn-2-resonance',
    stage: 2,
    title: 'Filter-Resonanz & Acid-Squeltch',
    focus: 'Betonung direkt an der Cutoff-Frequenz',
    startPatch: { ...SYNTH_PRESETS[3].patch, resonance: 1.2, lfoDepth: 0, cutoffHz: 900 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Erhöhe Resonanz Q auf mindestens 8.0', tip: 'Erzeugt den typischen pfeifenden TB-303 Acid-Charakter.', rule: { minRes: 8 } },
      { id: 's2', kind: 'param', prompt: 'Positioniere den Cutoff in den mittleren Sweep-Bereich (500–1.500 Hz)', tip: 'Hier beißt die Resonanz am druckvollsten zu.', rule: { minRes: 7.5, minCutoff: 500, maxCutoff: 1500 } },
    ],
  },
  {
    id: 'syn-2-lfo',
    stage: 2,
    title: 'LFO-Filter-Modulation (Wobble)',
    focus: 'Automatische Bewegung im Sound',
    startPatch: { ...SYNTH_PRESETS[0].patch, lfoDepth: 0, cutoffHz: 950 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Aktiviere „LFO Tiefe“ auf mindestens 650 Hz', tip: 'Der LFO öffnet und schließt den Filter rhythmisch von selbst.', rule: { minLfoDepth: 650 } },
      { id: 's2', kind: 'param', prompt: 'Steigere Resonanz über 4.5, um den Wobble noch hörbarer zu machen', tip: 'Test-Riff abspielen, um die Bewegung live zu hören!', rule: { minLfoDepth: 600, minRes: 4.5 } },
    ],
  },

  // Stufe 3
  {
    id: 'syn-3-pluck',
    stage: 3,
    title: 'Knackiger EDM Pluck',
    focus: 'Blitzschnelles Attack + niedriges Sustain',
    startPatch: { ...SYNTH_PRESETS[1].patch, attack: 0.35, sustain: 0.8 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Stelle Attack ganz kurz (≤ 25 ms) für sofortigen Anschlag', tip: 'Plucks brauchen direkten Punch ab der 1. Millisekunde.', rule: { maxAttack: 0.025 } },
      { id: 's2', kind: 'param', prompt: 'Senke Sustain unter 18 %, damit der Ton sofort abklingt', tip: 'Dadurch entsteht der perkussive Zupf-Effekt.', rule: { maxAttack: 0.03, maxSustain: 0.18 } },
    ],
  },
  {
    id: 'syn-3-pad',
    stage: 3,
    title: 'Weiches Ambient Pad',
    focus: 'Langsames Einschwingen + langes Ausklingen',
    startPatch: { ...SYNTH_PRESETS[5].patch, attack: 0.01, release: 0.15, mix2: 0.3, detune: 0 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Erhöhe Attack auf mindestens 450 ms (weiches Einblenden)', tip: 'Nimmt dem Sound die harte Anschlags-Spitze.', rule: { minAttack: 0.45 } },
      { id: 's2', kind: 'param', prompt: 'Verlängere Release über 950 ms, damit Akkorde schwebend nachhallen', tip: 'Kombiniere noch etwas Detune für Kinoleinwand-Breite!', rule: { minAttack: 0.45, minRelease: 0.95 } },
    ],
  },
  {
    id: 'syn-3-chip',
    stage: 3,
    title: 'Retro Chiptune Lead',
    focus: 'Square-Wave + hoher Filter + klares Sustain',
    startPatch: { ...SYNTH_PRESETS[4].patch, sustain: 0.3 },
    steps: [
      { id: 's1', kind: 'param', prompt: 'Wähle Osc 1 = Square und öffne Cutoff über 4.500 Hz', tip: 'Ungefilterte Rechteck-Welle = klassischer 8-Bit-Sound.', rule: { wave1: 'square', minCutoff: 4500 } },
      { id: 's2', kind: 'param', prompt: 'Stelle Sustain auf mindestens 70 % für tragende Melodien', tip: 'Hält den Lead-Ton kraftvoll, solange die Taste gedrückt bleibt.', rule: { wave1: 'square', minSustain: 0.7 } },
    ],
  },

  // Stufe 4
  {
    id: 'syn-4-eq-lows',
    stage: 4,
    title: 'EQ-Gehör: Tiefton & Wärme (125 vs. 250 Hz)',
    focus: 'Sub-Fundament vs. tiefe Mitten-Boxiness',
    startPatch: { ...SYNTH_PRESETS[0].patch },
    steps: [
      { id: 's1', kind: 'eq_pick', eqHz: 125, eqGainDb: 10, prompt: 'Höre „Mit EQ“ vs. „Bypass“: Erkenne den tiefen 125-Hz-Sub-Boost', tip: 'Achte auf das warme Bauch-Fundament ganz unten.', },
      { id: 's2', kind: 'eq_pick', eqHz: 250, eqGainDb: 10, prompt: 'Erkenne nun die typische 250-Hz-Boxiness', tip: 'Klingt leicht kartonartig/hohl in den tiefen Mitten.' },
    ],
  },
  {
    id: 'syn-4-eq-mids',
    stage: 4,
    title: 'EQ-Gehör: Präsenz-Mitten (500 Hz / 1 kHz / 2 kHz)',
    focus: 'Wo Vocal- & Piano-Durchsetzung entsteht',
    startPatch: { ...SYNTH_PRESETS[0].patch },
    steps: [
      { id: 's1', kind: 'eq_pick', eqHz: 500, eqGainDb: 9, prompt: 'Finde den holzigen 500-Hz-Mittenboost', tip: 'Klingt rund und mittig.' },
      { id: 's2', kind: 'eq_pick', eqHz: 1000, eqGainDb: 9, prompt: 'Finde die nasale 1-kHz-Mittenbetonung', tip: 'Wie ein Megaphon/Telefon-Charakter.' },
      { id: 's3', kind: 'eq_pick', eqHz: 2000, eqGainDb: 9, prompt: 'Finde das präsente 2-kHz-Band', tip: 'Sehr direkt und nach vorn drückend.' },
    ],
  },
  {
    id: 'syn-4-eq-highs',
    stage: 4,
    title: 'EQ-Gehör: Schärfe & Air (4 kHz vs. 8 kHz)',
    focus: 'Deutlichkeit vs. seidiger Glanz',
    startPatch: { ...SYNTH_PRESETS[0].patch },
    steps: [
      { id: 's1', kind: 'eq_pick', eqHz: 4000, eqGainDb: 8, prompt: 'Erkenne den scharfen 4-kHz-Präsenzbereich', tip: 'Betont Zischlaute & Anschlags-Knack.' },
      { id: 's2', kind: 'eq_pick', eqHz: 8000, eqGainDb: 8, prompt: 'Erkenne den luftigen 8-kHz-Air-Boost', tip: 'Feines Seiden-Rauschen ganz oben im Spektrum.' },
    ],
  },
];

export function evaluateSynthStep(
  step: SynthLessonStep,
  patch: SynthPatch,
): { score: number; passed: boolean; feedback: string } {
  if (step.kind !== 'param' || !step.rule) {
    return { score: 0, passed: false, feedback: 'Frequenz unten im EQ-Raster auswählen.' };
  }
  const r = step.rule;
  const checks: Array<{ ok: boolean; msg: string }> = [];

  if (r.wave1 !== undefined) checks.push({ ok: patch.wave1 === r.wave1, msg: `Osc 1 auf ${r.wave1} stellen` });
  if (r.wave2 !== undefined) checks.push({ ok: patch.wave2 === r.wave2, msg: `Osc 2 auf ${r.wave2} stellen` });
  if (r.minCutoff !== undefined) checks.push({ ok: patch.cutoffHz >= r.minCutoff, msg: `Cutoff mindestens ${r.minCutoff} Hz öffnen` });
  if (r.maxCutoff !== undefined) checks.push({ ok: patch.cutoffHz <= r.maxCutoff, msg: `Cutoff höchstens ${r.maxCutoff} Hz schließen` });
  if (r.minRes !== undefined) checks.push({ ok: patch.resonance >= r.minRes, msg: `Resonanz auf ≥ ${r.minRes} drehen` });
  if (r.minAttack !== undefined) checks.push({ ok: patch.attack >= r.minAttack, msg: `Attack auf ≥ ${Math.round(r.minAttack * 1000)} ms erhöhen` });
  if (r.maxAttack !== undefined) checks.push({ ok: patch.attack <= r.maxAttack, msg: `Attack auf ≤ ${Math.round(r.maxAttack * 1000)} ms verkürzen` });
  if (r.minSustain !== undefined) checks.push({ ok: patch.sustain >= r.minSustain, msg: `Sustain auf ≥ ${Math.round(r.minSustain * 100)} % stellen` });
  if (r.maxSustain !== undefined) checks.push({ ok: patch.sustain <= r.maxSustain, msg: `Sustain unter ${Math.round(r.maxSustain * 100)} % senken` });
  if (r.minRelease !== undefined) checks.push({ ok: patch.release >= r.minRelease, msg: `Release auf ≥ ${Math.round(r.minRelease * 1000)} ms verlängern` });
  if (r.minLfoDepth !== undefined) checks.push({ ok: patch.lfoDepth >= r.minLfoDepth, msg: `LFO Tiefe auf ≥ ${r.minLfoDepth} Hz drehen` });
  if (r.minMix2 !== undefined) checks.push({ ok: patch.mix2 >= r.minMix2, msg: `Osc 2 Mix auf ≥ ${Math.round(r.minMix2 * 100)} % aufziehen` });
  if (r.minAbsDetune !== undefined) checks.push({ ok: Math.abs(patch.detune) >= r.minAbsDetune, msg: `Detune auf mind. ±${r.minAbsDetune} ct verstimmen` });

  if (!checks.length) return { score: 100, passed: true, feedback: 'Perfekt!' };
  const okCount = checks.filter((c) => c.ok).length;
  const score = Math.round((okCount / checks.length) * 100);
  const firstMiss = checks.find((c) => !c.ok);
  return {
    score,
    passed: okCount === checks.length,
    feedback: firstMiss ? firstMiss.msg : 'Exakt getroffen!',
  };
}

// ===================== DUOLINGO LERNPFAD: DJ MIXDECK (4 STUFEN · 12 LEKTIONEN) =====================

export type DjLiveEvalInput = {
  bpmA: number;
  bpmB: number;
  crossfader: number; // -1..+1
  camelotA: string;
  camelotB: string;
  eqA: { low: number; mid: number; high: number; killLow: boolean; killMid: boolean; killHigh: boolean };
  eqB: { low: number; mid: number; high: number; killLow: boolean; killMid: boolean; killHigh: boolean };
};

export type DjLessonRule = {
  matchBpmTol?: number; // max allowed |bpmA - bpmB|
  reqKillLowB?: boolean;
  reqKillLowA?: boolean;
  reqLowSwapToB?: boolean; // Deck B low up AND Deck A low cut/killed
  reqKillHighA?: boolean;
  crossfaderRange?: [number, number];
  camelotRelation?: 'same' | 'parallel' | 'plus1' | 'minus1' | 'any_compatible';
};

export type DjLessonStep = {
  id: string;
  prompt: string;
  tip: string;
  hideBpmB?: boolean;
  rule: DjLessonRule;
};

export type DjCurriculumLesson = {
  id: string;
  stage: number;
  title: string;
  focus: string;
  trackAId: string;
  trackBId: string;
  initPitchB: number;
  initCrossfader?: number;
  steps: DjLessonStep[];
};

export const DJ_STAGES = [
  { id: 1, title: '1. Tempo & Beatmatching', subtitle: 'BPM angleichen per Pitch-Fader – zuerst visuell, dann blind nach Gehör' },
  { id: 2, title: '2. 3-Band EQ & Übergänge', subtitle: 'Bass-Swap ohne Dröhnen, Hi-Hat-Trennung & sauberes Crossfading' },
  { id: 3, title: '3. Harmonisches Mixing (Camelot)', subtitle: 'Energie +1, Parallele Dur/Moll & sichere Tonart-Wechsel' },
  { id: 4, title: '4. Club-Übergänge komplett', subtitle: 'Beatmatch + EQ-Swap + Harmonie kombiniert wie im Live-Set' },
] as const;

export const DJ_LESSONS: DjCurriculumLesson[] = [
  // Stufe 1
  {
    id: 'dj-1-tempo-up',
    stage: 1,
    title: 'Zu langsamen Track beschleunigen (+ Pitch)',
    focus: 'Pitch-Fader auf Deck B hochziehen',
    trackAId: 'dj-sunset-house', // 122 BPM
    trackBId: 'dj-disco-funk', // 118 BPM
    initPitchB: 0,
    steps: [
      { id: 's1', prompt: 'Deck A läuft mit 122 BPM, Deck B mit 118 BPM. Schiebe Pitch auf Deck B hoch auf ≈ 122 BPM!', tip: 'Ca. +3,4 % Pitch gleicht 118 auf 122 BPM an.', rule: { matchBpmTol: 0.7 } },
    ],
  },
  {
    id: 'dj-1-tempo-down',
    stage: 1,
    title: 'Zu schnellen Track abbremsen (− Pitch)',
    focus: 'Pitch-Fader auf Deck B nach unten ziehen',
    trackAId: 'dj-sunset-house', // 122 BPM
    trackBId: 'dj-berlin-tech', // 126 BPM
    initPitchB: 0,
    steps: [
      { id: 's1', prompt: 'Deck B rast mit 126 BPM – ziehe Pitch auf Deck B herunter auf ≈ 122 BPM', tip: 'Etwa −3,2 % bringt beide Beats exakt zusammen.', rule: { matchBpmTol: 0.7 } },
    ],
  },
  {
    id: 'dj-1-blind-match',
    stage: 1,
    title: 'Blind-Beatmatching nach Gehör',
    focus: 'Beide Decks starten, BPM B ausgeblendet!',
    trackAId: 'dj-sunrise-chords', // 124 BPM
    trackBId: 'dj-sunset-house', // 122 BPM
    initPitchB: -3.5,
    steps: [
      { id: 's1', hideBpmB: true, prompt: 'Starte A & B und höre: Gleiche Deck B rein mit dem Pitch-Fader an Deck A an!', tip: 'Wenn beide Kicks wie eine einzige Kick klingen, bist du exakt im Tempo.', rule: { matchBpmTol: 0.9 } },
    ],
  },

  // Stufe 2
  {
    id: 'dj-2-bass-swap',
    stage: 2,
    title: 'Der klassische Bass-Swap (Keine Doppel-Bässe!)',
    focus: 'LOW killen beim Einblenden, dann sauber tauschen',
    trackAId: 'dj-sunset-house',
    trackBId: 'dj-sunrise-chords',
    initPitchB: -1.6,
    initCrossfader: -0.9,
    steps: [
      { id: 's1', prompt: 'Schritt 1: Drücke LOW KILL auf Deck B, bevor du Deck B reinblendest', tip: 'Zwei Bässe gleichzeitig würden im Club sofort matschig wummern.', rule: { reqKillLowB: true } },
      { id: 's2', prompt: 'Schritt 2: Ziehe den Crossfader nun in die Mitte (−0.3 bis +0.3)', tip: 'Jetzt laufen Höhen und Mitten von Deck B sauber über den Bass von Deck A.', rule: { reqKillLowB: true, crossfaderRange: [-0.35, 0.35] } },
      { id: 's3', prompt: 'Schritt 3: Bass-Swap! Schalte LOW KILL auf Deck A AN und löse LOW KILL auf Deck B', tip: 'Genau auf der „1“ eines neuen Taktes wechselt der Subwoofer auf Track B!', rule: { reqLowSwapToB: true } },
    ],
  },
  {
    id: 'dj-2-high-cut',
    stage: 2,
    title: 'Hi-Hat-Zischen durch HIGH KILL vermeiden',
    focus: 'Höhen auf dem ausgehenden Deck Platz machen',
    trackAId: 'dj-sunset-house',
    trackBId: 'dj-berlin-tech',
    initPitchB: -3.2,
    initCrossfader: 0,
    steps: [
      { id: 's1', prompt: 'Beide Tracks laufen mittig: Drücke HIGH KILL (oder drehe HIGH ≤ −12 dB) auf Deck A', tip: 'Macht sofort Platz für die klaren Hi-Hats von Track B.', rule: { reqKillHighA: true } },
      { id: 's2', prompt: 'Blende jetzt per Crossfader komplett zu Deck B hinüber (> +0.7)', tip: 'Sauberes Ausblenden ohne Überladen.', rule: { reqKillHighA: true, crossfaderRange: [0.7, 1] } },
    ],
  },
  {
    id: 'dj-2-crossfade',
    stage: 2,
    title: 'Gleichmäßiger Crossfader-Übergang',
    focus: 'Deck A → Mitte → Deck B kontrolliert führen',
    trackAId: 'dj-sunset-house',
    trackBId: 'dj-sunrise-chords',
    initPitchB: -1.6,
    initCrossfader: -1,
    steps: [
      { id: 's1', prompt: 'Bringe den Crossfader präzise in den Mix-Bereich (zwischen −0.25 und +0.25)', tip: 'Beide Tracks sind gleich laut gemischt.', rule: { crossfaderRange: [-0.25, 0.25] } },
      { id: 's2', prompt: 'Vollende den Übergang komplett zu Deck B (≥ +0.8)', tip: 'Track A ist nun komplett aus dem Mix.', rule: { crossfaderRange: [0.8, 1] } },
    ],
  },

  // Stufe 3
  {
    id: 'dj-3-same-key',
    stage: 3,
    title: 'Camelot: Gleiche Tonart & Parallele Dur/Moll',
    focus: '8A (a-Moll) → 8A oder 8B (C-Dur) im Camelot Wheel',
    trackAId: 'dj-sunset-house', // 8A
    trackBId: 'dj-acid-drive', // 10A (mismatch at start)
    initPitchB: 0,
    steps: [
      { id: 's1', prompt: 'Deck A ist 8A. Klicke im Camelot Wheel die Parallele Dur-Tonart 8B (oder 8A) für Deck B an!', tip: 'Derselbe Zahl-Code mit Wechsel A ↔ B passt ohne Reibung.', rule: { camelotRelation: 'parallel' } },
    ],
  },
  {
    id: 'dj-3-energy-boost',
    stage: 3,
    title: 'Energie-Boost (+1 Schritt im Camelot Wheel)',
    focus: 'Von 8A auf 9A steigern für mehr Peak-Energy',
    trackAId: 'dj-sunset-house', // 8A
    trackBId: 'dj-acid-drive', // 10A
    initPitchB: 0,
    steps: [
      { id: 's1', prompt: 'Wähle im Camelot Wheel für Deck B exakt +1 Schritt über 8A (nämlich 9A)!', tip: '+1 auf derselben Spur hebt die Stimmung im Club spürbar an.', rule: { camelotRelation: 'plus1' } },
    ],
  },
  {
    id: 'dj-3-smooth-drop',
    stage: 3,
    title: 'Sanftes Abkühlen (−1 Schritt im Camelot Wheel)',
    focus: 'Von 8A auf 7A entspannt herunterführen',
    trackAId: 'dj-sunset-house', // 8A
    trackBId: 'dj-berlin-tech', // 9A
    initPitchB: 0,
    steps: [
      { id: 's1', prompt: 'Wähle für Deck B −1 Schritt unter 8A (7A im inneren Ring)!', tip: 'Ideal für Deep-House- & Chillout-Übergänge.', rule: { camelotRelation: 'minus1' } },
    ],
  },

  // Stufe 4
  {
    id: 'dj-4-house-blend',
    stage: 4,
    title: 'Deep House Club-Übergang (Komplett)',
    focus: 'Beatmatch + Bass-Kill + Übergang kombinieren',
    trackAId: 'dj-sunset-house', // 122 BPM, 8A
    trackBId: 'dj-berlin-tech', // 126 BPM, 9A
    initPitchB: 1.5,
    initCrossfader: -0.95,
    steps: [
      { id: 's1', prompt: '1. Gleiche Deck B auf ≈ 122 BPM an (Pitch ~−3,2 %)', tip: 'Erst das Tempo fixen.', rule: { matchBpmTol: 0.7 } },
      { id: 's2', prompt: '2. Kille LOW auf Deck B und ziehe Crossfader in die Mitte', tip: 'Sauberes Eintreten ohne Bass-Kollision.', rule: { matchBpmTol: 0.8, reqKillLowB: true, crossfaderRange: [-0.35, 0.35] } },
      { id: 's3', prompt: '3. Bass-Swap: LOW KILL auf A aktivieren & auf B lösen + Crossfader > +0.75', tip: 'Track B übernimmt den Club!', rule: { reqLowSwapToB: true, crossfaderRange: [0.75, 1] } },
    ],
  },
  {
    id: 'dj-4-tech-mix',
    stage: 4,
    title: 'Peak-Time Techno Blend (+1 Energie)',
    focus: '128 BPM Match + harmonischer Sprung',
    trackAId: 'dj-berlin-tech', // 126 BPM, 9A
    trackBId: 'dj-acid-drive', // 128 BPM, 10A
    initPitchB: 2.0,
    initCrossfader: -0.8,
    steps: [
      { id: 's1', prompt: '1. Ziehe Deck B herunter auf ≈ 126 BPM', tip: 'Etwa −1,6 % auf dem Pitch-Fader.', rule: { matchBpmTol: 0.7 } },
      { id: 's2', prompt: '2. Blende mit aktivem LOW KILL auf B in die Mitte (−0.3 bis +0.3)', tip: '9A → 10A liefert automatisch +1 Energie-Boost!', rule: { matchBpmTol: 0.9, reqKillLowB: true, crossfaderRange: [-0.35, 0.35], camelotRelation: 'any_compatible' } },
    ],
  },
  {
    id: 'dj-4-finale',
    stage: 4,
    title: 'Abschluss-Set: Blind, Harmonisch & Sauber',
    focus: 'Alle DJ-Skills auf einmal anwenden',
    trackAId: 'dj-sunset-house', // 122, 8A
    trackBId: 'dj-sunrise-chords', // 124, 8B
    initPitchB: -4.2,
    initCrossfader: -1,
    steps: [
      { id: 's1', hideBpmB: true, prompt: '1. Blind-Match: Gleiche Deck B nach Gehör an Deck A an', tip: 'Höre auf die Kicks – ca. −1,6 % Pitch.', rule: { matchBpmTol: 0.9 } },
      { id: 's2', prompt: '2. Prüfe Harmonie (8A ↔ 8B), mache Bass-Swap zu B & schließe auf Deck B (> +0.75)', tip: 'Meisterprüfung abgeschlossen!', rule: { camelotRelation: 'any_compatible', reqLowSwapToB: true, crossfaderRange: [0.75, 1] } },
    ],
  },
];

export function evaluateDjStep(
  step: DjLessonStep,
  st: DjLiveEvalInput,
): { score: number; passed: boolean; feedback: string } {
  const r = step.rule;
  const checks: Array<{ ok: boolean; msg: string }> = [];

  if (r.matchBpmTol !== undefined) {
    const diff = Math.abs(st.bpmA - st.bpmB);
    checks.push({
      ok: diff <= r.matchBpmTol,
      msg: `Tempo angleichen (${diff.toFixed(1)} BPM Differenz, Ziel ≤ ${r.matchBpmTol})`,
    });
  }
  if (r.reqKillLowB) {
    const ok = st.eqB.killLow || st.eqB.low <= -16;
    checks.push({ ok, msg: 'LOW KILL auf Deck B drücken' });
  }
  if (r.reqKillLowA) {
    const ok = st.eqA.killLow || st.eqA.low <= -16;
    checks.push({ ok, msg: 'LOW KILL auf Deck A drücken' });
  }
  if (r.reqLowSwapToB) {
    const aCut = st.eqA.killLow || st.eqA.low <= -15;
    const bOpen = !st.eqB.killLow && st.eqB.low >= -4;
    checks.push({ ok: aCut && bOpen, msg: 'Deck A LOW killen & Deck B LOW wieder öffnen' });
  }
  if (r.reqKillHighA) {
    const ok = st.eqA.killHigh || st.eqA.high <= -12;
    checks.push({ ok, msg: 'HIGH KILL (oder ≤ −12 dB) auf Deck A aktivieren' });
  }
  if (r.crossfaderRange) {
    const [lo, hi] = r.crossfaderRange;
    checks.push({
      ok: st.crossfader >= lo && st.crossfader <= hi,
      msg: `Crossfader in Zielbereich (${lo.toFixed(1)} .. ${hi.toFixed(1)}) bewegen`,
    });
  }
  if (r.camelotRelation) {
    const a = parseCamelot(st.camelotA);
    const b = parseCamelot(st.camelotB);
    let ok = false;
    if (a && b) {
      if (r.camelotRelation === 'same') ok = a.num === b.num && a.letter === b.letter;
      else if (r.camelotRelation === 'parallel') ok = a.num === b.num;
      else if (r.camelotRelation === 'plus1') ok = a.letter === b.letter && (b.num - a.num + 12) % 12 === 1;
      else if (r.camelotRelation === 'minus1') ok = a.letter === b.letter && (a.num - b.num + 12) % 12 === 1;
      else ok = camelotCompatible(st.camelotA, st.camelotB).compatible;
    }
    checks.push({ ok, msg: 'Passende Camelot-Tonart für Deck B im Rad anklicken' });
  }

  if (!checks.length) return { score: 100, passed: true, feedback: 'Perfekt!' };
  const passedCount = checks.filter((c) => c.ok).length;
  const score = Math.round((passedCount / checks.length) * 100);
  const miss = checks.find((c) => !c.ok);
  return {
    score,
    passed: passedCount === checks.length,
    feedback: miss ? miss.msg : 'Stark gemixt!',
  };
}

/** Computes a log-frequency 2-pole lowpass filter SVG path for SynthLab. */
export function buildFilterCurvePath(
  cutoffHz: number,
  resonance: number,
  width = 220,
  height = 56,
): string {
  const safeCutoff = Math.max(40, Math.min(14000, cutoffHz));
  const safeQ = Math.max(0.5, Math.min(18, resonance));
  const minLog = Math.log10(40);
  const maxLog = Math.log10(14000);
  const steps = 44;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const freq = Math.pow(10, minLog + t * (maxLog - minLog));
    const r = freq / safeCutoff;
    const mag = 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(r / safeQ, 2));
    const db = Math.max(-28, Math.min(18, 20 * Math.log10(Math.max(1e-4, mag))));
    const normY = (db - -28) / (18 - -28);
    const x = +(t * width).toFixed(1);
    const y = +(height - 4 - normY * (height - 8)).toFixed(1);
    pts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  return pts.join(' ');
}

/** Computes a 3-band DJ EQ SVG response path across low, mid and high bands. */
export function buildDjEqCurvePath(
  eq: { low: number; mid: number; high: number; killLow: boolean; killMid: boolean; killHigh: boolean },
  width = 160,
  height = 40,
): string {
  const lowDb = eq.killLow ? -24 : Math.max(-24, Math.min(12, eq.low));
  const midDb = eq.killMid ? -24 : Math.max(-24, Math.min(12, eq.mid));
  const highDb = eq.killHigh ? -24 : Math.max(-24, Math.min(12, eq.high));
  const steps = 32;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const wLow = 1 / (1 + Math.exp((t - 0.3) * 14));
    const wHigh = 1 / (1 + Math.exp(-(t - 0.72) * 14));
    const wMid = Math.exp(-Math.pow((t - 0.5) / 0.19, 2));
    const db = Math.max(-24, Math.min(12, lowDb * wLow + midDb * wMid + highDb * wHigh));
    const normY = (db - -24) / (12 - -24);
    const x = +(t * width).toFixed(1);
    const y = +(height - 3 - normY * (height - 6)).toFixed(1);
    pts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  return pts.join(' ');
}
