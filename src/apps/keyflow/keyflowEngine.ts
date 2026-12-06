/**
 * Keyflow Studio – Pure 10-Finger Typing, Keyboard Geometry & Curriculum Engine (Node-safe):
 * - Complete QWERTZ (DE/CH) & QWERTY (US) 4-row + Space layouts with ergonomic 10-finger zone mapping
 * - Exact WPM / Net-WPM / CPM / Accuracy stats & 0–3 star evaluation
 * - 5-Stage Learning Path (20 lessons: home row -> top -> bottom -> numbers/symbols -> code)
 * - 12 Real Code Snippets (Python, JS/TS, SQL, HTML) & 6 timed Speed Test passages
 */

export type KeyboardLayoutId = 'qwertz' | 'qwerty';
export type FingerId = 'L5' | 'L4' | 'L3' | 'L2' | 'L1' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5';

export type KeySpec = {
  code: string;
  label: string;
  shiftLabel?: string;
  finger: FingerId;
  widthU?: number; // standard key = 1
  chars: string[]; // lower & shifted chars mapped to this key
};

export const FINGER_META: Record<FingerId, { label: string; short: string; color: string }> = {
  L5: { label: 'Kleiner Finger links', short: 'L5', color: '#f43f5e' },
  L4: { label: 'Ringfinger links', short: 'L4', color: '#f59e0b' },
  L3: { label: 'Mittelfinger links', short: 'L3', color: '#10b981' },
  L2: { label: 'Zeigefinger links', short: 'L2', color: '#06b6d4' },
  L1: { label: 'Daumen links', short: 'L1', color: '#94a3b8' },
  R1: { label: 'Daumen rechts', short: 'R1', color: '#94a3b8' },
  R2: { label: 'Zeigefinger rechts', short: 'R2', color: '#3b82f6' },
  R3: { label: 'Mittelfinger rechts', short: 'R3', color: '#8b5cf6' },
  R4: { label: 'Ringfinger rechts', short: 'R4', color: '#ec4899' },
  R5: { label: 'Kleiner Finger rechts', short: 'R5', color: '#fb7185' },
};

const ROW0_DE: KeySpec[] = [
  { code: 'Digit1', label: '1', shiftLabel: '!', finger: 'L5', chars: ['1', '!'] },
  { code: 'Digit2', label: '2', shiftLabel: '"', finger: 'L4', chars: ['2', '"'] },
  { code: 'Digit3', label: '3', shiftLabel: '§', finger: 'L3', chars: ['3', '§'] },
  { code: 'Digit4', label: '4', shiftLabel: '$', finger: 'L2', chars: ['4', '$'] },
  { code: 'Digit5', label: '5', shiftLabel: '%', finger: 'L2', chars: ['5', '%'] },
  { code: 'Digit6', label: '6', shiftLabel: '&', finger: 'R2', chars: ['6', '&'] },
  { code: 'Digit7', label: '7', shiftLabel: '/', finger: 'R2', chars: ['7', '/'] },
  { code: 'Digit8', label: '8', shiftLabel: '(', finger: 'R3', chars: ['8', '('] },
  { code: 'Digit9', label: '9', shiftLabel: ')', finger: 'R4', chars: ['9', ')'] },
  { code: 'Digit0', label: '0', shiftLabel: '=', finger: 'R5', chars: ['0', '='] },
  { code: 'Minus', label: 'ß', shiftLabel: '?', finger: 'R5', chars: ['ß', '?'] },
];

const ROW0_US: KeySpec[] = [
  { code: 'Digit1', label: '1', shiftLabel: '!', finger: 'L5', chars: ['1', '!'] },
  { code: 'Digit2', label: '2', shiftLabel: '@', finger: 'L4', chars: ['2', '@'] },
  { code: 'Digit3', label: '3', shiftLabel: '#', finger: 'L3', chars: ['3', '#'] },
  { code: 'Digit4', label: '4', shiftLabel: '$', finger: 'L2', chars: ['4', '$'] },
  { code: 'Digit5', label: '5', shiftLabel: '%', finger: 'L2', chars: ['5', '%'] },
  { code: 'Digit6', label: '6', shiftLabel: '^', finger: 'R2', chars: ['6', '^'] },
  { code: 'Digit7', label: '7', shiftLabel: '&', finger: 'R2', chars: ['7', '&'] },
  { code: 'Digit8', label: '8', shiftLabel: '*', finger: 'R3', chars: ['8', '*'] },
  { code: 'Digit9', label: '9', shiftLabel: '(', finger: 'R4', chars: ['9', '('] },
  { code: 'Digit0', label: '0', shiftLabel: ')', finger: 'R5', chars: ['0', ')'] },
  { code: 'Minus', label: '-', shiftLabel: '_', finger: 'R5', chars: ['-', '_'] },
  { code: 'Equal', label: '=', shiftLabel: '+', finger: 'R5', chars: ['=', '+'] },
];

const ROW1_DE: KeySpec[] = [
  { code: 'KeyQ', label: 'Q', finger: 'L5', chars: ['q', 'Q'] },
  { code: 'KeyW', label: 'W', finger: 'L4', chars: ['w', 'W'] },
  { code: 'KeyE', label: 'E', finger: 'L3', chars: ['e', 'E'] },
  { code: 'KeyR', label: 'R', finger: 'L2', chars: ['r', 'R'] },
  { code: 'KeyT', label: 'T', finger: 'L2', chars: ['t', 'T'] },
  { code: 'KeyZ', label: 'Z', finger: 'R2', chars: ['z', 'Z'] },
  { code: 'KeyU', label: 'U', finger: 'R2', chars: ['u', 'U'] },
  { code: 'KeyI', label: 'I', finger: 'R3', chars: ['i', 'I'] },
  { code: 'KeyO', label: 'O', finger: 'R4', chars: ['o', 'O'] },
  { code: 'KeyP', label: 'P', finger: 'R5', chars: ['p', 'P'] },
  { code: 'BracketLeft', label: 'Ü', finger: 'R5', chars: ['ü', 'Ü'] },
];

const ROW1_US: KeySpec[] = [
  { code: 'KeyQ', label: 'Q', finger: 'L5', chars: ['q', 'Q'] },
  { code: 'KeyW', label: 'W', finger: 'L4', chars: ['w', 'W'] },
  { code: 'KeyE', label: 'E', finger: 'L3', chars: ['e', 'E'] },
  { code: 'KeyR', label: 'R', finger: 'L2', chars: ['r', 'R'] },
  { code: 'KeyT', label: 'T', finger: 'L2', chars: ['t', 'T'] },
  { code: 'KeyY', label: 'Y', finger: 'R2', chars: ['y', 'Y'] },
  { code: 'KeyU', label: 'U', finger: 'R2', chars: ['u', 'U'] },
  { code: 'KeyI', label: 'I', finger: 'R3', chars: ['i', 'I'] },
  { code: 'KeyO', label: 'O', finger: 'R4', chars: ['o', 'O'] },
  { code: 'KeyP', label: 'P', finger: 'R5', chars: ['p', 'P'] },
  { code: 'BracketLeft', label: '[', shiftLabel: '{', finger: 'R5', chars: ['[', '{'] },
  { code: 'BracketRight', label: ']', shiftLabel: '}', finger: 'R5', chars: [']', '}'] },
];

const ROW2_DE: KeySpec[] = [
  { code: 'KeyA', label: 'A', finger: 'L5', chars: ['a', 'A'] },
  { code: 'KeyS', label: 'S', finger: 'L4', chars: ['s', 'S'] },
  { code: 'KeyD', label: 'D', finger: 'L3', chars: ['d', 'D'] },
  { code: 'KeyF', label: 'F', finger: 'L2', chars: ['f', 'F'] },
  { code: 'KeyG', label: 'G', finger: 'L2', chars: ['g', 'G'] },
  { code: 'KeyH', label: 'H', finger: 'R2', chars: ['h', 'H'] },
  { code: 'KeyJ', label: 'J', finger: 'R2', chars: ['j', 'J'] },
  { code: 'KeyK', label: 'K', finger: 'R3', chars: ['k', 'K'] },
  { code: 'KeyL', label: 'L', finger: 'R4', chars: ['l', 'L'] },
  { code: 'Semicolon', label: 'Ö', finger: 'R5', chars: ['ö', 'Ö'] },
  { code: 'Quote', label: 'Ä', finger: 'R5', chars: ['ä', 'Ä'] },
];

const ROW2_US: KeySpec[] = [
  { code: 'KeyA', label: 'A', finger: 'L5', chars: ['a', 'A'] },
  { code: 'KeyS', label: 'S', finger: 'L4', chars: ['s', 'S'] },
  { code: 'KeyD', label: 'D', finger: 'L3', chars: ['d', 'D'] },
  { code: 'KeyF', label: 'F', finger: 'L2', chars: ['f', 'F'] },
  { code: 'KeyG', label: 'G', finger: 'L2', chars: ['g', 'G'] },
  { code: 'KeyH', label: 'H', finger: 'R2', chars: ['h', 'H'] },
  { code: 'KeyJ', label: 'J', finger: 'R2', chars: ['j', 'J'] },
  { code: 'KeyK', label: 'K', finger: 'R3', chars: ['k', 'K'] },
  { code: 'KeyL', label: 'L', finger: 'R4', chars: ['l', 'L'] },
  { code: 'Semicolon', label: ';', shiftLabel: ':', finger: 'R5', chars: [';', ':'] },
  { code: 'Quote', label: "'", shiftLabel: '"', finger: 'R5', chars: ["'", '"'] },
];

const ROW3_DE: KeySpec[] = [
  { code: 'ShiftLeft', label: 'Shift', finger: 'L5', widthU: 1.5, chars: [] },
  { code: 'KeyY', label: 'Y', finger: 'L5', chars: ['y', 'Y'] },
  { code: 'KeyX', label: 'X', finger: 'L4', chars: ['x', 'X'] },
  { code: 'KeyC', label: 'C', finger: 'L3', chars: ['c', 'C'] },
  { code: 'KeyV', label: 'V', finger: 'L2', chars: ['v', 'V'] },
  { code: 'KeyB', label: 'B', finger: 'L2', chars: ['b', 'B'] },
  { code: 'KeyN', label: 'N', finger: 'R2', chars: ['n', 'N'] },
  { code: 'KeyM', label: 'M', finger: 'R2', chars: ['m', 'M'] },
  { code: 'Comma', label: ',', shiftLabel: ';', finger: 'R3', chars: [',', ';'] },
  { code: 'Period', label: '.', shiftLabel: ':', finger: 'R4', chars: ['.', ':'] },
  { code: 'Slash', label: '-', shiftLabel: '_', finger: 'R5', chars: ['-', '_'] },
  { code: 'ShiftRight', label: 'Shift', finger: 'R5', widthU: 1.5, chars: [] },
];

const ROW3_US: KeySpec[] = [
  { code: 'ShiftLeft', label: 'Shift', finger: 'L5', widthU: 1.75, chars: [] },
  { code: 'KeyZ', label: 'Z', finger: 'L5', chars: ['z', 'Z'] },
  { code: 'KeyX', label: 'X', finger: 'L4', chars: ['x', 'X'] },
  { code: 'KeyC', label: 'C', finger: 'L3', chars: ['c', 'C'] },
  { code: 'KeyV', label: 'V', finger: 'L2', chars: ['v', 'V'] },
  { code: 'KeyB', label: 'B', finger: 'L2', chars: ['b', 'B'] },
  { code: 'KeyN', label: 'N', finger: 'R2', chars: ['n', 'N'] },
  { code: 'KeyM', label: 'M', finger: 'R2', chars: ['m', 'M'] },
  { code: 'Comma', label: ',', shiftLabel: '<', finger: 'R3', chars: [',', '<'] },
  { code: 'Period', label: '.', shiftLabel: '>', finger: 'R4', chars: ['.', '>'] },
  { code: 'Slash', label: '/', shiftLabel: '?', finger: 'R5', chars: ['/', '?'] },
  { code: 'ShiftRight', label: 'Shift', finger: 'R5', widthU: 1.75, chars: [] },
];

const ROW4_SPACE: KeySpec[] = [
  { code: 'Space', label: 'Leertaste', finger: 'R1', widthU: 6.5, chars: [' '] },
  { code: 'Enter', label: 'Enter ↵', finger: 'R5', widthU: 2.2, chars: ['\n'] },
];

export const KEYBOARDS: Record<KeyboardLayoutId, KeySpec[][]> = {
  qwertz: [ROW0_DE, ROW1_DE, ROW2_DE, ROW3_DE, ROW4_SPACE],
  qwerty: [ROW0_US, ROW1_US, ROW2_US, ROW3_US, ROW4_SPACE],
};

/** Maps a target character to its key spec and whether Shift is required. */
export function findKeyForChar(
  ch: string,
  layout: KeyboardLayoutId,
): { keySpec: KeySpec; needsShift: boolean } | null {
  if (!ch) return null;
  for (const row of KEYBOARDS[layout]) {
    for (const k of row) {
      const idx = k.chars.indexOf(ch);
      if (idx >= 0) {
        return { keySpec: k, needsShift: idx === 1 };
      }
    }
  }
  const low = ch.toLowerCase();
  for (const row of KEYBOARDS[layout]) {
    for (const k of row) {
      if (k.chars.includes(low)) {
        return { keySpec: k, needsShift: ch !== low };
      }
    }
  }
  return null;
}

export type TypingStats = {
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracyPct: number;
  correctChars: number;
  errorChars: number;
  completed: boolean;
};

/** Computes standardized 5-char WPM, net WPM, CPM, and keystroke accuracy. */
export function computeTypingStats(
  target: string,
  typed: string,
  elapsedMs: number,
  rawMistakes = 0,
): TypingStats {
  const len = Math.min(typed.length, target.length);
  let correctChars = 0;
  let mismatches = 0;
  for (let i = 0; i < len; i++) {
    if (typed[i] === target[i]) correctChars++;
    else mismatches++;
  }
  const extraMistakes = Math.max(rawMistakes, mismatches);
  const mins = Math.max(1 / 60, elapsedMs / 60_000);
  const totalTyped = Math.max(typed.length, len);
  const grossWpm = Math.round(totalTyped / 5 / mins);
  const netWpm = Math.max(0, Math.round(correctChars / 5 / mins));
  const cpm = Math.round(correctChars / mins);
  const denom = Math.max(1, correctChars + extraMistakes);
  const accuracyPct = Math.max(0, Math.min(100, Math.round((correctChars / denom) * 100)));
  return {
    grossWpm,
    netWpm,
    cpm,
    accuracyPct,
    correctChars,
    errorChars: extraMistakes,
    completed: typed.length >= target.length && mismatches === 0,
  };
}

/** Awards 0..3 stars relative to the lesson's target WPM & accuracy floor. */
export function scoreLessonStars(
  netWpm: number,
  accuracyPct: number,
  targetWpm: number,
  minAcc = 90,
): 0 | 1 | 2 | 3 {
  if (accuracyPct < Math.max(70, minAcc - 10)) return 0;
  if (accuracyPct >= 97 && netWpm >= Math.round(targetWpm * 1.15)) return 3;
  if (accuracyPct >= minAcc && netWpm >= targetWpm) return 2;
  return 1;
}

export type KeyflowStage = {
  id: number;
  title: string;
  subtitle: string;
};

export type KeyflowLesson = {
  id: string;
  stage: number;
  title: string;
  focusKeys: string;
  tip: string;
  targetWpm: number;
  minAcc: number;
  text: string;
};

export const KEYFLOW_STAGES: KeyflowStage[] = [
  { id: 1, title: 'Grundreihe & Anker', subtitle: 'Fühlbare F/J-Markierungen blind beherrschen' },
  { id: 2, title: 'Oberreihe & Spielfluss', subtitle: 'Vokale E, I, O, U sauber greifen' },
  { id: 3, title: 'Unterreihe & Shift', subtitle: 'Sichere Übergänge und Großschreibung' },
  { id: 4, title: 'Zahlen & Interpunktion', subtitle: 'Ziffernreihe, Komma, Punkt & Fragezeichen' },
  { id: 5, title: 'Code & Profi-Tempo', subtitle: 'Klammern, Operatoren & reale Code-Sprints' },
];

export const KEYFLOW_LESSONS: KeyflowLesson[] = [
  // Stage 1
  {
    id: 'kf-1-1',
    stage: 1,
    title: 'Anker: F, J, D, K',
    focusKeys: 'F J D K',
    tip: 'Beide Zeigefinger ruhen auf F und J – Mittelfinger auf D und K.',
    targetWpm: 16,
    minAcc: 90,
    text: 'ff jj dd kk fj dk jf kd ffjj ddkk fjdk dkfj fdfd jkjk fjdk',
  },
  {
    id: 'kf-1-2',
    stage: 1,
    title: 'Ring & Klein: S, L, A',
    focusKeys: 'S L A',
    tip: 'Bleibe entspannt in der Grundreihe – Handgelenke schweben leicht über der Kante.',
    targetWpm: 18,
    minAcc: 90,
    text: 'as df jk la sl da fall saal fass lass kalk skal fass das all',
  },
  {
    id: 'kf-1-3',
    stage: 1,
    title: 'Mitte: G & H',
    focusKeys: 'G H',
    tip: 'Zeigefinger strecken sich kurz nach innen zu G/H und kehren sofort zu F/J zurück.',
    targetWpm: 20,
    minAcc: 90,
    text: 'fg jh hagel glas hals jagd gaffel half schal fahl kahl lag',
  },
  {
    id: 'kf-1-4',
    stage: 1,
    title: 'Grundreihen-Flow',
    focusKeys: 'A–L Grundreihe',
    tip: 'Gleichmäßiger Rhythmus schlägt hastige Spitzen.',
    targetWpm: 22,
    minAcc: 92,
    text: 'sascha half das glas kahl saskia lag halb da klara sah das',
  },
  // Stage 2
  {
    id: 'kf-2-1',
    stage: 2,
    title: 'Zeigefinger hoch: E, I, R, U',
    focusKeys: 'E I R U',
    tip: 'Lass die restlichen Finger locker auf der Grundreihe liegen.',
    targetWpm: 22,
    minAcc: 90,
    text: 'reife feier ruhe eile lider ruder lieder freie ufer kurier',
  },
  {
    id: 'kf-2-2',
    stage: 2,
    title: 'Außen hoch: W, O, Q, P',
    focusKeys: 'W O Q P',
    tip: 'Ring- und kleiner Finger führen sauber nach W, O, Q und P.',
    targetWpm: 24,
    minAcc: 90,
    text: 'wort pforte qualle wolle oper paar poesie qual klopfer woge',
  },
  {
    id: 'kf-2-3',
    stage: 2,
    title: 'Zentrum hoch: T & Z',
    focusKeys: 'T Z',
    tip: 'Linker Zeigefinger greift T, rechter Zeigefinger greift Z (bzw. Y auf QWERTY).',
    targetWpm: 25,
    minAcc: 90,
    text: 'zeit tatort zettel traut zart flitz platz satz titel stolz',
  },
  {
    id: 'kf-2-4',
    stage: 2,
    title: 'Alltagssätze ohne Shift',
    focusKeys: 'Ober- + Grundreihe',
    tip: 'Lies ein bis zwei Wörter voraus, damit deine Finger fließen.',
    targetWpm: 26,
    minAcc: 92,
    text: 'jeder tag startet ruhig mit gutem fokus und klarer arbeit',
  },
  // Stage 3
  {
    id: 'kf-3-1',
    stage: 3,
    title: 'Unten Mitte: C, V, N, M',
    focusKeys: 'C V N M',
    tip: 'Führe die Finger leicht schräg nach unten, ohne das Handgelenk zu drehen.',
    targetWpm: 25,
    minAcc: 90,
    text: 'name vogel creme minimal kamen voran charmant november mond',
  },
  {
    id: 'kf-3-2',
    stage: 3,
    title: 'Unten komplett: X, Y, B',
    focusKeys: 'X Y B',
    tip: 'Kurze Tipp-Impulse für X, Y und B, sofort zurück zur Grundstellung.',
    targetWpm: 26,
    minAcc: 90,
    text: 'boxen bayern rhythmisch typisch flexibel symbol xaver baum',
  },
  {
    id: 'kf-3-3',
    stage: 3,
    title: 'Gegenseiten-Shift',
    focusKeys: 'Shift L / R',
    tip: 'Für Großbuchstaben links hältst du rechts Shift – und umgekehrt.',
    targetWpm: 26,
    minAcc: 91,
    text: 'Merkora Lernt Täglich Klar Und Ruhig Nach System Im Flow',
  },
  {
    id: 'kf-3-4',
    stage: 3,
    title: 'Fließtext-Mix',
    focusKeys: 'A–Z komplett',
    tip: 'Konstantes Tempo ohne Fehler ist schneller als schnelles Korrigieren.',
    targetWpm: 28,
    minAcc: 92,
    text: 'Übung macht den Meister, wenn Klarheit vor bloßer Eile steht.',
  },
  // Stage 4
  {
    id: 'kf-4-1',
    stage: 4,
    title: 'Ziffern links: 1 bis 5',
    focusKeys: '1 2 3 4 5',
    tip: 'Greife aus der Grundreihe direkt in die Zahlenreihe und sofort wieder zurück.',
    targetWpm: 24,
    minAcc: 90,
    text: '12 34 45 51 23 145 Kapitel 23 Seite 45 oder 124 Seiten',
  },
  {
    id: 'kf-4-2',
    stage: 4,
    title: 'Ziffern rechts: 6 bis 0',
    focusKeys: '6 7 8 9 0',
    tip: 'Rechte Hand hält den Rhythmus über 6, 7, 8, 9 und 0.',
    targetWpm: 24,
    minAcc: 90,
    text: '67 89 90 780 Jahr 2026 am 19.08 um 17:45 Uhr Raum 608',
  },
  {
    id: 'kf-4-3',
    stage: 4,
    title: 'Interpunktion: , . ? ! -',
    focusKeys: ', . ? ! -',
    tip: 'Rechter Mittel- und Ringfinger bedienen Komma und Punkt mühelos.',
    targetWpm: 26,
    minAcc: 91,
    text: 'Wie läuft es heute? Super! Alles sitzt - ruhig, klar, exakt.',
  },
  {
    id: 'kf-4-4',
    stage: 4,
    title: 'Praxis-Notizen & Termine',
    focusKeys: 'Zahlen + Text',
    tip: 'Sichere Kombination aus Großschreibung, Zahlen und Satzzeichen.',
    targetWpm: 28,
    minAcc: 92,
    text: 'Prüfung 2026: 14 Aufgaben, 90 Minuten Zeit, mindestens 60 %.',
  },
  // Stage 5
  {
    id: 'kf-5-1',
    stage: 5,
    title: 'Klammern & Operatoren',
    focusKeys: '() = / + -',
    tip: 'Code-Geschwindigkeit hängt fast immer an sauberen Sonderzeichen.',
    targetWpm: 24,
    minAcc: 90,
    text: 'sum(a, b) = (a + b) / 2 - 10; ok = a != b && b >= 0;',
  },
  {
    id: 'kf-5-2',
    stage: 5,
    title: 'Python Praxis-Code',
    focusKeys: 'def return :',
    tip: 'Einrückung und Doppelpunkte präzise ohne Nachdenken treffen.',
    targetWpm: 25,
    minAcc: 90,
    text: 'def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)',
  },
  {
    id: 'kf-5-3',
    stage: 5,
    title: 'TypeScript & Arrow-Flow',
    focusKeys: 'const => {}',
    tip: 'Pfeilfunktionen und Typen flüssig im Stück schreiben.',
    targetWpm: 26,
    minAcc: 90,
    text: 'const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0);',
  },
  {
    id: 'kf-5-4',
    stage: 5,
    title: 'Meister-Prüfung Mix',
    focusKeys: 'Alle Zonen',
    tip: 'Dein Final-Check über Fließtext, Zahlen und Syntax!',
    targetWpm: 32,
    minAcc: 93,
    text: 'Fokus 2026: SELECT name FROM skills WHERE progress >= 80;',
  },
];

export type CodeSnippet = {
  id: string;
  lang: 'Python' | 'JavaScript' | 'SQL' | 'HTML';
  title: string;
  code: string;
};

export const CODE_SNIPPETS: CodeSnippet[] = [
  { id: 'cs-py-1', lang: 'Python', title: 'List Comprehension & Filter', code: 'squares = [x * x for x in range(1, 12) if x % 2 == 0]' },
  { id: 'cs-py-2', lang: 'Python', title: 'Binary Search', code: 'while lo <= hi: mid = (lo + hi) // 2' },
  { id: 'cs-py-3', lang: 'Python', title: 'Dictionary Merge', code: 'profile = {**defaults, "role": "learner", "active": True}' },
  { id: 'cs-js-1', lang: 'JavaScript', title: 'Fetch JSON Async', code: 'const res = await fetch("/api/notes"); return await res.json();' },
  { id: 'cs-js-2', lang: 'JavaScript', title: 'Map & Reduce Pipeline', code: 'const total = items.filter((i) => i.due).map((i) => i.xp).reduce((a, b) => a + b, 0);' },
  { id: 'cs-js-3', lang: 'JavaScript', title: 'React State Updater', code: 'setCount((prev) => Math.max(0, prev + delta));' },
  { id: 'cs-sql-1', lang: 'SQL', title: 'Aggregation mit HAVING', code: 'SELECT course, COUNT(*) AS n FROM cards GROUP BY course HAVING n >= 10;' },
  { id: 'cs-sql-2', lang: 'SQL', title: 'Inner Join Filter', code: 'SELECT u.name, s.score FROM users u JOIN scores s ON s.user_id = u.id;' },
  { id: 'cs-sql-3', lang: 'SQL', title: 'Top-5 Sortierung', code: 'SELECT title, due FROM decks ORDER BY due DESC LIMIT 5;' },
  { id: 'cs-html-1', lang: 'HTML', title: 'Semantische Karte', code: '<article class="card"><h2>FSRS-5</h2><p>Planung nach Bedarf</p></article>' },
  { id: 'cs-html-2', lang: 'HTML', title: 'Zugänglicher Button', code: '<button type="button" aria-label="Speichern">Sichern</button>' },
  { id: 'cs-html-3', lang: 'HTML', title: 'Input mit Label', code: '<label for="bpm">Tempo</label><input id="bpm" type="range" min="40" max="200" />' },
];

export const SPEED_TEXTS: Array<{ id: string; title: string; text: string }> = [
  {
    id: 'sp-focus',
    title: 'Tiefe Konzentration',
    text: 'Wer konzentriert arbeitet, schaltet Ablenkungen bewusst aus und teilt komplexe Themen in kleine, überschaubare Etappen. Nach jeder kurzen Pause bleibt mehr Struktur im Gedächtnis als nach stundenlangem Überfliegen.',
  },
  {
    id: 'sp-spacing',
    title: 'Spaced Repetition (FSRS)',
    text: 'Verteiltes Wiederholen nutzt die natürliche Vergessenskurve geschickt aus. Eine Karte erscheint genau dann wieder, wenn sie kurz vor dem Verblassen steht, und stärkt so die Erinnerung dauerhaft.',
  },
  {
    id: 'sp-typing',
    title: 'Blindschreiben im Alltag',
    text: 'Sicheres Tippen mit zehn Fingern entlastet den Kopf beim Schreiben von Notizen, E-Mails und Programmen. Wer nicht auf die Tasten blickt, denkt direkt im Fluss seiner Gedanken.',
  },
  {
    id: 'sp-cs',
    title: 'Algorithmen & Struktur',
    text: 'Gute Software entsteht aus kleinen, klaren Funktionen ohne versteckte Seiteneffekte. Saubere Namen und kurze Tests helfen später mehr als clevere Einzeiler.',
  },
  {
    id: 'sp-en-1',
    title: 'English: Deep Practice',
    text: 'Slow, deliberate practice builds reliable neural pathways faster than mindless speed. Focus on clean finger movement and accuracy first, and high speed will follow naturally.',
  },
  {
    id: 'sp-en-2',
    title: 'English: Clean Code Flow',
    text: 'Readable interfaces guide the learner without demanding attention. Keyboard shortcuts, crisp contrast, and calm typography keep the mind anchored on what matters most.',
  },
];

/** Builds a focused drill string concentrating on the user's highest-error keys. */
export function buildWeaknessDrill(weakKeys: string[]): string {
  const keys = weakKeys.filter((k) => k.trim().length === 1).slice(0, 6);
  const pool = keys.length ? keys : ['f', 'j', 'd', 'k', 's', 'l'];
  const chunks: string[] = [];
  for (let i = 0; i < 10; i++) {
    let w = '';
    for (let j = 0; j < 4; j++) {
      w += pool[(i + j * 2) % pool.length];
    }
    chunks.push(w);
  }
  return chunks.join(' ');
}
