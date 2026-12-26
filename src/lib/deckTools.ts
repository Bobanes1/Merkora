/**
 * Pure utilities for Merkora's Library & Deck Power Upgrade:
 * - CSV / TSV / Quizlet / Markdown text import parser
 * - Cloze deletion syntax ({{answer}} / {{answer::hint}})
 * - Duplicate card detector
 * - Card list sorting & status filtering
 * - 14-day upcoming due forecast, study time estimation, hardest cards
 * - Print-ready HTML sheet generator (table, cut-out cards, fold sheet)
 *
 * Pure – tested in scripts/test-srs.mts.
 */
import { answerOnly } from './backSide';
import { isLeech } from './cardLinks';
import { cardBackText, cardFrontText, escapeHtml, sanitize, sideText } from './content';
import { diagramsToSvg } from './diagram';
import { splitMath } from './emphasis';
import { levelOf } from './srs';
import type { Card, Deck, Review } from './store';
import { parseTags } from './tags';
import { DAY, startOfDay } from './util';

// ---------- 1. CSV / TSV / Quizlet / Markdown text import ----------

export type TextDelimiter = 'auto' | 'tab' | 'semicolon' | 'comma' | 'dash' | 'colon';
export type ParsedImportCard = { front: string; back: string; tags?: string[] };

/** Parses a single CSV/DSV line respecting quoted fields and escaped "" quotes. */
function splitQuoted(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQ = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"' && cur.trim() === '') {
      inQ = true;
    } else if (ch === sep) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

/** Detects the most likely separator in pasted text (Quizlet TSV, Excel CSV, Markdown lists). */
export function detectDelimiter(raw: string): Exclude<TextDelimiter, 'auto'> {
  const sample = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 20);
  if (!sample.length) return 'tab';
  const count = (fn: (l: string) => boolean) => sample.filter(fn).length;
  const scores: [Exclude<TextDelimiter, 'auto'>, number][] = [
    ['tab', count((l) => l.includes('\t'))],
    ['colon', count((l) => /\s*::\s*/.test(l))],
    ['semicolon', count((l) => l.includes(';'))],
    ['dash', count((l) => /\s+[-–—]\s+/.test(l))],
    ['comma', count((l) => l.includes(','))],
  ];
  scores.sort((a, b) => b[1] - a[1]);
  return scores[0][1] > 0 ? scores[0][0] : 'tab';
}

const HEADER_WORDS = new Set(['vorderseite', 'frage', 'begriff', 'front', 'term', 'question']);

/** Parses pasted CSV, TSV (Quizlet/Excel) or Markdown text into flashcard pairs. */
export function parseTextImport(
  raw: string,
  opts: { delimiter?: TextDelimiter; extraTags?: string[] } = {},
): ParsedImportCard[] {
  const cleaned = raw.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (!lines.length) return [];
  const delim = !opts.delimiter || opts.delimiter === 'auto' ? detectDelimiter(cleaned) : opts.delimiter;
  const extra = opts.extraTags?.length ? opts.extraTags : [];
  const out: ParsedImportCard[] = [];

  for (let i = 0; i < lines.length; i++) {
    // Strip leading markdown bullet (- , * , 1. )
    const line = lines[i].replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '');
    let cols: string[];
    if (delim === 'tab') cols = splitQuoted(line, '\t');
    else if (delim === 'semicolon') cols = splitQuoted(line, ';');
    else if (delim === 'comma') cols = splitQuoted(line, ',');
    else if (delim === 'colon') {
      const idx = line.indexOf('::');
      cols = idx >= 0 ? [line.slice(0, idx).trim(), line.slice(idx + 2).trim()] : [line.trim()];
    } else {
      const m = /\s+[-–—]\s+/.exec(line);
      cols = m ? [line.slice(0, m.index).trim(), line.slice(m.index + m[0].length).trim()] : [line.trim()];
    }

    const front = (cols[0] ?? '').replace(/^\*\*|\*\*$/g, '').trim();
    const back = (cols[1] ?? '').trim();
    if (!front || !back) continue;
    // Skip typical CSV header row
    if (i === 0 && HEADER_WORDS.has(front.toLowerCase())) continue;

    const rowTags = cols[2] ? parseTags(cols[2]) : [];
    const tags = [...new Set([...rowTags, ...extra])];
    out.push({ front, back, ...(tags.length ? { tags } : {}) });
  }
  return out;
}

// ---------- 2. Cloze syntax ({{Lücke}}, {{Lücke::Hinweis}}, {{c1::Lücke}}, {{c1::Lücke::Hinweis}}) ----------

const CLOZE_RE = /\{\{(?:c(\d+)::)?([^{}]+?)(?:::([^{}]+?))?\}\}/g;

/** True when text contains at least one Merkora cloze deletion `{{...}}`. */
export const hasCloze = (text: string) => /\{\{(?:c\d+::)?[^{}]+?\}\}/.test(text);

/** Returns all distinct sorted `cN` cloze indices found in `text` (e.g. `[1, 2, 3]`). */
export function clozeIndices(text: string): number[] {
  const seen = new Set<number>();
  for (const m of text.matchAll(/\{\{c(\d+)::[^{}]+?\}\}/g)) {
    const n = Number(m[1]);
    if (Number.isInteger(n) && n > 0) seen.add(n);
  }
  return [...seen].sort((a, b) => a - b);
}

/** Finds the next free `cN` cloze index (`1` if none exist yet). */
export function nextClozeIndex(text: string): number {
  const indices = clozeIndices(text);
  return indices.length ? indices[indices.length - 1] + 1 : 1;
}

/** Wraps `[start, end]` inside `text` as `{{cN::selected}}` (or inserts `{{cN::Lücke}}` when empty). */
export function wrapSelectionAsCloze(text: string, start: number, end: number): { text: string; index: number; caret: number } {
  const index = nextClozeIndex(text);
  const lo = Math.max(0, Math.min(start, end));
  const hi = Math.min(text.length, Math.max(start, end));
  const selected = text.slice(lo, hi);
  const inner = selected.trim() ? selected : 'Lücke';
  const snippet = `{{c${index}::${inner}}}`;
  const out = text.slice(0, lo) + snippet + text.slice(hi);
  return { text: out, index, caret: lo + snippet.length };
}

/**
 * Renders cloze placeholders for the question side (replaces `{{ans}}` / `{{c1::ans}}` with `[ … ]` or `[ hint ]`).
 * Accepts either `(text, activeIndex?)` or `(text, html?, activeIndex?)`.
 * When `activeIndex` is passed, ONLY `c{activeIndex}` deletions are blanked; all other `cN` deletions render as normal text.
 */
export function renderClozeQuestion(text: string, htmlOrActiveIndex?: boolean | number, activeIndexArg?: number): string {
  if (!hasCloze(text)) return text;
  const html = typeof htmlOrActiveIndex === 'boolean' ? htmlOrActiveIndex : false;
  const activeIndex = typeof htmlOrActiveIndex === 'number' ? htmlOrActiveIndex : activeIndexArg;
  return text.replace(CLOZE_RE, (_m, idx: string | undefined, ans: string, hint?: string) => {
    if (activeIndex !== undefined) {
      const n = idx ? Number(idx) : 1;
      if (n !== activeIndex) return ans.trim();
      const label = hint?.trim() ? `[ ${html ? escapeHtml(hint.trim()) : hint.trim()} ]` : '[ … ]';
      return html ? `<span class="cloze-blank">${label}</span>` : label;
    }
    const tag = idx ? `${idx}: ` : '';
    const label = hint?.trim()
      ? `[ ${tag}${html ? escapeHtml(hint.trim()) : hint.trim()} ]`
      : idx
        ? `[ …${idx} ]`
        : '[ … ]';
    return html ? `<span class="cloze-blank">${label}</span>` : label;
  });
}

/**
 * Renders cloze deletions revealed for the answer side (highlights the filled-in words).
 * When `activeIndex` is passed, only `c{activeIndex}` is highlighted while other `cN` render as normal text.
 */
export function renderClozeAnswer(text: string, htmlOrActiveIndex?: boolean | number, activeIndexArg?: number): string {
  if (!hasCloze(text)) return text;
  const html = typeof htmlOrActiveIndex === 'boolean' ? htmlOrActiveIndex : false;
  const activeIndex = typeof htmlOrActiveIndex === 'number' ? htmlOrActiveIndex : activeIndexArg;
  return text.replace(CLOZE_RE, (_m, idx: string | undefined, ans: string) => {
    if (activeIndex !== undefined) {
      const n = idx ? Number(idx) : 1;
      if (n !== activeIndex) return ans.trim();
    }
    return html ? `<span class="cloze-filled">${ans.trim()}</span>` : `**${ans.trim()}**`;
  });
}

/**
 * Splits a multi-cloze draft (`{{c1::...}}`, `{{c2::...}}`, …) into individual single-cloze cards,
 * one per distinct `cN` index. On each generated card only its target index remains as `{{c1::...}}`,
 * while all other clozes are revealed as plain context text.
 */
export function splitClozeDraft(front: string, back: string): { front: string; back: string }[] {
  const indices = clozeIndices(front);
  if (indices.length < 2) return [{ front, back }];
  return indices.map((target) => ({
    front: front.replace(CLOZE_RE, (_m, idx: string | undefined, ans: string, hint?: string) => {
      const n = idx ? Number(idx) : 1;
      if (n === target) return `{{c1::${ans}${hint !== undefined ? `::${hint}` : ''}}}`;
      return ans;
    }),
    back,
  }));
}

// ---------- 3. Duplicate detection ----------

/** Normalised key for comparing card fronts regardless of punctuation/case/whitespace. */
export function duplicateKey(card: Pick<Card, 'front' | 'html'>): string {
  return sideText(card, card.front)
    .toLowerCase()
    .replace(/\{\{|\}\}/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Returns groups of 2+ cards that share the same normalised front text, sorted best-progress first. */
export function findDuplicateGroups(cards: Card[]): Card[][] {
  const map = new Map<string, Card[]>();
  for (const c of cards) {
    const k = duplicateKey(c);
    if (!k) continue;
    const list = map.get(k);
    if (list) list.push(c);
    else map.set(k, [c]);
  }
  return [...map.values()]
    .filter((g) => g.length > 1)
    .map((g) => [...g].sort((a, b) => (b.srs.reps ?? 0) - (a.srs.reps ?? 0) || a.createdAt - b.createdAt));
}

// ---------- 4. Card list sorting & status filter ----------

export type CardStatusFilter = 'all' | 'new' | 'due' | 'learning' | 'mastered' | 'suspended';
export type CardSort = 'order' | 'newest' | 'hardest' | 'due' | 'alpha';

export function matchesCardStatus(card: Card, status: CardStatusFilter, now = Date.now()): boolean {
  if (status === 'all') return true;
  if (status === 'suspended') return !!card.suspended;
  if (card.suspended) return false;
  if (status === 'due') return card.srs.last !== undefined && card.srs.due <= now;
  const lvl = levelOf(card.srs);
  if (status === 'new') return lvl === 'new';
  if (status === 'learning') return lvl === 'learning' || lvl === 'familiar';
  return lvl === 'mastered';
}

export function sortCardList(cards: Card[], by: CardSort): Card[] {
  if (by === 'order') return cards;
  const list = [...cards];
  if (by === 'newest') return list.sort((a, b) => b.createdAt - a.createdAt);
  if (by === 'hardest') return list.sort((a, b) => (b.srs.lapses - a.srs.lapses) || (a.srs.ease - b.srs.ease));
  if (by === 'due') {
    return list.sort((a, b) => {
      const aDue = a.srs.last !== undefined ? a.srs.due : Number.MAX_SAFE_INTEGER;
      const bDue = b.srs.last !== undefined ? b.srs.due : Number.MAX_SAFE_INTEGER;
      return aDue - bDue;
    });
  }
  return list.sort((a, b) => cardFrontText(a).localeCompare(cardFrontText(b), 'de'));
}

// ---------- 5. Forecast, study time estimation & hardest cards ----------

/** Counts how many active (non-suspended) learned cards are due on each of the next `days` days. */
export function upcomingDueByDay(cards: Card[], days = 14, now = Date.now()): { day: number; count: number }[] {
  const today = startOfDay(now);
  const buckets = Array.from({ length: days }, (_, i) => ({ day: today + i * DAY, count: 0 }));
  for (const c of cards) {
    if (c.suspended || c.srs.last === undefined) continue;
    const dueDay = startOfDay(c.srs.due);
    const idx = Math.floor((dueDay - today) / DAY);
    if (idx <= 0) buckets[0].count++;
    else if (idx < days) buckets[idx].count++;
  }
  return buckets;
}

/** Estimates seconds per card based on recent review cadence (4–25 s/card, default 10 s). */
export function estimateSecondsPerCard(reviews: Pick<Review, 'at'>[] = []): number {
  let secPerCard = 10;
  if (reviews.length >= 4) {
    const times = [...reviews]
      .slice(-40)
      .map((r) => r.at)
      .sort((a, b) => a - b);
    const gaps: number[] = [];
    for (let i = 1; i < times.length; i++) {
      const diff = (times[i] - times[i - 1]) / 1000;
      if (diff >= 2 && diff <= 60) gaps.push(diff);
    }
    if (gaps.length >= 3) {
      gaps.sort((a, b) => a - b);
      const med = gaps[Math.floor(gaps.length / 2)];
      secPerCard = Math.max(4, Math.min(25, med));
    }
  }
  return secPerCard;
}

/** Estimates study minutes for `cardCount` cards based on recent review cadence (4–25 s/card, default 10 s). */
export function estimateStudyMinutes(cardCount: number, reviews: Pick<Review, 'at'>[] = []): number {
  if (cardCount <= 0) return 0;
  return Math.max(1, Math.round((cardCount * estimateSecondsPerCard(reviews)) / 60));
}

export function formatEstMinutes(min: number): string {
  if (min <= 0) return '';
  return min < 60 ? `≈ ${min} Min.` : `≈ ${Math.floor(min / 60)} Std. ${min % 60 ? `${min % 60} Min.` : ''}`.trim();
}

/** Returns up to `limit` cards with the highest lapses (or lowest ease among reviewed cards). */
export function hardestCards(cards: Card[], limit = 5): Card[] {
  return [...cards]
    .filter((c) => !c.suspended && (c.srs.lapses > 0 || (c.srs.last !== undefined && c.srs.ease < 2.2)))
    .sort((a, b) => (b.srs.lapses - a.srs.lapses) || (a.srs.ease - b.srs.ease))
    .slice(0, limit);
}

// ---------- 6. Print-ready study sheet & Exam-Guide HTML ----------

export type PrintLayout = 'table' | 'cards' | 'fold' | 'guide';

export type PrintKatexSupport = {
  renderToString: (tex: string, opts?: { displayMode?: boolean; throwOnError?: boolean; strict?: boolean | string }) => string;
  css?: string;
};

export type PrintGuideNote = {
  title: string;
  mode?: 'markdown' | 'cornell';
  cues?: string;
  body: string;
  summary?: string;
};

export type PrintHtmlOptions = {
  /** Optional KaTeX instance + stylesheet for crisp formula typesetting. */
  katex?: PrintKatexSupport;
  /** Resolved URLs (`mediaUrl` / data URLs) keyed by `data-media` id for embedded images. */
  mediaUrls?: Record<string, string>;
  /** Optional course name displayed in the Exam-Guide header. */
  courseName?: string;
  /** Optional course notes included in the Exam-Guide (`layout === 'guide'`). */
  notes?: PrintGuideNote[];
  /** Include only weak/hard/marked cards when true (otherwise highlights them in guide mode). */
  weakOnly?: boolean;
  /** Optional explicit subtitle override. */
  subtitle?: string;
};

const PRINT_MEDIA_RE = /data-media=["']([^"']+)["']/g;

/** Collects all unique `data-media` IDs referenced in card HTML sides. */
export function extractPrintMediaIds(cards: Pick<Card, 'front' | 'back' | 'html'>[]): string[] {
  const ids = new Set<string>();
  for (const c of cards) {
    if (!c.html) continue;
    for (const m of (c.front + c.back).matchAll(PRINT_MEDIA_RE)) {
      if (m[1]) ids.add(m[1]);
    }
  }
  return [...ids];
}

function renderMathFragment(latex: string, display: boolean, katex?: PrintKatexSupport): string {
  if (katex) {
    try {
      const rendered = katex.renderToString(latex, { displayMode: display, throwOnError: false, strict: 'ignore' });
      return display ? `<span class="pm-block">${rendered}</span>` : `<span class="pm-inline">${rendered}</span>`;
    } catch {
      /* fallback cleanly below */
    }
  }
  return display
    ? `<code class="pm-fallback pm-block">${escapeHtml(latex)}</code>`
    : `<code class="pm-fallback">${escapeHtml(latex)}</code>`;
}

function renderInlineRich(text: string, katex?: PrintKatexSupport): string {
  const pieces = splitMath(text);
  return pieces
    .map((p) => {
      if (p.math) return renderMathFragment(p.inner, p.display, katex);
      let s = escapeHtml(p.text);
      // Cloze deletions: keep answer clearly readable & highlighted in print guides
      s = s.replace(/\{\{(?:c\d+::)?([^{}]+?)(?:::([^{}]+?))?\}\}/g, (_m, ans: string) => `<span class="cloze-term">${ans.trim()}</span>`);
      s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
      s = s.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');
      return s;
    })
    .join('');
}

function renderMarkdownPrint(text: string, katex?: PrintKatexSupport): string {
  const src = text.replace(/\r\n?/g, '\n').trim();
  if (!src) return '';
  const lines = src.split('\n');
  const out: string[] = [];
  let inUl = false;
  let inOl = false;
  let inCode = false;
  let codeLines: string[] = [];

  const closeLists = () => {
    if (inUl) {
      out.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      out.push('</ol>');
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    if (/^```/.test(rawLine.trim())) {
      closeLists();
      if (inCode) {
        out.push(`<pre class="pm-code"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(rawLine);
      continue;
    }
    const line = rawLine.trim();
    if (!line) {
      closeLists();
      continue;
    }
    const hMatch = /^(#{1,4})\s+(.+)$/.exec(line);
    if (hMatch) {
      closeLists();
      out.push(`<div class="pm-subhead">${renderInlineRich(hMatch[2], katex)}</div>`);
      continue;
    }
    const ulMatch = /^[-*•]\s+(?:\[([ xX])\]\s+)?(.+)$/.exec(line);
    if (ulMatch) {
      if (inOl) {
        out.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        out.push('<ul>');
        inUl = true;
      }
      const box = ulMatch[1] !== undefined ? (ulMatch[1].trim() ? '☑ ' : '☐ ') : '';
      out.push(`<li>${box}${renderInlineRich(ulMatch[2], katex)}</li>`);
      continue;
    }
    const olMatch = /^\d+[.)]\s+(.+)$/.exec(line);
    if (olMatch) {
      if (inUl) {
        out.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        out.push('<ol>');
        inOl = true;
      }
      out.push(`<li>${renderInlineRich(olMatch[1], katex)}</li>`);
      continue;
    }
    const quoteMatch = /^>\s*(.+)$/.exec(line);
    if (quoteMatch) {
      closeLists();
      out.push(`<div class="pm-callout">${renderInlineRich(quoteMatch[1], katex)}</div>`);
      continue;
    }
    closeLists();
    out.push(`<p>${renderInlineRich(line, katex)}</p>`);
  }
  if (inCode) out.push(`<pre class="pm-code"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  closeLists();
  return out.join('');
}

function safeHtmlForPrint(raw: string): string {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    try {
      return sanitize(raw);
    } catch {
      /* fallback below */
    }
  }
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

/** Replaces math delimiters in text nodes of an HTML snippet while skipping tags, `<svg>`, `<code>`, `<pre>`. */
function renderMathInHtml(html: string, katex?: PrintKatexSupport): string {
  const parts = html.split(/(<svg[\s\S]*?<\/svg>|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<[^>]+>)/gi);
  return parts
    .map((seg) => {
      if (!seg || seg.startsWith('<')) return seg;
      const pieces = splitMath(seg);
      if (pieces.length === 1 && !pieces[0].math) return seg;
      return pieces.map((p) => (p.math ? renderMathFragment(p.inner, p.display, katex) : p.text)).join('');
    })
    .join('');
}

function renderCardSideForPrint(card: Card, side: 'front' | 'back', opts?: PrintHtmlOptions): string {
  const raw = side === 'front' ? card.front : card.html ? answerOnly(card.front, card.back) : card.back;
  if (!card.html) {
    return renderMarkdownPrint(raw, opts?.katex);
  }
  // 1) Convert embedded Merkora diagrams to crisp inline SVG
  let html = diagramsToSvg(raw);
  // 2) Sanitize HTML cleanly
  html = safeHtmlForPrint(html);
  // 3) Replace audio tags with printable badge
  html = html.replace(/<audio[^>]*>[\s\S]*?<\/audio>/gi, '<span class="audio-pill">🔊 Audio</span>');
  // 4) Resolve `data-media="ID"` on <img> tags via resolved `mediaUrls`
  const mediaUrls = opts?.mediaUrls;
  html = html.replace(/<img\b([^>]*)>/gi, (full, attrs: string) => {
    const idMatch = /data-media=["']([^"']+)["']/i.exec(attrs);
    if (!idMatch) return full;
    const url = mediaUrls?.[idMatch[1]];
    if (!url) return '<span class="img-missing">[Bild]</span>';
    const cleaned = attrs.replace(/\bsrc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    return `<img src="${escapeHtml(url)}" class="print-img"${cleaned}>`;
  });
  // 5) Typeset LaTeX formulas inside HTML text nodes
  html = renderMathInHtml(html, opts?.katex);
  return html;
}

function plainSideSafe(card: Card, side: 'front' | 'back'): string {
  const raw = side === 'front' ? card.front : card.html ? answerOnly(card.front, card.back) : card.back;
  if (!card.html) return raw;
  if (typeof DOMParser !== 'undefined') return sideText(card, raw);
  return raw
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractUniqueFormulas(cards: Card[], notes: PrintGuideNote[]): { latex: string; context?: string }[] {
  const seen = new Set<string>();
  const out: { latex: string; context?: string }[] = [];
  const collect = (text: string, context?: string) => {
    for (const p of splitMath(text)) {
      if (!p.math) continue;
      const key = p.inner.replace(/\s+/g, ' ').trim();
      if (!key || key.length < 3 || seen.has(key)) continue;
      seen.add(key);
      out.push({ latex: p.inner, context });
    }
  };
  for (const c of cards) {
    const frontTxt = plainSideSafe(c, 'front');
    const backTxt = plainSideSafe(c, 'back');
    const label = frontTxt.replace(/\s+/g, ' ').trim().slice(0, 56);
    collect(frontTxt, label);
    collect(backTxt, label);
  }
  for (const n of notes) {
    collect(n.body, n.title);
    if (n.summary) collect(n.summary, n.title);
  }
  return out.slice(0, 36);
}

/** Builds a clean, standalone HTML document ready for `window.print()` (table, cut-out cards, fold sheet, or publication-ready Exam-Guide). */
export function buildPrintHtml(
  deck: Pick<Deck, 'name' | 'cards'> & { summary?: string },
  layout: PrintLayout,
  options?: PrintHtmlOptions,
): string {
  const allActive = deck.cards.filter((c) => !c.suspended);
  const weakSet = new Set(
    allActive
      .filter((c) => c.marked || c.srs.lapses > 0 || (c.srs.last !== undefined && c.srs.ease < 2.2))
      .map((c) => c.id),
  );
  const active = options?.weakOnly && weakSet.size > 0 ? allActive.filter((c) => weakSet.has(c.id)) : allActive;
  const notes = options?.notes ?? [];
  const title = escapeHtml(deck.name);
  const courseTag = options?.courseName ? `${escapeHtml(options.courseName)} · ` : '';
  const katexCss = options?.katex?.css ? `<style>${options.katex.css}</style>` : '';

  let body = '';
  if (layout === 'guide') {
    const formulas = extractUniqueFormulas(active, notes);
    const weakCards = allActive.filter((c) => weakSet.has(c.id));
    const sections: string[] = [];

    if (deck.summary?.trim()) {
      sections.push(
        `<section class="guide-section"><h2>Überblick &amp; Zusammenfassung</h2><div class="guide-prose">${renderMarkdownPrint(deck.summary, options?.katex)}</div></section>`,
      );
    }

    if (notes.length > 0) {
      const notesHtml = notes
        .map((n) => {
          const isCornell = n.mode === 'cornell' && (n.cues?.trim() || n.summary?.trim());
          const inner = isCornell
            ? `<div class="cornell-grid"><div class="cornell-cues"><strong>Leitfragen &amp; Stichworte</strong>${renderMarkdownPrint(n.cues ?? '', options?.katex)}</div><div class="cornell-body">${renderMarkdownPrint(n.body, options?.katex)}</div></div>${n.summary?.trim() ? `<div class="cornell-sum"><strong>Zusammenfassung:</strong> ${renderMarkdownPrint(n.summary, options?.katex)}</div>` : ''}`
            : `<div class="guide-prose">${renderMarkdownPrint(n.body, options?.katex)}</div>`;
          return `<article class="note-card"><h3>${escapeHtml(n.title || 'Kursnotiz')}</h3>${inner}</article>`;
        })
        .join('');
      sections.push(`<section class="guide-section"><h2>Kursnotizen (${notes.length})</h2>${notesHtml}</section>`);
    }

    if (formulas.length > 0) {
      const fHtml = formulas
        .map(
          (f) =>
            `<div class="formula-box"><div class="formula-math">${renderMathFragment(f.latex, true, options?.katex)}</div>${f.context ? `<div class="formula-ctx">${escapeHtml(f.context)}</div>` : ''}</div>`,
        )
        .join('');
      sections.push(`<section class="guide-section"><h2>Formelsammlung (${formulas.length})</h2><div class="formula-grid">${fHtml}</div></section>`);
    }

    if (!options?.weakOnly && weakCards.length > 0) {
      sections.push(
        `<div class="focus-banner"><strong>Fokus-Hinweis:</strong> ${weakCards.length} ${weakCards.length === 1 ? 'Karte ist' : 'Karten sind'} als schwierig oder markiert hervorgehoben (★) – ideal für die letzte Wiederholung vor der Prüfung.</div>`,
      );
    }

    const cardsHtml = active
      .map((c, idx) => {
        const isWeak = weakSet.has(c.id);
        const tagLine = c.tags?.length
          ? `<div class="card-tags">${c.tags.slice(0, 5).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>`
          : '';
        return `<article class="guide-card${isWeak ? ' is-weak' : ''}">
          <div class="guide-q"><span class="idx">${idx + 1}.</span><div class="card-rich">${renderCardSideForPrint(c, 'front', options)}</div>${isWeak ? '<span class="weak-badge">★ Fokus</span>' : ''}</div>
          ${c.hint ? `<div class="hint">Hinweis: ${renderInlineRich(c.hint, options?.katex)}</div>` : ''}
          <div class="guide-a"><div class="card-rich">${renderCardSideForPrint(c, 'back', options)}</div></div>
          ${tagLine}
        </article>`;
      })
      .join('');
    sections.push(
      `<section class="guide-section"><h2>${options?.weakOnly ? `Fokus-Karten (${active.length})` : `Prüfungswissen & Karteikarten (${active.length})`}</h2><div class="guide-list">${cardsHtml}</div></section>`,
    );

    body = sections.join('');
  } else if (layout === 'table') {
    body = `<table><thead><tr><th style="width:42%">Vorderseite</th><th>Rückseite</th></tr></thead><tbody>${active
      .map(
        (c) =>
          `<tr><td><div class="card-rich q-strong">${renderCardSideForPrint(c, 'front', options)}</div>${c.hint ? `<div class="hint">Hinweis: ${renderInlineRich(c.hint, options?.katex)}</div>` : ''}</td><td><div class="card-rich">${renderCardSideForPrint(c, 'back', options)}</div></td></tr>`,
      )
      .join('')}</tbody></table>`;
  } else if (layout === 'fold') {
    body = `<p class="sub">Entlang der gestrichelten Mittellinie falten – links steht die Frage, rechts die Lösung.</p><div class="fold-list">${active
      .map(
        (c, i) =>
          `<div class="fold-row"><div class="fold-q"><span class="idx">${i + 1}.</span><div class="card-rich">${renderCardSideForPrint(c, 'front', options)}</div></div><div class="fold-a"><div class="card-rich">${renderCardSideForPrint(c, 'back', options)}</div></div></div>`,
      )
      .join('')}</div>`;
  } else {
    body = `<p class="sub">Entlang der gestrichelten Linien ausschneiden – Vorder- und Rückseite stehen nebeneinander zum Knicken.</p><div class="cut-grid">${active
      .map(
        (c) =>
          `<div class="cut-card"><div class="cut-f"><small>Frage</small><div class="card-rich">${renderCardSideForPrint(c, 'front', options)}</div></div><div class="cut-b"><small>Antwort</small><div class="card-rich">${renderCardSideForPrint(c, 'back', options)}</div></div></div>`,
      )
      .join('')}</div>`;
  }

  const metaLine =
    options?.subtitle ??
    `${courseTag}${active.length} Karteikarten${notes.length ? ` · ${notes.length} Kursnotizen` : ''} · Merkora`;

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${title} – Merkora ${layout === 'guide' ? 'Prüfungs-Guide' : 'Druckansicht'}</title>${katexCss}<style>
    @page{size:A4 portrait;margin:13mm}
    *{box-sizing:border-box}
    body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#162221;margin:16mm 14mm;font-size:10.5pt;line-height:1.48;background:#fff}
    .no-print{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;margin-bottom:16px;background:#f0fafa;border:1px solid #cce7e6;border-radius:10px;font-size:13px}
    .no-print button{padding:7px 14px;border-radius:8px;border:0;background:#09817e;color:#fff;font-weight:700;cursor:pointer}
    .doc-head{border-bottom:2pt solid #09817e;padding-bottom:8px;margin-bottom:16px}
    h1{margin:0 0 4px;font-size:17pt;color:#053b3a;letter-spacing:-.01em}
    h2{margin:18px 0 8px;font-size:12.5pt;color:#09817e;border-bottom:1px solid #dbe7e6;padding-bottom:3px;page-break-after:avoid}
    h3{margin:0 0 6px;font-size:11pt;color:#0f2928}
    .meta,.sub{color:#526765;font-size:9.5pt;margin:0 0 12px}
    .doc-head .meta{margin:0}
    .card-rich p{margin:0 0 4px}.card-rich p:last-child{margin-bottom:0}
    .card-rich ul,.card-rich ol{margin:3px 0 5px;padding-left:18px}
    .card-rich li{margin:2px 0}
    .card-rich code,.pm-fallback{background:#eef4f4;padding:1px 4px;border-radius:3px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.9em}
    .pm-code{background:#f4f7f7;border:1px solid #dbe4e4;border-radius:6px;padding:6px 8px;overflow-x:auto;font-size:9pt;margin:4px 0}
    .pm-subhead{font-weight:700;color:#055654;margin:5px 0 3px}
    .pm-callout{border-left:2.5px solid #09817e;padding:3px 8px;background:#f4fbfb;margin:4px 0;color:#1d3b3a}
    .pm-block{display:block;text-align:center;margin:4px 0}
    .pm-inline .katex{font-size:1em}
    .cloze-term{font-weight:700;color:#055654;background:#e6f6f5;padding:0 3px;border-radius:3px}
    .audio-pill,.img-missing{display:inline-block;font-size:8.5pt;padding:1px 6px;border-radius:999px;background:#eef4f4;color:#475569}
    .print-img,.card-rich img{max-width:100%;max-height:72mm;height:auto;border-radius:4px;margin:4px 0;display:block}
    .diagram{margin:6px 0;max-width:100%}
    .diagram svg{max-width:100%;height:auto;display:block}
    .io-wrap{position:relative;display:inline-block;max-width:100%}
    .io-wrap img{display:block;max-width:100%;height:auto;margin:0}
    .io-overlay{position:absolute;inset:0;width:100%;height:100%}
    .q-strong{font-weight:600}
    table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #cbd5e1;padding:7px 9px;vertical-align:top;text-align:left}
    th{background:#eef7f7;font-weight:700;color:#053b3a}
    tr{break-inside:avoid}
    .hint{color:#09817e;font-size:9pt;margin-top:4px;font-style:italic}
    .fold-row{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #cbd5e1;break-inside:avoid}
    .fold-q{display:flex;gap:6px;padding:8px 12px 8px 0;border-right:1.5px dashed #94a3b8;font-weight:600}
    .fold-a{padding:8px 0 8px 12px}
    .idx{color:#09817e;font-weight:700;flex-shrink:0}
    .cut-grid{display:grid;grid-template-columns:1fr;gap:8px}
    .cut-card{display:grid;grid-template-columns:1fr 1fr;border:1.5px dashed #94a3b8;border-radius:6px;break-inside:avoid}
    .cut-f,.cut-b{padding:10px 12px}
    .cut-f{border-right:1px dotted #cbd5e1;font-weight:600}
    .cut-card small{display:block;font-size:8pt;text-transform:uppercase;color:#09817e;margin-bottom:4px;font-weight:700}
    .guide-section{margin-bottom:14px}
    .guide-prose{background:#fafcfc;border:1px solid #e2eceb;border-radius:6px;padding:8px 11px}
    .note-card{border:1px solid #d9e6e5;border-radius:6px;padding:9px 11px;margin-bottom:8px;break-inside:avoid;background:#fff}
    .cornell-grid{display:grid;grid-template-columns:32% 1fr;gap:10px;border-top:1px solid #e2eceb;padding-top:6px}
    .cornell-cues{border-right:1px solid #dbe7e6;padding-right:8px;font-size:9.5pt;color:#274443}
    .cornell-cues strong,.cornell-sum strong{display:block;font-size:8.5pt;text-transform:uppercase;letter-spacing:.02em;color:#09817e;margin-bottom:3px}
    .cornell-sum{margin-top:8px;padding:6px 9px;background:#f3faf9;border-radius:5px;border-left:2.5px solid #09817e}
    .formula-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
    .formula-box{border:1px solid #d7e6e5;border-radius:6px;padding:8px 10px;background:#f9fdfd;break-inside:avoid;text-align:center}
    .formula-ctx{font-size:8pt;color:#526765;margin-top:4px;text-align:left}
    .focus-banner{padding:8px 11px;border-radius:6px;background:#fff9eb;border:1px solid #f4d68c;border-left:3pt solid #d97706;color:#78350f;font-size:9.5pt;margin-bottom:12px}
    .guide-list{display:flex;flex-direction:column;gap:8px}
    .guide-card{border:1px solid #d8e4e3;border-radius:6px;padding:9px 12px;break-inside:avoid;background:#fff}
    .guide-card.is-weak{border-left:3pt solid #d97706;background:#fffdf7}
    .guide-q{display:flex;align-items:flex-start;gap:6px;font-weight:700;color:#0f2928}
    .guide-q .card-rich{flex:1}
    .weak-badge{font-size:8pt;font-weight:700;color:#92400e;background:#fef3c7;padding:1px 7px;border-radius:999px;white-space:nowrap}
    .guide-a{margin-top:6px;padding-top:6px;border-top:1px dashed #dce7e6}
    .card-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
    .tag{font-size:8pt;color:#055654;background:#e8f5f4;padding:1px 6px;border-radius:999px}
    @media print{body{margin:0}.no-print{display:none!important}}
  </style></head><body><div class="no-print"><span><strong>${title}</strong> · ${metaLine}</span><button onclick="window.print()">Als PDF drucken / speichern</button></div><header class="doc-head"><h1>${title}</h1><p class="meta">${metaLine}</p></header>${body}</body></html>`;
}

// ---------- 7. Typed answer visual token diff & Deck health check ----------

export type TypedDiffToken = {
  text: string;
  status: 'hit' | 'miss' | 'extra';
};

export type TypedDiffResult = {
  tokens: TypedDiffToken[];
  matchRatio: number;
  missing: string[];
  extra: string[];
};

const normToken = (raw: string) =>
  raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{N}]+/gu, '');

/** Compares expected answer against typed user answer word-by-word for visual diff feedback. Pure – tested. */
export function typedAnswerDiff(expected: string, actual: string): TypedDiffResult {
  const expRaw = expected.trim().split(/\s+/).filter(Boolean);
  const actRaw = actual.trim().split(/\s+/).filter(Boolean);

  const actCounts = new Map<string, number>();
  for (const w of actRaw) {
    const n = normToken(w);
    if (n) actCounts.set(n, (actCounts.get(n) ?? 0) + 1);
  }

  const expUsed = new Map<string, number>();
  const tokens: TypedDiffToken[] = [];
  const missing: string[] = [];
  let hits = 0;
  let totalValid = 0;

  for (const w of expRaw) {
    const n = normToken(w);
    if (!n) continue;
    totalValid++;
    const avail = actCounts.get(n) ?? 0;
    if (avail > 0) {
      actCounts.set(n, avail - 1);
      expUsed.set(n, (expUsed.get(n) ?? 0) + 1);
      tokens.push({ text: w, status: 'hit' });
      hits++;
    } else {
      tokens.push({ text: w, status: 'miss' });
      missing.push(w);
    }
  }

  // Remaining unmatched tokens from actual answer
  const extra: string[] = [];
  const remCounts = new Map(actCounts);
  for (const w of actRaw) {
    const n = normToken(w);
    if (!n) continue;
    if ((expUsed.get(n) ?? 0) > 0) {
      expUsed.set(n, (expUsed.get(n) ?? 0) - 1);
    } else if ((remCounts.get(n) ?? 0) > 0) {
      remCounts.set(n, (remCounts.get(n) ?? 0) - 1);
      tokens.push({ text: w, status: 'extra' });
      extra.push(w);
    }
  }

  const matchRatio = totalValid > 0 ? Math.round((hits / totalValid) * 100) / 100 : actRaw.length === 0 ? 1 : 0;
  return { tokens, matchRatio, missing, extra };
}

export type DeckHealthReport = {
  leeches: Card[];
  tooLong: Card[];
  duplicateGroups: Card[][];
  empty: Card[];
  totalIssues: number;
  score: number;
};

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Summarizes deck hygiene across leeches, oversized >40-word cards, duplicates, and empty cards. Pure – tested. */
export function analyzeDeckHealth(cards: Card[]): DeckHealthReport {
  const leeches = cards.filter((c) => !c.suspended && isLeech(c));
  const tooLong = cards.filter((c) => !c.suspended && (wordCount(cardFrontText(c)) > 40 || wordCount(cardBackText(c)) > 40));
  const duplicateGroups = findDuplicateGroups(cards);
  const dupExtra = duplicateGroups.reduce((sum, grp) => sum + Math.max(0, grp.length - 1), 0);
  const empty = cards.filter((c) => !cardFrontText(c).trim() || (!cardBackText(c).trim() && !hasCloze(cardFrontText(c))));
  const totalIssues = leeches.length + tooLong.length + dupExtra + empty.length;
  const score = cards.length === 0 ? 100 : Math.max(0, Math.min(100, Math.round(100 - (totalIssues / cards.length) * 100)));
  return { leeches, tooLong, duplicateGroups, empty, totalIssues, score };
}
