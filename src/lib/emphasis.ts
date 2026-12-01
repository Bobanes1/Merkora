/**
 * Key words in AI cards: the AI marks them with **…**, Merkora stores them in bold.
 * Pure – tested in scripts/test-srs.mts.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Has the text at least one complete **…** mark? */
export const hasEmphasis = (s: string) => /\*\*[^*\n]+?\*\*/.test(s);

/** Text without the ** marks (when bold words are switched off). */
export const stripEmphasis = (s: string) => s.replace(/\*\*([^*\n]+?)\*\*/g, '$1');

/** Known multi-letter LaTeX commands where a doubled backslash (\\frac, \\sum …) is always a double-escape error, never a matrix row break. */
const DOUBLE_ESC_CMD =
  /\\\\(?=(?:frac|dfrac|tfrac|sqrt|sum|prod|int|iint|iiint|oint|lim|limsup|liminf|bar|hat|vec|tilde|dot|ddot|text|textbf|textit|textrm|mathrm|mathbf|mathit|mathbb|mathcal|mathfrak|mathsf|mathtt|operatorname|left|right|big|Big|bigg|Bigg|cdot|cdots|ldots|vdots|ddots|dots|times|div|pm|mp|leq|le|geq|ge|neq|ne|approx|equiv|sim|simeq|cong|propto|infty|partial|nabla|binom|overline|underline|overbrace|underbrace|quad|qquad|Rightarrow|Leftarrow|Leftrightarrow|rightarrow|leftarrow|leftrightarrow|longrightarrow|longleftarrow|mapsto|to|implies|iff|in|notin|subset|subseteq|supset|supseteq|cup|cap|setminus|emptyset|varnothing|forall|exists|nexists|land|lor|lnot|neg|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|sinh|cosh|tanh|log|ln|lg|exp|det|dim|ker|deg|gcd|min|max|sup|inf|arg|mod|pmod|bmod|begin|end|alpha|beta|gamma|delta|epsilon|varepsilon|zeta|eta|theta|vartheta|iota|kappa|lambda|mu|nu|xi|pi|varpi|rho|varrho|sigma|varsigma|tau|upsilon|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Upsilon|Phi|Psi|Omega|circ|angle|perp|parallel|triangle|square|star|dagger|ce|pu|color|textcolor|boxed|cancel|phantom|stackrel|overset|underset|substack|limits|nolimits|not)\b)/g;

/** \n inside JSON that was actually a LaTeX \n... command (\neq, \nabla, \nu, \notin, \neg …), not a real line break. */
const JSON_N_CMD =
  /\n(?=(?:eq|e\b|abla|u\b|otin|i\b|eg|less|gtr|leq|geq|ot\b|atural|warrow|earrow|ormalsize|ewline|obreak|onumber|otag|mid|parallel|sim|cong|approx|exists|subseteq|olimit)\b)/g;

/** \t inside JSON that was actually a LaTeX \t... command (\theta, \times, \text, \tau, \to, \tan …). */
const JSON_T_CMD =
  /\t(?=(?:heta|imes|ext|au|o\b|riangle|ilde|frac|an|anh|op\b|herefore|extstyle|hick|hin|iny|ag|wohead)\b)/gi;

/** Repairs broken backslashes inside a single formula body (JSON control chars + double-escaped commands). */
function fixFormulaBody(body: string, doubleEscaped = false): string {
  let out = body
    .replace(/\x0c/g, '\\f')
    .replace(/\x08/g, '\\b')
    .replace(JSON_T_CMD, '\\t')
    .replace(/(?<=[^\n\s])\t(?=[a-z])/gi, '\\t')
    .replace(/\r(?!\n)(?=[a-z])/gi, '\\r')
    .replace(JSON_N_CMD, '\\n');
  if (doubleEscaped) {
    // Preserve intentional row breaks (\\\\ -> \\) while un-doubling \\cmd, \\{, \\}, \\_, \\^, \\ , \\,, \\;
    out = out
      .replace(/\\\\\\\\/g, '\u0000ROW\u0000')
      .replace(/\\\\(?=[A-Za-z{}_^|,;! ])/g, '\\')
      .replace(/\u0000ROW\u0000/g, '\\\\');
  }
  return out.replace(DOUBLE_ESC_CMD, '\\');
}

/** True if the inner text of a single-dollar `$...$` looks like real math rather than a currency span (`$10 und $20`). */
function isValidInlineDollar(inner: string): boolean {
  if (!inner || /^\s|\s$/.test(inner) || inner.includes('\n')) return false;
  // Unescaped trailing backslash would have escaped the closing `$`
  let bs = 0;
  for (let i = inner.length - 1; i >= 0 && inner[i] === '\\'; i--) bs++;
  if (bs % 2 === 1) return false;
  // Currency guard: strings starting with a digit must look genuinely mathematical, not prose prices like "10 bis 20 Euro"
  if (/^\d/.test(inner)) {
    const hasMathCue = /[\\^_=+*<>/{}]|\d[A-Za-z]|[A-Za-z]\d|-\s*[A-Za-z0-9\\(]/.test(inner);
    if (!hasMathCue) return false;
  }
  return true;
}

const ENV_RE = /^\\begin\{(equation\*?|align\*?|alignat\*?|gather\*?|CD)\}/;

/** A piece of explanation text: plain text, or a formula with its delimiters + clean inner LaTeX (shown with KaTeX). */
export type MathPiece =
  | { math: false; text: string }
  | { math: true; text: string; inner: string; display: boolean };

/**
 * Splits text into plain parts and formulas:
 * `$$ … $$`, `\[ … \]` (incl. `\\[ … \\]`), `\( … \)` (incl. `\\( … \\)`), `\begin{equation|align|…}…\end{…}`,
 * and inline `$ … $` (with currency guard so `5 $ und 10 $` or `$10 bis $20` stay plain text).
 * Pure – tested in scripts/test-srs.mts.
 */
export function splitMath(s: string): MathPiece[] {
  const out: MathPiece[] = [];
  const n = s.length;
  let plainStart = 0;
  let i = 0;

  const pushPlain = (end: number) => {
    if (end > plainStart) out.push({ math: false, text: s.slice(plainStart, end) });
  };

  while (i < n) {
    const ch = s[i];

    // 1) $$ ... $$ (display)
    if (ch === '$' && s[i + 1] === '$' && (i === 0 || s[i - 1] !== '\\')) {
      let j = i + 2;
      while (j < n - 1) {
        if (s[j] === '\\') {
          j += 2;
          continue;
        }
        if (s[j] === '$' && s[j + 1] === '$') break;
        j++;
      }
      if (j < n - 1 && s[j] === '$' && s[j + 1] === '$') {
        const rawInner = s.slice(i + 2, j);
        if (rawInner.trim()) {
          pushPlain(i);
          const fixed = fixFormulaBody(rawInner);
          out.push({ math: true, text: `$$${fixed}$$`, inner: fixed.trim(), display: true });
          i = j + 2;
          plainStart = i;
          continue;
        }
      }
      i += 2;
      continue;
    }

    // 2) \\( ... \\), \\[ ... \\], \( ... \), \[ ... \], or \begin{env}...\end{env}
    if (ch === '\\') {
      const dbl = s[i + 1] === '\\' && (s[i + 2] === '(' || s[i + 2] === '[');
      const sgl = !dbl && (s[i + 1] === '(' || s[i + 1] === '[');
      if (dbl || sgl) {
        const openChar = dbl ? s[i + 2] : s[i + 1];
        const closeChar = openChar === '(' ? ')' : ']';
        const display = openChar === '[';
        const bodyStart = i + (dbl ? 3 : 2);
        const closeDbl = '\\\\' + closeChar;
        const closeSgl = '\\' + closeChar;
        let endIdx = -1;
        let closeLen = 0;
        if (dbl) {
          const idxD = s.indexOf(closeDbl, bodyStart);
          const idxS = s.indexOf(closeSgl, bodyStart);
          if (idxD >= 0 && (idxS < 0 || idxD <= idxS)) {
            endIdx = idxD;
            closeLen = 2 + 1;
          } else if (idxS >= 0) {
            endIdx = idxS;
            closeLen = 2;
          }
        } else {
          // Avoid treating `\\]` (row break before `]`) or `\\)` inconsistently: match `\)` / `\]`
          const idx = s.indexOf(closeSgl, bodyStart);
          if (idx >= 0) {
            endIdx = idx;
            closeLen = 2;
          }
        }
        if (endIdx >= 0) {
          const rawInner = s.slice(bodyStart, endIdx);
          if (rawInner.trim()) {
            pushPlain(i);
            const fixed = fixFormulaBody(rawInner, dbl);
            const open = display ? '\\[' : '\\(';
            const close = display ? '\\]' : '\\)';
            out.push({ math: true, text: `${open}${fixed}${close}`, inner: fixed.trim(), display });
            i = endIdx + closeLen;
            plainStart = i;
            continue;
          }
        }
      }

      // Raw LaTeX display environments (\begin{equation}...\end{equation}, align, gather, CD)
      if (s.startsWith('\\begin{', i)) {
        const em = ENV_RE.exec(s.slice(i));
        if (em) {
          const endTag = `\\end{${em[1]}}`;
          const endIdx = s.indexOf(endTag, i + em[0].length);
          if (endIdx >= 0) {
            pushPlain(i);
            const full = fixFormulaBody(s.slice(i, endIdx + endTag.length));
            out.push({ math: true, text: full, inner: full, display: true });
            i = endIdx + endTag.length;
            plainStart = i;
            continue;
          }
        }
      }
      i++;
      continue;
    }

    // 3) Single-dollar inline $ ... $ (with currency guard)
    if (ch === '$' && (i === 0 || (s[i - 1] !== '\\' && s[i - 1] !== '$')) && i + 1 < n && s[i + 1] !== '$' && !/\s/.test(s[i + 1])) {
      let j = i + 1;
      let found = -1;
      while (j < n) {
        if (s[j] === '\n') break;
        if (s[j] === '\\') {
          j += 2;
          continue;
        }
        if (s[j] === '$') {
          // Reject closing `$` if followed by `$` or a digit (prevents `$10 und $20`)
          if (s[j + 1] !== '$' && (j + 1 >= n || !/\d/.test(s[j + 1]))) {
            found = j;
          }
          break;
        }
        j++;
      }
      if (found > i + 1) {
        const rawInner = s.slice(i + 1, found);
        if (isValidInlineDollar(rawInner)) {
          pushPlain(i);
          const fixed = fixFormulaBody(rawInner);
          out.push({ math: true, text: `$${fixed}$`, inner: fixed.trim(), display: false });
          i = found + 1;
          plainStart = i;
          continue;
        }
      }
    }

    i++;
  }

  if (plainStart < n || !out.length) out.push({ math: false, text: s.slice(plainStart) });
  return out;
}

/** True when `s` contains at least one recognized math formula (`$…$`, `$$…$$`, `\(…\)`, `\[…\]`, or `\begin{align}…`). */
export function hasMath(s: string): boolean {
  if (!/[\\$]/.test(s)) return false;
  return splitMath(s).some((p) => p.math);
}

/**
 * LaTeX in AI answers: in JSON "\frac" or "\theta" arrive as control characters (form feed + "rac", tab + "heta"),
 * and some models double-escape `\\( ... \\)` / `\\frac`. Repairs all recognized formula forms cleanly.
 */
export function repairMath(s: string): string {
  const base = s.replace(/\x0c/g, '\\f').replace(/\x08/g, '\\b');
  if (!/[\\$]/.test(base)) return base;
  const pieces = splitMath(base);
  if (!pieces.some((p) => p.math)) return base;
  return pieces.map((p) => p.text).join('');
}

/** Strips outer LaTeX delimiters (`$$`, `$`, `\(…\)`, `\[…\]`, `\\(…\\)`, `\\[…\\]`) and repairs broken backslashes. */
export function unwrapMath(tex: string): string {
  const t = tex.trim();
  if (t.startsWith('$$') && t.endsWith('$$') && t.length > 4) return fixFormulaBody(t.slice(2, -2)).trim();
  if ((t.startsWith('\\\\(') && t.endsWith('\\\\)')) || (t.startsWith('\\\\[') && t.endsWith('\\\\]')))
    return fixFormulaBody(t.slice(3, -3), true).trim();
  if ((t.startsWith('\\(') && t.endsWith('\\)')) || (t.startsWith('\\[') && t.endsWith('\\]')))
    return fixFormulaBody(t.slice(2, -2)).trim();
  if (t.startsWith('$') && t.endsWith('$') && t.length > 2) return fixFormulaBody(t.slice(1, -1)).trim();
  return fixFormulaBody(t);
}

/**
 * Plain AI text → card HTML: escaped, line breaks kept, **word** in bold (a lone ** stays as it is).
 * Code blocks (```java … ```) become <pre class="code"> (highlighted when shown), `inline code` <code>.
 * Math formulas are protected so `<br>` and `<b>` never corrupt them.
 */
export function emphasisHtml(s: string): string {
  const text = (t: string) => {
    const saved: string[] = [];
    const put = (html: string) => `\u0000E${saved.push(html) - 1}\u0000`;
    // 1) Protect inline code first so `$x$` inside backticks stays literal code
    const noCode = t.replace(/`([^`\n]+)`/g, (_, code: string) => put(`<code>${esc(code)}</code>`));
    // 2) Protect formulas so **bold** and \n -> <br> never split or mangle them
    const noMath = splitMath(noCode)
      .map((p) => (p.math ? put(esc(p.text)) : esc(p.text)))
      .join('');
    // 3) Apply bold & line breaks to surrounding prose, then restore code and formulas
    return noMath
      .replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>')
      .replace(/\n/g, '<br>')
      .replace(/\u0000E(\d+)\u0000/g, (_, idx: string) => saved[Number(idx)] ?? '');
  };
  return repairMath(s)
    .split(/```[\w+#-]*[ \t]*\n?([\s\S]*?)```/)
    .map((part, i) => (i % 2 ? `<pre class="code"><code>${esc(part.replace(/\n$/, ''))}</code></pre>` : text(part.replace(/^\n|\n$/g, ''))))
    .join('');
}

/** The instruction for the AI (only when bold words are on). */
export const EMPHASIS_RULE =
  'Markiere in jeder Antwort die 1–3 wichtigsten Begriffe mit **…** (nur Schlüsselwörter, keine ganzen Sätze); in der Frage höchstens den zentralen Fachbegriff.';
