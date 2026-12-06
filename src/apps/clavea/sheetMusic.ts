// Pure, Node-safe sheet music data structures, key/accidental spelling,
// measure layout, and procedural sight-reading generator for Clavea Studio.

export type SheetKeySig = -5 | -4 | -3 | -2 | -1 | 0 | 1 | 2 | 3 | 4 | 5;

export type SheetNoteDuration =
  | 'whole'
  | 'dotted-half'
  | 'half'
  | 'dotted-quarter'
  | 'quarter'
  | 'eighth';

export type SheetAccidental = '#' | 'b' | 'n' | null;

export type SheetSongNoteInput = {
  midi: number;
  startBeat: number;
  durBeats: number;
  hand?: 'right' | 'left';
  finger?: number;
};

export type SheetEvent = {
  id: string;
  startBeat: number;
  durBeats: number;
  duration: SheetNoteDuration;
  measureIndex: number;
  beatInMeasure: number;
  midis: number[];
  rightMidis: number[];
  leftMidis: number[];
  fingers?: number[];
};

export type SightPhraseConfig = {
  bars?: number;
  beatsPerMeasure?: 3 | 4;
  clef?: 'treble' | 'bass' | 'both';
  keySig?: SheetKeySig;
  difficulty?: 1 | 2 | 3;
  seed?: number;
  weakMidis?: number[];
};

const normPc = (n: number): number => ((n % 12) + 12) % 12;

// Diatonic index within octave (0=C, 1=D, 2=E, 3=F, 4=G, 5=A, 6=B/H)
const DIATONIC_SHARP = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6] as const;
const DIATONIC_FLAT = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6] as const;

// Key signature metadata for UI labels & tonic scale degrees (-5..+5)
export const KEY_SIGNATURE_INFO: Record<
  SheetKeySig,
  { labelDe: string; labelInt: string; scalePcs: number[] }
> = {
  0: { labelDe: 'C-Dur (0 ♯/♭)', labelInt: 'C Major (0 ♯/♭)', scalePcs: [0, 2, 4, 5, 7, 9, 11] },
  1: { labelDe: 'G-Dur (1 ♯: Fis)', labelInt: 'G Major (1 ♯: F#)', scalePcs: [7, 9, 11, 0, 2, 4, 6] },
  2: { labelDe: 'D-Dur (2 ♯: Fis, Cis)', labelInt: 'D Major (2 ♯: F#, C#)', scalePcs: [2, 4, 6, 7, 9, 11, 1] },
  3: { labelDe: 'A-Dur (3 ♯)', labelInt: 'A Major (3 ♯)', scalePcs: [9, 11, 1, 2, 4, 6, 8] },
  4: { labelDe: 'E-Dur (4 ♯)', labelInt: 'E Major (4 ♯)', scalePcs: [4, 6, 8, 9, 11, 1, 3] },
  5: { labelDe: 'H-Dur (5 ♯)', labelInt: 'B Major (5 ♯)', scalePcs: [11, 1, 3, 4, 6, 8, 10] },
  '-1': { labelDe: 'F-Dur (1 ♭: B)', labelInt: 'F Major (1 ♭: Bb)', scalePcs: [5, 7, 9, 10, 0, 2, 4] },
  '-2': { labelDe: 'B-Dur (2 ♭: B, Es)', labelInt: 'Bb Major (2 ♭: Bb, Eb)', scalePcs: [10, 0, 2, 3, 5, 7, 9] },
  '-3': { labelDe: 'Es-Dur (3 ♭)', labelInt: 'Eb Major (3 ♭)', scalePcs: [3, 5, 7, 8, 10, 0, 2] },
  '-4': { labelDe: 'As-Dur (4 ♭)', labelInt: 'Ab Major (4 ♭)', scalePcs: [8, 10, 0, 1, 3, 5, 7] },
  '-5': { labelDe: 'Des-Dur (5 ♭)', labelInt: 'Db Major (5 ♭)', scalePcs: [1, 3, 5, 6, 8, 10, 0] },
};

// Diatonic step positions where key signature accidentals appear on treble/bass staves:
// Treble sharp order: F5(38), C5(35), G5(39), D5(36), A4(33).
// Treble flat order: B4(34), E5(37), A4(33), D5(36), G4(32).
export function keySignatureSlots(keySig: SheetKeySig, clef: 'treble' | 'bass'): Array<{ step: number; type: '#' | 'b' }> {
  if (keySig === 0) return [];
  if (keySig > 0) {
    const trebleSharps = [38, 35, 39, 36, 33];
    const bassSharps = [24, 21, 25, 22, 19];
    const src = clef === 'treble' ? trebleSharps : bassSharps;
    return src.slice(0, Math.min(5, keySig)).map((step) => ({ step, type: '#' as const }));
  }
  const trebleFlats = [34, 37, 33, 36, 32];
  const bassFlats = [20, 23, 19, 22, 18];
  const src = clef === 'treble' ? trebleFlats : bassFlats;
  return src.slice(0, Math.min(5, Math.abs(keySig))).map((step) => ({ step, type: 'b' as const }));
}

export function diatonicStepForKey(midi: number, keySig: SheetKeySig = 0): number {
  const oct = Math.floor(midi / 12) - 1;
  const pc = normPc(midi);
  const idx = keySig < 0 ? DIATONIC_FLAT[pc] : DIATONIC_SHARP[pc];
  return oct * 7 + idx;
}

const SHARP_LETTER_ORDER = [3, 0, 4, 1, 5] as const; // F, C, G, D, A
const FLAT_LETTER_ORDER = [6, 2, 5, 1, 4] as const; // B, E, A, D, G

export function accidentalForMidi(midi: number, keySig: SheetKeySig = 0): SheetAccidental {
  const pc = normPc(midi);
  const stepInOct = keySig < 0 ? DIATONIC_FLAT[pc] : DIATONIC_SHARP[pc];

  // Expected pitch class for each diatonic letter in the given key signature
  const naturalPc = [0, 2, 4, 5, 7, 9, 11][stepInOct];
  let expectedPc = naturalPc;
  if (keySig > 0) {
    for (let i = 0; i < Math.min(5, keySig); i++) {
      if (SHARP_LETTER_ORDER[i] === stepInOct) {
        expectedPc = normPc(naturalPc + 1);
      }
    }
  } else if (keySig < 0) {
    for (let i = 0; i < Math.min(5, Math.abs(keySig)); i++) {
      if (FLAT_LETTER_ORDER[i] === stepInOct) {
        expectedPc = normPc(naturalPc - 1);
      }
    }
  }

  if (pc === expectedPc) return null;
  if (pc === naturalPc) return 'n';
  return keySig < 0 ? 'b' : '#';
}

export function noteDurationKind(durBeats: number): SheetNoteDuration {
  if (durBeats >= 3.5) return 'whole';
  if (durBeats >= 2.75) return 'dotted-half';
  if (durBeats >= 1.75) return 'half';
  if (durBeats >= 1.35) return 'dotted-quarter';
  if (durBeats >= 0.75) return 'quarter';
  return 'eighth';
}

export function isHollowNotehead(dur: SheetNoteDuration): boolean {
  return dur === 'whole' || dur === 'dotted-half' || dur === 'half';
}

export function hasStem(dur: SheetNoteDuration): boolean {
  return dur !== 'whole';
}

export function hasDot(dur: SheetNoteDuration): boolean {
  return dur === 'dotted-half' || dur === 'dotted-quarter';
}

export function hasFlag(dur: SheetNoteDuration): boolean {
  return dur === 'eighth';
}

export function songNotesToSheetEvents(
  notes: readonly SheetSongNoteInput[],
  beatsPerMeasure = 4
): SheetEvent[] {
  if (!notes.length) return [];
  const sorted = [...notes].sort((a, b) => a.startBeat - b.startBeat || a.midi - b.midi);
  const events: SheetEvent[] = [];

  for (const note of sorted) {
    const prev = events[events.length - 1];
    if (prev && Math.abs(note.startBeat - prev.startBeat) < 0.04) {
      if (!prev.midis.includes(note.midi)) prev.midis.push(note.midi);
      const hand = note.hand ?? (note.midi >= 60 ? 'right' : 'left');
      if (hand === 'left') {
        if (!prev.leftMidis.includes(note.midi)) prev.leftMidis.push(note.midi);
      } else {
        if (!prev.rightMidis.includes(note.midi)) prev.rightMidis.push(note.midi);
      }
      if (typeof note.finger === 'number') {
        prev.fingers = prev.fingers ? [...prev.fingers, note.finger] : [note.finger];
      }
      prev.durBeats = Math.min(prev.durBeats, Math.max(0.5, note.durBeats));
      prev.duration = noteDurationKind(prev.durBeats);
    } else {
      const startBeat = Math.max(0, note.startBeat);
      const durBeats = Math.max(0.5, note.durBeats);
      const hand = note.hand ?? (note.midi >= 60 ? 'right' : 'left');
      const measureIndex = Math.floor((startBeat + 0.01) / beatsPerMeasure);
      const beatInMeasure = Math.max(0, Number((startBeat - measureIndex * beatsPerMeasure).toFixed(3)));
      events.push({
        id: `ev-${events.length}`,
        startBeat,
        durBeats,
        duration: noteDurationKind(durBeats),
        measureIndex,
        beatInMeasure,
        midis: [note.midi],
        rightMidis: hand === 'right' ? [note.midi] : [],
        leftMidis: hand === 'left' ? [note.midi] : [],
        fingers: typeof note.finger === 'number' ? [note.finger] : undefined,
      });
    }
  }

  for (const ev of events) {
    ev.midis.sort((a, b) => a - b);
    ev.rightMidis.sort((a, b) => a - b);
    ev.leftMidis.sort((a, b) => a - b);
  }
  return events;
}

export function lessonStepsToSheetEvents(
  steps: ReadonlyArray<{
    id: string;
    targetMidis: number[];
    hand?: 'right' | 'left' | 'both';
    durBeats?: number;
  }>,
  beatsPerMeasure = 4
): SheetEvent[] {
  let cursorBeat = 0;
  const events: SheetEvent[] = [];
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    const durBeats = Math.max(0.5, s.durBeats ?? 1);
    const midis = [...s.targetMidis].sort((a, b) => a - b);
    const rightMidis: number[] = [];
    const leftMidis: number[] = [];
    for (const m of midis) {
      if (s.hand === 'left') leftMidis.push(m);
      else if (s.hand === 'right') rightMidis.push(m);
      else if (m < 60) leftMidis.push(m);
      else rightMidis.push(m);
    }
    const measureIndex = Math.floor((cursorBeat + 0.01) / beatsPerMeasure);
    const beatInMeasure = Math.max(0, Number((cursorBeat - measureIndex * beatsPerMeasure).toFixed(3)));
    events.push({
      id: s.id || `step-${i}`,
      startBeat: cursorBeat,
      durBeats,
      duration: noteDurationKind(durBeats),
      measureIndex,
      beatInMeasure,
      midis,
      rightMidis,
      leftMidis,
    });
    cursorBeat += durBeats;
  }
  return events;
}

function createPrng(seed?: number): () => number {
  if (typeof seed !== 'number') return () => Math.random();
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDiatonicScaleRange(keySig: SheetKeySig, minMidi: number, maxMidi: number): number[] {
  const pcs = new Set(KEY_SIGNATURE_INFO[keySig].scalePcs);
  const res: number[] = [];
  for (let m = minMidi; m <= maxMidi; m++) {
    if (pcs.has(normPc(m))) res.push(m);
  }
  return res;
}

export function generateSightPhrase(config: SightPhraseConfig = {}): {
  events: SheetEvent[];
  beatsPerMeasure: 3 | 4;
  keySig: SheetKeySig;
  clef: 'treble' | 'bass' | 'both';
} {
  const bars = Math.max(1, Math.min(8, config.bars ?? 4));
  const beatsPerMeasure: 3 | 4 = config.beatsPerMeasure ?? 4;
  const clef = config.clef ?? 'treble';
  const keySig: SheetKeySig = config.keySig ?? 0;
  const difficulty = config.difficulty ?? 1;
  const rand = createPrng(config.seed);

  const trebleRange: [number, number] =
    difficulty === 1 ? [60, 67] : difficulty === 2 ? [60, 72] : [57, 76];
  const bassRange: [number, number] =
    difficulty === 1 ? [48, 55] : difficulty === 2 ? [45, 57] : [43, 60];

  const trebleScale = buildDiatonicScaleRange(keySig, trebleRange[0], trebleRange[1]);
  const bassScale = buildDiatonicScaleRange(keySig, bassRange[0], bassRange[1]);
  const weakSet = new Set(config.weakMidis ?? []);
  const trebleWeakIdxs = trebleScale
    .map((m, i) => (weakSet.has(m) ? i : -1))
    .filter((i) => i >= 0);
  const bassWeakIdxs = bassScale
    .map((m, i) => (weakSet.has(m) ? i : -1))
    .filter((i) => i >= 0);

  let trebleIdx = 0;
  let bassIdx = Math.min(bassScale.length - 1, Math.max(0, bassScale.length - 4));
  const maxLeap = difficulty === 1 ? 1 : difficulty === 2 ? 2 : 3;

  const pickNextIndex = (curr: number, len: number, weakIdxs: number[]): number => {
    if (len <= 1) return 0;
    if (weakIdxs.length > 0 && rand() < 0.42) {
      const nearby = weakIdxs.filter((idx) => Math.abs(idx - curr) <= maxLeap + 2);
      const pool = nearby.length ? nearby : weakIdxs;
      return pool[Math.floor(rand() * pool.length)];
    }
    const delta = Math.floor(rand() * (maxLeap * 2 + 1)) - maxLeap;
    const next = Math.max(0, Math.min(len - 1, curr + delta));
    return next;
  };

  const events: SheetEvent[] = [];
  let cursorBeat = 0;

  for (let bar = 0; bar < bars; bar++) {
    let remaining: number = beatsPerMeasure;
    while (remaining > 0.01) {
      // Choose rhythmic duration fitting inside `remaining`
      let dur = 1;
      const isLastBarLastBeat = bar === bars - 1 && remaining <= 2.01;
      if (isLastBarLastBeat && remaining >= 2) {
        dur = remaining >= 3 ? remaining : 2;
      } else if (difficulty === 1) {
        dur = remaining >= 2 && rand() < 0.25 ? 2 : 1;
      } else if (difficulty === 2) {
        const roll = rand();
        if (remaining >= 3 && roll < 0.16) dur = 3;
        else if (remaining >= 2 && roll < 0.35) dur = 2;
        else dur = 1;
      } else {
        // Difficulty 3: includes eighth pairs (0.5 + 0.5) on whole beat boundaries
        const roll = rand();
        if (remaining >= 2 && roll < 0.18) dur = 2;
        else if (remaining >= 1 && Math.abs(remaining % 1) < 0.01 && roll > 0.68) dur = 0.5;
        else dur = 1;
      }

      const emitCount = dur === 0.5 ? 2 : 1;
      for (let sub = 0; sub < emitCount; sub++) {
        // Last note of phrase resolves cleanly to tonic if available
        const isFinalEvent = bar === bars - 1 && remaining - dur <= 0.01;
        const rightMidis: number[] = [];
        const leftMidis: number[] = [];

        if (clef === 'treble') {
          trebleIdx = isFinalEvent ? 0 : pickNextIndex(trebleIdx, trebleScale.length, trebleWeakIdxs);
          rightMidis.push(trebleScale[trebleIdx]);
        } else if (clef === 'bass') {
          bassIdx = isFinalEvent ? 0 : pickNextIndex(bassIdx, bassScale.length, bassWeakIdxs);
          leftMidis.push(bassScale[bassIdx]);
        } else {
          // Grand staff ('both'): alternate hands on phrases or play root bass on beat 1 of a bar
          const isBarDownbeat = Math.abs(remaining - beatsPerMeasure) < 0.01;
          if (difficulty >= 2 && isBarDownbeat) {
            trebleIdx = isFinalEvent ? 0 : pickNextIndex(trebleIdx, trebleScale.length, trebleWeakIdxs);
            bassIdx = isFinalEvent ? 0 : pickNextIndex(bassIdx, bassScale.length, bassWeakIdxs);
            rightMidis.push(trebleScale[trebleIdx]);
            leftMidis.push(bassScale[bassIdx]);
          } else if ((bar % 2 === 0 && !isFinalEvent) || difficulty === 3) {
            trebleIdx = isFinalEvent ? 0 : pickNextIndex(trebleIdx, trebleScale.length, trebleWeakIdxs);
            rightMidis.push(trebleScale[trebleIdx]);
          } else {
            bassIdx = isFinalEvent ? 0 : pickNextIndex(bassIdx, bassScale.length, bassWeakIdxs);
            leftMidis.push(bassScale[bassIdx]);
          }
        }

        const midis = [...leftMidis, ...rightMidis].sort((a, b) => a - b);
        const measureIndex = Math.floor((cursorBeat + 0.01) / beatsPerMeasure);
        const beatInMeasure = Math.max(0, Number((cursorBeat - measureIndex * beatsPerMeasure).toFixed(3)));
        events.push({
          id: `sight-${events.length}`,
          startBeat: cursorBeat,
          durBeats: dur,
          duration: noteDurationKind(dur),
          measureIndex,
          beatInMeasure,
          midis,
          rightMidis,
          leftMidis,
        });
        cursorBeat += dur;
        remaining = Number((remaining - dur).toFixed(3));
      }
    }
  }

  return { events, beatsPerMeasure, keySig, clef };
}

export type SheetRest = {
  id: string;
  measureIndex: number;
  beatInMeasure: number;
  durBeats: number;
  kind: 'whole' | 'half' | 'quarter' | 'eighth';
};

export function computeMeasureRests(
  events: readonly SheetEvent[],
  beatsPerMeasure: 3 | 4,
  totalMeasuresOverride?: number,
): SheetRest[] {
  const totalMeasures =
    totalMeasuresOverride ??
    Math.max(1, (events[events.length - 1]?.measureIndex ?? 0) + 1);
  const rests: SheetRest[] = [];

  const emitGap = (mIdx: number, start: number, end: number) => {
    let cursor = start;
    if (Math.abs(start) < 0.05 && Math.abs(end - beatsPerMeasure) < 0.05) {
      rests.push({
        id: `rest-${mIdx}-whole`,
        measureIndex: mIdx,
        beatInMeasure: beatsPerMeasure / 2 - 0.25,
        durBeats: beatsPerMeasure,
        kind: 'whole',
      });
      return;
    }
    const sizes: Array<{ d: number; kind: SheetRest['kind'] }> = [
      { d: 2, kind: 'half' },
      { d: 1, kind: 'quarter' },
      { d: 0.5, kind: 'eighth' },
    ];
    let guard = 0;
    while (end - cursor >= 0.45 && guard++ < 12) {
      const rem = end - cursor;
      const pick = sizes.find((s) => {
        if (rem + 0.04 < s.d) return false;
        // Do not bridge half-rest cleanly across an odd beat boundary unless half-aligned
        if (s.d === 2 && Math.abs(cursor % 1) > 0.05) return false;
        return true;
      });
      if (!pick) break;
      rests.push({
        id: `rest-${mIdx}-${rests.length}`,
        measureIndex: mIdx,
        beatInMeasure: Number(cursor.toFixed(3)),
        durBeats: pick.d,
        kind: pick.kind,
      });
      cursor += pick.d;
    }
  };

  for (let m = 0; m < totalMeasures; m++) {
    const inBar = events
      .filter((e) => e.measureIndex === m)
      .sort((a, b) => a.beatInMeasure - b.beatInMeasure);
    let cursor = 0;
    for (const ev of inBar) {
      if (ev.beatInMeasure - cursor >= 0.45) {
        emitGap(m, cursor, ev.beatInMeasure);
      }
      cursor = Math.max(cursor, ev.beatInMeasure + ev.durBeats);
    }
    if (beatsPerMeasure - cursor >= 0.45) {
      emitGap(m, cursor, beatsPerMeasure);
    }
  }

  return rests;
}

export type EighthBeamGroup = {
  staff: 'treble' | 'bass';
  indices: number[];
};

export function computeEighthBeams(
  events: readonly SheetEvent[],
  clef: 'treble' | 'bass' | 'both',
): EighthBeamGroup[] {
  const groups: EighthBeamGroup[] = [];
  const checkStaff = (staff: 'treble' | 'bass') => {
    const getNotes = (ev: SheetEvent) =>
      clef === 'treble'
        ? staff === 'treble'
          ? ev.midis
          : []
        : clef === 'bass'
        ? staff === 'bass'
          ? ev.midis
          : []
        : staff === 'treble'
        ? ev.rightMidis
        : ev.leftMidis;

    for (let i = 0; i < events.length - 1; i++) {
      const a = events[i];
      const b = events[i + 1];
      if (
        a.duration === 'eighth' &&
        b.duration === 'eighth' &&
        a.measureIndex === b.measureIndex &&
        Math.floor(a.beatInMeasure + 0.01) === Math.floor(b.beatInMeasure + 0.01) &&
        getNotes(a).length > 0 &&
        getNotes(b).length > 0
      ) {
        groups.push({ staff, indices: [i, i + 1] });
        i++; // disjoint pairs per beat
      }
    }
  };

  if (clef !== 'bass') checkStaff('treble');
  if (clef !== 'treble') checkStaff('bass');
  return groups;
}
