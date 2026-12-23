/**
 * TOOL-06: A4 Cheat-Sheet Composer data collector, page-fit estimator, and standalone
 * print/PDF HTML generator (multi-column A4 with Markdown + KaTeX math support).
 */
import { cardBackText, cardFrontText, escapeHtml } from './content';
import type { CourseNote } from './courseNotes';
import { hasMath, repairMath, splitMath } from './emphasis';
import { cleanCardText } from './interference';
import { openPrintDocument } from './skillPrint';
import { collectSkillHandbook, type Skill } from './skills';
import type { Card, Deck, ScratchNote } from './store';
import { truncate } from './util';

export type CheatSheetSource = 'card' | 'skill' | 'note' | 'custom';

export type CheatSheetBlock = {
  id: string;
  title: string;
  body: string;
  source: CheatSheetSource;
  badge?: string;
  priority: number;
  /** Optional metadata for UI grouping/filtering. */
  sourceId?: string;
  sourceLabel?: string;
};

export type CollectCheatSheetOptions = {
  decks?: Deck[];
  skills?: Skill[];
  notes?: CourseNote[];
  scratchNotes?: ScratchNote[];
  deckIds?: string[];
  skillIds?: string[];
  noteIds?: string[];
  /** When true, only difficult FSRS / low-ease / lapsed / marked cards are collected. */
  problemCardsOnly?: boolean;
  /** Maximum cards collected per selected deck (default 40). */
  maxCardsPerDeck?: number;
};

export type CheatSheetLayoutOptions = {
  title?: string;
  subtitle?: string;
  columns: 2 | 3;
  fontSize: 'compact' | 'normal';
  accentBoxes: boolean;
};

export type PageEstimate = {
  pages: number;
  fillPercent: number;
  charCount: number;
  blockCount: number;
  label: string;
};

/** Determines whether a card is a difficult / problem card (FSRS or classic SRS, lapses, marked, or retest-boosted). */
export function isProblemCard(card: Card): boolean {
  if (card.suspended) return false;
  if (card.marked) return true;
  if (card.retestBoostAt) return true;
  if (card.srs.lapses >= 1) return true;
  if (card.srs.mem) {
    if (card.srs.mem.s < 5 || card.srs.mem.d >= 6.5) return true;
  } else if (card.srs.reps > 0 && card.srs.ease < 2.2) {
    return true;
  }
  return false;
}

/** Computes a priority score (higher = more urgent on an exam cheat sheet). */
export function cardCheatPriority(card: Card): number {
  let score = 20;
  score += card.srs.lapses * 22;
  if (card.marked) score += 28;
  if (card.retestBoostAt) score += 24;
  if (card.srs.mem) {
    const { s, d } = card.srs.mem;
    if (s < 1) score += 26;
    else if (s < 3) score += 18;
    else if (s < 7) score += 10;
    else if (s < 14) score += 4;
    if (d > 5) score += Math.round((d - 5) * 4);
  } else if (card.srs.reps > 0) {
    if (card.srs.ease < 2.5) score += Math.round((2.5 - card.srs.ease) * 35);
    if (card.srs.interval < 3) score += 12;
    else if (card.srs.interval < 7) score += 6;
  }
  return score;
}

function cardDifficultyBadge(card: Card, deckName: string): string {
  if (card.srs.lapses >= 3) return `Leech · ${card.srs.lapses}×`;
  if (card.marked) return '★ Markiert';
  if (card.srs.lapses > 0) return `${card.srs.lapses}× vergessen`;
  if (card.retestBoostAt) return 'Prüfungs-Fokus';
  if (card.srs.mem && card.srs.mem.s < 5) return `FSRS S=${card.srs.mem.s.toFixed(1)}d`;
  if (card.srs.reps > 0 && card.srs.ease < 2.2) return `Schwer (${card.srs.ease.toFixed(1)})`;
  return truncate(deckName, 22);
}

function extractCardSide(card: Card, side: 'front' | 'back'): string {
  const raw = side === 'front' ? card.front : card.back;
  if (!card.html) return raw.trim();
  if (typeof DOMParser !== 'undefined') {
    return (side === 'front' ? cardFrontText(card) : cardBackText(card)).trim();
  }
  return cleanCardText(raw);
}

function splitNoteSections(note: CourseNote): { title: string; body: string }[] {
  const parts: string[] = [];
  if (note.mode === 'cornell') {
    if (note.summary.trim()) parts.push(`**Kurzfassung:** ${note.summary.trim()}`);
    if (note.cues.trim()) {
      const cueLines = note.cues
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (cueLines.length) parts.push(`**Stichworte:** ${cueLines.join(' · ')}`);
    }
    if (note.body.trim()) parts.push(note.body.trim());
  } else if (note.body.trim()) {
    parts.push(note.body.trim());
  }
  const combined = parts.join('\n\n').trim();
  if (!combined) return [];

  // Split long markdown notes by `## ` headings so individual sections can be toggled on the A4 sheet.
  if (combined.length > 650 && /^##\s+/m.test(combined)) {
    const sections = combined
      .split(/(?=^##\s+)/m)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sections.length >= 2) {
      return sections.slice(0, 8).map((sec, idx) => {
        const headingMatch = /^##\s+(.+?)(?:\r?\n|$)/.exec(sec);
        if (headingMatch) {
          const rest = sec.slice(headingMatch[0].length).trim();
          return {
            title: `${note.title}: ${headingMatch[1].trim()}`,
            body: rest || headingMatch[1].trim(),
          };
        }
        return {
          title: idx === 0 ? note.title : `${note.title} (${idx + 1})`,
          body: sec,
        };
      });
    }
  }
  return [{ title: note.title || 'Kurs-Notiz', body: combined }];
}

/**
 * Collects prioritized cheat-sheet blocks from selected decks (preferring hard FSRS/lapsed/marked cards),
 * skills (stage cheat sheets + handbook takeaways/pitfalls/vocab), and course/scratch notes.
 */
export function collectCheatSheetBlocks(opts: CollectCheatSheetOptions): CheatSheetBlock[] {
  const blocks: CheatSheetBlock[] = [];
  const deckSet = opts.deckIds ? new Set(opts.deckIds) : null;
  const skillSet = opts.skillIds ? new Set(opts.skillIds) : null;
  const noteSet = opts.noteIds ? new Set(opts.noteIds) : null;
  const maxPerDeck = Math.max(1, opts.maxCardsPerDeck ?? 40);

  // 1) Decks -> Flashcards
  const decks = (opts.decks ?? []).filter((d) => !d.archived && (!deckSet || deckSet.has(d.id)));
  for (const deck of decks) {
    const activeCards = deck.cards.filter((c) => !c.suspended);
    const filtered = opts.problemCardsOnly ? activeCards.filter(isProblemCard) : activeCards;
    const ranked = filtered
      .map((card) => ({ card, priority: cardCheatPriority(card) }))
      .sort((a, b) => b.priority - a.priority || b.card.srs.lapses - a.card.srs.lapses);

    for (const { card, priority } of ranked.slice(0, maxPerDeck)) {
      const front = extractCardSide(card, 'front');
      const back = extractCardSide(card, 'back');
      if (!front && !back) continue;
      const bodyParts = [back || front];
      if (card.hint?.trim()) bodyParts.push(`*Hinweis:* ${card.hint.trim()}`);
      blocks.push({
        id: `card:${deck.id}:${card.id}`,
        title: truncate(front.replace(/\s+/g, ' '), 110) || 'Karte',
        body: bodyParts.join('\n'),
        source: 'card',
        badge: cardDifficultyBadge(card, deck.name),
        priority,
        sourceId: deck.id,
        sourceLabel: deck.name,
      });
    }
  }

  // 2) Skills -> Stage cheat sheets & collectSkillHandbook entries
  const skills = (opts.skills ?? []).filter((sk) => !skillSet || skillSet.has(sk.id));
  for (const skill of skills) {
    const entries = collectSkillHandbook(skill);
    const seenStages = new Set<string>();

    for (const entry of entries) {
      if (entry.sheet?.trim()) {
        seenStages.add(entry.stageId);
        blocks.push({
          id: `skill-sheet:${skill.id}:${entry.stageId}`,
          title: `${skill.title} – ${entry.stageName}`,
          body: entry.sheet.trim(),
          source: 'skill',
          badge: 'Stufen-Spickzettel',
          priority: 95,
          sourceId: skill.id,
          sourceLabel: skill.title,
        });
        continue;
      }

      const lines: string[] = [];
      for (const t of entry.takeaways) lines.push(`- **Merke:** ${t.trim()}`);
      for (const p of entry.pitfalls) lines.push(`- **Falle:** ${p.trim()}`);
      if (entry.vocab.length) {
        for (const v of entry.vocab.slice(0, 6)) {
          lines.push(`- **${v.term}:** ${v.meaning}`);
        }
      }
      if (entry.note?.trim()) lines.push(`> ${entry.note.trim()}`);
      if (!lines.length && entry.summary?.trim()) lines.push(entry.summary.trim());
      if (!lines.length) continue;

      const hasPitfall = entry.pitfalls.length > 0;
      blocks.push({
        id: `skill-entry:${skill.id}:${entry.stageId}:${entry.lessonId ?? entry.lessonTitle}`,
        title: entry.lessonTitle,
        body: lines.join('\n'),
        source: 'skill',
        badge: hasPitfall ? 'Merksätze & Fallen' : 'Skill-Kompakt',
        priority: hasPitfall ? 86 : 74,
        sourceId: skill.id,
        sourceLabel: skill.title,
      });
    }

    // Fallback: pick any stage.sheet that might not have been emitted
    for (const st of skill.stages) {
      if (st.sheet?.trim() && !seenStages.has(st.id)) {
        blocks.push({
          id: `skill-sheet:${skill.id}:${st.id}`,
          title: `${skill.title} – ${st.name}`,
          body: st.sheet.trim(),
          source: 'skill',
          badge: 'Stufen-Spickzettel',
          priority: 95,
          sourceId: skill.id,
          sourceLabel: skill.title,
        });
      }
    }
  }

  // 3) Course notes (`data.courseNotes`)
  const notes = (opts.notes ?? []).filter((n) => !noteSet || noteSet.has(n.id));
  for (const note of notes) {
    const sections = splitNoteSections(note);
    sections.forEach((sec, idx) => {
      blocks.push({
        id: `note:${note.id}:${idx}`,
        title: sec.title,
        body: sec.body,
        source: 'note',
        badge: note.mode === 'cornell' ? 'Cornell-Notiz' : 'Kurs-Notiz',
        priority: note.pinned ? 88 : 66,
        sourceId: note.id,
        sourceLabel: note.title || 'Notiz',
      });
    });
  }

  // 4) Optional scratchpad notes (`data.scratchNotes`)
  const scratchNotes = (opts.scratchNotes ?? []).filter((n) => !noteSet || noteSet.has(n.id));
  for (const sn of scratchNotes) {
    const body = sn.body.trim();
    if (!body) continue;
    blocks.push({
      id: `note-scratch:${sn.id}`,
      title: sn.title.trim() || 'Notizblock',
      body,
      source: 'note',
      badge: 'Notizblock',
      priority: 62,
      sourceId: sn.id,
      sourceLabel: sn.title.trim() || 'Notizblock',
    });
  }

  // Stable priority sort (highest priority first)
  return blocks
    .map((block, index) => ({ block, index }))
    .sort((a, b) => b.block.priority - a.block.priority || a.index - b.index)
    .map((x) => x.block);
}

/** Estimates how many A4 pages the selected blocks will occupy given column count & font size. */
export function estimateCheatSheetPages(
  blocks: CheatSheetBlock[],
  opts: Pick<CheatSheetLayoutOptions, 'columns' | 'fontSize'>,
): PageEstimate {
  if (!blocks.length) {
    return { pages: 0, fillPercent: 0, charCount: 0, blockCount: 0, label: 'Noch keine Blöcke aktiv' };
  }

  const capacityPerPage =
    opts.fontSize === 'compact'
      ? opts.columns === 3
        ? 5100
        : 4200
      : opts.columns === 3
        ? 3450
        : 2900;

  let weighted = 0;
  let charCount = 0;
  for (const b of blocks) {
    const titleLen = b.title.trim().length;
    const bodyLen = b.body.trim().length;
    const lineBreaks = (b.body.match(/\n/g) ?? []).length;
    charCount += titleLen + bodyLen;
    weighted += 95 + titleLen * 1.35 + bodyLen + lineBreaks * 28;
  }

  const ratio = weighted / capacityPerPage;
  const pages = Math.max(1, Math.ceil(ratio));
  const fillPercent = Math.max(1, Math.round(ratio * 100));

  const label =
    pages === 1
      ? `Passt auf 1 A4-Seite (${Math.min(100, fillPercent)}%)`
      : `Ca. ${pages} A4-Seiten`;

  return { pages, fillPercent, charCount, blockCount: blocks.length, label };
}

type MathRenderer = (tex: string, display: boolean) => string;

function renderInlineMarkdown(text: string, renderMath?: MathRenderer): string {
  const slots: string[] = [];
  const hold = (html: string) => `\u0000S${slots.push(html) - 1}\u0000`;

  // 1) Protect inline code
  const withoutCode = text.replace(/`([^`\n]+)`/g, (_, code: string) => hold(`<code>${escapeHtml(code)}</code>`));

  // 2) Render or protect math expressions
  const mathProtected = splitMath(repairMath(withoutCode))
    .map((p) => {
      if (!p.math) return p.text;
      if (renderMath) {
        try {
          const rendered = renderMath(p.inner, p.display);
          return hold(`<span class="${p.display ? 'cs-math-block' : 'cs-math-inline'}">${rendered}</span>`);
        } catch {
          // fallback below
        }
      }
      return hold(`<span class="${p.display ? 'cs-math-block' : 'cs-math-inline'} cs-math-fallback">${escapeHtml(p.inner)}</span>`);
    })
    .join('');

  // 3) Escape remaining plain text and apply light inline emphasis
  let html = escapeHtml(mathProtected)
    .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');

  // 4) Restore protected slots
  html = html.replace(/\u0000S(\d+)\u0000/g, (_, idx: string) => slots[Number(idx)] ?? '');
  return html;
}

/** Converts compact Markdown + LaTeX math into clean, safe HTML for A4 cheat-sheet printing. */
export function renderCheatSheetMarkdownToHtml(md: string, renderMath?: MathRenderer): string {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }

    const bullet = /^[-*•]\s+(.+)$/.exec(line);
    if (bullet) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${renderInlineMarkdown(bullet[1], renderMath)}</li>`);
      continue;
    }

    closeList();

    const heading = /^#{1,4}\s+(.+)$/.exec(line);
    if (heading) {
      out.push(`<div class="cs-subhead">${renderInlineMarkdown(heading[1], renderMath)}</div>`);
      continue;
    }

    const quote = /^>\s*(.+)$/.exec(line);
    if (quote) {
      out.push(`<div class="cs-callout">${renderInlineMarkdown(quote[1], renderMath)}</div>`);
      continue;
    }

    out.push(`<p>${renderInlineMarkdown(line, renderMath)}</p>`);
  }

  closeList();
  return out.join('');
}

export type KatexPrintSupport = {
  renderToString: (tex: string, opts?: { displayMode?: boolean; throwOnError?: boolean; strict?: boolean | string }) => string;
  css?: string;
};

/**
 * Generates a standalone printable A4 HTML document with `@page { size: A4; margin: 10mm; }`,
 * CSS multi-column layout (2 or 3 columns), optional accent boxes, and KaTeX math support.
 */
export function buildCheatSheetHtml(
  blocks: CheatSheetBlock[],
  opts: CheatSheetLayoutOptions,
  katex?: KatexPrintSupport,
): string {
  const title = (opts.title ?? '').trim() || 'Merkora A4-Spickzettel';
  const est = estimateCheatSheetPages(blocks, opts);
  const subtitle =
    (opts.subtitle ?? '').trim() ||
    `${blocks.length} ${blocks.length === 1 ? 'Block' : 'Blöcke'} · ${opts.columns} Spalten · ${est.label}`;

  const renderMath: MathRenderer | undefined = katex
    ? (tex, display) => katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore' })
    : undefined;

  const blocksHtml = blocks
    .map((b) => {
      const badgeHtml = b.badge ? `<span class="cs-badge">${escapeHtml(b.badge)}</span>` : '';
      const bodyHtml = renderCheatSheetMarkdownToHtml(b.body, renderMath);
      return `<article class="cs-block cs-src-${b.source}">
        <header class="cs-block-head">
          <h2>${renderInlineMarkdown(b.title, renderMath)}</h2>
          ${badgeHtml}
        </header>
        <div class="cs-block-body">${bodyHtml}</div>
      </article>`;
    })
    .join('\n');

  const fontSizePt = opts.fontSize === 'compact' ? '7.8pt' : '9.1pt';
  const lineHeight = opts.fontSize === 'compact' ? '1.28' : '1.38';
  const colGap = opts.columns === 3 ? '4.5mm' : '6mm';

  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)} – Merkora Spickzettel</title>
${katex?.css ? `<style>${katex.css}</style>` : ''}
<style>
  @page { size: A4 portrait; margin: 10mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 14px 18px 24px;
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
    font-size: ${fontSizePt};
    line-height: ${lineHeight};
    color: #162221;
    background: #f5f7f7;
    font-variant-ligatures: none;
  }
  .no-print {
    max-width: 210mm;
    margin: 0 auto 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 12px;
    background: #ffffff;
    border: 1px solid #d7e3e2;
    border-radius: 10px;
    font-size: 13px;
  }
  .no-print button {
    padding: 7px 14px;
    border-radius: 8px;
    border: 0;
    background: #09817e;
    color: #fff;
    font-weight: 700;
    cursor: pointer;
  }
  .sheet-page {
    max-width: 190mm;
    margin: 0 auto;
    background: #ffffff;
    padding: 10mm;
    border-radius: 6px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }
  .sheet-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    border-bottom: 1.5pt solid #09817e;
    padding-bottom: 3mm;
    margin-bottom: 4mm;
  }
  .sheet-header h1 {
    margin: 0;
    font-size: ${opts.fontSize === 'compact' ? '12.5pt' : '14pt'};
    color: #055654;
    letter-spacing: -0.01em;
  }
  .sheet-meta {
    margin: 0;
    font-size: 7.5pt;
    color: #526765;
    white-space: nowrap;
  }
  .sheet-cols {
    column-count: ${opts.columns};
    column-gap: ${colGap};
    column-rule: 0.4pt solid #e2eae9;
  }
  .cs-block {
    break-inside: avoid;
    page-break-inside: avoid;
    margin: 0 0 3.2mm;
    padding: ${opts.fontSize === 'compact' ? '2mm 2.4mm' : '2.4mm 3mm'};
    border-radius: 4px;
    border: 0.5pt solid #d9e4e3;
    background: #ffffff;
  }
  ${
    opts.accentBoxes
      ? `
  .cs-block.cs-src-card { border-left: 2.5pt solid #09817e; background: #f5fbfb; }
  .cs-block.cs-src-skill { border-left: 2.5pt solid #4f46e5; background: #f7f7fe; }
  .cs-block.cs-src-note { border-left: 2.5pt solid #c27803; background: #fffbf2; }
  .cs-block.cs-src-custom { border-left: 2.5pt solid #9333ea; background: #faf5ff; }
  `
      : ''
  }
  .cs-block-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 4px;
    margin-bottom: 1.2mm;
  }
  .cs-block-head h2 {
    margin: 0;
    font-size: ${opts.fontSize === 'compact' ? '8.4pt' : '9.6pt'};
    line-height: 1.25;
    color: #0f2928;
    font-weight: 700;
  }
  .cs-badge {
    flex-shrink: 0;
    font-size: 6.5pt;
    font-weight: 700;
    padding: 0.5mm 1.5mm;
    border-radius: 999px;
    background: #e6f4f3;
    color: #055654;
    white-space: nowrap;
  }
  .cs-src-skill .cs-badge { background: #e8e9fd; color: #3730a3; }
  .cs-src-note .cs-badge { background: #fef3c7; color: #92400e; }
  .cs-src-custom .cs-badge { background: #f3e8ff; color: #6b21a8; }
  .cs-block-body p { margin: 0 0 1mm; }
  .cs-block-body p:last-child { margin-bottom: 0; }
  .cs-block-body ul { margin: 0.5mm 0 1mm; padding-left: 3.6mm; }
  .cs-block-body li { margin: 0.4mm 0; }
  .cs-subhead { font-weight: 700; color: #055654; margin: 1.2mm 0 0.6mm; }
  .cs-callout {
    border-left: 1.8pt solid #09817e;
    padding-left: 2mm;
    margin: 1mm 0;
    color: #274443;
    font-style: italic;
  }
  code {
    background: #eef3f2;
    padding: 0.2mm 1mm;
    border-radius: 3px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.9em;
  }
  .cs-math-block { display: block; text-align: center; margin: 1mm 0; overflow-x: hidden; }
  .cs-math-inline .katex { font-size: 1em; }
  .cs-math-fallback { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  @media print {
    body { margin: 0; padding: 0; background: #ffffff; }
    .no-print { display: none !important; }
    .sheet-page { max-width: none; margin: 0; padding: 0; box-shadow: none; border-radius: 0; }
  }
</style>
</head>
<body>
  <div class="no-print">
    <span><strong>${escapeHtml(title)}</strong> · ${escapeHtml(subtitle)}</span>
    <button onclick="window.print()">Als PDF drucken / speichern</button>
  </div>
  <main class="sheet-page">
    <header class="sheet-header">
      <h1>${escapeHtml(title)}</h1>
      <p class="sheet-meta">${escapeHtml(subtitle)}</p>
    </header>
    <div class="sheet-cols">
      ${blocksHtml}
    </div>
  </main>
</body>
</html>`;
}

/**
 * Renders the cheat sheet with KaTeX math support (lazy-loaded) and opens the print/PDF view
 * (with automatic HTML file download fallback in Tauri / popup-blocked environments).
 */
export async function printCheatSheet(blocks: CheatSheetBlock[], opts: CheatSheetLayoutOptions): Promise<void> {
  const needsMath = blocks.some((b) => hasMath(b.title) || hasMath(b.body));
  let katexSupport: KatexPrintSupport | undefined;
  if (needsMath) {
    try {
      const [katexMod, cssMod] = await Promise.all([
        import('katex'),
        import('katex/dist/katex.min.css?inline'),
      ]);
      const api = (katexMod as unknown as { default?: KatexPrintSupport }).default ?? (katexMod as unknown as KatexPrintSupport);
      if (api?.renderToString) {
        katexSupport = {
          renderToString: api.renderToString.bind(api),
          css: (cssMod as { default?: string }).default ?? '',
        };
      }
    } catch {
      // Fallback cleanly without KaTeX if unavailable
    }
  }
  const html = buildCheatSheetHtml(blocks, opts, katexSupport);
  const slug = `${(opts.title ?? '').trim() || 'spickzettel'}-a4`;
  openPrintDocument(html, slug);
}
