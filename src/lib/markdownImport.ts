/**
 * Markdown, Obsidian, and Notion flashcard importer.
 * Recognizes:
 * - Obsidian single-line: `Question :: Answer`
 * - Obsidian multiline: `Question :::` followed by lines until blank line / next heading / `---`
 * - Markdown headings: `## Question` or `### Question` with paragraph/list below as Answer
 * - Notion nested bullets/toggles: `- Question` followed by indented (`  -` / `\t-` / `  `) lines as Answer
 * Preserves `$...$` / `$$...$$` LaTeX and extracts inline `#tags`.
 * Pure – tested in scripts/test-srs.mts.
 */
import type { ParsedImportCard } from './deckTools';

const TAG_RE = /(?:^|\s)#([\p{L}\p{N}_-]{2,32})(?=\s|$|[.,;!?])/gu;

function extractTagsAndClean(raw: string): { text: string; tags: string[] } {
  const tags: string[] = [];
  const text = raw
    .replace(TAG_RE, (m, tag: string) => {
      // Avoid stripping LaTeX or hex color codes like #fff / #123456
      if (/^[0-9a-fA-F]{3,6}$/.test(tag)) return m;
      if (!tags.includes(tag)) tags.push(tag);
      return m.startsWith(' ') ? ' ' : '';
    })
    .replace(/[ \t]+$/gm, '')
    .trim();
  return { text, tags };
}

export function parseMarkdownCards(rawText: string): ParsedImportCard[] {
  const cleaned = rawText.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = cleaned.split('\n');
  const out: ParsedImportCard[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed === '---' || trimmed === '***') {
      i++;
      continue;
    }

    // 1. Obsidian multiline (`Question :::` or `Question ::` at end of line)
    const multiMatch = /^(.+?)\s*:::\s*$/.exec(trimmed);
    if (multiMatch) {
      const qRaw = multiMatch[1].replace(/^(?:[-*•]|#+)\s+/, '').trim();
      const body: string[] = [];
      i++;
      let inFence = false;
      while (i < lines.length) {
        const cur = lines[i];
        const curT = cur.trim();
        if (curT.startsWith('```')) inFence = !inFence;
        if (!inFence && (curT === '' || curT === '---' || /^#{1,4}\s+/.test(curT))) break;
        body.push(cur);
        i++;
      }
      const qInfo = extractTagsAndClean(qRaw);
      const aInfo = extractTagsAndClean(body.join('\n').trim());
      if (qInfo.text && aInfo.text) {
        const tags = [...new Set([...qInfo.tags, ...aInfo.tags])];
        out.push({ front: qInfo.text, back: aInfo.text, ...(tags.length ? { tags } : {}) });
      }
      continue;
    }

    // 2. Obsidian single-line (`Question :: Answer`)
    const singleIdx = trimmed.indexOf('::');
    if (singleIdx > 0 && !trimmed.includes('{{')) {
      const left = trimmed.slice(0, singleIdx).replace(/^(?:[-*•]|\d+[.)]|#{1,4})\s+/, '').trim();
      const right = trimmed.slice(singleIdx + 2).trim();
      if (left && right) {
        const qInfo = extractTagsAndClean(left);
        const aInfo = extractTagsAndClean(right);
        if (qInfo.text && aInfo.text) {
          const tags = [...new Set([...qInfo.tags, ...aInfo.tags])];
          out.push({ front: qInfo.text, back: aInfo.text, ...(tags.length ? { tags } : {}) });
        }
        i++;
        continue;
      }
    }

    // 3. Markdown Headings (`## Question` / `### Question` / `#### Question`)
    const headMatch = /^#{2,4}\s+(.+)$/.exec(trimmed);
    if (headMatch) {
      const qRaw = headMatch[1].trim();
      const body: string[] = [];
      i++;
      let inFence = false;
      while (i < lines.length) {
        const cur = lines[i];
        const curT = cur.trim();
        if (curT.startsWith('```')) inFence = !inFence;
        if (!inFence && (/^#{1,4}\s+/.test(curT) || curT === '---')) break;
        // Stop at empty line ONLY if we already collected content and next non-empty line is another heading/toggle
        if (!inFence && curT === '' && body.length > 0) {
          const nextNonEmpty = lines.slice(i + 1).find((x) => x.trim().length > 0)?.trim() ?? '';
          if (/^#{1,4}\s+/.test(nextNonEmpty)) break;
        }
        if (curT || body.length > 0) body.push(cur);
        i++;
      }
      const qInfo = extractTagsAndClean(qRaw);
      const aInfo = extractTagsAndClean(body.join('\n').trim());
      if (qInfo.text && aInfo.text) {
        const tags = [...new Set([...qInfo.tags, ...aInfo.tags])];
        out.push({ front: qInfo.text, back: aInfo.text, ...(tags.length ? { tags } : {}) });
      }
      continue;
    }

    // 4. Notion nested toggles / bullets (`- Question` followed by indented children)
    const bulletMatch = /^(?:[-*•+]|\d+[.)])\s+(.+)$/.exec(line);
    if (bulletMatch && i + 1 < lines.length && /^(?:\s{2,}|\t)/.test(lines[i + 1])) {
      const qRaw = bulletMatch[1].replace(/^\*\*|\*\*$/g, '').trim();
      const children: string[] = [];
      i++;
      while (i < lines.length && /^(?:\s{2,}|\t)/.test(lines[i])) {
        const child = lines[i].replace(/^(?:\s{2,}|\t)/, '').replace(/^(?:[-*•+]|\d+[.)])\s+/, '- ').trimEnd();
        children.push(child);
        i++;
      }
      const qInfo = extractTagsAndClean(qRaw);
      const aInfo = extractTagsAndClean(children.join('\n').trim());
      if (qInfo.text && aInfo.text) {
        const tags = [...new Set([...qInfo.tags, ...aInfo.tags])];
        out.push({ front: qInfo.text, back: aInfo.text, ...(tags.length ? { tags } : {}) });
      }
      continue;
    }

    i++;
  }

  return out;
}
