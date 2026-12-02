/**
 * Pure Rapid Serial Visual Presentation (RSVP) helpers for saved PDF & Word documents.
 * Node-safe – tested in scripts/test-srs.mts.
 */

/** Cleans document text (rejoining hyphenated line breaks) and splits it into readable word tokens. */
export function tokenizeForRsvp(text: string): string[] {
  const cleaned = text
    .replace(/\r\n?/g, '\n')
    .replace(/([a-zäöüßA-ZÄÖÜ])-\n([a-zäöüß])/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];
  return cleaned.split(' ').filter(Boolean);
}

/**
 * Optimal Recognition Point (ORP) letter index inside `word`.
 * Eye stays fixed horizontally on this focal letter while reading at 150–700 WPM.
 */
export function orpIndex(word: string): number {
  const cleanLen = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').length || word.length;
  const leadPunct = word.search(/[\p{L}\p{N}]/u);
  const offset = leadPunct > 0 ? leadPunct : 0;
  let core = 0;
  if (cleanLen <= 1) core = 0;
  else if (cleanLen <= 5) core = 1;
  else if (cleanLen <= 9) core = 2;
  else if (cleanLen <= 13) core = 3;
  else core = 4;
  return Math.min(Math.max(0, word.length - 1), offset + core);
}

export function splitOrp(word: string): { before: string; pivot: string; after: string } {
  if (!word) return { before: '', pivot: '', after: '' };
  const idx = orpIndex(word);
  return {
    before: word.slice(0, idx),
    pivot: word[idx] ?? '',
    after: word.slice(idx + 1),
  };
}

/** Computes display duration in ms for a word at `wpm` (clamped 150..700), adding natural pauses at punctuation. */
export function wordDelayMs(word: string, wpm: number): number {
  const clampedWpm = Math.max(150, Math.min(700, Math.round(wpm)));
  const base = 60_000 / clampedWpm;
  let mult = 1;
  if (/[.!?]["»“)]?$/.test(word)) mult = 1.9;
  else if (/[,;:]["»“)]?$/.test(word)) mult = 1.35;
  if (word.length > 10) mult *= 1.18;
  return Math.round(base * mult);
}

/** Extracts the surrounding sentence/phrase around `index` for quick flashcard capture. */
export function extractContextSentence(tokens: string[], index: number, radius = 14): string {
  if (!tokens.length) return '';
  const center = Math.max(0, Math.min(tokens.length - 1, index));
  let start = Math.max(0, center - radius);
  for (let i = center - 1; i >= start; i--) {
    if (/[.!?]["»“)]?$/.test(tokens[i])) {
      start = i + 1;
      break;
    }
  }
  let end = Math.min(tokens.length - 1, center + radius);
  for (let i = center; i <= end; i++) {
    if (/[.!?]["»“)]?$/.test(tokens[i])) {
      end = i;
      break;
    }
  }
  return tokens.slice(start, end + 1).join(' ');
}
