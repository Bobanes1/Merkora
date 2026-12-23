/**
 * ENG-HUM-01: Text-Sezierer & Stil-Werkstatt (Pure TypeScript, 0 AI tokens on evaluation).
 * Uses robust inline markup (`[[passage|tagId]]`, `[[passage|tagId|note]]`, or rewrite
 * `[[weak passage|better 1|better 2]]`) instead of brittle character offsets so small/fast
 * LLMs (including Mistral-5-Nano) produce 100% parseable tasks.
 */

export type AnnotateMode = 'mark' | 'rewrite';

export type AnnotateTag = {
  id: string;
  label: string;
  color?: string;
};

export type AnnotateSpan = {
  id: string;
  text: string;
  tagId: string;
  note?: string;
  alts?: string[];
  bestAlt?: number;
  tokenStart: number;
  tokenEnd: number;
};

export type AnnotateTaskData = {
  mode: AnnotateMode;
  prompt: string;
  sourceTitle?: string;
  markup: string;
  tags: AnnotateTag[];
  explain?: string;
};

export type AnnotateToken = {
  index: number;
  text: string;
  isWord: boolean;
  isNewline?: boolean;
  spanId?: string;
  tagId?: string;
};

export type ParsedAnnotate = {
  mode: AnnotateMode;
  plainText: string;
  tokens: AnnotateToken[];
  spans: AnnotateSpan[];
  tags: AnnotateTag[];
};

export type UserMark = {
  id: string;
  tagId: string;
  tokenStart: number;
  tokenEnd: number;
};

export type AnnotateSpanResult = {
  span: AnnotateSpan;
  status: 'hit' | 'wrongTag' | 'missed';
  userMark?: UserMark;
  matchedTagId?: string;
  overlapRatio: number;
};

export type AnnotateMarkEval = {
  hits: AnnotateSpanResult[];
  wrongTag: AnnotateSpanResult[];
  missed: AnnotateSpanResult[];
  falsePositives: UserMark[];
  precision: number;
  recall: number;
  f1: number;
  score: number;
  passed: boolean;
  clean: boolean;
  totalExpected: number;
  totalMarked: number;
};

export type AnnotateRewriteItemResult = {
  span: AnnotateSpan;
  chosenIndex: number | undefined;
  bestIndex: number;
  chosenText: string;
  bestText: string;
  correct: boolean;
};

export type AnnotateRewriteEval = {
  items: AnnotateRewriteItemResult[];
  correctCount: number;
  total: number;
  score: number;
  passed: boolean;
  clean: boolean;
};

/** Accessible, distinct highlighter palette (works cleanly in light & dark themes via color-mix). */
export const ANNOTATE_TAG_COLORS = [
  '#09817e', // teal
  '#d97706', // amber
  '#7c3aed', // violet
  '#e11d48', // rose
  '#0284c7', // sky
  '#059669', // emerald
  '#c026d3', // fuchsia
  '#ea580c', // orange
] as const;

export function resolveTagColor(tag: AnnotateTag | undefined, index = 0): string {
  if (tag?.color && /^#[0-9a-f]{3,8}$/i.test(tag.color.trim())) {
    return tag.color.trim();
  }
  return ANNOTATE_TAG_COLORS[Math.abs(index) % ANNOTATE_TAG_COLORS.length];
}

export function buildUserMarkId(tagId: string, tokenStart: number, tokenEnd: number): string {
  return `um_${tagId}_${tokenStart}_${tokenEnd}`;
}

const normKey = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');

function prettifyTagLabel(raw: string): string {
  const cleaned = raw.trim().replace(/[_-]+/g, ' ');
  if (!cleaned) return 'Markierung';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

type RawSegment =
  | { kind: 'plain'; text: string }
  | { kind: 'annotated'; rawInner: string };

/**
 * Splits markup into plain text and `[[...]]` annotation blocks while safely ignoring
 * single `[...]` brackets inside prose (such as `[sic]` or `[1]`) and unclosed `[[`.
 */
function scanMarkupSegments(markup: string): RawSegment[] {
  const out: RawSegment[] = [];
  const src = typeof markup === 'string' ? markup : '';
  let pos = 0;
  const len = src.length;

  while (pos < len) {
    const open = src.indexOf('[[', pos);
    if (open === -1) {
      if (pos < len) out.push({ kind: 'plain', text: src.slice(pos) });
      break;
    }
    const close = src.indexOf(']]', open + 2);
    if (close === -1) {
      // Unclosed `[[` -> treat remainder as plain text so nothing crashes or disappears
      out.push({ kind: 'plain', text: src.slice(pos) });
      break;
    }
    if (open > pos) {
      out.push({ kind: 'plain', text: src.slice(pos, open) });
    }
    const inner = src.slice(open + 2, close);
    // Guard against nested `[[` inside malformed text: recover outer prefix as plain text
    const nestedOpen = inner.lastIndexOf('[[');
    if (nestedOpen !== -1) {
      out.push({ kind: 'plain', text: src.slice(open, open + 2 + nestedOpen) });
      out.push({ kind: 'annotated', rawInner: inner.slice(nestedOpen + 2) });
    } else {
      out.push({ kind: 'annotated', rawInner: inner });
    }
    pos = close + 2;
  }

  return out;
}

const TOKEN_RE = /(\r?\n)|([\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*)|([^\r\n\p{L}\p{N}]+)/gu;

function tokenizeChunk(
  text: string,
  startIndex: number,
  spanId?: string,
  tagId?: string,
): AnnotateToken[] {
  const tokens: AnnotateToken[] = [];
  if (!text) return tokens;
  TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  let idx = startIndex;
  while ((m = TOKEN_RE.exec(text)) !== null) {
    const [full, nl, word] = m;
    tokens.push({
      index: idx++,
      text: full,
      isWord: Boolean(word),
      ...(nl ? { isNewline: true } : {}),
      ...(spanId ? { spanId } : {}),
      ...(tagId ? { tagId } : {}),
    });
  }
  return tokens;
}

const NOTE_PREFIX_RE = /^(?:note|notiz|hinweis|erkl[äa]rung|kommentar|tipp)\s*:\s*/i;
const BEST_MARKER_RE = /^(?:\*|✓|✔|\[best\]|\[optimal\]|\(best\))\s*/i;

/**
 * Bombproof parser for inline annotation markup (`[[Textstelle|tagId]]`,
 * `[[Textstelle|tagId|Notiz]]`, or rewrite `[[schwache Stelle|besser 1|besser 2]]`).
 * Never throws; auto-registers unknown tag IDs as fallback tags so LLM typos never break rendering.
 */
export function parseAnnotateMarkup(
  markup: string,
  tags: AnnotateTag[],
  mode: AnnotateMode = 'mark',
): ParsedAnnotate {
  const resolvedTags: AnnotateTag[] = [];
  const seenIds = new Set<string>();

  for (const raw of Array.isArray(tags) ? tags : []) {
    if (!raw || typeof raw.id !== 'string' || !raw.id.trim()) continue;
    const id = raw.id.trim();
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    resolvedTags.push({
      id,
      label: typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : prettifyTagLabel(id),
      color: resolveTagColor(raw, resolvedTags.length),
    });
  }

  const findTag = (candidate: string): AnnotateTag | undefined => {
    const trimmed = candidate.trim();
    if (!trimmed) return undefined;
    const exact = resolvedTags.find((t) => t.id === trimmed);
    if (exact) return exact;
    const key = normKey(trimmed);
    if (!key) return undefined;
    return resolvedTags.find((t) => normKey(t.id) === key || normKey(t.label) === key);
  };

  const ensureTag = (candidate: string): AnnotateTag => {
    const existing = findTag(candidate);
    if (existing) return existing;
    const cleanId = candidate.trim() || (mode === 'rewrite' ? 'rewrite' : 'mark');
    const created: AnnotateTag = {
      id: cleanId,
      label: prettifyTagLabel(cleanId),
      color: resolveTagColor(undefined, resolvedTags.length),
    };
    seenIds.add(created.id);
    resolvedTags.push(created);
    return created;
  };

  if (mode === 'rewrite' && resolvedTags.length === 0) {
    resolvedTags.push({
      id: 'rewrite',
      label: 'Stil-Optimierung',
      color: resolveTagColor(undefined, 0),
    });
    seenIds.add('rewrite');
  }

  const segments = scanMarkupSegments(markup);
  const tokens: AnnotateToken[] = [];
  const spans: AnnotateSpan[] = [];
  let spanCounter = 0;

  for (const seg of segments) {
    if (seg.kind === 'plain') {
      const chunkTokens = tokenizeChunk(seg.text, tokens.length);
      tokens.push(...chunkTokens);
      continue;
    }

    const rawParts = seg.rawInner.split('|');
    const passage = (rawParts[0] ?? '').trim();
    if (!passage) continue;

    // Preserve leading/trailing spaces that were inside [[ ... ]] as plain tokens around the span
    const leadMatch = (rawParts[0] ?? '').match(/^(\s+)/);
    const trailMatch = (rawParts[0] ?? '').match(/(\s+)$/);
    if (leadMatch) {
      tokens.push(...tokenizeChunk(leadMatch[1], tokens.length));
    }

    const spanId = `sp_${++spanCounter}`;
    let tagId = resolvedTags[0]?.id ?? (mode === 'rewrite' ? 'rewrite' : 'mark');
    let note: string | undefined;
    let alts: string[] | undefined;
    let bestAlt: number | undefined;

    if (mode === 'mark') {
      const rawTag = (rawParts[1] ?? '').trim();
      const tag = rawTag ? ensureTag(rawTag) : ensureTag(resolvedTags[0]?.id ?? 'mark');
      tagId = tag.id;
      const rawNote = rawParts.slice(2).join(' | ').trim();
      if (rawNote) {
        note = rawNote.replace(NOTE_PREFIX_RE, '').trim() || undefined;
      }
    } else {
      // Rewrite mode: `[[weak|better 1|better 2]]` (also supports optional tagId or trailing `note:...`)
      let rest = rawParts
        .slice(1)
        .map((p) => p.trim())
        .filter((p) => p.length > 0);

      // Extract optional trailing note segment prefixed with `note:` / `hinweis:` / `erklärung:`
      if (rest.length >= 2 && NOTE_PREFIX_RE.test(rest[rest.length - 1])) {
        note = rest[rest.length - 1].replace(NOTE_PREFIX_RE, '').trim() || undefined;
        rest = rest.slice(0, -1);
      }

      // If first segment after passage matches a declared tagId and at least 1 alt follows, treat it as tagId
      if (rest.length >= 2 && findTag(rest[0])) {
        tagId = findTag(rest[0])!.id;
        rest = rest.slice(1);
      } else {
        tagId = resolvedTags[0]?.id ?? 'rewrite';
      }

      let detectedBest: number | undefined;
      const cleanedAlts: string[] = [];
      for (const candidate of rest) {
        if (BEST_MARKER_RE.test(candidate)) {
          const stripped = candidate.replace(BEST_MARKER_RE, '').trim();
          if (stripped) {
            if (detectedBest === undefined) detectedBest = cleanedAlts.length;
            cleanedAlts.push(stripped);
          }
        } else {
          cleanedAlts.push(candidate);
        }
      }

      alts = cleanedAlts.length > 0 ? cleanedAlts : [passage];
      bestAlt = detectedBest ?? 0;
    }

    const spanTokens = tokenizeChunk(passage, tokens.length, spanId, tagId);
    const wordTokens = spanTokens.filter((t) => t.isWord);
    const firstTok = wordTokens[0] ?? spanTokens[0];
    const lastTok = wordTokens[wordTokens.length - 1] ?? spanTokens[spanTokens.length - 1];

    tokens.push(...spanTokens);

    if (firstTok && lastTok) {
      spans.push({
        id: spanId,
        text: passage,
        tagId,
        ...(note ? { note } : {}),
        ...(alts ? { alts } : {}),
        ...(bestAlt !== undefined ? { bestAlt } : {}),
        tokenStart: firstTok.index,
        tokenEnd: lastTok.index,
      });
    }

    if (trailMatch) {
      tokens.push(...tokenizeChunk(trailMatch[1], tokens.length));
    }
  }

  // Ensure mark mode has at least one tag even for empty markup
  if (resolvedTags.length === 0) {
    resolvedTags.push({
      id: 'mark',
      label: 'Markierung',
      color: resolveTagColor(undefined, 0),
    });
  }

  const plainText = tokens.map((t) => t.text).join('');

  return {
    mode,
    plainText,
    tokens,
    spans,
    tags: resolvedTags,
  };
}

/** Collects significant token indices (words, or non-whitespace fallback) inside `[start, end]`. */
function collectSignificantTokens(tokens: AnnotateToken[], start: number, end: number): Set<number> {
  const lo = Math.max(0, Math.min(start, end));
  const hi = Math.min(tokens.length - 1, Math.max(start, end));
  const words = new Set<number>();
  const nonWs = new Set<number>();
  for (let i = lo; i <= hi; i++) {
    const t = tokens[i];
    if (!t) continue;
    if (t.isWord) words.add(t.index);
    if (t.text.trim().length > 0) nonWs.add(t.index);
  }
  return words.size > 0 ? words : nonWs;
}

function tokenDiceOverlap(a: Set<number>, b: Set<number>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const idx of a) {
    if (b.has(idx)) inter++;
  }
  if (inter === 0) return 0;
  return (2 * inter) / (a.size + b.size);
}

/**
 * Deterministic, 0-token evaluation for `mark` mode.
 * Computes token-overlap matching (Dice >= 0.5) so minor article/punctuation differences
 * are graded fairly, separates exact hits from wrong-category marks, missed spans, and
 * false positives, and passes at F1 >= 80% (0.8).
 */
export function evaluateAnnotateSelection(
  parsed: ParsedAnnotate,
  userMarks: UserMark[],
  passThreshold = 0.8,
): AnnotateMarkEval {
  const cleanMarks: UserMark[] = (userMarks ?? [])
    .filter((m) => m && typeof m.tagId === 'string' && Number.isFinite(m.tokenStart) && Number.isFinite(m.tokenEnd))
    .map((m) => {
      const tokenStart = Math.max(0, Math.min(m.tokenStart, m.tokenEnd));
      const tokenEnd = Math.min(Math.max(0, parsed.tokens.length - 1), Math.max(m.tokenStart, m.tokenEnd));
      return {
        id: m.id || buildUserMarkId(m.tagId, tokenStart, tokenEnd),
        tagId: m.tagId,
        tokenStart,
        tokenEnd,
      };
    });

  const spanSets = parsed.spans.map((s) => collectSignificantTokens(parsed.tokens, s.tokenStart, s.tokenEnd));
  const markSets = cleanMarks.map((m) => collectSignificantTokens(parsed.tokens, m.tokenStart, m.tokenEnd));

  type Candidate = {
    spanIdx: number;
    markIdx: number;
    sameTag: boolean;
    overlap: number;
  };

  const candidates: Candidate[] = [];
  for (let si = 0; si < parsed.spans.length; si++) {
    for (let mi = 0; mi < cleanMarks.length; mi++) {
      const overlap = tokenDiceOverlap(spanSets[si], markSets[mi]);
      if (overlap >= 0.5) {
        candidates.push({
          spanIdx: si,
          markIdx: mi,
          sameTag: parsed.spans[si].tagId === cleanMarks[mi].tagId,
          overlap,
        });
      }
    }
  }

  // Prefer exact tag matches first, then highest token overlap
  candidates.sort((a, b) => {
    if (a.sameTag !== b.sameTag) return a.sameTag ? -1 : 1;
    if (b.overlap !== a.overlap) return b.overlap - a.overlap;
    return a.spanIdx - b.spanIdx;
  });

  const matchedSpans = new Set<number>();
  const matchedMarks = new Set<number>();
  const hits: AnnotateSpanResult[] = [];
  const wrongTag: AnnotateSpanResult[] = [];

  for (const c of candidates) {
    if (matchedSpans.has(c.spanIdx) || matchedMarks.has(c.markIdx)) continue;
    matchedSpans.add(c.spanIdx);
    matchedMarks.add(c.markIdx);
    const span = parsed.spans[c.spanIdx];
    const userMark = cleanMarks[c.markIdx];
    if (c.sameTag) {
      hits.push({
        span,
        status: 'hit',
        userMark,
        matchedTagId: userMark.tagId,
        overlapRatio: c.overlap,
      });
    } else {
      wrongTag.push({
        span,
        status: 'wrongTag',
        userMark,
        matchedTagId: userMark.tagId,
        overlapRatio: c.overlap,
      });
    }
  }

  const missed: AnnotateSpanResult[] = [];
  for (let si = 0; si < parsed.spans.length; si++) {
    if (!matchedSpans.has(si)) {
      missed.push({
        span: parsed.spans[si],
        status: 'missed',
        overlapRatio: 0,
      });
    }
  }

  const falsePositives: UserMark[] = [];
  for (let mi = 0; mi < cleanMarks.length; mi++) {
    if (!matchedMarks.has(mi)) {
      falsePositives.push(cleanMarks[mi]);
    }
  }

  // Keep results in natural reading order
  hits.sort((a, b) => a.span.tokenStart - b.span.tokenStart);
  wrongTag.sort((a, b) => a.span.tokenStart - b.span.tokenStart);
  missed.sort((a, b) => a.span.tokenStart - b.span.tokenStart);
  falsePositives.sort((a, b) => a.tokenStart - b.tokenStart);

  const totalExpected = parsed.spans.length;
  const totalMarked = cleanMarks.length;

  const precision =
    totalMarked > 0 ? hits.length / totalMarked : totalExpected === 0 ? 1 : 0;
  const recall = totalExpected > 0 ? hits.length / totalExpected : 1;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const score = Math.round(f1 * 100);
  const passed =
    totalExpected === 0 ? falsePositives.length === 0 : f1 >= passThreshold;
  const clean =
    hits.length === totalExpected && wrongTag.length === 0 && falsePositives.length === 0;

  return {
    hits,
    wrongTag,
    missed,
    falsePositives,
    precision,
    recall,
    f1,
    score,
    passed,
    clean,
    totalExpected,
    totalMarked,
  };
}

/**
 * Deterministic, 0-token evaluation for `rewrite` mode.
 * `chosenAlts` maps `span.id -> chosen index inside span.alts`.
 */
export function evaluateAnnotateRewrite(
  parsed: ParsedAnnotate,
  chosenAlts: Record<string, number>,
  passThreshold = 0.8,
): AnnotateRewriteEval {
  const items: AnnotateRewriteItemResult[] = parsed.spans.map((span) => {
    const alts = span.alts && span.alts.length > 0 ? span.alts : [span.text];
    const bestIndex = Math.min(Math.max(0, span.bestAlt ?? 0), alts.length - 1);
    const chosenIndex =
      typeof chosenAlts?.[span.id] === 'number' && Number.isInteger(chosenAlts[span.id])
        ? chosenAlts[span.id]
        : undefined;
    const chosenText =
      chosenIndex !== undefined && alts[chosenIndex] !== undefined ? alts[chosenIndex] : span.text;
    const bestText = alts[bestIndex] ?? span.text;
    const correct = chosenIndex !== undefined && chosenIndex === bestIndex;

    return {
      span,
      chosenIndex,
      bestIndex,
      chosenText,
      bestText,
      correct,
    };
  });

  const total = items.length;
  const correctCount = items.filter((it) => it.correct).length;
  const ratio = total > 0 ? correctCount / total : 1;
  const score = Math.round(ratio * 100);
  const passed = total === 0 ? true : ratio >= passThreshold;
  const clean = correctCount === total;

  return {
    items,
    correctCount,
    total,
    score,
    passed,
    clean,
  };
}
