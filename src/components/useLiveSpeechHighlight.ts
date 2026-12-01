/**
 * Live in-text TTS speaker visualization:
 * Highlights the currently spoken paragraph/block AND exact sentence directly inside the reading container,
 * updates a subtle reading-progress underline smoothly via CSS variable `--tts-p`, and gently scrolls into view.
 */
import { useEffect, type RefObject } from 'react';
import { useSpeechState } from '../lib/speech';
import { findHighlightRange } from '../lib/ttsHighlight';

const BLOCK_SELECTOR = 'h2, h3, h4, p, li, blockquote, .story-callout, .bite-callout, .card-content';
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'SVG', 'CODE', 'PRE', 'BUTTON']);

function clearHighlights(root: HTMLElement) {
  root.querySelectorAll('.tts-block-active').forEach((el) => el.classList.remove('tts-block-active'));
  root.querySelectorAll('mark.tts-sentence-active').forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    parent.normalize();
  });
}

function insideSkip(node: Node, stopAt: Node): boolean {
  let cur: Node | null = node.parentNode;
  while (cur && cur !== stopAt) {
    if (cur.nodeType === Node.ELEMENT_NODE) {
      const el = cur as HTMLElement;
      if (SKIP_TAGS.has(el.tagName) || el.classList.contains('katex')) return true;
    }
    cur = cur.parentNode;
  }
  return false;
}

/** Collects visible text nodes inside `block` (skipping KaTeX / buttons) and wraps `[start, end)` in `<mark>`. */
function wrapSentenceInBlock(block: HTMLElement, start: number, end: number): HTMLElement[] {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const segs: { node: Text; a: number; b: number }[] = [];
  let offset = 0;
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    const t = cur as Text;
    if (!t.data || insideSkip(t, block)) continue;
    const len = t.data.length;
    segs.push({ node: t, a: offset, b: offset + len });
    offset += len;
  }
  const marks: HTMLElement[] = [];
  for (const seg of segs) {
    const lo = Math.max(start, seg.a);
    const hi = Math.min(end, seg.b);
    if (lo >= hi) continue;
    const localStart = lo - seg.a;
    const localEnd = hi - seg.a;
    let target = seg.node;
    if (localStart > 0) target = target.splitText(localStart);
    if (localEnd - localStart < target.data.length) target.splitText(localEnd - localStart);
    const mark = document.createElement('mark');
    mark.className = 'tts-sentence-active';
    target.parentNode?.insertBefore(mark, target);
    mark.appendChild(target);
    marks.push(mark);
  }
  return marks;
}

/** Extracts text from a block excluding KaTeX / buttons so offsets match `wrapSentenceInBlock`. */
function readableTextOf(block: HTMLElement): string {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let out = '';
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    const t = cur as Text;
    if (!t.data || insideSkip(t, block)) continue;
    out += t.data;
  }
  return out;
}

export function useLiveSpeechHighlight(containerRef: RefObject<HTMLElement | null>, scope?: string) {
  const speech = useSpeechState(scope);

  // Highlight block & sentence whenever active spoken text changes
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    clearHighlights(root);
    if (!speech.active || !speech.text.trim()) return;

    const candidates = Array.from(root.querySelectorAll<HTMLElement>(BLOCK_SELECTOR)).filter(
      (el) => !el.closest('button, nav, .toolbar, .story-bars, .story-foot, .bite-tools, .bite-nav'),
    );
    // Prefer leaf-most matching block so a <p> inside .story-callout is highlighted rather than the outer wrapper
    let matchedBlock: HTMLElement | null = null;
    let matchedRange: { start: number; end: number } | null = null;
    for (const el of candidates) {
      const txt = readableTextOf(el);
      if (!txt.trim()) continue;
      const range = findHighlightRange(txt, speech.text);
      if (range) {
        if (!matchedBlock || matchedBlock.contains(el)) {
          matchedBlock = el;
          matchedRange = range;
        }
      }
    }

    if (matchedBlock) {
      matchedBlock.classList.add('tts-block-active');
      if (matchedRange) {
        const marks = wrapSentenceInBlock(matchedBlock, matchedRange.start, matchedRange.end);
        const pct = `${Math.round(speech.progress * 100)}%`;
        marks.forEach((m) => m.style.setProperty('--tts-p', pct));
        (marks[0] ?? matchedBlock).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        matchedBlock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    return () => {
      if (root.isConnected) clearHighlights(root);
    };
  }, [containerRef, speech.active, speech.text, speech.partIndex, speech.sentenceIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  // Smoothly update progress underline inside active <mark> without rebuilding DOM
  useEffect(() => {
    const root = containerRef.current;
    if (!root || !speech.active) return;
    const pct = `${Math.round(speech.progress * 100)}%`;
    root.querySelectorAll<HTMLElement>('mark.tts-sentence-active').forEach((m) => m.style.setProperty('--tts-p', pct));
  }, [containerRef, speech.active, speech.progress]);
}
