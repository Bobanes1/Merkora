/**
 * Zero-extra-dependency Word (.docx) exporter built on `fflate` (`zipSync`).
 * Converts editable HTML (headings, paragraphs, lists, tables, bold/italic/underline, answer colour)
 * into a clean OOXML `.docx` file that opens in Word, LibreOffice & Google Docs.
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
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, '&');

type RunStyle = { bold?: boolean; italic?: boolean; underline?: boolean; color?: string };

function runXml(text: string, st: RunStyle): string {
  const clean = decodeEntities(text);
  if (!clean) return '';
  const rpr: string[] = [];
  if (st.bold) rpr.push('<w:b/>');
  if (st.italic) rpr.push('<w:i/>');
  if (st.underline) rpr.push('<w:u w:val="single"/>');
  if (st.color) rpr.push(`<w:color w:val="${st.color}"/>`);
  const rprTag = rpr.length ? `<w:rPr>${rpr.join('')}</w:rPr>` : '';
  const lines = clean.split('\n');
  const inner = lines
    .map((ln, idx) => `${idx > 0 ? '<w:br/>' : ''}<w:t xml:space="preserve">${xmlEsc(ln)}</w:t>`)
    .join('');
  return `<w:r>${rprTag}${inner}</w:r>`;
}

/** Extracts hex color from an inline style attribute or data-answer class. */
function colorFromTag(attrs: string): string | undefined {
  if (/hw-ans/i.test(attrs)) return '0F6CBD';
  const m = attrs.match(/color\s*:\s*#([0-9a-f]{6})/i);
  return m ? m[1].toUpperCase() : undefined;
}

/** Converts inline HTML inside a paragraph/heading/cell into Word `<w:r>` runs. */
function inlineHtmlToRuns(html: string): string {
  const normalized = html.replace(/<br\s*\/?>/gi, '\n');
  const stack: RunStyle[] = [{}];
  const out: string[] = [];
  const tokenRe = /(<\/?[a-z0-9]+(?:\s[^>]*)?>)|([^<]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(normalized))) {
    const [, tag, text] = m;
    if (text) {
      out.push(runXml(text, stack[stack.length - 1]));
      continue;
    }
    if (!tag) continue;
    const close = tag.startsWith('</');
    const nameMatch = tag.match(/^<\/?([a-z0-9]+)/i);
    const name = (nameMatch?.[1] ?? '').toLowerCase();
    if (close) {
      if (stack.length > 1) stack.pop();
    } else if (!tag.endsWith('/>')) {
      const cur = stack[stack.length - 1];
      const next: RunStyle = { ...cur };
      if (name === 'b' || name === 'strong') next.bold = true;
      else if (name === 'i' || name === 'em') next.italic = true;
      else if (name === 'u') next.underline = true;
      else if (name === 'span' || name === 'mark') {
        const col = colorFromTag(tag);
        if (col) next.color = col;
      }
      stack.push(next);
    }
  }
  return out.join('');
}

function paragraphXml(innerHtml: string, opts?: { heading?: number; bullet?: boolean }): string {
  const runs = inlineHtmlToRuns(innerHtml);
  if (!runs) return '<w:p/>';
  const ppr: string[] = [];
  if (opts?.heading) {
    ppr.push(`<w:pStyle w:val="Heading${Math.min(3, Math.max(1, opts.heading))}"/>`);
  }
  const prefix = opts?.bullet ? runXml('•  ', {}) : '';
  const pprTag = ppr.length ? `<w:pPr>${ppr.join('')}</w:pPr>` : '';
  return `<w:p>${pprTag}${prefix}${runs}</w:p>`;
}

/** Converts simple block HTML into OOXML body elements (`<w:p>`, `<w:tbl>`). */
function htmlToBodyXml(html: string): string {
  const clean = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .trim();
  if (!clean) return '<w:p/>';

  // If plain text without block tags, split on newlines
  if (!/<(?:h[1-6]|p|div|li|table|ul|ol)\b/i.test(clean)) {
    return clean
      .split(/\r?\n/)
      .map((line) => paragraphXml(xmlEsc(line)))
      .join('');
  }

  const out: string[] = [];
  const blockRe = /<(h[1-6]|p|div|li|table)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  let matched = false;
  while ((match = blockRe.exec(clean))) {
    matched = true;
    const tag = match[1].toLowerCase();
    const inner = match[2];
    if (tag === 'table') {
      const rows: string[] = [];
      for (const tr of inner.match(/<tr(?:\s[^>]*)?>[\s\S]*?<\/tr>/gi) ?? []) {
        const cells = (tr.match(/<t[dh](?:\s[^>]*)?>([\s\S]*?)<\/t[dh]>/gi) ?? []).map((cell) => {
          const cellInner = cell.replace(/^<t[dh][^>]*>|<\/t[dh]>$/gi, '');
          return `<w:tc>${paragraphXml(cellInner)}</w:tc>`;
        });
        if (cells.length) rows.push(`<w:tr>${cells.join('')}</w:tr>`);
      }
      if (rows.length) {
        out.push(
          `<w:tbl><w:tblPr><w:tblBorders>` +
            `<w:top w:val="single" w:sz="4" w:color="CCCCCC"/><w:bottom w:val="single" w:sz="4" w:color="CCCCCC"/>` +
            `<w:left w:val="single" w:sz="4" w:color="CCCCCC"/><w:right w:val="single" w:sz="4" w:color="CCCCCC"/>` +
            `<w:insideH w:val="single" w:sz="4" w:color="E2E8F0"/><w:insideV w:val="single" w:sz="4" w:color="E2E8F0"/>` +
            `</w:tblBorders></w:tblPr>${rows.join('')}</w:tbl>`,
        );
      }
    } else if (tag.startsWith('h')) {
      out.push(paragraphXml(inner, { heading: Number(tag[1]) || 1 }));
    } else if (tag === 'li') {
      out.push(paragraphXml(inner, { bullet: true }));
    } else {
      out.push(paragraphXml(inner));
    }
  }
  if (!matched) return paragraphXml(clean);
  return out.join('');
}

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

const DOC_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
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
  const body = htmlToBodyXml(html);
  const titleBlock = title.trim() && !/<h1\b/i.test(html) ? paragraphXml(xmlEsc(title.trim()), { heading: 1 }) : '';
  const docXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:body>${titleBlock}${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body>` +
    `</w:document>`;

  return zipSync({
    '[Content_Types].xml': strToU8(CONTENT_TYPES),
    '_rels/.rels': strToU8(ROOT_RELS),
    'word/_rels/document.xml.rels': strToU8(DOC_RELS),
    'word/styles.xml': strToU8(STYLES_XML),
    'word/document.xml': strToU8(docXml),
  });
}
