export type GradeSystem = 'ch' | 'de';
export type GradeMode = 'ch-gym' | 'ch-uni' | 'de';

export type SubGrade = {
  id: string;
  name: string;
  grade: number | null;
  weight: number; // e.g. percentage (30, 70) or factor (1, 2)
};

export type GradeItem = {
  id: string;
  name: string;
  grade: number | null; // null = not yet graded
  weight: number; // ECTS (uni) or subject factor (gym, default 1)
  parts?: SubGrade[]; // optional sub-grades (projects, midterms, finals)
};

export const GRADE_SYSTEM_META: Record<
  GradeSystem,
  { label: string; min: number; max: number; pass: number; higherIsBetter: boolean; step: number; defaultTarget: number }
> = {
  ch: {
    label: 'Schweiz (1–6)',
    min: 1,
    max: 6,
    pass: 4,
    higherIsBetter: true,
    step: 0.25,
    defaultTarget: 5.0,
  },
  de: {
    label: 'Deutschland (1,0–5,0)',
    min: 1,
    max: 5,
    pass: 4,
    higherIsBetter: false,
    step: 0.1,
    defaultTarget: 2.0,
  },
};

export function systemOfMode(mode: GradeMode): GradeSystem {
  return mode === 'de' ? 'de' : 'ch';
}

export function isPassing(grade: number, system: GradeSystem): boolean {
  const m = GRADE_SYSTEM_META[system];
  return m.higherIsBetter ? grade >= m.pass : grade <= m.pass;
}

/**
 * Resolves the effective grade of a module/subject:
 * - If `parts` (Teilnoten) are present, returns the weighted average of all graded sub-parts (or `null` if none graded yet).
 * - Otherwise returns the direct `item.grade` (or `null` if empty).
 */
export function effectiveModuleGrade(item: GradeItem): number | null {
  if (item.parts && item.parts.length > 0) {
    let sum = 0;
    let wSum = 0;
    for (const p of item.parts) {
      if (p.grade === null || !Number.isFinite(p.grade) || !Number.isFinite(p.weight) || p.weight <= 0) continue;
      sum += p.grade * p.weight;
      wSum += p.weight;
    }
    return wSum > 0 ? Math.round((sum / wSum) * 100) / 100 : null;
  }
  return item.grade !== null && Number.isFinite(item.grade) ? item.grade : null;
}

export function calcWeightedAverage(items: GradeItem[]): { average: number | null; totalWeight: number; gradedCount: number } {
  let sum = 0;
  let totalWeight = 0;
  let gradedCount = 0;
  for (const it of items) {
    const g = effectiveModuleGrade(it);
    if (g === null || !Number.isFinite(it.weight) || it.weight <= 0) continue;
    sum += g * it.weight;
    totalWeight += it.weight;
    gradedCount++;
  }
  return {
    average: totalWeight > 0 ? Math.round((sum / totalWeight) * 100) / 100 : null,
    totalWeight: Math.round(totalWeight * 100) / 100,
    gradedCount,
  };
}

export type PlusPointsSummary = {
  plus: number;
  minus: number;
  net: number;
  insufficientCount: number;
  gradedCount: number;
  promoted: boolean;
};

/**
 * Swiss Gymnasium / Matura Pluspunkte calculation (1–6 scale):
 * - Grades >= 4.0 earn `(grade - 4.0) * weight` Pluspunkte.
 * - Grades < 4.0 incur `(4.0 - grade) * (doublePenalty ? 2 : 1) * weight` Minuspunkte (doppelte Kompensation).
 */
export function calcPlusPoints(items: GradeItem[], doublePenalty = true): PlusPointsSummary {
  let plus = 0;
  let minus = 0;
  let insufficientCount = 0;
  let gradedCount = 0;
  const factor = doublePenalty ? 2 : 1;

  for (const it of items) {
    const g = effectiveModuleGrade(it);
    if (g === null || !Number.isFinite(it.weight) || it.weight <= 0) continue;
    gradedCount++;
    if (g >= 4) {
      plus += (g - 4) * it.weight;
    } else {
      minus += (4 - g) * factor * it.weight;
      insufficientCount++;
    }
  }
  const rPlus = Math.round(plus * 100) / 100;
  const rMinus = Math.round(minus * 100) / 100;
  const net = Math.round((rPlus - rMinus) * 100) / 100;
  return {
    plus: rPlus,
    minus: rMinus,
    net,
    insufficientCount,
    gradedCount,
    promoted: gradedCount > 0 && net >= 0 && insufficientCount <= 4,
  };
}

export type TargetResult = {
  needed: number;
  status: 'reachable' | 'guaranteed' | 'impossible';
};

/**
 * Computes the grade required in an upcoming exam/module (with `nextWeight`) to hit `target` average.
 */
export function neededGradeForTarget(
  existing: GradeItem[],
  nextWeight: number,
  target: number,
  system: GradeSystem,
): TargetResult | null {
  if (!Number.isFinite(nextWeight) || nextWeight <= 0 || !Number.isFinite(target)) return null;
  const meta = GRADE_SYSTEM_META[system];
  let sum = 0;
  let wSum = 0;
  for (const it of existing) {
    const g = effectiveModuleGrade(it);
    if (g === null || !Number.isFinite(it.weight) || it.weight <= 0) continue;
    sum += g * it.weight;
    wSum += it.weight;
  }
  const raw = (target * (wSum + nextWeight) - sum) / nextWeight;
  const needed = Math.round(raw * 100) / 100;

  if (meta.higherIsBetter) {
    if (needed <= meta.min) return { needed: meta.min, status: 'guaranteed' };
    if (needed > meta.max) return { needed, status: 'impossible' };
    return { needed, status: 'reachable' };
  } else {
    if (needed >= meta.max) return { needed: meta.max, status: 'guaranteed' };
    if (needed < meta.min) return { needed, status: 'impossible' };
    return { needed, status: 'reachable' };
  }
}

/**
 * Computes the grade required across remaining ungraded sub-parts of a module to achieve `targetModuleGrade`.
 */
export function neededSubGradeForTarget(
  parts: SubGrade[],
  targetModuleGrade: number,
  system: GradeSystem,
): TargetResult | null {
  if (!Number.isFinite(targetModuleGrade)) return null;
  let gradedSum = 0;
  let gradedW = 0;
  let openW = 0;
  for (const p of parts) {
    if (!Number.isFinite(p.weight) || p.weight <= 0) continue;
    if (p.grade !== null && Number.isFinite(p.grade)) {
      gradedSum += p.grade * p.weight;
      gradedW += p.weight;
    } else {
      openW += p.weight;
    }
  }
  if (openW <= 0) return null;
  const meta = GRADE_SYSTEM_META[system];
  const raw = (targetModuleGrade * (gradedW + openW) - gradedSum) / openW;
  const needed = Math.round(raw * 100) / 100;

  if (meta.higherIsBetter) {
    if (needed <= meta.min) return { needed: meta.min, status: 'guaranteed' };
    if (needed > meta.max) return { needed, status: 'impossible' };
    return { needed, status: 'reachable' };
  } else {
    if (needed >= meta.max) return { needed: meta.max, status: 'guaranteed' };
    if (needed < meta.min) return { needed, status: 'impossible' };
    return { needed, status: 'reachable' };
  }
}

export function fmtGrade(n: number): string {
  return n.toFixed(2).replace('.', ',');
}

export function fmtSigned(n: number): string {
  const s = Math.abs(n).toFixed(2).replace('.', ',');
  return n > 0 ? `+${s}` : n < 0 ? `−${s}` : `±${s}`;
}
