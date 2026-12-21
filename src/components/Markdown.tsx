import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { repairMath, splitMath } from '../lib/emphasis';
import { splitGlossaryRuns, type GlossaryItem } from '../lib/glossary';
import { parseMarkdownTableAt } from '../lib/mdTable';
import { consumeCalloutAt, matchCalloutHeader, type CalloutKind } from '../lib/storyExplain';
import { MathSpan, RichCodeBlock } from './CardContent';

function TermTip({ term, def, example }: { term: string; def: string; example?: string }) {
  const [open, setOpen] = useState(false);
  const tipText = example ? `${def} — Bsp.: ${example}` : def;
  return (
    <span
      className={`md-term${open ? ' open' : ''}`}
      tabIndex={0}
      role="button"
      aria-label={`${term}: ${tipText}`}
      aria-expanded={open}
      data-tip={tipText}
      onClick={(e) => {
        e.stopPropagation();
        setOpen((v) => !v);
      }}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setOpen((v) => !v);
        } else if (e.key === 'Escape') {
          setOpen(false);
        }
      }}
    >
      {term}
    </span>
  );
}

const FORMULA_SYMBOL_PATTERNS: Record<string, RegExp> = {
  μ: /\\mu(?![a-zA-Z])|μ/,
  '\\mu': /\\mu(?![a-zA-Z])|μ/,
  'σ²': /\\sigma\s*\^\s*\{?2\}?|σ²/,
  '\\sigma^2': /\\sigma\s*\^\s*\{?2\}?|σ²/,
  σ: /\\sigma(?![a-zA-Z])|σ/,
  '\\sigma': /\\sigma(?![a-zA-Z])|σ/,
  'x̄': /\\(?:bar|overline)\s*\{?\s*x\s*\}?|x̄/,
  '\\bar{x}': /\\(?:bar|overline)\s*\{?\s*x\s*\}?|x̄/,
  '∑': /\\sum(?![a-zA-Z])|[∑Σ]/,
  Σ: /\\sum(?![a-zA-Z])|[∑Σ]/,
  '\\sum': /\\sum(?![a-zA-Z])|[∑Σ]/,
  π: /\\pi(?![a-zA-Z])|π/,
  '\\pi': /\\pi(?![a-zA-Z])|π/,
  λ: /\\lambda(?![a-zA-Z])|λ/,
  '\\lambda': /\\lambda(?![a-zA-Z])|λ/,
  α: /\\alpha(?![a-zA-Z])|α/,
  '\\alpha': /\\alpha(?![a-zA-Z])|α/,
  β: /\\beta(?![a-zA-Z])|β/,
  '\\beta': /\\beta(?![a-zA-Z])|β/,
  Δ: /\\Delta(?![a-zA-Z])|Δ/,
  '\\Delta': /\\Delta(?![a-zA-Z])|Δ/,
  θ: /\\theta(?![a-zA-Z])|θ/,
  '\\theta': /\\theta(?![a-zA-Z])|θ/,
  ρ: /\\rho(?![a-zA-Z])|ρ/,
  '\\rho': /\\rho(?![a-zA-Z])|ρ/,
  ω: /\\omega(?![a-zA-Z])|ω/,
  '\\omega': /\\omega(?![a-zA-Z])|ω/,
  φ: /\\(?:var)?phi(?![a-zA-Z])|[φϕ]/,
  '\\phi': /\\(?:var)?phi(?![a-zA-Z])|[φϕ]/,
  '∫': /\\int(?![a-zA-Z])|∫/,
  '\\int': /\\int(?![a-zA-Z])|∫/,
  '∞': /\\infty(?![a-zA-Z])|∞/,
  '\\infty': /\\infty(?![a-zA-Z])|∞/,
  'P(A|B)': /P\s*\(\s*A\s*(?:\||\\mid)\s*B\s*\)/,
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchFormulaSymbols(tex: string, glossary?: GlossaryItem[]): GlossaryItem[] {
  if (!tex || !glossary?.length) return [];
  const cleanTex = tex
    .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit)\s*\{[^}]*\}/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ');
  const out: GlossaryItem[] = [];
  const seen = new Set<string>();
  for (const item of glossary) {
    const rawTerm = item.term.trim();
    if (!rawTerm || seen.has(rawTerm.toLowerCase())) continue;
    let matched = false;
    const aliasRe = FORMULA_SYMBOL_PATTERNS[rawTerm];
    if (aliasRe) {
      matched = aliasRe.test(tex);
    } else if (rawTerm.startsWith('\\')) {
      matched = new RegExp(`${escapeRegExp(rawTerm)}(?![a-zA-Z])`).test(tex);
    } else if (/^[a-zA-Z]$/.test(rawTerm)) {
      matched = new RegExp(`(?<![a-zA-Z])${escapeRegExp(rawTerm)}(?![a-zA-Z])`).test(cleanTex);
    } else if (rawTerm.length <= 10 && /[²³_^{}()|μσπλαβγδΔθρωφ∑∫∞]/.test(rawTerm)) {
      const flex = escapeRegExp(rawTerm)
        .replace(/²/g, '(?:\\^\\s*\\{?2\\}?|²)')
        .replace(/³/g, '(?:\\^\\s*\\{?3\\}?|³)')
        .replace(/\\\|/g, '(?:\\||\\\\mid)');
      matched = new RegExp(flex).test(tex);
    }
    if (matched) {
      seen.add(rawTerm.toLowerCase());
      out.push(item);
      if (out.length >= 6) break;
    }
  }
  return out;
}

function FormulaXray({ tex, glossary }: { tex: string; glossary?: GlossaryItem[] }) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const items = useMemo(() => matchFormulaSymbols(tex, glossary), [tex, glossary]);
  if (!items.length) return null;
  const active = activeIdx !== null ? items[activeIdx] : null;
  return (
    <div className="md-formula-xray" role="group" aria-label="Symbol-Legende zur Formel">
      <span className="md-xray-label">Symbole:</span>
      <div className="md-xray-chips">
        {items.map((it, idx) => {
          const isOpen = activeIdx === idx;
          const tipText = it.example ? `${it.def} — Bsp.: ${it.example}` : it.def;
          return (
            <button
              key={it.term}
              type="button"
              className={`md-xray-chip${isOpen ? ' is-open' : ''}`}
              aria-expanded={isOpen}
              title={tipText}
              onClick={() => setActiveIdx((cur) => (cur === idx ? null : idx))}
            >
              <code>{it.term}</code>
            </button>
          );
        })}
      </div>
      {active && (
        <div className="md-xray-detail" role="status">
          <b>{active.term}:</b> {active.def}
          {active.example && <span className="md-xray-ex"> · Bsp.: {active.example}</span>}
        </div>
      )}
    </div>
  );
}

function renderGlossaryPlain(text: string, key: string, extraGlossary?: GlossaryItem[]): ReactNode[] {
  const runs = splitGlossaryRuns(text, extraGlossary);
  return runs.map((r, idx) =>
    r.kind === 'term' ? (
      <TermTip key={`${key}-g${idx}`} term={r.text} def={r.def} example={r.example} />
    ) : (
      <Fragment key={`${key}-t${idx}`}>{r.text}</Fragment>
    ),
  );
}

const MD_CALLOUT_ICON: Record<CalloutKind, string> = {
  merke: '📌',
  example: '💡',
  pitfall: '⚠️',
  tip: '🧠',
};

/** Tiny, safe Markdown renderer (headings, lists, callouts, bold, italics, code, formulas) – no HTML injection. */
function inline(text: string, key: string, extraGlossary?: GlossaryItem[]): ReactNode[] {
  // 1) Protect inline `code` first so `$a^2$` inside backticks stays literal code
  const tokens: ReactNode[] = [];
  const put = (node: ReactNode) => `\u0000T${tokens.push(node) - 1}\u0000`;
  const noCode = text.replace(/`([^`\n]+)`/g, (_, code: string) => put(<code key={`${key}-c${tokens.length}`}>{code}</code>));
  // 2) Protect math formulas next so _italics_ / *italics* never touch x_i, while **bold** can wrap formulas cleanly
  const pieces = splitMath(noCode);
  const tokenized = pieces
    .map((p) => (p.math ? put(<MathSpan key={`${key}-m${tokens.length}`} tex={p.inner} display={p.display} />) : p.text))
    .join('');
  return plain(tokenized, key, tokens, extraGlossary);
}

function expandTokens(text: string, tokens: ReactNode[], key: string, extraGlossary?: GlossaryItem[]): ReactNode[] {
  if (!tokens.length || !text.includes('\u0000T')) return renderGlossaryPlain(text, key, extraGlossary);
  const out: ReactNode[] = [];
  const re = /\u0000T(\d+)\u0000/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(...renderGlossaryPlain(text.slice(last, m.index), `${key}-g${m.index}`, extraGlossary));
    const node = tokens[Number(m[1])];
    if (node !== undefined) out.push(<Fragment key={`${key}-x${m.index}`}>{node}</Fragment>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(...renderGlossaryPlain(text.slice(last), `${key}-gend`, extraGlossary));
  return out;
}

function plain(text: string, key: string, tokens: ReactNode[], extraGlossary?: GlossaryItem[]): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(...expandTokens(text.slice(last, m.index), tokens, `${key}-p${i}`, extraGlossary));
    const t = m[0];
    const k = `${key}-${i++}`;
    const inner = expandTokens(t.startsWith('**') ? t.slice(2, -2) : t.slice(1, -1), tokens, `${k}-in`, extraGlossary);
    if (t.startsWith('**')) out.push(<strong key={k}>{inner}</strong>);
    else out.push(<em key={k}>{inner}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(...expandTokens(text.slice(last), tokens, `${key}-end`, extraGlossary));
  return out;
}

const MATH_BLOCK_OPEN = /^(\$\$|\\\[|\\\\\[|\\begin\{(equation\*?|align\*?|alignat\*?|gather\*?|CD)\})/;

export function Markdown({ text, extraGlossary }: { text: string; extraGlossary?: GlossaryItem[] }) {
  const lines = repairMath(text).replace(/\r/g, '').split('\n');
  const blocks: ReactNode[] = [];
  const st: { list: { ordered: boolean; items: string[] } | null } = { list: null };
  let para: string[] = [];
  let mathBlock: { end: string; lines: string[] } | null = null;
  let codeBlock: { lang: string; lines: string[] } | null = null;
  const flushPara = () => {
    if (para.length) {
      const k = `p${blocks.length}`;
      blocks.push(<p key={k}>{inline(para.join(' '), k, extraGlossary)}</p>);
      para = [];
    }
  };
  const flushList = () => {
    if (st.list) {
      const k = `l${blocks.length}`;
      const items = st.list.items.map((it, i) => <li key={i}>{inline(it, `${k}-${i}`, extraGlossary)}</li>);
      blocks.push(st.list.ordered ? <ol key={k}>{items}</ol> : <ul key={k}>{items}</ul>);
      st.list = null;
    }
  };
  for (let li = 0; li < lines.length; li++) {
    const raw = lines[li];
    const line = raw.trimEnd();
    const trimmed = line.trim();
    if (codeBlock) {
      if (trimmed.startsWith('```')) {
        blocks.push(<RichCodeBlock key={`cb${blocks.length}`} code={codeBlock.lines.join('\n')} lang={codeBlock.lang || undefined} />);
        codeBlock = null;
      } else {
        codeBlock.lines.push(line);
      }
      continue;
    }
    if (trimmed.startsWith('```')) {
      flushPara();
      flushList();
      codeBlock = { lang: trimmed.slice(3).trim(), lines: [] };
      continue;
    }
    if (mathBlock) {
      mathBlock.lines.push(line);
      if (trimmed.endsWith(mathBlock.end) || (mathBlock.end === '\\]' && trimmed.endsWith('\\\\]'))) {
        const k = `mb${blocks.length}`;
        const rawTex = mathBlock.lines.join('\n');
        blocks.push(
          <Fragment key={k}>
            <MathSpan tex={rawTex} display />
            <FormulaXray tex={rawTex} glossary={extraGlossary} />
          </Fragment>,
        );
        mathBlock = null;
      }
      continue;
    }
    const mb = MATH_BLOCK_OPEN.exec(trimmed);
    if (mb) {
      const open = mb[1];
      const end = open === '$$' ? '$$' : open.startsWith('\\begin{') ? `\\end{${mb[2]}}` : '\\]';
      const rest = trimmed.slice(open.length);
      const closesOnSameLine = rest.includes(end) || (end === '\\]' && rest.includes('\\\\]'));
      if (!closesOnSameLine) {
        flushPara();
        flushList();
        mathBlock = { end, lines: [line] };
        continue;
      }
      const closesAtEnd =
        (end === '$$' && trimmed.endsWith('$$') && trimmed.length > 4) ||
        (end === '\\]' && (trimmed.endsWith('\\]') || trimmed.endsWith('\\\\]'))) ||
        (open.startsWith('\\begin{') && trimmed.endsWith(end));
      if (closesAtEnd) {
        flushPara();
        flushList();
        const k = `mb${blocks.length}`;
        blocks.push(
          <Fragment key={k}>
            <MathSpan tex={trimmed} display />
            <FormulaXray tex={trimmed} glossary={extraGlossary} />
          </Fragment>,
        );
        continue;
      }
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    const ul = /^\s*[-*•]\s+(.*)$/.exec(line);
    const ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    const consumedCallout = !h && !ul && !ol ? consumeCalloutAt(lines, li) : null;
    const orphanCalloutHead = !consumedCallout && !h && !ul && !ol ? matchCalloutHeader(line) : null;
    const bq = !consumedCallout && !orphanCalloutHead ? /^>\s+(.*)$/.exec(trimmed) : null;
    const tbl = !h && !ul && !ol && !consumedCallout && !orphanCalloutHead && !bq ? parseMarkdownTableAt(lines, li) : null;
    if (!trimmed || orphanCalloutHead) {
      flushPara();
      flushList();
    } else if (tbl) {
      flushPara();
      flushList();
      const k = `tb${blocks.length}`;
      blocks.push(
        <div key={k} className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                {tbl.table.headers.map((hd, ci) => (
                  <th key={ci} style={tbl.table.aligns[ci] !== 'left' ? { textAlign: tbl.table.aligns[ci] } : undefined}>
                    {inline(hd, `${k}-h${ci}`, extraGlossary)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tbl.table.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={tbl.table.aligns[ci] !== 'left' ? { textAlign: tbl.table.aligns[ci] } : undefined}>
                      {inline(cell, `${k}-r${ri}c${ci}`, extraGlossary)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      li = tbl.nextIndex - 1;
    } else if (consumedCallout) {
      flushPara();
      flushList();
      const k = `c${blocks.length}`;
      const callout = consumedCallout.callout;
      blocks.push(
        <div key={k} className={`story-callout c-${callout.kind}`}>
          <b className="story-callout-label">
            {MD_CALLOUT_ICON[callout.kind]} {callout.label}
          </b>
          <p>{inline(callout.text, k, extraGlossary)}</p>
        </div>,
      );
      li = consumedCallout.nextIndex - 1;
    } else if (bq) {
      flushPara();
      flushList();
      const k = `q${blocks.length}`;
      blocks.push(
        <blockquote key={k} className="md-quote">
          {inline(bq[1], k, extraGlossary)}
        </blockquote>,
      );
    } else if (h) {
      flushPara();
      flushList();
      const k = `h${blocks.length}`;
      const lvl = Math.min(4, h[1].length + 1);
      const content = inline(h[2], k, extraGlossary);
      blocks.push(lvl <= 2 ? <h2 key={k}>{content}</h2> : lvl === 3 ? <h3 key={k}>{content}</h3> : <h4 key={k}>{content}</h4>);
    } else if (ul || ol) {
      flushPara();
      const ordered = !!ol;
      if (st.list && st.list.ordered !== ordered) flushList();
      if (!st.list) st.list = { ordered, items: [] };
      st.list.items.push((ul || ol)![1]);
    } else if (/^---+$/.test(line)) {
      flushPara();
      flushList();
      blocks.push(<hr key={`r${blocks.length}`} />);
    } else {
      flushList();
      para.push(trimmed);
    }
  }
  if (codeBlock) {
    blocks.push(<RichCodeBlock key={`cb${blocks.length}`} code={codeBlock.lines.join('\n')} lang={codeBlock.lang || undefined} />);
  }
  if (mathBlock) {
    const k = `mb${blocks.length}`;
    blocks.push(<p key={k}>{inline(mathBlock.lines.join(' '), k, extraGlossary)}</p>);
  }
  flushPara();
  flushList();
  return <div className="md">{blocks.map((b, i) => <Fragment key={i}>{b}</Fragment>)}</div>;
}

