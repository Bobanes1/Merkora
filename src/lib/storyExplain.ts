/**
 * Zero-API-cost Studyflix-style Story Card parser for any Markdown explanation or summary.
 * Splits headings/paragraphs into bite-sized StorySlides, extracts colored callouts
 * ("Merke", "Beispiel", "Achtung/Falle", "Eselsbrücke"), and turns lists into interactive steps.
 * Pure – tested in scripts/test-srs.mts.
 */
import { repairMath } from './emphasis';
import { markdownSpeech } from './speechText';

export type StoryKind = 'hook' | 'concept' | 'example' | 'pitfall' | 'merke' | 'recap';
export type CalloutKind = 'merke' | 'example' | 'pitfall' | 'tip';

export type StoryCallout = {
  kind: CalloutKind;
  label: string;
  text: string;
};

export type StoryContrast = {
  myth: string;
  reality: string;
  why?: string;
};

export type StorySlide = {
  title: string;
  kind: StoryKind;
  badge: string;
  /** Clean Markdown body (excluding extracted callouts / steps). */
  body: string;
  /** Optional step-by-step list items for progressive reveal. */
  steps: string[];
  /** Colored Studyflix callout boxes on this slide. */
  callouts: StoryCallout[];
  /** Optional detected misconception vs. reality contrast block. */
  contrast?: StoryContrast;
  /** Clean speech text for Piper Auto-Play. */
  speech: string;
};

const CALLOUT_DEFS: { kind: CalloutKind; label: string; words: string }[] = [
  { kind: 'merke', label: 'Merke!', words: 'merke!?|merksatz|kernidee|kurz gesagt' },
  { kind: 'example', label: 'Beispiel', words: 'alltagsbeispiel|beispiel|praxisbeispiel|z\\.?\\s*b\\.?' },
  {
    kind: 'pitfall',
    label: 'Achtung, Falle!',
    words: 'achtung(?:,?\\s*(?:prüfungs)?falle!?)?|typische falle|prüfungsfalle|falle|häufiger fehler|nicht verwechseln',
  },
  { kind: 'tip', label: 'Eselsbrücke', words: 'eselsbrücke|merkhilfe|tipp' },
];

const CALLOUT_PATTERNS: { kind: CalloutKind; label: string; lineRe: RegExp; headerRe: RegExp }[] = CALLOUT_DEFS.map(
  ({ kind, label, words }) => ({
    kind,
    label,
    // Matches balanced bold/plain callout prefix followed by real content:
    // "**Merke:** text", "**Merke**: text", "Merke: text", "> **Merke:** text"
    lineRe: new RegExp(
      `^(?:>\\s*)?(?:(?:\\*\\*|__)(?:${words})\\s*[:–-]?\\s*(?:\\*\\*|__)(?:\\s*[:–-])?|(?:${words})\\s*[:–-])\\s*(.+)$`,
      'i',
    ),
    // Matches a standalone header-only callout line ("**Merke:**", "Merke!", "> **Merke:**")
    headerRe: new RegExp(
      `^(?:>\\s*)?(?:\\*\\*|__)?(?:${words})\\s*[:–-]?\\s*(?:\\*\\*|__)?\\s*[:–-]?$`,
      'i',
    ),
  }),
);

/** Strips stray leading/trailing unmatched markdown emphasis markers and checks whether real text remains. */
function cleanCalloutText(raw: string): string {
  let s = raw.trim();
  // Remove orphaned leading/trailing bold/italic delimiters when not paired
  if (/^\*\*(?!.*\*\*)/.test(s)) s = s.replace(/^\*\*+\s*/, '');
  if (/^(?!.*\*\*).*\*\*$/.test(s)) s = s.replace(/\s*\*\*+$/, '');
  const visible = s.replace(/[*_`~:\-–—•>\s]+/g, '');
  return visible ? s.trim() : '';
}

export function matchCalloutHeader(line: string): { kind: CalloutKind; label: string } | null {
  const trimmed = line.trim().replace(/^(?:📌|💡|⚠️|🧠|✨)\s*/, '');
  if (!trimmed) return null;
  for (const p of CALLOUT_PATTERNS) {
    if (p.headerRe.test(trimmed)) return { kind: p.kind, label: p.label };
  }
  return null;
}

export function matchCalloutLine(line: string): StoryCallout | null {
  const trimmed = line.trim().replace(/^(?:📌|💡|⚠️|🧠|✨)\s*/, '');
  if (!trimmed) return null;
  for (const p of CALLOUT_PATTERNS) {
    const m = p.lineRe.exec(trimmed);
    if (m && m[1]) {
      const text = cleanCalloutText(m[1]);
      if (text) return { kind: p.kind, label: p.label, text };
    }
  }
  return null;
}

/**
 * Consumes a single-line or multi-line callout starting at `lines[start]`.
 * Handles standalone headers like `**Merke:**` followed by text, `> quote`, or `### sub-statement`
 * on the next line, and never emits an empty callout box.
 */
export function consumeCalloutAt(
  lines: string[],
  start: number,
): { callout: StoryCallout; nextIndex: number } | null {
  const cur = lines[start] ?? '';
  const single = matchCalloutLine(cur);
  if (single) {
    let idx = start + 1;
    if (/^\s*>/.test(cur)) {
      const extra: string[] = [];
      while (idx < lines.length) {
        const q = /^\s*>\s?(.*)$/.exec(lines[idx]);
        if (!q || !q[1].trim() || matchCalloutLine(q[1]) || matchCalloutHeader(q[1])) break;
        extra.push(q[1].trim());
        idx++;
      }
      if (extra.length) return { callout: { ...single, text: `${single.text} ${extra.join(' ')}` }, nextIndex: idx };
    }
    return { callout: single, nextIndex: idx };
  }

  const head = matchCalloutHeader(cur);
  if (!head) return null;

  let j = start + 1;
  // Skip at most one blank or empty-quote separator line
  if (j < lines.length && (!lines[j].trim() || /^\s*>\s*$/.test(lines[j]))) j++;
  if (j >= lines.length) return null;

  const first = lines[j].trim();
  if (
    !first ||
    first.startsWith('```') ||
    /^---+$/.test(first) ||
    /^#{1,2}\s+/.test(first) ||
    /^#{3,4}\s+\d+[.)]\s/.test(first) ||
    matchCalloutLine(first) ||
    matchCalloutHeader(first)
  ) {
    return null;
  }

  const parts: string[] = [];
  const subHead = /^#{3,4}\s+(.+)$/.exec(first);
  if (subHead) {
    const cleaned = cleanCalloutText(subHead[1]);
    if (!cleaned) return null;
    return { callout: { ...head, text: cleaned }, nextIndex: j + 1 };
  }

  const isQuote = /^\s*>/.test(lines[j]);
  while (j < lines.length) {
    const raw = lines[j].trim();
    if (!raw) break;
    if (isQuote) {
      const q = /^>\s?(.*)$/.exec(raw);
      if (!q || !q[1].trim() || matchCalloutLine(q[1]) || matchCalloutHeader(q[1])) break;
      parts.push(q[1].trim());
    } else {
      if (
        raw.startsWith('```') ||
        /^#{1,4}\s+/.test(raw) ||
        /^---+$/.test(raw) ||
        matchCalloutLine(raw) ||
        matchCalloutHeader(raw)
      ) {
        break;
      }
      parts.push(raw);
    }
    j++;
  }

  const text = cleanCalloutText(parts.join(' '));
  if (!text) return null;
  return { callout: { ...head, text }, nextIndex: j };
}

function cleanContrastFragment(raw: string): string {
  return raw
    .trim()
    .replace(/^[„"‚'«»*\s:–—-]+/, '')
    .replace(/[“"’'«»*\s]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const CONTRAST_PATTERNS: RegExp[] = [
  // „Viele denken/glauben/meinen X – tatsächlich/in Wirklichkeit Y“
  /(?:viele|manche|häufig|oft)\s+(?:denken|glauben|meinen|vermuten|nehmen\s+an)(?:,\s*(?:dass\s+)?|\s+(?:dass\s+)?)(.{6,240}?)\s*(?:[–—-]|,\s*(?:aber|doch|jedoch)|\.\s*)\s*(?:tatsächlich|in\s+wirklichkeit|richtig\s+ist(?:\s+aber)?(?:,?\s*dass)?|in\s+wahrheit|gilt\s+(?:aber\s+|jedoch\s+)?(?:tatsächlich\s+)?|passiert\s+(?:aber\s+)?tatsächlich|greift\s+(?:hier\s+)?(?:aber\s+)?)\s*[:–-]?\s*(.{6,300})/i,
  // „Oft wird gedacht/geglaubt/angenommen, dass X – tatsächlich Y“
  /(?:oft|häufig)\s+wird\s+(?:gedacht|geglaubt|angenommen|vermutet)(?:,\s*(?:dass\s+)?|\s+(?:dass\s+)?)(.{6,240}?)\s*(?:[–—-]|,\s*(?:aber|doch|jedoch)|\.\s*)\s*(?:tatsächlich|in\s+wirklichkeit|richtig\s+ist(?:,?\s*dass)?|gilt\s+(?:aber\s+)?)\s*[:–-]?\s*(.{6,300})/i,
  // „Intuitiv X – tatsächlich Y“
  /\bintuitiv(?:\s+(?:denkt|glaubt|meint|vermutet)\s+man)?\s*[:–-]?\s*(.{6,220}?)\s*(?:[–—-]|,\s*(?:aber|doch|jedoch)|\.\s*)\s*(?:tatsächlich|in\s+wirklichkeit|richtig\s+ist(?:,?\s*dass)?)\s*[:–-]?\s*(.{6,300})/i,
  // „Irrtum / Mythos: X – Wahrheit / Realität / Tatsächlich: Y“
  /(?:\*\*)?(?:irrtum|mythos|fehlannahme)(?:\*\*)?\s*[:–-]\s*(.{6,240}?)\s*(?:[–—-]|→|\||\/|\.\s*)\s*(?:\*\*)?(?:wahrheit|realität|fakt|richtig|tatsächlich)(?:\*\*)?\s*[:–-]\s*(.{6,300})/i,
];

/**
 * Automatically extracts a structured misconception-vs-reality contrast from German explanation text
 * (e.g. „Viele denken X – tatsächlich gilt Y, weil …“). Pure – tested.
 */
export function extractContrast(text: string): StoryContrast | null {
  if (!text || text.length < 18) return null;
  const candidates = text
    .split(/\n+/)
    .map((l) => l.trim().replace(/^(?:>\s*|[-*•]\s*)/, ''))
    .filter((l) => l.length >= 18);
  for (const line of candidates) {
    for (const re of CONTRAST_PATTERNS) {
      const m = re.exec(line);
      if (!m) continue;
      const myth = cleanContrastFragment(m[1]).replace(/[.,;:]+$/, '').trim();
      const realityRaw = cleanContrastFragment(m[2]);
      const whyMatch = /^(.{8,}?)(?:,\s*|\s+)(weil|da|denn)\s+(.{6,})$/i.exec(realityRaw);
      let reality = realityRaw;
      let why: string | undefined;
      if (whyMatch) {
        reality = cleanContrastFragment(whyMatch[1]).replace(/[,;:]+$/, '').trim();
        const reasonBody = cleanContrastFragment(whyMatch[3]);
        if (reasonBody.length >= 6) {
          why = `${whyMatch[2][0].toUpperCase()}${whyMatch[2].slice(1).toLowerCase()} ${reasonBody}`;
        }
      }
      if (myth.length >= 6 && reality.length >= 6) {
        return { myth, reality, ...(why ? { why } : {}) };
      }
    }
  }
  return null;
}

function classifySlide(title: string, idx: number, total: number, callouts: StoryCallout[]): { kind: StoryKind; badge: string } {
  const t = title.toLowerCase();
  if (/wichtigste|zusammenfassung|überblick|fazit|recap/.test(t)) return { kind: 'recap', badge: '✨ Auf einen Blick' };
  if (/merke|merksatz|eselsbrücke|kern/.test(t)) return { kind: 'merke', badge: '📌 Merke!' };
  if (/falle|achtung|fehler|verwechsl/.test(t)) return { kind: 'pitfall', badge: '⚠️ Achtung, Falle!' };
  if (/beispiel|praxis|alltag|anwendung/.test(t)) return { kind: 'example', badge: '💡 Beispiel' };
  if (idx === 0 || /einstieg|kurz gesagt|was ist|idee|warum/.test(t)) return { kind: 'hook', badge: '💡 Einstieg' };
  if (idx === total - 1 && callouts.some((c) => c.kind === 'merke')) return { kind: 'merke', badge: '📌 Merke!' };
  return { kind: 'concept', badge: '🔍 Prinzip' };
}

/**
 * Converts any Markdown text (summary, card explanation, lesson notes) into clean Studyflix-style StorySlides.
 */
const STORY_MATH_OPEN = /^(\$\$|\\\[|\\\\\[|\\begin\{(equation\*?|align\*?|alignat\*?|gather\*?|CD)\})/;

export function markdownToStoryDeck(markdown: string, fallbackTitle = 'Erklärung'): StorySlide[] {
  const raw = repairMath(markdown).replace(/\r/g, '').trim();
  if (!raw) return [];

  // Split by ## or ### headings first
  const lines = raw.split('\n');
  const rawSections: { title: string; lines: string[] }[] = [];
  let cur: { title: string; lines: string[] } | null = null;
  let mathEnd: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (mathEnd) {
      if (!cur) cur = { title: fallbackTitle, lines: [] };
      cur.lines.push(line);
      if (trimmed.endsWith(mathEnd) || (mathEnd === '\\]' && trimmed.endsWith('\\\\]'))) mathEnd = null;
      continue;
    }
    const mb = STORY_MATH_OPEN.exec(trimmed);
    if (mb) {
      const open = mb[1];
      const end = open === '$$' ? '$$' : open.startsWith('\\begin{') ? `\\end{${mb[2]}}` : '\\]';
      const rest = trimmed.slice(open.length);
      if (!rest.includes(end) && !(end === '\\]' && rest.includes('\\\\]'))) {
        if (!cur) cur = { title: fallbackTitle, lines: [] };
        cur.lines.push(line);
        mathEnd = end;
        continue;
      }
    }
    const h = /^#{1,3}\s+(.+)$/.exec(trimmed);
    if (h) {
      if (cur && (cur.lines.some((l) => l.trim()) || cur.title)) rawSections.push(cur);
      cur = { title: h[1].replace(/[*_`]+/g, '').trim(), lines: [] };
    } else {
      if (!cur) cur = { title: fallbackTitle, lines: [] };
      cur.lines.push(line);
    }
  }
  if (cur && (cur.lines.some((l) => l.trim()) || cur.title)) rawSections.push(cur);

  // If no headings existed and text has multiple paragraphs, chunk into clean slides (2 paragraphs per slide)
  const sections: { title: string; lines: string[] }[] = [];
  for (const sec of rawSections) {
    const bodyText = sec.lines.join('\n').trim();
    if (rawSections.length === 1 && bodyText.length > 480) {
      const paras = bodyText.split(/\n{2,}/).filter((p) => p.trim());
      if (paras.length >= 2) {
        const titles = ['Einstieg', 'So funktioniert’s', 'Vertiefung', 'Auf einen Blick'];
        for (let i = 0; i < paras.length; i += 2) {
          const chunk = paras.slice(i, i + 2).join('\n\n');
          sections.push({
            title: i === 0 ? sec.title : titles[Math.min(titles.length - 1, Math.floor(i / 2))],
            lines: chunk.split('\n'),
          });
        }
        continue;
      }
    }
    if (bodyText || sec.title) sections.push(sec);
  }

  const total = sections.length;
  return sections
    .map((sec, idx) => {
      const bodyLines: string[] = [];
      const steps: string[] = [];
      const callouts: StoryCallout[] = [];
      let inMathEnd: string | null = null;

      for (let liIdx = 0; liIdx < sec.lines.length; liIdx++) {
        const line = sec.lines[liIdx];
        const trimmed = line.trim();
        if (inMathEnd) {
          bodyLines.push(line);
          if (trimmed.endsWith(inMathEnd) || (inMathEnd === '\\]' && trimmed.endsWith('\\\\]'))) inMathEnd = null;
          continue;
        }
        const mb = STORY_MATH_OPEN.exec(trimmed);
        if (mb) {
          const open = mb[1];
          const end = open === '$$' ? '$$' : open.startsWith('\\begin{') ? `\\end{${mb[2]}}` : '\\]';
          const rest = trimmed.slice(open.length);
          bodyLines.push(line);
          if (!rest.includes(end) && !(end === '\\]' && rest.includes('\\\\]'))) inMathEnd = end;
          continue;
        }
        const consumed = consumeCalloutAt(sec.lines, liIdx);
        if (consumed) {
          callouts.push(consumed.callout);
          liIdx = consumed.nextIndex - 1;
          continue;
        }
        if (matchCalloutHeader(line)) continue;
        const quote = /^>\s?(.*)$/.exec(trimmed);
        if (quote && quote[1].trim()) {
          const inner = matchCalloutLine(quote[1]);
          if (inner) {
            callouts.push(inner);
            continue;
          }
          const cleaned = cleanCalloutText(quote[1]);
          if (cleaned) callouts.push({ kind: 'merke', label: 'Merke!', text: cleaned });
          continue;
        }
        const li = /^\s*(?:[-*•]|\d+[.)])\s+(.+)$/.exec(line);
        if (li && li[1].trim()) {
          steps.push(li[1].trim());
          continue;
        }
        bodyLines.push(line);
      }

      const body = bodyLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
      const contrast =
        extractContrast(body) ??
        callouts.map((c) => extractContrast(c.text)).find((c): c is StoryContrast => !!c);
      const { kind, badge } = classifySlide(sec.title, idx, total, callouts);
      const speechParts = [
        sec.title,
        markdownSpeech(body),
        ...steps.map((s) => markdownSpeech(s)),
        ...callouts.map((c) => `${c.label} ${markdownSpeech(c.text)}`),
      ].filter(Boolean);

      return {
        title: sec.title || fallbackTitle,
        kind,
        badge,
        body,
        steps,
        callouts,
        ...(contrast ? { contrast } : {}),
        speech: speechParts.join('. '),
      };
    })
    .filter((s) => s.body || s.steps.length || s.callouts.length);
}
