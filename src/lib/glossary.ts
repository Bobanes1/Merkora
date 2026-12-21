/**
 * Pure Inline Glossary Engine ("Fachbegriffe direkt im Lerntext verstehen"):
 * - Maps core acronyms, scientific/technical terms, and lesson-specific concepts/symbols
 *   to concise 1-sentence German explanations (with optional examples)
 * - Splits plain Markdown text segments cleanly (skipping code & math spans) without HTML injection
 */
import { extractMathNotation } from './biteCheck';
import type { PracticeSet } from './practice';

export type GlossaryItem = {
  term: string;
  def: string;
  example?: string;
};

/** Backwards-compatible alias for GlossaryItem. */
export type GlossaryEntry = GlossaryItem;

export const GLOSSARY_ENTRIES: GlossaryItem[] = [
  { term: 'Adenosintriphosphat', def: 'Zellulärer Energiespeicher: liefert bei jeder Muskel- oder Zellarbeit sofort abrufbare Energie.' },
  { term: 'ATP', def: 'Adenosintriphosphat – der universelle „Mini-Akku“ (Energiewährung) jeder lebenden Zelle.' },
  { term: 'mRNA', def: 'Boten-RNA: transportiert eine Arbeitskopie eines Gens vom Zellkern zu den Ribosomen.' },
  { term: 'DNA', def: 'Desoxyribonukleinsäure: der doppelsträngige Erbgut-Speicher im Zellkern.' },
  { term: 'RNA', def: 'Ribonukleinsäure: meist einzelsträngige Arbeits- oder Botenkopie genetischer Information (mit Uracil statt Thymin).' },
  { term: 'Mitochondrien', def: 'Kraftwerke der Zelle: gewinnen durch Zellatmung das meiste ATP.' },
  { term: 'Mitochondrium', def: 'Kraftwerk der Zelle: gewinnt durch Zellatmung das meiste ATP.' },
  { term: 'Ribosomen', def: 'Protein-Fabriken der Zelle: setzen nach Bauplan der mRNA Aminosäuren zusammen.' },
  { term: 'Organellen', def: 'Membranumhüllte Funktionsräume innerhalb einer Zelle (z. B. Zellkern, Mitochondrien).' },
  { term: 'Eukaryoten', def: 'Lebewesen mit echtem Zellkern und Organellen (Tiere, Pflanzen, Pilze).' },
  { term: 'Prokaryoten', def: 'Einzeller ohne echten Zellkern (z. B. Bakterien und Archaeen).' },
  { term: 'Endosymbiontentheorie', def: 'Erklärt, dass Mitochondrien & Chloroplasten ursprünglich aus aufgenommenen Vorläufer-Bakterien entstanden.' },
  { term: 'ETF', def: 'Exchange Traded Fund: börsengehandelter Indexfonds, der automatisch in hunderte Aktien streut.' },
  { term: 'TER', def: 'Total Expense Ratio: gesamte jährliche Verwaltungsgebühr eines Fonds in Prozent.' },
  { term: 'Spread', def: 'Preisspanne zwischen bestem Kaufgebot (Bid) und niedrigstem Verkaufsangebot (Ask).' },
  { term: 'FSRS', def: 'Free Spaced Repetition Scheduler: moderner Lern-Algorithmus auf Basis von Gedächtnis-Stabilität und Schwierigkeit.' },
  { term: 'DNS', def: 'Domain Name System: übersetzt Webadressen wie merkora.app in numerische IP-Adressen.' },
  { term: 'TCP', def: 'Transmission Control Protocol: sorgt im Netz über den 3-Wege-Handshake für vollständige, geordnete Paketzustellung.' },
  { term: 'TLS', def: 'Transport Layer Security: verschlüsselt Verbindungen im Internet (Basis für HTTPS).' },
  { term: 'SQL', def: 'Structured Query Language: Standardsprache zum Abfragen und Auswerten relationaler Datenbank-Tabellen.' },
  { term: 'pH-Wert', def: 'Maß für den Säure- oder Basengehalt einer wässrigen Lösung (0 = stark sauer, 7 = neutral, 14 = basisch).' },
  { term: 'Subsumtion', def: 'Juristisches Prüfen, ob ein konkreter Lebenssachverhalt genau die Merkmale einer Gesetzes-Definition erfüllt.' },
  { term: 'Contrapposto', def: 'Klassische Stehhaltung: Gewicht auf einem Standbein, Schulter- und Hüftachse neigen sich gegensätzlich.' },
];

type CompiledGlossary = {
  exactMap: Map<string, GlossaryItem>;
  lowerMap: Map<string, GlossaryItem>;
  pattern: RegExp | null;
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function compileGlossary(items: GlossaryItem[]): CompiledGlossary {
  const exactMap = new Map<string, GlossaryItem>();
  const lowerMap = new Map<string, GlossaryItem>();
  const terms: string[] = [];
  const seenLower = new Set<string>();

  for (const item of items) {
    const term = item.term?.trim();
    const def = item.def?.trim();
    if (!term || !def) continue;
    const clean: GlossaryItem = { term, def, ...(item.example?.trim() ? { example: item.example.trim() } : {}) };
    exactMap.set(term, clean);
    const low = term.toLowerCase();
    // Single-character symbols (like μ, σ, n, p) stay case-sensitive so lowercase/uppercase math variables do not collide
    if (term.length > 1) lowerMap.set(low, clean);
    const dedupeKey = term.length > 1 ? low : `exact:${term}`;
    if (!seenLower.has(dedupeKey)) {
      seenLower.add(dedupeKey);
      terms.push(term);
    }
  }

  if (!terms.length) return { exactMap, lowerMap, pattern: null };

  // Longest terms first so `σ²` beats `σ`, `x̄` beats `x`, `Adenosintriphosphat` beats `ATP`
  terms.sort((a, b) => b.length - a.length);
  const parts = terms.map((term) => {
    const esc = escapeRe(term);
    const startsWord = /^[\p{L}\p{N}]/u.test(term);
    const endsWord = /[\p{L}\p{N}\p{M}]$/u.test(term);
    return `${startsWord ? '(?<![\\p{L}\\p{N}\\p{M}])' : ''}${esc}${endsWord ? '(?![\\p{L}\\p{N}\\p{M}])' : ''}`;
  });
  return {
    exactMap,
    lowerMap,
    pattern: new RegExp(`(?:${parts.join('|')})`, 'giu'),
  };
}

const DEFAULT_GLOSSARY = compileGlossary(GLOSSARY_ENTRIES);

function mergeWithDefault(extraGlossary?: GlossaryItem[]): CompiledGlossary {
  if (!extraGlossary?.length) return DEFAULT_GLOSSARY;
  // Extra lesson glossary comes AFTER defaults so lesson-specific definitions override defaults in maps
  return compileGlossary([...GLOSSARY_ENTRIES, ...extraGlossary]);
}

/** Looks up a term or symbol in optional lesson glossary first, then in the built-in glossary (case-insensitive for words, exact for single-char symbols). */
export function lookupGlossary(term: string, extraGlossary?: GlossaryItem[]): GlossaryItem | null {
  const clean = term.trim();
  if (!clean) return null;
  const compiled = mergeWithDefault(extraGlossary);
  const exact = compiled.exactMap.get(clean);
  if (exact) return exact;
  if (clean.length > 1) {
    return compiled.lowerMap.get(clean.toLowerCase()) ?? null;
  }
  return null;
}

export type GlossarySegment =
  | { kind: 'text'; text: string }
  | { kind: 'term'; text: string; def: string; example?: string };

/** Splits plain text into regular text runs and interactive glossary term matches (supports lesson-specific terms & math symbols). */
export function splitGlossaryRuns(text: string, extraGlossary?: GlossaryItem[]): GlossarySegment[] {
  if (!text) return [];
  const compiled = mergeWithDefault(extraGlossary);
  if (!compiled.pattern) return [{ kind: 'text', text }];

  const out: GlossarySegment[] = [];
  let last = 0;
  compiled.pattern.lastIndex = 0;
  for (const m of text.matchAll(compiled.pattern)) {
    const idx = m.index ?? 0;
    const matched = m[0];
    const item =
      compiled.exactMap.get(matched) ?? (matched.length > 1 ? compiled.lowerMap.get(matched.toLowerCase()) : undefined);
    if (!item) continue;
    if (idx > last) out.push({ kind: 'text', text: text.slice(last, idx) });
    out.push({
      kind: 'term',
      text: matched,
      def: item.def,
      ...(item.example ? { example: item.example } : {}),
    });
    last = idx + matched.length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out.length ? out : [{ kind: 'text', text }];
}

type MathSymbolDef = {
  term: string;
  def: string;
  example?: string;
  latexKeys?: string[];
  matchRe?: RegExp;
};

const MATH_SYMBOL_CATALOG: MathSymbolDef[] = [
  {
    term: 'σ²',
    def: 'Varianz der Grundgesamtheit: mittlere quadrierte Abweichung der Werte vom Mittelwert μ.',
    example: 'σ² = 225 bei σ = 15',
    matchRe: /σ²|\\sigma\s*\^\s*\{?2\}?/,
  },
  {
    term: 'μ',
    def: 'Erwartungswert bzw. arithmetischer Mittelwert der gesamten Grundgesamtheit.',
    example: 'μ = 100 bei IQ-Werten',
    latexKeys: ['\\mu'],
    matchRe: /μ|\\mu\b/,
  },
  {
    term: 'σ',
    def: 'Standardabweichung: typische Streuung einzelner Werte um den Mittelwert μ.',
    example: 'σ = 15',
    latexKeys: ['\\sigma'],
    matchRe: /σ|\\sigma\b/,
  },
  {
    term: 'x̄',
    def: 'Stichprobenmittelwert („x-quer“): arithmetischer Durchschnitt der gemessenen Werte.',
    example: 'x̄ = (2 + 4 + 6) / 3 = 4',
    latexKeys: ['\\bar{x}'],
    matchRe: /x\u0304|\\(?:bar|overline)\s*\{?\s*x\s*\}?|\bx-?quer\b/i,
  },
  {
    term: '∑',
    def: 'Summenzeichen (großes Sigma): addiert alle Einzelwerte über den Laufindex.',
    example: '∑ xᵢ = x₁ + x₂ + … + xₙ',
    latexKeys: ['\\sum'],
    matchRe: /∑|\\sum\b/,
  },
  {
    term: 'P(A|B)',
    def: 'Bedingte Wahrscheinlichkeit: Wahrscheinlichkeit für Ereignis A unter der Bedingung, dass B bereits eingetreten ist.',
    example: 'P(krank | Test positiv)',
    matchRe: /P\s*\(\s*A\s*(?:\||\\mid)\s*B\s*\)/,
  },
  {
    term: 'p̂',
    def: 'Geschätzter Anteilswert („p-Dach“) aus einer Stichprobe (relative Häufigkeit).',
    latexKeys: ['\\hat{p}'],
    matchRe: /p\u0302|\\hat\s*\{?\s*p\s*\}?|\bp-?dach\b/i,
  },
  {
    term: 'α',
    def: 'Signifikanzniveau: maximal tolerierte Irrtumswahrscheinlichkeit (Fehler 1. Art, häufig 5 %).',
    latexKeys: ['\\alpha'],
    matchRe: /α|\\alpha\b/,
  },
  {
    term: 'β',
    def: 'Fehlerwahrscheinlichkeit 2. Art (Übersehen eines echten Effekts) bzw. Regressionskoeffizient.',
    latexKeys: ['\\beta'],
    matchRe: /β|\\beta\b/,
  },
  {
    term: 'λ',
    def: 'Parameter für eine mittlere Ereignisrate (z. B. Poisson-Verteilung) oder Eigenwert.',
    latexKeys: ['\\lambda'],
    matchRe: /λ|\\lambda\b/,
  },
  {
    term: 'Δ',
    def: 'Delta (Differenz): Veränderung einer Größe (Endwert minus Ausgangswert).',
    example: 'Δx = x₂ − x₁',
    latexKeys: ['\\Delta'],
    matchRe: /Δ|\\Delta\b/,
  },
  {
    term: '∫',
    def: 'Integralzeichen: berechnet die orientierte Fläche unter einer Funktionskurve.',
    latexKeys: ['\\int'],
    matchRe: /∫|\\int\b/,
  },
];

function collectLessonPlainText(set: PracticeSet): string {
  const parts: string[] = [set.topic, set.intro, set.theory ?? ''];
  for (const b of set.bites ?? []) {
    parts.push(b.title, b.text, b.analogy ?? '', b.takeaway ?? '', b.pitfall ?? '');
    if (b.contrast) parts.push(b.contrast.myth, b.contrast.reality, b.contrast.why ?? '');
  }
  if (set.example) {
    parts.push(set.example.problem, ...set.example.steps, set.example.answer ?? '');
    if (set.example.whatIf) parts.push(set.example.whatIf.question, set.example.whatIf.answer);
  }
  return parts.filter(Boolean).join('\n');
}

/**
 * Zero-API-cost lesson glossary builder: combines `set.glossary`, `set.commands`, `set.vocab`,
 * annotated figure parts (`callout`, `illustration`, `workspace`, `segments`, `layers`, `orbit`, `zoom`),
 * and detected math/statistics symbols (`μ`, `σ`, `σ²`, `x̄`, `∑`, `P(A|B)`, `n`, `p`, …). Pure – tested.
 */
export function buildLessonGlossary(set: PracticeSet): GlossaryItem[] {
  const out: GlossaryItem[] = [];
  const seen = new Set<string>();
  const add = (term: string | undefined, def: string | undefined, example?: string) => {
    const t = term?.trim();
    const d = def?.trim();
    if (!t || !d) return;
    const key = t.length > 1 ? t.toLowerCase() : `exact:${t}`;
    if (seen.has(key)) return;
    seen.add(key);
    const ex = example?.trim();
    out.push({ term: t, def: d, ...(ex ? { example: ex } : {}) });
  };

  // 1. Explicit AI-generated lesson glossary
  for (const g of set.glossary ?? []) {
    add(g.term, g.def, g.example);
  }

  // 2. Commands & shortcuts introduced in this lesson
  for (const c of set.commands ?? []) {
    const ex = [c.shortcut, c.where].filter(Boolean).join(' · ') || undefined;
    add(c.cmd, c.desc, ex);
  }

  // 3. Language vocabulary items
  for (const v of set.vocab ?? []) {
    add(v.term, v.translation, v.example || v.note);
  }

  // 4. Annotated parts/regions of lesson figures
  for (const fig of set.figures ?? []) {
    const d = fig.diagram;
    if (d.type === 'callout' || d.type === 'illustration') {
      for (const p of d.parts ?? []) {
        if (p.label && p.note) add(p.label, p.note);
      }
    } else if (d.type === 'workspace') {
      for (const rg of d.regions ?? []) {
        if (rg.label && rg.note) add(rg.label, rg.note, rg.items?.slice(0, 3).join(', '));
      }
    } else if (d.type === 'segments') {
      for (const sg of d.segments ?? []) {
        if (sg.label && sg.note) add(sg.label, sg.note, sg.range || sg.sample);
      }
    } else if (d.type === 'layers') {
      for (const ly of d.layers ?? []) {
        if (ly.label && ly.note) add(ly.label, ly.note);
      }
    } else if (d.type === 'orbit') {
      for (const rg of d.rings ?? []) {
        if (rg.label && rg.note) add(rg.label, rg.note);
      }
    } else if (d.type === 'zoom') {
      for (const lv of d.levels ?? []) {
        if (lv.label && lv.note) add(lv.label, lv.note, lv.scale);
      }
    }
  }

  // 5. Common math & statistics symbols that actually occur in this lesson's text
  const text = collectLessonPlainText(set);
  const mathTokens = new Set(extractMathNotation(text));
  for (const sym of MATH_SYMBOL_CATALOG) {
    const hitLatex = sym.latexKeys?.some((k) => mathTokens.has(k)) ?? false;
    const hitRe = sym.matchRe ? sym.matchRe.test(text) : false;
    if (hitLatex || hitRe) {
      add(sym.term, sym.def, sym.example);
    }
  }

  // Single-letter statistical variables `n` and `p` only in math/stats context when explicitly used as variables
  const isMathStatsContext =
    set.kind === 'math' ||
    mathTokens.size > 0 ||
    /\b(stichprobe|binomial|wahrscheinlichkeit|erwartungswert|varianz|normalverteilung|mittelwert|summe)\b/i.test(text);
  if (isMathStatsContext) {
    if (/(?:\$n\$|\\\([^)]*\bn\b[^)]*\\\)|\bn\s*=\s*\d|\bStichprobe\w*\s+n\b)/i.test(text)) {
      add('n', 'Stichprobenumfang bzw. Anzahl der Durchführungen oder Beobachtungen.', 'n = 20 Versuche');
    }
    if (/(?:\$p\$|\\\([^)]*\bp\b[^)]*\\\)|\bp\s*=\s*0[.,]\d|\bWahrscheinlichkeit\s+p\b)/i.test(text)) {
      add('p', 'Erfolgswahrscheinlichkeit eines einzelnen Versuchs (Wert zwischen 0 und 1).', 'p = 0,5 bei einer fairen Münze');
    }
  }

  return out;
}
