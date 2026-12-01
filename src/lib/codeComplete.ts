/**
 * Pure IDE-like autocomplete engine for Merkora's built-in CodeEditor & Coding Playgrounds
 * (Python, JavaScript, Java, SQL):
 * - Language keywords, standard library functions/methods, and multi-line snippets
 * - Dot-member completions (`console.`, `System.out.`, `Math.`, SQL table alias `k.`)
 * - SQL schema-aware table & column suggestions
 * - Local variable/function extraction from the user's current code
 * - Error line number extraction for gutter highlighting
 * Pure – tested in scripts/test-srs.mts.
 */

export type CompletionKind = 'kw' | 'fn' | 'snip' | 'var' | 'table' | 'col';

export type CompletionItem = {
  label: string;
  insert: string;
  kind: CompletionKind;
  detail: string;
  /** Characters to step cursor backwards from end of inserted text. */
  cursorBack?: number;
};

export type CompletionResult = {
  /** Start index in `code` where replacement begins. */
  from: number;
  prefix: string;
  items: CompletionItem[];
};

const PY_ITEMS: CompletionItem[] = [
  { label: 'print()', insert: 'print()', kind: 'fn', detail: 'Ausgabe in der Konsole', cursorBack: 1 },
  { label: 'len()', insert: 'len()', kind: 'fn', detail: 'Länge einer Liste/Zeichenkette', cursorBack: 1 },
  { label: 'range()', insert: 'range()', kind: 'fn', detail: 'Zahlenfolge erzeugen', cursorBack: 1 },
  { label: 'enumerate()', insert: 'enumerate()', kind: 'fn', detail: 'Index und Element durchlaufen', cursorBack: 1 },
  { label: 'zip()', insert: 'zip()', kind: 'fn', detail: 'Mehrere Listen paaren', cursorBack: 1 },
  { label: 'sum()', insert: 'sum()', kind: 'fn', detail: 'Summe aller Elemente', cursorBack: 1 },
  { label: 'min()', insert: 'min()', kind: 'fn', detail: 'Kleinster Wert', cursorBack: 1 },
  { label: 'max()', insert: 'max()', kind: 'fn', detail: 'Größter Wert', cursorBack: 1 },
  { label: 'abs()', insert: 'abs()', kind: 'fn', detail: 'Betrag einer Zahl', cursorBack: 1 },
  { label: 'round()', insert: 'round(, 2)', kind: 'fn', detail: 'Zahl runden', cursorBack: 4 },
  { label: 'sorted()', insert: 'sorted()', kind: 'fn', detail: 'Sortierte neue Liste', cursorBack: 1 },
  { label: 'reversed()', insert: 'reversed()', kind: 'fn', detail: 'Umgekehrte Reihenfolge', cursorBack: 1 },
  { label: 'int()', insert: 'int()', kind: 'fn', detail: 'In Ganzzahl umwandeln', cursorBack: 1 },
  { label: 'float()', insert: 'float()', kind: 'fn', detail: 'In Kommazahl umwandeln', cursorBack: 1 },
  { label: 'str()', insert: 'str()', kind: 'fn', detail: 'In Text umwandeln', cursorBack: 1 },
  { label: 'list()', insert: 'list()', kind: 'fn', detail: 'Liste erstellen', cursorBack: 1 },
  { label: 'dict()', insert: 'dict()', kind: 'fn', detail: 'Wörterbuch erstellen', cursorBack: 1 },
  { label: 'set()', insert: 'set()', kind: 'fn', detail: 'Menge ohne Duplikate', cursorBack: 1 },
  { label: 'type()', insert: 'type()', kind: 'fn', detail: 'Datentyp prüfen', cursorBack: 1 },
  { label: 'isinstance()', insert: 'isinstance(, )', kind: 'fn', detail: 'Typ-Prüfung', cursorBack: 3 },
  { label: 'for … in range', insert: 'for i in range(10):\n    ', kind: 'snip', detail: 'Zählschleife' },
  { label: 'def funktion', insert: 'def name(x):\n    return x', kind: 'snip', detail: 'Funktion definieren' },
  { label: 'if / else', insert: 'if bedingung:\n    \nelse:\n    ', kind: 'snip', detail: 'Verzweigung' },
  { label: 'while', insert: 'while bedingung:\n    ', kind: 'snip', detail: 'Kopfgesteuerte Schleife' },
  { label: 'try / except', insert: 'try:\n    \nexcept Exception as e:\n    print(e)', kind: 'snip', detail: 'Fehler abfangen' },
  { label: 'class', insert: 'class Name:\n    def __init__(self):\n        pass', kind: 'snip', detail: 'Klasse definieren' },
  { label: 'import math', insert: 'import math', kind: 'snip', detail: 'Mathe-Modul laden' },
  { label: 'import statistics', insert: 'import statistics', kind: 'snip', detail: 'Statistik-Modul laden' },
  { label: 'return', insert: 'return ', kind: 'kw', detail: 'Wert zurückgeben' },
  { label: 'elif', insert: 'elif ', kind: 'kw', detail: 'Sonst-wenn-Zweig' },
  { label: 'import', insert: 'import ', kind: 'kw', detail: 'Modul importieren' },
  { label: 'from', insert: 'from ', kind: 'kw', detail: 'Aus Modul importieren' },
  { label: 'lambda', insert: 'lambda x: ', kind: 'kw', detail: 'Kurze anonyme Funktion' },
  { label: 'True', insert: 'True', kind: 'kw', detail: 'Wahrheitswert wahr' },
  { label: 'False', insert: 'False', kind: 'kw', detail: 'Wahrheitswert falsch' },
  { label: 'None', insert: 'None', kind: 'kw', detail: 'Leerer Wert' },
  { label: 'and', insert: 'and ', kind: 'kw', detail: 'Logisches UND' },
  { label: 'or', insert: 'or ', kind: 'kw', detail: 'Logisches ODER' },
  { label: 'not', insert: 'not ', kind: 'kw', detail: 'Logisches NICHT' },
  { label: 'break', insert: 'break', kind: 'kw', detail: 'Schleife abbrechen' },
  { label: 'continue', insert: 'continue', kind: 'kw', detail: 'Nächster Schleifendurchlauf' },
];

const PY_DOT: CompletionItem[] = [
  { label: 'append()', insert: 'append()', kind: 'fn', detail: 'Element ans Ende anhängen', cursorBack: 1 },
  { label: 'extend()', insert: 'extend()', kind: 'fn', detail: 'Liste erweitern', cursorBack: 1 },
  { label: 'pop()', insert: 'pop()', kind: 'fn', detail: 'Letztes Element entfernen', cursorBack: 1 },
  { label: 'sort()', insert: 'sort()', kind: 'fn', detail: 'Liste direkt sortieren', cursorBack: 1 },
  { label: 'split()', insert: 'split()', kind: 'fn', detail: 'Text aufteilen', cursorBack: 1 },
  { label: 'join()', insert: 'join()', kind: 'fn', detail: 'Liste zu Text verbinden', cursorBack: 1 },
  { label: 'strip()', insert: 'strip()', kind: 'fn', detail: 'Leerzeichen außen entfernen', cursorBack: 1 },
  { label: 'lower()', insert: 'lower()', kind: 'fn', detail: 'Alles kleinschreiben', cursorBack: 1 },
  { label: 'upper()', insert: 'upper()', kind: 'fn', detail: 'Alles großschreiben', cursorBack: 1 },
  { label: 'replace()', insert: 'replace("", "")', kind: 'fn', detail: 'Text ersetzen', cursorBack: 6 },
  { label: 'items()', insert: 'items()', kind: 'fn', detail: 'Schlüssel-Wert-Paare', cursorBack: 1 },
  { label: 'keys()', insert: 'keys()', kind: 'fn', detail: 'Alle Schlüssel', cursorBack: 1 },
  { label: 'values()', insert: 'values()', kind: 'fn', detail: 'Alle Werte', cursorBack: 1 },
  { label: 'get()', insert: 'get()', kind: 'fn', detail: 'Wert sicher lesen', cursorBack: 1 },
  { label: 'sqrt()', insert: 'sqrt()', kind: 'fn', detail: 'Quadratwurzel (math)', cursorBack: 1 },
  { label: 'mean()', insert: 'mean()', kind: 'fn', detail: 'Mittelwert (statistics)', cursorBack: 1 },
  { label: 'median()', insert: 'median()', kind: 'fn', detail: 'Median (statistics)', cursorBack: 1 },
];

const JS_ITEMS: CompletionItem[] = [
  { label: 'console.log()', insert: 'console.log()', kind: 'fn', detail: 'Ausgabe in der Konsole', cursorBack: 1 },
  { label: 'const', insert: 'const ', kind: 'kw', detail: 'Unveränderliche Variable' },
  { label: 'let', insert: 'let ', kind: 'kw', detail: 'Veränderliche Variable' },
  { label: 'function', insert: 'function name(x) {\n    return x;\n}', kind: 'snip', detail: 'Funktion definieren' },
  { label: 'for (let i = 0; …)', insert: 'for (let i = 0; i < n; i++) {\n    \n}', kind: 'snip', detail: 'Zählschleife' },
  { label: 'for (const x of …)', insert: 'for (const item of liste) {\n    \n}', kind: 'snip', detail: 'Über Liste iterieren' },
  { label: 'if / else', insert: 'if (bedingung) {\n    \n} else {\n    \n}', kind: 'snip', detail: 'Verzweigung' },
  { label: 'try / catch', insert: 'try {\n    \n} catch (err) {\n    console.error(err);\n}', kind: 'snip', detail: 'Fehler abfangen' },
  { label: 'Math.round()', insert: 'Math.round()', kind: 'fn', detail: 'Auf ganze Zahl runden', cursorBack: 1 },
  { label: 'Math.floor()', insert: 'Math.floor()', kind: 'fn', detail: 'Abrunden', cursorBack: 1 },
  { label: 'Math.ceil()', insert: 'Math.ceil()', kind: 'fn', detail: 'Aufrunden', cursorBack: 1 },
  { label: 'Math.sqrt()', insert: 'Math.sqrt()', kind: 'fn', detail: 'Quadratwurzel', cursorBack: 1 },
  { label: 'Math.max()', insert: 'Math.max()', kind: 'fn', detail: 'Maximum', cursorBack: 1 },
  { label: 'Math.min()', insert: 'Math.min()', kind: 'fn', detail: 'Minimum', cursorBack: 1 },
  { label: 'Array.from()', insert: 'Array.from()', kind: 'fn', detail: 'Array erzeugen', cursorBack: 1 },
  { label: 'Object.keys()', insert: 'Object.keys()', kind: 'fn', detail: 'Alle Schlüssel eines Objekts', cursorBack: 1 },
  { label: 'Object.entries()', insert: 'Object.entries()', kind: 'fn', detail: 'Schlüssel-Wert-Paare', cursorBack: 1 },
  { label: 'JSON.stringify()', insert: 'JSON.stringify()', kind: 'fn', detail: 'Objekt als JSON-Text', cursorBack: 1 },
  { label: 'parseInt()', insert: 'parseInt(, 10)', kind: 'fn', detail: 'Text in Ganzzahl', cursorBack: 5 },
  { label: 'parseFloat()', insert: 'parseFloat()', kind: 'fn', detail: 'Text in Kommazahl', cursorBack: 1 },
  { label: 'return', insert: 'return ', kind: 'kw', detail: 'Rückgabewert' },
  { label: 'true', insert: 'true', kind: 'kw', detail: 'Wahr' },
  { label: 'false', insert: 'false', kind: 'kw', detail: 'Falsch' },
  { label: 'null', insert: 'null', kind: 'kw', detail: 'Kein Wert' },
  { label: 'async', insert: 'async ', kind: 'kw', detail: 'Asynchrone Funktion' },
  { label: 'await', insert: 'await ', kind: 'kw', detail: 'Auf Promise warten' },
];

const JS_DOT: CompletionItem[] = [
  { label: 'log()', insert: 'log()', kind: 'fn', detail: 'Ausgabe (console)', cursorBack: 1 },
  { label: 'map()', insert: 'map((x) => )', kind: 'fn', detail: 'Jedes Element umwandeln', cursorBack: 1 },
  { label: 'filter()', insert: 'filter((x) => )', kind: 'fn', detail: 'Elemente filtern', cursorBack: 1 },
  { label: 'reduce()', insert: 'reduce((acc, x) => acc + x, 0)', kind: 'fn', detail: 'Zu einem Wert zusammenfassen' },
  { label: 'forEach()', insert: 'forEach((x) => {\n    \n})', kind: 'fn', detail: 'Für jedes Element ausführen' },
  { label: 'find()', insert: 'find((x) => )', kind: 'fn', detail: 'Ersten Treffer finden', cursorBack: 1 },
  { label: 'includes()', insert: 'includes()', kind: 'fn', detail: 'Prüfen ob enthalten', cursorBack: 1 },
  { label: 'push()', insert: 'push()', kind: 'fn', detail: 'Hinten anfügen', cursorBack: 1 },
  { label: 'slice()', insert: 'slice()', kind: 'fn', detail: 'Teilstück kopieren', cursorBack: 1 },
  { label: 'sort()', insert: 'sort((a, b) => a - b)', kind: 'fn', detail: 'Numerisch sortieren' },
  { label: 'join()', insert: 'join(", ")', kind: 'fn', detail: 'Zu String verbinden', cursorBack: 2 },
  { label: 'split()', insert: 'split(" ")', kind: 'fn', detail: 'String aufteilen', cursorBack: 2 },
  { label: 'length', insert: 'length', kind: 'var', detail: 'Anzahl Elemente / Zeichen' },
  { label: 'toFixed()', insert: 'toFixed(2)', kind: 'fn', detail: 'Nachkommastellen formatieren' },
];

const JAVA_ITEMS: CompletionItem[] = [
  { label: 'System.out.println()', insert: 'System.out.println();', kind: 'fn', detail: 'Zeile ausgeben', cursorBack: 2 },
  { label: 'System.out.print()', insert: 'System.out.print();', kind: 'fn', detail: 'Ohne Umbruch ausgeben', cursorBack: 2 },
  { label: 'public static void main', insert: 'public static void main(String[] args) {\n    \n}', kind: 'snip', detail: 'Einstiegspunkt' },
  { label: 'for (int i = 0; …)', insert: 'for (int i = 0; i < n; i++) {\n    \n}', kind: 'snip', detail: 'Zählschleife' },
  { label: 'if / else', insert: 'if (bedingung) {\n    \n} else {\n    \n}', kind: 'snip', detail: 'Verzweigung' },
  { label: 'while', insert: 'while (bedingung) {\n    \n}', kind: 'snip', detail: 'While-Schleife' },
  { label: 'Math.max()', insert: 'Math.max(, )', kind: 'fn', detail: 'Maximum zweier Zahlen', cursorBack: 3 },
  { label: 'Math.min()', insert: 'Math.min(, )', kind: 'fn', detail: 'Minimum zweier Zahlen', cursorBack: 3 },
  { label: 'Math.abs()', insert: 'Math.abs()', kind: 'fn', detail: 'Betrag', cursorBack: 1 },
  { label: 'Math.sqrt()', insert: 'Math.sqrt()', kind: 'fn', detail: 'Quadratwurzel', cursorBack: 1 },
  { label: 'Math.pow()', insert: 'Math.pow(, )', kind: 'fn', detail: 'Potenz', cursorBack: 3 },
  { label: 'String', insert: 'String ', kind: 'kw', detail: 'Zeichenkette' },
  { label: 'int', insert: 'int ', kind: 'kw', detail: 'Ganzzahl (32 Bit)' },
  { label: 'double', insert: 'double ', kind: 'kw', detail: 'Kommazahl (64 Bit)' },
  { label: 'boolean', insert: 'boolean ', kind: 'kw', detail: 'Wahrheitswert' },
  { label: 'public', insert: 'public ', kind: 'kw', detail: 'Öffentlich sichtbar' },
  { label: 'private', insert: 'private ', kind: 'kw', detail: 'Nur in dieser Klasse' },
  { label: 'static', insert: 'static ', kind: 'kw', detail: 'Klassenmethode/-feld' },
  { label: 'void', insert: 'void ', kind: 'kw', detail: 'Kein Rückgabewert' },
  { label: 'return', insert: 'return ', kind: 'kw', detail: 'Wert zurückgeben' },
  { label: 'new', insert: 'new ', kind: 'kw', detail: 'Objekt erzeugen' },
  { label: 'class', insert: 'class ', kind: 'kw', detail: 'Klasse definieren' },
  { label: 'ArrayList<>', insert: 'ArrayList<>', kind: 'fn', detail: 'Dynamische Liste', cursorBack: 1 },
  { label: 'HashMap<>', insert: 'HashMap<>', kind: 'fn', detail: 'Schlüssel-Wert-Tabelle', cursorBack: 1 },
];

const JAVA_DOT: CompletionItem[] = [
  { label: 'println()', insert: 'println();', kind: 'fn', detail: 'Zeile ausgeben', cursorBack: 2 },
  { label: 'print()', insert: 'print();', kind: 'fn', detail: 'Ohne Zeilenumbruch', cursorBack: 2 },
  { label: 'length()', insert: 'length()', kind: 'fn', detail: 'String-Länge' },
  { label: 'length', insert: 'length', kind: 'var', detail: 'Array-Länge' },
  { label: 'equals()', insert: 'equals()', kind: 'fn', detail: 'Inhalt vergleichen', cursorBack: 1 },
  { label: 'charAt()', insert: 'charAt()', kind: 'fn', detail: 'Zeichen an Position', cursorBack: 1 },
  { label: 'substring()', insert: 'substring()', kind: 'fn', detail: 'Teilstring', cursorBack: 1 },
  { label: 'add()', insert: 'add()', kind: 'fn', detail: 'In Liste einfügen', cursorBack: 1 },
  { label: 'get()', insert: 'get()', kind: 'fn', detail: 'Element holen', cursorBack: 1 },
  { label: 'size()', insert: 'size()', kind: 'fn', detail: 'Anzahl Elemente' },
  { label: 'toString()', insert: 'toString()', kind: 'fn', detail: 'Als Text' },
];

const SQL_ITEMS: CompletionItem[] = [
  { label: 'SELECT', insert: 'SELECT ', kind: 'kw', detail: 'Spalten auswählen' },
  { label: 'FROM', insert: 'FROM ', kind: 'kw', detail: 'Tabelle angeben' },
  { label: 'WHERE', insert: 'WHERE ', kind: 'kw', detail: 'Zeilen filtern' },
  { label: 'JOIN', insert: 'JOIN ', kind: 'kw', detail: 'Tabellen verknüpfen' },
  { label: 'LEFT JOIN', insert: 'LEFT JOIN ', kind: 'kw', detail: 'Alle linken Zeilen behalten' },
  { label: 'ON', insert: 'ON ', kind: 'kw', detail: 'Verknüpfungsbedingung' },
  { label: 'GROUP BY', insert: 'GROUP BY ', kind: 'kw', detail: 'Nach Spalte gruppieren' },
  { label: 'HAVING', insert: 'HAVING ', kind: 'kw', detail: 'Gruppen filtern' },
  { label: 'ORDER BY', insert: 'ORDER BY ', kind: 'kw', detail: 'Sortieren (ASC / DESC)' },
  { label: 'LIMIT', insert: 'LIMIT ', kind: 'kw', detail: 'Anzahl Zeilen begrenzen' },
  { label: 'DISTINCT', insert: 'DISTINCT ', kind: 'kw', detail: 'Nur eindeutige Werte' },
  { label: 'AS', insert: 'AS ', kind: 'kw', detail: 'Spalten-/Tabellen-Alias' },
  { label: 'AND', insert: 'AND ', kind: 'kw', detail: 'Beide Bedingungen wahr' },
  { label: 'OR', insert: 'OR ', kind: 'kw', detail: 'Eine Bedingung wahr' },
  { label: 'DESC', insert: 'DESC', kind: 'kw', detail: 'Absteigend sortieren' },
  { label: 'ASC', insert: 'ASC', kind: 'kw', detail: 'Aufsteigend sortieren' },
  { label: 'COUNT(*)', insert: 'COUNT(*)', kind: 'fn', detail: 'Zeilen zählen' },
  { label: 'SUM()', insert: 'SUM()', kind: 'fn', detail: 'Summe berechnen', cursorBack: 1 },
  { label: 'AVG()', insert: 'AVG()', kind: 'fn', detail: 'Durchschnitt berechnen', cursorBack: 1 },
  { label: 'MIN()', insert: 'MIN()', kind: 'fn', detail: 'Kleinster Wert', cursorBack: 1 },
  { label: 'MAX()', insert: 'MAX()', kind: 'fn', detail: 'Größter Wert', cursorBack: 1 },
  { label: 'ROUND()', insert: 'ROUND(, 2)', kind: 'fn', detail: 'Auf Nachkommastellen runden', cursorBack: 4 },
  { label: 'SELECT … FROM … WHERE', insert: 'SELECT *\nFROM \nWHERE \nORDER BY ;', kind: 'snip', detail: 'Standard-Abfrage' },
  { label: 'GROUP BY + COUNT', insert: 'SELECT spalte, COUNT(*) AS anzahl\nFROM \nGROUP BY spalte\nORDER BY anzahl DESC;', kind: 'snip', detail: 'Gruppieren & Zählen' },
];

export const PLAYGROUND_QUICK_COMMANDS: Record<string, { label: string; insert: string; cursorBack?: number }[]> = {
  python: [
    { label: 'print()', insert: 'print()', cursorBack: 1 },
    { label: 'for-Schleife', insert: 'for i in range(5):\n    print(i)' },
    { label: 'def Funktion', insert: 'def f(x):\n    return x * 2' },
    { label: 'if / else', insert: 'if x > 0:\n    print("positiv")\nelse:\n    print("sonst")' },
    { label: 'len()', insert: 'len()', cursorBack: 1 },
  ],
  javascript: [
    { label: 'console.log()', insert: 'console.log()', cursorBack: 1 },
    { label: 'const', insert: 'const x = ' },
    { label: '.map()', insert: '.map(x => x)', cursorBack: 1 },
    { label: '.filter()', insert: '.filter(x => x > 0)', cursorBack: 1 },
    { label: 'for-Schleife', insert: 'for (let i = 0; i < 5; i++) {\n    console.log(i);\n}' },
  ],
  java: [
    { label: 'System.out.println()', insert: 'System.out.println();', cursorBack: 2 },
    { label: 'for-Schleife', insert: 'for (int i = 0; i < 5; i++) {\n    \n}' },
    { label: 'if / else', insert: 'if (x > 0) {\n    \n} else {\n    \n}' },
    { label: 'Math.max()', insert: 'Math.max(, )', cursorBack: 3 },
  ],
  sql: [
    { label: 'SELECT *', insert: 'SELECT *\nFROM ' },
    { label: 'WHERE', insert: 'WHERE ' },
    { label: 'JOIN … ON', insert: 'JOIN tabelle t ON ' },
    { label: 'GROUP BY', insert: 'GROUP BY ' },
    { label: 'ORDER BY DESC', insert: 'ORDER BY  DESC', cursorBack: 5 },
    { label: 'COUNT(*)', insert: 'COUNT(*)' },
  ],
};

function parseSqlSchema(schema: string): { table: string; cols: string[] }[] {
  const out: { table: string; cols: string[] }[] = [];
  for (const m of schema.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z_]\w*)\s*\(([^)]+)\)/gi)) {
    const cols = m[2]
      .split(',')
      .map((c) => c.trim().split(/\s+/)[0])
      .filter(Boolean);
    out.push({ table: m[1], cols });
  }
  return out;
}

/** Extracts SQL table aliases from query (`FROM kunden k`, `JOIN produkte AS p`). */
function parseSqlAliases(code: string): Map<string, string> {
  const map = new Map<string, string>();
  const reserved = new Set(['WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON', 'GROUP', 'ORDER', 'LIMIT', 'HAVING', 'SET', 'VALUES']);
  for (const m of code.matchAll(/\b(?:FROM|JOIN)\s+([A-Za-z_]\w*)(?:\s+(?:AS\s+)?([A-Za-z_]\w*))?/gi)) {
    const tbl = m[1];
    const alias = m[2];
    map.set(tbl.toLowerCase(), tbl);
    if (alias && !reserved.has(alias.toUpperCase())) {
      map.set(alias.toLowerCase(), tbl);
    }
  }
  return map;
}

/** Extracts locally declared variable / function names from the current code. */
function extractLocalIdentifiers(code: string, lang: string): string[] {
  const names = new Set<string>();
  const add = (n?: string) => {
    if (n && n.length >= 2 && !/^\d/.test(n)) names.add(n);
  };
  if (lang === 'python') {
    for (const m of code.matchAll(/^\s*(?:def|class)\s+([A-Za-z_]\w*)/gm)) add(m[1]);
    for (const m of code.matchAll(/^\s*([A-Za-z_]\w*)\s*=/gm)) add(m[1]);
    for (const m of code.matchAll(/\bfor\s+([A-Za-z_]\w*)\s+in\b/g)) add(m[1]);
  } else if (lang === 'javascript' || lang === 'js') {
    for (const m of code.matchAll(/\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g)) add(m[1]);
  } else if (lang === 'java') {
    for (const m of code.matchAll(/\b(?:int|double|float|long|boolean|char|String|var|ArrayList|List|Map|HashMap)\s+(?:<[^>]+>\s+)?([A-Za-z_]\w*)/g)) add(m[1]);
  }
  return [...names];
}

/** Computes ranked autocomplete suggestions at `cursor` inside `code`. */
export function getCompletions(
  code: string,
  cursor: number,
  lang: string,
  opts?: { sqlSchema?: string; force?: boolean },
): CompletionResult | null {
  const before = code.slice(0, cursor);
  const normLang = lang.toLowerCase();

  // Check if cursor is right after `obj.` or `obj.pre`
  const dotMatch = /([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)?$/.exec(before);
  if (dotMatch) {
    const obj = dotMatch[1];
    const prefix = dotMatch[2] ?? '';
    const from = cursor - prefix.length;
    let pool: CompletionItem[] = [];

    if (normLang === 'sql' && opts?.sqlSchema) {
      const schema = parseSqlSchema(opts.sqlSchema);
      const aliases = parseSqlAliases(code);
      const targetTable = aliases.get(obj.toLowerCase()) ?? obj;
      const tbl = schema.find((t) => t.table.toLowerCase() === targetTable.toLowerCase());
      if (tbl) {
        pool = tbl.cols.map((c) => ({ label: c, insert: c, kind: 'col', detail: `Spalte in ${tbl.table}` }));
      }
    } else if (normLang === 'python') {
      pool = PY_DOT;
    } else if (normLang === 'javascript' || normLang === 'js') {
      pool = JS_DOT;
    } else if (normLang === 'java') {
      pool = JAVA_DOT;
    }

    const q = prefix.toLowerCase();
    const items = pool
      .filter((it) => !q || it.label.toLowerCase().startsWith(q))
      .slice(0, 8);
    return items.length ? { from, prefix, items } : null;
  }

  // Standard identifier prefix
  const wordMatch = /([A-Za-z_$][\w$]*)$/.exec(before);
  const prefix = wordMatch?.[1] ?? '';
  if (!opts?.force && prefix.length < 1) return null;
  const from = cursor - prefix.length;

  let base: CompletionItem[] = [];
  if (normLang === 'python') base = [...PY_ITEMS];
  else if (normLang === 'javascript' || normLang === 'js') base = [...JS_ITEMS];
  else if (normLang === 'java') base = [...JAVA_ITEMS];
  else if (normLang === 'sql') {
    base = [...SQL_ITEMS];
    if (opts?.sqlSchema) {
      const schema = parseSqlSchema(opts.sqlSchema);
      for (const t of schema) {
        base.push({ label: t.table, insert: t.table, kind: 'table', detail: `Tabelle (${t.cols.join(', ')})` });
        for (const c of t.cols) {
          base.push({ label: c, insert: c, kind: 'col', detail: `Spalte · ${t.table}` });
        }
      }
    }
  }

  // Add locally declared identifiers (deduplicated)
  const seen = new Set(base.map((b) => b.label.toLowerCase()));
  for (const id of extractLocalIdentifiers(code, normLang)) {
    if (id === prefix || seen.has(id.toLowerCase())) continue;
    seen.add(id.toLowerCase());
    base.push({ label: id, insert: id, kind: 'var', detail: 'Eigener Bezeichner' });
  }

  const q = prefix.toLowerCase();
  const ranked = base
    .filter((it) => {
      if (!q) return true;
      const lbl = it.label.toLowerCase();
      if (lbl === q && it.insert.trim().toLowerCase() === q) return false; // already typed verbatim
      return lbl.startsWith(q) || lbl.includes(q);
    })
    .sort((a, b) => {
      const aStarts = a.label.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.label.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.label.length - b.label.length;
    })
    .slice(0, 8);

  return ranked.length ? { from, prefix, items: ranked } : null;
}

/** Extracts a 1-based line number from Python / JS / Java / SQL error output, if present. */
export function extractErrorLine(errorText: string): number | null {
  if (!errorText) return null;
  const patterns = [
    /\bline\s+(\d+)\b/i,
    /\bZeile\s+(\d+)\b/i,
    /Solution\.java:(\d+):/i,
    /<anonymous>:(\d+):\d+/,
  ];
  for (const re of patterns) {
    const m = re.exec(errorText);
    if (m) {
      const n = Number(m[1]);
      if (Number.isInteger(n) && n >= 1) return n;
    }
  }
  return null;
}

/**
 * Computes the inline watermark ("ghost text") suffix shown right after the caret for the active completion.
 * Returns null if the cursor is mid-text on the line or the candidate doesn't extend the typed prefix cleanly.
 */
export function computeGhostText(
  code: string,
  cursor: number,
  compFrom: number,
  insertText: string,
): { firstLine: string; extraLines: string[]; baseIndent: string } | null {
  if (!insertText || cursor < compFrom) return null;
  const lineEndIdx = code.indexOf('\n', cursor);
  const restOfLine = lineEndIdx === -1 ? code.slice(cursor) : code.slice(cursor, lineEndIdx);
  // Only render inline ghost text when nothing non-whitespace follows on the same line
  if (restOfLine.trim().length > 0) return null;

  const typed = code.slice(compFrom, cursor);
  if (typed.length > 0 && !insertText.toLowerCase().startsWith(typed.toLowerCase())) {
    return null;
  }

  const suffix = insertText.slice(typed.length);
  if (!suffix) return null;

  const lineStart = code.lastIndexOf('\n', compFrom - 1) + 1;
  const baseIndent = /^\s*/.exec(code.slice(lineStart, compFrom))?.[0] ?? '';
  const parts = suffix.split('\n');
  const firstLine = parts[0];
  let extraLines = parts.slice(1);

  // Avoid overlapping existing code on subsequent lines: only show extra lines when following lines are blank/absent
  if (extraLines.length > 0 && lineEndIdx !== -1) {
    const afterLines = code.slice(lineEndIdx + 1).split('\n');
    const collides = extraLines.some((_, idx) => (afterLines[idx] ?? '').trim().length > 0);
    if (collides) {
      extraLines = [];
    }
  }

  return { firstLine, extraLines, baseIndent };
}
