/**
 * Pure sentence splitting & fuzzy DOM text range matching for live in-text TTS highlighting.
 * Pure – tested in scripts/test-srs.mts.
 */

const ABBR_RE = /(?:^|\s)(?:[A-Za-zÄÖÜäöü]|z\.?\s*B|d\.?\s*h|u\.?\s*a|v\.?\s*a|s\.?\s*o|o\.?\s*Ä|etc|bzw|ca|Nr|Abs|Art|Dr|Prof|Mio|Mrd|Std|Min|Sek|vgl|ggf|inkl|exkl|e\.?\s*g|i\.?\s*e|vs)\.\s*$/i;

/**
 * Splits a paragraph into clean, speakable sentences (preserving German/English abbreviations & numbers).
 * Short chunks make Piper Neural-TTS start almost instantaneously and enable sentence-level highlighting.
 */
export function splitSpeechSentences(text: string, maxLen = 240): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];

  const raw: string[] = [];
  let start = 0;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch !== '.' && ch !== '!' && ch !== '?') continue;
    // Skip decimal numbers (3.14) or consecutive dots (...)
    const next = clean[i + 1] ?? '';
    if (ch === '.' && /\d/.test(next)) continue;
    if (next === '.' || next === '!' || next === '?') continue;
    // Must be end of string or followed by whitespace/quote/paren
    if (next && !/[\s"')\]»„“]/.test(next)) continue;
    const candidate = clean.slice(start, i + 1).trim();
    if (ch === '.' && (ABBR_RE.test(candidate) || /(?:^|\s)\d+\.$/.test(candidate))) continue;
    // Include trailing closing quote/bracket if present
    let end = i + 1;
    while (end < clean.length && /["')\]»“]/.test(clean[end])) end++;
    const seg = clean.slice(start, end).trim();
    if (seg) raw.push(seg);
    start = end;
    while (start < clean.length && /\s/.test(clean[start])) start++;
    i = start - 1;
  }
  if (start < clean.length) {
    const tail = clean.slice(start).trim();
    if (tail) raw.push(tail);
  }

  // Soft-split extra-long sentences at commas/semicolons/colons/dashes so Piper stays snappy
  const out: string[] = [];
  for (const s of raw) {
    if (s.length <= maxLen) {
      out.push(s);
      continue;
    }
    let rest = s;
    while (rest.length > maxLen) {
      let cut = -1;
      for (let k = Math.min(maxLen, rest.length - 1); k >= Math.floor(maxLen * 0.45); k--) {
        if (/[,;:–—]/.test(rest[k]) && rest[k + 1] === ' ') {
          cut = k + 1;
          break;
        }
      }
      if (cut < 0) cut = rest.lastIndexOf(' ', maxLen);
      if (cut <= 0) cut = maxLen;
      const head = rest.slice(0, cut).trim();
      if (head) out.push(head);
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
}

/** Normalized alphanumeric + German umlaut string plus a char-index map back to the original string. */
function normalizeWithMap(s: string): { norm: string; map: number[] } {
  let norm = '';
  const map: number[] = [];
  let prevSpace = true;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i].toLowerCase();
    if (/[\p{L}\p{N}]/u.test(ch)) {
      norm += ch;
      map.push(i);
      prevSpace = false;
    } else if (!prevSpace) {
      norm += ' ';
      map.push(i);
      prevSpace = true;
    }
  }
  while (norm.endsWith(' ')) {
    norm = norm.slice(0, -1);
    map.pop();
  }
  return { norm, map };
}

/**
 * Finds the best matching `[start, end)` character range in `blockText` for `spokenSentence`.
 * Handles minor differences caused by Markdown stripping, callout prefixes, or punctuation.
 */
export function findHighlightRange(blockText: string, spokenSentence: string): { start: number; end: number } | null {
  const b = normalizeWithMap(blockText);
  const q = normalizeWithMap(spokenSentence);
  if (!b.norm || !q.norm) return null;

  // 1) Exact normalized substring match (most common case)
  const exact = b.norm.indexOf(q.norm);
  if (exact >= 0) {
    const start = b.map[exact];
    const lastNormIdx = exact + q.norm.length - 1;
    let end = (b.map[lastNormIdx] ?? blockText.length - 1) + 1;
    while (end < blockText.length && /[.,!?;:»"')]/.test(blockText[end])) end++;
    return { start, end };
  }

  // 2) Prefix + suffix anchor match (handles callout prefixes like "Merke: ..." or stripped symbols/math)
  const words = q.norm.split(' ').filter(Boolean);
  if (words.length >= 2) {
    // Strip optional spoken callout prefix ("merke", "beispiel", "achtung falle", "alltagsbild", "merksatz", "typische falle")
    const stripped = q.norm.replace(/^(?:merke|merksatz|beispiel|alltagsbild|typische falle|achtung falle|eselsbrücke)\s+/i, '');
    if (stripped !== q.norm && stripped.length >= 4) {
      const idx = b.norm.indexOf(stripped);
      if (idx >= 0) {
        const start = b.map[idx];
        const end = (b.map[idx + stripped.length - 1] ?? blockText.length - 1) + 1;
        return { start, end };
      }
    }
    const head = words.slice(0, Math.min(3, words.length)).join(' ');
    const tail = words.slice(-Math.min(2, words.length)).join(' ');
    const hIdx = b.norm.indexOf(head);
    if (hIdx >= 0) {
      const tIdx = b.norm.indexOf(tail, hIdx);
      const endNorm = tIdx >= 0 ? tIdx + tail.length - 1 : Math.min(b.norm.length - 1, hIdx + q.norm.length - 1);
      const start = b.map[hIdx];
      let end = (b.map[endNorm] ?? blockText.length - 1) + 1;
      while (end < blockText.length && /[.,!?;:»"')]/.test(blockText[end])) end++;
      return { start, end };
    }
  }

  return null;
}
