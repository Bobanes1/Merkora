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
  /** Clean speech text for Piper Auto-Play. */
  speech: string;
};

const CALLOUT_PATTERNS: { kind: CalloutKind; label: string; re: RegExp }[] = [
  { kind: 'merke', label: 'Merke!', re: /^(?:>\s*)?(?:\*\*|__)?(?:merke!?|merksatz|kernidee|kurz gesagt)(?:\*\*|__)?\s*[:–-]\s*(.+)$/i },
  { kind: 'example', label: 'Beispiel', re: /^(?:>\s*)?(?:\*\*|__)?(?:alltagsbeispiel|beispiel|praxisbeispiel|z\.?\s*b\.)(?:\*\*|__)?\s*[:–-]\s*(.+)$/i },
  { kind: 'pitfall', label: 'Achtung, Falle!', re: /^(?:>\s*)?(?:\*\*|__)?(?:achtung(?:,?\s*(?:prüfungs)?falle!?)?|typische falle|prüfungsfalle|falle|häufiger fehler|nicht verwechseln)(?:\*\*|__)?\s*[:–-]\s*(.+)$/i },
  { kind: 'tip', label: 'Eselsbrücke', re: /^(?:>\s*)?(?:\*\*|__)?(?:eselsbrücke|merkhilfe|tipp)(?:\*\*|__)?\s*[:–-]\s*(.+)$/i },
];

export function matchCalloutLine(line: string): StoryCallout | null {
  const trimmed = line.trim().replace(/^(?:📌|💡|⚠️|🧠|✨)\s*/, '');
  if (!trimmed) return null;
  for (const p of CALLOUT_PATTERNS) {
    const m = p.re.exec(trimmed);
    if (m && m[1]?.trim()) {
      return { kind: p.kind, label: p.label, text: m[1].trim() };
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

      for (const line of sec.lines) {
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
        const c = matchCalloutLine(line);
        if (c) {
          callouts.push(c);
          continue;
        }
        const quote = /^>\s?(.*)$/.exec(trimmed);
        if (quote && quote[1].trim()) {
          const inner = matchCalloutLine(quote[1]);
          if (inner) {
            callouts.push(inner);
            continue;
          }
          callouts.push({ kind: 'merke', label: 'Merke!', text: quote[1].trim() });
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
        speech: speechParts.join('. '),
      };
    })
    .filter((s) => s.body || s.steps.length || s.callouts.length);
}
