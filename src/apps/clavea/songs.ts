/**
 * Clavea Studio – 12 Curated Piano & Producer Repertoire Songs (Beginner -> Intermediate -> Advanced).
 * Every song includes separate right/left hand notes, beat timings, BPM, key signature, and finger hints.
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */

export type SongLevel = 'beginner' | 'intermediate' | 'advanced';

export type SongNote = {
  midi: number;
  startBeat: number;
  durBeats: number;
  hand: 'right' | 'left';
  finger?: 1 | 2 | 3 | 4 | 5;
};

export type ClaveaSong = {
  id: string;
  title: string;
  composer: string;
  level: SongLevel;
  bpm: number;
  keyPc: number;
  timeSig: '4/4' | '3/4';
  description: string;
  notes: SongNote[];
};

function rh(midi: number, startBeat: number, durBeats = 1, finger?: 1 | 2 | 3 | 4 | 5): SongNote {
  return { midi, startBeat, durBeats, hand: 'right', ...(finger ? { finger } : {}) };
}

function lh(midi: number, startBeat: number, durBeats = 2, finger?: 1 | 2 | 3 | 4 | 5): SongNote {
  return { midi, startBeat, durBeats, hand: 'left', ...(finger ? { finger } : {}) };
}

function chordLeft(midis: number[], startBeat: number, durBeats = 2): SongNote[] {
  return midis.map((m) => lh(m, startBeat, durBeats));
}

export const CLAVEA_SONGS: ClaveaSong[] = [
  // ==================== BEGINNER (4) ====================
  {
    id: 'ode-to-joy',
    title: 'Ode an die Freude',
    composer: 'L. v. Beethoven (Arr. Clavea)',
    level: 'beginner',
    bpm: 100,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Perfekt für deine ersten beiden Hände zusammen: ruhige 5-Finger-Lage rechts und Grundbässe links.',
    notes: [
      rh(64, 0, 1, 3), rh(64, 1, 1, 3), rh(65, 2, 1, 4), rh(67, 3, 1, 5), lh(48, 0, 4, 5),
      rh(67, 4, 1, 5), rh(65, 5, 1, 4), rh(64, 6, 1, 3), rh(62, 7, 1, 2), lh(43, 4, 4, 5),
      rh(60, 8, 1, 1), rh(60, 9, 1, 1), rh(62, 10, 1, 2), rh(64, 11, 1, 3), lh(48, 8, 4, 5),
      rh(64, 12, 1.5, 3), rh(62, 13.5, 0.5, 2), rh(62, 14, 2, 2), lh(43, 12, 4, 5),
      rh(64, 16, 1, 3), rh(64, 17, 1, 3), rh(65, 18, 1, 4), rh(67, 19, 1, 5), lh(48, 16, 4, 5),
      rh(67, 20, 1, 5), rh(65, 21, 1, 4), rh(64, 22, 1, 3), rh(62, 23, 1, 2), lh(43, 20, 4, 5),
      rh(60, 24, 1, 1), rh(60, 25, 1, 1), rh(62, 26, 1, 2), rh(64, 27, 1, 3), lh(48, 24, 2, 5), lh(41, 26, 2, 1),
      rh(62, 28, 1.5, 2), rh(60, 29.5, 0.5, 1), rh(60, 30, 2, 1), lh(43, 28, 2, 5), lh(48, 30, 2, 1),
    ],
  },
  {
    id: 'c-major-etude',
    title: '5-Finger-Etüde in C-Dur',
    composer: 'Clavea Studio',
    level: 'beginner',
    bpm: 92,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Saubere Fingerunabhängigkeit von Daumen (1) bis kleiner Finger (5) im Wechsel mit gebrochenen Bässen.',
    notes: [
      rh(60, 0, 1, 1), rh(62, 1, 1, 2), rh(64, 2, 1, 3), rh(65, 3, 1, 4), lh(48, 0, 2, 5), lh(55, 2, 2, 1),
      rh(67, 4, 1, 5), rh(65, 5, 1, 4), rh(64, 6, 1, 3), rh(62, 7, 1, 2), lh(53, 4, 2, 2), lh(55, 6, 2, 1),
      rh(60, 8, 1, 1), rh(64, 9, 1, 3), rh(67, 10, 1, 5), rh(64, 11, 1, 3), lh(48, 8, 2, 5), lh(52, 10, 2, 3),
      rh(62, 12, 1, 2), rh(65, 13, 1, 4), rh(64, 14, 1, 3), rh(60, 15, 1, 1), lh(43, 12, 2, 5), lh(48, 14, 2, 1),
    ],
  },
  {
    id: 'pop-four-chords',
    title: 'Pop-Ballade (I – V – vi – IV)',
    composer: 'Modern Songwriting',
    level: 'beginner',
    bpm: 84,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Die berühmteste Akkordfolge der Pop-Musik (C – G – Am – F) mit gesungener Top-Note rechts.',
    notes: [
      ...chordLeft([48, 55], 0, 4), rh(64, 0, 1, 1), rh(67, 1, 1, 3), rh(72, 2, 1, 5), rh(67, 3, 1, 3),
      ...chordLeft([43, 55], 4, 4), rh(62, 4, 1, 1), rh(67, 5, 1, 3), rh(71, 6, 1, 5), rh(67, 7, 1, 3),
      ...chordLeft([45, 52], 8, 4), rh(60, 8, 1, 1), rh(64, 9, 1, 2), rh(69, 10, 1, 5), rh(64, 11, 1, 2),
      ...chordLeft([41, 48], 12, 4), rh(60, 12, 1, 1), rh(65, 13, 1, 3), rh(69, 14, 2, 5),
      ...chordLeft([48, 52, 55], 16, 4), rh(67, 16, 1, 3), rh(64, 17, 1, 2), rh(60, 18, 2, 1),
    ],
  },
  {
    id: 'canon-pattern',
    title: 'Kanon-Progression (Pachelbel-Stil)',
    composer: 'Johann Pachelbel (Arr.)',
    level: 'beginner',
    bpm: 78,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Fließender Bassabstieg mit sanften Umkehrungen — ideal für ruhiges Legato-Spiel.',
    notes: [
      lh(48, 0, 2, 1), lh(43, 2, 2, 5), rh(76, 0, 2, 5), rh(74, 2, 2, 4),
      lh(45, 4, 2, 2), lh(40, 6, 2, 5), rh(72, 4, 2, 3), rh(71, 6, 2, 2),
      lh(41, 8, 2, 4), lh(36, 10, 2, 5), rh(69, 8, 2, 3), rh(67, 10, 2, 1),
      lh(41, 12, 2, 4), lh(43, 14, 2, 3), rh(69, 12, 2, 2), rh(71, 14, 2, 4),
      lh(48, 16, 4, 1), rh(72, 16, 4, 5),
    ],
  },

  // ==================== INTERMEDIATE (4) ====================
  {
    id: 'fur-elise-theme',
    title: 'Für Elise (Hauptthema)',
    composer: 'Ludwig van Beethoven',
    level: 'intermediate',
    bpm: 112,
    keyPc: 9,
    timeSig: '3/4',
    description: 'Der Klassiker schlechthin: wechselnde 16tel-Bewegung zwischen rechter und linker Hand.',
    notes: [
      rh(76, 0, 0.5, 5), rh(75, 0.5, 0.5, 4),
      rh(76, 1, 0.5, 5), rh(75, 1.5, 0.5, 4), rh(76, 2, 0.5, 5), rh(71, 2.5, 0.5, 2), rh(74, 3, 0.5, 4), rh(72, 3.5, 0.5, 3),
      rh(69, 4, 1, 1), lh(45, 4, 0.5, 5), lh(52, 4.5, 0.5, 2), lh(57, 5, 1, 1),
      rh(60, 5.5, 0.5, 1), rh(64, 6, 0.5, 2), rh(69, 6.5, 0.5, 4),
      rh(71, 7, 1, 5), lh(40, 7, 0.5, 5), lh(52, 7.5, 0.5, 2), lh(56, 8, 1, 1),
      rh(64, 8.5, 0.5, 1), rh(68, 9, 0.5, 2), rh(71, 9.5, 0.5, 4),
      rh(72, 10, 1.5, 5), lh(45, 10, 0.5, 5), lh(52, 10.5, 0.5, 2), lh(57, 11, 1, 1),
      rh(64, 11.5, 0.5, 1), rh(76, 12, 0.5, 5), rh(75, 12.5, 0.5, 4),
      rh(76, 13, 0.5, 5), rh(75, 13.5, 0.5, 4), rh(76, 14, 0.5, 5), rh(71, 14.5, 0.5, 2), rh(74, 15, 0.5, 4), rh(72, 15.5, 0.5, 3),
      rh(69, 16, 2, 1), lh(45, 16, 2, 5),
    ],
  },
  {
    id: 'moonlight-motif',
    title: 'Mondscheinsonate (1. Satz Motiv)',
    composer: 'L. v. Beethoven (C-Moll Adaption)',
    level: 'intermediate',
    bpm: 64,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Schwebende Triolen-Arpeggien über getragenen Oktav-Bässen — Training für Gleichmäßigkeit und Sustain-Pedal.',
    notes: [
      ...chordLeft([36, 48], 0, 4),
      rh(55, 0, 0.5, 1), rh(60, 0.5, 0.5, 2), rh(63, 1, 0.5, 4), rh(55, 1.5, 0.5, 1), rh(60, 2, 0.5, 2), rh(63, 2.5, 0.5, 4), rh(55, 3, 0.5, 1), rh(60, 3.5, 0.5, 2),
      ...chordLeft([35, 47], 4, 4),
      rh(55, 4, 0.5, 1), rh(60, 4.5, 0.5, 2), rh(63, 5, 0.5, 4), rh(55, 5.5, 0.5, 1), rh(60, 6, 0.5, 2), rh(63, 6.5, 0.5, 4), rh(55, 7, 0.5, 1), rh(60, 7.5, 0.5, 2),
      ...chordLeft([32, 44], 8, 4),
      rh(56, 8, 0.5, 1), rh(60, 8.5, 0.5, 2), rh(63, 9, 0.5, 4), rh(67, 9.5, 1.5, 5),
      ...chordLeft([31, 43], 12, 4),
      rh(55, 12, 0.5, 1), rh(59, 12.5, 0.5, 2), rh(62, 13, 0.5, 4), rh(60, 14, 2, 3),
    ],
  },
  {
    id: 'gymnopedie-study',
    title: 'Gymnopédie Nr. 1 (Studie)',
    composer: 'Erik Satie (Arr. C/G-Maj7)',
    level: 'intermediate',
    bpm: 76,
    keyPc: 7,
    timeSig: '3/4',
    description: 'Schwebende Major-7-Harmonik im 3/4-Takt: Bass auf Schlag 1, warmer Akkord auf Schlag 2 & 3.',
    notes: [
      lh(43, 0, 3, 5), ...chordLeft([54, 59, 62], 1, 2),
      lh(38, 3, 3, 5), ...chordLeft([54, 57, 62], 4, 2),
      lh(43, 6, 3, 5), ...chordLeft([54, 59, 62], 7, 2), rh(78, 7, 1, 4), rh(81, 8, 1, 5),
      lh(38, 9, 3, 5), ...chordLeft([54, 57, 62], 10, 2), rh(79, 9, 1, 4), rh(78, 10, 1, 3), rh(73, 11, 1, 2),
      lh(43, 12, 3, 5), rh(71, 12, 1, 1), rh(73, 13, 1, 2), rh(74, 14, 1, 3),
      lh(38, 15, 3, 5), rh(69, 15, 3, 1),
    ],
  },
  {
    id: 'blues-c-groove',
    title: '12-Takt C-Blues (Walking + Riff)',
    composer: 'Clavea Blues Lab',
    level: 'intermediate',
    bpm: 104,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Klassischer Shuffle-Blues über C7 – F7 – G7 mit linker Walking-Linie und Blues-Skalen-Riffs.',
    notes: [
      lh(36, 0, 1), lh(40, 1, 1), lh(43, 2, 1), lh(46, 3, 1), rh(67, 0, 1, 3), rh(70, 1.5, 0.5, 4), rh(72, 2, 2, 5),
      lh(41, 4, 1), lh(45, 5, 1), lh(48, 6, 1), lh(51, 7, 1), rh(65, 4, 1, 2), rh(63, 5.5, 0.5, 1), rh(65, 6, 2, 2),
      lh(43, 8, 1), lh(47, 9, 1), lh(50, 10, 1), lh(46, 11, 1), rh(70, 8, 1, 4), rh(67, 9.5, 0.5, 3), rh(66, 10, 1, 2), rh(65, 11, 1, 1),
      lh(36, 12, 4), rh(63, 12, 0.5, 1), rh(64, 12.5, 1.5, 2), rh(60, 14, 2, 1),
    ],
  },

  // ==================== ADVANCED (4) ====================
  {
    id: 'lofi-neosoul',
    title: 'Lo-Fi Neo-Soul Chords (ii9 – V13 – Imaj9)',
    composer: 'Clavea Producer Pack',
    level: 'advanced',
    bpm: 84,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Moderne Extended Voicings mit 9ten und 13ten – ideal für Beats, R&B & Neo-Soul.',
    notes: [
      lh(38, 0, 4, 5), ...chordLeft([53, 57, 60, 64], 0, 3.5), rh(76, 1, 1, 4), rh(74, 2.5, 1, 3),
      lh(43, 4, 4, 5), ...chordLeft([53, 59, 64, 69], 4, 3.5), rh(77, 5, 0.5, 4), rh(76, 5.5, 1.5, 3), rh(71, 7, 1, 1),
      lh(36, 8, 4, 5), ...chordLeft([52, 55, 59, 62], 8, 4), rh(74, 8.5, 1.5, 3), rh(76, 10, 2, 4),
      lh(45, 12, 4, 5), ...chordLeft([55, 60, 64, 71], 12, 4), rh(79, 12.5, 1.5, 5), rh(76, 14, 2, 3),
    ],
  },
  {
    id: 'bach-prelude-c',
    title: 'Präludium C-Dur (BWV 846 Ausschnitt)',
    composer: 'Johann Sebastian Bach',
    level: 'advanced',
    bpm: 78,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Gebrochene Harmonik zwischen beiden Händen: C – Dm7/C – G7/H – C.',
    notes: [
      // Takt 1: C
      lh(60, 0, 2, 2), lh(64, 0.5, 1.5, 1), rh(67, 1, 0.5, 1), rh(72, 1.5, 0.5, 3), rh(76, 2, 0.5, 5), rh(67, 2.5, 0.5, 1), rh(72, 3, 0.5, 3), rh(76, 3.5, 0.5, 5),
      // Takt 2: Dm7/C
      lh(60, 4, 2, 3), lh(62, 4.5, 1.5, 2), rh(69, 5, 0.5, 2), rh(74, 5.5, 0.5, 4), rh(77, 6, 0.5, 5), rh(69, 6.5, 0.5, 2), rh(74, 7, 0.5, 4), rh(77, 7.5, 0.5, 5),
      // Takt 3: G7/H
      lh(59, 8, 2, 3), lh(62, 8.5, 1.5, 2), rh(67, 9, 0.5, 1), rh(74, 9.5, 0.5, 4), rh(77, 10, 0.5, 5), rh(67, 10.5, 0.5, 1), rh(74, 11, 0.5, 4), rh(77, 11.5, 0.5, 5),
      // Takt 4: C
      lh(60, 12, 4, 2), lh(64, 12.5, 3.5, 1), rh(67, 13, 0.5, 1), rh(72, 13.5, 0.5, 3), rh(76, 14, 2, 5),
    ],
  },
  {
    id: 'turkish-march-motif',
    title: 'Rondo Alla Turca (Motiv)',
    composer: 'W. A. Mozart',
    level: 'advanced',
    bpm: 124,
    keyPc: 9,
    timeSig: '4/4',
    description: 'Flinke Finger-Artikulation rechts über präzisen Staccato-Akkorden links in a-Moll.',
    notes: [
      rh(71, 0, 0.5, 3), rh(69, 0.5, 0.5, 2), rh(68, 1, 0.5, 1), rh(69, 1.5, 0.5, 2),
      rh(72, 2, 1.5, 4), lh(45, 2, 0.5), lh(52, 2.5, 0.5), lh(57, 3, 0.5),
      rh(74, 4, 0.5, 3), rh(72, 4.5, 0.5, 2), rh(71, 5, 0.5, 1), rh(72, 5.5, 0.5, 2),
      rh(76, 6, 1.5, 5), lh(45, 6, 0.5), lh(52, 6.5, 0.5), lh(57, 7, 0.5),
      rh(77, 8, 0.5, 3), rh(76, 8.5, 0.5, 2), rh(75, 9, 0.5, 1), rh(76, 9.5, 0.5, 2),
      rh(83, 10, 0.5, 5), rh(81, 10.5, 0.5, 4), rh(80, 11, 0.5, 3), rh(81, 11.5, 0.5, 4),
      rh(84, 12, 2, 5), lh(45, 12, 2),
    ],
  },
  {
    id: 'jazz-autumn-251',
    title: 'Jazz II–V–I (Shell-Voicings + Solo)',
    composer: 'Clavea Jazz Lab',
    level: 'advanced',
    bpm: 114,
    keyPc: 0,
    timeSig: '4/4',
    description: 'Authentische Jazz-Stimmführung: Linke Hand greift Terz + Septime (Shells), rechts swingt die Melodie.',
    notes: [
      // Dm7
      lh(48, 0, 3.5), lh(53, 0, 3.5), rh(72, 0, 1, 4), rh(69, 1, 1, 2), rh(65, 2, 1, 1), rh(69, 3, 1, 2),
      // G7
      lh(47, 4, 3.5), lh(53, 4, 3.5), rh(71, 4, 1, 3), rh(74, 5, 1, 5), rh(72, 6, 1, 4), rh(67, 7, 1, 2),
      // Cmaj7
      lh(48, 8, 4), lh(52, 8, 4), lh(59, 8, 4), rh(76, 8, 2, 5), rh(74, 10, 1, 4), rh(72, 11, 1, 3),
    ],
  },
];
