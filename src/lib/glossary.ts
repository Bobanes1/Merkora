/**
 * Pure Inline Glossary Engine ("Fachbegriffe direkt im Lerntext verstehen"):
 * - Maps core acronyms and scientific/technical terms to concise 1-sentence German explanations
 * - Splits plain Markdown text segments cleanly (skipping code & math spans) without HTML injection
 */

export type GlossaryEntry = {
  term: string;
  def: string;
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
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

const BY_TERM = new Map<string, string>(GLOSSARY_ENTRIES.map((e) => [e.term, e.def]));

const PATTERN = new RegExp(
  `(?<![\\p{L}\\p{N}])(${GLOSSARY_ENTRIES.map((e) => e.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}\\p{N}])`,
  'gu',
);

export type GlossarySegment =
  | { kind: 'text'; text: string }
  | { kind: 'term'; text: string; def: string };

/** Splits plain text into regular text runs and interactive glossary term matches. */
export function splitGlossaryRuns(text: string): GlossarySegment[] {
  if (!text) return [];
  const out: GlossarySegment[] = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    const idx = m.index ?? 0;
    const matched = m[0];
    const def = BY_TERM.get(matched);
    if (!def) continue;
    if (idx > last) out.push({ kind: 'text', text: text.slice(last, idx) });
    out.push({ kind: 'term', text: matched, def });
    last = idx + matched.length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out.length ? out : [{ kind: 'text', text }];
}
