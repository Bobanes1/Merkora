/**
 * Deterministic offline engines for Merkora CS & 2D Geometry Labs:
 * - A) SQL-Flow Relational Engine (JOIN, WHERE, GROUP BY, HAVING, ORDER BY)
 * - B) Safe Regex Evaluator (with ReDoS/length guards) & DEA/NEA Automaton Engine
 * - C) 2D Geometry, Vectors, Triangle, Unit Circle & Forces Engine
 */

/* ============================================================================
   A) SQL-FLOW RELATIONEN-ENGINE
   ============================================================================ */

export type SqlCell = string | number | null;
export type SqlRow = Record<string, SqlCell>;

export type SqlTable = {
  name: string;
  columns: string[];
  rows: SqlRow[];
};

export type SqlOperator = '=' | '!=' | '>' | '<' | '>=' | '<=';
export type SqlJoinType = 'INNER' | 'LEFT';
export type SqlAggregateOp = 'COUNT' | 'SUM' | 'AVG';

export type SqlJoinStep = {
  id?: string;
  enabled?: boolean;
  kind: 'join';
  joinType: SqlJoinType;
  rightTable: string;
  leftKey: string;
  rightKey: string;
};

export type SqlWhereStep = {
  id?: string;
  enabled?: boolean;
  kind: 'where';
  column: string;
  op: SqlOperator;
  value: string | number;
};

export type SqlGroupByStep = {
  id?: string;
  enabled?: boolean;
  kind: 'groupBy';
  groupColumn: string;
  aggregate: SqlAggregateOp;
  aggColumn: string;
  alias?: string;
};

export type SqlHavingStep = {
  id?: string;
  enabled?: boolean;
  kind: 'having';
  column: string;
  op: SqlOperator;
  value: number;
};

export type SqlOrderByStep = {
  id?: string;
  enabled?: boolean;
  kind: 'orderBy';
  column: string;
  direction: 'ASC' | 'DESC';
};

export type SqlStep =
  | SqlJoinStep
  | SqlWhereStep
  | SqlGroupByStep
  | SqlHavingStep
  | SqlOrderByStep;

export type SqlJoinPair = {
  leftIndex: number;
  rightIndex: number | null;
  matched: boolean;
  joinKeyValue: SqlCell;
  colorIndex: number;
};

export type SqlGroupBucket = {
  key: SqlCell;
  rowIndices: number[];
  rows: SqlRow[];
  aggregateValue: number;
  aggregateLabel: string;
};

export type SqlPipelineStage = {
  stepIndex: number;
  step: SqlStep | null;
  label: string;
  sqlFragment: string;
  columns: string[];
  rows: SqlRow[];
  inputRowCount: number;
  filteredOutIndices: number[];
  keptIndices: number[];
  joinPairs?: SqlJoinPair[];
  unmatchedLeftIndices?: number[];
  unmatchedRightIndices?: number[];
  groupBuckets?: SqlGroupBucket[];
};

export type SqlPipelineResult = {
  baseTable: SqlTable;
  rightTable?: SqlTable;
  stages: SqlPipelineStage[];
  finalColumns: string[];
  finalRows: SqlRow[];
  sqlQuery: string;
};

export type SqlDatasetPreset = {
  id: string;
  title: string;
  description: string;
  tables: SqlTable[];
  defaultSteps: SqlStep[];
  missionHint: string;
};

function toNumeric(v: SqlCell): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const trimmed = v.trim();
    if (!trimmed) return null;
    const n = Number(trimmed.replace(',', '.'));
    if (Number.isFinite(n)) return n;
  }
  return null;
}

export function sqlValuesEqual(a: SqlCell, b: SqlCell): boolean {
  if (a === null || a === undefined || b === null || b === undefined) return false;
  const na = toNumeric(a);
  const nb = toNumeric(b);
  if (na !== null && nb !== null) return Math.abs(na - nb) < 1e-9;
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

export function compareSqlValues(left: SqlCell, op: SqlOperator, right: SqlCell): boolean {
  if (left === null || left === undefined || right === null || right === undefined) {
    return false;
  }
  const nl = toNumeric(left);
  const nr = toNumeric(right);
  if (nl !== null && nr !== null) {
    switch (op) {
      case '=':
        return Math.abs(nl - nr) < 1e-9;
      case '!=':
        return Math.abs(nl - nr) >= 1e-9;
      case '>':
        return nl > nr;
      case '<':
        return nl < nr;
      case '>=':
        return nl >= nr;
      case '<=':
        return nl <= nr;
    }
  }
  const sl = String(left).trim().toLowerCase();
  const sr = String(right).trim().toLowerCase();
  switch (op) {
    case '=':
      return sl === sr;
    case '!=':
      return sl !== sr;
    case '>':
      return sl > sr;
    case '<':
      return sl < sr;
    case '>=':
      return sl >= sr;
    case '<=':
      return sl <= sr;
  }
}

function resolveColumnName(columns: string[], requested: string): string {
  if (columns.includes(requested)) return requested;
  const lower = requested.toLowerCase();
  const exactCi = columns.find((c) => c.toLowerCase() === lower);
  if (exactCi) return exactCi;
  // Match suffix after table prefix (e.g. "betrag" matches "bestellungen.betrag")
  const suffix = columns.find((c) => c.toLowerCase().endsWith(`.${lower}`));
  if (suffix) return suffix;
  // Match stripped prefix (e.g. "kunden.stadt" matches "stadt")
  const dotIdx = lower.lastIndexOf('.');
  if (dotIdx >= 0) {
    const bare = lower.slice(dotIdx + 1);
    const bareMatch = columns.find((c) => c.toLowerCase() === bare);
    if (bareMatch) return bareMatch;
  }
  return requested;
}

function formatSqlLiteral(val: string | number): string {
  if (typeof val === 'number') return String(val);
  const num = toNumeric(val);
  if (num !== null && /^\s*-?\d+(\.\d+)?\s*$/.test(val)) return String(num);
  return `'${val.replace(/'/g, "''")}'`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Deterministic SQL relational pipeline evaluator.
 * Always computes every intermediate stage, join mapping, filtered-out row indices,
 * and group buckets locally from the source tables.
 */
export function runSqlPipeline(tables: SqlTable[], steps: SqlStep[]): SqlPipelineResult {
  const baseTable: SqlTable = tables[0] ?? { name: 'tabelle', columns: [], rows: [] };
  const tableMap = new Map<string, SqlTable>();
  for (const t of tables) {
    tableMap.set(t.name.toLowerCase(), t);
  }

  let currentColumns = [...baseTable.columns];
  let currentRows: SqlRow[] = baseTable.rows.map((r) => ({ ...r }));
  let joinedRightTable: SqlTable | undefined = tables[1];

  const stages: SqlPipelineStage[] = [
    {
      stepIndex: -1,
      step: null,
      label: `FROM ${baseTable.name}`,
      sqlFragment: `FROM ${baseTable.name}`,
      columns: [...currentColumns],
      rows: currentRows.map((r) => ({ ...r })),
      inputRowCount: currentRows.length,
      filteredOutIndices: [],
      keptIndices: currentRows.map((_, i) => i),
    },
  ];

  let selectClause = 'SELECT *';
  const queryParts: string[] = [`FROM ${baseTable.name}`];

  steps.forEach((step, idx) => {
    if (step.enabled === false) return;

    if (step.kind === 'join') {
      const right =
        tableMap.get(step.rightTable.toLowerCase()) ??
        tables.find((t) => t.name !== baseTable.name) ??
        tables[1];
      if (!right) return;
      joinedRightTable = right;

      const leftCol = resolveColumnName(currentColumns, step.leftKey);
      const rightCol = resolveColumnName(right.columns, step.rightKey);

      // Build output column mapping avoiding collisions
      const rightColMap: { orig: string; out: string }[] = right.columns.map((rc) => {
        if (currentColumns.includes(rc)) {
          return { orig: rc, out: `${right.name}.${rc}` };
        }
        return { orig: rc, out: rc };
      });
      const nextColumns = [...currentColumns, ...rightColMap.map((m) => m.out)];

      const nextRows: SqlRow[] = [];
      const joinPairs: SqlJoinPair[] = [];
      const unmatchedLeftIndices: number[] = [];
      const matchedRightSet = new Set<number>();
      const filteredOutIndices: number[] = [];
      const keptIndices: number[] = [];

      currentRows.forEach((lRow, li) => {
        const lVal = lRow[leftCol] ?? null;
        const matches: number[] = [];
        right.rows.forEach((rRow, ri) => {
          const rVal = rRow[rightCol] ?? null;
          if (sqlValuesEqual(lVal, rVal)) {
            matches.push(ri);
          }
        });

        if (matches.length > 0) {
          keptIndices.push(li);
          for (const ri of matches) {
            matchedRightSet.add(ri);
            const rRow = right.rows[ri];
            const merged: SqlRow = { ...lRow };
            for (const m of rightColMap) {
              merged[m.out] = rRow[m.orig] ?? null;
            }
            nextRows.push(merged);
            joinPairs.push({
              leftIndex: li,
              rightIndex: ri,
              matched: true,
              joinKeyValue: lVal,
              colorIndex: li,
            });
          }
        } else {
          unmatchedLeftIndices.push(li);
          if (step.joinType === 'LEFT') {
            keptIndices.push(li);
            const merged: SqlRow = { ...lRow };
            for (const m of rightColMap) {
              merged[m.out] = null;
            }
            nextRows.push(merged);
            joinPairs.push({
              leftIndex: li,
              rightIndex: null,
              matched: false,
              joinKeyValue: lVal,
              colorIndex: li,
            });
          } else {
            filteredOutIndices.push(li);
          }
        }
      });

      const unmatchedRightIndices: number[] = [];
      right.rows.forEach((_, ri) => {
        if (!matchedRightSet.has(ri)) unmatchedRightIndices.push(ri);
      });

      const fragment = `${step.joinType} JOIN ${right.name} ON ${baseTable.name}.${leftCol} = ${right.name}.${rightCol}`;
      queryParts.push(fragment);

      stages.push({
        stepIndex: idx,
        step,
        label: `${step.joinType} JOIN ${right.name}`,
        sqlFragment: fragment,
        columns: [...nextColumns],
        rows: nextRows.map((r) => ({ ...r })),
        inputRowCount: currentRows.length,
        filteredOutIndices,
        keptIndices,
        joinPairs,
        unmatchedLeftIndices,
        unmatchedRightIndices,
      });

      currentColumns = nextColumns;
      currentRows = nextRows;
      return;
    }

    if (step.kind === 'where') {
      const col = resolveColumnName(currentColumns, step.column);
      const filteredOutIndices: number[] = [];
      const keptIndices: number[] = [];
      const nextRows: SqlRow[] = [];

      currentRows.forEach((row, ri) => {
        const val = row[col] ?? null;
        if (compareSqlValues(val, step.op, step.value)) {
          keptIndices.push(ri);
          nextRows.push({ ...row });
        } else {
          filteredOutIndices.push(ri);
        }
      });

      const fragment = `WHERE ${col} ${step.op} ${formatSqlLiteral(step.value)}`;
      queryParts.push(fragment);

      stages.push({
        stepIndex: idx,
        step,
        label: `WHERE ${col} ${step.op} ${step.value}`,
        sqlFragment: fragment,
        columns: [...currentColumns],
        rows: nextRows.map((r) => ({ ...r })),
        inputRowCount: currentRows.length,
        filteredOutIndices,
        keptIndices,
      });

      currentRows = nextRows;
      return;
    }

    if (step.kind === 'groupBy') {
      const grpCol = resolveColumnName(currentColumns, step.groupColumn);
      const isStar = step.aggColumn === '*';
      const aggCol = isStar ? '*' : resolveColumnName(currentColumns, step.aggColumn);
      const alias = step.alias?.trim() || `${step.aggregate.toLowerCase()}_${isStar ? 'zeilen' : aggCol.replace(/\./g, '_')}`;

      const order: string[] = [];
      const bucketMap = new Map<string, { key: SqlCell; rowIndices: number[]; rows: SqlRow[] }>();

      currentRows.forEach((row, ri) => {
        const rawKey = row[grpCol] ?? null;
        const mapKey = rawKey === null ? '__SQL_NULL__' : `v:${String(rawKey)}`;
        let entry = bucketMap.get(mapKey);
        if (!entry) {
          entry = { key: rawKey, rowIndices: [], rows: [] };
          bucketMap.set(mapKey, entry);
          order.push(mapKey);
        }
        entry.rowIndices.push(ri);
        entry.rows.push({ ...row });
      });

      const groupBuckets: SqlGroupBucket[] = [];
      const nextRows: SqlRow[] = [];

      for (const mk of order) {
        const entry = bucketMap.get(mk)!;
        let aggValue = 0;
        if (step.aggregate === 'COUNT') {
          if (isStar) {
            aggValue = entry.rows.length;
          } else {
            aggValue = entry.rows.filter((r) => r[aggCol] !== null && r[aggCol] !== undefined).length;
          }
        } else {
          const nums = entry.rows
            .map((r) => toNumeric(r[aggCol] ?? null))
            .filter((n): n is number => n !== null);
          const sum = nums.reduce((acc, v) => acc + v, 0);
          aggValue = step.aggregate === 'SUM' ? round2(sum) : nums.length > 0 ? round2(sum / nums.length) : 0;
        }
        const aggregateLabel = `${step.aggregate}(${aggCol}) = ${aggValue}`;
        groupBuckets.push({
          key: entry.key,
          rowIndices: entry.rowIndices,
          rows: entry.rows,
          aggregateValue: aggValue,
          aggregateLabel,
        });
        nextRows.push({
          [grpCol]: entry.key,
          [alias]: aggValue,
        });
      }

      const nextColumns = [grpCol, alias];
      selectClause = `SELECT ${grpCol}, ${step.aggregate}(${aggCol}) AS ${alias}`;
      const fragment = `GROUP BY ${grpCol}`;
      queryParts.push(fragment);

      stages.push({
        stepIndex: idx,
        step,
        label: `GROUP BY ${grpCol} (${step.aggregate})`,
        sqlFragment: fragment,
        columns: [...nextColumns],
        rows: nextRows.map((r) => ({ ...r })),
        inputRowCount: currentRows.length,
        filteredOutIndices: [],
        keptIndices: currentRows.map((_, i) => i),
        groupBuckets,
      });

      currentColumns = nextColumns;
      currentRows = nextRows;
      return;
    }

    if (step.kind === 'having') {
      const col = resolveColumnName(currentColumns, step.column);
      const filteredOutIndices: number[] = [];
      const keptIndices: number[] = [];
      const nextRows: SqlRow[] = [];

      currentRows.forEach((row, ri) => {
        const val = row[col] ?? null;
        if (compareSqlValues(val, step.op, step.value)) {
          keptIndices.push(ri);
          nextRows.push({ ...row });
        } else {
          filteredOutIndices.push(ri);
        }
      });

      const fragment = `HAVING ${col} ${step.op} ${step.value}`;
      queryParts.push(fragment);

      stages.push({
        stepIndex: idx,
        step,
        label: `HAVING ${col} ${step.op} ${step.value}`,
        sqlFragment: fragment,
        columns: [...currentColumns],
        rows: nextRows.map((r) => ({ ...r })),
        inputRowCount: currentRows.length,
        filteredOutIndices,
        keptIndices,
      });

      currentRows = nextRows;
      return;
    }

    if (step.kind === 'orderBy') {
      const col = resolveColumnName(currentColumns, step.column);
      const dir = step.direction === 'DESC' ? -1 : 1;
      const indexed = currentRows.map((row, ri) => ({ row: { ...row }, ri }));
      indexed.sort((a, b) => {
        const va = a.row[col] ?? null;
        const vb = b.row[col] ?? null;
        if (va === null && vb === null) return a.ri - b.ri;
        if (va === null) return 1;
        if (vb === null) return -1;
        const na = toNumeric(va);
        const nb = toNumeric(vb);
        if (na !== null && nb !== null) {
          if (na !== nb) return (na - nb) * dir;
          return a.ri - b.ri;
        }
        const cmp = String(va).localeCompare(String(vb), 'de', { sensitivity: 'base' });
        return cmp !== 0 ? cmp * dir : a.ri - b.ri;
      });

      const nextRows = indexed.map((x) => x.row);
      const fragment = `ORDER BY ${col} ${step.direction}`;
      queryParts.push(fragment);

      stages.push({
        stepIndex: idx,
        step,
        label: `ORDER BY ${col} ${step.direction}`,
        sqlFragment: fragment,
        columns: [...currentColumns],
        rows: nextRows.map((r) => ({ ...r })),
        inputRowCount: currentRows.length,
        filteredOutIndices: [],
        keptIndices: indexed.map((x) => x.ri),
      });

      currentRows = nextRows;
    }
  });

  const sqlQuery = `${selectClause}\n${queryParts.join('\n')};`;

  return {
    baseTable,
    rightTable: joinedRightTable,
    stages,
    finalColumns: currentColumns,
    finalRows: currentRows,
    sqlQuery,
  };
}

export const SQL_DATASET_PRESETS: SqlDatasetPreset[] = [
  {
    id: 'kunden_bestellungen',
    title: 'Kunden & Bestellungen',
    description: 'Klassischer E-Commerce-Join: Wer hat bestellt, und wer bleibt bei LEFT JOIN als NULL erhalten?',
    tables: [
      {
        name: 'kunden',
        columns: ['kunde_id', 'name', 'stadt'],
        rows: [
          { kunde_id: 1, name: 'Anna', stadt: 'Zürich' },
          { kunde_id: 2, name: 'Ben', stadt: 'Bern' },
          { kunde_id: 3, name: 'Clara', stadt: 'Basel' },
          { kunde_id: 4, name: 'David', stadt: 'Zürich' },
        ],
      },
      {
        name: 'bestellungen',
        columns: ['best_id', 'kunde_id', 'betrag', 'status'],
        rows: [
          { best_id: 101, kunde_id: 1, betrag: 120, status: 'bezahlt' },
          { best_id: 102, kunde_id: 1, betrag: 85, status: 'bezahlt' },
          { best_id: 103, kunde_id: 2, betrag: 45, status: 'offen' },
          { best_id: 104, kunde_id: 4, betrag: 210, status: 'bezahlt' },
          { best_id: 105, kunde_id: 9, betrag: 60, status: 'bezahlt' },
        ],
      },
    ],
    defaultSteps: [
      {
        id: 'step-join',
        enabled: true,
        kind: 'join',
        joinType: 'LEFT',
        rightTable: 'bestellungen',
        leftKey: 'kunde_id',
        rightKey: 'kunde_id',
      },
      {
        id: 'step-where',
        enabled: false,
        kind: 'where',
        column: 'betrag',
        op: '>=',
        value: 80,
      },
      {
        id: 'step-group',
        enabled: false,
        kind: 'groupBy',
        groupColumn: 'name',
        aggregate: 'SUM',
        aggColumn: 'betrag',
        alias: 'umsatz',
      },
      {
        id: 'step-order',
        enabled: false,
        kind: 'orderBy',
        column: 'betrag',
        direction: 'DESC',
      },
    ],
    missionHint: 'Wechsle zwischen INNER und LEFT JOIN, um zu sehen, was mit Clara (kunde_id = 3) passiert.',
  },
  {
    id: 'studierende_kurse',
    title: 'Studierende & Kurse',
    description: 'Prüfungsergebnisse pro Person zusammenführen, filtern und Durchschnittspunkte gruppieren.',
    tables: [
      {
        name: 'studierende',
        columns: ['matrikel', 'name', 'semester'],
        rows: [
          { matrikel: 10, name: 'Lina', semester: 2 },
          { matrikel: 11, name: 'Marco', semester: 4 },
          { matrikel: 12, name: 'Nora', semester: 2 },
          { matrikel: 13, name: 'Timo', semester: 6 },
        ],
      },
      {
        name: 'belegungen',
        columns: ['beleg_id', 'matrikel', 'kurs', 'punkte'],
        rows: [
          { beleg_id: 1, matrikel: 10, kurs: 'Datenbanken', punkte: 92 },
          { beleg_id: 2, matrikel: 10, kurs: 'Algorithmen', punkte: 84 },
          { beleg_id: 3, matrikel: 11, kurs: 'Datenbanken', punkte: 76 },
          { beleg_id: 4, matrikel: 13, kurs: 'KI-Grundlagen', punkte: 95 },
        ],
      },
    ],
    defaultSteps: [
      {
        id: 'step-join',
        enabled: true,
        kind: 'join',
        joinType: 'INNER',
        rightTable: 'belegungen',
        leftKey: 'matrikel',
        rightKey: 'matrikel',
      },
      {
        id: 'step-where',
        enabled: true,
        kind: 'where',
        column: 'punkte',
        op: '>=',
        value: 80,
      },
      {
        id: 'step-group',
        enabled: false,
        kind: 'groupBy',
        groupColumn: 'name',
        aggregate: 'AVG',
        aggColumn: 'punkte',
        alias: 'schnitt',
      },
      {
        id: 'step-order',
        enabled: true,
        kind: 'orderBy',
        column: 'punkte',
        direction: 'DESC',
      },
    ],
    missionHint: 'Aktiviere GROUP BY, um die Durchschnittspunkte (AVG) pro Person zu berechnen.',
  },
  {
    id: 'filme_bewertungen',
    title: 'Filme & Bewertungen',
    description: 'Film-Katalog mit Nutzersternen verknüpfen – inkl. Film ohne Bewertungen.',
    tables: [
      {
        name: 'filme',
        columns: ['film_id', 'titel', 'genre'],
        rows: [
          { film_id: 1, titel: 'Interstellar', genre: 'Sci-Fi' },
          { film_id: 2, titel: 'Spirited Away', genre: 'Anime' },
          { film_id: 3, titel: 'Arrival', genre: 'Sci-Fi' },
          { film_id: 4, titel: 'Indie-Debüt', genre: 'Drama' },
        ],
      },
      {
        name: 'bewertungen',
        columns: ['bew_id', 'film_id', 'sterne', 'reviewer'],
        rows: [
          { bew_id: 51, film_id: 1, sterne: 5, reviewer: 'Lea' },
          { bew_id: 52, film_id: 1, sterne: 4, reviewer: 'Jan' },
          { bew_id: 53, film_id: 2, sterne: 5, reviewer: 'Mia' },
          { bew_id: 54, film_id: 3, sterne: 4, reviewer: 'Lea' },
          { bew_id: 55, film_id: 3, sterne: 5, reviewer: 'Tom' },
        ],
      },
    ],
    defaultSteps: [
      {
        id: 'step-join',
        enabled: true,
        kind: 'join',
        joinType: 'LEFT',
        rightTable: 'bewertungen',
        leftKey: 'film_id',
        rightKey: 'film_id',
      },
      {
        id: 'step-where',
        enabled: false,
        kind: 'where',
        column: 'genre',
        op: '=',
        value: 'Sci-Fi',
      },
      {
        id: 'step-group',
        enabled: true,
        kind: 'groupBy',
        groupColumn: 'titel',
        aggregate: 'AVG',
        aggColumn: 'sterne',
        alias: 'avg_sterne',
      },
      {
        id: 'step-order',
        enabled: true,
        kind: 'orderBy',
        column: 'avg_sterne',
        direction: 'DESC',
      },
    ],
    missionHint: 'Sieh dir im GROUP BY-Schritt an, wie Bewertungen pro Film in Karten gefaltet werden.',
  },
];

/* ============================================================================
   B) REGEX- & DEA/NEA-AUTOMATEN-ENGINE
   ============================================================================ */

export type RegexMatchSpan = {
  start: number;
  end: number;
  text: string;
  index: number;
  groups: string[];
};

export type RegexTestCaseResult = {
  input: string;
  expected: boolean;
  actual: boolean;
  passed: boolean;
};

export type RegexEvalResult = {
  valid: boolean;
  error?: string;
  pattern: string;
  flags: string;
  matches: RegexMatchSpan[];
  truncated?: boolean;
  mustMatchResults: RegexTestCaseResult[];
  mustRejectResults: RegexTestCaseResult[];
  allPassed: boolean;
};

export type RegexChallengePreset = {
  id: string;
  title: string;
  description: string;
  text: string;
  initialPattern: string;
  flags?: string;
  mustMatch: string[];
  mustReject: string[];
  hint: string;
};

const MAX_REGEX_PATTERN_LEN = 200;
const MAX_REGEX_TEXT_LEN = 12000;
const MAX_REGEX_MATCHES = 500;

/**
 * Heuristic static guard against catastrophic backtracking (ReDoS),
 * e.g., nested quantifiers like `(a+)+`, `([a-z]*)*`, `(a|aa)+`, `(.+){2,}`.
 */
function hasSuspiciousNestedQuantifier(pattern: string): boolean {
  // Strip escaped chars so literal \+ or \( do not trigger false positives
  const cleaned = pattern.replace(/\\./g, 'X');
  // Look for a group containing a quantifier (+, *, {m,}) immediately followed by another quantifier
  const nestedGroupQuant = /\([^()]*([+*]|\{\d+,\d*\})[^()]*\)\s*([+*]|\{\d+,\d*\})/;
  if (nestedGroupQuant.test(cleaned)) return true;
  // Adjacent quantifiers on the same token (except lazy ?), e.g. a++ or a**
  if (/[+*]{2,}/.test(cleaned)) return true;
  return false;
}

export function evaluateRegexSafe(
  pattern: string,
  flags: string,
  text: string,
  mustMatch: string[] = [],
  mustReject: string[] = [],
): RegexEvalResult {
  const safeFlags = Array.from(new Set(flags.split('').filter((f) => 'gimu'.includes(f)))).join('');
  const emptyFail = (error: string): RegexEvalResult => ({
    valid: false,
    error,
    pattern,
    flags: safeFlags,
    matches: [],
    mustMatchResults: mustMatch.map((input) => ({ input, expected: true, actual: false, passed: false })),
    mustRejectResults: mustReject.map((input) => ({ input, expected: false, actual: false, passed: false })),
    allPassed: false,
  });

  if (pattern.length > MAX_REGEX_PATTERN_LEN) {
    return emptyFail(`Muster zu lang (maximal ${MAX_REGEX_PATTERN_LEN} Zeichen).`);
  }
  if (hasSuspiciousNestedQuantifier(pattern)) {
    return emptyFail('Verschachtelte Quantoren erkannt (ReDoS-Schutz) – bitte vereinfachen.');
  }

  if (pattern.length === 0) {
    return {
      valid: true,
      pattern,
      flags: safeFlags,
      matches: [],
      mustMatchResults: mustMatch.map((input) => ({ input, expected: true, actual: false, passed: false })),
      mustRejectResults: mustReject.map((input) => ({ input, expected: false, actual: false, passed: true })),
      allPassed: false,
    };
  }

  let globalRe: RegExp;
  let testRe: RegExp;
  try {
    const gFlags = safeFlags.includes('g') ? safeFlags : `${safeFlags}g`;
    const tFlags = safeFlags.replace(/g/g, '');
    globalRe = new RegExp(pattern, gFlags);
    testRe = new RegExp(pattern, tFlags);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Ungültiger regulärer Ausdruck';
    return emptyFail(msg);
  }

  const clippedText = text.length > MAX_REGEX_TEXT_LEN ? text.slice(0, MAX_REGEX_TEXT_LEN) : text;
  const matches: RegexMatchSpan[] = [];
  let truncated = false;

  try {
    let safetySteps = 0;
    let m: RegExpExecArray | null;
    while ((m = globalRe.exec(clippedText)) !== null) {
      safetySteps += 1;
      if (safetySteps > MAX_REGEX_MATCHES) {
        truncated = true;
        break;
      }
      const matchedText = m[0];
      const start = m.index;
      const end = start + matchedText.length;
      if (matchedText.length > 0) {
        matches.push({
          start,
          end,
          text: matchedText,
          index: matches.length,
          groups: m.slice(1).map((g) => (g === undefined ? '' : g)),
        });
      } else {
        // Prevent infinite loop on zero-length matches
        globalRe.lastIndex += 1;
      }
      if (globalRe.lastIndex > clippedText.length) break;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Fehler bei der Auswertung';
    return emptyFail(msg);
  }

  const mustMatchResults: RegexTestCaseResult[] = mustMatch.map((input) => {
    const actual = testRe.test(input);
    return { input, expected: true, actual, passed: actual === true };
  });

  const mustRejectResults: RegexTestCaseResult[] = mustReject.map((input) => {
    const actual = testRe.test(input);
    return { input, expected: false, actual, passed: actual === false };
  });

  const totalTests = mustMatchResults.length + mustRejectResults.length;
  const allPassed =
    totalTests > 0 &&
    mustMatchResults.every((r) => r.passed) &&
    mustRejectResults.every((r) => r.passed);

  return {
    valid: true,
    pattern,
    flags: safeFlags,
    matches,
    truncated,
    mustMatchResults,
    mustRejectResults,
    allPassed,
  };
}

export const REGEX_CHALLENGES: RegexChallengePreset[] = [
  {
    id: 'ch-plz',
    title: 'Schweizer PLZ (4-stellig)',
    description: 'Finde gültige 4-stellige CH-Postleitzahlen (1000–9999, erste Ziffer 1–9).',
    text: 'Filialen: Zürich 8001, Bern 3011, Basel 4051, St. Gallen 9000.\nUngültig: 0123 (beginnt mit 0), 800 (zu kurz), 80012 (zu lang).',
    initialPattern: '\\d{4}',
    flags: 'gm',
    mustMatch: ['8001', '3011', '9000', '1000'],
    mustReject: ['0123', '800', '80012', 'ABCD'],
    hint: 'Nutze Anker ^ und $ sowie [1-9] für die erste Ziffer: ^[1-9]\\d{3}$',
  },
  {
    id: 'email',
    title: 'E-Mail-Adresse',
    description: 'Erkenne einfache E-Mail-Adressen im Format benutzer@domain.tld.',
    text: 'Kontakt: anna.meier@uni.ch oder support_42@merkora.io.\nFalsch: max@, @schule.de, hallo welt@test.de.',
    initialPattern: '[\\w.-]+@[\\w.-]+',
    flags: 'gm',
    mustMatch: ['anna@uni.ch', 'max.muster@schule.de', 'dev_42@merkora.io'],
    mustReject: ['anna@', '@uni.ch', 'keine-mail', 'a b@c.de', 'x@domain'],
    hint: 'Verlange eine Domain-Endung mit Punkt und mindestens 2 Buchstaben: ^[\\w.-]+@[\\w-]+\\.[a-zA-Z]{2,}$',
  },
  {
    id: 'iso-date',
    title: 'ISO-Datum (JJJJ-MM-TT)',
    description: 'Prüfe Datumsangaben im strengen ISO-8601-Format mit 4-stelligem Jahr.',
    text: 'Prüfungen am 2026-06-15 und 2026-12-03.\nNicht normgerecht: 15.06.2026, 26-06-15, 2026-6-5.',
    initialPattern: '(\\d{4})-(\\d{2})-(\\d{2})',
    flags: 'gm',
    mustMatch: ['2026-06-15', '1999-12-31', '2025-01-09'],
    mustReject: ['26-06-15', '2026/06/15', '2026-6-5', '15.06.2026'],
    hint: 'Mit ^ und $ prüfst du das ganze Wort: ^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$',
  },
];

/* ---------- DEA / NEA Automaten-Engine ---------- */

export type AutomatonState = {
  id: string;
  label?: string;
  x: number;
  y: number;
  isStart?: boolean;
  isAccept?: boolean;
};

export type AutomatonTransition = {
  id: string;
  from: string;
  to: string;
  symbol: string;
};

export type AutomatonTestCase = {
  input: string;
  shouldAccept: boolean;
};

export type AutomatonSpec = {
  id?: string;
  title?: string;
  description?: string;
  alphabet: string[];
  states: AutomatonState[];
  transitions: AutomatonTransition[];
  sampleInput?: string;
  tests?: AutomatonTestCase[];
};

export type AutomatonStepTrace = {
  stepIndex: number;
  char: string | null;
  activeStates: string[];
  usedTransitionIds: string[];
  deadEnd: boolean;
};

export type AutomatonRunResult = {
  input: string;
  steps: AutomatonStepTrace[];
  finalStates: string[];
  accepted: boolean;
  isNfa: boolean;
};

export type AutomatonTestResult = {
  input: string;
  shouldAccept: boolean;
  accepted: boolean;
  passed: boolean;
};

const EPSILON_TOKENS = new Set(['ε', 'eps', 'epsilon', 'λ', '']);

export function expandTransitionSymbols(symbol: string): string[] {
  if (symbol.trim() === '' || EPSILON_TOKENS.has(symbol.trim().toLowerCase())) {
    return ['ε'];
  }
  return symbol
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => (EPSILON_TOKENS.has(s.toLowerCase()) ? 'ε' : s));
}

export function isAutomatonNfa(spec: AutomatonSpec): boolean {
  const startCount = spec.states.filter((s) => s.isStart).length;
  if (startCount > 1) return true;
  const seen = new Set<string>();
  for (const tr of spec.transitions) {
    const syms = expandTransitionSymbols(tr.symbol);
    for (const sym of syms) {
      if (sym === 'ε') return true;
      const key = `${tr.from}::${sym}`;
      if (seen.has(key)) return true;
      seen.add(key);
    }
  }
  return false;
}

function epsilonClosure(
  stateIds: string[],
  transitions: AutomatonTransition[],
): { states: string[]; usedIds: string[] } {
  const visited = new Set<string>(stateIds);
  const usedIds: string[] = [];
  const queue = [...stateIds];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const tr of transitions) {
      if (tr.from !== curr) continue;
      if (!expandTransitionSymbols(tr.symbol).includes('ε')) continue;
      if (!usedIds.includes(tr.id)) usedIds.push(tr.id);
      if (!visited.has(tr.to)) {
        visited.add(tr.to);
        queue.push(tr.to);
      }
    }
  }
  return { states: Array.from(visited), usedIds };
}

export function stepAutomaton(automaton: AutomatonSpec, input: string): AutomatonRunResult {
  const clipped = input.slice(0, 64);
  const startStates = automaton.states.filter((s) => s.isStart).map((s) => s.id);
  const initialSeeds = startStates.length > 0 ? startStates : automaton.states[0] ? [automaton.states[0].id] : [];
  const initClosure = epsilonClosure(initialSeeds, automaton.transitions);

  const steps: AutomatonStepTrace[] = [
    {
      stepIndex: 0,
      char: null,
      activeStates: initClosure.states,
      usedTransitionIds: initClosure.usedIds,
      deadEnd: initClosure.states.length === 0,
    },
  ];

  let current = initClosure.states;

  for (let i = 0; i < clipped.length; i++) {
    const ch = clipped[i];
    const nextDirect = new Set<string>();
    const usedIds: string[] = [];

    for (const st of current) {
      for (const tr of automaton.transitions) {
        if (tr.from !== st) continue;
        const syms = expandTransitionSymbols(tr.symbol);
        if (syms.includes(ch)) {
          nextDirect.add(tr.to);
          if (!usedIds.includes(tr.id)) usedIds.push(tr.id);
        }
      }
    }

    const closure = epsilonClosure(Array.from(nextDirect), automaton.transitions);
    for (const eid of closure.usedIds) {
      if (!usedIds.includes(eid)) usedIds.push(eid);
    }

    current = closure.states;
    steps.push({
      stepIndex: i + 1,
      char: ch,
      activeStates: current,
      usedTransitionIds: usedIds,
      deadEnd: current.length === 0,
    });
  }

  const acceptSet = new Set(automaton.states.filter((s) => s.isAccept).map((s) => s.id));
  const accepted = current.some((id) => acceptSet.has(id));

  return {
    input: clipped,
    steps,
    finalStates: current,
    accepted,
    isNfa: isAutomatonNfa(automaton),
  };
}

export function testAutomaton(
  automaton: AutomatonSpec,
  tests?: AutomatonTestCase[],
): { results: AutomatonTestResult[]; allPassed: boolean } {
  const list = tests ?? automaton.tests ?? [];
  const results: AutomatonTestResult[] = list.map((tc) => {
    const run = stepAutomaton(automaton, tc.input);
    return {
      input: tc.input,
      shouldAccept: tc.shouldAccept,
      accepted: run.accepted,
      passed: run.accepted === tc.shouldAccept,
    };
  });
  return {
    results,
    allPassed: results.length > 0 && results.every((r) => r.passed),
  };
}

export const AUTOMATON_CHALLENGES: AutomatonSpec[] = [
  {
    id: 'binary-ends-01',
    title: 'Binärzahl endet auf „01“ (Reparatur)',
    description:
      'Dieser Automat soll alle Binärwörter akzeptieren, die auf „01“ enden. Eine Kante fehlt noch (von q2 bei Eingabe 0) – repariere ihn!',
    alphabet: ['0', '1'],
    states: [
      { id: 'q0', label: 'Start', x: 110, y: 130, isStart: true },
      { id: 'q1', label: 'hat 0', x: 280, y: 130 },
      { id: 'q2', label: 'endet 01', x: 450, y: 130, isAccept: true },
    ],
    transitions: [
      { id: 't1', from: 'q0', to: 'q0', symbol: '1' },
      { id: 't2', from: 'q0', to: 'q1', symbol: '0' },
      { id: 't3', from: 'q1', to: 'q1', symbol: '0' },
      { id: 't4', from: 'q1', to: 'q2', symbol: '1' },
      { id: 't5', from: 'q2', to: 'q0', symbol: '1' },
      // Missing transition on purpose for interactive repair: q2 --0--> q1
    ],
    sampleInput: '10101',
    tests: [
      { input: '01', shouldAccept: true },
      { input: '1001', shouldAccept: true },
      { input: '0101', shouldAccept: true },
      { input: '10', shouldAccept: false },
      { input: '011', shouldAccept: false },
      { input: '111', shouldAccept: false },
    ],
  },
  {
    id: 'binary-div-2',
    title: 'Binärzahl durch 2 teilbar (endet auf 0)',
    description: 'Ein vollständiger DEA: Jede nicht-leere Binärzahl, die mit „0“ endet, ist gerade.',
    alphabet: ['0', '1'],
    states: [
      { id: 'q0', label: 'Ungerade', x: 170, y: 130, isStart: true },
      { id: 'q1', label: 'Gerade', x: 390, y: 130, isAccept: true },
    ],
    transitions: [
      { id: 'd1', from: 'q0', to: 'q0', symbol: '1' },
      { id: 'd2', from: 'q0', to: 'q1', symbol: '0' },
      { id: 'd3', from: 'q1', to: 'q1', symbol: '0' },
      { id: 'd4', from: 'q1', to: 'q0', symbol: '1' },
    ],
    sampleInput: '1010',
    tests: [
      { input: '0', shouldAccept: true },
      { input: '1010', shouldAccept: true },
      { input: '110', shouldAccept: true },
      { input: '1', shouldAccept: false },
      { input: '101', shouldAccept: false },
      { input: '', shouldAccept: false },
    ],
  },
  {
    id: 'door-lock',
    title: 'Sicherheits-Tür-Automat (o / s / v)',
    description:
      'Symbole: o = öffnen, s = schließen, v = verriegeln. Akzeptiert, wenn die Tür am Ende sicher verriegelt ist (Zustand V).',
    alphabet: ['o', 's', 'v'],
    states: [
      { id: 'Z', label: 'Zu', x: 120, y: 130, isStart: true },
      { id: 'O', label: 'Offen', x: 280, y: 70 },
      { id: 'V', label: 'Verriegelt', x: 440, y: 130, isAccept: true },
    ],
    transitions: [
      { id: 'l1', from: 'Z', to: 'O', symbol: 'o' },
      { id: 'l2', from: 'O', to: 'Z', symbol: 's' },
      { id: 'l3', from: 'Z', to: 'V', symbol: 'v' },
      { id: 'l4', from: 'V', to: 'Z', symbol: 's' },
      { id: 'l5', from: 'Z', to: 'Z', symbol: 's' },
      { id: 'l6', from: 'O', to: 'O', symbol: 'o' },
    ],
    sampleInput: 'osv',
    tests: [
      { input: 'v', shouldAccept: true },
      { input: 'osv', shouldAccept: true },
      { input: 'oov', shouldAccept: false },
      { input: 'os', shouldAccept: false },
      { input: 'vs', shouldAccept: false },
    ],
  },
];

/* ============================================================================
   C) 2D-GEOMETRIE & VEKTOREN-ENGINE
   ============================================================================ */

export type Vec2 = { x: number; y: number };

export type Geo2DMode = 'vectors' | 'triangle' | 'unitCircle' | 'forces';

export type Geo2DGoal = {
  kind: 'angle' | 'dot' | 'length' | 'netForce' | 'area';
  target: number;
  tolerance?: number;
  description?: string;
};

export type Geo2DStateSnapshot = {
  a?: Vec2;
  b?: Vec2;
  triangle?: [Vec2, Vec2, Vec2];
  angleDeg?: number;
  forces?: Vec2[];
};

export type Geo2DGoalCheck = {
  met: boolean;
  current: number;
  target: number;
  tolerance: number;
  label: string;
  summary: string;
};

export type TriangleMetrics = {
  sideA: number; // |BC|
  sideB: number; // |AC|
  sideC: number; // |AB|
  angleA: number; // degrees at A
  angleB: number; // degrees at B
  angleC: number; // degrees at C
  area: number;
  perimeter: number;
  centroid: Vec2;
  isRightAngle: boolean;
};

export type NetForceResult = {
  resultant: Vec2;
  magnitude: number;
  angleDeg: number;
  isEquilibrium: boolean;
};

export type UnitCircleMetrics = {
  angleDeg: number;
  rad: number;
  cos: number;
  sin: number;
  tan: number | null;
  quadrant: 1 | 2 | 3 | 4;
};

export function snapToGrid(value: number, step = 0.5): number {
  if (step <= 0) return value;
  const snapped = Math.round(value / step) * step;
  return Math.abs(snapped) < 1e-9 ? 0 : Math.round(snapped * 1000) / 1000;
}

export function vecAdd(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function vecSub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function vecScale(v: Vec2, s: number): Vec2 {
  return { x: v.x * s, y: v.y * s };
}

export function vecLength(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function vecDot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

/** Signed 2D cross product (determinant / oriented parallelogram area). */
export function vecCross2D(a: Vec2, b: Vec2): number {
  return a.x * b.y - a.y * b.x;
}

/** Angle in degrees [0..180] between two 2D vectors. Returns 0 if either vector is zero. */
export function vecAngleDeg(a: Vec2, b: Vec2): number {
  const la = vecLength(a);
  const lb = vecLength(b);
  if (la < 1e-9 || lb < 1e-9) return 0;
  const cos = Math.max(-1, Math.min(1, vecDot(a, b) / (la * lb)));
  return (Math.acos(cos) * 180) / Math.PI;
}

export function isOrthogonal(a: Vec2, b: Vec2, angleTolDeg = 0.6): boolean {
  if (vecLength(a) < 1e-6 || vecLength(b) < 1e-6) return false;
  return Math.abs(vecAngleDeg(a, b) - 90) <= angleTolDeg;
}

export function computeTriangleMetrics(A: Vec2, B: Vec2, C: Vec2): TriangleMetrics {
  const sideA = vecLength(vecSub(C, B));
  const sideB = vecLength(vecSub(C, A));
  const sideC = vecLength(vecSub(B, A));

  const angleA = vecAngleDeg(vecSub(B, A), vecSub(C, A));
  const angleB = vecAngleDeg(vecSub(A, B), vecSub(C, B));
  const angleC = vecAngleDeg(vecSub(A, C), vecSub(B, C));

  const area = 0.5 * Math.abs(vecCross2D(vecSub(B, A), vecSub(C, A)));
  const perimeter = sideA + sideB + sideC;
  const centroid: Vec2 = {
    x: (A.x + B.x + C.x) / 3,
    y: (A.y + B.y + C.y) / 3,
  };
  const isRightAngle =
    Math.abs(angleA - 90) <= 0.6 ||
    Math.abs(angleB - 90) <= 0.6 ||
    Math.abs(angleC - 90) <= 0.6;

  return {
    sideA,
    sideB,
    sideC,
    angleA,
    angleB,
    angleC,
    area,
    perimeter,
    centroid,
    isRightAngle,
  };
}

export function computeNetForce(forces: Vec2[]): NetForceResult {
  const resultant = forces.reduce<Vec2>(
    (acc, f) => ({ x: acc.x + f.x, y: acc.y + f.y }),
    { x: 0, y: 0 },
  );
  const magnitude = vecLength(resultant);
  let angleDeg = (Math.atan2(resultant.y, resultant.x) * 180) / Math.PI;
  if (angleDeg < 0) angleDeg += 360;
  return {
    resultant,
    magnitude,
    angleDeg: magnitude < 1e-9 ? 0 : angleDeg,
    isEquilibrium: magnitude <= 0.15,
  };
}

export function unitCirclePoint(angleDeg: number): UnitCircleMetrics {
  const norm = ((angleDeg % 360) + 360) % 360;
  const rad = (norm * Math.PI) / 180;
  const rawCos = Math.cos(rad);
  const rawSin = Math.sin(rad);
  const cos = Math.abs(rawCos) < 1e-9 ? 0 : rawCos;
  const sin = Math.abs(rawSin) < 1e-9 ? 0 : rawSin;
  const tan = Math.abs(cos) < 1e-6 ? null : sin / cos;
  const quadrant: 1 | 2 | 3 | 4 =
    norm < 90 ? 1 : norm < 180 ? 2 : norm < 270 ? 3 : 4;
  return { angleDeg: norm, rad, cos, sin, tan, quadrant };
}

function fmtShort(n: number): string {
  if (!Number.isFinite(n)) return '–';
  if (Math.abs(n) < 1e-6) return '0';
  return n.toFixed(2).replace(/\.?0+$/, '');
}

export function checkGeo2DGoal(
  goal: Geo2DGoal,
  snapshot: Geo2DStateSnapshot,
): Geo2DGoalCheck {
  let current = 0;
  let label = '';
  let unit = '';
  let defaultTol = 0.15;

  switch (goal.kind) {
    case 'angle': {
      defaultTol = 1.5;
      unit = '°';
      label = 'Winkel';
      if (snapshot.a && snapshot.b) {
        current = vecAngleDeg(snapshot.a, snapshot.b);
      } else if (typeof snapshot.angleDeg === 'number') {
        current = ((snapshot.angleDeg % 360) + 360) % 360;
      } else if (snapshot.triangle) {
        const m = computeTriangleMetrics(
          snapshot.triangle[0],
          snapshot.triangle[1],
          snapshot.triangle[2],
        );
        // Closest angle to target for triangle angle missions
        const angles = [m.angleA, m.angleB, m.angleC];
        current = angles.reduce((best, a) =>
          Math.abs(a - goal.target) < Math.abs(best - goal.target) ? a : best,
        );
      }
      break;
    }
    case 'dot': {
      defaultTol = 0.2;
      label = 'Skalarprodukt a·b';
      if (snapshot.a && snapshot.b) {
        current = vecDot(snapshot.a, snapshot.b);
      }
      break;
    }
    case 'length': {
      defaultTol = 0.15;
      label = 'Länge';
      if (snapshot.a) {
        current = vecLength(snapshot.a);
      } else if (snapshot.forces) {
        current = computeNetForce(snapshot.forces).magnitude;
      }
      break;
    }
    case 'netForce': {
      defaultTol = 0.2;
      unit = ' N';
      label = '|F_res|';
      if (snapshot.forces) {
        current = computeNetForce(snapshot.forces).magnitude;
      }
      break;
    }
    case 'area': {
      defaultTol = 0.2;
      label = 'Fläche';
      if (snapshot.triangle) {
        current = computeTriangleMetrics(
          snapshot.triangle[0],
          snapshot.triangle[1],
          snapshot.triangle[2],
        ).area;
      } else if (snapshot.a && snapshot.b) {
        current = Math.abs(vecCross2D(snapshot.a, snapshot.b));
      }
      break;
    }
  }

  const tolerance = goal.tolerance ?? defaultTol;
  const met = Math.abs(current - goal.target) <= tolerance;
  const summary = `${label}: ${fmtShort(current)}${unit} (Ziel: ${fmtShort(goal.target)}${unit})`;

  return {
    met,
    current,
    target: goal.target,
    tolerance,
    label,
    summary,
  };
}

export const GEO2D_DEFAULTS = {
  vectors: {
    a: { x: 3, y: 1.5 } as Vec2,
    b: { x: -1, y: 2.5 } as Vec2,
  },
  triangle: [
    { x: -3, y: -2 },
    { x: 3, y: -2 },
    { x: 0.5, y: 3 },
  ] as [Vec2, Vec2, Vec2],
  unitCircleAngleDeg: 45,
  forces: [
    { x: 3, y: 1.5 },
    { x: -2, y: 2 },
    { x: -1, y: -2 },
  ] as Vec2[],
};
