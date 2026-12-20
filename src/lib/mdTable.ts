/**
 * Pure GitHub-Flavored Markdown pipe-table parser shared by CardContent and Markdown.
 * Safely turns `| A | B |\n|---|---|\n| 1 | 2 |` into structured table data while
 * ignoring fenced code blocks. Pure – tested in scripts/test-srs.mts.
 */

export type TableAlign = 'left' | 'center' | 'right';

export type MdTableData = {
  headers: string[];
  aligns: TableAlign[];
  rows: string[][];
};

export type MdTableChunk =
  | { kind: 'text'; text: string }
  | ({ kind: 'table' } & MdTableData);

/** Splits a single pipe-table row into trimmed cells, respecting escaped `\|`. */
export function splitTableCells(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (s[i] === '|') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += s[i];
    }
  }
  cells.push(cur.trim());
  return cells;
}

/** Parses a Markdown separator row (`|---|:---:|---:|`). Returns alignments or null. */
function parseSeparatorRow(line: string, expectedCols: number): TableAlign[] | null {
  const trimmed = line.trim();
  if (!trimmed.includes('|') && !trimmed.includes('-')) return null;
  if (!trimmed.includes('|')) return null;
  const cells = splitTableCells(trimmed);
  if (cells.length < 2 || cells.length !== expectedCols) return null;
  const aligns: TableAlign[] = [];
  for (const c of cells) {
    if (!/^:?-+:?$/.test(c)) return null;
    if (c.startsWith(':') && c.endsWith(':') && c.length >= 3) aligns.push('center');
    else if (c.endsWith(':')) aligns.push('right');
    else aligns.push('left');
  }
  return aligns;
}

/**
 * Tries to parse a Markdown pipe table starting at `lines[start]`.
 * Returns the table data and the index of the first line after the table, or null.
 */
export function parseMarkdownTableAt(
  lines: string[],
  start: number,
): { table: MdTableData; nextIndex: number } | null {
  if (start + 2 >= lines.length) return null;
  const headLine = lines[start].trim();
  if (!headLine.includes('|') || headLine.startsWith('```')) return null;
  const headers = splitTableCells(headLine);
  if (headers.length < 2 || headers.every((h) => !h)) return null;
  const aligns = parseSeparatorRow(lines[start + 1], headers.length);
  if (!aligns) return null;

  const rows: string[][] = [];
  let idx = start + 2;
  while (idx < lines.length) {
    const raw = lines[idx].trim();
    if (!raw || !raw.includes('|') || raw.startsWith('```') || /^#{1,6}\s/.test(raw)) break;
    const cells = splitTableCells(raw);
    const normalized = headers.map((_, col) => cells[col] ?? '');
    rows.push(normalized);
    idx++;
  }
  if (!rows.length) return null;
  return { table: { headers, aligns, rows }, nextIndex: idx };
}

/** Fast check whether `text` contains at least one valid Markdown pipe table. */
export function hasMarkdownTable(text: string): boolean {
  if (!text.includes('|') || !text.includes('\n')) return false;
  return splitMarkdownTables(text).some((c) => c.kind === 'table');
}

/** Splits `text` into alternating text chunks and parsed Markdown tables, skipping fenced code blocks. */
export function splitMarkdownTables(text: string): MdTableChunk[] {
  const lines = text.replace(/\r/g, '').split('\n');
  const out: MdTableChunk[] = [];
  let textBuf: string[] = [];
  let inCode = false;

  const flushText = () => {
    if (!textBuf.length) return;
    // Trim extra leading/trailing blank lines caused by separating table from surrounding prose
    let s = 0;
    let e = textBuf.length;
    if (out.length > 0) while (s < e && !textBuf[s].trim()) s++;
    const joined = textBuf.slice(s, e).join('\n');
    if (joined.trim()) out.push({ kind: 'text', text: joined.replace(/\n+$/, '') });
    textBuf = [];
  };

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith('```')) {
      inCode = !inCode;
      textBuf.push(lines[i]);
      i++;
      continue;
    }
    if (!inCode) {
      const parsed = parseMarkdownTableAt(lines, i);
      if (parsed) {
        flushText();
        out.push({ kind: 'table', ...parsed.table });
        i = parsed.nextIndex;
        continue;
      }
    }
    textBuf.push(lines[i]);
    i++;
  }
  flushText();
  return out;
}
