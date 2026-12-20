import DOMPurify from 'dompurify';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { CODE_LANG_LABEL, detectCodeLang, highlightCode as highlightSyntax } from '../lib/javaHighlight';
import { sanitize } from '../lib/content';
import { mediaUrl } from '../lib/db';
import { hasMath, repairMath, splitInlineRich, splitMath, unwrapMath, type InlineRichNode } from '../lib/emphasis';
import { hasMarkdownTable, splitMarkdownTables } from '../lib/mdTable';
import type { Card, Deck } from '../lib/store';
import { useResolvedTheme } from '../lib/theme';
import { parseDiagram, PALETTES, renderDiagram, type DiagramView } from '../lib/diagram';

/** How an imported Anki card looks: its note type CSS and the wrapping class (`card card1`). */
export type CardLook = { css?: string; cls?: string };

export function lookOf(deck: Pick<Deck, 'styles'> | undefined, card: Pick<Card, 'styleId' | 'cardClass'> | undefined): CardLook | undefined {
  if (!card || (!card.styleId && !card.cardClass)) return undefined;
  return { css: card.styleId ? deck?.styles?.[card.styleId] : undefined, cls: card.cardClass };
}

const MEDIA_REF = /merkora-media:([A-Za-z0-9_-]+)/g;

/** Replaces media references in CSS / style attributes (`url("merkora-media:<id>")`) with loadable addresses. */
async function resolveMediaRefs(text: string): Promise<string> {
  const ids = [...new Set([...text.matchAll(MEDIA_REF)].map((m) => m[1]))];
  if (!ids.length) return text;
  const urls = await Promise.all(ids.map((id) => mediaUrl(id)));
  let out = text;
  ids.forEach((id, i) => (out = out.split(`merkora-media:${id}`).join(urls[i] ?? '')));
  return out;
}

/** Big view of a slide picture; a click or Escape closes it. */
export function openLightbox(src: string, alt: string) {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', alt || 'Bild');
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  box.append(img);
  const close = () => {
    box.remove();
    window.removeEventListener('keydown', onKey, true);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
  };
  box.addEventListener('click', (e) => {
    e.stopPropagation();
    close();
  });
  window.addEventListener('keydown', onKey, true);
  document.body.append(box);
}

/** Slide pictures open big on click – without flipping the flashcard underneath. */
function zoomableSlides(root: ParentNode) {
  for (const img of Array.from(root.querySelectorAll<HTMLImageElement>('img.slide-img'))) {
    img.title = 'Zum Vergrößern klicken';
    img.onclick = (e) => {
      e.stopPropagation();
      if (img.src) openLightbox(img.src, img.alt);
    };
  }
}

/** Code blocks on cards: highlighted across supported languages – our own escaped HTML, safe to insert. */
export function highlightCode(root: ParentNode) {
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('pre.code code, pre > code'))) {
    if (el.dataset.hl) continue;
    const code = el.textContent ?? '';
    const lang = detectCodeLang(code);
    if (lang === 'plain') continue;
    el.innerHTML = highlightSyntax(code, lang);
    el.dataset.hl = '1';
  }
}

const DIAGRAM_PURIFY_CFG = {
  USE_PROFILES: { svg: true, svgFilters: true },
  FORBID_TAGS: ['script', 'foreignObject', 'iframe', 'a', 'use', 'image', 'style'],
  ADD_ATTR: ['data-part', 'data-slot', 'data-over', 'tabindex', 'role', 'aria-label'],
};

/** Strictly sanitizes rendered diagram SVG via DOMPurify while preserving Merkora's interactive data attributes. */
export function sanitizeDiagramSvg(svg: string): string {
  return DOMPurify.sanitize(svg, DIAGRAM_PURIFY_CFG);
}

/** Draws AI diagrams (stored as description) in the current colour scheme (also inside a card's shadow root). */
export function hydrateDiagrams(root: ParentNode, dark: boolean) {
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('[data-diagram]'))) {
    try {
      const d = parseDiagram(JSON.parse(el.getAttribute('data-diagram') ?? ''));
      // while learning: a covered label or step-by-step build-up (data-view is only added for showing)
      let view: DiagramView | undefined;
      try {
        view = el.dataset.view ? (JSON.parse(el.dataset.view) as DiagramView) : undefined;
      } catch {
        view = undefined;
      }
      if (d) el.innerHTML = sanitizeDiagramSvg(renderDiagram(d, PALETTES[dark ? 'dark' : 'light'], view));
    } catch {
      /* broken description: leave the card without a graphic */
    }
  }
}

/** Loads stored images/audio into elements that carry a data-media id (also inside a card's shadow root). */
export async function hydrateMedia(root: ParentNode) {
  const els = Array.from(root.querySelectorAll<HTMLElement>('[data-media]'));
  const styled = Array.from(root.querySelectorAll<HTMLElement>('[style*="merkora-media:"]'));
  await Promise.all([
    ...els.map(async (el) => {
      const id = el.getAttribute('data-media');
      if (!id) return;
      const url = await mediaUrl(id);
      if (!url) {
        if (el.tagName === 'IMG') el.classList.add('media-missing');
        return;
      }
      if (el.tagName === 'IMG') {
        const img = el as HTMLImageElement;
        img.addEventListener('error', () => img.classList.add('media-missing'), { once: true });
        img.addEventListener('load', () => fitOcclusion(img), { once: true });
        img.src = url;
      } else if (el.tagName === 'AUDIO' || el.tagName === 'VIDEO' || el.tagName === 'SOURCE') {
        (el as HTMLMediaElement).src = url;
        if (el.tagName === 'SOURCE') (el.parentElement as HTMLMediaElement | null)?.load?.();
      }
    }),
    ...styled.map(async (el) => el.setAttribute('style', await resolveMediaRefs(el.getAttribute('style') ?? ''))),
  ]);
}

/** Image occlusion masks stored in pixels: match the overlay to the picture's real size. */
function fitOcclusion(img: HTMLImageElement) {
  const svg = img.parentElement?.querySelector<SVGSVGElement>('svg.io-overlay[data-px]');
  if (svg && img.naturalWidth) svg.setAttribute('viewBox', `0 0 ${img.naturalWidth} ${img.naturalHeight}`);
}

// @font-face rules are ignored inside shadow roots, so fonts of Anki note types are declared on the page.
const fontFaces = new Set<string>();
function hoistFontFaces(css: string) {
  const faces = css.match(/@font-face\s*\{[^}]*\}/gi);
  if (!faces) return css;
  for (const f of faces) {
    if (fontFaces.has(f)) continue;
    fontFaces.add(f);
    const st = document.createElement('style');
    st.textContent = f;
    document.head.appendChild(st);
  }
  return css.replace(/@font-face\s*\{[^}]*\}/gi, '');
}

/** Base look inside an Anki card (before the note type's own CSS). */
const BASE_CSS = `
:host { display: block; }
.card { font-family: arial, sans-serif; font-size: 20px; line-height: 1.45; text-align: center; color: #1f2933; overflow-wrap: anywhere; }
img { max-width: 100%; height: auto; }
audio, video { max-width: 100%; }
table { border-collapse: collapse; margin: 0 auto; }
td, th { border: 1px solid #d5d9e0; padding: 4px 8px; }
.cloze { font-weight: 700; color: #2563eb; }
details.hint summary { cursor: pointer; color: #09817e; }
.media-missing { min-width: 60px; min-height: 40px; outline: 2px dashed #d5d9e0; }
.io-header { margin-bottom: 8px; }
.io-wrap { position: relative; display: inline-block; max-width: 100%; }
.io-wrap img { display: block; max-width: 100%; height: auto; margin: 0; }
.io-overlay { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.io-active { fill: #ff8e8e; stroke: #212121; stroke-width: 1.5px; }
.io-inactive { fill: #ffeba2; stroke: #212121; stroke-width: 1.5px; }
.io-revealed { fill: rgba(255, 142, 142, 0.12); stroke: #e5484d; stroke-width: 2.5px; }
.io-text { position: absolute; font-weight: 700; color: #000; font-size: 0.9em; }
.io-extra { margin-top: 10px; }
.card.nightMode { color: #d6e8e7; }
.nightMode .cloze { color: #8ab4ff; }
.nightMode td, .nightMode th { border-color: #2a3d3c; }
`;

type KatexApi = {
  renderToString: (tex: string, opts?: { displayMode?: boolean; throwOnError?: boolean; strict?: boolean | string }) => string;
};

let katexApi: Promise<KatexApi> | null = null;
let katexSync: KatexApi | null = null;
let katexInline: Promise<string> | null = null;

function loadKatex(): Promise<KatexApi> {
  katexApi ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([mod]) => {
    const api = (mod as unknown as { default?: KatexApi }).default ?? (mod as unknown as KatexApi);
    katexSync = api;
    return api;
  });
  return katexApi;
}

const MATH_SKIP_TAGS = new Set(['SCRIPT', 'NOSCRIPT', 'STYLE', 'TEXTAREA', 'PRE', 'CODE', 'OPTION', 'SVG']);

function insideSkippedMathHost(node: Node, stopAt: Node): boolean {
  let cur: Node | null = node.parentNode;
  while (cur && cur !== stopAt) {
    if (cur.nodeType === Node.ELEMENT_NODE) {
      const el = cur as HTMLElement;
      if (MATH_SKIP_TAGS.has(el.tagName) || el.classList.contains('katex')) return true;
    }
    cur = cur.parentNode;
  }
  return false;
}

/** Repairs stored card HTML where `<br>` tags were previously inserted inside display formulas `$$…$$` or `\[…\]`. */
function repairHtmlMath(html: string): string {
  return html.replace(/(\$\$|\\\[|\\\\\[)([\s\S]*?)(\$\$|\\\]|\\\\\])/g, (_m, open: string, body: string, close: string) =>
    `${open}${body.replace(/<br\s*\/?>/gi, '\n')}${close}`,
  );
}

async function renderMath(el: HTMLElement, shadow?: ShadowRoot) {
  const katex = await loadKatex();
  if (!el.isConnected) return;
  if (shadow && !shadow.querySelector('style[data-katex]')) {
    katexInline ??= import('katex/dist/katex.min.css?inline').then((m) => m.default as string);
    const st = document.createElement('style');
    st.setAttribute('data-katex', '');
    st.textContent = await katexInline;
    if (!shadow.querySelector('style[data-katex]')) shadow.prepend(st);
  }
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let cur: Node | null;
  while ((cur = walker.nextNode())) {
    const t = cur as Text;
    if (t.data && hasMath(t.data) && !insideSkippedMathHost(t, el)) nodes.push(t);
  }
  for (const node of nodes) {
    if (!node.parentNode) continue;
    const pieces = splitMath(repairMath(node.data));
    if (!pieces.some((p) => p.math)) continue;
    const frag = document.createDocumentFragment();
    for (const p of pieces) {
      if (!p.math) {
        frag.appendChild(document.createTextNode(p.text));
      } else {
        const span = document.createElement('span');
        span.className = p.display ? 'math-block' : 'math-inline';
        try {
          span.innerHTML = katex.renderToString(p.inner, { displayMode: p.display, throwOnError: false, strict: 'ignore' });
        } catch {
          span.textContent = p.text;
        }
        frag.appendChild(span);
      }
    }
    node.parentNode.replaceChild(frag, node);
  }
}

/**
 * Shows one side of a card: plain text, or Anki-style HTML with images, audio and formulas.
 * Imported Anki cards keep their own look: they are drawn in a shadow root with their note type's CSS.
 */
export function CardContent({ text, html, className = '', look }: { text: string; html?: boolean; className?: string; look?: CardLook }) {
  const ref = useRef<HTMLDivElement>(null);
  const clean = useMemo(() => (html ? repairHtmlMath(sanitize(text)) : ''), [text, html]);
  const styled = !!(html && look && (look.css || look.cls));
  const css = look?.css ?? '';
  const cls = look?.cls ?? 'card';
  const dark = useResolvedTheme() === 'dark';
  useEffect(() => {
    const el = ref.current;
    if (!el || !html) return;
    let cancelled = false;
    if (styled) {
      const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
      root.replaceChildren();
      const base = document.createElement('style');
      base.textContent = BASE_CSS;
      const own = document.createElement('style');
      const wrap = document.createElement('div');
      wrap.className = dark ? `${cls} nightMode night_mode` : cls;
      wrap.innerHTML = clean;
      root.append(base, own, wrap);
      if (css)
        void resolveMediaRefs(css).then((c) => {
          if (!cancelled) own.textContent = hoistFontFaces(c);
        });
      void hydrateMedia(root);
      hydrateDiagrams(root, dark);
      zoomableSlides(root);
      highlightCode(root);
      if (hasMath(clean)) void renderMath(wrap, root).catch(() => undefined);
    } else {
      el.innerHTML = clean;
      void hydrateMedia(el);
      hydrateDiagrams(el, dark);
      zoomableSlides(el);
      highlightCode(el);
      if (hasMath(clean)) void renderMath(el).catch(() => undefined);
    }
    return () => {
      cancelled = true;
    };
  }, [clean, html, styled, css, cls, dark]);
  if (!html) {
    const repaired = repairMath(text);
    const inlineMode = /\binline\b/.test(className);
    if (!inlineMode && hasMarkdownTable(repaired)) return <PlainRichBlocks text={repaired} className={className} />;
    if (/[`*_\\$]/.test(repaired)) return <PlainRichText text={repaired} className={className} />;
    return inlineMode ? <span className={`card-content plain ${className}`}>{repaired}</span> : <div className={`card-content plain ${className}`}>{repaired}</div>;
  }
  return <div ref={ref} className={`card-content rich ${styled ? 'anki-look' : ''} ${className}`} />;
}

/** One formula inside other text (e.g. Markdown explanations): raw or delimited LaTeX, typeset by KaTeX. */
export function MathSpan({ tex, display }: { tex: string; display?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inner = useMemo(() => unwrapMath(tex), [tex]);
  const syncHtml = useMemo(() => {
    if (!katexSync) return '';
    try {
      return katexSync.renderToString(inner, { displayMode: !!display, throwOnError: false, strict: 'ignore' });
    } catch {
      return '';
    }
  }, [inner, display]);
  useEffect(() => {
    const el = ref.current;
    if (!el || syncHtml) return;
    let cancelled = false;
    el.textContent = tex;
    void loadKatex()
      .then((katex) => {
        if (cancelled || !ref.current) return;
        try {
          ref.current.innerHTML = katex.renderToString(inner, { displayMode: !!display, throwOnError: false, strict: 'ignore' });
        } catch {
          ref.current.textContent = tex;
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [tex, inner, display, syncHtml]);
  if (syncHtml) return <span className={display ? 'math-block' : 'math-inline'} dangerouslySetInnerHTML={{ __html: syncHtml }} />;
  return <span ref={ref} className={display ? 'math-block' : 'math-inline'} />;
}

/** Structured, syntax-highlighted code block with language badge and line numbers for multi-line code. */
export function RichCodeBlock({ code, lang }: { code: string; lang?: string }) {
  const clean = code.replace(/^\n+|\n+$/g, '');
  const detected = detectCodeLang(clean, lang);
  const label = CODE_LANG_LABEL[detected] ?? (clean.includes('\n') ? 'Code' : '');
  const lines = clean.split('\n');
  const html = useMemo(() => highlightSyntax(clean, detected), [clean, detected]);
  return (
    <div className="rich-code" data-lang={detected}>
      {label && (
        <div className="rich-code-head">
          <span className="rich-code-lang">{label}</span>
        </div>
      )}
      <div className={`rich-code-body${lines.length >= 2 ? ' has-gutter' : ''}`}>
        {lines.length >= 2 && (
          <div className="rich-code-gutter" aria-hidden="true">
            {lines.map((_, idx) => (
              <span key={idx}>{idx + 1}</span>
            ))}
          </div>
        )}
        <pre className="rich-code-pre">
          <code dangerouslySetInnerHTML={{ __html: html }} />
        </pre>
      </div>
    </div>
  );
}

function renderRichNodes(nodes: InlineRichNode[], prefix: string, inlineMode = false): ReactNode[] {
  return nodes.map((n, k) => {
    const key = `${prefix}-${k}`;
    if (n.kind === 'text') return n.text;
    if (n.kind === 'code') return <code key={key}>{n.text}</code>;
    if (n.kind === 'codeblock')
      return inlineMode ? (
        <code key={key}>{n.text}</code>
      ) : (
        <RichCodeBlock key={key} code={n.text} lang={n.lang} />
      );
    if (n.kind === 'math') return <MathSpan key={key} tex={n.tex} display={n.display} />;
    if (n.kind === 'strong') return <strong key={key}>{renderRichNodes(n.children, key, inlineMode)}</strong>;
    return <em key={key}>{renderRichNodes(n.children, key, inlineMode)}</em>;
  });
}

function PlainRichText({ text, className }: { text: string; className: string }) {
  const nodes = useMemo(() => splitInlineRich(text), [text]);
  const inlineMode = /\binline\b/.test(className);
  return inlineMode ? (
    <span className={`card-content plain ${className}`}>{renderRichNodes(nodes, 'r', true)}</span>
  ) : (
    <div className={`card-content plain ${className}`}>{renderRichNodes(nodes, 'r', false)}</div>
  );
}

function PlainRichBlocks({ text, className }: { text: string; className: string }) {
  const chunks = useMemo(() => splitMarkdownTables(text), [text]);
  return (
    <div className={`card-content plain has-table ${className}`}>
      {chunks.map((ch, idx) =>
        ch.kind === 'text' ? (
          <div key={`t-${idx}`} className="card-text-seg">
            {renderRichNodes(splitInlineRich(ch.text), `b${idx}`, false)}
          </div>
        ) : (
          <div key={`tb-${idx}`} className="md-table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  {ch.headers.map((h, ci) => (
                    <th key={ci} style={ch.aligns[ci] !== 'left' ? { textAlign: ch.aligns[ci] } : undefined}>
                      {renderRichNodes(splitInlineRich(h), `th-${idx}-${ci}`, true)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ch.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} style={ch.aligns[ci] !== 'left' ? { textAlign: ch.aligns[ci] } : undefined}>
                        {renderRichNodes(splitInlineRich(cell), `td-${idx}-${ri}-${ci}`, true)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      )}
    </div>
  );
}
