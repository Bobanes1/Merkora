export type GradeSystem = 'ch' | 'de' | 'pts' | 'custom';
export type GradeMode = 'ch-gym' | 'ch-uni' | 'de' | 'pts-15' | 'custom';
export type GradeRounding = 'exact' | '0.5' | '0.25' | '0.1';

export type CustomGradeScale = {
  min: number;
  max: number;
  pass: number;
  higherIsBetter: boolean;
  step: number;
};

export type GradeMeta = {
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  pass: number;
  higherIsBetter: boolean;
  step: number;
  defaultTarget: number;
};

export type SubGrade = {
  id: string;
  name: string;
  grade: number | null;
  weight: number; // resolved numeric weight (e.g. 30, 0.3333, 1, 2)
  weightExpr?: string; // original user expression (e.g. "1/3", "30%", "2,5")
};

export type GradeItem = {
  id: string;
  name: string;
  grade: number | null; // null = not yet graded
  weight: number; // ECTS (uni), factor (gym), or fraction
  weightExpr?: string; // original user expression (e.g. "1/2", "5", "0,5")
  semester?: string; // optional semester grouping label
  courseId?: string; // optional link to library course for consistent accent color
  examId?: string; // optional link to Calendar Exam for bidirectional grade sync
  parts?: SubGrade[]; // optional sub-grades (projects, midterms, finals)
};

export const DEFAULT_CUSTOM_SCALE: CustomGradeScale = {
  min: 0,
  max: 100,
  pass: 60,
  higherIsBetter: true,
  step: 1,
};

export type StoredGrades = {
  mode: GradeMode;
  rounding: GradeRounding;
  doublePenalty: boolean;
  maxInsufficient: number;
  customScale: CustomGradeScale;
  useSemesters: boolean;
  semesters: string[];
  activeSemester: string; // '__all__' or semester name
  items: GradeItem[];
  updatedAt?: number;
};

export const DEFAULT_STORED_GRADES: StoredGrades = {
  mode: 'ch-uni',
  rounding: 'exact',
  doublePenalty: true,
  maxInsufficient: 4,
  customScale: { ...DEFAULT_CUSTOM_SCALE },
  useSemesters: false,
  semesters: ['Semester 1', 'Semester 2'],
  activeSemester: '__all__',
  items: [],
};

const VALID_MODES: GradeMode[] = ['ch-gym', 'ch-uni', 'de', 'pts-15', 'custom'];
const VALID_ROUNDING: GradeRounding[] = ['exact', '0.5', '0.25', '0.1'];

/** Normalizes any saved or imported StoredGrades payload into a safe complete object. */
export function normalizeStoredGrades(raw: unknown): StoredGrades | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<StoredGrades>;
  if (!r.mode || !VALID_MODES.includes(r.mode) || !Array.isArray(r.items)) return null;
  return {
    mode: r.mode,
    rounding: r.rounding && VALID_ROUNDING.includes(r.rounding) ? r.rounding : 'exact',
    doublePenalty: r.doublePenalty !== false,
    maxInsufficient: typeof r.maxInsufficient === 'number' && r.maxInsufficient >= 0 ? r.maxInsufficient : 4,
    customScale: r.customScale
      ? {
          min: Number.isFinite(r.customScale.min) ? r.customScale.min : DEFAULT_CUSTOM_SCALE.min,
          max: Number.isFinite(r.customScale.max) ? r.customScale.max : DEFAULT_CUSTOM_SCALE.max,
          pass: Number.isFinite(r.customScale.pass) ? r.customScale.pass : DEFAULT_CUSTOM_SCALE.pass,
          higherIsBetter: r.customScale.higherIsBetter !== false,
          step: Number.isFinite(r.customScale.step) && r.customScale.step > 0 ? r.customScale.step : 0.5,
        }
      : { ...DEFAULT_CUSTOM_SCALE },
    useSemesters: Boolean(r.useSemesters),
    semesters: Array.isArray(r.semesters) && r.semesters.length ? r.semesters : [...DEFAULT_STORED_GRADES.semesters],
    activeSemester: typeof r.activeSemester === 'string' ? r.activeSemester : '__all__',
    items: r.items,
    ...(typeof r.updatedAt === 'number' ? { updatedAt: r.updatedAt } : {}),
  };
}

/** One-time migration helper for legacy localStorage keys (`merkora.grades.v2` / `v1`). */
export function loadLegacyGradesFromLocalStorage(): StoredGrades | null {
  try {
    const rawV2 = JSON.parse(localStorage.getItem('merkora.grades.v2') ?? 'null');
    const normV2 = normalizeStoredGrades(rawV2);
    if (normV2) return normV2;

    const legacy = JSON.parse(localStorage.getItem('merkora.grades.v1') ?? 'null') as { system?: 'ch' | 'de'; items?: GradeItem[] } | null;
    if (legacy && Array.isArray(legacy.items)) {
      const isDummy =
        legacy.items.length === 2 &&
        legacy.items[0]?.id === 'g1' &&
        legacy.items[0]?.name === 'Modul 1' &&
        legacy.items[1]?.id === 'g2' &&
        legacy.items[1]?.name === 'Modul 2';
      if (!isDummy) {
        return {
          ...DEFAULT_STORED_GRADES,
          mode: legacy.system === 'de' ? 'de' : 'ch-uni',
          items: legacy.items.map((it) => ({
            id: it.id,
            name: it.name,
            grade: typeof it.grade === 'number' && Number.isFinite(it.grade) ? it.grade : null,
            weight: Number.isFinite(it.weight) && it.weight > 0 ? it.weight : 5,
            ...(Array.isArray(it.parts) && it.parts.length ? { parts: it.parts } : {}),
          })),
        };
      }
    }
  } catch {
    /* ignore malformed legacy storage */
  }
  return null;
}

export const GRADE_SYSTEM_META: Record<
  'ch' | 'de',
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

export const GRADE_MODE_LIST: { id: GradeMode; label: string; short: string; desc: string }[] = [
  { id: 'ch-gym', label: 'Gymnasium CH (Pluspunkte)', short: 'Gymnasium CH', desc: 'Noten 1–6 mit Plus-/Minuspunkten & Kompensation' },
  { id: 'ch-uni', label: 'Studium CH (1–6 · ECTS)', short: 'Studium CH', desc: 'Noten 1–6 gewichtet nach ECTS oder Faktor' },
  { id: 'de', label: 'Deutschland (1,0–5,0)', short: 'DE 1–5', desc: 'Noten 1,0 (beste) bis 5,0 nach ECTS oder Gewicht' },
  { id: 'pts-15', label: 'Punkte (0–15)', short: 'Punkte 0–15', desc: 'Oberstufen-/Abiturpunkte von 0 bis 15 (ab 5 bestanden)' },
  { id: 'custom', label: 'Eigene Skala', short: 'Eigene Skala', desc: 'Frei konfigurierbare Min-/Max-Werte & Bestehensgrenze' },
];

export const ROUNDING_OPTIONS: { id: GradeRounding; label: string; short: string }[] = [
  { id: 'exact', label: 'Exakt (0,01)', short: 'Exakt' },
  { id: '0.5', label: 'Halbnoten (0,5)', short: '0,5' },
  { id: '0.25', label: 'Viertelnoten (0,25)', short: '0,25' },
  { id: '0.1', label: 'Zehntelnoten (0,1)', short: '0,1' },
];

export function resolveGradeMeta(mode: GradeMode, custom?: CustomGradeScale): GradeMeta {
  if (mode === 'ch-gym') {
    return {
      ...GRADE_SYSTEM_META.ch,
      label: 'Gymnasium CH (1–6)',
      shortLabel: 'Gymnasium CH · Pluspunkte',
    };
  }
  if (mode === 'ch-uni') {
    return {
      ...GRADE_SYSTEM_META.ch,
      label: 'Studium CH (1–6)',
      shortLabel: 'Studium CH (1–6)',
    };
  }
  if (mode === 'de') {
    return {
      ...GRADE_SYSTEM_META.de,
      shortLabel: 'Deutschland (1–5)',
    };
  }
  if (mode === 'pts-15') {
    return {
      label: 'Punkte (0–15)',
      shortLabel: 'Punkte (0–15)',
      min: 0,
      max: 15,
      pass: 5,
      higherIsBetter: true,
      step: 1,
      defaultTarget: 11,
    };
  }
  const c = custom ?? DEFAULT_CUSTOM_SCALE;
  const min = Number.isFinite(c.min) ? c.min : 0;
  const max = Number.isFinite(c.max) && c.max > min ? c.max : min + 10;
  const pass = Number.isFinite(c.pass) ? Math.min(max, Math.max(min, c.pass)) : (min + max) / 2;
  const step = Number.isFinite(c.step) && c.step > 0 ? c.step : 0.5;
  const higherIsBetter = c.higherIsBetter !== false;
  const span = max - min;
  const defaultTarget = higherIsBetter
    ? Math.round((min + span * 0.75) * 100) / 100
    : Math.round((min + span * 0.25) * 100) / 100;
  return {
    label: `Eigene Skala (${min}–${max})`,
    shortLabel: `Skala ${min}–${max}`,
    min,
    max,
    pass,
    higherIsBetter,
    step,
    defaultTarget,
  };
}

export function systemOfMode(mode: GradeMode): GradeSystem {
  if (mode === 'de') return 'de';
  if (mode === 'pts-15') return 'pts';
  if (mode === 'custom') return 'custom';
  return 'ch';
}

function metaFromArg(sysOrMeta: GradeSystem | GradeMeta, custom?: CustomGradeScale): GradeMeta {
  if (typeof sysOrMeta !== 'string') return sysOrMeta;
  if (sysOrMeta === 'de') return resolveGradeMeta('de');
  if (sysOrMeta === 'pts') return resolveGradeMeta('pts-15');
  if (sysOrMeta === 'custom') return resolveGradeMeta('custom', custom);
  return resolveGradeMeta('ch-uni');
}

/**
 * Parses a flexible weight string supporting decimals, German commas, percentages, and fractions.
 * Examples:
 * - "30" -> 30
 * - "30%" -> 30
 * - "12,5%" -> 12.5
 * - "1/3" -> 0.3333333333333333
 * - "2 / 5" -> 0.4
 * - "0,5" -> 0.5
 * Returns null for empty, incomplete ("1/"), non-numeric, or <= 0 values.
 */
export function parseWeightExpr(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/%$/, '');
  if (!cleaned) return null;
  if (cleaned.includes('/')) {
    const parts = cleaned.split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || num <= 0 || den <= 0) return null;
    return num / den;
  }
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

/** Formats a weight for clean display in text inputs, preserving original expressions like "1/3" or "30%". */
export function formatWeightDisplay(weight: number, expr?: string): string {
  if (expr && expr.trim() && parseWeightExpr(expr) !== null) return expr.trim();
  if (!Number.isFinite(weight)) return '';
  const rounded = Math.round(weight * 1000) / 1000;
  return String(rounded).replace('.', ',');
}

/** Applies Swiss/German grade rounding rules. */
export function roundGrade(n: number, rounding: GradeRounding = 'exact'): number {
  if (!Number.isFinite(n)) return n;
  if (rounding === '0.5') return Math.round(n * 2) / 2;
  if (rounding === '0.25') return Math.round(n * 4) / 4;
  if (rounding === '0.1') return Math.round(n * 10) / 10;
  return Math.round(n * 100) / 100;
}

export function isPassing(grade: number, system: GradeSystem | GradeMeta, custom?: CustomGradeScale): boolean {
  const m = metaFromArg(system, custom);
  return m.higherIsBetter ? grade >= m.pass : grade <= m.pass;
}

/**
 * Resolves the effective grade of a module/subject:
 * - If `parts` (Teilnoten) are present, returns the weighted average of all graded sub-parts (or `null` if none graded yet).
 * - Otherwise returns the direct `item.grade` (or `null` if empty).
 */
export function effectiveModuleGrade(item: GradeItem, rounding: GradeRounding = 'exact'): number | null {
  if (item.parts && item.parts.length > 0) {
    let sum = 0;
    let wSum = 0;
    for (const p of item.parts) {
      if (p.grade === null || !Number.isFinite(p.grade) || !Number.isFinite(p.weight) || p.weight <= 0) continue;
      sum += p.grade * p.weight;
      wSum += p.weight;
    }
    return wSum > 0 ? roundGrade(sum / wSum, rounding) : null;
  }
  return item.grade !== null && Number.isFinite(item.grade) ? item.grade : null;
}

export function calcWeightedAverage(
  items: GradeItem[],
  rounding: GradeRounding = 'exact',
): { average: number | null; totalWeight: number; gradedCount: number } {
  let sum = 0;
  let totalWeight = 0;
  let gradedCount = 0;
  for (const it of items) {
    const g = effectiveModuleGrade(it, rounding);
    if (g === null || !Number.isFinite(it.weight) || it.weight <= 0) continue;
    sum += g * it.weight;
    totalWeight += it.weight;
    gradedCount++;
  }
  return {
    average: totalWeight > 0 ? roundGrade(sum / totalWeight, rounding) : null,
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
export function calcPlusPoints(
  items: GradeItem[],
  doublePenalty = true,
  maxInsufficient = 4,
  rounding: GradeRounding = 'exact',
): PlusPointsSummary {
  let plus = 0;
  let minus = 0;
  let insufficientCount = 0;
  let gradedCount = 0;
  const factor = doublePenalty ? 2 : 1;

  for (const it of items) {
    const g = effectiveModuleGrade(it, rounding);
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
    promoted: gradedCount > 0 && net >= 0 && insufficientCount <= maxInsufficient,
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
  system: GradeSystem | GradeMeta,
  rounding: GradeRounding = 'exact',
): TargetResult | null {
  if (!Number.isFinite(nextWeight) || nextWeight <= 0 || !Number.isFinite(target)) return null;
  const meta = metaFromArg(system);
  let sum = 0;
  let wSum = 0;
  for (const it of existing) {
    const g = effectiveModuleGrade(it, rounding);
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
  system: GradeSystem | GradeMeta,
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
  const meta = metaFromArg(system);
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

export type GradeQuality = 'great' | 'good' | 'warn' | 'bad' | 'empty';

/** Normalizes any grade value onto [0, 1] for visual gauges and bar charts (1 = best possible). */
export function gradeScoreRatio(grade: number, meta: GradeMeta): number {
  if (!Number.isFinite(grade) || meta.max === meta.min) return 0;
  const raw = meta.higherIsBetter
    ? (grade - meta.min) / (meta.max - meta.min)
    : (meta.max - grade) / (meta.max - meta.min);
  return Math.min(1, Math.max(0, raw));
}

/** Semantic grade quality bucket for color-coded pills and chart bars across all scales. */
export function gradeQuality(grade: number | null, meta: GradeMeta): GradeQuality {
  if (grade === null || !Number.isFinite(grade)) return 'empty';
  if (!isPassing(grade, meta)) return 'bad';
  const score = gradeScoreRatio(grade, meta);
  const passRatio = gradeScoreRatio(meta.pass, meta);
  if (score >= passRatio + (1 - passRatio) * 0.55) return 'great';
  if (score >= passRatio + (1 - passRatio) * 0.18) return 'good';
  return 'warn';
}

/**
 * Inserts or updates an Exam's grade in the Grade Calculator store (`StoredGrades`),
 * matching by `examId` first, then `courseId`, then normalized title.
 */
export function upsertExamGrade(
  grades: StoredGrades,
  exam: { id: string; title: string; courseId?: string },
  grade: number | null,
  weight?: number,
): StoredGrades {
  const norm = exam.title.trim().toLowerCase();
  const idx = grades.items.findIndex(
    (it) =>
      it.examId === exam.id ||
      (exam.courseId && it.courseId === exam.courseId && it.name.trim().toLowerCase() === norm) ||
      it.name.trim().toLowerCase() === norm,
  );
  const w = weight && Number.isFinite(weight) && weight > 0 ? weight : undefined;
  if (idx >= 0) {
    const items = grades.items.map((it, i) =>
      i === idx
        ? {
            ...it,
            examId: exam.id,
            ...(exam.courseId && !it.courseId ? { courseId: exam.courseId } : {}),
            grade,
            ...(w ? { weight: w, weightExpr: String(w) } : {}),
          }
        : it,
    );
    return { ...grades, items, updatedAt: Date.now() };
  }
  const defW = grades.mode === 'ch-gym' || grades.mode === 'pts-15' ? 1 : 5;
  const newItem: GradeItem = {
    id: `ge_${exam.id}`,
    name: exam.title.trim(),
    grade,
    weight: w ?? defW,
    weightExpr: String(w ?? defW),
    examId: exam.id,
    ...(exam.courseId ? { courseId: exam.courseId } : {}),
    ...(grades.useSemesters && grades.activeSemester !== '__all__' ? { semester: grades.activeSemester } : {}),
  };
  return { ...grades, items: [...grades.items, newItem], updatedAt: Date.now() };
}
