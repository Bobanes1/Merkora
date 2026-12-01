export type GradeSystem = 'ch' | 'de';

export type GradeItem = {
  id: string;
  name: string;
  grade: number;
  weight: number; // ECTS or weight factor (> 0)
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

export function isPassing(grade: number, system: GradeSystem): boolean {
  const m = GRADE_SYSTEM_META[system];
  return m.higherIsBetter ? grade >= m.pass : grade <= m.pass;
}

export function calcWeightedAverage(items: GradeItem[]): { average: number | null; totalWeight: number } {
  let sum = 0;
  let totalWeight = 0;
  for (const it of items) {
    if (!Number.isFinite(it.grade) || !Number.isFinite(it.weight) || it.weight <= 0) continue;
    sum += it.grade * it.weight;
    totalWeight += it.weight;
  }
  return {
    average: totalWeight > 0 ? Math.round((sum / totalWeight) * 100) / 100 : null,
    totalWeight: Math.round(totalWeight * 100) / 100,
  };
}

export type TargetResult = {
  needed: number;
  status: 'reachable' | 'guaranteed' | 'impossible';
};

/**
 * Computes the grade required in an upcoming exam (with `nextWeight`) to hit `target` average.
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
    if (!Number.isFinite(it.grade) || !Number.isFinite(it.weight) || it.weight <= 0) continue;
    sum += it.grade * it.weight;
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

export function fmtGrade(n: number): string {
  return n.toFixed(2).replace('.', ',');
}
