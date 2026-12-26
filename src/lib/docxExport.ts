/**
 * Zero-extra-dependency Word (.docx) exporter built on `fflate` (`zipSync`).
 * Converts editable HTML (nested divs/sections, headings, paragraphs, bullet & numbered lists,
 * tables, blockquotes, code, bold/italic/underline/strike/sub/sup, answer colour) into a clean
 * OOXML `.docx` file that opens in Word, LibreOffice & Google Docs.
 * Uses `DOMParser` in the browser with a safe HTML5-like tree parser fallback in Node/SSR.
 * Pure – tested in scripts/test-srs.mts.
 */
import { strToU8, zipSync } from 'fflate';

const xmlEsc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const decodeEntities = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&amp;/gi, '&');

// ---------- Unified lightweight HTML AST (DOMParser in browser, safe tree parser in Node/SSR) ----------

type TextNode = { type: 'text'; value: string };
type ElementNode = { type: 'el'; tag: string; attrs: Record<string, string>; children: HtmlNode[] };
type HtmlNode = TextNode | ElementNode;

const VOID_TAGS = new Set(['br', 'hr', 'img', 'col', 'input', 'meta', 'link', 'wbr', 'area', 'base', 'embed', 'param', 'source', 'track']);
const SKIP_TAGS = new Set(['script', 'style', 'noscript', 'template', 'head']);
const KNOWN_TAGS = new Set([
  'html', 'head', 'body', 'div', 'span', 'p', 'br', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'colgroup', 'col',
  'b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'strike', 'sub', 'sup', 'mark', 'code', 'pre',
  'blockquote', 'q', 'cite', 'a', 'small', 'big', 'abbr', 'font', 'center',
  'section', 'article', 'main', 'header', 'footer', 'nav', 'aside', 'figure', 'figcaption', 'details', 'summary',
  'img', 'svg', 'script', 'style', 'noscript', 'template', 'wbr',
]);

const BLOCK_TAGS = new Set([
  'div', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption',
  'blockquote', 'pre', 'hr',
  'section', 'article', 'main', 'header', 'footer', 'nav', 'aside', 'figure', 'figcaption', 'details', 'summary', 'center',
]);

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    const key = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    attrs[key] = decodeEntities(val);
  }
  return attrs;
}

/**
 * Node/SSR fallback HTML tree parser.
 * Only treats `<tag...>` as markup when `tag` is a known HTML tag with a valid closing `>`,
 * so math inequalities like `x < 5`, `a <= b`, `x < y` are NEVER stripped.
 */
function parseHtmlFallback(html: string): ElementNode {
  const root: ElementNode = { type: 'el', tag: 'body', attrs: {}, children: [] };
  const stack: ElementNode[] = [root];
  const n = html.length;
  let pos = 0;

  const pushText = (raw: string) => {
    if (!raw) return;
    const parent = stack[stack.length - 1];
    const decoded = decodeEntities(raw);
    const prev = parent.children[parent.children.length - 1];
    if (prev && prev.type === 'text') prev.value += decoded;
    else parent.children.push({ type: 'text', value: decoded });
  };

  while (pos < n) {
    const lt = html.indexOf('<', pos);
    if (lt < 0) {
      pushText(html.slice(pos));
      break;
    }
    if (lt > pos) pushText(html.slice(pos, lt));

    // Comment <!-- ... -->
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      pos = end >= 0 ? end + 3 : n;
      continue;
    }
    // Doctype / declaration <! ... >
    if (html[lt + 1] === '!') {
      const end = html.indexOf('>', lt + 2);
      if (end >= 0) {
        pos = end + 1;
        continue;
      }
      pushText('<');
      pos = lt + 1;
      continue;
    }

    // Check closing tag </tagName>
    if (html[lt + 1] === '/') {
      const closeMatch = /^<\/([a-zA-Z][a-zA-Z0-9]*)\s*>/.exec(html.slice(lt));
      if (closeMatch && KNOWN_TAGS.has(closeMatch[1].toLowerCase())) {
        const tag = closeMatch[1].toLowerCase();
        for (let i = stack.length - 1; i > 0; i--) {
          if (stack[i].tag === tag) {
            stack.length = i;
            break;
          }
        }
        pos = lt + closeMatch[0].length;
        continue;
      }
      pushText('<');
      pos = lt + 1;
      continue;
    }

    // Check opening tag <tagName ...>
    const nameMatch = /^<([a-zA-Z][a-zA-Z0-9]*)(?=[\s/>])/.exec(html.slice(lt));
    if (!nameMatch) {
      // Not a tag (e.g. `x < 5`, `a <= b`, `x < y`) -> literal `<`
      pushText('<');
      pos = lt + 1;
      continue;
    }
    const tag = nameMatch[1].toLowerCase();
    if (!KNOWN_TAGS.has(tag)) {
      pushText('<');
      pos = lt + 1;
      continue;
    }

    // Scan for matching `>` respecting quoted attribute values and rejecting stray `<`
    let i = lt + nameMatch[0].length;
    let quote: string | null = null;
    let gt = -1;
    let invalid = false;
    while (i < n) {
      const ch = html[i];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '<') {
        invalid = true;
        break;
      } else if (ch === '>') {
        gt = i;
        break;
      }
      i++;
    }
    if (invalid || gt < 0) {
      pushText('<');
      pos = lt + 1;
      continue;
    }

    const rawInside = html.slice(lt + nameMatch[0].length, gt);
    const selfClosing = /\/\s*$/.test(rawInside) || VOID_TAGS.has(tag);
    const attrSrc = rawInside.replace(/\/\s*$/, '').trim();

    // Skip raw text content of <script>/<style>
    if (SKIP_TAGS.has(tag) && !selfClosing) {
      const closeRe = new RegExp(`</${tag}\\s*>`, 'i');
      const rest = html.slice(gt + 1);
      const cm = closeRe.exec(rest);
      pos = cm ? gt + 1 + cm.index + cm[0].length : n;
      continue;
    }

    // Implicit closing for common HTML5 nesting rules
    const top = stack[stack.length - 1];
    if (tag === 'li' && top.tag === 'li') stack.pop();
    else if ((tag === 'td' || tag === 'th') && (top.tag === 'td' || top.tag === 'th')) stack.pop();
    else if (tag === 'tr') {
      while (stack.length > 1 && (stack[stack.length - 1].tag === 'td' || stack[stack.length - 1].tag === 'th' || stack[stack.length - 1].tag === 'tr')) {
        stack.pop();
      }
    } else if (BLOCK_TAGS.has(tag) && top.tag === 'p') {
      stack.pop();
    }

    const node: ElementNode = { type: 'el', tag, attrs: parseAttrs(attrSrc), children: [] };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
    pos = gt + 1;
  }

  return root;
}

function domToHtmlNode(node: Node): HtmlNode | null {
  if (node.nodeType === 3) {
    return { type: 'text', value: node.nodeValue ?? '' };
  }
  if (node.nodeType !== 1) return null;
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (SKIP_TAGS.has(tag)) return null;
  const attrs: Record<string, string> = {};
  for (let i = 0; i < el.attributes.length; i++) {
    const a = el.attributes[i];
    attrs[a.name.toLowerCase()] = a.value;
  }
  const children: HtmlNode[] = [];
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = domToHtmlNode(el.childNodes[i]);
    if (child) children.push(child);
  }
  return { type: 'el', tag, attrs, children };
}

function parseHtmlToTree(html: string): ElementNode {
  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const root = domToHtmlNode(doc.body);
      if (root && root.type === 'el') return root;
    } catch {
      /* fallback below */
    }
  }
  return parseHtmlFallback(html);
}

// ---------- OOXML serialization from unified HtmlNode tree ----------

type RunStyle = {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  code?: boolean;
  vert?: 'superscript' | 'subscript';
  color?: string;
};

type ListCtx = {
  numId: number;
  level: number;
};

type BuildCtx = {
  nextOrderedNumId: number;
  orderedNumIds: number[];
};

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `${clamp(r)}${clamp(g)}${clamp(b)}`.toUpperCase();
}

/** Extracts 6-digit hex color from inline style, class (`hw-ans`), or `<font color>`. */
function colorFromAttrs(attrs: Record<string, string>): string | undefined {
  if (attrs.class && /\bhw-ans\b/i.test(attrs.class)) return '0F6CBD';
  const style = attrs.style ?? '';
  const hex6 = style.match(/(?:^|;)\s*color\s*:\s*#([0-9a-f]{6})\b/i);
  if (hex6) return hex6[1].toUpperCase();
  const hex3 = style.match(/(?:^|;)\s*color\s*:\s*#([0-9a-f]{3})\b/i);
  if (hex3) return hex3[1].split('').map((c) => c + c).join('').toUpperCase();
  const rgb = style.match(/(?:^|;)\s*color\s*:\s*rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
  if (rgb) return rgbToHex(Number(rgb[1]), Number(rgb[2]), Number(rgb[3]));
  if (attrs.color && /^#[0-9a-f]{6}$/i.test(attrs.color.trim())) return attrs.color.trim().slice(1).toUpperCase();
  return undefined;
}

function runXml(text: string, st: RunStyle): string {
  if (!text) return '';
  const rpr: string[] = [];
  if (st.bold) rpr.push('<w:b/>');
  if (st.italic) rpr.push('<w:i/>');
  if (st.underline) rpr.push('<w:u w:val="single"/>');
  if (st.strike) rpr.push('<w:strike/>');
  if (st.code) rpr.push('<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>');
  if (st.vert) rpr.push(`<w:vertAlign w:val="${st.vert}"/>`);
  if (st.color) rpr.push(`<w:color w:val="${st.color}"/>`);
  const rprTag = rpr.length ? `<w:rPr>${rpr.join('')}</w:rPr>` : '';
  const lines = text.split('\n');
  const inner = lines
    .map((ln, idx) => `${idx > 0 ? '<w:br/>' : ''}<w:t xml:space="preserve">${xmlEsc(ln)}</w:t>`)
    .join('');
  return `<w:r>${rprTag}${inner}</w:r>`;
}

function deriveStyle(el: ElementNode, cur: RunStyle): RunStyle {
  const next: RunStyle = { ...cur };
  const t = el.tag;
  if (t === 'b' || t === 'strong' || t === 'th') next.bold = true;
  else if (t === 'i' || t === 'em' || t === 'cite') next.italic = true;
  else if (t === 'u' || t === 'ins') next.underline = true;
  else if (t === 's' || t === 'del' || t === 'strike') next.strike = true;
  else if (t === 'sup') next.vert = 'superscript';
  else if (t === 'sub') next.vert = 'subscript';
  else if (t === 'code') next.code = true;
  else if (t === 'a') {
    next.underline = true;
    next.color = next.color ?? '09817E';
  }
  const styleAttr = el.attrs.style ?? '';
  if (/font-weight\s*:\s*(?:bold|[6-9]00)/i.test(styleAttr)) next.bold = true;
  if (/font-style\s*:\s*italic/i.test(styleAttr)) next.italic = true;
  if (/text-decoration[^;]*underline/i.test(styleAttr)) next.underline = true;
  if (/text-decoration[^;]*line-through/i.test(styleAttr)) next.strike = true;
  const col = colorFromAttrs(el.attrs);
  if (col) next.color = col;
  return next;
}

function inlineNodesToRuns(nodes: HtmlNode[], style: RunStyle, preserveWs = false): string {
  const out: string[] = [];
  for (const node of nodes) {
    if (node.type === 'text') {
      const txt = preserveWs ? node.value.replace(/\r\n?/g, '\n') : node.value.replace(/[\r\n\t]+/g, ' ');
      if (txt) out.push(runXml(txt, style));
    } else if (node.tag === 'br') {
      out.push('<w:r><w:br/></w:r>');
    } else if (node.tag === 'img') {
      const alt = node.attrs.alt?.trim();
      if (alt) out.push(runXml(`[${alt}]`, { ...style, italic: true }));
    } else if (!SKIP_TAGS.has(node.tag)) {
      const next = deriveStyle(node, style);
      out.push(inlineNodesToRuns(node.children, next, preserveWs || node.tag === 'pre'));
    }
  }
  return out.join('');
}

function makeParagraphXml(
  runsXml: string,
  opts?: { heading?: number; list?: ListCtx; quote?: boolean },
): string {
  const ppr: string[] = [];
  if (opts?.heading) {
    ppr.push(`<w:pStyle w:val="Heading${Math.min(3, Math.max(1, opts.heading))}"/>`);
  }
  if (opts?.list) {
    const ilvl = Math.max(0, Math.min(3, opts.list.level));
    ppr.push(`<w:numPr><w:ilvl w:val="${ilvl}"/><w:numId w:val="${opts.list.numId}"/></w:numPr>`);
  }
  if (opts?.quote) {
    ppr.push('<w:ind w:left="480"/><w:pBdr><w:left w:val="single" w:sz="12" w:space="8" w:color="09817E"/></w:pBdr>');
  }
  const pprTag = ppr.length ? `<w:pPr>${ppr.join('')}</w:pPr>` : '';
  return `<w:p>${pprTag}${runsXml}</w:p>`;
}

function hasBlockChild(nodes: HtmlNode[]): boolean {
  return nodes.some((n) => n.type === 'el' && BLOCK_TAGS.has(n.tag));
}

function hasVisibleInline(nodes: HtmlNode[]): boolean {
  for (const n of nodes) {
    if (n.type === 'text' && n.value.trim().length > 0) return true;
    if (n.type === 'el') {
      if (n.tag === 'br' || (n.tag === 'img' && n.attrs.alt?.trim())) return true;
      if (!SKIP_TAGS.has(n.tag) && hasVisibleInline(n.children)) return true;
    }
  }
  return false;
}

function collectTableRows(node: ElementNode): ElementNode[] {
  const rows: ElementNode[] = [];
  for (const ch of node.children) {
    if (ch.type !== 'el') continue;
    if (ch.tag === 'tr') rows.push(ch);
    else if (ch.tag === 'thead' || ch.tag === 'tbody' || ch.tag === 'tfoot') {
      rows.push(...collectTableRows(ch));
    }
  }
  return rows;
}

function tableToXml(table: ElementNode, ctx: BuildCtx): string {
  const trNodes = collectTableRows(table);
  const rowsXml: string[] = [];
  for (const tr of trNodes) {
    const cellsXml: string[] = [];
    for (const ch of tr.children) {
      if (ch.type !== 'el' || (ch.tag !== 'td' && ch.tag !== 'th')) continue;
      const baseStyle: RunStyle = ch.tag === 'th' ? { bold: true } : {};
      const cellBlocks = nodesToBlocksXml(ch.children, ctx, { baseStyle });
      // OOXML requires every <w:tc> to end with a <w:p>
      const content = cellBlocks || '<w:p/>';
      const safeContent = content.endsWith('</w:p>') ? content : `${content}<w:p/>`;
      const shading = ch.tag === 'th' ? '<w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="EEF7F7"/></w:tcPr>' : '';
      cellsXml.push(`<w:tc>${shading}${safeContent}</w:tc>`);
    }
    if (cellsXml.length) rowsXml.push(`<w:tr>${cellsXml.join('')}</w:tr>`);
  }
  if (!rowsXml.length) return '';
  return (
    `<w:tbl><w:tblPr><w:tblBorders>` +
    `<w:top w:val="single" w:sz="4" w:color="CCCCCC"/><w:bottom w:val="single" w:sz="4" w:color="CCCCCC"/>` +
    `<w:left w:val="single" w:sz="4" w:color="CCCCCC"/><w:right w:val="single" w:sz="4" w:color="CCCCCC"/>` +
    `<w:insideH w:val="single" w:sz="4" w:color="E2E8F0"/><w:insideV w:val="single" w:sz="4" w:color="E2E8F0"/>` +
    `</w:tblBorders></w:tblPr>${rowsXml.join('')}</w:tbl>`
  );
}

function listToXml(listEl: ElementNode, ctx: BuildCtx, depth: number, baseStyle: RunStyle, quote?: boolean): string {
  let numId = 1; // bullet
  if (listEl.tag === 'ol') {
    numId = ctx.nextOrderedNumId++;
    ctx.orderedNumIds.push(numId);
  }
  const out: string[] = [];
  for (const ch of listEl.children) {
    if (ch.type !== 'el') continue;
    if (ch.tag === 'ul' || ch.tag === 'ol') {
      out.push(listToXml(ch, ctx, depth + 1, baseStyle, quote));
      continue;
    }
    if (ch.tag !== 'li') continue;
    const liStyle = deriveStyle(ch, baseStyle);
    const listCtx: ListCtx = { numId, level: depth };
    let usedListMarker = false;
    let inlineBuf: HtmlNode[] = [];

    const flushInline = () => {
      if (!inlineBuf.length) return;
      if (hasVisibleInline(inlineBuf)) {
        const runs = inlineNodesToRuns(inlineBuf, liStyle);
        out.push(makeParagraphXml(runs, { list: usedListMarker ? undefined : listCtx, quote }));
        usedListMarker = true;
      }
      inlineBuf = [];
    };

    for (const sub of ch.children) {
      if (sub.type === 'el' && BLOCK_TAGS.has(sub.tag)) {
        flushInline();
        if (sub.tag === 'ul' || sub.tag === 'ol') {
          out.push(listToXml(sub, ctx, depth + 1, liStyle, quote));
        } else if (sub.tag === 'p' && !usedListMarker && !hasBlockChild(sub.children)) {
          const runs = inlineNodesToRuns(sub.children, deriveStyle(sub, liStyle));
          out.push(makeParagraphXml(runs, { list: listCtx, quote }));
          usedListMarker = true;
        } else {
          out.push(elementToBlocksXml(sub, ctx, { baseStyle: liStyle, listDepth: depth + 1, quote }));
        }
      } else {
        inlineBuf.push(sub);
      }
    }
    flushInline();
    if (!usedListMarker) {
      out.push(makeParagraphXml('', { list: listCtx, quote }));
    }
  }
  return out.join('');
}

function elementToBlocksXml(
  el: ElementNode,
  ctx: BuildCtx,
  opts: { baseStyle?: RunStyle; listDepth?: number; quote?: boolean } = {},
): string {
  const tag = el.tag;
  if (SKIP_TAGS.has(tag)) return '';
  const style = deriveStyle(el, opts.baseStyle ?? {});
  const depth = opts.listDepth ?? 0;

  if (tag === 'table') return tableToXml(el, ctx);
  if (tag === 'ul' || tag === 'ol') return listToXml(el, ctx, depth, style, opts.quote);
  if (tag === 'hr') {
    return '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="CBD5E1"/></w:pBdr></w:pPr></w:p>';
  }
  if (/^h[1-6]$/.test(tag)) {
    const runs = inlineNodesToRuns(el.children, style);
    return makeParagraphXml(runs, { heading: Number(tag[1]) || 1, quote: opts.quote });
  }
  if (tag === 'pre') {
    const runs = inlineNodesToRuns(el.children, { ...style, code: true }, true);
    return makeParagraphXml(runs, { quote: opts.quote });
  }
  if (tag === 'blockquote') {
    return nodesToBlocksXml(el.children, ctx, { baseStyle: { ...style, italic: true }, listDepth: depth, quote: true });
  }
  if (tag === 'li') {
    const runs = inlineNodesToRuns(el.children, style);
    return makeParagraphXml(runs, { list: { numId: 1, level: depth }, quote: opts.quote });
  }
  if (tag === 'p' || tag === 'dt' || tag === 'dd' || tag === 'caption') {
    if (hasBlockChild(el.children)) {
      return nodesToBlocksXml(el.children, ctx, { baseStyle: style, listDepth: depth, quote: opts.quote });
    }
    const runs = inlineNodesToRuns(el.children, style);
    return makeParagraphXml(runs, { quote: opts.quote });
  }
  // Container blocks (`div`, `section`, `article`, `main`, etc.): recurse so nested <p>/<table>/<ul>/<ol> stay structured!
  if (hasBlockChild(el.children)) {
    return nodesToBlocksXml(el.children, ctx, { baseStyle: style, listDepth: depth, quote: opts.quote });
  }
  const runs = inlineNodesToRuns(el.children, style);
  return runs ? makeParagraphXml(runs, { quote: opts.quote }) : '';
}

function nodesToBlocksXml(
  nodes: HtmlNode[],
  ctx: BuildCtx,
  opts: { baseStyle?: RunStyle; listDepth?: number; quote?: boolean } = {},
): string {
  const out: string[] = [];
  let inlineBuf: HtmlNode[] = [];
  const style = opts.baseStyle ?? {};

  const flushInline = () => {
    if (!inlineBuf.length) return;
    if (hasVisibleInline(inlineBuf)) {
      const runs = inlineNodesToRuns(inlineBuf, style);
      if (runs) out.push(makeParagraphXml(runs, { quote: opts.quote }));
    }
    inlineBuf = [];
  };

  for (const node of nodes) {
    if (node.type === 'el' && BLOCK_TAGS.has(node.tag)) {
      flushInline();
      const xml = elementToBlocksXml(node, ctx, opts);
      if (xml) out.push(xml);
    } else {
      inlineBuf.push(node);
    }
  }
  flushInline();
  return out.join('');
}

function hasAnyKnownTag(s: string): boolean {
  const re = /<\/?([a-zA-Z][a-zA-Z0-9]*)(?=[\s/>])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (KNOWN_TAGS.has(m[1].toLowerCase())) return true;
  }
  return false;
}

/** Converts HTML (or plain text) into OOXML body elements (`<w:p>`, `<w:tbl>`) and tracks numbering definitions. */
function htmlToBodyXml(html: string): { bodyXml: string; orderedNumIds: number[] } {
  const trimmed = html.trim();
  if (!trimmed) return { bodyXml: '<w:p/>', orderedNumIds: [] };

  // Plain text without any HTML tags: split on newlines and preserve inequalities like `x < 5` verbatim
  if (!hasAnyKnownTag(trimmed)) {
    const bodyXml = trimmed
      .split(/\r?\n/)
      .map((line) => makeParagraphXml(runXml(line, {})))
      .join('');
    return { bodyXml: bodyXml || '<w:p/>', orderedNumIds: [] };
  }

  const root = parseHtmlToTree(trimmed);
  const ctx: BuildCtx = { nextOrderedNumId: 2, orderedNumIds: [] };
  const bodyXml = nodesToBlocksXml(root.children, ctx);
  return { bodyXml: bodyXml || '<w:p/>', orderedNumIds: ctx.orderedNumIds };
}

function buildNumberingXml(orderedNumIds: number[]): string {
  const bulletLevels = [0, 1, 2, 3]
    .map((lvl) => {
      const glyph = lvl % 2 === 0 ? '•' : '◦';
      const left = 720 * (lvl + 1);
      return (
        `<w:lvl w:ilvl="${lvl}"><w:start w:val="1"/><w:numFmt w:val="bullet"/>` +
        `<w:lvlText w:val="${glyph}"/><w:lvlJc w:val="left"/>` +
        `<w:pPr><w:ind w:left="${left}" w:hanging="360"/></w:pPr></w:lvl>`
      );
    })
    .join('');

  const decimalLevels = [0, 1, 2, 3]
    .map((lvl) => {
      const fmt = lvl === 1 ? 'lowerLetter' : lvl === 2 ? 'lowerRoman' : 'decimal';
      const left = 720 * (lvl + 1);
      return (
        `<w:lvl w:ilvl="${lvl}"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/>` +
        `<w:lvlText w:val="%${lvl + 1}."/><w:lvlJc w:val="left"/>` +
        `<w:pPr><w:ind w:left="${left}" w:hanging="360"/></w:pPr></w:lvl>`
      );
    })
    .join('');

  const orderedNums = orderedNumIds
    .map(
      (id) =>
        `<w:num w:numId="${id}"><w:abstractNumId w:val="1"/>` +
        `<w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`,
    )
    .join('');

  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:abstractNum w:abstractNumId="0">${bulletLevels}</w:abstractNum>` +
    `<w:abstractNum w:abstractNumId="1">${decimalLevels}</w:abstractNum>` +
    `<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>` +
    `${orderedNums}` +
    `</w:numbering>`
  );
}

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
</Types>`;

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

const DOC_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
</Relationships>`;

const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="32"/><w:color w:val="09817E"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="0F2928"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style>
</w:styles>`;

/** Builds a standards-compliant `.docx` file from editable HTML content. */
export function buildDocxBytes(title: string, html: string): Uint8Array {
  const { bodyXml, orderedNumIds } = htmlToBodyXml(html);
  const titleBlock = title.trim() && !/<h1\b/i.test(html) ? makeParagraphXml(runXml(title.trim(), {}), { heading: 1 }) : '';
  const docXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:body>${titleBlock}${bodyXml}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body>` +
    `</w:document>`;

  return zipSync({
    '[Content_Types].xml': strToU8(CONTENT_TYPES),
    '_rels/.rels': strToU8(ROOT_RELS),
    'word/_rels/document.xml.rels': strToU8(DOC_RELS),
    'word/styles.xml': strToU8(STYLES_XML),
    'word/numbering.xml': strToU8(buildNumberingXml(orderedNumIds)),
    'word/document.xml': strToU8(docXml),
  });
}
