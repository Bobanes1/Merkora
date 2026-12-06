/**
 * Clavea Studio – 5-Stage Piano & Music Theory Curriculum (20 Interactive Lessons):
 * From finding Middle C and proper fingering to hand independence, voice leading,
 * jazz voicings, and producer modal interchange.
 * Pure & Node-safe – tested in scripts/test-srs.mts.
 */

export type CurriculumStage = {
  id: number;
  title: string;
  subtitle: string;
};

export type LessonStep = {
  id: string;
  prompt: string;
  tip: string;
  mode: 'single' | 'chord';
  targetMidis: number[]; // single: exact note, chord: all notes must be held together
  hand?: 'right' | 'left' | 'both';
  fingerHint?: string;
  showStaff?: boolean;
  durBeats?: number;
  hideNoteNames?: boolean;
  hideKeyHints?: boolean;
};

export type CurriculumLesson = {
  id: string;
  stage: number;
  title: string;
  focus: string;
  summary: string;
  sheetLesson?: boolean;
  clef?: 'treble' | 'bass' | 'both';
  keySig?: 0 | 1 | 2 | -1 | -2;
  beatsPerMeasure?: 3 | 4;
  steps: LessonStep[];
};

export const CURRICULUM_STAGES: CurriculumStage[] = [
  { id: 1, title: '1. Grundlagen & Orientierung', subtitle: 'Schwarze Zwillings-Gruppen, mittleres C & 5-Finger-Lage' },
  { id: 2, title: '2. Notenlesen & Rhythmus', subtitle: 'Violin- & Bassschlüssel sicher lesen, Halbtöne & Dynamik' },
  { id: 3, title: '3. Akkorde & Stimmführung', subtitle: 'Dur/Moll-Dreiklänge, Umkehrungen & Smooth Voice Leading' },
  { id: 4, title: '4. Beidhändigkeit & Stil', subtitle: 'Links begleiten, rechts führen, Sus/Add9 & Sustain-Pedal' },
  { id: 5, title: '5. Jazz, Improvisation & Producer', subtitle: 'Maj7/Dom7, Shell-Voicings, Blues & Modal Interchange' },
];

export const CURRICULUM_LESSONS: CurriculumLesson[] = [
  // ---- STAGE 1 ----
  {
    id: 'l-1-find-c',
    stage: 1,
    title: 'Das mittlere C4 finden',
    focus: 'Orientierung ohne Etiketten',
    summary: 'Jedes C liegt direkt links neben der 2er-Gruppe schwarzer Tasten. Finde C4, C5 und C3.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [60], prompt: 'Spiele das mittlere C (C4)', tip: 'Suche in der Mitte des Keyboards die 2 schwarzen Zwillinge – die weiße Taste links davon ist C4.', fingerHint: 'Daumen (1) rechts' },
      { id: 's2', mode: 'single', targetMidis: [72], prompt: 'Springe eine Oktave höher zum C5', tip: 'Eine Gruppe von 12 Tasten höher, wieder links neben den 2 schwarzen Tasten.', fingerHint: 'Finger 1 oder 5' },
      { id: 's3', mode: 'single', targetMidis: [48], prompt: 'Finde nun das tiefe C3 für die linke Hand', tip: 'Eine Oktave unter C4, links der 2er-Gruppe.', fingerHint: 'Kleiner Finger (5) links' },
    ],
  },
  {
    id: 'l-1-five-rh',
    stage: 1,
    title: '5-Finger-Lage Rechts (C4–G4)',
    focus: 'Fingersatz 1–2–3–4–5',
    summary: 'Jeder Finger der rechten Hand bekommt eine eigene Taste: Daumen auf C4, kleiner Finger auf G4.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [60], prompt: 'Finger 1 (Daumen): C4', tip: 'Entspannte Handhaltung wie um einen kleinen Ball.', fingerHint: '1' },
      { id: 's2', mode: 'single', targetMidis: [62], prompt: 'Finger 2 (Zeigefinger): D4', tip: 'Zwischen den beiden schwarzen Zwillings-Tasten.', fingerHint: '2' },
      { id: 's3', mode: 'single', targetMidis: [64], prompt: 'Finger 3 (Mittelfinger): E4', tip: 'Direkt rechts neben dem 2er-Paar.', fingerHint: '3' },
      { id: 's4', mode: 'single', targetMidis: [65], prompt: 'Finger 4 (Ringfinger): F4', tip: 'Links neben der 3er-Gruppe schwarzer Tasten.', fingerHint: '4' },
      { id: 's5', mode: 'single', targetMidis: [67], prompt: 'Finger 5 (Kleiner Finger): G4', tip: 'Taste sauber von oben drücken.', fingerHint: '5' },
    ],
  },
  {
    id: 'l-1-five-lh',
    stage: 1,
    title: '5-Finger-Lage Links (C3–G3)',
    focus: 'Spiegelbildliche Handhaltung',
    summary: 'Bei der linken Hand liegt der kleine Finger (5) auf C3 und der Daumen (1) auf G3.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [48], prompt: 'Linker kleiner Finger (5): C3', tip: 'Handgelenk locker halten.', fingerHint: '5 (LH)' },
      { id: 's2', mode: 'single', targetMidis: [52], prompt: 'Linker Mittelfinger (3): E3', tip: 'Zwei weiße Tasten höher.', fingerHint: '3 (LH)' },
      { id: 's3', mode: 'single', targetMidis: [55], prompt: 'Linker Daumen (1): G3', tip: 'Bildet die Quinte zu C3.', fingerHint: '1 (LH)' },
    ],
  },
  {
    id: 'l-1-c-chord-arpeggio',
    stage: 1,
    title: 'Erster C-Dur-Griff (1–3–5)',
    focus: 'Tastenabstand fühlen',
    summary: 'Die Finger 1, 3 und 5 auf C–E–G bilden gemeinsam den warmen C-Dur-Dreiklang.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [60], prompt: 'Spiele den Grundton C4', tip: 'Daumen (1)', fingerHint: '1' },
      { id: 's2', mode: 'single', targetMidis: [64], prompt: 'Spiele die Terz E4', tip: 'Mittelfinger (3)', fingerHint: '3' },
      { id: 's3', mode: 'single', targetMidis: [67], prompt: 'Spiele die Quinte G4', tip: 'Kleiner Finger (5)', fingerHint: '5' },
      { id: 's4', mode: 'chord', targetMidis: [60, 64, 67], prompt: 'Drücke jetzt C4 + E4 + G4 gleichzeitig!', tip: 'Alle drei Finger fallen gemeinsam wie ein Griff auf die Tasten.', fingerHint: '1–3–5' },
    ],
  },

  // ---- STAGE 2 ----
  {
    id: 'l-2-treble-read',
    stage: 2,
    title: 'Violinschlüssel sicher lesen',
    focus: 'Notenlinien C4 bis A4',
    summary: 'Lies die Note im oberen System und spiele sie blind auf deinem Keyboard.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [64], prompt: 'Spiele die angezeigte Note auf der 1. Linie (E4)', tip: 'Unterste Linie des Violinschlüssels = E4.', showStaff: true },
      { id: 's2', mode: 'single', targetMidis: [67], prompt: 'Spiele die Note auf der 2. Linie (G4)', tip: 'Der Bauch des Violinschlüssels kreist um diese Linie: G4!', showStaff: true },
      { id: 's3', mode: 'single', targetMidis: [69], prompt: 'Spiele die Note im 2. Zwischenraum (A4)', tip: 'Einen Schritt über G4 liegt A4 (440 Hz).', showStaff: true },
      { id: 's4', mode: 'single', targetMidis: [60], prompt: 'Spiele das C4 auf der ersten Hilfslinie unten', tip: 'Mittleres C trägt seinen eigenen kleinen Strich.', showStaff: true },
    ],
  },
  {
    id: 'l-2-bass-read',
    stage: 2,
    title: 'Bassschlüssel lesen',
    focus: 'Linke Hand C3 bis F3',
    summary: 'Der Bassschlüssel umschließt mit seinen zwei Punkten die F3-Linie.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [53], prompt: 'Spiele das F3 (4. Linie zwischen den Punkten)', tip: 'Referenzton des Bassschlüssels: F3 unterhalb von C4.', showStaff: true },
      { id: 's2', mode: 'single', targetMidis: [48], prompt: 'Spiele C3 (2. Zwischenraum)', tip: 'Eine Oktave unter C4.', showStaff: true },
      { id: 's3', mode: 'single', targetMidis: [55], prompt: 'Spiele G3 (4. Zwischenraum)', tip: 'Direkt über der F3-Linie.', showStaff: true },
    ],
  },
  {
    id: 'l-2-accidentals',
    stage: 2,
    title: 'Schwarze Tasten: ♯ (Kreuz) & ♭ (Be)',
    focus: 'Halbtonschritte verstehen',
    summary: '♯ erhöht um einen Halbton nach rechts, ♭ erniedrigt um einen Halbton nach links.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [66], prompt: 'Spiele F♯4 (F einen Halbton höher)', tip: 'Linke Taste der 3er-Gruppe schwarzer Tasten.', showStaff: true },
      { id: 's2', mode: 'single', targetMidis: [61], prompt: 'Spiele C♯4 (C einen Halbton höher)', tip: 'Erste schwarze Taste der 2er-Gruppe.', showStaff: true },
      { id: 's3', mode: 'single', targetMidis: [70], prompt: 'Spiele B♭4 / B4 (H einen Halbton tiefer)', tip: 'Rechte Taste der 3er-Gruppe schwarzer Tasten.', showStaff: true },
    ],
  },
  {
    id: 'l-2-octave-jump',
    stage: 2,
    title: 'Oktav-Sicherheit & Tonarten',
    focus: 'D-Dur & F-Dur Vorzeichen',
    summary: 'Trainiere die zwei wichtigsten Grundtonarten jenseits von C-Dur: G-Dur (F♯) und F-Dur (B♭).',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [67, 71, 74], prompt: 'Greife G-Dur (G4 – H4/B4 – D5)', tip: 'Reine weiße Tasten ab G4.', fingerHint: '1–3–5' },
      { id: 's2', mode: 'chord', targetMidis: [62, 66, 69], prompt: 'Greife D-Dur (D4 – F♯4 – A4)', tip: 'Achte auf die schwarze Taste F♯4 in der Mitte!', fingerHint: '1–3–5' },
      { id: 's3', mode: 'chord', targetMidis: [65, 69, 72], prompt: 'Greife F-Dur (F4 – A4 – C5)', tip: 'Ideal als IV. Stufe in C-Dur.' },
    ],
  },
  {
    id: 'l-2-treble-lines',
    stage: 2,
    title: 'Violinschlüssel: Die 5 Linien (E–G–H–D–F)',
    focus: 'Liniennoten direkt vom Blatt lesen',
    summary: 'Merksatz von unten nach oben: „Es Geht Hurtig Durch Fleiß“ – spiele die Noten ohne Buchstaben-Hilfe.',
    sheetLesson: true,
    clef: 'treble',
    keySig: 0,
    beatsPerMeasure: 4,
    steps: [
      { id: 's1', mode: 'single', durBeats: 1, targetMidis: [64], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Unterste Linie (Takt 1, Zählzeit 1)', tip: '1. Linie von unten: E4.' },
      { id: 's2', mode: 'single', durBeats: 1, targetMidis: [67], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Zweite Linie (Takt 1, Zählzeit 2)', tip: 'Der Bauch des Violinschlüssels kreist genau um diese Linie!' },
      { id: 's3', mode: 'single', durBeats: 1, targetMidis: [71], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Mittlere Linie (Takt 1, Zählzeit 3)', tip: '3. Linie genau in der Mitte des Systems.' },
      { id: 's4', mode: 'single', durBeats: 1, targetMidis: [74], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Vierte Linie (Takt 1, Zählzeit 4)', tip: 'Eine Linie über der Mitte.' },
      { id: 's5', mode: 'single', durBeats: 1, targetMidis: [77], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Oberste Linie (Takt 2, Zählzeit 1)', tip: '5. Linie ganz oben: F5.' },
      { id: 's6', mode: 'single', durBeats: 1, targetMidis: [71], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Sprung zurück zur Mittellinie', tip: 'Abwärts zur 3. Linie.' },
      { id: 's7', mode: 'single', durBeats: 2, targetMidis: [64], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Schlussnote: Halbe Note auf Linie 1', tip: 'Hohler Notenkopf = 2 Schläge Wert.' },
    ],
  },
  {
    id: 'l-2-rhythm-quarters-halves',
    stage: 2,
    title: 'Notenwerte lesen: Ganze, Halbe & Viertel',
    focus: 'Hohle vs. ausgefüllte Notenköpfe',
    summary: 'Lies Notenhöhe UND Notenwert sicher ab: Ausgefüllt mit Hals (Viertel), hohl mit Hals (Halbe), hohl ohne Hals (Ganze).',
    sheetLesson: true,
    clef: 'treble',
    keySig: 0,
    beatsPerMeasure: 4,
    steps: [
      { id: 's1', mode: 'single', durBeats: 2, targetMidis: [60], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 1 · Halbe Note mit Hilfslinie unter dem System', tip: 'Schloss-C (C4) auf seiner eigenen kleinen Hilfslinie.' },
      { id: 's2', mode: 'single', durBeats: 2, targetMidis: [64], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 1 · Halbe Note auf der 1. Linie', tip: 'Einen Terz-Sprung höher (Linie 1).' },
      { id: 's3', mode: 'single', durBeats: 1, targetMidis: [60], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Viertel auf der Hilfslinie', tip: 'Ausgefüllter Kopf = 1 Schlag.' },
      { id: 's4', mode: 'single', durBeats: 1, targetMidis: [62], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Viertel direkt unter der 1. Linie', tip: 'Einen Schritt über der Hilfslinie.' },
      { id: 's5', mode: 'single', durBeats: 1, targetMidis: [64], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Viertel auf der 1. Linie', tip: 'Schrittweise weiter aufwärts.' },
      { id: 's6', mode: 'single', durBeats: 1, targetMidis: [67], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Viertel auf der 2. Linie', tip: 'Wieder eine Linie übersprungen (Terz).' },
      { id: 's7', mode: 'single', durBeats: 4, targetMidis: [60], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 3 · Ganze Note als Schluss', tip: 'Ohne Notenhals – hält alle 4 Zählzeiten.' },
    ],
  },
  {
    id: 'l-2-melody-blind',
    stage: 2,
    title: 'Vom-Blatt-Melodie in G-Dur (1 ♯ am System)',
    focus: 'Vorzeichen am Notenschlüssel mitdenken',
    summary: 'Das ♯ auf der obersten Linie (F5) gilt für JEDES F im ganzen Stück – auch wenn kein extra ♯ vor der Note steht!',
    sheetLesson: true,
    clef: 'treble',
    keySig: 1,
    beatsPerMeasure: 4,
    steps: [
      { id: 's1', mode: 'single', durBeats: 1, targetMidis: [67], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Auftakt auf der 2. Linie', tip: 'Starte auf G4.' },
      { id: 's2', mode: 'single', durBeats: 1, targetMidis: [69], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Ein Zwischenraum höher', tip: 'Zweiter Zwischenraum von unten.' },
      { id: 's3', mode: 'single', durBeats: 1, targetMidis: [71], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Auf die Mittellinie', tip: 'Schrittweise aufwärts.' },
      { id: 's4', mode: 'single', durBeats: 1, targetMidis: [67], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Zurück zum Grundton', tip: '2. Linie.' },
      { id: 's5', mode: 'single', durBeats: 1, targetMidis: [69], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Ein Schritt aufwärts', tip: 'Zweiter Zwischenraum.' },
      { id: 's6', mode: 'single', durBeats: 1, targetMidis: [66], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Achtung: Vorzeichen-Falle (1. Zwischenraum)!', tip: 'Wegen dem ♯ am Schlüssel wird aus F4 ein F♯4 (schwarze Taste)!' },
      { id: 's7', mode: 'single', durBeats: 2, targetMidis: [67], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Leitton-Auflösung auf der 2. Linie', tip: 'Halbe Note zurück auf den Grundton.' },
    ],
  },
  {
    id: 'l-2-grand-staff-flow',
    stage: 2,
    title: 'Große Partitur: Bass & Violine im Wechsel',
    focus: 'Beide Notensysteme flüssig verbinden',
    summary: 'Lies wie beim echten Klavierspielen beide Systeme gleichzeitig: Bassschlüssel links, Violinschlüssel rechts.',
    sheetLesson: true,
    clef: 'both',
    keySig: 0,
    beatsPerMeasure: 4,
    steps: [
      { id: 's1', mode: 'single', durBeats: 2, targetMidis: [48], hand: 'left', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 1 · Bass: 2. Zwischenraum (Halbe Note)', tip: 'Linke Hand spielt den tiefen Grundton.' },
      { id: 's2', mode: 'single', durBeats: 2, targetMidis: [55], hand: 'left', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 1 · Bass: 4. Zwischenraum (Halbe Note)', tip: 'Linke Hand springt eine Quinte höher.' },
      { id: 's3', mode: 'single', durBeats: 1, targetMidis: [64], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Violine: 1. Linie', tip: 'Jetzt übernimmt die rechte Hand im oberen System.' },
      { id: 's4', mode: 'single', durBeats: 1, targetMidis: [67], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Violine: 2. Linie', tip: 'Einen Terz-Sprung höher.' },
      { id: 's5', mode: 'single', durBeats: 1, targetMidis: [65], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Violine: 1. Zwischenraum', tip: 'Einen Schritt abwärts.' },
      { id: 's6', mode: 'single', durBeats: 1, targetMidis: [62], hand: 'right', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 2 · Violine: direkt unter 1. Linie', tip: 'Gleich unter der ersten Linie.' },
      { id: 's7', mode: 'chord', durBeats: 4, targetMidis: [48, 60, 64], hand: 'both', hideNoteNames: true, hideKeyHints: true, prompt: 'Takt 3 · Schlussakkord über beide Systeme!', tip: 'Bass: 2. Zwischenraum + Violine: Hilfslinie & 1. Linie gleichzeitig.' },
    ],
  },

  // ---- STAGE 3 ----
  {
    id: 'l-3-major-minor',
    stage: 3,
    title: 'Dur vs. Moll in 1 Sekunde',
    focus: 'Die Terz entscheidet die Stimmung',
    summary: 'Große Terz (4 Halbtöne) = strahlend Dur. Kleine Terz (3 Halbtöne) = nachdenklich Moll.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [60, 64, 67], prompt: 'Spiele C-Dur (C–E–G)', tip: '4 Halbtöne + 3 Halbtöne' },
      { id: 's2', mode: 'chord', targetMidis: [60, 63, 67], prompt: 'Senke nur den mittleren Ton um 1 Halbton → C-Moll (C–E♭–G)', tip: 'Mittelfinger wandert von E4 auf E♭4!' },
      { id: 's3', mode: 'chord', targetMidis: [69, 72, 76], prompt: 'Spiele die Parallele a-Moll (A4–C5–E5)', tip: 'Nur weiße Tasten ab A4.' },
    ],
  },
  {
    id: 'l-3-inversions',
    stage: 3,
    title: 'Akkord-Umkehrungen (1. & 2. Umkehrung)',
    focus: 'Gleiche Töne, weicherer Klang',
    summary: 'Statt wild zu springen, schichten Profis den tiefsten Ton einfach eine Oktave nach oben.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [60, 64, 67], prompt: 'C-Dur Grundstellung (C4–E4–G4)', tip: '1–3–5' },
      { id: 's2', mode: 'chord', targetMidis: [64, 67, 72], prompt: 'C-Dur 1. Umkehrung: C wandert hoch → (E4–G4–C5)', tip: 'Fingersatz 1–2–5 fühlt sich super angenehm an.' },
      { id: 's3', mode: 'chord', targetMidis: [67, 72, 76], prompt: 'C-Dur 2. Umkehrung: E wandert hoch → (G4–C5–E5)', tip: 'Perfekt für ruhige Melodielinien.' },
    ],
  },
  {
    id: 'l-3-voice-leading',
    stage: 3,
    title: 'Smooth Voice Leading (C → F → G → C)',
    focus: 'Minimale Fingerwege wie ein Profi',
    summary: 'Spiele die klassische Kadenz C–F–G–C ohne große Sprünge mit der rechten Hand.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [60, 64, 67], prompt: 'Start: C-Dur (C4–E4–G4)', tip: 'C4 bleibt beim nächsten Akkord einfach liegen!' },
      { id: 's2', mode: 'chord', targetMidis: [60, 65, 69], prompt: 'Wechsle minimal zu F/C (C4–F4–A4)', tip: 'E→F und G→A, Daumen bleibt auf C4 liegen!' },
      { id: 's3', mode: 'chord', targetMidis: [59, 62, 67], prompt: 'Wechsle minimal zu G/H (H3–D4–G4)', tip: 'Nur 1 Schritt pro Finger nach unten.' },
      { id: 's4', mode: 'chord', targetMidis: [60, 64, 67], prompt: 'Auflösung zurück nach C-Dur (C4–E4–G4)', tip: 'H→C und D→E.' },
    ],
  },
  {
    id: 'l-3-pop-cadence',
    stage: 3,
    title: 'Die 4-Akkord-Pop-Formel',
    focus: 'I – V – vi – IV greifen',
    summary: 'Greife C – G/H – Am – F mit engem Voice Leading für hunderte Songs.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [60, 64, 67], prompt: 'I: C-Dur (C4–E4–G4)', tip: 'Stabiler Startpunkt.' },
      { id: 's2', mode: 'chord', targetMidis: [59, 62, 67], prompt: 'V: G-Dur Umkehrung (H3–D4–G4)', tip: 'G4 bleibt liegen!' },
      { id: 's3', mode: 'chord', targetMidis: [60, 64, 69], prompt: 'vi: a-Moll Umkehrung (C4–E4–A4)', tip: 'H→C, D→E, G→A.' },
      { id: 's4', mode: 'chord', targetMidis: [60, 65, 69], prompt: 'IV: F-Dur Umkehrung (C4–F4–A4)', tip: 'Nur E4 rückt zu F4 auf!' },
    ],
  },

  // ---- STAGE 4 ----
  {
    id: 'l-4-two-hands-pad',
    stage: 4,
    title: 'Beidhändig: Bass links + Akkord rechts',
    focus: 'Koordination beider Hände',
    summary: 'Linke Hand legt den tiefen Grundton (C3/F3/G3), rechte Hand liefert den Dreiklang.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [48, 60, 64, 67], prompt: 'Links C3 + Rechts C-Dur (C4–E4–G4)', tip: 'Achte darauf, dass alle 4 Tasten sauber gleichzeitig klingen.', hand: 'both' },
      { id: 's2', mode: 'chord', targetMidis: [45, 60, 64, 69], prompt: 'Links A2 + Rechts a-Moll/C (C4–E4–A4)', tip: 'Links bewegt sich A2, rechts rückt nur G→A.', hand: 'both' },
      { id: 's3', mode: 'chord', targetMidis: [41, 60, 65, 69], prompt: 'Links F2 + Rechts F/C (C4–F4–A4)', tip: 'Tiefer Bass macht den Akkord sofort groß.', hand: 'both' },
    ],
  },
  {
    id: 'l-4-open-power',
    stage: 4,
    title: 'Offene Oktav-Quinten-Bässe (Cinematisch)',
    focus: 'Großer Konzertflügel-Sound',
    summary: 'Greife links C3–G3 und rechts E4–C5 für epischen Film-Score-Klang ohne Matschen.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [48, 55, 64, 72], prompt: 'C-Dur Open Spread: C3+G3 (links) & E4+C5 (rechts)', tip: 'Die Terz E4 liegt weit über dem Bass – extrem transparent!', hand: 'both' },
      { id: 's2', mode: 'chord', targetMidis: [43, 50, 59, 67], prompt: 'G-Dur Open Spread: G2+D3 (links) & H3+G4 (rechts)', tip: 'Ideal für moderne Pop-Balladen.' },
    ],
  },
  {
    id: 'l-4-sus-add9',
    stage: 4,
    title: 'Sus2, Sus4 & Add9-Farben',
    focus: 'Schwebende Pop- & Ambient-Sounds',
    summary: 'Ersetze oder ergänze die Terz durch die 2. oder 4. Stufe für moderne Glanzlichter.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [60, 62, 67], prompt: 'Greife Csus2 (C4–D4–G4)', tip: 'Keine Terz – klingt schwebend und offen.' },
      { id: 's2', mode: 'chord', targetMidis: [60, 65, 67], prompt: 'Greife Csus4 (C4–F4–G4)', tip: 'Möchte sich nach E4 auflösen!' },
      { id: 's3', mode: 'chord', targetMidis: [60, 64, 67, 74], prompt: 'Greife Cadd9 (C4–E4–G4–D5)', tip: 'Die Non D5 oben bringt Wärme & Größe.' },
    ],
  },
  {
    id: 'l-4-sustain-flow',
    stage: 4,
    title: 'Weite Arpeggien & Pedal-Denken',
    focus: 'Flüssige Übergänge',
    summary: 'Trainiere C → G über zwei Oktaven hinweg, bereit für das Sustain-Pedal.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [48], prompt: 'Start links C3', tip: 'Schlage C3 weich an und halte/pedalisiere.', hand: 'left' },
      { id: 's2', mode: 'single', targetMidis: [55], prompt: 'Quinte G3', tip: 'Zeigefinger links', hand: 'left' },
      { id: 's3', mode: 'single', targetMidis: [64], prompt: 'Rechte Hand übernimmt Terz E4', tip: 'Übergang ohne Ruck.', hand: 'right' },
      { id: 's4', mode: 'single', targetMidis: [74], prompt: 'Farbtupfer D5 (9te) oben setzen', tip: 'Lässt den Klang erblühen.', hand: 'right' },
    ],
  },

  // ---- STAGE 5 ----
  {
    id: 'l-5-sevenths',
    stage: 5,
    title: 'Die 3 großen Septakkorde (Maj7 · 7 · m7)',
    focus: 'Harmonik für Jazz, Lo-Fi & R&B',
    summary: 'Lerne den feinen Halbton-Unterschied zwischen großer und kleiner Septime.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [60, 64, 67, 71], prompt: 'Cmaj7 (C–E–G–H): verträumt & warm', tip: 'Große Septime H4 (1 Halbton unter C5).' },
      { id: 's2', mode: 'chord', targetMidis: [60, 64, 67, 70], prompt: 'C7 Dominant (C–E–G–B♭): bluesig & spannend', tip: 'Kleine Septime B♭4!' },
      { id: 's3', mode: 'chord', targetMidis: [60, 63, 67, 70], prompt: 'Cm7 (C–E♭–G–B♭): smoothes Lo-Fi/Soul', tip: 'Kleine Terz + kleine Septime.' },
    ],
  },
  {
    id: 'l-5-jazz-shells',
    stage: 5,
    title: 'Jazz Shell-Voicings (II–V–I)',
    focus: 'Nur Bass + 3 + 7 greifen',
    summary: 'Im Jazz lässt man die Quinte einfach weg: Grundton links, Terz + Septime definieren alles.',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [50, 65, 72], prompt: 'Dm7 Shell: D3 (Bass) + F4 (3) + C5 (7)', tip: 'Leicht, klar und lässt Platz für deine rechte Melodie.' },
      { id: 's2', mode: 'chord', targetMidis: [43, 65, 71], prompt: 'G7 Shell: G2 (Bass) + F4 (7) + H4 (3)', tip: 'C5 fällt um nur 1 Halbton auf H4 – F4 bleibt einfach liegen!' },
      { id: 's3', mode: 'chord', targetMidis: [48, 64, 71], prompt: 'Cmaj7 Shell: C3 (Bass) + E4 (3) + H4 (7)', tip: 'F4 fällt auf E4, H4 bleibt liegen!' },
    ],
  },
  {
    id: 'l-5-blues-scale',
    stage: 5,
    title: 'Blues-Skala & Blue Note (C-Moll)',
    focus: 'Improvisieren ohne falsche Töne',
    summary: 'Spiele die markante G♭/F♯ Blue Note zwischen F4 und G4 – das Herz von Blues & Hip-Hop-Leads.',
    steps: [
      { id: 's1', mode: 'single', targetMidis: [60], prompt: 'C4 (Grundton)', tip: 'Ruhepol der Skala.' },
      { id: 's2', mode: 'single', targetMidis: [63], prompt: 'E♭4 (Kleine Terz)', tip: 'Gibt sofort den Groove.' },
      { id: 's3', mode: 'single', targetMidis: [65], prompt: 'F4 (Quarte)', tip: 'Sprungbrett zur Blue Note.' },
      { id: 's4', mode: 'single', targetMidis: [66], prompt: 'F♯4 / G♭4 (Die Blue Note!)', tip: 'Kurz anreißen und gleich zu G4 auflösen.' },
      { id: 's5', mode: 'single', targetMidis: [67], prompt: 'G4 (Quinte)', tip: 'Starker Zielton für Phrasen.' },
    ],
  },
  {
    id: 'l-5-modal-interchange',
    stage: 5,
    title: 'Producer-Geheimwaffe: Modal Interchange',
    focus: 'Akkorde aus Parallel-Moll leihen (♭VI – ♭VII – I)',
    summary: 'Die „Mario-Kadenz“ / Epic Trailer-Auflösung in C-Dur: A♭-Dur → B♭-Dur → C-Dur!',
    steps: [
      { id: 's1', mode: 'chord', targetMidis: [56, 60, 63], prompt: '♭VI aus C-Moll: A♭-Dur (A♭3–C4–E♭4)', tip: 'Dunkle majestätische Überraschung.' },
      { id: 's2', mode: 'chord', targetMidis: [58, 62, 65], prompt: '♭VII aus C-Moll: B♭-Dur (B♭3–D4–F4)', tip: 'Drückt mächtig nach oben!' },
      { id: 's3', mode: 'chord', targetMidis: [60, 64, 67], prompt: 'Strahlende Rückkehr: C-Dur (C4–E4–G4)', tip: 'Monumentale Auflösung!' },
    ],
  },
];
