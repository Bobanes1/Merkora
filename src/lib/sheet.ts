/**
 * Spreadsheet formula engine for practice tasks: numbers, cell references (A1, $A$1), ranges (A1:B5),
 * arithmetic (+ − * / ^ %), string literals ("..."), comparisons (=, <>, !=, <, <=, >, >=), booleans
 * (WAHR/FALSCH/TRUE/FALSE), German & English argument separators (; and ,), German decimal comma,
 * and Uni & Office functions:
 *   SUMME/SUM, MITTELWERT/AVERAGE, MIN, MAX, ANZAHL/COUNT, ANZAHL2/COUNTA,
 *   WENN/IF, UND/AND, ODER/OR, NICHT/NOT, WENNFEHLER/IFERROR,
 *   SUMMEWENN/SUMIF, ZÄHLENWENN/COUNTIF, SVERWEIS/VLOOKUP,
 *   RUNDEN/ROUND, ABS, WURZEL/SQRT.
 * Pure – tested in scripts/test-srs.mts.
 */

export type CellValue = number | string | { error: string };
export const isErr = (v: CellValue): v is { error: string } => typeof v === 'object' && v !== null && 'error' in v;

/** "A1" or "$A$1" → [column 0, row 0]; null if it is no cell name. */
export function cellPos(ref: string): [number, number] | null {
  const m = /^\$?([A-Z])\$?(\d{1,2})$/.exec(ref.trim().toUpperCase());
  return m ? [m[1].charCodeAt(0) - 65, Number(m[2]) - 1] : null;
}
export const cellName = (c: number, r: number) => String.fromCharCode(65 + c) + (r + 1);

/**
 * Shifts relative cell references inside a formula by `(dCol, dRow)` (like Excel's fill handle).
 * Preserves `$` absolute locks (`$B$6`, `$B6`, `B$6`) and leaves string literals and non-formulas untouched. Pure.
 */
export function shiftFormula(
  raw: string,
  dCol: number,
  dRow: number,
  bounds?: { cols?: number; rows?: number },
): string {
  if (!raw.trimStart().startsWith('=')) return raw;
  const maxCol = Math.min(25, Math.max(0, (bounds?.cols ?? 26) - 1));
  const maxRow = Math.max(1, bounds?.rows ?? 99);
  const shiftSegment = (seg: string) =>
    seg.replace(
      /(?<![A-Za-z0-9_])(\$?)([A-Za-z])(\$?)(\d{1,2})(?![A-Za-z0-9_(])/g,
      (full, cLock: string, colCh: string, rLock: string, rowStr: string) => {
        const cIdx = colCh.toUpperCase().charCodeAt(0) - 65;
        const rNum = Number(rowStr);
        if (cIdx < 0 || cIdx > 25 || !Number.isFinite(rNum) || rNum < 1) return full;
        const nextC = cLock ? cIdx : Math.max(0, Math.min(maxCol, cIdx + dCol));
        const nextR = rLock ? rNum : Math.max(1, Math.min(maxRow, rNum + dRow));
        return `${cLock}${String.fromCharCode(65 + nextC)}${rLock}${nextR}`;
      },
    );
  // Keep quoted string literals untouched while shifting references outside strings
  return raw.replace(/"(?:""|[^"])*"|[^"]+/g, (chunk) => (chunk.startsWith('"') ? chunk : shiftSegment(chunk)));
}

/** Formats a rectangular cell range between two cell names (`C2` & `C5` → `C2:C5`, same cell → `C2`). */
export function formatCellRange(a: string, b: string): string {
  const pa = cellPos(a);
  const pb = cellPos(b);
  if (!pa || !pb) return a;
  if (pa[0] === pb[0] && pa[1] === pb[1]) return cellName(pa[0], pa[1]);
  const c0 = Math.min(pa[0], pb[0]);
  const c1 = Math.max(pa[0], pb[0]);
  const r0 = Math.min(pa[1], pb[1]);
  const r1 = Math.max(pa[1], pb[1]);
  return `${cellName(c0, r0)}:${cellName(c1, r1)}`;
}

/** Strips quoted string literals from a formula so regex scans do not mistake text for refs or separators. */
function stripStringLiterals(raw: string): string {
  return raw.replace(/"(?:""|[^"])*"/g, '""');
}

/** Returns all cell names referenced by a formula (expanding ranges like `C2:C5`) for visual highlighting. Pure. */
export function extractFormulaRefs(raw: string): string[] {
  if (!raw.trimStart().startsWith('=')) return [];
  const out = new Set<string>();
  const s = stripStringLiterals(raw).toUpperCase();
  const rangeRe = /(?<![A-Z0-9_])(\$?[A-Z]\$?\d{1,2}):(\$?[A-Z]\$?\d{1,2})(?![A-Z0-9_(])/g;
  for (const m of s.matchAll(rangeRe)) {
    const pa = cellPos(m[1]);
    const pb = cellPos(m[2]);
    if (!pa || !pb) continue;
    for (let r = Math.min(pa[1], pb[1]); r <= Math.max(pa[1], pb[1]); r++) {
      for (let c = Math.min(pa[0], pb[0]); c <= Math.max(pa[0], pb[0]); c++) out.add(cellName(c, r));
    }
  }
  const refRe = /(?<![A-Z0-9_:])(\$?[A-Z]\$?\d{1,2})(?![A-Z0-9_(:])/g;
  for (const m of s.matchAll(refRe)) {
    const p = cellPos(m[1]);
    if (p) out.add(cellName(p[0], p[1]));
  }
  return [...out];
}

/** True when typing a formula (`=…`) and the caret sits right after an operator or opening parenthesis where a cell click should insert a reference. */
export function canInsertCellRef(value: string, cursorPos: number): boolean {
  if (!value.trimStart().startsWith('=')) return false;
  const before = value.slice(0, Math.max(0, Math.min(cursorPos, value.length))).trimEnd();
  return /[=(+\-*/^,;<>!&]$/.test(before);
}

/** Cycles Excel `$` lock on the cell reference at/before `cursorPos` (`B6` → `$B$6` → `B$6` → `$B6` → `B6`). */
export function toggleRefAbsoluteAt(value: string, cursorPos: number): { value: string; cursor: number } | null {
  if (!value.trimStart().startsWith('=')) return null;
  const re = /(?<![A-Za-z0-9_])(\$?)([A-Za-z])(\$?)(\d{1,2})(?![A-Za-z0-9_(])/g;
  for (const m of value.matchAll(re)) {
    const start = m.index ?? -1;
    const end = start + m[0].length;
    if (cursorPos >= start && cursorPos <= end) {
      const [, cLock, colCh, rLock, rowStr] = m;
      const col = colCh.toUpperCase();
      const next =
        !cLock && !rLock
          ? `$${col}$${rowStr}`
          : cLock && rLock
            ? `${col}$${rowStr}`
            : !cLock && rLock
              ? `$${col}${rowStr}`
              : `${col}${rowStr}`;
      return { value: value.slice(0, start) + next + value.slice(end), cursor: start + next.length };
    }
  }
  return null;
}

/** A number typed the German or English way ("1,5", "1.5", "-3", "12 %"); null if it is none. */
export function sheetNumber(t: string): number | null {
  let s = t.trim().replace(/\s+/g, '').replace(/−/g, '-');
  if (!s) return null;
  const pct = s.endsWith('%');
  if (pct) s = s.slice(0, -1);
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return pct ? n / 100 : n;
}

// ---------- Tokenizer & AST ----------

const KNOWN_FNS = new Set([
  'SUMME',
  'SUM',
  'MITTELWERT',
  'AVERAGE',
  'MIN',
  'MAX',
  'ANZAHL',
  'COUNT',
  'ANZAHL2',
  'COUNTA',
  'WENN',
  'IF',
  'UND',
  'AND',
  'ODER',
  'OR',
  'NICHT',
  'NOT',
  'WENNFEHLER',
  'IFERROR',
  'SUMMEWENN',
  'SUMIF',
  'ZÄHLENWENN',
  'ZAEHLENWENN',
  'COUNTIF',
  'SVERWEIS',
  'VLOOKUP',
  'RUNDEN',
  'ROUND',
  'ABS',
  'WURZEL',
  'SQRT',
]);

/** Single-argument functions where a comma inside (...) is unambiguously a German decimal comma. */
const SINGLE_ARG_FNS = new Set(['ABS', 'WURZEL', 'SQRT', 'NICHT', 'NOT']);

type Tok =
  | { t: 'num'; v: number }
  | { t: 'str'; v: string }
  | { t: 'bool'; v: boolean }
  | { t: 'ref'; v: string }
  | { t: 'range'; a: string; b: string }
  | { t: 'fn'; v: string }
  | { t: 'op'; v: string };

type ParenKind = 'fn-multi' | 'fn-single' | 'group';

function tokenize(src: string): Tok[] | null {
  const out: Tok[] = [];
  const hasSemicolon = stripStringLiterals(src).includes(';');
  const parenStack: ParenKind[] = [];
  let pendingFn: string | null = null;
  let i = 0;

  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }

    // String literal "..." (with "" as escaped quote), preserving original casing
    if (ch === '"') {
      i++;
      let str = '';
      let closed = false;
      while (i < src.length) {
        if (src[i] === '"') {
          if (src[i + 1] === '"') {
            str += '"';
            i += 2;
          } else {
            i++;
            closed = true;
            break;
          }
        } else {
          str += src[i++];
        }
      }
      if (!closed) return null;
      out.push({ t: 'str', v: str });
      continue;
    }

    const rest = src.slice(i);
    const restUp = rest.toUpperCase();

    // Two-character comparison operators
    const two = rest.slice(0, 2);
    if (two === '<=' || two === '>=' || two === '<>' || two === '!=') {
      out.push({ t: 'op', v: two === '!=' ? '<>' : two });
      i += 2;
      continue;
    }

    // Cell range A1:B5 (with optional $)
    const range = /^(\$?[A-Z]\$?\d{1,2}):(\$?[A-Z]\$?\d{1,2})(?![A-Z0-9_(])/.exec(restUp);
    if (range) {
      out.push({ t: 'range', a: range[1], b: range[2] });
      i += range[0].length;
      continue;
    }

    // Function name followed by "("
    const fn = /^([A-ZÄÖÜ][A-ZÄÖÜ0-9_]*)\s*(?=\()/.exec(restUp);
    if (fn && KNOWN_FNS.has(fn[1])) {
      out.push({ t: 'fn', v: fn[1] });
      pendingFn = fn[1];
      i += fn[1].length;
      continue;
    }

    // Boolean literals (WAHR / FALSCH / TRUE / FALSE)
    const boolM = /^(WAHR|FALSCH|TRUE|FALSE)(?![A-ZÄÖÜ0-9_(])/.exec(restUp);
    if (boolM) {
      out.push({ t: 'bool', v: boolM[1] === 'WAHR' || boolM[1] === 'TRUE' });
      i += boolM[1].length;
      continue;
    }

    // Single cell reference A1 or $A$1
    const ref = /^\$?[A-Z]\$?\d{1,2}(?![A-Z0-9_(])/.exec(restUp);
    if (ref) {
      out.push({ t: 'ref', v: ref[0] });
      i += ref[0].length;
      continue;
    }

    // Number literal: distinguish German decimal comma vs English function argument separator ","
    // Allow decimal comma when:
    //   1) Formula uses ";" as argument separator, OR
    //   2) We are NOT directly inside a multi-argument function call (top-level, arithmetic parens, or 1-arg fn)
    const topParen = parenStack[parenStack.length - 1];
    const allowDecimalComma = hasSemicolon || topParen !== 'fn-multi';
    const numRe = allowDecimalComma ? /^\d+([.,]\d+)?/ : /^\d+(\.\d+)?/;
    const num = numRe.exec(rest);
    if (num) {
      out.push({ t: 'num', v: Number(num[0].replace(',', '.')) });
      i += num[0].length;
      continue;
    }

    // Parentheses with stack tracking
    if (ch === '(') {
      const kind: ParenKind = pendingFn
        ? SINGLE_ARG_FNS.has(pendingFn)
          ? 'fn-single'
          : 'fn-multi'
        : 'group';
      parenStack.push(kind);
      pendingFn = null;
      out.push({ t: 'op', v: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      parenStack.pop();
      out.push({ t: 'op', v: ')' });
      i++;
      continue;
    }

    // Argument separators & single-character operators (normalize unicode minus "−" to "-")
    if (ch === '−') {
      out.push({ t: 'op', v: '-' });
      i++;
      continue;
    }
    if ('+-*/^%;=<>!&'.includes(ch)) {
      if (ch === '!') return null;
      out.push({ t: 'op', v: ch === ';' ? ',' : ch });
      i++;
      continue;
    }
    if (ch === ',') {
      out.push({ t: 'op', v: ',' });
      i++;
      continue;
    }

    return null;
  }
  return out;
}

type AstNode =
  | { k: 'num'; v: number }
  | { k: 'str'; v: string }
  | { k: 'bool'; v: boolean }
  | { k: 'ref'; v: string }
  | { k: 'range'; a: string; b: string }
  | { k: 'unary'; op: '+' | '-'; x: AstNode }
  | { k: 'pct'; x: AstNode }
  | { k: 'bin'; op: string; l: AstNode; r: AstNode }
  | { k: 'call'; fn: string; args: AstNode[] };

function parseTokens(toks: Tok[]): AstNode | null {
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'op' && (peek() as { t: 'op'; v: string }).v === v;

  const parseCmp = (): AstNode => {
    let left = parseConcat();
    while (peek()?.t === 'op' && ['=', '<>', '<', '<=', '>', '>='].includes((peek() as { v: string }).v)) {
      const op = (toks[p++] as { t: 'op'; v: string }).v;
      left = { k: 'bin', op, l: left, r: parseConcat() };
    }
    return left;
  };

  const parseConcat = (): AstNode => {
    let left = parseAdd();
    while (isOp('&')) {
      p++;
      left = { k: 'bin', op: '&', l: left, r: parseAdd() };
    }
    return left;
  };

  const parseAdd = (): AstNode => {
    let left = parseMul();
    while (isOp('+') || isOp('-')) {
      const op = (toks[p++] as { t: 'op'; v: string }).v;
      left = { k: 'bin', op, l: left, r: parseMul() };
    }
    return left;
  };

  const parseMul = (): AstNode => {
    let left = parsePower();
    while (isOp('*') || isOp('/')) {
      const op = (toks[p++] as { t: 'op'; v: string }).v;
      left = { k: 'bin', op, l: left, r: parsePower() };
    }
    return left;
  };

  const parsePower = (): AstNode => {
    const base = parseUnary();
    if (isOp('^')) {
      p++;
      return { k: 'bin', op: '^', l: base, r: parsePower() };
    }
    return base;
  };

  const parseUnary = (): AstNode => {
    if (isOp('-')) {
      p++;
      return { k: 'unary', op: '-', x: parseUnary() };
    }
    if (isOp('+')) {
      p++;
      return { k: 'unary', op: '+', x: parseUnary() };
    }
    return parsePostfix();
  };

  const parsePostfix = (): AstNode => {
    let node = parseAtom();
    while (isOp('%')) {
      p++;
      node = { k: 'pct', x: node };
    }
    return node;
  };

  const parseAtom = (): AstNode => {
    const t = toks[p++];
    if (!t) throw new Error('#WERT');
    if (t.t === 'num') return { k: 'num', v: t.v };
    if (t.t === 'str') return { k: 'str', v: t.v };
    if (t.t === 'bool') return { k: 'bool', v: t.v };
    if (t.t === 'ref') return { k: 'ref', v: t.v };
    if (t.t === 'range') return { k: 'range', a: t.a, b: t.b };
    if (t.t === 'op' && t.v === '(') {
      const inner = parseCmp();
      if (!isOp(')')) throw new Error('#WERT');
      p++;
      return inner;
    }
    if (t.t === 'fn') {
      if (!isOp('(')) throw new Error('#WERT');
      p++;
      const args: AstNode[] = [];
      while (!isOp(')')) {
        args.push(parseCmp());
        if (isOp(',')) {
          p++;
          if (isOp(')')) throw new Error('#WERT');
        } else if (!isOp(')')) {
          throw new Error('#WERT');
        }
      }
      p++;
      return { k: 'call', fn: t.v, args };
    }
    throw new Error('#WERT');
  };

  try {
    const root = parseCmp();
    if (p < toks.length) return null;
    return root;
  } catch {
    return null;
  }
}

type EvalVal = number | string | boolean;

function fail(e: string): never {
  throw new Error(e);
}

function asNum(v: EvalVal): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === '') return 0;
  const n = sheetNumber(v);
  return n === null ? fail('#WERT') : n;
}

function asBool(v: EvalVal): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  const up = v.trim().toUpperCase();
  if (up === 'WAHR' || up === 'TRUE') return true;
  if (up === 'FALSCH' || up === 'FALSE' || up === '') return false;
  const n = sheetNumber(v);
  if (n !== null) return n !== 0;
  return fail('#WERT');
}

function asText(v: EvalVal): string {
  if (typeof v === 'boolean') return v ? 'WAHR' : 'FALSCH';
  if (typeof v === 'number') return String(v);
  return v;
}

function valuesEqual(a: EvalVal, b: EvalVal): boolean {
  if (typeof a === 'boolean' && typeof b === 'boolean') return a === b;
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9;
  if (typeof a === 'number' && typeof b === 'string') {
    if (b.trim() === '') return false;
    const bn = sheetNumber(b);
    return bn !== null && Math.abs(a - bn) <= 1e-9;
  }
  if (typeof a === 'string' && typeof b === 'number') {
    if (a.trim() === '') return false;
    const an = sheetNumber(a);
    return an !== null && Math.abs(an - b) <= 1e-9;
  }
  if (typeof a === 'string' && typeof b === 'string') {
    return a.trim().toLowerCase() === b.trim().toLowerCase();
  }
  return asText(a).trim().toLowerCase() === asText(b).trim().toLowerCase();
}

function compareOrder(a: EvalVal, b: EvalVal): number {
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) <= 1e-9 ? 0 : a < b ? -1 : 1;
  }
  const an = typeof a === 'number' ? a : typeof a === 'boolean' ? (a ? 1 : 0) : a === '' ? 0 : sheetNumber(a);
  const bn = typeof b === 'number' ? b : typeof b === 'boolean' ? (b ? 1 : 0) : b === '' ? 0 : sheetNumber(b);
  if (an !== null && bn !== null) {
    return Math.abs(an - bn) <= 1e-9 ? 0 : an < bn ? -1 : 1;
  }
  const sa = asText(a).trim().toLowerCase();
  const sb = asText(b).trim().toLowerCase();
  return sa === sb ? 0 : sa < sb ? -1 : 1;
}

/** Matches an Excel SUMIF / COUNTIF criteria (e.g. ">10", "<=5", "<>0", "=A", "Berlin", 42, "*lin"). */
function matchesCriteria(cellVal: CellValue, criteria: EvalVal): boolean {
  if (isErr(cellVal)) return false;
  if (typeof criteria === 'number' || typeof criteria === 'boolean') {
    return valuesEqual(cellVal, criteria);
  }
  const raw = criteria.trim();
  const opMatch = /^(<=|>=|<>|!=|<|>|=)(.*)$/.exec(raw);
  const op = opMatch ? (opMatch[1] === '!=' ? '<>' : opMatch[1]) : '=';
  const rhs = (opMatch ? opMatch[2] : raw).trim();

  if (op === '<' || op === '<=' || op === '>' || op === '>=') {
    if (cellVal === '') return false;
    const cellNum = typeof cellVal === 'number' ? cellVal : sheetNumber(cellVal);
    const rhsNum = sheetNumber(rhs);
    if (cellNum === null || rhsNum === null) {
      if (typeof cellVal === 'string' && rhsNum === null) {
        const cmp = cellVal.trim().toLowerCase().localeCompare(rhs.toLowerCase());
        return op === '<' ? cmp < 0 : op === '<=' ? cmp <= 0 : op === '>' ? cmp > 0 : cmp >= 0;
      }
      return false;
    }
    const diff = cellNum - rhsNum;
    if (op === '<') return diff < -1e-9;
    if (op === '<=') return diff <= 1e-9;
    if (op === '>') return diff > 1e-9;
    return diff >= -1e-9;
  }

  const eqMatch = (): boolean => {
    if (rhs === '') return cellVal === '';
    const rhsNum = sheetNumber(rhs);
    if (rhsNum !== null) {
      if (typeof cellVal === 'number') return Math.abs(cellVal - rhsNum) <= 1e-9;
      if (cellVal === '') return false;
      const cn = sheetNumber(cellVal);
      if (cn !== null) return Math.abs(cn - rhsNum) <= 1e-9;
    }
    const text = (typeof cellVal === 'number' ? String(cellVal) : cellVal).trim().toLowerCase();
    const pattern = rhs.toLowerCase();
    if (pattern.includes('*') || pattern.includes('?')) {
      const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
      return new RegExp(`^${escaped}$`).test(text);
    }
    return text === pattern;
  };

  return op === '<>' ? !eqMatch() : eqMatch();
}

/** Evaluates all cells. `cells[r][c]` holds what was typed: a number, text, or a formula starting with "=". */
export function evalSheet(cells: string[][]): CellValue[][] {
  const memo = new Map<string, CellValue>();
  const busy = new Set<string>();
  const raw = (r: number, c: number) => cells[r]?.[c] ?? '';

  const valueOf = (ref: string): CellValue => {
    const pos = cellPos(ref);
    if (!pos) return { error: '#BEZUG' };
    const [c, r] = pos;
    const key = cellName(c, r);
    if (memo.has(key)) return memo.get(key)!;
    if (busy.has(key)) return { error: '#ZIRKEL' };
    busy.add(key);
    const v = evalCell(raw(r, c));
    busy.delete(key);
    memo.set(key, v);
    return v;
  };

  const rangeBounds = (node: AstNode): { r0: number; r1: number; c0: number; c1: number } => {
    if (node.k === 'range') {
      const pa = cellPos(node.a);
      const pb = cellPos(node.b);
      if (!pa || !pb) fail('#BEZUG');
      return {
        c0: Math.min(pa[0], pb[0]),
        c1: Math.max(pa[0], pb[0]),
        r0: Math.min(pa[1], pb[1]),
        r1: Math.max(pa[1], pb[1]),
      };
    }
    if (node.k === 'ref') {
      const p = cellPos(node.v);
      if (!p) fail('#BEZUG');
      return { c0: p[0], c1: p[0], r0: p[1], r1: p[1] };
    }
    return fail('#WERT');
  };

  const rangeVals = (a: string, b: string): CellValue[] => {
    const pa = cellPos(a);
    const pb = cellPos(b);
    if (!pa || !pb) return [{ error: '#BEZUG' }];
    const out: CellValue[] = [];
    for (let r = Math.min(pa[1], pb[1]); r <= Math.max(pa[1], pb[1]); r++) {
      for (let c = Math.min(pa[0], pb[0]); c <= Math.max(pa[0], pb[0]); c++) {
        out.push(valueOf(cellName(c, r)));
      }
    }
    return out;
  };

  const cellToEval = (cv: CellValue): EvalVal => {
    if (isErr(cv)) fail(cv.error);
    return cv;
  };

  function evalNode(node: AstNode): EvalVal {
    switch (node.k) {
      case 'num':
        return node.v;
      case 'str':
        return node.v;
      case 'bool':
        return node.v;
      case 'ref':
        return cellToEval(valueOf(node.v));
      case 'range':
        return fail('#WERT');
      case 'unary': {
        const x = asNum(evalNode(node.x));
        return node.op === '-' ? -x : x;
      }
      case 'pct':
        return asNum(evalNode(node.x)) / 100;
      case 'bin': {
        if (node.op === '&') {
          return asText(evalNode(node.l)) + asText(evalNode(node.r));
        }
        if (node.op === '=' || node.op === '<>' || node.op === '<' || node.op === '<=' || node.op === '>' || node.op === '>=') {
          const l = evalNode(node.l);
          const r = evalNode(node.r);
          if (node.op === '=') return valuesEqual(l, r);
          if (node.op === '<>') return !valuesEqual(l, r);
          const cmp = compareOrder(l, r);
          if (node.op === '<') return cmp < 0;
          if (node.op === '<=') return cmp <= 0;
          if (node.op === '>') return cmp > 0;
          return cmp >= 0;
        }
        const l = asNum(evalNode(node.l));
        const r = asNum(evalNode(node.r));
        if (node.op === '+') return l + r;
        if (node.op === '-') return l - r;
        if (node.op === '*') return l * r;
        if (node.op === '/') {
          if (r === 0) fail('#DIV/0');
          return l / r;
        }
        if (node.op === '^') return Math.pow(l, r);
        return fail('#WERT');
      }
      case 'call':
        return evalCall(node.fn, node.args);
    }
  }

  function evalCall(fn: string, args: AstNode[]): EvalVal {
    // Lazy conditional & error-trapping functions
    if (fn === 'WENN' || fn === 'IF') {
      if (args.length < 2 || args.length > 3) fail('#WERT');
      const cond = asBool(evalNode(args[0]));
      if (cond) return evalNode(args[1]);
      return args.length === 3 ? evalNode(args[2]) : false;
    }

    if (fn === 'WENNFEHLER' || fn === 'IFERROR') {
      if (args.length !== 2) fail('#WERT');
      try {
        const res = evalNode(args[0]);
        if (typeof res === 'number' && !Number.isFinite(res)) return evalNode(args[1]);
        return res;
      } catch {
        return evalNode(args[1]);
      }
    }

    if (fn === 'UND' || fn === 'AND' || fn === 'ODER' || fn === 'OR') {
      if (args.length < 1) fail('#WERT');
      const bools: boolean[] = [];
      for (const a of args) {
        if (a.k === 'range') {
          for (const cv of rangeVals(a.a, a.b)) {
            if (isErr(cv)) fail(cv.error);
            if (cv === '') continue;
            bools.push(asBool(cv));
          }
        } else {
          bools.push(asBool(evalNode(a)));
        }
      }
      if (!bools.length) fail('#WERT');
      return fn === 'UND' || fn === 'AND' ? bools.every(Boolean) : bools.some(Boolean);
    }

    if (fn === 'NICHT' || fn === 'NOT') {
      if (args.length !== 1) fail('#WERT');
      return !asBool(evalNode(args[0]));
    }

    if (fn === 'SUMMEWENN' || fn === 'SUMIF') {
      if (args.length < 2 || args.length > 3) fail('#WERT');
      const critBounds = rangeBounds(args[0]);
      const criteria = evalNode(args[1]);
      const sumBounds = args.length === 3 ? rangeBounds(args[2]) : critBounds;
      let total = 0;
      for (let r = critBounds.r0; r <= critBounds.r1; r++) {
        for (let c = critBounds.c0; c <= critBounds.c1; c++) {
          const cv = valueOf(cellName(c, r));
          if (isErr(cv)) fail(cv.error);
          if (matchesCriteria(cv, criteria)) {
            const sv = valueOf(cellName(sumBounds.c0 + (c - critBounds.c0), sumBounds.r0 + (r - critBounds.r0)));
            if (isErr(sv)) fail(sv.error);
            const n = typeof sv === 'number' ? sv : sv === '' ? null : sheetNumber(sv);
            if (n !== null) total += n;
          }
        }
      }
      return total;
    }

    if (fn === 'ZÄHLENWENN' || fn === 'ZAEHLENWENN' || fn === 'COUNTIF') {
      if (args.length !== 2) fail('#WERT');
      const bounds = rangeBounds(args[0]);
      const criteria = evalNode(args[1]);
      let count = 0;
      for (let r = bounds.r0; r <= bounds.r1; r++) {
        for (let c = bounds.c0; c <= bounds.c1; c++) {
          const cv = valueOf(cellName(c, r));
          if (isErr(cv)) fail(cv.error);
          if (matchesCriteria(cv, criteria)) count++;
        }
      }
      return count;
    }

    if (fn === 'SVERWEIS' || fn === 'VLOOKUP') {
      if (args.length < 3 || args.length > 4) fail('#WERT');
      const lookup = evalNode(args[0]);
      const table = rangeBounds(args[1]);
      const colIdx = Math.trunc(asNum(evalNode(args[2])));
      const tableWidth = table.c1 - table.c0 + 1;
      if (colIdx < 1) fail('#WERT');
      if (colIdx > tableWidth) fail('#BEZUG');
      const approx = args.length === 4 ? asBool(evalNode(args[3])) : true;

      if (!approx) {
        for (let r = table.r0; r <= table.r1; r++) {
          const keyVal = valueOf(cellName(table.c0, r));
          if (isErr(keyVal)) continue;
          if (valuesEqual(keyVal, lookup)) {
            return cellToEval(valueOf(cellName(table.c0 + colIdx - 1, r)));
          }
        }
        return fail('#NV');
      }

      // Approximate match (ascending sorted first column): largest key <= lookup
      let bestRow = -1;
      for (let r = table.r0; r <= table.r1; r++) {
        const keyVal = valueOf(cellName(table.c0, r));
        if (isErr(keyVal) || keyVal === '') continue;
        const cmp = compareOrder(keyVal, lookup);
        if (cmp <= 0) {
          bestRow = r;
        } else {
          break;
        }
      }
      if (bestRow < 0) fail('#NV');
      return cellToEval(valueOf(cellName(table.c0 + colIdx - 1, bestRow)));
    }

    if (fn === 'RUNDEN' || fn === 'ROUND') {
      if (args.length !== 2) fail('#WERT');
      const x = asNum(evalNode(args[0]));
      const digits = Math.trunc(asNum(evalNode(args[1])));
      const factor = Math.pow(10, digits);
      if (!Number.isFinite(factor) || factor === 0) fail('#WERT');
      return (Math.sign(x) * Math.round(Math.abs(x) * factor + 1e-12)) / factor;
    }

    if (fn === 'ABS') {
      if (args.length !== 1) fail('#WERT');
      return Math.abs(asNum(evalNode(args[0])));
    }

    if (fn === 'WURZEL' || fn === 'SQRT') {
      if (args.length !== 1) fail('#WERT');
      const x = asNum(evalNode(args[0]));
      if (x < 0) fail('#ZAHL');
      return Math.sqrt(x);
    }

    if (fn === 'ANZAHL2' || fn === 'COUNTA') {
      let count = 0;
      for (const a of args) {
        if (a.k === 'range') {
          for (const cv of rangeVals(a.a, a.b)) {
            if (isErr(cv)) count++;
            else if (cv !== '') count++;
          }
        } else {
          const v = evalNode(a);
          if (v !== '') count++;
        }
      }
      return count;
    }

    // Standard numeric aggregates: SUMME/SUM, MITTELWERT/AVERAGE, MIN, MAX, ANZAHL/COUNT
    const vals: number[] = [];
    let count = 0;
    for (const a of args) {
      if (a.k === 'range') {
        for (const cv of rangeVals(a.a, a.b)) {
          if (isErr(cv)) fail(cv.error);
          const n = typeof cv === 'number' ? cv : sheetNumber(String(cv));
          if (n !== null && cv !== '') {
            vals.push(n);
            count++;
          }
        }
      } else {
        vals.push(asNum(evalNode(a)));
        count++;
      }
    }

    switch (fn) {
      case 'SUMME':
      case 'SUM':
        return vals.reduce((a, b) => a + b, 0);
      case 'MITTELWERT':
      case 'AVERAGE':
        return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : fail('#DIV/0');
      case 'MIN':
        return vals.length ? Math.min(...vals) : 0;
      case 'MAX':
        return vals.length ? Math.max(...vals) : 0;
      case 'ANZAHL':
      case 'COUNT':
        return count;
      default:
        return fail('#NAME');
    }
  }

  function evalFormula(src: string): CellValue {
    const toks = tokenize(src);
    if (!toks) return { error: '#NAME' };
    const ast = parseTokens(toks);
    if (!ast) return { error: '#WERT' };
    try {
      const v = evalNode(ast);
      if (typeof v === 'boolean') return v ? 'WAHR' : 'FALSCH';
      if (typeof v === 'number') return Number.isFinite(v) ? v : { error: '#WERT' };
      return v;
    } catch (e) {
      return { error: (e as Error).message || '#WERT' };
    }
  }

  function evalCell(t: string): CellValue {
    const s = t.trim();
    if (s.startsWith('=')) return evalFormula(s.slice(1));
    const n = sheetNumber(s);
    return n === null ? s : n;
  }

  return cells.map((row, r) => row.map((_, c) => valueOf(cellName(c, r))));
}

/** A value for showing: numbers with a German comma, at most 4 decimals. */
export function showValue(v: CellValue): string {
  if (isErr(v)) return v.error;
  if (typeof v === 'number') return String(Math.round(v * 10000) / 10000).replace('.', ',');
  return v;
}
