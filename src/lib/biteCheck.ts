/**
 * Zero-cycle bite & symbol/shortcut extraction helpers used by both `practice.ts` and `taskCheck.ts`.
 * Pure & Node-safe (tested in scripts/test-srs.mts).
 */
import type { Bite } from './practice';

const TECH_ACRONYM_RE =
  /\b(IPv[46]|HTTPS?|DNS|DHCP|TCP|UDP|TLS|SSL|SQL|NoSQL|HTML|CSS|JSON|XML|YAML|DOM|URL|URI|API|REST|GraphQL|CPU|GPU|RAM|ROM|ALU|SMTP|IMAP|SSH|FTP|UML|ORM|FIFO|LIFO|BGB|ZGB|StGB|ABGB|SchKG)\b/g;

const SKIP_QUALIFIED_TLDS = new Set([
  'de', 'ch', 'at', 'com', 'org', 'net', 'io', 'edu', 'pdf', 'png', 'jpg', 'svg', 'docx', 'pptx', 'txt', 'csv', 'json',
]);

const SHORTCUT_MOD_WORD_RE =
  /(?:Strg|Ctrl|Cmd|Command|Control|Alt|Option|Shift)\s*\+\s*(?:(?:Strg|Ctrl|Cmd|Command|Control|Alt|Option|Shift)\s*\+\s*)*(?:[A-Za-z0-9]|F(?:1[0-2]|[1-9])|Enter|Return|Eingabe|Tab|Esc(?:ape)?|Space|Leertaste|[+\-.,/])/gi;
const SHORTCUT_CMD_SYMBOL_RE =
  /⌘\s*\+?\s*(?:(?:Shift|Alt|Option|Ctrl|Strg)\s*\+\s*)*(?:[A-Za-z0-9]|F(?:1[0-2]|[1-9])|Enter|Tab|[+\-.,/])/gi;

function normShortcutToken(tok: string): string {
  const k = tok.trim().toLowerCase();
  if (k === 'strg' || k === 'control' || k === 'ctrl' || k === 'cmd' || k === 'command' || k === '⌘') return 'ctrl';
  if (k === 'option' || k === 'alt' || k === '⌥') return 'alt';
  if (k === 'shift' || k === '⇧') return 'shift';
  if (k === 'eingabe' || k === 'return') return 'enter';
  return k;
}

export function normShortcutCombo(raw: string): string {
  const cleaned = raw.replace(/⌘\s*(?=[A-Za-z0-9+\-])/g, '⌘+');
  const parts = cleaned
    .split(/\s*\+\s*/)
    .map(normShortcutToken)
    .filter(Boolean);
  if (/\+\s*-$/.test(raw.trim())) parts.push('-');
  const mods: string[] = [];
  const rest: string[] = [];
  for (const p of parts) {
    if ((p === 'ctrl' || p === 'alt' || p === 'shift') && !mods.includes(p)) mods.push(p);
    else rest.push(p);
  }
  const modOrder = ['ctrl', 'alt', 'shift'];
  mods.sort((a, b) => modOrder.indexOf(a) - modOrder.indexOf(b));
  return [...mods, ...rest].join('+');
}

export function extractShortcutCombos(text: string): string[] {
  if (!text) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const re of [SHORTCUT_MOD_WORD_RE, SHORTCUT_CMD_SYMBOL_RE]) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) {
      const raw = m[0].trim();
      const norm = normShortcutCombo(raw);
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);
      out.push(raw.replace(/\s*\+\s*/g, '+'));
    }
  }
  return out;
}

export function extractSymbolsFromText(raw: string, opts?: { includeShortcuts?: boolean }): string[] {
  if (!raw) return [];
  const found: string[] = [];
  const seen = new Set<string>();
  const add = (sym: string) => {
    const clean = sym.trim();
    if (clean.length < 2) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    found.push(clean);
  };

  if (opts?.includeShortcuts) {
    for (const sc of extractShortcutCombos(raw)) add(sc);
  }

  for (const m of raw.matchAll(/\bimport\s+[A-Za-z_][\w.*]*/g)) {
    add(m[0].replace(/\s+/g, ' '));
  }

  for (const m of raw.matchAll(/\b([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)+)\b/g)) {
    const segs = m[1].split('.');
    const tail = segs[segs.length - 1].toLowerCase();
    if (SKIP_QUALIFIED_TLDS.has(tail)) continue;
    if (!segs.some((seg) => seg.length >= 3)) continue;
    add(m[1]);
  }

  for (const m of raw.matchAll(/\b([a-z_][A-Za-z0-9_]{2,})\(/g)) {
    const name = m[1];
    if (!found.some((existing) => existing.toLowerCase().endsWith('.' + name.toLowerCase()))) {
      add(name);
    }
  }

  for (const m of raw.matchAll(/\b([a-z]+[A-Z][A-Za-z0-9_]*)\b/g)) {
    const name = m[1];
    if (!found.some((existing) => existing.toLowerCase().endsWith('.' + name.toLowerCase()))) {
      add(name);
    }
  }

  for (const m of raw.matchAll(/`([^`\n]{3,60})`/g)) {
    const inner = m[1].trim();
    if (!inner || /^[0-9.,\s+\-*/=<>]+$/.test(inner)) continue;
    if (/^[A-Za-z_][\w.*]*\s*\(/.test(inner)) {
      const fn = inner.slice(0, inner.indexOf('(')).trim();
      if (fn.includes('.') || /^[a-z_][A-Za-z0-9_]{2,}$/.test(fn)) {
        if (!found.some((existing) => existing.toLowerCase().endsWith('.' + fn.toLowerCase()))) {
          add(fn);
        }
      }
    } else if (/^import\s+[A-Za-z_][\w.*]*$/i.test(inner)) {
      add(inner.replace(/\s+/g, ' '));
    }
  }

  for (const m of raw.matchAll(TECH_ACRONYM_RE)) {
    add(m[1]);
  }

  return found;
}

/** Joins the learner-facing explanation strings of a single bite. */
export function biteTextOf(b: Bite): string {
  return [b.title, b.text, b.analogy ?? '', b.takeaway ?? '', b.pitfall ?? '']
    .map((x) => x.trim())
    .filter(Boolean)
    .join('\n');
}

/** Checks case-insensitively whether a symbol/command or acronym was actually mentioned in `haystack`. Pure – tested. */
export function symbolPresentInText(symbol: string, haystack: string): boolean {
  const s = symbol.trim().toLowerCase();
  const h = haystack.toLowerCase();
  if (!s || !h) return false;
  if (s.includes('+') || /^f(?:1[0-2]|[1-9])$/.test(s)) {
    const targetNorm = normShortcutCombo(symbol);
    if (targetNorm.includes('+')) {
      const hayCombos = extractShortcutCombos(haystack).map(normShortcutCombo);
      if (hayCombos.includes(targetNorm)) return true;
      const altForm = targetNorm.replace(/^ctrl\+/, 'strg+');
      if (h.includes(targetNorm) || h.includes(altForm)) return true;
    } else if (new RegExp(`\\b${s}\\b`, 'i').test(haystack)) {
      return true;
    }
  }
  if (s.startsWith('import ')) {
    const pkg = s.slice(7).trim().replace(/\.\*$/, '');
    return h.includes(s) || (h.includes('import') && !!pkg && h.includes(pkg));
  }
  if (/^[A-Za-z0-9]+$/.test(symbol) && symbol === symbol.toUpperCase()) {
    const esc = symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${esc}\\b`, 'i').test(haystack);
  }
  if (h.includes(s)) return true;
  if (s.includes('.')) {
    const [head, ...rest] = s.split('.');
    const tail = rest.join('.');
    return h.includes(s) || (head === 'scene' && !!tail && h.includes(tail));
  }
  return false;
}

const EXPLAIN_CLAUSE_RE =
  /\b(bedeutet|heißt|heisst|macht|machst|liefert|gibt|berechnet|entfernt|entfernst|wandelt|konvertiert|prüft|prueft|ersetzt|sortiert|erzeugt|erstellt|öffnet|oeffnet|zeichnet|malst|malt|setzt|holt|liest|schreibt|speichert|löscht|loescht|fügt|fuegt|startet|stoppt|rundet|vergleicht|zählt|zaehlt|sucht|trennt|verbindet|zeigt|ermittelt|bestimmt|betrag|absolutwert|beispiel|z\.\s*b\.)\b|→|->|:=|\s=\s|==/i;

/**
 * Checks whether a qualified API/library symbol (e.g. `Math.abs`, `Integer.MIN_VALUE`, `Arrays.sort`)
 * is genuinely explained in `haystack` (or `commands`), rather than merely name-dropped in a throwaway clause
 * like „Math.abs(n) % 10 tut es immer“. Pure – tested.
 */
export function symbolExplainedInText(
  symbol: string,
  haystack: string,
  commands?: { cmd: string; desc?: string }[],
): boolean {
  const s = symbol.trim().toLowerCase();
  if (!s) return true;
  if (commands?.some((c) => c.cmd.toLowerCase().includes(s) && (c.desc ?? '').trim().length >= 8)) {
    return true;
  }
  if (!haystack) return false;
  // Split into clauses without breaking qualified identifiers like Math.abs
  const clauses = haystack
    .split(/\n+|;\s*|[!?]+\s*|\.(?:\s+|$)/)
    .map((c) => c.trim())
    .filter(Boolean);
  const esc = s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const literalCallRe = new RegExp(`${esc}\\s*\\(\\s*(?:-?\\d|["'\`])`, 'i');
  for (const clause of clauses) {
    if (!clause.toLowerCase().includes(s)) continue;
    if (EXPLAIN_CLAUSE_RE.test(clause)) return true;
    if (literalCallRe.test(clause) && clause.length >= s.length + 12) return true;
  }
  return false;
}

const GENERIC_CHECK_WORDS = new Set([
  'richtig', 'falsch', 'stimmt', 'beides', 'keines', 'allem', 'immer', 'niemals', 'später', 'sofort',
  'vorher', 'nachher', 'dadurch', 'deshalb', 'einfach', 'schneller', 'weniger', 'größer', 'kleiner',
  'unteren', 'oberen', 'linken', 'rechten', 'ganzen', 'einzelnen', 'automatisch', 'unterschied',
]);

/**
 * Checks whether an inline `bite.check` tests shortcuts, commands, acronyms, or domain UI nouns
 * that were never actually introduced in `bite` or `prevBites`. Pure – tested.
 */
export function unexplainedBiteCheck(bite: Bite, prevBites: Bite[] = []): string | null {
  const c = bite.check;
  if (!c) return null;
  const visible = [bite, ...prevBites].map(biteTextOf).join('\n');
  if (!visible.trim()) return null;

  let checkSurface = '';
  let answerText = '';
  if (c.type === 'estimate') return null;
  if (c.type === 'tf') {
    checkSurface = c.statement;
  } else if (c.type === 'reveal') {
    checkSurface = `${c.q}\n${c.answer}`;
    answerText = c.answer;
  } else if (c.type === 'gap') {
    const filled = c.prompt.replace(/_{2,}/g, c.answer[0] ?? '');
    checkSurface = `${c.prompt}\n${filled}\n${c.answer[0] ?? ''}`;
    answerText = c.answer[0] ?? '';
  } else {
    const opt = c.options[c.correct] ?? '';
    checkSurface = `${c.q}\n${opt}`;
    answerText = opt;
  }

  const syms = extractSymbolsFromText(checkSurface, { includeShortcuts: true });
  const missing = syms.filter((sym) => !symbolPresentInText(sym, visible));
  if (missing.length > 0) {
    return `Unerklärter Begriff/Shortcut im Häppchen-Check („${missing.join(', ')}“ nicht im Häppchen-Text erklärt).`;
  }

  if ((c.type === undefined || c.type === 'choice') && answerText.trim().split(/\s+/).length <= 7) {
    const visLow = visible.toLowerCase();
    const nouns = [...answerText.matchAll(/\b([A-ZÄÖÜ][a-zäöüß-]{5,})\b/g)]
      .map((m) => m[1])
      .filter((w) => !GENERIC_CHECK_WORDS.has(w.toLowerCase()));
    const anyUIQuestion = /\b(wo\s+(?:find|sieh|steh|lieg)\w*|welch\w*\s+(?:leiste|bereich|fenster|panel|quadrant|menü|tab))/i.test(c.q);
    if (anyUIQuestion && nouns.length > 0) {
      const covered = nouns.some((w) => visLow.includes(w.slice(0, 6).toLowerCase()));
      if (!covered) {
        return `Unerklärtes UI-Element im Häppchen-Check („${nouns.join(', ')}“ nicht im Häppchen erklärt).`;
      }
    }
  }

  return null;
}

/** Drops inline `bite.check` blocks that ask about shortcuts, commands, or UI elements missing from `bites`. Pure – tested. */
export function sanitizeBiteChecks(bites: Bite[]): Bite[] {
  const out: Bite[] = [];
  for (const b of bites) {
    if (b.check && unexplainedBiteCheck(b, out) !== null) {
      const { check: _drop, ...rest } = b;
      void _drop;
      out.push(rest);
    } else {
      out.push(b);
    }
  }
  return out;
}
