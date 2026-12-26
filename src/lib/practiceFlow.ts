import { cleanSolve, type MathProblem, type PracticeSet } from './practice';

export type SessionStats = {
  solved: number;
  coreCount: number;
  cleanCount: number;
  skippedCount: number;
  accuracyPct: number;
  earnedXp: number;
  bestStreak: number;
};

/** Computes accuracy, clean solves, streak, and earned XP for a practice set session. */
export function computeSessionStats(set: Pick<PracticeSet, 'progress' | 'bossIndex'> | undefined, liveBestStreak = 0): SessionStats {
  const allProg = set?.progress ?? [];
  const coreEntries = allProg
    .map((p, rawIdx) => ({ p, rawIdx }))
    .filter(({ p }) => !p.extra);
  const core = coreEntries.map((e) => e.p);
  const coreCount = core.length;
  const solved = core.filter((p) => p.solved).length;
  const cleanCount = core.filter((p) => cleanSolve(p)).length;
  const skippedCount = core.filter((p) => (p.dunno || p.shown) && !p.solved).length;
  const accuracyPct = coreCount ? Math.round((cleanCount / coreCount) * 100) : 0;

  let curRun = 0;
  let derivedStreak = 0;
  for (const p of core) {
    if (cleanSolve(p)) {
      curRun += 1;
      if (curRun > derivedStreak) derivedStreak = curRun;
    } else {
      curRun = 0;
    }
  }
  const bestStreak = Math.max(liveBestStreak, derivedStreak);

  const bossRawIdx =
    typeof set?.bossIndex === 'number' &&
    set.bossIndex >= 0 &&
    set.bossIndex < allProg.length &&
    !allProg[set.bossIndex]?.extra
      ? set.bossIndex
      : coreCount >= 4
        ? coreEntries[coreCount - 1].rawIdx
        : -1;
  let earnedXp = 0;
  coreEntries.forEach(({ p, rawIdx }) => {
    if (!p.solved) return;
    earnedXp += 5;
    if (cleanSolve(p)) earnedXp += 3;
    if (rawIdx === bossRawIdx) earnedXp += 10;
  });
  if (bestStreak >= 3) earnedXp += 5;

  return { solved, coreCount, cleanCount, skippedCount, accuracyPct, earnedXp, bestStreak };
}

/**
 * Computes the incremental XP to credit when task `taskIdx` transitions to solved,
 * keeping credited XP aligned 1:1 with `computeSessionStats` (base +5, clean +3, Boss +10, 3× streak +5;
 * extra/bonus tasks still award +5 XP).
 */
export function computeTaskXpDelta(
  prevSet: Pick<PracticeSet, 'progress' | 'bossIndex'> | undefined,
  nextSet: Pick<PracticeSet, 'progress' | 'bossIndex'> | undefined,
  taskIdx: number,
): number {
  if (!nextSet) return 5;
  if (nextSet.progress[taskIdx]?.extra) return 5;
  const beforeXp = prevSet ? computeSessionStats(prevSet).earnedXp : 0;
  const afterXp = computeSessionStats(nextSet).earnedXp;
  return Math.max(5, afterXp - beforeXp);
}

export type PipReaction = { mood: 'happy' | 'cheer' | 'think'; title: string; line: string };

/** Short, encouraging Pip reaction for feedback banners and story checks. */
export function pipReactionFor(kind: 'right' | 'wrong' | 'hint', combo: number, isBoss: boolean, tries = 1): PipReaction {
  if (kind === 'right') {
    if (isBoss) {
      return { mood: 'cheer', title: 'Finale Challenge geknackt!', line: 'Stark – du hast die gesamte Mission zusammengesetzt.' };
    }
    if (combo >= 3) {
      return { mood: 'cheer', title: `${combo}× Serie!`, line: 'Du bist voll im Flow – weiter so!' };
    }
    if (combo === 2) {
      return { mood: 'cheer', title: '2× in Folge!', line: 'Starker Rhythmus – direkt weiter.' };
    }
    return { mood: 'happy', title: 'Richtig!', line: 'Sitzt – ab zur nächsten Aufgabe.' };
  }
  if (kind === 'wrong') {
    if (tries >= 2) {
      return { mood: 'think', title: 'Noch nicht ganz', line: 'Kein Stress – ein Hinweis oder der Lösungsweg bringt dich drauf.' };
    }
    return { mood: 'think', title: 'Fast!', line: 'Schau nochmal genau hin und probier es direkt noch einmal.' };
  }
  return { mood: 'think', title: 'Kleiner Denkanstoß', line: 'Nutze den Tipp als Sprungbrett.' };
}

const UNIT_RE =
  /\bin\s+(CHF|EUR|USD|€|\$|%|Prozent|Jahren|Jahre|Monaten|Tagen|Stunden|Minuten|Sekunden|ms|Hz|kHz|m\/s|km\/h|cm|mm|km|kg|mg|ml|kW|Ohm|kJ|Pa|bar|°C|Bits|Bit|Bytes|Byte|MB|GB|m|g|l|L|s|W|V|A|Ω|J|N|K)\s*[.?!]?\s*$/i;

const UNIT_NORM: Record<string, string> = {
  prozent: '%',
  jahre: 'Jahre',
  jahren: 'Jahre',
  ohm: 'Ω',
  bits: 'Bit',
  bit: 'Bit',
  bytes: 'Byte',
  byte: 'Byte',
};

/** Extracts an expected target unit from a numeric/fraction question prompt (e.g. "in CHF?"). */
export function extractCalcUnit(problem: string, answerType: MathProblem['answer']['type']): string | null {
  if (answerType !== 'number' && answerType !== 'fraction') return null;
  const m = UNIT_RE.exec(problem.trim());
  if (!m) return null;
  const raw = m[1];
  return UNIT_NORM[raw.toLowerCase()] ?? raw;
}

/** Computes continuous 0–100 progress across learn bites, worked example, and practice tasks. */
export function lessonProgressPct(opts: {
  phase: 'learn' | 'example' | 'practice';
  biteIdx: number;
  biteCount: number;
  hasExample: boolean;
  solved: number;
  totalTasks: number;
}): number {
  const biteUnits = Math.max(0, opts.biteCount);
  const exampleUnits = opts.hasExample ? 1 : 0;
  const taskUnits = Math.max(1, opts.totalTasks) * 2;
  const totalUnits = Math.max(1, biteUnits + exampleUnits + taskUnits);
  let doneUnits = 0;
  if (opts.phase === 'learn') {
    doneUnits = Math.min(Math.max(0, opts.biteIdx), biteUnits);
  } else if (opts.phase === 'example') {
    doneUnits = biteUnits + 0.5 * exampleUnits;
  } else {
    doneUnits = biteUnits + exampleUnits + Math.min(Math.max(0, opts.solved), opts.totalTasks) * 2;
  }
  return Math.max(0, Math.min(100, Math.round((doneUnits / totalUnits) * 100)));
}
