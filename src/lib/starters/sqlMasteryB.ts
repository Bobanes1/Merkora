/**
 * Offline SQL & Relational Databases course (`starter-sql-mastery`) — PART 2:
 * Stages 4–6 · 12 deep lessons (`ssql-l13`..`ssql-l24`) · 3 stage tests · 3 stage projects · 3 Markdown sheets.
 * Every `lang: 'sql'` code task is verified directly against SQLite (`sql.js`) via `runSql` + `sameRows`.
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

/* ============================================================================
   SHARED SQLITE SCHEMAS (verified against sql.js)
   ============================================================================ */

const SCHEMA_SHOP = `CREATE TABLE kunden (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  stadt TEXT NOT NULL,
  segment TEXT NOT NULL
);
CREATE TABLE produkte (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  kategorie TEXT NOT NULL,
  preis REAL NOT NULL
);
CREATE TABLE bestellungen (
  id INTEGER PRIMARY KEY,
  kunde_id INTEGER NOT NULL,
  produkt_id INTEGER NOT NULL,
  datum TEXT NOT NULL,
  betrag REAL NOT NULL,
  status TEXT NOT NULL
);
CREATE TABLE retouren (
  id INTEGER PRIMARY KEY,
  bestell_id INTEGER,
  grund TEXT NOT NULL
);
INSERT INTO kunden VALUES
  (1, 'Anna', 'Zürich', 'Pro'),
  (2, 'Ben', 'Bern', 'Standard'),
  (3, 'Clara', 'Basel', 'Pro'),
  (4, 'David', 'Zürich', 'Standard'),
  (5, 'Elena', 'Wien', 'Pro');
INSERT INTO produkte VALUES
  (10, 'SQL-Handbuch', 'Buch', 40),
  (11, 'Datenbank-Kurs', 'Kurs', 120),
  (12, 'Mechanische Tastatur', 'Hardware', 150),
  (13, 'USB-C Hub', 'Hardware', 60),
  (14, 'Monitor-Lampe', 'Hardware', 90);
INSERT INTO bestellungen VALUES
  (101, 1, 11, '2025-01-10', 120, 'bezahlt'),
  (102, 1, 12, '2025-01-22', 150, 'bezahlt'),
  (103, 2, 10, '2025-02-04', 40, 'bezahlt'),
  (104, 3, 12, '2025-02-14', 150, 'bezahlt'),
  (105, 3, 13, '2025-03-01', 60, 'offen'),
  (106, 4, 14, '2025-03-11', 90, 'bezahlt');
INSERT INTO retouren VALUES
  (1, 103, 'Doppelkauf'),
  (2, NULL, 'Ohne Beleg');`;

const SCHEMA_VERKAUF = `CREATE TABLE verkaeufe (
  id INTEGER PRIMARY KEY,
  team TEXT NOT NULL,
  mitarbeiter TEXT NOT NULL,
  monat TEXT NOT NULL,
  betrag INTEGER NOT NULL
);
INSERT INTO verkaeufe VALUES
  (1, 'Nord', 'Lina', '2025-01', 400),
  (2, 'Nord', 'Marco', '2025-01', 600),
  (3, 'Nord', 'Nora', '2025-02', 600),
  (4, 'Nord', 'Timo', '2025-02', 300),
  (5, 'Süd', 'Lea', '2025-01', 500),
  (6, 'Süd', 'Jan', '2025-02', 700),
  (7, 'Süd', 'Mia', '2025-02', 500);`;

const SCHEMA_MONATE = `CREATE TABLE monatsumsatz (
  monat TEXT PRIMARY KEY,
  umsatz INTEGER NOT NULL
);
INSERT INTO monatsumsatz VALUES
  ('2025-01', 1000),
  ('2025-02', 1400),
  ('2025-03', 1200),
  ('2025-04', 1800);`;

const SCHEMA_LAGER = `CREATE TABLE artikel (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  bestand INTEGER NOT NULL,
  preis REAL NOT NULL,
  aktiv INTEGER NOT NULL
);
INSERT INTO artikel VALUES
  (1, 'Kabel', 25, 10.0, 1),
  (2, 'Adapter', 0, 15.0, 0),
  (3, 'Maus', 12, 40.0, 1),
  (4, 'Tastatur', 8, 80.0, 1);`;

const SCHEMA_UNI = `CREATE TABLE studierende (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE kurse (
  id INTEGER PRIMARY KEY,
  titel TEXT NOT NULL,
  ects INTEGER NOT NULL
);
CREATE TABLE belegungen (
  stud_id INTEGER NOT NULL,
  kurs_id INTEGER NOT NULL,
  note REAL NOT NULL,
  PRIMARY KEY (stud_id, kurs_id)
);
INSERT INTO studierende VALUES
  (1, 'Ada'),
  (2, 'Ben'),
  (3, 'Clara');
INSERT INTO kurse VALUES
  (10, 'Datenbanken', 6),
  (20, 'Algorithmen', 6),
  (30, 'Betriebssysteme', 4);
INSERT INTO belegungen VALUES
  (1, 10, 1.3),
  (1, 20, 1.7),
  (2, 10, 2.0),
  (3, 10, 1.0),
  (3, 20, 1.3),
  (3, 30, 1.7);`;

const SCHEMA_3NF = `CREATE TABLE plz_orte (
  plz TEXT PRIMARY KEY,
  ort TEXT NOT NULL
);
CREATE TABLE kunden_3nf (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  plz TEXT NOT NULL REFERENCES plz_orte(plz)
);
CREATE TABLE auftraege_3nf (
  id INTEGER PRIMARY KEY,
  kunde_id INTEGER NOT NULL REFERENCES kunden_3nf(id),
  summe INTEGER NOT NULL
);
INSERT INTO plz_orte VALUES
  ('8001', 'Zürich'),
  ('3011', 'Bern');
INSERT INTO kunden_3nf VALUES
  (1, 'Anna', '8001'),
  (2, 'Ben', '3011'),
  (3, 'Clara', '8001');
INSERT INTO auftraege_3nf VALUES
  (100, 1, 250),
  (101, 1, 150),
  (102, 2, 300),
  (103, 3, 200);`;

const SCHEMA_EVENTS = `CREATE TABLE events (
  id INTEGER PRIMARY KEY,
  typ TEXT NOT NULL,
  erstellt_am TEXT NOT NULL,
  dauer_ms INTEGER NOT NULL
);
INSERT INTO events VALUES
  (1, 'login', '2024-12-30', 42),
  (2, 'query', '2025-01-05', 180),
  (3, 'login', '2025-01-12', 35),
  (4, 'query', '2025-02-01', 95),
  (5, 'export', '2025-02-18', 410);`;

const SCHEMA_KONTEN = `CREATE TABLE konten (
  id INTEGER PRIMARY KEY,
  inhaber TEXT NOT NULL,
  saldo INTEGER NOT NULL CHECK (saldo >= 0)
);
INSERT INTO konten VALUES
  (1, 'Anna', 500),
  (2, 'Ben', 200);`;

const SCHEMA_SAAS = `CREATE TABLE kunden (
  id INTEGER PRIMARY KEY,
  firma TEXT NOT NULL,
  land TEXT NOT NULL
);
CREATE TABLE rechnungen (
  id INTEGER PRIMARY KEY,
  kunde_id INTEGER NOT NULL,
  monat TEXT NOT NULL,
  betrag INTEGER NOT NULL,
  status TEXT NOT NULL
);
INSERT INTO kunden VALUES
  (1, 'AlpenTech', 'CH'),
  (2, 'RheinCloud', 'DE'),
  (3, 'DonauData', 'AT'),
  (4, 'IsarLabs', 'DE'),
  (5, 'LimmatAI', 'CH');
INSERT INTO rechnungen VALUES
  (1, 1, '2025-01', 500, 'bezahlt'),
  (2, 1, '2025-02', 700, 'bezahlt'),
  (3, 2, '2025-01', 900, 'bezahlt'),
  (4, 2, '2025-02', 400, 'storniert'),
  (5, 3, '2025-01', 600, 'bezahlt'),
  (6, 4, '2025-01', 300, 'bezahlt'),
  (7, 4, '2025-02', 500, 'bezahlt'),
  (8, 5, '2025-02', 450, 'bezahlt');`;

export function buildSqlMasteryStagesB(now: number): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const ctePipelineDiagram: Diagram = {
    type: 'flow',
    title: 'Mehrstufige Analyse-Pipeline mit CTEs (WITH ... AS)',
    steps: [
      'Rohdaten (bestellungen)',
      'CTE 1: bezahlte_bestellungen filtern',
      'CTE 2: kunden_umsatz gruppieren',
      'Hauptabfrage: Top-Kunden auswählen & sortieren',
    ],
  };

  const btreeDiagram: Diagram = {
    type: 'hierarchy',
    title: 'Aufbau eines B-Tree-Index (Suche nach ID 42)',
    root: 'Wurzel-Knoten [30 | 70]',
    children: [
      { label: 'Knoten [< 30]', children: ['Blatt: 5, 12, 24'] },
      { label: 'Knoten [30..69]', children: ['Blatt: 35, 42 -> Zeile #814'] },
      { label: 'Knoten [>= 70]', children: ['Blatt: 71, 88, 95'] },
    ],
    highlight: 'Blatt: 35, 42 -> Zeile #814',
  };

  const normalFormDiagram: Diagram = {
    type: 'flow',
    title: 'Schrittweise Normalisierung von 0NF bis 3NF',
    steps: [
      '0NF: Wiederholgruppen in einer Zelle',
      '1NF: Atomare Werte (1 Wert pro Zelle)',
      '2NF: Keine Teilabhängigkeit vom PK',
      '3NF: Keine transitive Abhängigkeit',
    ],
  };

  /* ============================================================================
     STUFE 4: UNTERABFRAGEN, CTEs & WINDOW FUNCTIONS
     ============================================================================ */

  const s4: Stage = {
    id: 'ssql-st4',
    name: 'Stufe 4: Unterabfragen, CTEs & Window Functions',
    goal: 'Verschachtelte Abfragen sicher einsetzen (inkl. NULL-Falle bei NOT IN vs. NOT EXISTS), komplexe Analysen mit CTEs lesbar strukturieren und Rankings, laufende Summen, LAG/LEAD sowie Top-N pro Gruppe mit Window Functions lösen.',
    sheet: `# SQL Stufe 4 – Spickzettel: Subqueries, CTEs & Window Functions

- **Skalare Subquery:** Liefert genau **1 Zeile, 1 Spalte** (z. B. \`WHERE preis > (SELECT AVG(preis) FROM produkte)\`).
- **\`IN\` vs. \`EXISTS\` & die \`NULL\`-Falle:** \`NOT IN (1, 2, NULL)\` ergibt **immer leer** (weil \`x != NULL\` zu \`UNKNOWN\` wird!). Lösung: **\`NOT EXISTS (SELECT 1 FROM ... WHERE ...)\`** ist \`NULL\`-sicher und bricht beim ersten Treffer ab.
- **CTEs (\`WITH name AS (...)\`):** Benannte Zwischenergebnisse für genau eine Abfrage – macht tiefe Verschachtelungen von oben nach unten lesbar und erlaubt mehrere aufeinander aufbauende Schritte (\`WITH a AS (...), b AS (SELECT ... FROM a)\`).
- **Window Functions (\`OVER (...)\`):** Berechnen Kennzahlen über ein Fenster von Zeilen, **ohne** die Zeilen wie \`GROUP BY\` zusammenzufalten!
  - \`PARTITION BY spalte\`: bildet getrennte Fenster pro Gruppe.
  - \`ORDER BY spalte\`: legt die Reihenfolge innerhalb jedes Fensters fest.
- **Ranking-Trio bei Gleichstand \`[600, 600, 400]\`:**
  - \`ROW_NUMBER()\`: \`1, 2, 3\` (eindeutig fortlaufend)
  - \`RANK()\`: \`1, 1, 3\` (Lücke nach Gleichstand)
  - \`DENSE_RANK()\`: \`1, 1, 2\` (keine Lücke)
- **Laufende Summe & Zeitvergleich:** \`SUM(umsatz) OVER (ORDER BY monat)\` kumuliert Zeile für Zeile; \`LAG(umsatz) OVER (ORDER BY monat)\` holt den Vorgängerwert, \`LEAD(...)\` den Nachfolger.
- **Top-N pro Gruppe:** Window Functions dürfen **nicht** direkt ins \`WHERE\`! Stattdessen in einer **CTE** berechnen (\`rn = ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ... DESC)\`) und außen filtern (\`WHERE rn <= 2\`).`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'ssql-l13',
        title: 'Subqueries im WHERE, FROM & SELECT (Skalar, IN & EXISTS vs. NOT IN bei NULL)',
        goal: 'Skalare Unterabfragen, Listen-Subqueries und korrelierte EXISTS-Prüfungen gezielt einsetzen und die gefährliche NOT-IN-NULL-Falle sicher vermeiden.',
        set: makeSet('ssql-l13-set', now, {
          kind: 'java',
          topic: 'Subqueries: Skalar, IN & EXISTS',
          intro: 'Manchmal kennst du den Filterwert erst nach einer ersten Berechnung – genau dafür lassen sich SQL-Abfragen ineinander schachteln.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Verschwundene Bestellungen im Retouren-Report',
            role: 'Data Analyst im E-Commerce-Team',
            setting: 'Ein Bericht soll alle Bestellungen zeigen, die noch NICHT retourniert wurden. Doch `WHERE id NOT IN (SELECT bestell_id FROM retouren)` liefert plötzlich 0 Zeilen!',
            goal: 'Unterabfragen im WHERE, FROM und SELECT sicher bauen und die `NOT IN`-`NULL`-Falle per `NOT EXISTS` lösen.',
          },
          glossary: [
            { term: 'Skalare Subquery', def: 'Eine Unterabfrage, die genau einen einzigen Wert (1 Zeile × 1 Spalte) zurückgibt, z. B. den Durchschnittspreis.' },
            { term: 'Korrelierte Subquery', def: 'Eine Unterabfrage, die auf eine Spalte der äußeren Abfrage verweist und logisch pro äußerer Zeile ausgewertet wird.' },
            { term: 'EXISTS / NOT EXISTS', def: 'Prüft lediglich, ob die Unterabfrage mindestens eine Zeile findet (TRUE/FALSE) – vollkommen immun gegen NULL-Werte.' },
            { term: 'Derived Table (FROM-Subquery)', def: 'Eine Unterabfrage in der FROM-Klausel, die wie eine temporäre Tabelle mit Alias weiterverarbeitet wird.' },
          ],
          hook: {
            title: 'Erst tippen: Warum liefert NOT IN hier 0 Zeilen?',
            text: 'In `retouren` stehen die `bestell_id`-Werte `103` und `NULL` (eine Retoure ohne Beleg). Was liefert:\n```sql\nSELECT id FROM bestellungen\nWHERE id NOT IN (SELECT bestell_id FROM retouren);\n```',
            analogy: 'Wenn du fragst „Ist 101 sicher ungleich 103 UND sicher ungleich unbekannt?“, lautet die Antwort nicht „Ja“, sondern „Weiß man nicht!“.',
            check: {
              type: 'choice',
              q: 'Wie viele Zeilen gibt diese `NOT IN`-Abfrage zurück, obwohl 5 Bestellungen gar nicht retourniert wurden?',
              options: ['0 Zeilen', '5 Zeilen', '6 Zeilen'],
              correct: 0,
              why: '`id NOT IN (103, NULL)` bedeutet `id != 103 AND id != NULL`. Da `id != NULL` immer `UNKNOWN` ist, scheitert die gesamte `WHERE`-Bedingung für jede einzelne Zeile!',
            },
          },
          bites: [
            {
              title: 'Drei Plätze für Subqueries: WHERE, FROM & SELECT',
              text: 'Eine **Subquery** (Unterabfrage) ist ein vollständiges `SELECT` in runden Klammern innerhalb einer anderen Abfrage. Am häufigsten steht sie an drei Stellen: (1) Im **`WHERE`** als Vergleichswert – z. B. skalar `WHERE preis > (SELECT AVG(preis) FROM produkte)` oder als Liste `WHERE kunde_id IN (SELECT id FROM kunden WHERE stadt = \'Zürich\')`. (2) Im **`FROM`** als abgeleitete Tabelle (*Derived Table*) mit Alias, um ein Zwischenergebnis weiter zu aggregieren. (3) Im **`SELECT`** als skalarer Wert pro Zeile (z. B. Differenz zum Gesamtdurchschnitt).',
              analogy: 'Wie eine verschachtelte Rechenklammer in der Mathematik: Erst wird der innere Ausdruck berechnet, dann nutzt der äußere Ausdruck genau dieses Ergebnis.',
              takeaway: 'Skalare Subqueries liefern 1 Wert (`=`, `>`), Listen-Subqueries mehrere Werte (`IN`), Derived Tables im `FROM` liefern eine ganze Zwischentabelle.',
              pitfall: 'Gibt eine skalare Subquery hinter `=` oder `>` plötzlich mehr als eine Zeile zurück, bricht SQL (je nach Engine) mit Fehler ab oder vergleicht stillschweigend nur die erste Zeile!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Subquery-Form eignet sich für `WHERE preis > (...)`?',
                options: [
                  'Eine skalare Subquery, die genau 1 Zahl zurückgibt (z. B. `SELECT AVG(preis) FROM produkte`)',
                  'Eine Subquery, die alle Spalten (`SELECT *`) und 100 Zeilen liefert',
                  'Eine Subquery ohne runde Klammern',
                ],
                correct: 0,
                why: 'Der Operator `>` erwartet einen einzelnen Vergleichswert (Skalar) – genau 1 Zeile und 1 Spalte.',
              },
            },
            {
              title: 'Korrelierte Subqueries & EXISTS',
              text: 'Manche Unterabfragen laufen unabhängig einmal vorab (unkorreliert). Eine **korrelierte Subquery** dagegen greift über den Tabellen-Alias auf die aktuelle Zeile der äußeren Abfrage zu – zum Beispiel: `WHERE EXISTS (SELECT 1 FROM bestellungen b WHERE b.kunde_id = k.id)`. **`EXISTS`** fragt nicht nach den Spaltenwerten selbst, sondern nur: *Gibt es mindestens eine passende Zeile?* Sobald die Datenbank den ersten Treffer findet, bricht sie die innere Suche sofort ab (*Short-Circuit*).',
              analogy: 'Um zu prüfen, ob ein Buch in der Bibliothek vorhanden ist, reicht der erste Treffer im Regal – du musst nicht alle Exemplare zählen.',
              takeaway: '`EXISTS (SELECT 1 FROM ... WHERE korrelation)` prüft effizient auf Existenz und bricht beim ersten Treffer ab.',
              pitfall: 'Vergiss in einer korrelierten Subquery nie klare Tabellen-Aliase (`k`, `b`) – sonst bindet ein Spaltenname versehentlich an die falsche Tabelle!',
              check: {
                type: 'tf',
                statement: 'Bei `EXISTS (SELECT 1 FROM ...)` ist die `1` nur ein Platzhalter, weil `EXISTS` ausschließlich prüft, ob mindestens eine Zeile existiert.',
                answer: true,
                why: 'Genau! `EXISTS` wertet nur aus, ob das innere Ergebnis nicht leer ist – die projizierten Spalten spielen keine Rolle.',
              },
            },
            {
              title: 'Die berüchtigte NOT-IN-NULL-Falle',
              text: 'SQL nutzt dreiwertige Logik: `TRUE`, `FALSE` und `UNKNOWN` (bei `NULL`). Steht in der Ergebnisliste einer Subquery auch nur **ein einziger `NULL`-Wert**, wird `x NOT IN (103, NULL)` zu `x != 103 AND x != NULL` ausgewertet. Da jeder Vergleich mit `NULL` zu `UNKNOWN` wird, liefert `NOT IN` **gar keine Zeilen**! **`NOT EXISTS`** dagegen vergleicht über eine `WHERE`-Bedingung (`r.bestell_id = b.id`): Zeilen mit `r.bestell_id IS NULL` matchen schlicht nicht – und alle nicht retournierten Bestellungen bleiben sauber im Ergebnis.',
              analogy: 'Ein einziger unleserlicher Eintrag auf einer Verbotsliste blockiert bei `NOT IN` alle Gäste; `NOT EXISTS` prüft dagegen gezielt, ob dein Name auf der Liste steht.',
              takeaway: 'Für Negationen („nicht in anderer Tabelle“) im Zweifel immer `NOT EXISTS` statt `NOT IN` verwenden – das schützt zuverlässig vor `NULL`-Bugs!',
              contrast: {
                myth: '`NOT IN` und `NOT EXISTS` liefern immer exakt dasselbe Ergebnis.',
                reality: 'Sobald die Unterabfrage auch nur einen `NULL`-Wert enthalten kann, liefert `NOT IN` 0 Zeilen, während `NOT EXISTS` korrekt weiterarbeitet.',
                why: 'In SQL ist `wert != NULL` nicht `TRUE`, sondern `UNKNOWN` – und `WHERE` verwirft alles außer `TRUE`.',
              },
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welcher Operator ist auch bei `NULL`-Werten in der Unterabfrage sicher für Ausschluss-Prüfungen?',
                answer: ['NOT EXISTS'],
                options: ['NOT EXISTS', 'NOT IN', 'IS NOT', 'EXCEPT ALL'],
                why: '`NOT EXISTS` prüft auf Existenz passender Zeilen und wird durch `NULL`-Werte in der Referenztabelle nicht vergiftet.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei wichtigsten Arten von Unterabfragen im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Subquery-Typen in SQL',
                columns: [
                  {
                    title: 'Skalar (1×1)',
                    items: ['Genau 1 Wert als Ergebnis', 'Für =, >, < im WHERE/SELECT', 'Beispiel: > (SELECT AVG(preis)...)'],
                  },
                  {
                    title: 'Liste (N×1)',
                    items: ['Eine Spalte, viele Zeilen', 'Für IN (...) im WHERE', 'Vorsicht: NOT IN bricht bei NULL!'],
                  },
                  {
                    title: 'Korreliert (EXISTS)',
                    items: ['Verweist auf äußere Zeile', 'Prüft nur Existenz (TRUE/FALSE)', 'NULL-sicher & Short-Circuit'],
                  },
                ],
              },
            },
            {
              caption: 'Warum ein einziges NULL in `retouren.bestell_id` das gesamte `NOT IN` leerfegt.',
              diagram: {
                type: 'decision',
                title: 'Entscheidung: IN vs. EXISTS',
                question: 'Prüfst du auf Ausschluss (NOT) mit möglicher NULL-Spalte?',
                yes: 'Immer NOT EXISTS verwenden (NULL-sicher!)',
                no: {
                  question: 'Ist die Unterabfrage klein und garantierter NOT NULL?',
                  yes: 'IN ist kurz und gut lesbar',
                  no: 'EXISTS / JOIN bevorzugen (oft schneller)',
                },
              },
            },
          ],
          example: {
            problem: 'Finde alle Kunden (`name`), die mindestens eine Bestellung aufgegeben haben, sowie alle Bestellungen (`id`), die **nicht** in `retouren` stehen – trotz `NULL` in `retouren.bestell_id`.',
            steps: [
              'Für „mindestens eine Bestellung“ korrelieren wir `kunden k` mit `bestellungen b` über `b.kunde_id = k.id` in `EXISTS`.',
              'Für „nicht retourniert“ vermeiden wir `NOT IN` (wegen `(2, NULL, \'Ohne Beleg\')`) und nutzen `NOT EXISTS`.',
              'In `NOT EXISTS (SELECT 1 FROM retouren r WHERE r.bestell_id = b.id)` fällt die `NULL`-Zeile einfach durch das `=`-Prädikat heraus.',
              'Mit `ORDER BY b.id` sorgen wir für eine reproduzierbare Ausgabe.',
            ],
            code: `SELECT b.id
FROM bestellungen b
WHERE NOT EXISTS (
  SELECT 1
  FROM retouren r
  WHERE r.bestell_id = b.id
)
ORDER BY b.id;`,
            answer: 'Liefert die 5 Bestellungen `101, 102, 104, 105, 106` (nur `103` wurde retourniert; die `NULL`-Retoure stört nicht).',
            checkpoint: {
              afterStep: 2,
              question: 'Was passiert bei `WHERE r.bestell_id = b.id`, wenn `r.bestell_id` den Wert `NULL` hat?',
              options: [
                'Der Vergleich ist `UNKNOWN`, die `NULL`-Zeile gilt nicht als Treffer, und `NOT EXISTS` bleibt `TRUE`',
                'SQL wirft einen Laufzeitfehler',
                'Alle Bestellungen werden ausgeschlossen',
              ],
              correct: 0,
              explain: 'Genau deshalb ist `NOT EXISTS` immun gegen `NULL`-Werte in der Referenztabelle!',
            },
            whatIf: {
              question: 'Was wäre, wenn du doch `NOT IN` nutzen müsstest?',
              answer: 'Dann müsstest du `NULL` explizit in der Subquery ausschließen: `WHERE b.id NOT IN (SELECT bestell_id FROM retouren WHERE bestell_id IS NOT NULL)`. `NOT EXISTS` bleibt aber der sauberere Standard.',
            },
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'kunden_bestellungen',
              mode: 'join',
              ask: 'Vergleiche im SQL-Flow-Labor, welche Kunden (z. B. Clara) keine Bestellung haben – genau diese Fälle deckst du in SQL mit `NOT EXISTS` oder `LEFT JOIN ... IS NULL` auf.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Unterabfrage ihrem Subquery-Typ zu.',
              groups: ['Skalare Subquery', 'Listen-Subquery (IN)', 'Korrelierte Subquery (EXISTS)'],
              items: [
                { text: 'WHERE preis > (SELECT AVG(preis) FROM produkte)', group: 0 },
                { text: 'WHERE kunde_id IN (SELECT id FROM kunden WHERE stadt = \'Bern\')', group: 1 },
                { text: 'WHERE EXISTS (SELECT 1 FROM bestellungen b WHERE b.kunde_id = k.id)', group: 2 },
                { text: 'SELECT name, preis - (SELECT MAX(preis) FROM produkte) FROM produkte', group: 0 },
                { text: 'WHERE NOT EXISTS (SELECT 1 FROM retouren r WHERE r.bestell_id = b.id)', group: 2 },
                { text: 'WHERE kategorie IN (SELECT kategorie FROM aktionen)', group: 1 },
              ],
              hints: ['Skalar = 1 einzelner Wert; Korreliert = verweist per Alias auf die äußere Tabelle.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Produkte über dem Durchschnittspreis',
              task: 'Finde `name` und `preis` aller Produkte aus `produkte`, deren `preis` strikt größer ist als der Durchschnittspreis aller Produkte. Sortiere das Ergebnis aufsteigend nach `preis` (`ORDER BY preis ASC`).',
              starter: 'SELECT name, preis\nFROM produkte\n-- Nutze eine skalare Subquery im WHERE und sortiere nach preis ASC\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: [
                'Berechne den Durchschnitt in einer Klammer: `(SELECT AVG(preis) FROM produkte)`.',
                'Vergiss `ORDER BY preis ASC` am Ende nicht.',
              ],
              solution: 'SELECT name, preis FROM produkte WHERE preis > (SELECT AVG(preis) FROM produkte) ORDER BY preis ASC;',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Diese Abfrage soll alle Bestellungen ohne Retoure finden – liefert aber 0 Zeilen, weil eine Retoure `bestell_id = NULL` hat. Finde die fehlerhafte Zeile!',
              steps: [
                'SELECT b.id, b.betrag',
                'FROM bestellungen b',
                'WHERE b.id NOT IN (SELECT bestell_id FROM retouren)',
                'ORDER BY b.id;',
              ],
              errorIndex: 2,
              fixes: [
                '`NOT IN` scheitert bei einem einzigen `NULL` im Ergebnis – besser: `WHERE NOT EXISTS (SELECT 1 FROM retouren r WHERE r.bestell_id = b.id)`.',
                'Man darf in `FROM` keinen Tabellen-Alias `b` vergeben.',
                '`ORDER BY b.id` muss vor `WHERE` stehen.',
              ],
              correctFix: 0,
              hints: ['Welcher Operator wird durch `NULL` in der Ergebnisliste zu `UNKNOWN`?'],
              explain: 'Durch `NULL` in `retouren.bestell_id` wertet `b.id NOT IN (...)` für jede Zeile zu `UNKNOWN` aus. `NOT EXISTS` umgeht diese Falle komplett.',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Kunden ohne einzige Bestellung (NOT EXISTS)',
              task: 'Gib `name` aller Kunden aus `kunden` aus, für die **keine** Zeile in `bestellungen` existiert. Nutze `NOT EXISTS` und sortiere alphabetisch (`ORDER BY name ASC`).',
              starter: 'SELECT k.name\nFROM kunden k\nWHERE NOT EXISTS (\n  -- Korrelierte Subquery auf bestellungen\n)\nORDER BY k.name ASC;\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: [
                'Prüfe innen `SELECT 1 FROM bestellungen b WHERE b.kunde_id = k.id`.',
              ],
              solution: 'SELECT k.name FROM kunden k WHERE NOT EXISTS (SELECT 1 FROM bestellungen b WHERE b.kunde_id = k.id) ORDER BY k.name ASC;',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Nicht retournierte Bestellungen über 100 €',
              task: 'Finde `id` und `betrag` aller Bestellungen aus `bestellungen`, die `betrag >= 100` haben **und** nicht in `retouren` vorkommen (beachte den `NULL`-Eintrag in `retouren`!). Sortiere aufsteigend nach `id`.',
              starter: 'SELECT b.id, b.betrag\nFROM bestellungen b\n-- Kombiniere betrag >= 100 mit NOT EXISTS\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: [
                'Nutze `WHERE b.betrag >= 100 AND NOT EXISTS (SELECT 1 FROM retouren r WHERE r.bestell_id = b.id)`.',
                'Hänge `ORDER BY b.id ASC` an.',
              ],
              solution: 'SELECT b.id, b.betrag FROM bestellungen b WHERE b.betrag >= 100 AND NOT EXISTS (SELECT 1 FROM retouren r WHERE r.bestell_id = b.id) ORDER BY b.id ASC;',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'ssql-l14',
        title: 'Lesbare Abfragen mit CTEs (WITH ... AS) & schrittweiser Datenanalyse',
        goal: 'Verschachtelte Abfragen in klare, benannte CTE-Bausteine zerlegen und mehrstufige Analysen von oben nach unten lesbar aufbauen.',
        set: makeSet('ssql-l14-set', now, {
          kind: 'java',
          topic: 'Common Table Expressions (CTEs)',
          intro: 'Dreifach verschachtelte Subqueries versteht nach zwei Wochen niemand mehr – mit `WITH ... AS (...)` wird SQL zu einer glasklaren Daten-Pipeline.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Spaghetti-SQL im Umsatz-Reporting aufräumen',
            role: 'Analytics Engineer',
            setting: 'Das Finanzteam hat eine unlesbare Subquery-Wand geerbt, die bezahlte Umsätze pro Kunde summiert und dann nur überdurchschnittliche VIP-Kunden ausgibt.',
            goal: 'Die Abfrage in saubere, benannte CTE-Schritte zerlegen, die jedes Teammitglied in 10 Sekunden versteht.',
          },
          glossary: [
            { term: 'CTE (Common Table Expression)', def: 'Ein mit `WITH name AS (...)` definiertes, benanntes Zwischenergebnis, das nur für die unmittelbar folgende Hauptabfrage existiert.' },
            { term: 'Chained CTEs', def: 'Mehrere durch Komma getrennte CTEs im selben WITH-Block, bei denen jede CTE auf vorherige CTEs zugreifen kann.' },
            { term: 'Scope (Gültigkeitsbereich)', def: 'Eine CTE lebt nur für genau ein SQL-Statement – danach verschwindet sie spurlos (anders als eine gespeicherte View).' },
            { term: 'Rekursive CTE', def: 'Mit `WITH RECURSIVE` kann eine CTE auf sich selbst verweisen, z. B. für Baumstrukturen (Organigramme, Kategorien).' },
          ],
          hook: {
            title: 'Erst tippen: Wie liest sich eine CTE?',
            text: 'Vergleiche eine dreifach geschachtelte `FROM (SELECT ... FROM (SELECT ...))`-Abfrage mit:\n```sql\nWITH bezahlt AS (...),\n     kunden_summe AS (SELECT ... FROM bezahlt)\nSELECT * FROM kunden_summe;\n```',
            analogy: 'Wie ein Kochrezept mit nummerierten Vorbereitungsschritten (1. Gemüse schneiden, 2. Soße kochen, 3. Anrichten) statt eines einzigen Endlos-Schachtelsatzes.',
            check: {
              type: 'choice',
              q: 'Wie viele `WITH`-Schlüsselwörter brauchst du, wenn du **drei** aufeinanderfolgende CTEs in einer Abfrage definierst?',
              options: [
                'Genau ein `WITH` am Anfang – die einzelnen CTEs werden durch Kommas getrennt',
                'Drei `WITH`-Blöcke, vor jeder einzelnen CTE ein neues `WITH`',
                'Gar kein `WITH`, man schreibt `DEFINE`',
              ],
              correct: 0,
              why: '`WITH` steht nur ein einziges Mal ganz oben! Danach folgen `cte1 AS (...), cte2 AS (...), cte3 AS (...)` getrennt durch Kommas.',
            },
          },
          bites: [
            {
              title: 'Aufbau einer CTE: WITH name AS (...)',
              text: 'Eine **Common Table Expression (CTE)** beginnt immer mit `WITH`, gefolgt vom gewählten Namen, dem Schlüsselwort `AS` und der Abfrage in Klammern: `WITH bezahlte AS (SELECT * FROM bestellungen WHERE status = \'bezahlt\') SELECT ... FROM bezahlte;`. Direkt nach der schließenden Klammer folgt das eigentliche Haupt-`SELECT` – **ohne** Semikolon dazwischen! Der riesige Vorteil: Du liest die Datenverarbeitung natürlich **von oben nach unten** statt von innen nach außen.',
              analogy: 'Wie Zwischenvariablen in einer Programmiersprache: Du gibst jedem Rechenschritt einen sprechenden Namen.',
              takeaway: 'Eine CTE benennt einen Zwischenschritt klar und macht komplexe Abfragen wartbar und selbstdokumentierend.',
              pitfall: 'Setze niemals ein Semikolon `;` zwischen der CTE-Definition und dem Haupt-`SELECT` – ein Semikolon beendet das Statement sofort und löst einen Syntaxfehler aus.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Eine CTE speichert eine dauerhafte Tabelle auf der Festplatte, die auch in späteren Abfragen noch abrufbar bleibt.',
                answer: false,
                why: 'Falsch! Eine CTE existiert ausschließlich während der Ausführung dieses einen SQL-Statements. Für dauerhafte wiederverwendbare Abfragen nutzt man eine `VIEW`.',
              },
            },
            {
              title: 'CTEs verketten: Schrittweise Datenanalyse',
              text: 'Die wahre Stärke von CTEs zeigt sich bei mehrstufigen Analysen: Du trennst sie einfach per **Komma** innerhalb desselben `WITH`-Blocks. Zum Beispiel: CTE 1 (`bezahlt`) filtert stornierte/offene Zeilen heraus; CTE 2 (`pro_kunde`) summiert den Umsatz je `kunde_id` aus `bezahlt`; das Haupt-`SELECT` verknüpft `pro_kunde` mit `kunden` und vergleicht jeden Kunden mit `(SELECT AVG(gesamt) FROM pro_kunde)`! Da CTE 2 bereits `pro_kunde` heißt, kannst du sie im Haupt-`SELECT` sogar **mehrfach referenzieren** – ohne Code zu duplizieren.',
              analogy: 'Wie eine Fabrik-Fertigungsstraße: Station 1 reinigt das Rohmaterial, Station 2 zählt und bündelt es, Station 3 vergleicht die Pakete.',
              takeaway: 'Jede CTE übernimmt genau eine klare Aufgabe (Filtern → Aggregieren → Vergleichen/Joinen) – und kann im selben Statement mehrfach genutzt werden.',
              pitfall: 'Kein Komma nach der *letzten* CTE vor dem Haupt-`SELECT`! Ein überflüssiges Komma vor `SELECT` ist der häufigste Tippfehler.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was ist ein Vorteil einer CTE gegenüber einer Derived Table (`FROM (SELECT ...)`)?',
                options: [
                  'Dieselbe CTE lässt sich in derselben Abfrage mehrfach referenzieren (z. B. im `FROM` und in einer Subquery), ohne sie zweimal zu schreiben',
                  'CTEs umgehen alle `WHERE`-Filter automatisch',
                  'CTEs funktionieren nur ohne `GROUP BY`',
                ],
                correct: 0,
                why: 'Eine einmal definierte CTE kannst du sowohl im Haupt-`FROM` als auch z. B. in `WHERE umsatz > (SELECT AVG(umsatz) FROM cte)` wiederverwenden!',
              },
            },
            {
              title: 'Ausblick: CTE vs. View & Rekursive CTEs',
              text: 'Wann brauchst du eine **CTE** und wann eine **View** (`CREATE VIEW`)? Eine CTE ist perfekt für eine *einzelne* Analyse-Abfrage oder Zwischenrechnung (lokal, ad-hoc). Brauchen zehn verschiedene Berichte oder Teams exakt dieselbe Berechnungslogik immer wieder, gehört sie in eine **View**. Außerdem gibt es **rekursive CTEs** (`WITH RECURSIVE`), mit denen SQL sogar ganze Hierarchien (z. B. Kategoriebäume, Mitarbeiter→Vorgesetzter-Ketten oder Zahlenreihen 1..100) elegant durchlaufen kann.',
              analogy: 'CTE = Notizzettel für eine Aufgabe; View = laminiertes Merkblatt an der Wand für das ganze Team.',
              takeaway: 'Einmalige komplexe Analyse → CTE; dauerhaft geteilte Geschäftslogik → View; Baumstrukturen → `WITH RECURSIVE`.',
              contrast: {
                myth: 'CTEs sind immer automatisch schneller als Subqueries oder JOINs.',
                reality: 'CTEs verbessern vor allem die Lesbarkeit und Struktur; der Query-Optimizer entscheidet selbst, ob er die CTE einbettet (*inlined*) oder zwischenspeichert (*materialisiert*).',
                why: 'Für Geschwindigkeit zählen Indizes und gute Filter – CTEs sind primär ein Architektur-Werkzeug für Menschen.',
              },
              check: {
                type: 'gap',
                prompt: 'Mit welchem Zusatz durchläuft eine CTE selbstbezüglich Baumstrukturen wie Organigramme?',
                answer: ['RECURSIVE', 'WITH RECURSIVE'],
                options: ['RECURSIVE', 'REPEAT', 'LOOP', 'CASCADE'],
                why: '`WITH RECURSIVE` kombiniert einen Start-Anker (`UNION ALL`) mit einem rekursiven Schritt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Schrittweise Datenanalyse mit zwei verketteten CTEs von oben nach unten.',
              diagram: ctePipelineDiagram,
            },
            {
              caption: 'Wann welches Werkzeug passt: Subquery, CTE oder View.',
              diagram: {
                type: 'compare',
                title: 'Subquery vs. CTE vs. View',
                columns: [
                  { title: 'Subquery', items: ['Direkt im WHERE/SELECT', 'Kurz für einfache Checks', 'Schwer lesbar bei Schachtelung'] },
                  { title: 'CTE (WITH)', items: ['Gilt für 1 Statement', 'Verkettbar & mehrfach nutzbar', 'Top für mehrstufige Analysen'] },
                  { title: 'View', items: ['Dauerhaft im Schema gespeichert', 'Für viele Abfragen & Teams', 'Kapselt Standard-Logik'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Ermittle alle Kunden (`name`, `gesamt`), deren Summe aller **bezahlten** Bestellungen mindestens `150` beträgt.',
            steps: [
              'Schritt 1 (CTE `bezahlte_umsatz`): Filtere `bestellungen` auf `status = \'bezahlt\'` und summiere `SUM(betrag) AS gesamt` pro `kunde_id`.',
              'Schritt 2 (Hauptabfrage): Verknüpfe `kunden k` per `INNER JOIN bezahlte_umsatz u ON u.kunde_id = k.id`.',
              'Schritt 3: Filtere außen auf `WHERE u.gesamt >= 150` und sortiere absteigend nach `u.gesamt DESC, k.name ASC`.',
            ],
            code: `WITH bezahlte_umsatz AS (
  SELECT kunde_id, SUM(betrag) AS gesamt
  FROM bestellungen
  WHERE status = 'bezahlt'
  GROUP BY kunde_id
)
SELECT k.name, u.gesamt
FROM kunden k
JOIN bezahlte_umsatz u ON u.kunde_id = k.id
WHERE u.gesamt >= 150
ORDER BY u.gesamt DESC, k.name ASC;`,
            answer: 'Anna (270) und Clara (150) – Claras offene Bestellung (60) wurde sauber ausgeschlossen.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum filtern wir `status = \'bezahlt\'` bereits in der CTE statt erst nach dem `GROUP BY`?',
              options: [
                'Weil offene Bestellungen gar nicht erst in die Kunden-Summe einfließen dürfen',
                'Weil `WHERE` im Haupt-`SELECT` bei CTEs verboten ist',
                'Weil `SUM()` sonst immer `0` liefert',
              ],
              correct: 0,
              explain: 'Erst filtern, dann aggregieren: Nur bezahlte Bestellungen gehören in die Umsatzsumme.',
            },
            whatIf: {
              question: 'Wie findest du zusätzlich nur die Kunden über dem Durchschnitt aller bezahlten Kunden-Summen?',
              answer: 'Du referenzierst dieselbe CTE ein zweites Mal im `WHERE`: `WHERE u.gesamt > (SELECT AVG(gesamt) FROM bezahlte_umsatz)` – ganz ohne doppelten Aggregationscode!',
            },
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'studierende_kurse',
              mode: 'group',
              ask: 'Aktiviere im Labor erst `WHERE punkte >= 80` und danach `GROUP BY` – genau diese Stufenfolge lagerst du bei großen Abfragen sauber in verkettete CTEs aus.',
            },
          ],
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die Bausteine einer mehrstufigen CTE-Abfrage in die syntaktisch korrekte Reihenfolge.',
              items: [
                'WITH bezahlt AS (SELECT kunde_id, betrag FROM bestellungen WHERE status = \'bezahlt\'),',
                'summen AS (SELECT kunde_id, SUM(betrag) AS gesamt FROM bezahlt GROUP BY kunde_id)',
                'SELECT k.name, s.gesamt',
                'FROM kunden k JOIN summen s ON s.kunde_id = k.id',
                'ORDER BY s.gesamt DESC;',
              ],
              hints: ['`WITH` steht ganz oben, zwischen den beiden CTEs steht ein Komma, vor dem Haupt-`SELECT` steht kein Komma.'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Diese CTE-Abfrage meldet einen Syntaxfehler. Welche Zeile verursacht ihn?',
              steps: [
                'WITH pro_team AS (',
                '  SELECT team, SUM(betrag) AS summe FROM verkaeufe GROUP BY team',
                '),',
                'SELECT team, summe FROM pro_team ORDER BY summe DESC;',
              ],
              errorIndex: 2,
              fixes: [
                'Nach der letzten CTE darf vor `SELECT` kein Komma stehen – hier gehört nur `)` hin.',
                'In einer CTE darf kein `GROUP BY` verwendet werden.',
                'Vor `SELECT` muss ein zweites `WITH` stehen.',
              ],
              correctFix: 0,
              hints: ['Schau genau auf das Zeichen direkt hinter der schließenden Klammer der einzigen CTE.'],
              explain: 'Ein Komma trennt mehrere CTEs voneinander – nach der *letzten* CTE folgt direkt das Haupt-`SELECT` ohne Komma.',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Team-Gesamtumsatz über dem Schnitt (CTE)',
              task: 'Schreibe eine CTE `team_summen` auf `verkaeufe`, die `team` und `SUM(betrag) AS gesamt` berechnet. Gib dann im Haupt-`SELECT` alle Teams (`team`, `gesamt`) aus, deren `gesamt` größer ist als der Durchschnitt aller Team-Summen. Sortiere aufsteigend nach `team`.',
              starter: 'WITH team_summen AS (\n  -- team und SUM(betrag) AS gesamt\n)\nSELECT team, gesamt\nFROM team_summen\n-- WHERE gesamt > (...)\nORDER BY team ASC;\n',
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'In der CTE: `SELECT team, SUM(betrag) AS gesamt FROM verkaeufe GROUP BY team`.',
                'Im Haupt-`SELECT`: `WHERE gesamt > (SELECT AVG(gesamt) FROM team_summen)`.',
              ],
              solution: 'WITH team_summen AS (SELECT team, SUM(betrag) AS gesamt FROM verkaeufe GROUP BY team) SELECT team, gesamt FROM team_summen WHERE gesamt > (SELECT AVG(gesamt) FROM team_summen) ORDER BY team ASC;',
            },
            {
              type: 'annotate',
              level: 2,
              mode: 'mark',
              prompt: 'Markiere in dieser Abfrage die **CTE-Definition**, die **Wiederverwendung der CTE** und die **Sortierung**.',
              sourceTitle: 'VIP-Kunden-Analyse mit CTE',
              markup: '[[WITH kunden_umsatz AS (SELECT kunde_id, SUM(betrag) AS total FROM bestellungen WHERE status = \'bezahlt\' GROUP BY kunde_id)|cte_def|Definiert das benannte Zwischenergebnis einmalig.]]\nSELECT k.name, u.total\nFROM kunden k\nJOIN [[kunden_umsatz u|cte_reuse|Erste Nutzung der CTE als Join-Quelle.]] ON u.kunde_id = k.id\nWHERE u.total > (SELECT AVG(total) FROM [[kunden_umsatz|cte_reuse|Zweite Nutzung derselben CTE ohne Code-Duplikation.]])\n[[ORDER BY u.total DESC|sort|Sortiert die Top-Kunden absteigend.]];',
              tags: [
                { id: 'cte_def', label: 'CTE-Definition' },
                { id: 'cte_reuse', label: 'CTE-Wiederverwendung' },
                { id: 'sort', label: 'Sortierung' },
              ],
              hints: ['Die CTE `kunden_umsatz` wird oben definiert und zweimal im Haupt-SELECT verwendet.'],
              explain: 'Genau diese Wiederverwendbarkeit derselben CTE macht mehrstufige Vergleichsabfragen kurz und fehlerfrei.',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Zwei verkettete CTEs für Pro-Kunden-Report',
              task: 'Nutze **zwei verkettete CTEs** auf `kunden` und `bestellungen`: (1) `bezahlt` wählt alle Zeilen aus `bestellungen` mit `status = \'bezahlt\'`. (2) `pro_umsatz` verknüpft `kunden` (`segment = \'Pro\'`) per `LEFT JOIN` mit `bezahlt` und summiert `COALESCE(SUM(b.betrag), 0) AS umsatz` pro `k.name`. Gib am Ende `name` und `umsatz` aus `pro_umsatz` aus, sortiert nach `umsatz DESC, name ASC`.',
              starter: 'WITH bezahlt AS (\n  -- bezahlte Bestellungen\n),\npro_umsatz AS (\n  -- Pro-Kunden LEFT JOIN bezahlt\n)\nSELECT name, umsatz\nFROM pro_umsatz\nORDER BY umsatz DESC, name ASC;\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: [
                'CTE 1: `SELECT kunde_id, betrag FROM bestellungen WHERE status = \'bezahlt\'`.',
                'CTE 2: `SELECT k.name, COALESCE(SUM(b.betrag), 0) AS umsatz FROM kunden k LEFT JOIN bezahlt b ON b.kunde_id = k.id WHERE k.segment = \'Pro\' GROUP BY k.id, k.name`.',
              ],
              solution: "WITH bezahlt AS (SELECT kunde_id, betrag FROM bestellungen WHERE status = 'bezahlt'), pro_umsatz AS (SELECT k.name, COALESCE(SUM(b.betrag), 0) AS umsatz FROM kunden k LEFT JOIN bezahlt b ON b.kunde_id = k.id WHERE k.segment = 'Pro' GROUP BY k.id, k.name) SELECT name, umsatz FROM pro_umsatz ORDER BY umsatz DESC, name ASC;",
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'ssql-l15',
        title: 'Window Functions Teil 1: OVER (PARTITION BY ... ORDER BY ...), ROW_NUMBER, RANK & DENSE_RANK',
        goal: 'Zeilenweise Kennzahlen ohne Zeilenverlust mit OVER() berechnen und den exakten Unterschied zwischen ROW_NUMBER(), RANK() und DENSE_RANK() bei Gleichstand beherrschen.',
        set: makeSet('ssql-l15-set', now, {
          kind: 'java',
          topic: 'Window Functions: OVER, PARTITION BY & Ranking',
          intro: '`GROUP BY` faltet zehn Zeilen zu einer zusammen – **Window Functions** behalten jede einzelne Zeile und kleben trotzdem Gruppenwerte und Ranglisten daneben!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Vertriebs-Rangliste pro Team ohne Zeilenverlust',
            role: 'BI-Entwickler:in',
            setting: 'Das Management will eine Tabelle aller Verkäufe inkl. Mitarbeitername, Team, Betrag UND dem Rang innerhalb des jeweiligen Teams – inklusive fairer Behandlung bei Gleichstand.',
            goal: '`OVER (PARTITION BY ... ORDER BY ...)` und das Ranking-Trio sicher einsetzen.',
          },
          glossary: [
            { term: 'Window Function (Fensterfunktion)', def: 'Eine Funktion mit `OVER (...)`, die über eine verwandte Zeilenmenge rechnet, aber für jede Eingabezeile eine eigene Ausgabezeile behält.' },
            { term: 'PARTITION BY', def: 'Teilt die Zeilen in unabhängige Fenster (z. B. pro Team), sodass Zählung oder Summe in jeder Gruppe neu bei 1 bzw. 0 startet.' },
            { term: 'ROW_NUMBER()', def: 'Vergibt streng eindeutige Plätze 1, 2, 3, … – auch bei gleichen Werten gibt es keinen geteilten Platz.' },
            { term: 'RANK() vs. DENSE_RANK()', def: 'Bei Gleichstand vergeben beide denselben Rang; `RANK()` lässt danach Plätze aus (1, 1, 3), `DENSE_RANK()` zählt lückenlos weiter (1, 1, 2).' },
          ],
          hook: {
            title: 'Erst tippen: Was vergibt RANK() bei Gleichstand?',
            text: 'Im Team Nord liegen die Umsätze bei `600`, `600`, `400`, `300`. Zwei Personen teilen sich Platz 1 (`600`). Welchen Rang bekommt der Wert `400` bei **`RANK()`** vs. **`DENSE_RANK()`**?',
            analogy: 'Bei Olympia teilen sich zwei Athleten Gold (Platz 1) – Silber entfällt, der nächste bekommt Bronze (Platz 3 = `RANK()`). Ohne Lücke wäre es Platz 2 (`DENSE_RANK()`).',
            check: {
              type: 'choice',
              q: 'Welche Rangfolge liefert **`RANK()`** für `[600, 600, 400, 300]`?',
              options: ['1, 1, 3, 4', '1, 1, 2, 3', '1, 2, 3, 4'],
              correct: 0,
              why: '`RANK()` überspringt Platz 2 (Olympia-Prinzip: 1, 1, 3, 4). `DENSE_RANK()` liefert `1, 1, 2, 3`, `ROW_NUMBER()` liefert `1, 2, 3, 4`.',
            },
          },
          bites: [
            {
              title: 'GROUP BY vs. Window Function (OVER)',
              text: 'Ein klassisches `GROUP BY team` schmilzt alle Zeilen eines Teams zu einer einzigen Summenzeile zusammen – einzelne Mitarbeiter verschwinden. Eine **Window Function** erkennt man immer am Schlüsselwort **`OVER (...)`**: `SUM(betrag) OVER (PARTITION BY team)` berechnet dieselbe Teamsumme, schreibt sie aber **neben jede einzelne Mitarbeiter-Zeile**! So kannst du in derselben Zeile den Einzelumsatz direkt durch den Teamumsatz teilen (`100.0 * betrag / SUM(betrag) OVER (PARTITION BY team)`).',
              analogy: '`GROUP BY` presst alle Spielkarten einer Farbe zu einer Summenkarte zusammen; `OVER (PARTITION BY ...)` lässt alle Karten liegen und schreibt die Gruppensumme auf ein Post-it daneben.',
              takeaway: 'Alle Zeilen behalten + Gruppenwert anzeigen = Window Function mit `OVER (...)`!',
              pitfall: 'Ein leeres `OVER ()` ohne `PARTITION BY` nimmt die *gesamte* Tabelle als ein einziges Fenster (praktisch für Anteile am Gesamtumsatz).',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Eine Window Function mit `OVER (PARTITION BY team)` reduziert die Zeilenanzahl der Tabelle genau wie `GROUP BY team`.',
                answer: false,
                why: 'Falsch! Genau das ist der Clou: Window Functions behalten jede einzelne Eingabezeile unverändert bei.',
              },
            },
            {
              title: 'PARTITION BY & ORDER BY im Fenster',
              text: 'In `OVER (PARTITION BY team ORDER BY betrag DESC)` haben die beiden Klauseln völlig verschiedene Aufgaben: **`PARTITION BY team`** zieht unsichtbare Trennwände zwischen den Teams (`Nord` und `Süd` starten jeweils frisch bei Rang 1). **`ORDER BY betrag DESC`** sortiert die Zeilen *innerhalb* jedes Fensters, damit Ranking-Funktionen wissen, wer ganz oben steht. Wichtig: Das `ORDER BY` im `OVER(...)` garantiert **nicht** immer die finale Ausgabereihenfolge der gesamten Abfrage – dafür setzt du am Ende ein eigenes äußeres `ORDER BY`!',
              analogy: '`PARTITION BY` teilt Schüler in Klassenräume auf; das innere `ORDER BY` stellt sie im Raum nach Größe auf.',
              takeaway: '`PARTITION BY` = pro Gruppe neu starten; inneres `ORDER BY` = Reihenfolge für die Fensterfunktion; äußeres `ORDER BY` = finale Sortierung der Ausgabe.',
              pitfall: 'Fehlt bei `ROW_NUMBER()`, `RANK()` oder `DENSE_RANK()` das `ORDER BY` in `OVER (...)`, ist die Rangvergabe willkürlich oder je nach SQL-Engine sogar ein Syntaxfehler!',
              check: {
                type: 'choice',
                q: 'Was passiert, wenn du in `ROW_NUMBER() OVER (ORDER BY betrag DESC)` das `PARTITION BY team` weglässt?',
                options: [
                  'Die Zeilen werden teamübergreifend über die gesamte Tabelle von 1 bis N durchnummeriert',
                  'Die Abfrage liefert 0 Zeilen',
                  'SQL gruppiert automatisch nach der ersten Spalte',
                ],
                correct: 0,
                why: 'Ohne `PARTITION BY` bildet das gesamte Resultset ein einziges großes Fenster.',
              },
            },
            {
              title: 'Das Ranking-Trio: ROW_NUMBER, RANK & DENSE_RANK',
              text: 'Alle drei Funktionen vergeben Plätze anhand des `ORDER BY` im Fenster – sie unterscheiden sich **nur bei Gleichstand (Ties)**: (1) **`ROW_NUMBER()`** vergibt strikt eindeutige Nummern `1, 2, 3, 4` (perfekt für „genau 1 Zeile pro Gruppe“, z. B. Deduplizierung; nutze bei Gleichstand eine zweite Spalte als Tie-Breaker wie `ORDER BY betrag DESC, id ASC`). (2) **`RANK()`** vergibt bei Gleichstand denselben Rang und überspringt nachfolgende Plätze (`1, 1, 3, 4`). (3) **`DENSE_RANK()`** vergibt ebenfalls denselben Rang, lässt aber **keine Lücke** (`1, 1, 2, 3` – ideal für „die 2 höchsten Gehaltsstufen“).',
              analogy: 'Bei zwei punktgleichen Besten: `ROW_NUMBER` lost 1 & 2 aus; `RANK` vergibt 1, 1, 3 (Olympia); `DENSE_RANK` zählt Preisstufen 1, 1, 2.',
              takeaway: 'Genau N Zeilen (Deduplizieren) → `ROW_NUMBER()`; Olympia-Rang → `RANK()`; Top-N-Wertstufen ohne Lücke → `DENSE_RANK()`.',
              contrast: {
                myth: 'Man kann das Ergebnis einer Window Function direkt in derselben Abfrage mit `WHERE rang = 1` filtern.',
                reality: 'Nein! SQL wertet `WHERE` **vor** den Window Functions (im `SELECT`) aus – deshalb wirft `WHERE ROW_NUMBER() OVER (...) = 1` einen Fehler! Man kapselt die Window Function stattdessen in einer **CTE**.',
                why: 'Ausführungsreihenfolge: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → **Window Functions (`SELECT`)** → `ORDER BY`.',
              },
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welche Ranking-Funktion liefert für die Werte `[500, 500, 300]` die Ränge `1, 1, 2`?',
                answer: ['DENSE_RANK', 'DENSE_RANK()'],
                options: ['DENSE_RANK()', 'RANK()', 'ROW_NUMBER()', 'COUNT()'],
                why: '`DENSE_RANK()` vergibt bei Gleichstand denselben Rang und zählt ohne Lücke weiter (`1, 1, 2`).',
              },
            },
          ],
          figures: [
            {
              caption: 'Vergleich von GROUP BY und Window Function auf derselben Verkaufstabelle.',
              diagram: {
                type: 'compare',
                title: 'GROUP BY vs. OVER (PARTITION BY)',
                columns: [
                  { title: 'GROUP BY team', items: ['Faltet Zeilen zusammen', 'Aus 7 Verkäufen werden 2 Zeilen', 'Einzelne Mitarbeiter gehen verloren'] },
                  { title: 'SUM() OVER (PARTITION BY team)', items: ['Behält alle 7 Zeilen', 'Team-Summe steht neben jeder Zeile', 'Direkter Anteil = betrag / team_summe'] },
                ],
              },
            },
            {
              caption: 'Direkter Vergleich der drei Ranking-Funktionen bei identischem Betrag (`600`).',
              diagram: {
                type: 'table',
                title: 'Ranking bei Gleichstand (Team Nord)',
                headers: ['Mitarbeiter', 'Betrag', 'ROW_NUMBER', 'RANK', 'DENSE_RANK'],
                rows: [
                  ['Marco', '600', '1', '1', '1'],
                  ['Nora', '600', '2', '1', '1'],
                  ['Lina', '400', '3', '3', '2'],
                  ['Timo', '300', '4', '4', '3'],
                ],
              },
            },
          ],
          example: {
            problem: 'Erstelle eine Rangliste aller Verkäufe pro `team` nach absteigendem `betrag`, bei der Gleichstände denselben Rang erhalten und **keine** Ranglücken entstehen.',
            steps: [
              'Keine Ranglücke bei Gleichstand bedeutet: wir wählen `DENSE_RANK()`.',
              'Pro Team neu starten heißt: `PARTITION BY team`.',
              'Höchster Betrag auf Platz 1 heißt: `ORDER BY betrag DESC`.',
              'Am Ende sortieren wir die Ausgabe deterministisch mit `ORDER BY team ASC, rang ASC, mitarbeiter ASC`.',
            ],
            code: `SELECT
  team,
  mitarbeiter,
  betrag,
  DENSE_RANK() OVER (PARTITION BY team ORDER BY betrag DESC) AS rang
FROM verkaeufe
ORDER BY team ASC, rang ASC, mitarbeiter ASC;`,
            answer: 'In Nord teilen sich Marco & Nora Rang 1 (600), Lina erhält Rang 2 (400), Timo Rang 3 (300); in Süd startet Jan auf Rang 1 (700), Lea & Mia teilen sich Rang 2 (500).',
            checkpoint: {
              afterStep: 0,
              question: 'Welchen Rang hätte Lina (`400` in Team Nord) bekommen, wenn wir statt `DENSE_RANK()` die Funktion `RANK()` gewählt hätten?',
              options: ['Rang 3 (Platz 2 wird übersprungen)', 'Rang 2', 'Rang 1'],
              correct: 0,
              explain: 'Da Marco und Nora beide Platz 1 belegen, springt `RANK()` für die dritte Person direkt auf Platz 3.',
            },
            whatIf: {
              question: 'Wie findest du aus dieser Rangliste nur die Personen auf `rang = 1`?',
              answer: 'Nicht mit `WHERE DENSE_RANK() ... = 1`! Stattdessen packst du das `SELECT` in eine CTE `WITH r AS (...)` und filterst außen `SELECT * FROM r WHERE rang = 1;`.',
            },
          },
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              level: 1,
              prompt: 'Ordne jede Anforderung der am besten passenden Ranking-Funktion zu.',
              groups: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()'],
              items: [
                { text: 'Genau 1 Zeile pro Benutzer behalten (Duplikate entfernen)', group: 0 },
                { text: 'Sport-Tabelle: Nach zwei 1. Plätzen folgt direkt Platz 3', group: 1 },
                { text: 'Alle Mitarbeiter in den Top-2-Gehaltsstufen ohne Lücke finden', group: 2 },
                { text: 'Seitennummerierung (Pagination): jede Zeile braucht eine eindeutige laufende Nummer', group: 0 },
                { text: 'Preisklassen vergeben: 1, 1, 2 statt 1, 1, 3', group: 2 },
                { text: 'Wettbewerbs-Ranking mit sichtbarer Anzahl besserer Teilnehmer', group: 1 },
              ],
              hints: ['Eindeutige Zeilennummer = ROW_NUMBER; Lücke bei Gleichstand = RANK; lückenlose Stufen = DENSE_RANK.'],
            },
            {
              type: 'order',
              afterBite: 0,
              level: 2,
              prompt: 'Bringe die logische SQL-Ausführungsreihenfolge mit Window Functions in die richtige Reihenfolge (von zuerst bis zuletzt).',
              items: [
                'FROM / JOIN',
                'WHERE (Einzelzeilen filtern)',
                'GROUP BY & HAVING',
                'Window Functions (OVER im SELECT)',
                'ORDER BY & LIMIT',
              ],
              hints: ['Window Functions laufen erst NACH WHERE und GROUP BY – genau deshalb darf eine Window Function nicht im WHERE stehen!'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Warum scheitert diese Abfrage, die den besten Verkauf pro Team finden soll?',
              steps: [
                'SELECT team, mitarbeiter, betrag',
                'FROM verkaeufe',
                'WHERE ROW_NUMBER() OVER (PARTITION BY team ORDER BY betrag DESC) = 1',
                'ORDER BY team;',
              ],
              errorIndex: 2,
              fixes: [
                'Window Functions dürfen nicht im `WHERE` stehen – erst in einer CTE berechnen und dann im äußeren `WHERE` filtern.',
                '`ROW_NUMBER()` braucht einen Spaltennamen in den Klammern, z. B. `ROW_NUMBER(betrag)`.',
                '`PARTITION BY` darf nicht zusammen mit `ORDER BY` verwendet werden.',
              ],
              correctFix: 0,
              hints: ['Wann wird `WHERE` ausgeführt, und wann werden Window Functions berechnet?'],
              explain: '`WHERE` wird ausgewertet, bevor Window Functions existieren. Mit `WITH ranked AS (...) SELECT ... FROM ranked WHERE rn = 1;` klappt es sauber.',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'DENSE_RANK pro Team berechnen',
              task: 'Gib aus `verkaeufe` die Spalten `team`, `mitarbeiter`, `betrag` sowie den lückenlosen Rang `rang` (`DENSE_RANK()`) innerhalb jedes `team` nach absteigendem `betrag` aus. Sortiere das Endergebnis mit `ORDER BY team ASC, rang ASC, mitarbeiter ASC`.',
              starter: 'SELECT team, mitarbeiter, betrag,\n  -- DENSE_RANK() OVER (...) AS rang\nFROM verkaeufe\nORDER BY team ASC, rang ASC, mitarbeiter ASC;\n',
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'Nutze `DENSE_RANK() OVER (PARTITION BY team ORDER BY betrag DESC) AS rang`.',
              ],
              solution: 'SELECT team, mitarbeiter, betrag, DENSE_RANK() OVER (PARTITION BY team ORDER BY betrag DESC) AS rang FROM verkaeufe ORDER BY team ASC, rang ASC, mitarbeiter ASC;',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Einzelbetrag neben Team-Summe',
              task: 'Zeige aus `verkaeufe` für jede Zeile `team`, `mitarbeiter`, `betrag` und die gesamte Team-Umsatzsumme `team_summe` (per `SUM(betrag) OVER (PARTITION BY team)`). Sortiere das Ergebnis nach `id ASC`.',
              starter: 'SELECT team, mitarbeiter, betrag,\n  -- SUM(betrag) OVER (...)\nFROM verkaeufe\nORDER BY id ASC;\n',
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'Schreibe `SUM(betrag) OVER (PARTITION BY team) AS team_summe` – ganz ohne `GROUP BY`!',
              ],
              solution: 'SELECT team, mitarbeiter, betrag, SUM(betrag) OVER (PARTITION BY team) AS team_summe FROM verkaeufe ORDER BY id ASC;',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'ssql-l16',
        title: 'Window Functions Teil 2: Laufende Summen, LAG/LEAD & Top-N pro Gruppe',
        goal: 'Kumulierte Verläufe mit SUM() OVER, Vorperioden-Vergleiche mit LAG()/LEAD() und das Top-N-pro-Gruppe-Muster per CTE + Window Function meistern.',
        set: makeSet('ssql-l16-set', now, {
          kind: 'java',
          topic: 'Laufende Summen, LAG/LEAD & Top-N pro Gruppe',
          intro: 'Monat für Monat kumulieren, Vormonats-Differenzen berechnen und die Top 2 pro Kategorie ziehen – das sind die drei Königsdisziplinen der SQL-Analyse!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'CFO-Dashboard in einer einzigen SQL-Abfrage',
            role: 'Senior Data Analyst',
            setting: 'Das Finanz-Dashboard braucht kumulierte Jahresumsätze, das Wachstum zum Vormonat UND pro Vertriebsteam die zwei stärksten Abschlüsse.',
            goal: 'Laufende Summen, `LAG()`/`LEAD()` und CTE + `ROW_NUMBER()` für Top-N pro Gruppe souverän kombinieren.',
          },
          glossary: [
            { term: 'Laufende Summe (Running Total)', def: 'Kumulierte Summe bis zur aktuellen Zeile: `SUM(umsatz) OVER (ORDER BY monat)`.' },
            { term: 'LAG(spalte, n, default)', def: 'Liest den Wert aus der n-ten Vorgängerzeile im geordneten Fenster (Standard: n = 1, sonst NULL/default).' },
            { term: 'LEAD(spalte, n, default)', def: 'Liest den Wert aus der n-ten Nachfolgerzeile im geordneten Fenster.' },
            { term: 'Top-N pro Gruppe', def: 'Standardmuster aus CTE mit `ROW_NUMBER()`/`DENSE_RANK()` + äußerem `WHERE rn <= N`.' },
          ],
          hook: {
            title: 'Erst tippen: Was liefert LAG() in der allerersten Zeile?',
            text: 'Wir betrachten Monatsumsätze ab `2025-01` (`1000`, `1400`, `1200`). Was gibt `LAG(umsatz) OVER (ORDER BY monat)` für den ersten Monat `2025-01` zurück (ohne dritten Parameter)?',
            analogy: 'Im Januar gibt es im Datensatz noch keinen Vormonat – also schaut `LAG` ins Leere.',
            check: {
              type: 'choice',
              q: 'Welchen Wert liefert `LAG(umsatz) OVER (ORDER BY monat)` in der ersten Zeile?',
              options: ['`NULL` (sofern kein Standardwert wie `0` als 3. Argument angegeben wurde)', '`0` automatisch', 'Einen SQL-Fehler'],
              correct: 0,
              why: 'Ohne Vorgängerzeile liefert `LAG(spalte)` immer `NULL`. Mit `LAG(umsatz, 1, 0)` kannst du bei Bedarf `0` als Fallback festlegen.',
            },
          },
          bites: [
            {
              title: 'Laufende Summen mit SUM() OVER (ORDER BY ...)',
              text: 'Sobald du in `SUM(umsatz) OVER (...)` ein **`ORDER BY monat`** ergänzt, ändert sich das Fenster dramatisch: Statt der Gesamtsumme berechnet SQL für jede Zeile die **laufende Summe** (kumuliert vom Start bis zur aktuellen Zeile)! Bei `[1000, 1400, 1200, 1800]` entsteht `[1000, 2400, 3600, 5400]`. Willst du z. B. einen **gleitenden 3-Monats-Durchschnitt**, steuerst du den Rahmen explizit über `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`.',
              analogy: 'Wie dein Kontostand auf dem Kontoauszug: Jede neue Buchung addiert sich zum bisherigen Zwischenstand.',
              takeaway: '`SUM(x) OVER (PARTITION BY g)` = Gruppensumme; `SUM(x) OVER (PARTITION BY g ORDER BY t)` = laufende Summe über die Zeit `t`!',
              pitfall: 'Achtung bei doppelten Werten im `ORDER BY`: SQLs Standard-Rahmen ist `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` (fasst gleiche Sortierwerte zusammen). Für streng zeilenweises Kumulieren nutze `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Die Monatsumsätze lauten Jan = 1000, Feb = 1400, Mär = 1200. Welchen Wert zeigt `SUM(umsatz) OVER (ORDER BY monat)` im März?',
                options: ['3600', '1200', '5400'],
                correct: 0,
                why: 'Laufende Summe bis März: `1000 + 1400 + 1200 = 3600`.',
              },
            },
            {
              title: 'Zeitvergleiche ohne Self-Join: LAG() & LEAD()',
              text: 'Früher brauchte man für „Umsatz minus Vormonat“ mühsame Self-Joins mit Datumsrechnung. Mit **`LAG(umsatz) OVER (ORDER BY monat)`** greifst du direkt auf die vorherige Zeile im selben Fenster zu – und berechnest die Differenz in einer Zeile: `umsatz - LAG(umsatz) OVER (ORDER BY monat) AS diff`. Das Gegenstück **`LEAD()`** schaut eine Zeile in die Zukunft (z. B. Tage bis zur nächsten Kundenbestellung).',
              analogy: '`LAG()` ist der Rückspiegel auf die vorherige Zeile, `LEAD()` der Blick durch die Windschutzscheibe auf die nächste Zeile.',
              takeaway: '`wert - LAG(wert) OVER (ORDER BY zeit)` berechnet Wachstum/Differenz zur Vorperiode blitzsauber ohne Self-Join.',
              pitfall: 'Vergiss bei mehreren Kunden oder Filialen nicht `PARTITION BY kunde_id` – sonst zieht `LAG()` versehentlich den letzten Monat von Kunde A als Vormonat von Kunde B heran!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Ohne `PARTITION BY kunde_id` kann `LAG(betrag) OVER (ORDER BY datum)` den Umsatz eines anderen Kunden als Vorgängerwert zurückgeben.',
                answer: true,
                why: 'Genau! Erst `PARTITION BY kunde_id` isoliert die Zeitreihe jedes Kunden in einem eigenen Fenster.',
              },
            },
            {
              title: 'Das Top-N-pro-Gruppe-Muster (CTE + ROW_NUMBER)',
              text: 'Eine der häufigsten Fragen in Job-Interviews und im Alltag lautet: *„Gib mir die **Top 2 Verkäufe pro Team**!“* Mit `LIMIT 2` bekommst du nur 2 Zeilen insgesamt – nicht pro Team! Die universelle Lösung kombiniert zwei Bausteine aus Stufe 4: (1) Eine **CTE** nummeriert die Zeilen pro Gruppe absteigend mit `ROW_NUMBER() OVER (PARTITION BY team ORDER BY betrag DESC, id ASC) AS rn`. (2) Das äußere **`SELECT`** filtert einfach `WHERE rn <= 2`! Sollen Gleichstände auf Platz 2 mit rein, ersetzt du `ROW_NUMBER()` durch `DENSE_RANK()`.',
              analogy: 'Erst verteilst du in jeder Abteilung Startnummern 1, 2, 3, … nach Leistung; erst danach lässt du an der Tür alle mit Nummer ≤ 2 herein.',
              takeaway: 'Top-N pro Gruppe = CTE mit `ROW_NUMBER() OVER (PARTITION BY gruppe ORDER BY wert DESC)` + außen `WHERE rn <= N`.',
              contrast: {
                myth: '`GROUP BY team ORDER BY betrag DESC LIMIT 2` liefert die Top 2 Einträge pro Team.',
                reality: '`LIMIT 2` schneidet das gesamte Endergebnis nach 2 Zeilen ab – unabhängig von den Gruppen! Nur CTE + Window Function liefert Top-N *je* Gruppe.',
                why: '`LIMIT` wirkt ganz am Schluss auf die komplette Ergebnistabelle, niemals gruppenweise.',
              },
              check: {
                type: 'gap',
                prompt: 'Im Top-2-pro-Gruppe-Muster filterst du im äußeren `SELECT` auf `WHERE rn <= {{1}}` – welche Spalte muss in `OVER (PARTITION BY ...)` stehen, wenn du Top 2 pro Abteilung willst?',
                answer: ['abteilung'],
                options: ['abteilung', 'rn', 'betrag', 'LIMIT 2'],
                why: '`PARTITION BY abteilung` startet die Nummerierung in jeder Abteilung neu bei 1.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wie laufende Summe (`SUM OVER`) und Vormonats-Differenz (`LAG`) Zeile für Zeile entstehen.',
              diagram: {
                type: 'table',
                title: 'Monatsumsatz: Kumuliert & Differenz zum Vormonat',
                headers: ['Monat', 'Umsatz', 'Laufende Summe', 'LAG(umsatz)', 'Differenz'],
                rows: [
                  ['2025-01', '1000', '1000', 'NULL', 'NULL'],
                  ['2025-02', '1400', '2400', '1000', '+400'],
                  ['2025-03', '1200', '3600', '1400', '-200'],
                  ['2025-04', '1800', '5400', '1200', '+600'],
                ],
              },
            },
            {
              caption: 'Das universelle Top-N-pro-Gruppe-Rezept in vier Schritten.',
              diagram: {
                type: 'flow',
                title: 'Top-N pro Gruppe mit CTE + Window Function',
                steps: [
                  'PARTITION BY gruppe (Fenster bilden)',
                  'ORDER BY metrik DESC (Besten nach oben)',
                  'ROW_NUMBER() AS rn in CTE berechnen',
                  'Außen mit WHERE rn <= N abschneiden',
                ],
              },
            },
          ],
          example: {
            problem: 'Ermittle für jedes `team` aus `verkaeufe` die **Top 2 Verkäufe** (nach höchstem `betrag`, bei Gleichstand niedrigere `id` zuerst).',
            steps: [
              'Wir bauen eine CTE `ranked`, die jedem Verkauf innerhalb seines `team` eine eindeutige `rn` vergibt: `ROW_NUMBER() OVER (PARTITION BY team ORDER BY betrag DESC, id ASC) AS rn`.',
              'Im äußeren `SELECT` wählen wir `team`, `mitarbeiter`, `betrag` aus `ranked`.',
              'Wir filtern auf `WHERE rn <= 2` und sortieren sauber nach `team ASC, rn ASC`.',
            ],
            code: `WITH ranked AS (
  SELECT
    team,
    mitarbeiter,
    betrag,
    ROW_NUMBER() OVER (PARTITION BY team ORDER BY betrag DESC, id ASC) AS rn
  FROM verkaeufe
)
SELECT team, mitarbeiter, betrag
FROM ranked
WHERE rn <= 2
ORDER BY team ASC, rn ASC;`,
            answer: 'Nord: Marco (600), Nora (600) · Süd: Jan (700), Lea (500).',
            checkpoint: {
              afterStep: 0,
              question: 'Warum haben wir `id ASC` als zweites Sortierkriterium im `OVER (ORDER BY ...)` ergänzt?',
              options: [
                'Als deterministischen Tie-Breaker, falls zwei Zeilen im selben Team exakt denselben Betrag haben',
                'Weil `ORDER BY` in SQL immer mindestens zwei Spalten verlangt',
                'Um `NULL`-Werte zu löschen',
              ],
              correct: 0,
              explain: 'In Team Süd haben Lea (id 5) und Mia (id 7) beide `500` – durch `id ASC` ist das Ergebnis auf jeder Datenbank 100 % reproduzierbar.',
            },
            whatIf: {
              question: 'Wie bekämst du bei Gleichstand auf Platz 2 *beide* Personen (Lea UND Mia)?',
              answer: 'Ersetze `ROW_NUMBER()` durch `DENSE_RANK()` (oder `RANK()`) und lass `id ASC` aus dem `ORDER BY` im `OVER(...)` weg – dann teilen sich Lea und Mia Rang 2 und beide erfüllen `rang <= 2`!',
            },
          },
          labs: [],
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Die Monatsumsätze in `monatsumsatz` lauten `2025-01: 1000`, `2025-02: 1400`, `2025-03: 1200`, `2025-04: 1800`. Welchen Wert berechnet `SUM(umsatz) OVER (ORDER BY monat)` für `2025-04`?',
              answer: { type: 'number', value: '5400', tolerance: 0 },
              hints: ['Addiere alle vier Monatsumsätze bis einschließlich April.'],
              steps: ['`1000 + 1400 + 1200 + 1800 = 5400`.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Laufende Umsatzsumme pro Monat',
              task: 'Gib aus `monatsumsatz` für jeden Monat `monat`, `umsatz` und die kumulierte Summe `kumuliert` (`SUM(umsatz) OVER (ORDER BY monat)`) aus. Sortiere aufsteigend nach `monat`.',
              starter: 'SELECT monat, umsatz,\n  -- SUM(umsatz) OVER (...)\nFROM monatsumsatz\nORDER BY monat ASC;\n',
              schema: SCHEMA_MONATE,
              tests: [],
              hints: ['Nutze `SUM(umsatz) OVER (ORDER BY monat) AS kumuliert`.'],
              solution: 'SELECT monat, umsatz, SUM(umsatz) OVER (ORDER BY monat) AS kumuliert FROM monatsumsatz ORDER BY monat ASC;',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Differenz zum Vormonat mit LAG()',
              task: 'Berechne aus `monatsumsatz` die Spalten `monat`, `umsatz` und `veraenderung` (`umsatz - LAG(umsatz) OVER (ORDER BY monat)`). Sortiere aufsteigend nach `monat`.',
              starter: 'SELECT monat, umsatz,\n  -- umsatz - LAG(...)\nFROM monatsumsatz\nORDER BY monat ASC;\n',
              schema: SCHEMA_MONATE,
              tests: [],
              hints: ['`LAG(umsatz) OVER (ORDER BY monat)` holt den Umsatz der vorherigen Zeile (im Januar ergibt die Differenz `NULL`).'],
              solution: 'SELECT monat, umsatz, umsatz - LAG(umsatz) OVER (ORDER BY monat) AS veraenderung FROM monatsumsatz ORDER BY monat ASC;',
            },
            {
              type: 'multi',
              afterBite: 1,
              level: 2,
              prompt: 'Welche Aussagen zu `SUM() OVER`, `LAG()`/`LEAD()` und Top-N pro Gruppe treffen zu? (Wähle alle richtigen)',
              options: [
                '`SUM(betrag) OVER (ORDER BY monat)` berechnet eine laufende Summe statt einer statischen Gesamtsumme.',
                '`LAG(umsatz, 1, 0)` gibt in der ersten Zeile `0` statt `NULL` zurück.',
                'Für Top-3 pro Kategorie kombiniert man eine CTE mit `ROW_NUMBER()`/`DENSE_RANK()` und ein äußeres `WHERE rn <= 3`.',
                '`LEAD()` schaut eine Zeile rückwärts in die Vergangenheit, `LAG()` eine Zeile vorwärts in die Zukunft.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4 genau: Welches Wort bedeutet „hinterherhinken“ (`LAG`) und welches „vorausgehen“ (`LEAD`)?'],
              explain: '`LAG` schaut zurück (Vorgänger), `LEAD` schaut voraus (Nachfolger) – Aussage 4 war genau vertauscht.',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Top-1-Verkauf pro Team (CTE + ROW_NUMBER)',
              task: 'Ermittle mit einer CTE und `ROW_NUMBER()` aus `verkaeufe` genau den **einen** stärksten Verkauf pro `team` (höchster `betrag`, Tie-Breaker `id ASC`). Gib `team`, `mitarbeiter` und `betrag` aus, sortiert nach `team ASC`.',
              starter: 'WITH ranked AS (\n  SELECT team, mitarbeiter, betrag,\n    -- ROW_NUMBER() OVER (...)\n  FROM verkaeufe\n)\nSELECT team, mitarbeiter, betrag\nFROM ranked\n-- WHERE ...\nORDER BY team ASC;\n',
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'Partitioniere nach `team` und sortiere nach `betrag DESC, id ASC`.',
                'Filtere im äußeren `SELECT` mit `WHERE rn = 1`.',
              ],
              solution: 'WITH ranked AS (SELECT team, mitarbeiter, betrag, ROW_NUMBER() OVER (PARTITION BY team ORDER BY betrag DESC, id ASC) AS rn FROM verkaeufe) SELECT team, mitarbeiter, betrag FROM ranked WHERE rn = 1 ORDER BY team ASC;',
            },
          ],
          bossIndex: 4,
        }),
      },
    ],
    test: makeSet('ssql-st4-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 4: Subqueries, CTEs & Window Functions',
      intro: 'Zeige in 5 praxisnahen Aufgaben, dass du Unterabfragen, CTEs, Rankings, laufende Summen und Top-N pro Gruppe sicher beherrschst!',
      tasks: [
        {
          type: 'spotError',
          prompt: 'Warum liefert diese Ausschluss-Abfrage 0 Zeilen, sobald `retouren.bestell_id` einen `NULL`-Wert enthält?',
          steps: [
            'SELECT b.id FROM bestellungen b',
            'WHERE b.id NOT IN (SELECT bestell_id FROM retouren)',
            'ORDER BY b.id;',
          ],
          errorIndex: 1,
          fixes: [
            '`NOT IN` wird bei einem `NULL` im Ergebnis immer `UNKNOWN` – stattdessen `NOT EXISTS` verwenden.',
            'Subqueries sind in `WHERE` generell verboten.',
            '`ORDER BY` darf nicht mit `NOT IN` kombiniert werden.',
          ],
          correctFix: 0,
          hints: ['Denke an SQLs dreiwertige Logik (`TRUE`, `FALSE`, `UNKNOWN`).'],
        },
        {
          type: 'classify',
          prompt: 'Ordne den Ranking-Ergebnissen für `[90, 90, 70, 50]` die richtige Window Function zu.',
          groups: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()'],
          items: [
            { text: '1, 2, 3, 4 (streng fortlaufend)', group: 0 },
            { text: '1, 1, 3, 4 (Olympia-Lücke nach Gleichstand)', group: 1 },
            { text: '1, 1, 2, 3 (lückenlose Stufen)', group: 2 },
            { text: 'Ideal für exakte Deduplizierung auf 1 Zeile pro ID', group: 0 },
          ],
          hints: ['`RANK` springt von 1 auf 3, `DENSE_RANK` zählt dicht 1, 1, 2.'],
        },
        {
          type: 'code',
          lang: 'sql',
          title: 'Stufentest SQL 1: Produkte über dem Schnitt',
          task: 'Gib `name` aller Produkte aus `produkte` aus, deren `preis` größer als der Durchschnittspreis ist. Sortiere alphabetisch (`ORDER BY name ASC`).',
          starter: 'SELECT name\nFROM produkte\n-- WHERE ...\n',
          schema: SCHEMA_SHOP,
          tests: [],
          hints: ['Vergleiche `preis > (SELECT AVG(preis) FROM produkte)`.'],
          solution: 'SELECT name FROM produkte WHERE preis > (SELECT AVG(preis) FROM produkte) ORDER BY name ASC;',
        },
        {
          type: 'code',
          lang: 'sql',
          title: 'Stufentest SQL 2: Laufende Summe & Vormonat',
          task: 'Gib aus `monatsumsatz` die Spalten `monat`, `SUM(umsatz) OVER (ORDER BY monat) AS kumuliert` und `LAG(umsatz, 1, 0) OVER (ORDER BY monat) AS vormonat` aus, sortiert nach `monat ASC`.',
          starter: 'SELECT monat,\n  -- kumuliert und vormonat\nFROM monatsumsatz\nORDER BY monat ASC;\n',
          schema: SCHEMA_MONATE,
          tests: [],
          hints: ['Nutze `LAG(umsatz, 1, 0) OVER (ORDER BY monat)` für `0` statt `NULL` im ersten Monat.'],
          solution: 'SELECT monat, SUM(umsatz) OVER (ORDER BY monat) AS kumuliert, LAG(umsatz, 1, 0) OVER (ORDER BY monat) AS vormonat FROM monatsumsatz ORDER BY monat ASC;',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu CTEs und Window Functions stimmen? (Wähle alle richtigen)',
          options: [
            'CTEs werden mit einem einzigen `WITH` eingeleitet und bei mehreren CTEs per Komma getrennt.',
            'Window Functions verändern die Zeilenanzahl des Ergebnisses nicht.',
            'Um nach dem Ergebnis von `ROW_NUMBER()` zu filtern, kapselt man es in einer CTE und filtert außen mit `WHERE`.',
            'Eine CTE speichert eine dauerhafte physische Tabelle in der Datenbank.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Bleibt eine CTE nach dem Statement bestehen?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 4: SaaS-Umsatz- & Ranking-Analyse mit CTEs & Window Functions',
      brief: 'Dein SaaS-Unternehmen möchte aus den Tabellen `kunden(id, firma, land)` und `rechnungen(id, kunde_id, monat, betrag, status)` eine saubere Management-Auswertung: (1) nur bezahlte Rechnungen berücksichtigen, (2) Gesamtumsatz pro Kunde berechnen, (3) Kunden pro Land mit `DENSE_RANK()` ranken und (4) die Top-1-Firma pro Land sowie den monatlichen kumulierten Gesamtumsatz darstellen.',
      steps: [
        'Formuliere CTE 1 (`bezahlt`), die stornierte Rechnungen herausfiltert.',
        'Formuliere CTE 2 (`kunden_ranking`), die pro Firma und Land summiert und `DENSE_RANK() OVER (PARTITION BY land ORDER BY gesamt DESC)` ergänzt.',
        'Schreibe die Hauptabfrage für die Top-1-Kunden pro Land (`WHERE rang = 1`) – und begründe kurz, warum `WHERE DENSE_RANK() ... = 1` direkt im selben `SELECT` nicht erlaubt ist.',
        'Ergänze eine zweite kleine Abfrage, die den monatlichen bezahlten Umsatz inklusive laufender Summe (`SUM() OVER`) und Vormonats-Differenz (`LAG()`) ausgibt.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Saubere CTE-Kette ohne Syntaxfehler (Filterung auf bezahlte Rechnungen vor Aggregation)', points: 3 },
        { criterion: 'Korrekte Window Function mit PARTITION BY land & ORDER BY gesamt DESC + äußeres WHERE', points: 3 },
        { criterion: 'Korrekte laufende Summe (SUM OVER) & Vormonats-Differenz (LAG) auf Monatsbasis', points: 2 },
        { criterion: 'Fachlich klare Begründung zur SQL-Ausführungsreihenfolge (WHERE vor Window Functions)', points: 2 },
      ],
      starter: `-- Teil 1: Top-1-Kunden pro Land per CTE + DENSE_RANK
WITH bezahlt AS (
  ...
),
kunden_ranking AS (
  ...
)
SELECT ...;

-- Teil 2: Monatsumsatz kumuliert + Vormonats-Differenz
WITH monate AS (
  ...
)
SELECT ...;`,
      solution: `-- Teil 1: Top-1-Kunden pro Land
WITH bezahlt AS (
  SELECT kunde_id, monat, betrag
  FROM rechnungen
  WHERE status = 'bezahlt'
),
kunden_ranking AS (
  SELECT
    k.land,
    k.firma,
    SUM(b.betrag) AS gesamt,
    DENSE_RANK() OVER (PARTITION BY k.land ORDER BY SUM(b.betrag) DESC) AS rang
  FROM kunden k
  JOIN bezahlt b ON b.kunde_id = k.id
  GROUP BY k.id, k.land, k.firma
)
SELECT land, firma, gesamt
FROM kunden_ranking
WHERE rang = 1
ORDER BY land ASC;
-- Begründung: WHERE läuft in SQL vor Window Functions; erst die CTE macht "rang" filterbar.

-- Teil 2: Laufende Summe & Vormonats-Differenz
WITH monate AS (
  SELECT monat, SUM(betrag) AS umsatz
  FROM rechnungen
  WHERE status = 'bezahlt'
  GROUP BY monat
)
SELECT
  monat,
  umsatz,
  SUM(umsatz) OVER (ORDER BY monat) AS kumuliert,
  umsatz - LAG(umsatz) OVER (ORDER BY monat) AS diff_vormonat
FROM monate
ORDER BY monat ASC;`,
    },
  };

  /* ============================================================================
     STUFE 5: DATEN ÄNDERN, SCHEMA-DESIGN & NORMALISIERUNG
     ============================================================================ */

  const s5: Stage = {
    id: 'ssql-st5',
    name: 'Stufe 5: Daten ändern, Schema-Design & Normalisierung',
    goal: 'Daten sicher mit INSERT, UPDATE und DELETE bearbeiten, robuste Tabellen mit Constraints & Foreign Keys entwerfen, 1:1-, 1:n- und n:m-Beziehungen sauber modellieren sowie 1NF–3NF und kontrollierte Denormalisierung meistern.',
    sheet: `# SQL Stufe 5 – Spickzettel: DML, Schema-Design & Normalisierung

- **DML (Daten ändern):**
  - \`INSERT INTO tabelle (sp1, sp2) VALUES (v1, v2);\` — immer Spaltennamen explizit angeben!
  - \`UPDATE tabelle SET preis = preis * 1.1 WHERE id = 3;\` — **nie** ohne \`WHERE\` auf Produktivdaten!
  - \`DELETE FROM tabelle WHERE aktiv = 0;\` — Sicherheits-Ritual: erst \`SELECT * FROM ... WHERE ...\` testen, dann \`DELETE\`/\`UPDATE\`!
- **DDL & Constraints (\`CREATE TABLE\`):**
  - \`PRIMARY KEY\`: eindeutige Zeilen-ID (\`NOT NULL\` + \`UNIQUE\`).
  - \`NOT NULL\`: Pflichtfeld; \`UNIQUE\`: keine Duplikate (z. B. E-Mail); \`CHECK (preis >= 0)\`: Geschäftsregel direkt in der DB; \`DEFAULT\`: Standardwert.
  - \`FOREIGN KEY (kunde_id) REFERENCES kunden(id) ON DELETE RESTRICT | CASCADE | SET NULL\`: erzwingt referentielle Integrität (keine verwaisten Fremdschlüssel!).
- **ER-Modellierung & Kardinalitäten:**
  - **1:1:** Fremdschlüssel mit \`UNIQUE\` (z. B. Mitarbeiter ↔ Ausweis).
  - **1:n:** Fremdschlüssel immer auf der **n-Seite** (z. B. \`bestellungen.kunde_id\` → \`kunden.id\`).
  - **n:m:** Braucht zwingend eine **Zwischentabelle** (Junction Table) mit zusammengesetztem Primärschlüssel \`PRIMARY KEY (stud_id, kurs_id)\` — niemals kommagetrennte Listen wie \`"10,20,30"\` in einer Zelle!
- **Normalisierung (Anomalien vermeiden: Einfüge-, Änderungs-, Löschanomalie):**
  - **1NF:** Jede Zelle enthält genau **einen atomaren Wert** (keine Listen, keine Wiederholspalten \`tag1, tag2, tag3\`).
  - **2NF:** 1NF + jedes Nicht-Schlüssel-Attribut hängt vom **gesamten** (zusammengesetzten) Primärschlüssel ab (keine Teilabhängigkeit).
  - **3NF:** 2NF + **keine transitive Abhängigkeit** zwischen Nicht-Schlüssel-Attributen (z. B. \`kunde_id → plz → ort\` auslagern in \`plz_orte(plz, ort)\`).
- **Kontrollierte Denormalisierung:** Im OLTP-Betrieb (Shop, Buchung) gilt 3NF; für reine Lese-/Analytics-Systeme (Data Warehouse, Star-Schema) darf Redundanz gezielt für schnelle Reports eingesetzt werden.`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'ssql-l17',
        title: 'Daten einfügen, aktualisieren & löschen (INSERT, UPDATE, DELETE & die WHERE-Falle)',
        goal: 'Neue Zeilen sauber einfügen, bestehende Datensätze gezielt ändern oder löschen und produktive Datenverluste durch Sicherheits-Workflows verhindern.',
        set: makeSet('ssql-l17-set', now, {
          kind: 'java',
          topic: 'DML: INSERT, UPDATE & DELETE sicher anwenden',
          intro: 'Lesen (`SELECT`) macht nichts kaputt – beim Schreiben (`INSERT`, `UPDATE`, `DELETE`) entscheidet ein einziges vergessenes `WHERE` über Feierabend oder Nachtschicht!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Unfall im Lagerbestand verhindern',
            role: 'Backend-Entwickler:in im Lager-Team',
            setting: 'Ein Kollege wollte den Preis von genau einem Artikel anpassen – doch nach seinem `UPDATE` kosten plötzlich alle 50.000 Artikel 12 €!',
            goal: '`INSERT`, `UPDATE` und `DELETE` präzise einsetzen und den sicheren „Dry-Run-SELECT → Transaktion → Prüfen“-Workflow verinnerlichen.',
          },
          glossary: [
            { term: 'DML (Data Manipulation Language)', def: 'Die SQL-Befehle zum Einfügen (`INSERT`), Ändern (`UPDATE`) und Löschen (`DELETE`) von Datenzeilen.' },
            { term: 'Dry-Run-SELECT', def: 'Die `WHERE`-Bedingung vor einem `UPDATE` oder `DELETE` zuerst mit `SELECT * FROM ... WHERE ...` testen, um exakt zu sehen, welche Zeilen betroffen sind.' },
            { term: 'Soft Delete', def: 'Statt Zeilen physisch mit `DELETE` zu vernichten, markiert man sie per `UPDATE ... SET aktiv = 0` oder `geloescht_am = CURRENT_TIMESTAMP`.' },
            { term: 'TRUNCATE vs. DELETE', def: '`DELETE` löscht gezielt Zeilen (mit `WHERE` & Trigger/Rollback), während `TRUNCATE` (in Postgres/MySQL) blitzschnell die gesamte Tabelle leert.' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert ohne WHERE?',
            text: 'Ein Entwickler führt auf einer Tabelle mit 10.000 Artikeln aus:\n```sql\nUPDATE artikel SET preis = 12.0;\n```\nWelche Auswirkung hat dieser Befehl?',
            analogy: 'Als würdest du im Supermarkt das Preisschild ohne Regalnummer drucken und auf jedes einzelne Produkt im gesamten Laden kleben.',
            check: {
              type: 'choice',
              q: 'Wie viele Zeilen ändert `UPDATE artikel SET preis = 12.0;`?',
              options: [
                'Alle 10.000 Zeilen in der gesamten Tabelle `artikel` bekommen den Preis `12.0`!',
                'Genau die erste Zeile der Tabelle',
                'SQL verweigert ein `UPDATE` ohne `WHERE` grundsätzlich mit einem Syntaxfehler',
              ],
              correct: 0,
              why: 'Syntaktisch ist `UPDATE` ohne `WHERE` völlig gültiges SQL – und genau deshalb so gefährlich: Es überschreibt gnadenlos **jede einzelne Zeile** der Tabelle!',
            },
          },
          bites: [
            {
              title: 'INSERT INTO: Explizite Spaltenliste ist Pflicht',
              text: 'Mit `INSERT INTO artikel (id, name, bestand, preis, aktiv) VALUES (5, \'Webcam\', 10, 65.0, 1);` fügst du eine neue Zeile ein (mit mehreren Klammern hinter `VALUES` sogar viele auf einmal). Schreibe die **Spaltenliste immer explizit** dazu! Wenn jemand später eine neue Spalte an die Tabelle anhängt, bleibt dein `INSERT` mit Spaltenliste funktionsfähig – ein blindes `INSERT INTO artikel VALUES (...)` bricht sofort oder schreibt Werte in die falsche Spalte.',
              analogy: 'Wie ein beschriftetes Paketformular („Name: …, PLZ: …“): Selbst wenn das Formular ein neues Feld erhält, landet jede Angabe im richtigen Kästchen.',
              takeaway: '`INSERT INTO tabelle (spalte1, spalte2) VALUES (wert1, wert2);` – niemals auf die implizite Spaltenreihenfolge verlassen!',
              pitfall: 'Textwerte stehen in einfachen Anführungszeichen (`\'Webcam\'`), Zahlen ohne Anführungszeichen (`65.0`). Vergiss fehlende Pflichtspalten (`NOT NULL` ohne `DEFAULT`) nicht.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Es ist gute Praxis, bei `INSERT INTO` die Zielspalten explizit in Klammern anzugeben, selbst wenn man alle Spalten befüllt.',
                answer: true,
                why: 'Ja! Explizite Spaltenlisten machen deinen Code lesbarer und schützen vor stillen Fehlern bei späteren Schema-Änderungen.',
              },
            },
            {
              title: 'UPDATE & DELETE: Das goldene WHERE-Sicherheitsritual',
              text: '`UPDATE artikel SET bestand = bestand - 2 WHERE id = 3;` ändert gezielt vorhandene Zeilen; `DELETE FROM artikel WHERE aktiv = 0 AND bestand = 0;` löscht gezielt Zeilen. Beachte den Unterschied: Bei `UPDATE` können neue Werte auch **relativ** zum alten Wert berechnet werden (`preis = preis * 1.1`). Bei `DELETE` gibt es **keinen Papierkorb**! Deshalb befolgen Profis immer dasselbe Ritual: (1) Exakt dieselbe `WHERE`-Bedingung zuerst als `SELECT * FROM ... WHERE ...` ausführen. (2) Zeilenanzahl prüfen. (3) Änderung in einer Transaktion (`BEGIN; ...`) durchführen, Ergebnis prüfen und erst dann mit `COMMIT;` bestätigen.',
              analogy: 'Wie ein Chirurg, der die Schnittstelle vor dem Skalpell deutlich markiert und im Team gegenprüft.',
              takeaway: 'Nie blind `UPDATE`/`DELETE` abfeuern: Erst `SELECT` mit derselben `WHERE`-Klausel prüfen, dann ändern!',
              pitfall: '`DELETE FROM artikel;` ohne `WHERE` löscht sämtliche Zeilen der Tabelle – die Tabellenstruktur selbst bleibt erhalten (anders als `DROP TABLE`, das auch die Tabelle löscht).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was ist der Unterschied zwischen `DELETE FROM artikel;` (ohne `WHERE`) und `DROP TABLE artikel;`?',
                options: [
                  '`DELETE` entfernt alle Datenzeilen, die leere Tabelle bleibt bestehen; `DROP TABLE` löscht die gesamte Tabelle inkl. Struktur und Daten',
                  'Beide machen exakt dasselbe',
                  '`DROP TABLE` löscht nur Zeilen mit `NULL`-Werten',
                ],
                correct: 0,
                why: '`DELETE` ist ein Datenbefehl (DML), `DROP TABLE` ein Strukturbefehl (DDL), der die ganze Tabelle aus dem Schema tilgt.',
              },
            },
            {
              title: 'Soft Delete & Nachvollziehbarkeit in echten Systemen',
              text: 'In Produktivsystemen (Rechnungen, Bestellungen, Nutzerkonten) wird physisches `DELETE` oft bewusst vermieden: Wenn du einen Kunden löschst, verlieren alte Rechnungen ihren Bezug oder Buchprüfungen schlagen fehl. Stattdessen nutzt man häufig **Soft Delete**: Eine Spalte wie `aktiv = 0` oder `geloescht_am = \'2025-03-01\'` markiert Datensätze per `UPDATE` als archiviert, und Abfragen filtern auf `WHERE aktiv = 1`. Physisches `DELETE` bleibt für echte Löschpflichten (z. B. DSGVO-Löschanfrage) oder temporäre Daten reserviert.',
              analogy: 'Wie einen Vertrag im Aktenordner „Archiv“ abzulegen statt ihn sofort durch den Schredder zu jagen.',
              takeaway: 'Überlege vor jedem `DELETE`: Brauche ich diese Zeile jemals für Rechnungen, Historie oder Wiederherstellung? Wenn ja → Soft Delete!',
              contrast: {
                myth: 'Gelöschte Zeilen lassen sich nach einem `COMMIT` per einfachem `UNDO`-Befehl in SQL zurückholen.',
                reality: 'SQL kennt nach `COMMIT` kein `UNDO`! Ohne vorherige Transaktion (`ROLLBACK`) oder ein aktuelles Backup sind physisch gelöschte Daten verloren.',
                why: 'Genau deshalb sind `WHERE`-Prüfung, Transaktionen und automatische Backups unverzichtbar.',
              },
              check: {
                type: 'gap',
                prompt: 'Wie nennt man das Muster, Datensätze per `UPDATE ... SET aktiv = 0` zu deaktivieren statt sie physisch zu löschen?',
                answer: ['Soft Delete', 'Soft-Delete'],
                options: ['Soft Delete', 'Hard Drop', 'Cascade Delete', 'Auto Rollback'],
                why: 'Soft Delete bewahrt referentielle Integrität und ermöglicht einfache Wiederherstellung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei DML-Befehle zum Schreiben und ihre sichere Grundform.',
              diagram: {
                type: 'compare',
                title: 'DML-Werkzeugkasten: INSERT, UPDATE, DELETE',
                columns: [
                  { title: 'INSERT INTO', items: ['Legt neue Zeilen an', 'Immer mit Spaltenliste', 'VALUES (..., ...)'] },
                  { title: 'UPDATE ... SET', items: ['Ändert bestehende Zeilen', 'Rechnen erlaubt: preis * 1.1', 'IMMER mit WHERE absichern!'] },
                  { title: 'DELETE FROM', items: ['Entfernt Datenzeilen', 'Kein Papierkorb nach COMMIT', 'Vorher per SELECT testen!'] },
                ],
              },
            },
            {
              caption: 'Der sichere 5-Schritte-Workflow für Datenänderungen in Produktion.',
              diagram: {
                type: 'flow',
                title: 'Sicherer UPDATE/DELETE-Workflow',
                steps: [
                  '1. SELECT * mit exakt demselben WHERE testen',
                  '2. Betroffene Zeilenanzahl prüfen',
                  '3. Transaktion starten (BEGIN)',
                  '4. UPDATE / DELETE ausführen & nachprüfen',
                  '5. COMMIT (oder ROLLBACK bei Fehler)',
                ],
              },
            },
          ],
          example: {
            problem: 'Füge in `artikel` den neuen Artikel `(5, \'Webcam\', 10, 65.0, 1)` ein, erhöhe den Preis von `Kabel` (`id = 1`) auf `12.0` und prüfe das Ergebnis.',
            steps: [
              'Wir fügen die neue Zeile mit expliziter Spaltenliste ein: `INSERT INTO artikel (id, name, bestand, preis, aktiv) VALUES (5, \'Webcam\', 10, 65.0, 1);`.',
              'Wir aktualisieren gezielt `id = 1` per `UPDATE artikel SET preis = 12.0 WHERE id = 1;`.',
              'Wir prüfen die Tabelle abschließend mit `SELECT id, name, bestand, preis FROM artikel ORDER BY id ASC;`.',
            ],
            code: `INSERT INTO artikel (id, name, bestand, preis, aktiv)
VALUES (5, 'Webcam', 10, 65.0, 1);

UPDATE artikel
SET preis = 12.0
WHERE id = 1;

SELECT id, name, bestand, preis
FROM artikel
ORDER BY id ASC;`,
            answer: '5 Zeilen in `artikel`: `Kabel` kostet jetzt `12.0`, `Webcam` ist als `id = 5` sauber hinzugekommen.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum filtern wir im `UPDATE` besser nach `WHERE id = 1` statt nach `WHERE name = \'Kabel\'`?',
              options: [
                'Weil der Primärschlüssel `id` garantiert genau eine eindeutige Zeile trifft',
                'Weil `WHERE` in `UPDATE` keine Textspalten unterstützt',
                'Weil `id` automatisch alle anderen Spalten mitaktualisiert',
              ],
              correct: 0,
              explain: 'Namen können mehrfach vorkommen oder sich ändern; der Primärschlüssel `id` identifiziert exakt einen Datensatz.',
            },
            whatIf: {
              question: 'Was passiert, wenn du versuchst, noch einmal eine Zeile mit `id = 1` einzufügen?',
              answer: 'SQLite bricht sofort mit einem `UNIQUE constraint failed: artikel.id`-Fehler ab, weil `id` der `PRIMARY KEY` ist!',
            },
          },
          labs: [],
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Bringe die Schritte für ein sicheres `DELETE` auf einer Produktiv-Datenbank in die richtige Reihenfolge.',
              items: [
                'SELECT * FROM artikel WHERE aktiv = 0 AND bestand = 0; ausführen',
                'Prüfen, ob die angezeigten Zeilen wirklich gelöscht werden sollen',
                'BEGIN TRANSACTION; starten',
                'DELETE FROM artikel WHERE aktiv = 0 AND bestand = 0; ausführen',
                'Ergebnis verifizieren und mit COMMIT; bestätigen',
              ],
              hints: ['Erst lesen (`SELECT`), dann schützen (`BEGIN`), dann löschen (`DELETE`), am Ende bestätigen (`COMMIT`).'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 1,
              prompt: 'Dieser Befehl sollte nur den Preis von Artikel 3 („Maus“) auf 45 € anheben – richtet aber einen Totalschaden an. Welche Zeile ist schuld?',
              steps: [
                'UPDATE artikel',
                'SET preis = 45.0',
                '-- WHERE vergessen!',
                'SELECT id, name, preis FROM artikel;',
              ],
              errorIndex: 2,
              fixes: [
                'Es fehlt `WHERE id = 3;` vor dem nächsten Statement (und ein Semikolon) – ohne `WHERE` kosten alle Artikel plötzlich 45 €.',
                '`SET preis = 45.0` muss `SET preis == 45.0` heißen.',
                '`UPDATE` funktioniert nur bei `bestand = 0`.',
              ],
              correctFix: 0,
              hints: ['Wodurch wird ein `UPDATE` auf eine einzelne Zeile eingegrenzt?'],
              explain: 'Ohne `WHERE id = 3;` überschreibt `UPDATE` jede einzelne Zeile der Tabelle!',
            },
            {
              type: 'cloze',
              level: 2,
              prompt: 'Ergänze die fehlenden SQL-Schlüsselwörter für Einfügen, Aktualisieren und Löschen.',
              text: '{{1}} INTO artikel (id, name, bestand, preis, aktiv) VALUES (5, \'Hub\', 6, 30.0, 1);\n{{2}} artikel SET bestand = bestand + 4 WHERE id = 5;\n{{3}} FROM artikel WHERE aktiv = 0;',
              gaps: [['INSERT'], ['UPDATE'], ['DELETE']],
              distractors: ['ALTER', 'DROP', 'SELECT'],
              hints: ['Einfügen = `INSERT`, Ändern = `UPDATE`, Zeilen entfernen = `DELETE`.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Neuen Artikel anlegen & Preis anpassen',
              task: 'Führe zwei Änderungen auf `artikel` aus: (1) Füge `(5, \'Webcam\', 10, 65.0, 1)` ein. (2) Setze den `preis` von `id = 1` (`Kabel`) auf `12.0`. Lasse das abschließende `SELECT` unten stehen, damit dein Tabellenstand geprüft wird.',
              starter: "-- 1) INSERT INTO artikel ...\n-- 2) UPDATE artikel ...\n\nSELECT id, name, bestand, preis FROM artikel ORDER BY id ASC;\n",
              schema: SCHEMA_LAGER,
              tests: [],
              hints: [
                "Schreibe `INSERT INTO artikel (id, name, bestand, preis, aktiv) VALUES (5, 'Webcam', 10, 65.0, 1);`.",
                'Schreibe danach `UPDATE artikel SET preis = 12.0 WHERE id = 1;`.',
              ],
              solution: "INSERT INTO artikel (id, name, bestand, preis, aktiv) VALUES (5, 'Webcam', 10, 65.0, 1); UPDATE artikel SET preis = 12.0 WHERE id = 1; SELECT id, name, bestand, preis FROM artikel ORDER BY id ASC;",
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Lagerbereinigung & Bestandsbuchung',
              task: 'Lösche aus `artikel` alle inaktiven Artikel ohne Bestand (`aktiv = 0 AND bestand = 0`) und reduziere danach den `bestand` von Artikel `id = 3` (`Maus`) um `2` (`bestand = bestand - 2`). Belasse das Prüf-`SELECT` am Ende.',
              starter: '-- 1) DELETE FROM artikel WHERE ...\n-- 2) UPDATE artikel SET ...\n\nSELECT id, name, bestand FROM artikel ORDER BY id ASC;\n',
              schema: SCHEMA_LAGER,
              tests: [],
              hints: [
                'Lösche gezielt: `DELETE FROM artikel WHERE aktiv = 0 AND bestand = 0;`.',
                'Reduziere Bestand: `UPDATE artikel SET bestand = bestand - 2 WHERE id = 3;`.',
              ],
              solution: 'DELETE FROM artikel WHERE aktiv = 0 AND bestand = 0; UPDATE artikel SET bestand = bestand - 2 WHERE id = 3; SELECT id, name, bestand FROM artikel ORDER BY id ASC;',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'ssql-l18',
        title: 'Tabellen entwerfen: CREATE TABLE, Datentypen, Constraints & FOREIGN KEY ON DELETE',
        goal: 'Tabellen mit passenden Datentypen und Datenbank-Constraints (NOT NULL, UNIQUE, CHECK, FOREIGN KEY ON DELETE) so entwerfen, dass fehlerhafte Daten gar nicht erst hineinpassen.',
        set: makeSet('ssql-l18-set', now, {
          kind: 'java',
          topic: 'DDL & Constraints: CREATE TABLE & Integrität',
          intro: 'Gute Datenbanken verlassen sich nicht auf fehlerfreien App-Code – sie sichern Geschäftsregeln wie „Preis ≥ 0“ oder „E-Mail eindeutig“ direkt im Schema ab!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Unkaputtbares Schema für eine Fitness-App bauen',
            role: 'Database Engineer',
            setting: 'Durch einen App-Bug landeten negative Preise, doppelte E-Mail-Adressen und Verträge für nicht existierende Mitglieder in der Datenbank.',
            goal: 'Mit `CREATE TABLE`, `NOT NULL`, `UNIQUE`, `CHECK` und `FOREIGN KEY ON DELETE` ein wasserdichtes Schema erstellen.',
          },
          glossary: [
            { term: 'DDL (Data Definition Language)', def: 'Befehle zur Struktur-Definition von Datenbankobjekten: `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`.' },
            { term: 'Constraint (Integritätsregel)', def: 'Eine von der Datenbank erzwungene Regel wie `NOT NULL`, `UNIQUE`, `PRIMARY KEY`, `CHECK` oder `FOREIGN KEY`.' },
            { term: 'Referentielle Integrität', def: 'Garantie durch `FOREIGN KEY`, dass jeder Fremdschlüssel auf eine real existierende Zeile in der Zieltabelle verweist.' },
            { term: 'ON DELETE CASCADE / RESTRICT / SET NULL', def: 'Legt fest, was mit Kindzeilen passiert, wenn die zugehörige Elternzeile gelöscht wird.' },
          ],
          hook: {
            title: 'Erst tippen: Welcher Datentyp speichert Preise am sichersten?',
            text: 'In einem Online-Shop sollen Geldbeträge (z. B. `19.99 €`) gespeichert werden. Warum vermeiden Banken und Shops oft ungenaue binäre Gleitkommazahlen (`FLOAT`/`REAL`)?',
            analogy: 'Im Binärsystem ist `0.1 + 0.2 = 0.30000000000000004` – bei Millionen Buchungen entstehen Rundungsfehler im Cent-Bereich!',
            check: {
              type: 'choice',
              q: 'Wie speichert man Geldbeträge in relationalen Datenbanken am exaktesten?',
              options: [
                'Als exakte Festkommazahl (`DECIMAL(10,2)` / `NUMERIC`) oder als ganze Cent-Beträge (`INTEGER`)',
                'Als `FLOAT` mit einfacher Genauigkeit',
                'Als freien `TEXT` mit Euro-Zeichen wie `"19,99 €"`',
              ],
              correct: 0,
              why: '`DECIMAL(10,2)` (z. B. in PostgreSQL/MySQL) oder ganze Cent-Beträge als `INTEGER` (besonders beliebt in SQLite) rechnen ohne binäre Rundungsfehler!',
            },
          },
          bites: [
            {
              title: 'Datentypen bewusst wählen',
              text: 'Beim Entwurf mit `CREATE TABLE` wählst du für jede Spalte den passenden Typ: **`INTEGER`** für IDs, Stückzahlen oder Cent-Beträge; **`DECIMAL(10,2)` / `NUMERIC`** für exakte Geldbeträge (statt `FLOAT`); **`TEXT` / `VARCHAR(n)`** für Zeichenketten; **`DATE` / `TIMESTAMP`** (in SQLite als ISO-8601-Text `\'2025-03-15\'`, weil der sich alphabetisch exakt chronologisch sortiert!) und **`BOOLEAN`** (`0`/`1` in SQLite). Faustregel: Speichere niemals berechenbare Zahlen oder Datumsangaben als unformatierten Text wie `"15.3.25"`, sonst scheitern Sortierung und Bereichsvergleiche!',
              analogy: 'Wie genormte Werkzeugfächer: Wenn jede Schraube in ihr passendes Fach kommt, findest und vergleichst du sie sofort.',
              takeaway: 'Geld → `DECIMAL` oder Cent-`INTEGER`; Datum → `DATE` oder ISO-8601 `YYYY-MM-DD`; niemals Zahlen als beliebigen Text speichern.',
              pitfall: 'Postleitzahlen (`"01067"`) und Telefonnummern (`"+41 ..."`) sind **keine** Rechenzahlen – speichere sie als `TEXT`/`VARCHAR`, sonst frisst `INTEGER` führende Nullen weg!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welchen Datentyp solltest du für eine deutsche Postleitzahl wie `01067` (Dresden) wählen?',
                options: ['`TEXT` bzw. `VARCHAR(10)` (erhält führende Nullen)', '`INTEGER`', '`REAL` / `FLOAT`'],
                correct: 0,
                why: 'Als `INTEGER` würde `01067` zu `1067` verstümmelt – mit Postleitzahlen rechnet man nicht, sie sind Codes (`TEXT`/`VARCHAR`).',
              },
            },
            {
              title: 'Schutzschild in der Tabelle: NOT NULL, UNIQUE, DEFAULT & CHECK',
              text: 'Constraints sind die Türsteher deiner Datenbank – selbst wenn drei verschiedene Apps oder Skripte auf dieselbe DB schreiben, weist die Datenbank ungültige Zeilen sofort ab: **`PRIMARY KEY`** macht jede Zeile eindeutig; **`NOT NULL`** verbietet leere Pflichtfelder; **`UNIQUE`** verhindert Duplikate (z. B. `email TEXT NOT NULL UNIQUE`); **`DEFAULT`** füllt Standardwerte automatisch (z. B. `aktiv INTEGER NOT NULL DEFAULT 1`); und **`CHECK (...)`** erzwingt Fachregeln wie `CHECK (preis >= 0)` oder `CHECK (status IN (\'offen\', \'bezahlt\', \'storniert\'))`.',
              analogy: 'Wie ein Formular-Prüfer direkt am Tresor: Ungültige Scheine werden schon an der Tür abgewiesen, nicht erst Monate später bei der Inventur.',
              takeaway: 'Validierung im Frontend ist Komfort – Constraints in der Datenbank sind echte Datenintegrität!',
              pitfall: 'In SQLite sind Foreign-Key-Prüfungen historisch standardmäßig aus und müssen pro Verbindung mit `PRAGMA foreign_keys = ON;` aktiviert werden!',
              check: {
                type: 'tf',
                statement: 'Ein `CHECK (bestand >= 0)`-Constraint verhindert zuverlässig, dass ein fehlerhaftes `UPDATE` einen negativen Lagerbestand speichert.',
                answer: true,
                why: 'Ja! Sobald `bestand` unter `0` fallen würde, bricht die Datenbank das `UPDATE` mit einem Constraint-Fehler ab.',
              },
            },
            {
              title: 'FOREIGN KEY & ON DELETE: Was passiert beim Löschen?',
              text: 'Ein **`FOREIGN KEY (kunde_id) REFERENCES kunden(id)`** verhindert verwaiste Bestellungen für nicht existierende Kunden. Entscheidend ist die Klausel **`ON DELETE ...`**, die festlegt, was passiert, wenn ein Kunde gelöscht wird: (1) **`ON DELETE RESTRICT`** (Standard): Löschen wird blockiert, solange noch Bestellungen existieren (sicher für Buchhaltung!). (2) **`ON DELETE CASCADE`**: Löscht automatisch alle abhängigen Kindzeilen mit (praktisch für `bestellpositionen` einer Bestellung oder Nutzer-Sessions, aber brandgefährlich bei Rechnungen!). (3) **`ON DELETE SET NULL`**: Behält die Kindzeile und setzt nur den Fremdschlüssel auf `NULL` (z. B. Forenbeiträge bleiben anonym erhalten, wenn ein Autor sein Konto löscht).',
              analogy: 'Wenn ein Ordner gelöscht wird: `RESTRICT` fragt „Achtung, noch Dokumente drin – blockiert!“; `CASCADE` wirft Ordner + Inhalt weg; `SET NULL` legt die Dokumente ohne Ordner-Etikett ab.',
              takeaway: 'Rechnungen/Buchungen → `ON DELETE RESTRICT`; abhängige Detailzeilen/Sessions → `CASCADE`; anonymisierbare Inhalte → `SET NULL`.',
              contrast: {
                myth: '`ON DELETE CASCADE` ist immer die beste Einstellung für alle Fremdschlüssel.',
                reality: 'Ein blindes `CASCADE` auf `kunden → rechnungen` kann mit einem einzigen versehentlichen `DELETE` jahrelange gesetzlich aufbewahrungspflichtige Finanzdaten vernichten!',
                why: 'Wähle die Löschregel für jede Beziehung bewusst nach fachlicher Aufbewahrungspflicht.',
              },
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welche `ON DELETE`-Option behält Forenbeiträge erhalten und löst nur die Verknüpfung zum gelöschten Autor (`autor_id` wird leer)?',
                answer: ['SET NULL', 'ON DELETE SET NULL'],
                options: ['SET NULL', 'CASCADE', 'RESTRICT', 'DROP'],
                why: '`ON DELETE SET NULL` setzt `autor_id` auf `NULL` (Voraussetzung: die Spalte darf nicht `NOT NULL` sein).',
              },
            },
          ],
          figures: [
            {
              caption: 'Die fünf wichtigsten Spalten-Constraints in `CREATE TABLE`.',
              diagram: {
                type: 'layers',
                title: 'Integritäts-Schichten einer SQL-Tabelle',
                layers: [
                  { label: 'PRIMARY KEY', note: 'Eindeutige Zeilen-ID (NOT NULL + UNIQUE)' },
                  { label: 'FOREIGN KEY (... ON DELETE ...)', note: 'Gültiger Verweis auf Elterntabelle' },
                  { label: 'UNIQUE', note: 'Keine doppelten Werte (z. B. E-Mail)' },
                  { label: 'CHECK (...)', note: 'Fachregeln wie preis >= 0, alter >= 16' },
                  { label: 'NOT NULL & DEFAULT', note: 'Pflichtfelder & sichere Standardwerte' },
                ],
              },
            },
            {
              caption: 'Entscheidungshilfe für `FOREIGN KEY ... ON DELETE`.',
              diagram: {
                type: 'decision',
                title: 'Welche ON DELETE-Regel passt?',
                question: 'Müssen Kindzeilen aus rechtlichen/fachlichen Gründen bleiben (z. B. Rechnungen)?',
                yes: 'ON DELETE RESTRICT (Löschen verhindern)',
                no: {
                  question: 'Sind Kindzeilen ohne Elternzeile völlig sinnlos (z. B. Sessions, Warenkorb-Items)?',
                  yes: 'ON DELETE CASCADE (mitlöschen)',
                  no: 'ON DELETE SET NULL (Verknüpfung lösen)',
                },
              },
            },
          ],
          example: {
            problem: 'Entwirf eine Tabelle `mitglieder` mit `id`, eindeutiger Pflicht-`email`, `alter_jahre` (mindestens 16) und `aktiv` (Standard `1`).',
            steps: [
              'Primärschlüssel: `id INTEGER PRIMARY KEY`.',
              'Eindeutige Pflicht-Mail: `email TEXT NOT NULL UNIQUE`.',
              'Altersgrenze per `CHECK`: `alter_jahre INTEGER NOT NULL CHECK (alter_jahre >= 16)`.',
              'Standardwert: `aktiv INTEGER NOT NULL DEFAULT 1`.',
            ],
            code: `CREATE TABLE mitglieder (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  alter_jahre INTEGER NOT NULL CHECK (alter_jahre >= 16),
  aktiv INTEGER NOT NULL DEFAULT 1
);`,
            answer: 'Die Datenbank weist leere E-Mails, Duplikate und Personen unter 16 Jahren automatisch ab und setzt `aktiv` standardmäßig auf `1`.',
            checkpoint: {
              afterStep: 2,
              question: 'Was passiert bei `INSERT INTO mitglieder (id, email, alter_jahre) VALUES (1, \'a@b.de\', 14);`?',
              options: [
                'Die Datenbank lehnt das `INSERT` wegen Verletzung von `CHECK (alter_jahre >= 16)` ab',
                'Die Datenbank speichert automatisch `16` statt `14`',
                'Die Zeile wird gespeichert, aber `aktiv` wird `0`',
              ],
              correct: 0,
              explain: 'Constraints korrigieren keine Werte stillschweigend – sie weisen ungültige Schreibvorgänge hart mit einem Fehler ab.',
            },
            whatIf: {
              question: 'Was passiert, wenn bei `INSERT` die Spalte `aktiv` weggelassen wird?',
              answer: 'Dank `DEFAULT 1` füllt die Datenbank automatisch `1` ein – ohne dass der Aufrufer es angeben muss.',
            },
          },
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Geschäftsregel dem passenden SQL-Constraint zu.',
              groups: ['NOT NULL', 'UNIQUE', 'CHECK', 'FOREIGN KEY'],
              items: [
                { text: 'Keine zwei Kunden dürfen dieselbe E-Mail-Adresse haben', group: 1 },
                { text: 'Ein Produktpreis darf niemals negativ sein (`>= 0`)', group: 2 },
                { text: 'Jede Bestellung muss zu einer existierenden `kunden.id` gehören', group: 3 },
                { text: 'Der Nachname darf beim Anlegen nicht fehlen', group: 0 },
                { text: 'Der Status darf nur `offen`, `bezahlt` oder `storniert` sein', group: 2 },
                { text: 'Jede ISBN-Nummer kommt im Buchkatalog höchstens einmal vor', group: 1 },
              ],
              hints: ['Pflichtfeld = NOT NULL; keine Duplikate = UNIQUE; Wertebereich = CHECK; Tabellenverweis = FOREIGN KEY.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein Entwickler möchte, dass gelöschte Nutzer ihre Forenbeiträge anonym hinterlassen (`autor_id` soll `NULL` werden). Warum schlägt dieser Entwurf fehl?',
              steps: [
                'CREATE TABLE beitraege (',
                '  id INTEGER PRIMARY KEY,',
                '  autor_id INTEGER NOT NULL,',
                '  titel TEXT NOT NULL,',
                '  FOREIGN KEY (autor_id) REFERENCES nutzer(id) ON DELETE SET NULL',
                ');',
              ],
              errorIndex: 2,
              fixes: [
                '`autor_id` ist als `NOT NULL` definiert – das widerspricht `ON DELETE SET NULL`! `NOT NULL` muss bei `autor_id` entfernt werden.',
                '`FOREIGN KEY` muss vor `id INTEGER PRIMARY KEY` stehen.',
                '`titel` darf nicht `NOT NULL` sein.',
              ],
              correctFix: 0,
              hints: ['Kann `ON DELETE SET NULL` funktionieren, wenn die Spalte `NULL` verbietet?'],
              explain: 'Wenn beim Löschen des Nutzers `autor_id` auf `NULL` gesetzt werden soll, muss `autor_id` zwingend `NULL` erlauben.',
            },
            {
              type: 'multi',
              level: 2,
              prompt: 'Welche Aussagen zu Datentypen und Constraints sind fachlich richtig? (Wähle alle richtigen)',
              options: [
                'Postleitzahlen wie `01067` sollten als `TEXT`/`VARCHAR` gespeichert werden, damit führende Nullen erhalten bleiben.',
                'Geldbeträge speichert man sicherer als `DECIMAL(10,2)` oder als ganze Cent-Beträge (`INTEGER`) statt als `FLOAT`.',
                'ISO-8601-Datumsstrings (`2025-03-15`) sortieren alphabetisch exakt chronologisch.',
                '`ON DELETE CASCADE` sollte standardmäßig auf jede Rechnungs-Tabelle gesetzt werden.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Darf das Löschen eines Kunden einfach alle steuerrelevanten Rechnungen mitlöschen?'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Tabelle `mitglieder` mit Constraints erstellen',
              task: 'Erstelle eine Tabelle `mitglieder` mit den Spalten `id INTEGER PRIMARY KEY`, `email TEXT NOT NULL UNIQUE`, `alter_jahre INTEGER NOT NULL CHECK (alter_jahre >= 16)` und `aktiv INTEGER NOT NULL DEFAULT 1`. Belasse die beiden `INSERT`- und das `SELECT`-Statement unten im Editor!',
              starter: "CREATE TABLE mitglieder (\n  -- Definiere die 4 Spalten mit Constraints\n);\n\nINSERT INTO mitglieder (id, email, alter_jahre) VALUES (1, 'ada@example.org', 24);\nINSERT INTO mitglieder (id, email, alter_jahre, aktiv) VALUES (2, 'ben@example.org', 19, 0);\nSELECT id, email, alter_jahre, aktiv FROM mitglieder ORDER BY id ASC;\n",
              schema: 'PRAGMA foreign_keys = ON;',
              tests: [],
              hints: [
                'Achte auf `DEFAULT 1` bei `aktiv`, da der erste `INSERT` die Spalte `aktiv` absichtlich auslässt.',
                'Nutze genau die Spaltennamen `id`, `email`, `alter_jahre`, `aktiv`.',
              ],
              solution: "CREATE TABLE mitglieder (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, alter_jahre INTEGER NOT NULL CHECK (alter_jahre >= 16), aktiv INTEGER NOT NULL DEFAULT 1); INSERT INTO mitglieder (id, email, alter_jahre) VALUES (1, 'ada@example.org', 24); INSERT INTO mitglieder (id, email, alter_jahre, aktiv) VALUES (2, 'ben@example.org', 19, 0); SELECT id, email, alter_jahre, aktiv FROM mitglieder ORDER BY id ASC;",
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Zwei verknüpfte Tabellen mit FOREIGN KEY ON DELETE CASCADE',
              task: 'Aktiviere Fremdschlüssel (`PRAGMA foreign_keys = ON;`), erstelle `projekte(id INTEGER PRIMARY KEY, titel TEXT NOT NULL)` und `aufgaben(id INTEGER PRIMARY KEY, projekt_id INTEGER NOT NULL, titel TEXT NOT NULL, FOREIGN KEY (projekt_id) REFERENCES projekte(id) ON DELETE CASCADE)`. Die Testdaten unten löschen Projekt 1 – durch `CASCADE` darf am Ende nur noch die Aufgabe von Projekt 2 übrig bleiben!',
              starter: "PRAGMA foreign_keys = ON;\n-- Erstelle projekte und aufgaben (mit ON DELETE CASCADE)\n\nINSERT INTO projekte VALUES (1, 'Alt'), (2, 'Neu');\nINSERT INTO aufgaben VALUES (10, 1, 'Alte Aufgabe'), (11, 2, 'Neue Aufgabe');\nDELETE FROM projekte WHERE id = 1;\nSELECT id, projekt_id, titel FROM aufgaben ORDER BY id ASC;\n",
              schema: 'PRAGMA foreign_keys = ON;',
              tests: [],
              hints: [
                'Vergiss `FOREIGN KEY (projekt_id) REFERENCES projekte(id) ON DELETE CASCADE` in `aufgaben` nicht!',
              ],
              solution: "PRAGMA foreign_keys = ON; CREATE TABLE projekte (id INTEGER PRIMARY KEY, titel TEXT NOT NULL); CREATE TABLE aufgaben (id INTEGER PRIMARY KEY, projekt_id INTEGER NOT NULL, titel TEXT NOT NULL, FOREIGN KEY (projekt_id) REFERENCES projekte(id) ON DELETE CASCADE); INSERT INTO projekte VALUES (1, 'Alt'), (2, 'Neu'); INSERT INTO aufgaben VALUES (10, 1, 'Alte Aufgabe'), (11, 2, 'Neue Aufgabe'); DELETE FROM projekte WHERE id = 1; SELECT id, projekt_id, titel FROM aufgaben ORDER BY id ASC;",
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'ssql-l19',
        title: 'ER-Modellierung (1:1, 1:n, n:m mit Zwischentabelle) & häufige Designfehler',
        goal: 'Fachliche Beziehungen sauber als 1:1, 1:n oder n:m klassifizieren, korrekt in Tabellen mit Fremdschlüsseln bzw. Zwischentabellen übersetzen und Anti-Patterns vermeiden.',
        set: makeSet('ssql-l19-set', now, {
          kind: 'java',
          topic: 'ER-Modellierung: 1:1, 1:n & n:m',
          intro: 'Bevor du eine einzige Zeile `CREATE TABLE` tippst, entscheidest du im ER-Modell, wie Entitäten zusammenhängen – ein sauberer Entwurf spart Jahre an Schmerz!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Hochschul-Kursverwaltung sauber modellieren',
            role: 'Software-Architekt:in',
            setting: 'Eine Uni will Studierende, Kurse und Prüfungsnoten verwalten. Ein früher Prototyp speicherte Kurse als Text `"10,20,30"` in einer Spalte – jetzt ist keine Auswertung mehr möglich!',
            goal: 'Beziehungen als 1:1, 1:n und n:m erkennen, sauber mit Zwischentabelle abbilden und direkt in SQL auswerten.',
          },
          glossary: [
            { term: 'Entität (Entity)', def: 'Ein eigenständiges fachliches Objekt mit eigener Tabelle, z. B. Kunde, Produkt, Kurs oder Studierender.' },
            { term: 'Kardinalität (1:1, 1:n, n:m)', def: 'Beschreibt, wie viele Exemplare der einen Entität mit wie vielen Exemplaren der anderen verknüpft sein können.' },
            { term: 'Zwischentabelle (Junction / Join Table)', def: 'Eine dritte Tabelle, die eine n:m-Beziehung in zwei saubere 1:n-Beziehungen zerlegt (z. B. `belegungen(stud_id, kurs_id, note)`).' },
            { term: 'Zusammengesetzter Primärschlüssel', def: 'Ein Primärschlüssel aus zwei (oder mehr) Spalten wie `PRIMARY KEY (stud_id, kurs_id)` – verhindert doppelte Kursbelegungen.' },
          ],
          hook: {
            title: 'Erst tippen: Wohin gehört der Fremdschlüssel bei 1:n?',
            text: 'Ein **Kunde** kann viele **Bestellungen** aufgeben, aber jede Bestellung gehört zu genau **einem** Kunden (`1:n`). In welcher Tabelle liegt die Fremdschlüsselspalte?',
            analogy: 'Ein Kind trägt den Nachnamen seiner Familie – nicht die Mutter zehn Namensschilder aller Kinder.',
            check: {
              type: 'choice',
              q: 'Wo steht der Fremdschlüssel bei einer `1:n`-Beziehung (1 Kunde → n Bestellungen)?',
              options: [
                'Immer auf der **n-Seite**: `bestellungen.kunde_id` verweist auf `kunden.id`',
                'Auf der 1-Seite: `kunden.bestell_ids` als kommagetrennte Liste',
                'Es braucht zwingend eine dritte Zwischentabelle',
              ],
              correct: 0,
              why: 'Die goldene Regel bei 1:n lautet: **Der Fremdschlüssel wandert immer auf die n-Seite** (`bestellungen.kunde_id`).',
            },
          },
          bites: [
            {
              title: '1:1 und 1:n: Die einfache Fremdschlüssel-Regel',
              text: 'Im **Entity-Relationship-Modell (ERM)** zeichnest du zuerst die Objekte (**Entitäten**) und fragst dann in *beide* Richtungen: „Wie viele B hat ein A – und wie viele A hat ein B?“ Bei **1:n** (1 Abteilung hat viele Mitarbeiter, 1 Mitarbeiter gehört zu 1 Abteilung) wandert der Fremdschlüssel (`abteilung_id`) immer auf die **n-Seite** (`mitarbeiter`). Bei **1:1** (1 Mitarbeiter hat genau 1 Dienstausweis) legst du den Fremdschlüssel mit **`UNIQUE`** auf eine Seite – oder prüfst kritisch, ob beide Entitäten nicht einfach Spalten derselben Tabelle sein sollten (Trennung lohnt sich z. B. bei selten genutzten oder besonders sensiblen Daten).',
              analogy: 'Bei 1:n (1 Lehrer → 30 Schüler in der Klasse) steht auf dem Schülerausweis `klasse_id = 5B` – nicht 30 Namen auf dem Klassen-Schild.',
              takeaway: '1:n → Fremdschlüssel auf die n-Seite. 1:1 → Fremdschlüssel mit `UNIQUE` (oder bewusst in einer Tabelle zusammenführen).',
              pitfall: 'Prüfe immer beide Richtungen! „Ein Kunde kauft viele Produkte“ klingt erst nach 1:n – aber ein Produkt wird auch von vielen Kunden gekauft → in Wahrheit ist es **n:m**!',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Ein Autor schreibt viele Bücher, und jedes Buch hat in einem einfachen Katalog genau einen Hauptautor. Welche Beziehung liegt vor und wo steht der FK?',
                options: [
                  '1:n — Fremdschlüssel `autor_id` steht in der Tabelle `buecher`',
                  '1:n — Fremdschlüssel `buch_id` steht in der Tabelle `autoren`',
                  '1:1 — keine Fremdschlüssel nötig',
                ],
                correct: 0,
                why: 'Viele Bücher (n-Seite) zeigen auf genau einen Autor (1-Seite), also `buecher.autor_id → autoren.id`.',
              },
            },
            {
              title: 'n:m-Beziehungen: Warum die Zwischentabelle genial ist',
              text: 'Wenn beide Seiten „viele“ sein dürfen – z. B. **Studierende ↔ Kurse**, **Bestellungen ↔ Produkte** oder **Artikel ↔ Tags** – kannst du den Fremdschlüssel auf *keiner* Seite sauber unterbringen. Die Lösung ist eine **Zwischentabelle** (*Junction Table*), z. B. `belegungen(stud_id, kurs_id, note)` mit `PRIMARY KEY (stud_id, kurs_id)` und zwei Fremdschlüsseln. Genialer Bonus: Die Zwischentabelle ist genau der richtige Platz für **Beziehungsattribute** wie `note`, `menge` (in `bestellpositionen`) oder `beigetreten_am`!',
              analogy: 'Ein Flugticket ist die Zwischentabelle zwischen `Passagiere` (n) und `Flüge` (m) – und trägt genau das Beziehungsattribut `sitzplatz`!',
              takeaway: 'n:m wird immer in zwei 1:n-Beziehungen + eine Zwischentabelle aufgelöst – dort leben auch Beziehungsattribute wie `menge` oder `note`.',
              pitfall: 'Setze in der Zwischentabelle `PRIMARY KEY (stud_id, kurs_id)` (oder `UNIQUE`), sonst kann derselbe Studierende denselben Kurs zweimal belegen!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Bei einer n:m-Beziehung zwischen `bestellungen` und `produkte` gehört die gekaufte Stückzahl `menge` direkt in die Zwischentabelle `bestellpositionen`.',
                answer: true,
                why: 'Genau! Die Stückzahl gehört weder zum Produkt allgemein noch zur Bestellung pauschal, sondern exakt zur Kombination aus dieser Bestellung und diesem Produkt.',
              },
            },
            {
              title: 'Die 3 häufigsten Schema-Designfehler (Anti-Patterns)',
              text: 'Vermeide diese drei Klassiker aus der Praxis: (1) **Kommagetrennte Listen in einer Spalte** (`kurs_ids = "10,20,30"`): kein `FOREIGN KEY`, kein Index, kein sauberer `JOIN` möglich! (2) **Nummerierte Wiederholspalten** (`tag1, tag2, tag3`): Was passiert beim 4. Tag? Und `WHERE tag1 = \'SQL\' OR tag2 = \'SQL\' OR tag3 = \'SQL\'` ist ein Albtraum! (3) **Bedeutungsgeladene Primärschlüssel** (z. B. `email` oder `nachname` als PK): Ändert jemand seinen Namen oder seine E-Mail, musst du Dutzende Fremdschlüssel kaskadierend umschreiben – ein neutraler künstlicher Schlüssel (`id`) bleibt dagegen lebenslang stabil!',
              analogy: 'Eine Personalnummer bleibt gleich, auch wenn jemand heiratet oder umzieht – der Nachname nicht.',
              takeaway: 'Keine CSV-Listen in Zellen, keine `spalte1/spalte2/spalte3`-Reihen, und stabile künstliche IDs (`Surrogate Keys`) als Primärschlüssel bevorzugen.',
              contrast: {
                myth: 'Eine Spalte `tags = "sql,datenbank,backend"` spart eine Tabelle und macht alles einfacher.',
                reality: 'Sie zerstört Indizes, Foreign Keys, `GROUP BY`-Auswertungen und Eindeutigkeit – jede spätere Abfrage wird langsamer und fehleranfälliger.',
                why: 'Eine saubere Zwischentabelle `artikel_tags` braucht 4 Zeilen DDL und macht jede Abfrage blitzschnell und wartbar.',
              },
              check: {
                type: 'choice',
                q: 'Warum ist eine künstliche numerische `id` (oder UUID) meist ein besserer `PRIMARY KEY` als die Spalte `email`?',
                options: [
                  'Weil Nutzer ihre E-Mail ändern können – ein stabiler Schlüssel verhindert aufwändige Kaskaden-Updates in allen Fremdschlüssel-Tabellen',
                  'Weil `email` in SQL nicht `UNIQUE` sein darf',
                  'Weil SQL keine Textspalten indizieren kann',
                ],
                correct: 0,
                why: '`email` bekommt ein `UNIQUE NOT NULL`-Constraint, während eine unveränderliche `id` als `PRIMARY KEY` dient.',
              },
            },
          ],
          figures: [
            {
              caption: 'Von der Kardinalität zur konkreten Tabellenstruktur.',
              diagram: {
                type: 'compare',
                title: '1:1 vs. 1:n vs. n:m im Tabellendesign',
                columns: [
                  { title: '1:1', items: ['FK + UNIQUE auf einer Seite', 'Oder 1 gemeinsame Tabelle', 'Bsp.: Mitarbeiter ↔ Ausweis'] },
                  { title: '1:n', items: ['FK immer auf der n-Seite', 'Keine Zwischentabelle nötig', 'Bsp.: Kunde → Bestellungen'] },
                  { title: 'n:m', items: ['Eigene Zwischentabelle', 'PK (id_a, id_b) + 2 FKs', 'Trägt Beziehungsattribute (note, menge)'] },
                ],
              },
            },
            {
              caption: 'Auflösung der n:m-Beziehung `studierende ↔ kurse` über die Zwischentabelle `belegungen`.',
              diagram: {
                type: 'model',
                title: 'ER-Modell: n:m mit Zwischentabelle',
                nodes: ['studierende (id, name)', 'belegungen (stud_id, kurs_id, note)', 'kurse (id, titel, ects)'],
                links: [
                  { from: 'studierende (id, name)', to: 'belegungen (stud_id, kurs_id, note)', label: '1 : n' },
                  { from: 'kurse (id, titel, ects)', to: 'belegungen (stud_id, kurs_id, note)', label: '1 : n' },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne im n:m-Schema (`studierende`, `belegungen`, `kurse`) für jeden Studierenden `name` und die Summe seiner belegten `ects` (`ects_summe`).',
            steps: [
              'Wir starten bei `studierende s` und joinen die Zwischentabelle `belegungen b ON b.stud_id = s.id`.',
              'Über die zweite Fremdschlüssel-Spalte joinen wir `kurse k ON k.id = b.kurs_id`.',
              'Wir gruppieren nach `s.id, s.name`, summieren `SUM(k.ects) AS ects_summe` und sortieren nach `ects_summe DESC, s.name ASC`.',
            ],
            code: `SELECT s.name, SUM(k.ects) AS ects_summe
FROM studierende s
JOIN belegungen b ON b.stud_id = s.id
JOIN kurse k ON k.id = b.kurs_id
GROUP BY s.id, s.name
ORDER BY ects_summe DESC, s.name ASC;`,
            answer: 'Clara (16 ECTS), Ada (12 ECTS), Ben (6 ECTS).',
            checkpoint: {
              afterStep: 1,
              question: 'Warum brauchen wir zwei `JOIN`s statt einem direkten `JOIN` zwischen `studierende` und `kurse`?',
              options: [
                'Weil `studierende` und `kurse` keine direkte FK-Spalte haben – die Zwischentabelle `belegungen` verbindet beide Seiten',
                'Weil SQL immer mindestens zwei `JOIN`s verlangt',
                'Weil `kurse` keinen Primärschlüssel besitzt',
              ],
              correct: 0,
              explain: 'In einer n:m-Beziehung führt der Weg immer über die Brücke (Zwischentabelle): `studierende → belegungen → kurse`.',
            },
            whatIf: {
              question: 'Was würde passieren, wenn es eine vierte Studierende `Dora` ohne einzige Kursbelegung gäbe?',
              answer: 'Mit `INNER JOIN` verschwindet Dora; mit `LEFT JOIN belegungen` + `LEFT JOIN kurse` und `COALESCE(SUM(k.ects), 0)` erscheint sie sauber mit `0` ECTS!',
            },
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'studierende_kurse',
              mode: 'join',
              ask: 'Beobachte im SQL-Flow-Labor, wie `studierende` über `matrikel` mit `belegungen` verknüpft werden (1:n pro Student) – und was bei `INNER` vs. `LEFT JOIN` mit Studierenden ohne Belegung passiert.',
            },
          ],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jedes Praxisbeispiel der passenden Kardinalität zu.',
              groups: ['1:1', '1:n', 'n:m (Zwischentabelle)'],
              items: [
                { text: 'Person ↔ Personalausweis (aktuell gültig)', group: 0 },
                { text: 'Abteilung ↔ Mitarbeiter (jeder in genau 1 Abteilung)', group: 1 },
                { text: 'Studierende ↔ Kurse', group: 2 },
                { text: 'Blog-Artikel ↔ Tags (Schlagwörter)', group: 2 },
                { text: 'Kunde ↔ Rechnungen', group: 1 },
                { text: 'Land ↔ Hauptstadt', group: 0 },
              ],
              hints: ['Frage immer in beide Richtungen: Kann A mehrere B haben UND kann B mehrere A haben? Falls ja → n:m!'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein Junior-Entwickler entwirft eine Tabelle für Blog-Artikel und deren Tags. Wo liegt das gravierende Design-Anti-Pattern?',
              steps: [
                'CREATE TABLE artikel (',
                '  id INTEGER PRIMARY KEY,',
                '  titel TEXT NOT NULL,',
                '  tags TEXT -- z.B. "sql,postgres,performance"',
                ');',
              ],
              errorIndex: 3,
              fixes: [
                'Kommagetrennte Listen in einer Zelle verletzen sauberes n:m-Design – es gehören zwei Tabellen `tags` und `artikel_tags(artikel_id, tag_id)` her.',
                '`titel` muss immer `INTEGER` sein.',
                '`id` darf nicht `PRIMARY KEY` heißen.',
              ],
              correctFix: 0,
              hints: ['Wie lassen sich Tags einzeln zählen, indizieren oder umbenennen, wenn sie in einem einzigen Komma-String kleben?'],
              explain: 'Kommagetrennte Listen verhindern Fremdschlüssel, saubere Indizes und einfache `GROUP BY`-Auswertungen – stattdessen immer eine n:m-Zwischentabelle bauen!',
            },
            {
              type: 'order',
              level: 2,
              prompt: 'Bringe die Schritte von der fachlichen Idee zum fertigen relationalen Schema in die richtige Reihenfolge.',
              items: [
                'Fachliche Entitäten identifizieren (z. B. Studierende, Kurse)',
                'Kardinalitäten in beide Richtungen klären (1:1, 1:n, n:m)',
                'n:m-Beziehungen über Zwischentabellen mit Beziehungsattributen auflösen',
                'Primärschlüssel, Fremdschlüssel & Constraints (NOT NULL, UNIQUE, CHECK) festlegen',
              ],
              hints: ['Erst fachlich modellieren (Entitäten → Kardinalitäten → n:m auflösen), dann technisch mit Schlüsseln und Constraints umsetzen.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'n:m-Abfrage: Belegte ECTS pro Student',
              task: 'Berechne aus `studierende`, `belegungen` und `kurse` für jeden Studierenden `name` und die Summe seiner belegten ECTS (`SUM(k.ects) AS ects_summe`). Sortiere nach `ects_summe DESC, name ASC`.',
              starter: 'SELECT s.name, SUM(k.ects) AS ects_summe\nFROM studierende s\n-- JOIN belegungen ... JOIN kurse ...\nGROUP BY s.id, s.name\nORDER BY ects_summe DESC, s.name ASC;\n',
              schema: SCHEMA_UNI,
              tests: [],
              hints: [
                'Verknüpfe `JOIN belegungen b ON b.stud_id = s.id` und `JOIN kurse k ON k.id = b.kurs_id`.',
              ],
              solution: 'SELECT s.name, SUM(k.ects) AS ects_summe FROM studierende s JOIN belegungen b ON b.stud_id = s.id JOIN kurse k ON k.id = b.kurs_id GROUP BY s.id, s.name ORDER BY ects_summe DESC, s.name ASC;',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Kurse mit mindestens 2 Teilnehmenden & Durchschnittsnote',
              task: 'Ermittle über `kurse` und `belegungen` alle Kurse (`titel`) mit mindestens `2` Belegungen sowie die gerundete Durchschnittsnote `ROUND(AVG(b.note), 2) AS schnitt`. Sortiere nach `schnitt ASC, titel ASC`.',
              starter: 'SELECT k.titel, ROUND(AVG(b.note), 2) AS schnitt\nFROM kurse k\n-- JOIN, GROUP BY, HAVING COUNT(*) >= 2\nORDER BY schnitt ASC, k.titel ASC;\n',
              schema: SCHEMA_UNI,
              tests: [],
              hints: [
                'Joine `JOIN belegungen b ON b.kurs_id = k.id`, gruppiere nach `k.id, k.titel` und filtere mit `HAVING COUNT(*) >= 2`.',
              ],
              solution: 'SELECT k.titel, ROUND(AVG(b.note), 2) AS schnitt FROM kurse k JOIN belegungen b ON b.kurs_id = k.id GROUP BY k.id, k.titel HAVING COUNT(*) >= 2 ORDER BY schnitt ASC, k.titel ASC;',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'ssql-l20',
        title: 'Normalisierung (1NF, 2NF, 3NF) & kontrollierte Denormalisierung für Analytics',
        goal: 'Daten-Anomalien erkennen, Tabellen systematisch in 1NF, 2NF und 3NF überführen und abwägen, wann kontrollierte Denormalisierung im Analytics-Bereich sinnvoll ist.',
        set: makeSet('ssql-l20-set', now, {
          kind: 'java',
          topic: 'Normalisierung (1NF–3NF) & Denormalisierung',
          intro: 'Eine einzige Mega-Excel-Tabelle wirkt anfangs bequem – bis eine Adressänderung an 47 Stellen vergessen wird. Normalisierung beseitigt genau diese Widersprüche!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Die Excel-Riesentabelle in saubere 3NF retten',
            role: 'Datenmodellierer:in',
            setting: 'In einer riesigen Auftragstabelle stehen Kunde, PLZ, Ort und kommagetrennte Produkte zusammen. Nach einer Umbenennung existieren plötzlich zwei verschiedene Schreibweisen für dieselbe PLZ.',
            goal: '1NF, 2NF und 3NF sicher unterscheiden, Anomalien beseitigen und den Unterschied zwischen OLTP (3NF) und OLAP (Denormalisierung) beherrschen.',
          },
          glossary: [
            { term: 'Änderungsanomalie (Update Anomaly)', def: 'Ein Fakt (z. B. Kundenadresse) steht redundant in vielen Zeilen; wird er nur teilweise geändert, widerspricht sich die Datenbank selbst.' },
            { term: '1NF (Erste Normalform)', def: 'Jede Zelle enthält genau einen unteilbaren (atomaren) Wert – keine Listen oder Wiederholgruppen.' },
            { term: '2NF (Zweite Normalform)', def: '1NF plus: Jedes Nicht-Schlüssel-Attribut hängt vom gesamten (zusammengesetzten) Primärschlüssel ab, nicht nur von einem Teil.' },
            { term: '3NF (Dritte Normalform)', def: '2NF plus: Keine transitive Abhängigkeit zwischen Nicht-Schlüssel-Attributen (z. B. `kunde_id → plz → ort`).' },
          ],
          hook: {
            title: 'Erst tippen: Welche Normalform verletzt `kunde_id → plz → ort`?',
            text: 'In `kunden(id, name, plz, ort)` hat jede Zeile einen einfachen Primärschlüssel `id`. Doch `ort` hängt fachlich nicht direkt von `id`, sondern von `plz` ab (`8001 → Zürich`). Welche Normalform ist verletzt?',
            analogy: 'Ein Kettenverweis über eine Zwischenstation („über Eck“): `id` bestimmt `plz`, und `plz` bestimmt `ort`.',
            check: {
              type: 'choice',
              q: 'Gegen welche Normalform verstößt die transitive Abhängigkeit `id → plz → ort`?',
              options: ['3NF (Dritte Normalform)', '1NF (Erste Normalform)', '2NF (Zweite Normalform)'],
              correct: 0,
              why: 'Atomar (1NF) und voller Schlüssel (2NF, da PK nur 1 Spalte hat) sind erfüllt – die Kette `id → plz → ort` ist das Lehrbuchbeispiel für eine Verletzung der **3NF**!',
            },
          },
          bites: [
            {
              title: 'Warum Normalisierung? Die 3 gefürchteten Anomalien',
              text: 'Speicherst du alles in einer einzigen breiten Tabelle (`auftraege_mega`), entstehen drei klassische Fehlerquellen: (1) **Änderungsanomalie:** Ändert Anna ihre Adresse, musst du 50 Auftragszeilen anpassen – vergisst du eine, gibt es zwei widersprüchliche Adressen! (2) **Einfügeanomalie:** Du kannst keinen neuen Kunden anlegen, bevor er seine erste Bestellung aufgibt (weil `auftrag_id` Teil des Schlüssels ist). (3) **Löschanomalie:** Löscht du die letzte Bestellung eines Kunden, verschwinden versehentlich auch seine gesamten Stammdaten!',
              analogy: 'Wenn deine Telefonnummer auf 30 Zetteln statt an einer zentralen Stelle im Adressbuch steht, vergisst du beim Nummerwechsel garantiert einige Zettel.',
              takeaway: 'Normalisierung folgt dem Prinzip „Jeder Fakt lebt an genau **einer** Stelle“ (Single Source of Truth).',
              pitfall: 'Normalisierung ist kein Selbstzweck – sie verhindert Widersprüche bei Schreibvorgängen (`INSERT`/`UPDATE`/`DELETE`).',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Du löschst den einzigen Kurs eines neuen Dozenten aus einer unnormalisierten Tabelle – und verlierst dadurch versehentlich Name und E-Mail des Dozenten. Welche Anomalie ist das?',
                options: ['Löschanomalie (Delete Anomaly)', 'Einfügeanomalie', 'Änderungsanomalie'],
                correct: 0,
                why: 'Beim Löschen einer Information (Kurs) geht unbeabsichtigt eine andere Information (Dozent) verloren → klassische Löschanomalie.',
              },
            },
            {
              title: 'Der 1NF → 2NF → 3NF-Merksatz („The Key, the Whole Key, and Nothing but the Key“)',
              text: 'Die drei Normalformen bauen wie Stufen aufeinander auf: **1NF:** Alle Werte sind **atomar** (keine kommagetrennten Listen wie `"Maus, Kabel"`, keine Spalten `artikel1, artikel2`). **2NF:** Gilt ab zusammengesetzten Schlüsseln wie in `bestellpositionen(auftrag_id, produkt_id)`: Spalten wie `produkt_name` hängen nur von `produkt_id` ab (Teilabhängigkeit!) und müssen in eine eigene Tabelle `produkte`. **3NF:** Keine **transitive Abhängigkeit** unter Nicht-Schlüssel-Spalten: `kunde_id → plz → ort` wird in `plz_orte(plz, ort)` ausgelagert! Der berühmte englische Gerichtseid-Merksatz fasst 1NF–3NF perfekt zusammen: *„Jedes Attribut hängt ab vom Schlüssel (1NF), vom ganzen Schlüssel (2NF) und nichts als dem Schlüssel (3NF).“*',
              analogy: '1NF: Jede Schublade enthält nur 1 Ding. 2NF: Kein Etikett hängt nur am halben Schlüssel. 3NF: Keine Umwege über fremde Spalten.',
              takeaway: '1NF = atomar · 2NF = voller Primärschlüssel · 3NF = keine Ketten zwischen Nicht-Schlüsseln!',
              pitfall: 'Hat eine Tabelle einen einspaltigen Primärschlüssel (`id`), ist sie nach 1NF automatisch in 2NF – die eigentliche Prüfung ist dort die **3NF**!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'In einer Tabelle `bestellpositionen(bestell_id, produkt_id, menge, produkt_preis)` mit Primärschlüssel `(bestell_id, produkt_id)` verletzt die Spalte `produkt_preis` (sofern sie der allgemeine Katalogpreis ist) die 2NF.',
                answer: true,
                why: 'Genau! Der allgemeine Katalogpreis hängt nur von `produkt_id` (einem Teil des zusammengesetzten Schlüssels) ab. (Hinweis: Ein historischer *Kaufpreis zum Bestellzeitpunkt* hingegen hängt tatsächlich von beiden ab und bleibt bewusst in der Position!)',
              },
            },
            {
              title: 'Kontrollierte Denormalisierung: OLTP vs. OLAP',
              text: 'Muss man immer sklavisch alles auf 3NF zersplittern? Nein! Unterscheide zwei Welten: Im **OLTP-Betrieb** (Online Transaction Processing: Shop, Banking, Buchungssystem) gibt es viele Schreibvorgänge – hier ist **3NF Goldstandard**, damit Daten konsistent bleiben (Ausnahme: fachliche Schnappschüsse wie der historische Kaufpreis einer Rechnung unabhängig vom aktuellen `produkte.preis`). Im **OLAP-/Analytics-Bereich** (Dashboards, Data Warehouse, Millionen Lesezeilen) können 8-fach-JOINs teuer werden: Hier betreibt man **kontrollierte Denormalisierung** (z. B. Star-Schema mit Fakten- & Dimensionstabellen oder vorberechnete Summenspalten), um Leseabfragen drastisch zu beschleunigen – immer bewusst und automatisiert aktualisiert!',
              analogy: 'Im Lager (OLTP) steht jede Kiste sauber sortiert an genau einem Platz; im Schaufenster (OLAP) stehen fertige Sets bereit, damit Kunden sofort alles auf einen Blick sehen.',
              takeaway: 'Erst sauber in 3NF entwerfen, dann nur bei gemessenem Lese-Engpass gezielt denormalisieren (nie aus Faulheit!).',
              contrast: {
                myth: 'Denormalisierung bedeutet, man ignoriert Schema-Design und wirft alles in eine Tabelle.',
                reality: 'Kontrollierte Denormalisierung startet *immer* mit einem sauberen 3NF-Modell und dupliziert nur einzelne, gezielt gepflegte Spalten oder Reporting-Tabellen für gemessene Performance-Ziele.',
                why: 'Unkontrollierte Redundanz erzeugt Bugs; kontrollierte Redundanz tauscht gezielt Speicher/Schreibaufwand gegen Lesegeschwindigkeit.',
              },
              check: {
                type: 'choice',
                q: 'Wann ist ein historischer `kaufpreis` direkt in `bestellpositionen` (trotz `produkte.preis`) sogar fachlich zwingend notwendig?',
                options: [
                  'Weil sich `produkte.preis` später ändern kann, alte Rechnungen aber den damaligen Kaufpreis unverändert behalten müssen',
                  'Weil `JOIN`s auf `produkte` in SQL verboten sind',
                  'Damit man `PRIMARY KEY` weglassen kann',
                ],
                correct: 0,
                why: 'Das ist keine bloße Redundanz, sondern ein historischer Schnappschuss-Fakt: Der Preis *zum Bestellzeitpunkt* hängt tatsächlich von der Bestellung ab!',
              },
            },
          ],
          figures: [
            {
              caption: 'Der Weg von unstrukturierten Daten (0NF) bis zur Dritten Normalform (3NF).',
              diagram: normalFormDiagram,
            },
            {
              caption: 'OLTP (3NF) vs. OLAP (kontrolliert denormalisiert) im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Normalisiert (OLTP) vs. Denormalisiert (OLAP)',
                columns: [
                  { title: 'OLTP (3NF)', items: ['Viele INSERT/UPDATE/DELETE', 'Keine Redundanz & Anomalien', 'Saubere Konsistenz (Shop, Bank)', 'Mehr kleine JOINs beim Lesen'] },
                  { title: 'OLAP / Analytics', items: ['Fast nur große Lese-Reports', 'Weniger JOINs (Star-Schema)', 'Schnelle Aggregationen', 'Redundanz automatisiert gepflegt'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Im normalisierten 3NF-Schema (`plz_orte`, `kunden_3nf`, `auftraege_3nf`) möchten wir den Gesamtumsatz pro Stadt (`ort`) berechnen.',
            steps: [
              'Durch 3NF liegt `ort` sauber genau einmal pro `plz` in `plz_orte`.',
              'Wir verbinden `auftraege_3nf a` → `kunden_3nf k` (`a.kunde_id = k.id`) → `plz_orte p` (`k.plz = p.plz`).',
              'Wir gruppieren nach `p.ort`, summieren `SUM(a.summe) AS umsatz` und sortieren nach `umsatz DESC, p.ort ASC`.',
            ],
            code: `SELECT p.ort, SUM(a.summe) AS umsatz
FROM auftraege_3nf a
JOIN kunden_3nf k ON k.id = a.kunde_id
JOIN plz_orte p ON p.plz = k.plz
GROUP BY p.ort
ORDER BY umsatz DESC, p.ort ASC;`,
            answer: 'Zürich (`600`), Bern (`300`) – und wenn sich ein Ortsname ändert, reicht ein einziges `UPDATE` in `plz_orte`!',
            checkpoint: {
              afterStep: 0,
              question: 'Wie viele Zeilen müssen in diesem 3NF-Schema geändert werden, wenn die PLZ `8001` einen neuen Bezirksnamen erhält?',
              options: [
                'Genau 1 Zeile in `plz_orte` – egal ob 2 oder 200.000 Kunden dort wohnen',
                'Alle Zeilen in `kunden_3nf` und `auftraege_3nf`',
                'Jeder Auftrag einzeln',
              ],
              correct: 0,
              explain: 'Genau das ist die Stärke der 3NF: Keine Änderungsanomalien mehr!',
            },
            whatIf: {
              question: 'Warum nutzen manche Data Warehouses für genau diesen Report trotzdem eine vorberechnete Reporting-Tabelle mit `ort` direkt neben `summe`?',
              answer: 'Wenn 50 Millionen Aufträge jede Sekunde für Dashboards aggregiert werden, spart eine nächtlich aktualisierte, kontrolliert denormalisierte Analytics-Tabelle teure JOINs.',
            },
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'kunden_bestellungen',
              mode: 'group',
              ask: 'Sieh dir im SQL-Flow-Labor an, wie getrennte normalisierte Tabellen (`kunden` und `bestellungen`) erst bei der Auswertung per `JOIN` + `GROUP BY` zusammengeführt werden.',
            },
          ],
          tasks: [
            makeLabelTask(
              'Beschrifte die vier Stufen der Normalisierung von 0NF bis 3NF in der Grafik.',
              normalFormDiagram,
              [0, 1, 2, 3],
              ['Von unten nach oben: Wiederholgruppen (0NF) → atomar (1NF) → keine Teilabhängigkeit (2NF) → keine transitive Abhängigkeit (3NF).'],
              'Jede Normalform baut strikt auf der vorherigen auf und schließt eine weitere Klasse von Redundanzen aus.',
            ),
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Welcher Normalform-Verstoß liegt jeweils vor?',
              groups: ['Verletzt 1NF', 'Verletzt 2NF', 'Verletzt 3NF'],
              items: [
                { text: 'Spalte `telefonnummern` enthält `"044-111, 079-222"` in einer Zelle', group: 0 },
                { text: 'Tabelle `pos(bestell_id, prod_id, menge, prod_name)` mit PK `(bestell_id, prod_id)`', group: 1 },
                { text: 'Tabelle `kunden(id, name, plz, stadt)` mit PK `id`', group: 2 },
                { text: 'Spalten `hobby1, hobby2, hobby3` nebeneinander in einer Tabelle', group: 0 },
                { text: 'Tabelle `mitarbeiter(id, abteilung_id, abteilungsleiter)` mit PK `id`', group: 2 },
                { text: 'Tabelle `belegung(stud_id, kurs_id, note, kurs_ects)` mit PK `(stud_id, kurs_id)`', group: 1 },
              ],
              hints: ['1NF = Listen/Wiederholspalten; 2NF = hängt nur am halben zusammengesetzten PK; 3NF = Kette über ein Nicht-Schlüssel-Feld.'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'In dieser `kunden`-Tabelle droht eine klassische Änderungsanomalie (3NF-Verletzung). Welche Zeile gehört in eine eigene Tabelle `plz_orte` ausgelagert?',
              steps: [
                'CREATE TABLE kunden (',
                '  id INTEGER PRIMARY KEY,',
                '  name TEXT NOT NULL,',
                '  plz TEXT NOT NULL,',
                '  ort TEXT NOT NULL -- hängt transitiv von plz ab!',
                ');',
              ],
              errorIndex: 4,
              fixes: [
                '`ort` hängt transitiv von `plz` ab und sollte in `plz_orte(plz PRIMARY KEY, ort)` ausgelagert werden, auf die `kunden.plz` per `FOREIGN KEY` verweist.',
                '`name` muss ebenfalls in `plz_orte` verschoben werden.',
                '`plz` darf nicht `TEXT` sein.',
              ],
              correctFix: 0,
              hints: ['Welche Spalte lässt sich eindeutig aus `plz` ableiten?'],
              explain: 'Durch Auslagerung von `(plz, ort)` verschwindet die transitive Abhängigkeit `id → plz → ort` und die Tabelle erreicht 3NF.',
            },
            {
              type: 'multi',
              level: 2,
              prompt: 'Welche Aussagen zu Normalisierung und Denormalisierung stimmen? (Wähle alle richtigen)',
              options: [
                '3NF verhindert Einfüge-, Änderungs- und Löschanomalien im operativen Betrieb (OLTP).',
                'Eine Tabelle mit einspaltigem Primärschlüssel in 1NF erfüllt automatisch 2NF.',
                'Kontrollierte Denormalisierung kann reine Lese-Analysen (OLAP) beschleunigen, erhöht aber den Pflegeaufwand bei Schreibvorgängen.',
                'Denormalisierung bedeutet, man verzichtet auf alle `PRIMARY KEY`s und Datentypen.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Verzichtet kontrollierte Denormalisierung wirklich auf Schlüssel und Typen?'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: 3NF-Tabellen per Doppel-JOIN auswerten',
              task: 'Berechne im 3NF-Schema (`auftraege_3nf`, `kunden_3nf`, `plz_orte`) den gesamten Auftragswert `SUM(a.summe) AS umsatz` pro `p.ort`. Gib `ort` und `umsatz` aus, sortiert nach `umsatz DESC, ort ASC`.',
              starter: 'SELECT p.ort, SUM(a.summe) AS umsatz\nFROM auftraege_3nf a\n-- JOIN kunden_3nf ... JOIN plz_orte ...\nGROUP BY p.ort\nORDER BY umsatz DESC, p.ort ASC;\n',
              schema: SCHEMA_3NF,
              tests: [],
              hints: [
                'Verbinde `JOIN kunden_3nf k ON k.id = a.kunde_id` und `JOIN plz_orte p ON p.plz = k.plz`.',
              ],
              solution: 'SELECT p.ort, SUM(a.summe) AS umsatz FROM auftraege_3nf a JOIN kunden_3nf k ON k.id = a.kunde_id JOIN plz_orte p ON p.plz = k.plz GROUP BY p.ort ORDER BY umsatz DESC, p.ort ASC;',
            },
          ],
          bossIndex: 4,
        }),
      },
    ],
    test: makeSet('ssql-st5-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 5: DML, Constraints, ER-Modellierung & Normalisierung',
      intro: '5 praxisnahe Aufgaben zu sicherem Datenändern, Constraints, 1:n/n:m-Design und 1NF–3NF!',
      tasks: [
        {
          type: 'spotError',
          prompt: 'Welcher Schritt im folgenden DML-Ablauf führt zu einem fatalen Datenverlust in der gesamten Tabelle?',
          steps: [
            'SELECT * FROM artikel WHERE id = 2;',
            'BEGIN TRANSACTION;',
            'DELETE FROM artikel;',
            'COMMIT;',
          ],
          errorIndex: 2,
          fixes: [
            'Bei `DELETE FROM artikel;` fehlt `WHERE id = 2;` – damit werden sämtliche Zeilen der Tabelle gelöscht!',
            '`BEGIN TRANSACTION;` muss nach `COMMIT;` stehen.',
            '`SELECT *` vor einem `DELETE` ist verboten.',
          ],
          correctFix: 0,
          hints: ['Vergleiche die `WHERE`-Bedingung aus Zeile 1 mit Zeile 3!'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Maßnahme dem passenden Konzept aus Stufe 5 zu.',
          groups: ['Constraint (DDL)', 'ER-Modellierung', 'Normalisierung (1NF–3NF)'],
          items: [
            { text: '`CHECK (preis >= 0)` verhindert negative Beträge', group: 0 },
            { text: 'n:m-Beziehung über Zwischentabelle `bestellpositionen` auflösen', group: 1 },
            { text: 'Transitive Abhängigkeit `plz → ort` in eigene Tabelle auslagern', group: 2 },
            { text: '`ON DELETE RESTRICT` schützt Rechnungen vor versehentlichem Löschen', group: 0 },
          ],
          hints: ['Regeln in `CREATE TABLE` = Constraint; Kardinalitäten = ER; Anomalien & Abhängigkeiten = Normalisierung.'],
        },
        {
          type: 'code',
          lang: 'sql',
          title: 'Stufentest SQL: Sicheres UPDATE mit WHERE',
          task: 'Erhöhe in `artikel` den `bestand` aller aktiven Artikel (`aktiv = 1`) mit `bestand < 15` um genau `5` (`bestand = bestand + 5`). Belasse das Prüf-`SELECT` am Ende.',
          starter: '-- UPDATE artikel SET ... WHERE ...\n\nSELECT id, name, bestand FROM artikel ORDER BY id ASC;\n',
          schema: SCHEMA_LAGER,
          tests: [],
          hints: ['Nutze `UPDATE artikel SET bestand = bestand + 5 WHERE aktiv = 1 AND bestand < 15;`.'],
          solution: 'UPDATE artikel SET bestand = bestand + 5 WHERE aktiv = 1 AND bestand < 15; SELECT id, name, bestand FROM artikel ORDER BY id ASC;',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu ER-Modellierung & Normalisierung sind korrekt? (Wähle alle richtigen)',
          options: [
            'Bei einer 1:n-Beziehung liegt der Fremdschlüssel immer auf der n-Seite.',
            'Kommagetrennte Listen in einer Spalte verletzen die 1NF.',
            'Bei `ON DELETE SET NULL` darf die Fremdschlüssel-Spalte nicht als `NOT NULL` definiert sein.',
            'In 3NF dürfen gar keine Fremdschlüssel mehr existieren.',
          ],
          correct: [0, 1, 2],
          hints: ['Gerade in 3NF verbinden Fremdschlüssel die aufgeteilten Tabellen sauber miteinander!'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige den SQL-Tabellenentwurf mit den passenden Constraints.',
          text: 'CREATE TABLE kunden (\n  id INTEGER {{1}} KEY,\n  email TEXT NOT NULL {{2}},\n  rabatt INTEGER {{3}} (rabatt >= 0 AND rabatt <= 50)\n);',
          gaps: [['PRIMARY'], ['UNIQUE'], ['CHECK']],
          distractors: ['FOREIGN', 'DEFAULT', 'INDEX'],
          hints: ['Schlüssel = `PRIMARY`, Eindeutigkeit = `UNIQUE`, Wertebereich = `CHECK`.'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 5: Sauberes 3NF-Datenbankschema für eine Online-Bibliothek',
      brief: 'Entwirf das vollständige relationale 3NF-Datenbankschema (DDL) für eine Stadtbibliothek: Es gibt **Mitglieder**, **Bücher**, **Autoren** (ein Buch kann mehrere Autoren haben, ein Autor mehrere Bücher!) und **Ausleihen** (inkl. Ausleihdatum, Rückgabedatum und Mahngebühr in Cent).',
      steps: [
        'Identifiziere alle Entitäten und ihre Kardinalitäten (wo ist 1:n, wo ist n:m?).',
        'Schreibe saubere `CREATE TABLE`-Statements inkl. passender Datentypen, `PRIMARY KEY`, `NOT NULL`, `UNIQUE` (z. B. E-Mail & ISBN) und `CHECK` (z. B. `mahngebuehr_cent >= 0`).',
        'Setze sinnvolle `FOREIGN KEY ... ON DELETE`-Regeln (z. B. `RESTRICT` bei laufenden Ausleihen, `CASCADE` bei der `buch_autoren`-Zwischentabelle).',
        'Prüfe kurz gegen 1NF, 2NF und 3NF und schreibe ein sicheres `UPDATE`-Beispiel mit `WHERE`, das eine Rückgabe einträgt.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrekte Tabellen inkl. n:m-Zwischentabelle `buch_autoren(buch_id, autor_id)`', points: 3 },
        { criterion: 'Sinnvolle Datentypen (ISBN/PLZ als TEXT, Cent-Beträge als INTEGER, ISO-Datum) & Constraints (NOT NULL, UNIQUE, CHECK)', points: 3 },
        { criterion: 'Begründete FOREIGN KEY ON DELETE-Regeln (RESTRICT vs. CASCADE)', points: 2 },
        { criterion: 'Saubere 3NF-Prüfung & sicheres DML-Statement mit WHERE', points: 2 },
      ],
      starter: `-- 1) mitglieder, autoren, buecher
CREATE TABLE mitglieder ( ... );
CREATE TABLE autoren ( ... );
CREATE TABLE buecher ( ... );

-- 2) n:m Zwischentabelle buch_autoren & 1:n ausleihen
CREATE TABLE buch_autoren ( ... );
CREATE TABLE ausleihen ( ... );

-- 3) Sicheres UPDATE für Rückgabe
UPDATE ausleihen SET ... WHERE ...;`,
      solution: `PRAGMA foreign_keys = ON;

CREATE TABLE mitglieder (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  aktiv INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE autoren (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE buecher (
  id INTEGER PRIMARY KEY,
  isbn TEXT NOT NULL UNIQUE,
  titel TEXT NOT NULL,
  erscheinungsjahr INTEGER CHECK (erscheinungsjahr >= 1450)
);

-- n:m-Zwischentabelle: Buch <-> Autor
CREATE TABLE buch_autoren (
  buch_id INTEGER NOT NULL,
  autor_id INTEGER NOT NULL,
  PRIMARY KEY (buch_id, autor_id),
  FOREIGN KEY (buch_id) REFERENCES buecher(id) ON DELETE CASCADE,
  FOREIGN KEY (autor_id) REFERENCES autoren(id) ON DELETE CASCADE
);

-- 1:n zu mitglieder & buecher; RESTRICT schützt Ausleihhistorie
CREATE TABLE ausleihen (
  id INTEGER PRIMARY KEY,
  mitglied_id INTEGER NOT NULL,
  buch_id INTEGER NOT NULL,
  ausgeliehen_am TEXT NOT NULL,
  zurueck_am TEXT,
  mahngebuehr_cent INTEGER NOT NULL DEFAULT 0 CHECK (mahngebuehr_cent >= 0),
  FOREIGN KEY (mitglied_id) REFERENCES mitglieder(id) ON DELETE RESTRICT,
  FOREIGN KEY (buch_id) REFERENCES buecher(id) ON DELETE RESTRICT
);

-- Sichere Rückgabe per Primärschlüssel
UPDATE ausleihen
SET zurueck_am = '2025-03-20'
WHERE id = 42 AND zurueck_am IS NULL;`,
    },
  };

  /* ============================================================================
     STUFE 6: INDIZES, TRANSAKTIONEN, SICHERHEIT & PERFORMANCE
     ============================================================================ */

  const s6: Stage = {
    id: 'ssql-st6',
    name: 'Stufe 6: Indizes, Transaktionen, Sicherheit & Performance',
    goal: 'B-Tree-Indizes & EXPLAIN QUERY PLAN gezielt einsetzen, ACID-Transaktionen, Isolation Levels & Deadlocks meistern, Views, Trigger und Prepared Statements gegen SQL-Injection anwenden sowie fundierte SQL-vs.-NoSQL-Architekturentscheidungen treffen.',
    sheet: `# SQL Stufe 6 – Spickzettel: Indizes, Transaktionen, Sicherheit & Architektur

- **B-Tree-Indizes & \`EXPLAIN QUERY PLAN\`:**
  - Ein **B-Tree-Index** verwandelt einen langsamen **Full Table Scan** ($O(n)$) in eine schnelle **Index-Suche** ($O(\\log n)$) — wie das Stichwortverzeichnis am Ende eines Buchs.
  - **Composite Index \`(a, b)\` (Leftmost-Prefix-Regel):** Hilft bei \`WHERE a = ?\` und \`WHERE a = ? AND b = ?\`, aber **nicht** allein für \`WHERE b = ?\`!
  - **Sargable Prädikate:** Keine Funktion auf die indizierte Spalte packen! Statt \`WHERE strftime('%Y', datum) = '2025'\` immer Bereichsvergleich \`WHERE datum >= '2025-01-01' AND datum < '2026-01-01'\`.
  - **Trade-off:** Indizes beschleunigen \`SELECT\`, verlangsamen aber \`INSERT\`/\`UPDATE\`/\`DELETE\` und brauchen Speicher — niemals blind jede Spalte indizieren!
- **Transaktionen & ACID:**
  - \`BEGIN TRANSACTION; ... COMMIT;\` (alles sichern) oder \`ROLLBACK;\` (alles verwerfen).
  - **A**tomicity (Alles-oder-Nichts) · **C**onsistency (Constraints bleiben gültig) · **I**solation (parallele Transaktionen stören sich nicht) · **D**urability (nach \`COMMIT\` dauerhaft gespeichert, z. B. per WAL).
  - **Deadlocks vermeiden:** Mehrere Ressourcen (z. B. Konten) immer in derselben festen Reihenfolge sperren (z. B. aufsteigend nach \`id\`).
- **Views, Trigger & SQL-Injection-Schutz:**
  - **\`CREATE VIEW\`:** Gespeicherte, wiederverwendbare \`SELECT\`-Abfrage (kapselt Logik & Spalten-Zugriff).
  - **\`CREATE TRIGGER\`:** Automatische Datenbank-Aktion bei \`INSERT\`/\`UPDATE\`/\`DELETE\` (z. B. Audit-Log) — sparsam einsetzen, da „unsichtbare“ Seiteneffekte schwer zu debuggen sind!
  - **SQL-Injection verhindern:** Nutzereingaben **niemals** per String-Konkatenation in SQL kleben (\`"SELECT ... '" + user + "'"\`), sondern **immer Prepared Statements / Parameterized Queries** (\`WHERE email = ?\` / \`$1\`) nutzen!
- **SQL vs. NoSQL (Polyglot Persistence):**
  - **Relational (SQL):** Starke Konsistenz, ACID, komplexe JOINs, Buchhaltung, Finanzen, ERP, Standard-Backend.
  - **NoSQL:** **Key-Value** (Redis: Sessions/Caching), **Document** (MongoDB: flexible Katalog-Dokumente), **Graph** (Neo4j: tiefe Netzwerke/Betrugserkennung), **Time-Series** (Sensoren/Metriken).`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'ssql-l21',
        title: 'Wie Indizes (B-Tree) funktionieren, EXPLAIN QUERY PLAN & wann ein Index hilft (oder schadet!)',
        goal: 'Full Table Scans von B-Tree-Index-Suchen unterscheiden, EXPLAIN QUERY PLAN lesen, sargable Abfragen schreiben und die Kosten von Über-Indizierung abwägen.',
        set: makeSet('ssql-l21-set', now, {
          kind: 'java',
          topic: 'B-Tree-Indizes, EXPLAIN & Query-Performance',
          intro: 'Eine Abfrage auf 10 Millionen Zeilen dauert ohne Index 8 Sekunden – mit dem richtigen B-Tree-Index 2 Millisekunden. Doch ein falsch gebauter Index kostet nur Schreibzeit!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Langsame Event-Suche um das 100-Fache beschleunigen',
            role: 'Performance-Engineer',
            setting: 'Das Monitoring-Dashboard braucht 6 Sekunden zum Laden, obwohl auf `events(erstellt_am)` bereits ein Index liegt – warum ignoriert SQLite ihn?',
            goal: 'B-Tree-Prinzip, Leftmost-Prefix-Regel, `EXPLAIN QUERY PLAN` und sargable Bereichsfilter beherrschen.',
          },
          glossary: [
            { term: 'B-Tree-Index', def: 'Ausbalancierte Baumstruktur, die Spaltenwerte sortiert speichert und Datensätze in logarithmischer Zeit O(log n) findet.' },
            { term: 'Full Table Scan (SCAN)', def: 'Die Datenbank muss jede einzelne Zeile der gesamten Tabelle lesen – langsam bei großen Tabellen.' },
            { term: 'Sargable (Search ARGument ABLE)', def: 'Eine `WHERE`-Bedingung, die die indizierte Spalte unverändert lässt (z. B. `datum >= ...`), sodass der Index genutzt werden kann.' },
            { term: 'Composite Index (Zusammengesetzter Index)', def: 'Ein Index über mehrere Spalten `(a, b)`, der nach der Leftmost-Prefix-Regel für `a` und `(a, b)` wirkt.' },
          ],
          hook: {
            title: 'Erst tippen: Warum nutzt SQL diesen Index NICHT?',
            text: 'Auf `events(erstellt_am)` existiert ein B-Tree-Index. Ein Entwickler schreibt:\n```sql\nSELECT * FROM events\nWHERE substr(erstellt_am, 1, 4) = \'2025\';\n```\nWarum macht die Datenbank trotzdem einen langsamen Full Table Scan?',
            analogy: 'Wenn ein Telefonbuch nach Nachnamen sortiert ist, hilft es dir null bei der Frage „Finde alle Personen, deren 3. Buchstabe ein `r` ist“.',
            check: {
              type: 'choice',
              q: 'Warum ignoriert die Datenbank den Index auf `erstellt_am` bei `WHERE substr(erstellt_am, 1, 4) = \'2025\'`?',
              options: [
                'Weil die Funktion `substr(...)` auf die Spalte angewendet wird – der B-Tree kennt nur die Rohwerte, nicht die berechneten Funktionswerte',
                'Weil Indizes bei Textspalten grundsätzlich nicht funktionieren',
                'Weil `=` niemals einen Index nutzen kann',
              ],
              correct: 0,
              why: 'Sobald du eine Funktion um die indizierte Spalte wickelst, ist das Prädikat nicht mehr **sargable**. Lösung: `WHERE erstellt_am >= \'2025-01-01\' AND erstellt_am < \'2026-01-01\'`!',
            },
          },
          bites: [
            {
              title: 'B-Tree-Index: Vom Full Table Scan (O(n)) zum Baum-Sprung (O(log n))',
              text: 'Ohne Index liest die Datenbank bei `WHERE id = 42` im schlimmsten Fall **jede einzelne Zeile** von oben bis unten (**Full Table Scan**, $O(n)$). Ein **B-Tree-Index** speichert die Spaltenwerte sortiert in einer flachen, ausbalancierten Baumstruktur mit Verweisen (*Row-IDs*) auf die echten Tabellenzeilen. Bei 10 Millionen Zeilen braucht ein B-Tree oft nur **3–4 Seitenzugriffe** ($O(\\log n)$) statt 10 Millionen Vergleichen! Neben `=` beschleunigt ein B-Tree auch Bereichsabfragen (`>`, `<`, `BETWEEN`), `ORDER BY` und Präfix-Suchen (`LIKE \'Alpen%\'`), aber **kein** führendes Wildcard (`LIKE \'%Tech\'`)!',
              analogy: 'Ein Full Table Scan liest ein 1.000-Seiten-Lexikon Seite für Seite; ein B-Tree schlägt im alphabetischen Stichwortverzeichnis nach und springt direkt auf Seite 814.',
              takeaway: 'B-Tree-Indizes beschleunigen `=`, `<`, `>`, `BETWEEN`, `ORDER BY` und `LIKE \'abc%\'` auf $O(\\log n)$.',
              pitfall: '`LIKE \'%wort%\'` mit führendem `%` kann keinen normalen B-Tree-Index nutzen – dafür braucht man Volltextsuche (`FTS5` / Trigram-Index).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche dieser `WHERE`-Bedingungen kann einen normalen B-Tree-Index auf `firma` direkt nutzen?',
                options: [
                  "`WHERE firma LIKE 'Alpen%'` (fester Präfix am Anfang)",
                  "`WHERE firma LIKE '%Tech'` (führendes Prozentzeichen)",
                  "`WHERE LOWER(firma) = 'alpentech'` (ohne Funktionsindex)",
                ],
                correct: 0,
                why: 'Der B-Tree ist alphabetisch von links nach rechts sortiert – ein fester Anfang (`Alpen%`) grenzt sofort einen kompakten Bereich ein!',
              },
            },
            {
              title: 'EXPLAIN QUERY PLAN & die Leftmost-Prefix-Regel',
              text: 'Rate niemals, ob dein Index wirklich greift – **miss es mit `EXPLAIN QUERY PLAN SELECT ...`** (in Postgres/MySQL `EXPLAIN ANALYZE`)! Steht im Plan `SCAN events`, liest die DB die ganze Tabelle. Steht dort **`SEARCH events USING INDEX ...`**, nutzt sie den B-Tree! Bei einem zusammengesetzten Index `CREATE INDEX idx_typ_datum ON events(typ, erstellt_am)` gilt die **Leftmost-Prefix-Regel**: Er hilft für `WHERE typ = ...` und `WHERE typ = ... AND erstellt_am >= ...` – aber **nicht** für `WHERE erstellt_am >= ...` allein, weil die Sortierung primär nach `typ` beginnt!',
              analogy: 'Ein Telefonbuch sortiert nach `(Nachname, Vorname)` hilft sofort bei „Müller“ oder „Müller, Anna“ – aber gar nicht bei „alle Annas“ ohne Nachnamen.',
              takeaway: 'Erst mit `EXPLAIN QUERY PLAN` prüfen (`SCAN` vs. `SEARCH USING INDEX`); bei Composite-Indizes immer die Gleichheits-Spalte (`=`) vor die Bereichs-Spalte (`>=`) stellen!',
              pitfall: 'Schreibst du `SELECT *`, muss die Datenbank oft trotzdem zur Haupttabelle springen; enthält der Index bereits alle benötigten Spalten (**Covering Index**), liest sie gar nicht erst die Haupttabelle!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Ein zusammengesetzter Index auf `(typ, erstellt_am)` kann eine Abfrage mit ausschließlich `WHERE erstellt_am >= \'2025-01-01\'` (ohne Filter auf `typ`) optimal über die Leftmost-Prefix-Regel bedienen.',
                answer: false,
                why: 'Falsch! Da `typ` ganz links im Index steht, sind die Daten primär nach `typ` sortiert – eine reine Suche nach `erstellt_am` verletzt die Leftmost-Prefix-Regel.',
              },
            },
            {
              title: 'Wann ein Index schadet (Write Amplification & geringe Selektivität)',
              text: 'Wenn Indizes so schnell sind – warum indiziert man nicht einfach *jede* Spalte? Weil jeder Index **echte Kosten** hat: (1) Bei **jedem `INSERT`, `UPDATE` und `DELETE`** muss die Datenbank nicht nur die Tabelle, sondern **jeden einzelnen B-Tree-Index** mit umbauen (Schreib-Verlangsamung!). (2) Indizes verbrauchen RAM und Plattenplatz. (3) Bei Spalten mit sehr **geringer Selektivität** (z. B. `aktiv` mit 95 % `1`) lohnt sich der Index-Sprung oft nicht – der Optimizer macht lieber gleich einen sequentiellen Scan. Indiziere deshalb gezielt: **Primärschlüssel** (automatisch), **Fremdschlüssel** (für JOINs!) und häufige **`WHERE`/`ORDER BY`-Spalten**.',
              analogy: 'Zehn verschiedene Stichwortverzeichnisse hinten im Buch machen das Nachschlagen schnell – aber jedes Mal, wenn du eine neue Seite schreibst, musst du alle zehn Verzeichnisse neu sortieren!',
              takeaway: 'Indizes beschleunigen Lesen, bremsen aber Schreiben – gezielt nach echten Abfragen & `EXPLAIN` anlegen!',
              contrast: {
                myth: 'Je mehr Indizes eine Tabelle hat, desto schneller ist die Datenbank insgesamt.',
                reality: 'Überflüssige Indizes blähen Speicher auf, verlangsamen jeden Schreibvorgang (`INSERT`/`UPDATE`/`DELETE`) und machen den Query-Optimizer träger.',
                why: 'Jeder Index ist ein Trade-off zwischen Lese-Geschwindigkeit und Schreib-Overhead.',
              },
              check: {
                type: 'gap',
                prompt: 'Welche häufig vergessenen Spalten sollten in relationalen Datenbanken fast immer indiziert werden, weil sie ständig in `JOIN ... ON` und `ON DELETE`-Prüfungen verwendet werden?',
                answer: ['Fremdschlüssel', 'Foreign Keys', 'FOREIGN KEY'],
                options: ['Fremdschlüssel', 'Kommentar-Texte', 'Boolean-Flags', 'Zufalls-Notizen'],
                why: 'Während `PRIMARY KEY` automatisch indiziert wird, legen viele Datenbanken (wie PostgreSQL und SQLite) auf `FOREIGN KEY`-Spalten **keinen** automatischen Index an!',
              },
            },
          ],
          figures: [
            {
              caption: 'Wie ein B-Tree-Index in wenigen Sprüngen direkt zur gesuchten Tabellenzeile führt.',
              diagram: btreeDiagram,
            },
            {
              caption: 'Full Table Scan vs. B-Tree-Index-Suche im Query-Plan.',
              diagram: {
                type: 'compare',
                title: 'EXPLAIN QUERY PLAN: SCAN vs. SEARCH',
                columns: [
                  { title: 'SCAN tabelle (langsam)', items: ['Liest jede Zeile der Tabelle', 'Laufzeit O(n)', 'Typisch bei fehlendem Index', 'Oder Funktion auf Indexspalte'] },
                  { title: 'SEARCH USING INDEX (schnell)', items: ['Springt direkt über B-Tree', 'Laufzeit O(log n)', 'Nutzt sargable Filter (=, >=, <)', 'Beachtet Leftmost-Prefix-Regel'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Beschleunige die Suche nach allen `query`-Events im Januar und Februar 2025 in `events(id, typ, erstellt_am, dauer_ms)` mit einem Composite-Index und einer sargablen Abfrage.',
            steps: [
              'Wir legen den zusammengesetzten Index mit Gleichheits-Spalte zuerst (`typ`) und Bereichs-Spalte danach (`erstellt_am`) an: `CREATE INDEX idx_events_typ_datum ON events(typ, erstellt_am);`.',
              'Statt `substr(erstellt_am, 1, 7) IN (...)` schreiben wir einen sargablen Bereichsvergleich: `erstellt_am >= \'2025-01-01\' AND erstellt_am < \'2025-03-01\'`.',
              'Mit `EXPLAIN QUERY PLAN` bestätigt SQLite `SEARCH events USING INDEX idx_events_typ_datum (typ=? AND erstellt_am>? AND erstellt_am<?)`.',
            ],
            code: `CREATE INDEX idx_events_typ_datum
ON events (typ, erstellt_am);

SELECT id, typ, erstellt_am, dauer_ms
FROM events
WHERE typ = 'query'
  AND erstellt_am >= '2025-01-01'
  AND erstellt_am < '2025-03-01'
ORDER BY id ASC;`,
            answer: 'Liefert Event `2` (2025-01-05, 180 ms) und Event `4` (2025-02-01, 95 ms) direkt über den B-Tree-Index!',
            checkpoint: {
              afterStep: 0,
              question: 'Warum steht `typ` vor `erstellt_am` in `CREATE INDEX idx_events_typ_datum ON events(typ, erstellt_am)`?',
              options: [
                'Weil `typ = \'query\'` eine exakte Gleichheitsbedingung ist und `erstellt_am` ein Bereich (`>=`, `<`) – Gleichheit vor Bereich nutzt den B-Tree optimal aus',
                'Weil Textspalten immer vor Zahlen stehen müssen',
                'Die Spaltenreihenfolge im Composite-Index ist völlig egal',
              ],
              correct: 0,
              explain: 'Merkregel **ESR (Equality → Sort → Range)**: Erst exakte Gleichheit (`=`), dann Sortierung/Bereich (`>=`, `<`)!',
            },
            whatIf: {
              question: 'Was würde passieren, wenn du zusätzlich `dauer_ms` mit in den Index aufnimmst (`events(typ, erstellt_am, dauer_ms)`)?',
              answer: 'Dann entsteht für diese Abfrage ein **Covering Index** (`USING COVERING INDEX`): SQLite liest alle Werte direkt aus dem Index, ohne überhaupt die eigentliche Tabelle anzufassen!',
            },
          },
          labs: [],
          tasks: [
            makeLabelTask(
              'Beschrifte den Suchpfad durch den B-Tree-Index (Wurzel, Knoten und Ziel-Blatt).',
              btreeDiagram,
              [0, 1, 2, 4],
              ['Ganz oben steht der Wurzel-Knoten `[30 | 70]`, in der Mitte liegen die Bereichs-Knoten, im mittleren Blatt liegt `42 -> Zeile #814`.'],
              'Jeder Vergleich im B-Tree schließt sofort ganze Teilbäume aus – daher wächst die Suchzeit nur logarithmisch O(log n).',
            ),
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Trotz Index auf `events(erstellt_am)` zeigt `EXPLAIN QUERY PLAN` einen langsamen Full Table Scan. Welche Zeile sabotiert die Index-Nutzung?',
              steps: [
                'SELECT id, typ, dauer_ms',
                'FROM events',
                "WHERE strftime('%Y', erstellt_am) = '2025'",
                'ORDER BY id ASC;',
              ],
              errorIndex: 2,
              fixes: [
                'Die Funktion `strftime(...)` auf der Indexspalte macht das Prädikat nicht sargable – besser: `WHERE erstellt_am >= \'2025-01-01\' AND erstellt_am < \'2026-01-01\'`.',
                '`ORDER BY id ASC` verhindert grundsätzlich jeden Index.',
                '`SELECT` muss immer `SELECT *` nutzen, damit ein Index greift.',
              ],
              correctFix: 0,
              hints: ['Wird hier eine Funktion direkt auf die indizierte Spalte `erstellt_am` angewendet?'],
              explain: 'Sargable Bereichsvergleiche lassen die Spalte `erstellt_am` nackt auf der linken Seite – so springt der B-Tree sofort an den Jahresanfang!',
            },
            {
              type: 'annotate',
              afterBite: 1,
              level: 2,
              mode: 'mark',
              prompt: 'Performance-Code-Review: Markiere in dieser langsamen Abfrage alle **Performance-Bremsen** (`perf_issue`) und den **sargablen Filter** (`good_filter`).',
              sourceTitle: 'Langsamer Analytics-Query im Review',
              markup: 'SELECT [[*|perf_issue|Liest unnötig alle Spalten und verhindert Covering-Indizes.]]\nFROM events\nWHERE [[typ = \'query\'|good_filter|Exakter Gleichheitsvergleich auf unveränderter Spalte – ideal für B-Tree!]]\n  AND [[substr(erstellt_am, 1, 4) = \'2025\'|perf_issue|Funktion auf Indexspalte macht Bedingung nicht sargable.]]\n  AND [[typ LIKE \'%ry\'|perf_issue|Führendes Wildcard % erzwingt Scan statt B-Tree-Suche.]];',
              tags: [
                { id: 'perf_issue', label: 'Performance-Bremse' },
                { id: 'good_filter', label: 'Sargabler Filter' },
              ],
              hints: ['Suche nach `SELECT *`, einer Funktion um eine Spalte und einem führenden `%` in `LIKE`.'],
              explain: 'Saubere Spaltenliste + nackte Spalten im `WHERE` + kein führendes `%` machen den Weg frei für den Query-Optimizer.',
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen zu B-Tree-Indizes sind korrekt? (Wähle alle richtigen)',
              options: [
                'Ein Index beschleunigt Leseabfragen (`SELECT`), verlangsamt aber `INSERT`/`UPDATE`/`DELETE` etwas.',
                'Ein Composite-Index `(a, b)` hilft bei `WHERE a = 1 AND b > 10`, aber nicht allein bei `WHERE b > 10`.',
                'Fremdschlüssel-Spalten sollten in der Regel explizit indiziert werden, um `JOIN`s zu beschleunigen.',
                'Auf jede Spalte jeder Tabelle sollte pauschal ein eigener Index gelegt werden.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Was passiert mit Schreibgeschwindigkeit und Speicher bei pauschalem Voll-Indizieren?'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Composite-Index anlegen & sargable abfragen',
              task: 'Lege auf `events` einen Composite-Index `idx_events_typ_datum` über `(typ, erstellt_am)` an und schreibe danach eine **sargable** Abfrage, die `id`, `erstellt_am` und `dauer_ms` aller `query`-Events im Jahr 2025 (`erstellt_am >= \'2025-01-01\' AND erstellt_am < \'2026-01-01\'`) ausgibt, sortiert nach `id ASC`.',
              starter: "-- 1) CREATE INDEX idx_events_typ_datum ON ...\n-- 2) Sargable SELECT-Abfrage auf events\n",
              schema: SCHEMA_EVENTS,
              tests: [],
              hints: [
                'Index: `CREATE INDEX idx_events_typ_datum ON events(typ, erstellt_am);`.',
                "Abfrage: `SELECT id, erstellt_am, dauer_ms FROM events WHERE typ = 'query' AND erstellt_am >= '2025-01-01' AND erstellt_am < '2026-01-01' ORDER BY id ASC;`.",
              ],
              solution: "CREATE INDEX idx_events_typ_datum ON events(typ, erstellt_am); SELECT id, erstellt_am, dauer_ms FROM events WHERE typ = 'query' AND erstellt_am >= '2025-01-01' AND erstellt_am < '2026-01-01' ORDER BY id ASC;",
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'ssql-l22',
        title: 'Transaktionen, COMMIT / ROLLBACK & ACID-Garantien (Isolation Levels & Deadlocks)',
        goal: 'Mehrere SQL-Schritte atomar in Transaktionen kapseln, alle vier ACID-Garantien sicher unterscheiden sowie Isolation-Anomalien und Deadlocks verstehen und verhindern.',
        set: makeSet('ssql-l22-set', now, {
          kind: 'java',
          topic: 'Transaktionen, ACID, Isolation Levels & Deadlocks',
          intro: 'Was passiert, wenn bei einer Banküberweisung nach der Abbuchung der Strom ausfällt – bevor das Geld gutgeschrieben wurde? Transaktionen & ACID retten dein Geld!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Geld verschwindet im Überweisungs-Service',
            role: 'Backend-Lead im FinTech-Team',
            setting: 'Bei einem Server-Absturz mitten in einer Überweisung wurden Anna 150 € abgebucht, aber Ben nie gutgeschrieben – außerdem blockieren sich parallele Buchungen gegenseitig.',
            goal: 'Transaktionen mit `BEGIN`/`COMMIT`/`ROLLBACK` nutzen, ACID-Garantien anwenden und Deadlocks gezielt ausschalten.',
          },
          glossary: [
            { term: 'Transaktion', def: 'Eine logische Einheit aus mehreren SQL-Befehlen, die entweder komplett (`COMMIT`) oder gar nicht (`ROLLBACK`) wirksam wird.' },
            { term: 'ACID', def: 'Die vier Garantien relationaler Transaktionen: Atomicity, Consistency, Isolation, Durability.' },
            { term: 'Isolation Level', def: 'Stufe, wie stark parallele Transaktionen voneinander abgeschirmt werden (z. B. Read Committed, Repeatable Read, Serializable).' },
            { term: 'Deadlock', def: 'Gegenseitige Blockade: Transaktion A wartet auf Sperre von B, während B gleichzeitig auf Sperre von A wartet.' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert bei einem Absturz nach Schritt 1?',
            text: 'Eine App führt zwei einzelne SQL-Befehle **ohne** Transaktion aus:\n```sql\nUPDATE konten SET saldo = saldo - 150 WHERE id = 1; -- Erfolg\n-- JETZT stürzt der Server ab!\nUPDATE konten SET saldo = saldo + 150 WHERE id = 2; -- läuft nie\n```\nWas ist der Kontostand nach dem Neustart?',
            analogy: 'Du wirfst 150 € aus dem Fenster, bevor du zur Kasse gehst – das Geld ist weg, ohne dass es jemand bekommen hat.',
            check: {
              type: 'choice',
              q: 'Welche Folge hat der Absturz ohne `BEGIN TRANSACTION ... COMMIT`?',
              options: [
                'Anna hat 150 € weniger, Ben hat 0 € mehr – 150 € sind spurlos verschwunden (Verletzung der Atomicity)!',
                'Die Datenbank macht Schritt 1 auch ohne Transaktion automatisch rückgängig',
                'Ben bekommt die 150 € beim Neustart automatisch gutgeschrieben',
              ],
              correct: 0,
              why: 'Im Standard-Autocommit-Modus wird jeder Einzelbefehl sofort festgeschrieben. Nur eine **Transaktion** klammert beide `UPDATE`s zu einem unteilbaren Alles-oder-Nichts-Paket zusammen!',
            },
          },
          bites: [
            {
              title: 'BEGIN, COMMIT & ROLLBACK: Das Alles-oder-Nichts-Prinzip',
              text: 'Mit **`BEGIN TRANSACTION;`** eröffnest du einen geschützten Arbeitsraum. Alle folgenden `INSERT`-, `UPDATE`- und `DELETE`-Befehle werden zunächst vorgemerkt. Klappt alles fehlerfrei, macht **`COMMIT;`** alle Änderungen auf einen Schlag dauerhaft und für andere sichtbar. Tritt dazwischen ein Fehler auf (z. B. ein `CHECK (saldo >= 0)`-Verstoß oder ein Netzwerkabbruch), macht **`ROLLBACK;`** sämtliche Schritte seit `BEGIN` spurlos rückgängig – als hätte die Transaktion nie begonnen!',
              analogy: 'Wie ein sicherer Warenkorb-Entwurf: Erst beim Klick auf „Verbindlich bestellen“ (`COMMIT`) wird gebucht; bei „Abbrechen“ (`ROLLBACK`) bleibt alles wie zuvor.',
              takeaway: 'Zusammengehörige Schreibvorgänge (Überweisung, Bestellung + Lagerabbuchung) gehören **immer** in eine Transaktion (`BEGIN ... COMMIT/ROLLBACK`).',
              pitfall: 'Halte Transaktionen immer möglichst **kurz**! Während eine Transaktion offen ist, blockiert sie oft Zeilen oder ganze Tabellen – mache niemals langsame HTTP-Calls mitten in einer DB-Transaktion!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Du startest `BEGIN TRANSACTION;`, führst ein `UPDATE` aus und bemerkst einen Fehler. Mit welchem Befehl stellst du den exakten Zustand vor `BEGIN` wieder her?',
                options: ['`ROLLBACK;`', '`COMMIT;`', '`DELETE;`'],
                correct: 0,
                why: '`ROLLBACK;` verwirft alle unbestätigten Änderungen seit `BEGIN TRANSACTION;`.',
              },
            },
            {
              title: 'ACID: Die vier Säulen verlässlicher Datenbanken',
              text: 'Relationale Datenbanken geben dir das berühmte **ACID**-Versprechen: **A – Atomicity (Unteilbarkeit):** Entweder alle Schritte der Transaktion werden wirksam oder keiner. **C – Consistency (Konsistenz):** Jede abgeschlossene Transaktion führt die Datenbank von einem gültigen Zustand in einen anderen gültigen Zustand (alle `CHECK`-, `UNIQUE`- und `FOREIGN KEY`-Regeln bleiben intakt). **I – Isolation (Abgeschottetheit):** Gleichzeitig laufende Transaktionen sehen keine halbfertigen Zwischenstände voneinander. **D – Durability (Dauerhaftigkeit):** Nach erfolgreichem `COMMIT` überleben die Daten selbst einen sofortigen Stromausfall (gesichert über das **Write-Ahead Log / WAL** auf der Platte).',
              analogy: 'A = ganz oder gar nicht · C = Regeln bleiben heil · I = jeder arbeitet ungestört am eigenen Schreibtisch · D = nach dem Stempel feuerfest im Tresor.',
              takeaway: 'ACID garantiert, dass weder Abstürze noch gleichzeitige Zugriffe deine Datenbank in einen korrupten Zustand bringen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: '„Durability“ (D in ACID) bedeutet, dass Daten nach einem bestätigten `COMMIT` selbst bei einem unmittelbaren Server-Stromausfall nicht verloren gehen.',
                answer: true,
                why: 'Genau! Datenbanken schreiben Änderungen ins Write-Ahead Log (WAL) auf dauerhaften Speicher, bevor `COMMIT` Erfolg meldet.',
              },
            },
            {
              title: 'Isolation Levels & Deadlocks elegant vermeiden',
              text: 'Wenn hunderte Nutzer gleichzeitig lesen und schreiben, regelt das **Isolation Level** den Kompromiss zwischen Geschwindigkeit und strikter Trennung: Niedrige Stufen vermeiden zumindest **Dirty Reads** (Lesen unbestätigter Daten, die später per `ROLLBACK` verschwinden: *Read Committed*), höhere Stufen verhindern zudem **Non-Repeatable Reads** (*Repeatable Read*) und **Phantom Reads** (*Serializable*). Und was ist ein **Deadlock**? Transaktion T1 sperrt Konto 1 und wartet auf Konto 2; gleichzeitig sperrt T2 Konto 2 und wartet auf Konto 1 — beide warten ewig! Die Datenbank erkennt den Kreis und bricht eine Transaktion ab. Die beste Vorbeugung: **Alle Transaktionen sperren Konten immer in derselben Reihenfolge** (z. B. immer kleinere `id` zuerst: erst Konto 1, dann Konto 2)!',
              analogy: 'Zwei Personen in einem engen Flur weichen sich ständig in dieselbe Richtung aus (Deadlock) – eine feste „Rechtsgehen“-Regel (feste Lock-Reihenfolge) löst das Problem dauerhaft.',
              takeaway: 'Deadlocks verhinderst du am wirksamsten durch **einheitliche Sperr-Reihenfolge** (z. B. `ORDER BY id ASC`) und kurze Transaktionen.',
              contrast: {
                myth: 'Bei einem Deadlock friert eine moderne SQL-Datenbank für immer ein und muss neu gestartet werden.',
                reality: 'Die Datenbank erkennt den Deadlock-Zyklus automatisch, bricht eine der beteiligten Transaktionen mit einem Rollback-Fehler ab, und die Anwendung kann sie sauber wiederholen (Retry).',
                why: 'Trotz automatischer Erkennung sind Deadlocks teuer – feste Lock-Reihenfolge verhindert sie von vornherein.',
              },
              check: {
                type: 'choice',
                q: 'Wie verhinderst du Deadlocks bei gleichzeitigen Überweisungen zwischen zwei Konten (z. B. A→B und gleichzeitig B→A) am zuverlässigsten?',
                options: [
                  'Beide Transaktionen sperren/aktualisieren die beiden Konten immer in derselben festen Reihenfolge (z. B. kleinere `konto_id` zuerst)',
                  'Man schaltet Transaktionen komplett ab',
                  'Man macht die Transaktion künstlich länger, indem man 5 Sekunden pausiert',
                ],
                correct: 0,
                why: 'Wenn beide Transaktionen zuerst das Konto mit der kleineren ID anfordern, kann kein zyklisches Warten entstehen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Lebenszyklus einer SQL-Transaktion: Entweder komplett COMMIT oder sauberer ROLLBACK.',
              diagram: {
                type: 'decision',
                title: 'Ablauf einer Bank-Transaktion',
                question: 'BEGIN → Abbuchung (-150) & Gutschrift (+150) fehlerfrei?',
                yes: 'COMMIT (beide Änderungen dauerhaft im WAL gespeichert)',
                no: 'ROLLBACK (beide Konten zurück auf Ausgangsstand)',
              },
            },
            {
              caption: 'Die vier ACID-Eigenschaften im schnellen Überblick.',
              diagram: {
                type: 'compare',
                title: 'Die 4 ACID-Garantien',
                columns: [
                  { title: 'Atomicity & Consistency', items: ['A: Alles oder Nichts (kein Halbstand)', 'C: CHECK, FK & UNIQUE bleiben gültig', 'Bei Regelverstoß → kompletter Abbruch'] },
                  { title: 'Isolation & Durability', items: ['I: Parallele Transaktionen stören sich nicht', 'D: Nach COMMIT absturzsicher (WAL)', 'Isolation Level steuert Speed vs. Strenge'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Überweise `150 €` atomar von Konto 1 (`Anna`, 500 €) auf Konto 2 (`Ben`, 200 €) innerhalb einer Transaktion und verifiziere beide Salden.',
            steps: [
              'Starte die Transaktion mit `BEGIN TRANSACTION;`.',
              'Buche `150` von `id = 1` ab: `UPDATE konten SET saldo = saldo - 150 WHERE id = 1;`.',
              'Schreibe `150` auf `id = 2` gut: `UPDATE konten SET saldo = saldo + 150 WHERE id = 2;`.',
              'Schließe mit `COMMIT;` ab und prüfe mit `SELECT id, inhaber, saldo FROM konten ORDER BY id ASC;`.',
            ],
            code: `BEGIN TRANSACTION;
UPDATE konten SET saldo = saldo - 150 WHERE id = 1;
UPDATE konten SET saldo = saldo + 150 WHERE id = 2;
COMMIT;

SELECT id, inhaber, saldo FROM konten ORDER BY id ASC;`,
            answer: 'Anna hat `350`, Ben hat `350` – Gesamtsumme bleibt exakt `700`!',
            checkpoint: {
              afterStep: 2,
              question: 'Was würde passieren, wenn wir statt `COMMIT;` am Ende `ROLLBACK;` ausführen?',
              options: [
                'Beide `UPDATE`s werden rückgängig gemacht: Anna hat wieder `500`, Ben wieder `200`',
                'Nur das zweite `UPDATE` wird rückgängig gemacht',
                'Die Tabelle `konten` wird gelöscht',
              ],
              correct: 0,
              explain: '`ROLLBACK` setzt die gesamte Transaktion auf den Stand vor `BEGIN TRANSACTION` zurück.',
            },
            whatIf: {
              question: 'Was passiert, wenn du versuchst, `600 €` von Anna (Saldo 500 €) abzubuchen?',
              answer: 'Das Tabellen-Constraint `CHECK (saldo >= 0)` blockiert das erste `UPDATE` sofort (Consistency!) – die Anwendung führt `ROLLBACK` aus und kein Geld geht verloren.',
            },
          },
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Aussage dem passenden Buchstaben von **ACID** zu.',
              groups: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
              items: [
                { text: 'Abbuchung und Gutschrift gelingen nur gemeinsam oder gar nicht', group: 0 },
                { text: 'Ein `CHECK (saldo >= 0)` verhindert einen ungültigen Minus-Kontostand', group: 1 },
                { text: 'Zwei parallele Käufer sehen keine halbfertigen Zwischenstände voneinander', group: 2 },
                { text: 'Nach `COMMIT` überlebt die Buchung sogar einen sofortigen Stromausfall', group: 3 },
                { text: 'Ein `ROLLBACK` macht alle fünf Schritte einer abgebrochenen Buchung rückgängig', group: 0 },
                { text: 'Änderungen werden über das Write-Ahead Log dauerhaft auf Disk gesichert', group: 3 },
              ],
              hints: ['A = Alles-oder-Nichts, C = Regeln/Constraints heil, I = parallele Trennung, D = absturzsicher nach COMMIT.'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Im Überweisungs-Ablauf fehlt die Transaktions-Klammerung, sodass bei einem Fehler Geld verloren gehen kann. Welche Aussage beschreibt das Problem exakt?',
              steps: [
                'UPDATE konten SET saldo = saldo - 100 WHERE id = 1;',
                '-- Kein BEGIN/COMMIT: Autocommit schreibt sofort!',
                'UPDATE konten SET saldo = saldo + 100 WHERE id = 999;',
                'SELECT * FROM konten;',
              ],
              errorIndex: 1,
              fixes: [
                'Beide `UPDATE`s müssen in `BEGIN TRANSACTION; ... COMMIT;` eingeschlossen werden, damit bei fehlendem Zielkonto per `ROLLBACK;` auch die Abbuchung zurückgesetzt wird.',
                'Man darf in SQL niemals zwei `UPDATE`s hintereinander schreiben.',
                '`saldo - 100` muss vor `SELECT` gelöscht werden.',
              ],
              correctFix: 0,
              hints: ['Was passiert, wenn Konto 999 nicht existiert oder die Verbindung zwischen Zeile 1 und 3 abbricht?'],
              explain: 'Ohne Transaktion bleibt die Abbuchung bei Konto 1 dauerhaft gespeichert, selbst wenn die Gutschrift fehlschlägt!',
            },
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Bringe die Schritte einer sicheren, deadlock-freien Überweisung (Konto 1 → Konto 2) in die richtige Reihenfolge.',
              items: [
                'Konten-IDs aufsteigend sortieren (Lock-Reihenfolge: erst id 1, dann id 2)',
                'BEGIN TRANSACTION; starten',
                'Saldo von Konto 1 abziehen & Saldo von Konto 2 erhöhen',
                'Auf Fehler / Constraint-Verstöße prüfen (sonst ROLLBACK;)',
                'COMMIT; ausführen und Sperren freigeben',
              ],
              hints: ['Lock-Reihenfolge festlegen → `BEGIN` → buchen → prüfen → `COMMIT`.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Atomare Überweisung mit BEGIN & COMMIT',
              task: 'Überweise innerhalb einer Transaktion (`BEGIN TRANSACTION; ... COMMIT;`) genau `150` von Konto `id = 1` (Anna) auf Konto `id = 2` (Ben). Belasse das Prüf-`SELECT` am Ende.',
              starter: 'BEGIN TRANSACTION;\n-- Buche 150 von id = 1 ab und schreibe 150 auf id = 2 gut\nCOMMIT;\n\nSELECT id, inhaber, saldo FROM konten ORDER BY id ASC;\n',
              schema: SCHEMA_KONTEN,
              tests: [],
              hints: [
                'Zeile 1: `UPDATE konten SET saldo = saldo - 150 WHERE id = 1;`.',
                'Zeile 2: `UPDATE konten SET saldo = saldo + 150 WHERE id = 2;`.',
              ],
              solution: 'BEGIN TRANSACTION; UPDATE konten SET saldo = saldo - 150 WHERE id = 1; UPDATE konten SET saldo = saldo + 150 WHERE id = 2; COMMIT; SELECT id, inhaber, saldo FROM konten ORDER BY id ASC;',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Fehlerhafte Buchung per ROLLBACK verwerfen & Bonus verbuchen',
              task: 'Simuliere eine abgebrochene Buchung gefolgt von einer erfolgreichen Korrektur: (1) Starte `BEGIN TRANSACTION;`, ziehe `200` von `id = 1` ab und mach diese Transaktion sofort mit `ROLLBACK;` rückgängig (Anna bleibt bei `500`). (2) Buche danach in einer neuen Transaktion (`BEGIN TRANSACTION; ... COMMIT;`) einen Bonus von `+50` auf `id = 2` (Ben wird `250`). Belasse das Prüf-`SELECT` am Ende!',
              starter: 'BEGIN TRANSACTION;\nUPDATE konten SET saldo = saldo - 200 WHERE id = 1;\n-- 1) ROLLBACK; ergänzen\n-- 2) Neue Transaktion: +50 auf id = 2 buchen und COMMIT;\n\nSELECT id, inhaber, saldo FROM konten ORDER BY id ASC;\n',
              schema: SCHEMA_KONTEN,
              tests: [],
              hints: [
                'Schließe die erste Transaktion mit `ROLLBACK;` ab, damit Anna wieder `500` hat.',
                'Füge danach `BEGIN TRANSACTION; UPDATE konten SET saldo = saldo + 50 WHERE id = 2; COMMIT;` ein.',
              ],
              solution: 'BEGIN TRANSACTION; UPDATE konten SET saldo = saldo - 200 WHERE id = 1; ROLLBACK; BEGIN TRANSACTION; UPDATE konten SET saldo = saldo + 50 WHERE id = 2; COMMIT; SELECT id, inhaber, saldo FROM konten ORDER BY id ASC;',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'ssql-l23',
        title: 'Views, Trigger & SQL-Injection verhindern (Prepared Statements / Parameterized Queries)',
        goal: 'Wiederverwendbare Views und maßvolle Trigger einsetzen sowie SQL-Injection-Lücken sofort erkennen und mit Prepared Statements (Parameterized Queries) zu 100 % schließen.',
        set: makeSet('ssql-l23-set', now, {
          kind: 'java',
          topic: 'Views, Trigger & SQL-Injection-Schutz',
          intro: 'Eine einzige ungeschützte String-Verkettung im Login-Query reicht aus, damit ein Angreifer deine gesamte Kundendatenbank ausliest – und Views + Prepared Statements machen deine App sauber UND sicher!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Security-Audit & Reporting-Schicht vor dem Go-Live',
            role: 'Security & Database Engineer',
            setting: 'Kurz vor dem Launch entdeckt ein Pentest eine kritische SQL-Injection im Login-Endpunkt, und fünf Dashboards duplizieren dieselbe komplexe Umsatz-Abfrage.',
            goal: 'Reporting-Logik per `CREATE VIEW` kapseln, `CREATE TRIGGER` gezielt einsetzen und SQL-Injection per Prepared Statements ausschalten.',
          },
          glossary: [
            { term: 'View (Sicht)', def: 'Eine gespeicherte `SELECT`-Abfrage (`CREATE VIEW name AS SELECT ...`), die wie eine virtuelle Tabelle abgefragt werden kann.' },
            { term: 'Trigger', def: 'Ein gespeicherter Datenbank-Auslöser (`CREATE TRIGGER ... AFTER UPDATE`), der automatisch bei Schreibereignissen feuert (z. B. Audit-Log).' },
            { term: 'SQL-Injection', def: 'Sicherheitslücke, bei der bösartige Nutzereingaben per String-Konkatenation in ausführbaren SQL-Code eingeschleust werden.' },
            { term: 'Prepared Statement (Parameterized Query)', def: 'Trennt SQL-Befehl (`WHERE email = ?`) strikt von den Datenparametern – die Datenbank behandelt Eingaben niemals als ausführbaren Code!' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert bei dieser Login-Eingabe?',
            text: 'Eine unsichere App baut ihr SQL per String-Verkettung:\n```sql\n"SELECT * FROM user WHERE name = \'" + eingabe + "\' AND pw = \'...\'"\n```\nEin Angreifer tippt als Benutzername **`admin\' --`** ein! Was entsteht?',
            analogy: 'Als würde ein Besucher auf ein Ausweis-Formular statt seines Namens eine eigene Sicherheits-Anweisung schreiben – und der Pförtner führt sie gehorsam aus!',
            check: {
              type: 'choice',
              q: 'Was bewirkt `admin\' --` in der zusammengebauten SQL-Abfrage?',
              options: [
                'Das `\'` schließt den String, `--` kommentiert die gesamte Passwortprüfung `AND pw = ...` aus – der Angreifer ist als `admin` eingeloggt!',
                'SQL meldet automatisch einen Sicherheitsalarm und sperrt die IP',
                'Der String wird einfach wörtlich als Benutzername `admin\' --` gesucht',
              ],
              correct: 0,
              why: 'Durch String-Konkatenation verschmelzen **Code und Daten**! `--` macht den Rest der Abfrage zum Kommentar und hebelt das Passwort komplett aus.',
            },
          },
          bites: [
            {
              title: 'Views (CREATE VIEW): Saubere Abstraktion & Zugriffsschutz',
              text: 'Eine **SQL-View** ist eine gespeicherte `SELECT`-Abfrage mit eigenem Namen: `CREATE VIEW bezahlte_rechnungen AS SELECT id, kunde_id, monat, betrag FROM rechnungen WHERE status = \'bezahlt\';`. Danach fragst du sie ab wie eine normale Tabelle (`SELECT * FROM bezahlte_rechnungen`). Zwei riesige Vorteile: (1) **Single Source of Truth** – ändert sich die Definition von „bezahlt“, passt du nur *eine* View an statt 20 Dashboards. (2) **Datenschutz** – du kannst eine View `kunden_public` anlegen, die sensible Spalten wie `passwort_hash` oder `iban` komplett ausblendet!',
              analogy: 'Wie ein individuell zugeschnittenes Schaufenster auf dieselbe Datenbank: Alle sehen live die aktuellen Zahlen, aber nur genau die freigegebenen Spalten.',
              takeaway: 'Views speichern keine Kopie der Daten, sondern die Abfrage-Definition – immer aktuell, wiederverwendbar und ideal zum Ausblenden sensibler Spalten.',
              pitfall: 'In PostgreSQL/Oracle gibt es zusätzlich **Materialized Views**, die das Ergebnis physisch cachen (schnell, müssen aber aktiv mit `REFRESH` aktualisiert werden). Normale Views sind immer live.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Eine normale SQL-View (`CREATE VIEW`) speichert eine veraltete statische Kopie der Daten und zeigt neue `INSERT`s erst nach einem manuellen Rebuild.',
                answer: false,
                why: 'Falsch! Eine normale View wird bei jedem `SELECT` live auf den aktuellen Basistabellen ausgewertet.',
              },
            },
            {
              title: 'Trigger (CREATE TRIGGER): Automatische Reaktionen – mit Maß!',
              text: 'Ein **Trigger** reagiert automatisch auf `INSERT`, `UPDATE` oder `DELETE` einer Tabelle – z. B. schreibt ein `AFTER UPDATE`-Trigger jede Preisänderung automatisch in eine `preis_log`-Tabelle (lückenloses Audit-Log, egal welche App das `UPDATE` ausgeführt hat!). Aber Vorsicht: **Sparsam einsetzen!** Zu viele verschachtelte Trigger erzeugen unsichtbare „Magie“, sind schwer zu testen und können bei Massen-Updates die Performance einbrechen lassen. Fachlogik gehört meist in gut getesteten Anwendungscode – Trigger eignen sich vor allem für Audit-Logs und Zeitstempel (`updated_at`).',
              analogy: 'Wie ein automatischer Bewegungsmelder mit Überwachungskamera am Tresor: Nützlich fürs Protokoll – aber bau kein ganzes Geschäftsmodell aus unsichtbaren Stolperdrähten.',
              takeaway: 'Trigger sind top für automatische Audit-Logs und `updated_at`-Stempel, aber komplexe Geschäftslogik gehört lieber in transparenten App-Code.',
              check: {
                type: 'choice',
                q: 'Welcher Anwendungsfall passt am besten zu einem Datenbank-Trigger (`AFTER UPDATE`)?',
                options: [
                  'Jede Änderung an kritischen Gehalts- oder Kontodaten lückenlos in eine `audit_log`-Tabelle protokollieren',
                  'E-Mails und PDF-Rechnungen direkt aus dem Datenbank-Kernel verschicken',
                  'Die gesamte Benutzeroberfläche rendern',
                ],
                correct: 0,
                why: 'Ein Audit-Log direkt in der Datenbank garantiert, dass *jede* Änderung protokolliert wird – selbst direkte Admin-Skripte!',
              },
            },
            {
              title: 'SQL-Injection endgültig besiegen: Prepared Statements!',
              text: 'Die **Nr.-1-Regel für sichere Datenbank-Apps**: Baue **niemals** Nutzereingaben per `+`, `f"..."` oder `${...}` in einen SQL-String ein! Nutze stattdessen **Prepared Statements (Parameterized Queries)** mit Platzhaltern (`?` in SQLite/MySQL/JDBC, `$1` in PostgreSQL, `:name` in Python/SQLAlchemy): `db.query("SELECT id FROM kunden WHERE email = ?", [userInput])`. Warum ist das 100 % sicher? Die Datenbank parst den SQL-Befehl **zuerst** mit dem Platzhalter als reinen Strukturplan – erst danach bindet sie `userInput` strikt als **Datenwert**. Selbst wenn jemand `\' OR 1=1 --` eintippt, sucht SQL einfach harmlos nach einer E-Mail, die wörtlich `\' OR 1=1 --` heißt!',
              analogy: 'String-Verkettung mischt Fremdtext mitten ins Gesetzbuch; ein Prepared Statement legt den fremden Text in einen versiegelten Briefumschlag mit der Aufschrift „Nur Daten – niemals ausführen!“.',
              takeaway: 'Einziger zuverlässiger Schutz gegen SQL-Injection: **Prepared Statements / Parameterized Queries** (plus Allowlist bei dynamischen Spalten-/Tabellennamen)!',
              contrast: {
                myth: 'Es reicht aus, Anführungszeichen `\'` oder das Wort `DROP` per selbstgebauter Blacklist aus Nutzereingaben herauszufiltern.',
                reality: 'Handgestrickte Filter lassen sich fast immer austricksen (z. B. ohne Quotes bei Zahlen, über Encoding oder Kommentare `/**/`). Nur echte Prepared Statements trennen Code und Daten auf Protokollebene!',
                why: 'Und für dynamische Spaltennamen (z. B. `ORDER BY ?`, wo Parameter nicht greifen) nutzt man eine strikte **Allowlist** im Code (`if (!ALLOWED_COLS.includes(col)) throw ...`).',
              },
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welche Technik trennt SQL-Struktur und Nutzereingaben über Platzhalter (`?` / `$1`) und verhindert SQL-Injection zuverlässig?',
                answer: ['Prepared Statements', 'Parameterized Queries', 'Prepared Statement'],
                options: ['Prepared Statements', 'String-Konkatenation', 'SELECT DISTINCT', 'DROP INDEX'],
                why: 'Prepared Statements senden Query-Struktur und Parameter getrennt an die Datenbank-Engine.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wie eine View komplexe Filterlogik für mehrere Anwendungen zentral kapselt.',
              diagram: {
                type: 'flow',
                title: 'Kapselung mit CREATE VIEW',
                steps: [
                  'Basistabelle: rechnungen (inkl. storniert)',
                  'VIEW: bezahlte_rechnungen (WHERE status = bezahlt)',
                  'Dashboard, Export & API lesen sauber aus der View',
                ],
              },
            },
            {
              caption: 'Der Sicherheits-Unterschied zwischen unsicherer String-Verkettung und Prepared Statements.',
              diagram: {
                type: 'compare',
                title: 'Unsicher vs. Sicher: SQL-Injection-Schutz',
                columns: [
                  { title: 'String-Verkettung (UNSICHER!)', items: ['"WHERE name = \'" + input + "\'"', 'Code & Daten verschmelzen', "Eingabe admin' -- knackt Login", 'Blacklist-Filter sind umgehbar'] },
                  { title: 'Prepared Statement (SICHER!)', items: ['"WHERE name = ?" + [input]', 'SQL-Plan vorab fest kompiliert', 'Eingabe wird streng als Text behandelt', 'Dynamisches ORDER BY per Allowlist'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Kapsle alle bezahlten SaaS-Rechnungen in einer View `bezahlte_rechnungen` und berechne darüber den Gesamtumsatz pro Land.',
            steps: [
              'Wir erstellen die View `CREATE VIEW bezahlte_rechnungen AS SELECT id, kunde_id, monat, betrag FROM rechnungen WHERE status = \'bezahlt\';`.',
              'Nun fragen wir `kunden k JOIN bezahlte_rechnungen r ON r.kunde_id = k.id` ab – die Filterlogik `status = \'bezahlt\'` muss nie wieder wiederholt werden!',
              'Gruppieren nach `k.land`, summieren `SUM(r.betrag) AS umsatz`, sortieren nach `umsatz DESC, k.land ASC`.',
            ],
            code: `CREATE VIEW bezahlte_rechnungen AS
SELECT id, kunde_id, monat, betrag
FROM rechnungen
WHERE status = 'bezahlt';

SELECT k.land, SUM(r.betrag) AS umsatz
FROM kunden k
JOIN bezahlte_rechnungen r ON r.kunde_id = k.id
GROUP BY k.land
ORDER BY umsatz DESC, k.land ASC;`,
            answer: 'DE (`1700`), CH (`1650`), AT (`600`) – die stornierte Rechnung (`400`) bleibt dank View automatisch draußen!',
            checkpoint: {
              afterStep: 0,
              question: 'Was passiert, wenn morgen eine neue bezahlte Rechnung in `rechnungen` eingefügt wird?',
              options: [
                'Die nächste Abfrage auf `bezahlte_rechnungen` enthält sie automatisch sofort',
                'Die View muss zuerst gelöscht und neu erstellt werden',
                'Die View lehnt neue `INSERT`s in `rechnungen` ab',
              ],
              correct: 0,
              explain: 'Normale Views sind virtuell und lesen immer live aus den Basistabellen.',
            },
            whatIf: {
              question: 'Wie fragt ein Backend-Server diese View sicher nach einem benutzergewählten Land (`req.query.land`) ab?',
              answer: 'Per Prepared Statement: `db.all("SELECT * FROM bezahlte_rechnungen r JOIN kunden k ON k.id = r.kunde_id WHERE k.land = ?", [req.query.land])` – niemals per Template-String `${req.query.land}`!',
            },
          },
          labs: [],
          tasks: [
            {
              type: 'annotate',
              afterBite: 2,
              level: 2,
              mode: 'mark',
              prompt: 'Security-Code-Review: Markiere in diesem Backend-Ausschnitt alle **SQL-Injection-Lücken** (`vuln`) und alle **sicheren Parameter-Stellen** (`safe`).',
              sourceTitle: 'Backend Auth & Suche (Security Audit)',
              markup: "// Endpunkt 1: Login\nconst sql1 = [[\"SELECT id FROM users WHERE email = '\" + req.body.email + \"'\"|vuln|Direkte String-Konkatenation: Angreifer kann via ' OR '1'='1 einbrechen!]];\n\n// Endpunkt 2: Produktsuche\nconst sql2 = [[\"SELECT id, name FROM produkte WHERE kategorie = ?\"|safe|Prepared Statement mit Platzhalter ? trennt SQL-Code strikt von Nutzereingaben.]];\ndb.all(sql2, [[req.query.kat|safe|Eingabe wird als reiner Datenparameter gebunden.]]);\n\n// Endpunkt 3: Admin-Filter\nconst sql3 = [[`DELETE FROM logs WHERE id = ${req.params.id}`|vuln|Template-String ohne Parameterbindung: erlaubt z. B. 1 OR 1=1!]];",
              tags: [
                { id: 'vuln', label: 'SQL-Injection-Lücke' },
                { id: 'safe', label: 'Sicher (Parameterized)' },
              ],
              hints: ['Überall, wo Nutzereingaben per `+` oder `${...}` in SQL-Strings geklebt werden, droht SQL-Injection!'],
              explain: 'Nur echte Platzhalter (`?`, `$1`) mit separater Parameterliste trennen ausführbares SQL zuverlässig von Nutzereingaben.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 1,
              prompt: 'Ein Entwickler versucht, eine SQL-Injection in einem Node.js/Python-Backend zu beheben. Welche Zeile enthält die kritische Sicherheitslücke?',
              steps: [
                'const email = req.body.email;',
                'const query = `SELECT id, rolle FROM nutzer WHERE email = \'${email}\'`;',
                'const row = await db.get(query);',
                'return res.json(row);',
              ],
              errorIndex: 1,
              fixes: [
                'Template-Strings bauen `email` direkt in den SQL-Code ein – sicher ist `db.get("SELECT id, rolle FROM nutzer WHERE email = ?", [email])`.',
                '`SELECT id, rolle` muss `SELECT *` heißen.',
                '`await` ist bei Datenbankabfragen verboten.',
              ],
              correctFix: 0,
              hints: ['Wo verschmelzen SQL-Befehl und ungeprüfte Nutzereingabe zu einem einzigen String?'],
              explain: 'Template-Strings (`${email}`) sind genauso unsicher wie `+`-Verkettung – immer Platzhalter + Parameter-Array verwenden!',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jeden Einsatzzweck dem passenden Werkzeug zu.',
              groups: ['View (CREATE VIEW)', 'Trigger (CREATE TRIGGER)', 'Prepared Statement'],
              items: [
                { text: 'Komplexe Umsatz-Filterlogik zentral für 10 Dashboards wiederverwendbar machen', group: 0 },
                { text: 'Jede Änderung an `konten.saldo` automatisch in eine `audit_log`-Tabelle schreiben', group: 1 },
                { text: 'Nutzereingaben aus einem Suchfeld sicher gegen SQL-Injection abschirmen', group: 2 },
                { text: 'Sensible Spalten wie `passwort_hash` für das Reporting-Team ausblenden', group: 0 },
                { text: 'Bei jedem `UPDATE` automatisch ein `geaendert_am`-Feld aktualisieren', group: 1 },
                { text: 'Login-Abfrage mit Platzhaltern `WHERE email = ?` sicher ausführen', group: 2 },
              ],
              hints: ['Virtuelle Tabelle = View; automatische Reaktion auf Schreibbefehl = Trigger; Injection-Schutz = Prepared Statement.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Reporting-View `bezahlte_rechnungen` erstellen & abfragen',
              task: 'Erstelle eine View `bezahlte_rechnungen`, die `id`, `kunde_id`, `monat` und `betrag` aller Zeilen aus `rechnungen` mit `status = \'bezahlt\'` auswählt. Frag anschließend über `kunden` und `bezahlte_rechnungen` den Gesamtumsatz `SUM(r.betrag) AS umsatz` pro `k.land` ab (`ORDER BY umsatz DESC, k.land ASC`).',
              starter: "CREATE VIEW bezahlte_rechnungen AS\n  -- SELECT ... WHERE status = 'bezahlt'\n;\n\nSELECT k.land, SUM(r.betrag) AS umsatz\nFROM kunden k\n-- JOIN bezahlte_rechnungen ...\nGROUP BY k.land\nORDER BY umsatz DESC, k.land ASC;\n",
              schema: SCHEMA_SAAS,
              tests: [],
              hints: [
                "View: `CREATE VIEW bezahlte_rechnungen AS SELECT id, kunde_id, monat, betrag FROM rechnungen WHERE status = 'bezahlt';`.",
                'Join: `JOIN bezahlte_rechnungen r ON r.kunde_id = k.id`.',
              ],
              solution: "CREATE VIEW bezahlte_rechnungen AS SELECT id, kunde_id, monat, betrag FROM rechnungen WHERE status = 'bezahlt'; SELECT k.land, SUM(r.betrag) AS umsatz FROM kunden k JOIN bezahlte_rechnungen r ON r.kunde_id = k.id GROUP BY k.land ORDER BY umsatz DESC, k.land ASC;",
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Check: Audit-Trigger protokolliert jede Kontobewegung',
              task: 'Erstelle eine Tabelle `audit_log(konto_id INTEGER, alt_saldo INTEGER, neu_saldo INTEGER)` und einen Trigger `trg_konto_audit` (`AFTER UPDATE ON konten`), der bei jedem `UPDATE` automatisch `(OLD.id, OLD.saldo, NEW.saldo)` in `audit_log` einfügt. Belasse das `UPDATE` und `SELECT` unten im Editor!',
              starter: "CREATE TABLE audit_log (konto_id INTEGER, alt_saldo INTEGER, neu_saldo INTEGER);\nCREATE TRIGGER trg_konto_audit\nAFTER UPDATE ON konten\nBEGIN\n  -- INSERT INTO audit_log VALUES (OLD.id, OLD.saldo, NEW.saldo);\nEND;\n\nUPDATE konten SET saldo = 420 WHERE id = 1;\nSELECT konto_id, alt_saldo, neu_saldo FROM audit_log ORDER BY konto_id ASC;\n",
              schema: SCHEMA_KONTEN,
              tests: [],
              hints: [
                'Innerhalb von `BEGIN ... END;` schreibe: `INSERT INTO audit_log (konto_id, alt_saldo, neu_saldo) VALUES (OLD.id, OLD.saldo, NEW.saldo);`.',
              ],
              solution: 'CREATE TABLE audit_log (konto_id INTEGER, alt_saldo INTEGER, neu_saldo INTEGER); CREATE TRIGGER trg_konto_audit AFTER UPDATE ON konten BEGIN INSERT INTO audit_log (konto_id, alt_saldo, neu_saldo) VALUES (OLD.id, OLD.saldo, NEW.saldo); END; UPDATE konten SET saldo = 420 WHERE id = 1; SELECT konto_id, alt_saldo, neu_saldo FROM audit_log ORDER BY konto_id ASC;',
            },
          ],
          bossIndex: 4,
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'ssql-l24',
        title: 'Relational (SQL) vs. NoSQL & Datenbank-Architektur-Finale',
        goal: 'Relationale Datenbanken souverän gegen Dokumenten-, Key-Value- und Graphdatenbanken abgrenzen, Polyglot-Persistence-Architekturen entwerfen und alle SQL-Profiwerkzeuge im großen Finale kombinieren.',
        set: makeSet('ssql-l24-set', now, {
          kind: 'java',
          topic: 'SQL vs. NoSQL & Datenbank-Architektur-Finale',
          intro: 'Wann ist PostgreSQL/SQLite die perfekte Wahl – und wann ergänzt man sie sinnvoll durch Redis, MongoDB oder Neo4j? Willkommen im großen Architektur-Finale!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'CTO-Entscheidung: Datenbank-Architektur für eine wachsende Plattform',
            role: 'Principal Data Architect',
            setting: 'Eine schnell wachsende Plattform kombiniert Finanzbuchungen (strikte Konsistenz!), blitzschnelle Nutzer-Sessions, flexible Produktkataloge und eine SaaS-Management-Analyse.',
            goal: 'Für jeden Workload die optimale Datenbank wählen, das finale SaaS-Analyse-SQL meistern und eine fundierte Architektur-Entscheidung begründen.',
          },
          glossary: [
            { term: 'RDBMS (Relational / SQL)', def: 'Tabellenbasiertes Datenbanksystem mit festem Schema, JOINs und starken ACID-Garantien (z. B. PostgreSQL, SQLite, MySQL).' },
            { term: 'Document Store (NoSQL)', def: 'Speichert flexible JSON/BSON-Dokumente ohne starres Tabellenschema (z. B. MongoDB) – stark bei hierarchischen Objekten.' },
            { term: 'Key-Value Store (NoSQL)', def: 'Ultraschneller Nachschlagespeicher `Schlüssel → Wert` meist im RAM (z. B. Redis) für Caching, Sessions & Rate-Limiting.' },
            { term: 'Polyglot Persistence', def: 'Architekturprinzip, verschiedene Datenbanktypen gezielt für unterschiedliche Teilaufgaben derselben Plattform zu kombinieren.' },
          ],
          hook: {
            title: 'Erst tippen: Braucht ein modernes Startup überhaupt noch SQL?',
            text: 'Ein Team will eine Payment- und Rechnungsplattform bauen. Jemand schlägt vor: *„Lasst uns alles in einen Key-Value-Cache werfen, SQL ist doch veraltet!“* Was ist daran gefährlich?',
            analogy: 'Ein Rennwagen (Redis-Cache) ist unschlagbar schnell – aber du transportierst damit keinen 10-Tonnen-Tresor voller Buchhaltungsbelege.',
            check: {
              type: 'choice',
              q: 'Warum bleibt eine relationale SQL-Datenbank (wie PostgreSQL) die erste Wahl für Zahlungen, Buchungen und komplexe Auswertungen?',
              options: [
                'Wegen strikter ACID-Transaktionen, referentieller Integrität (Foreign Keys/Constraints), mächtiger JOINs/Window Functions und jahrzehntelanger Zuverlässigkeit',
                'Weil SQL-Datenbanken keine Festplatte brauchen',
                'Weil NoSQL-Datenbanken gar keine Strings speichern können',
              ],
              correct: 0,
              why: 'SQL ist alles andere als veraltet – relationale Datenbanken (wie PostgreSQL inkl. JSONB-Spalten!) decken 90 % aller Produktions-Workloads mit überlegener Datenintegrität ab!',
            },
          },
          bites: [
            {
              title: 'Die 4 wichtigsten Datenbank-Paradigmen im Überblick',
              text: 'Moderne Architekten kennen das richtige Werkzeug für jedes Problem: (1) **Relational / SQL** (PostgreSQL, MySQL, SQLite): Tabellen, Beziehungen, JOINs, ACID-Transaktionen – der universelle Allrounder für Kern-Geschäftsdaten. (2) **Key-Value** (Redis): Extrem schnelle Lookups im Arbeitsspeicher (RAM, < 1 ms) – perfekt für Sessions, Caching, Warteschlangen und API-Rate-Limiter. (3) **Document Store** (MongoDB): Verschachtelte JSON-Dokumente mit flexiblem Schema – praktisch für CMS-Inhalte oder extrem heterogene Produktkataloge. (4) **Graph-Datenbank** (Neo4j): Knoten & Kanten als First-Class-Objekte – glänzt bei tiefen Beziehungs-Suchen (z. B. „Freunde von Freunden über 5 Hops“, Betrugsringe, Routen).',
              analogy: 'SQL ist die präzise Werkbank für fast jedes Projekt; Redis der Schnellzugriffs-Magnet für die 5 meistgenutzten Bits; MongoDB der flexible Aktenschrank; Neo4j die Steckwand mit roten Verbindungsfäden.',
              takeaway: 'Starte im Zweifel mit einer soliden relationalen SQL-Datenbank – ergänze NoSQL erst, wenn ein klarer Workload (Caching, Graph, Extreme-Write) es wirklich verlangt!',
              pitfall: 'Viele Teams wählen zu früh eine komplexe NoSQL-Architektur und bauen dann mühsam JOINs, Transaktionen und Schema-Prüfungen fehleranfällig im eigenen Anwendungscode nach!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Datenbanktyp eignet sich am besten, um Millionen kurzlebige Login-Sessions und API-Rate-Limits in unter 1 Millisekunde zu prüfen?',
                options: ['Key-Value Store im RAM (z. B. Redis)', 'Graph-Datenbank', 'Data Warehouse für Jahresberichte'],
                correct: 0,
                why: 'Einfache Schlüssel-Wert-Abfragen mit automatischem Ablaufdatum (TTL) sind die Paradedisziplin von Key-Value-Stores wie Redis.',
              },
            },
            {
              title: 'Polyglot Persistence & moderne Hybrid-SQL-Datenbanken',
              text: 'In realen Großsystemen heißt die Antwort selten „SQL **oder** NoSQL“, sondern **Polyglot Persistence**: **PostgreSQL** speichert die Wahrheit (Nutzer, Konten, Bestellungen, Rechnungen mit ACID), **Redis** puffert heiße Leseabfragen und Sessions davor, und ein spezialisierter Such- oder Analytics-Speicher bedient Volltextsuche bzw. Milliarden Event-Zeilen. Gleichzeitig sind moderne SQL-Datenbanken selbst enorm flexibel geworden: PostgreSQL bietet z. B. **`JSONB`**-Spalten (inkl. Index!), sodass du 95 % sauber relational modellieren und einzelne flexible Zusatzattribute direkt in derselben ACID-Datenbank speichern kannst!',
              analogy: 'Ein Profi-Koch nutzt einen verlässlichen Herd für 90 % aller Gerichte und stellt nur dort ein Spezialgerät daneben, wo es einen echten Geschwindigkeits- oder Qualitätsgewinn bringt.',
              takeaway: 'Keep it simple: 1 starke relationale DB (+ ggf. JSONB) schlägt oft 4 überkomplexe NoSQL-Systeme – Polyglot Persistence erst bei echtem Bedarf!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Moderne relationale Datenbanken wie PostgreSQL können dank `JSONB`-Spalten flexible halbstrukturierte Attribute direkt neben streng normalisierten Tabellen speichern.',
                answer: true,
                why: 'Genau! So bekommst du die Flexibilität von Dokumenten ohne auf ACID-Transaktionen und JOINs zu verzichten.',
              },
            },
            {
              title: 'Dein kompletter SQL-Mastery-Werkzeugkasten (L1–L24)',
              text: 'Du hast jetzt den gesamten Weg vom ersten `SELECT` bis zur Produktions-Architektur gemeistert! Halte im Berufsalltag diese 5 goldenen Regeln parat: (1) **Korrektheit vor Kürze:** `NOT EXISTS` statt `NOT IN` bei `NULL`, `LEFT JOIN` + `COALESCE` für fehlende Treffer, CTEs für Lesbarkeit. (2) **Analysen ohne Verrenkung:** Window Functions (`OVER`, `DENSE_RANK`, `SUM OVER`, `LAG`) statt umständlicher Self-Joins. (3) **Integrität ins Schema:** 3NF im OLTP, `NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY ON DELETE`. (4) **Messen statt raten:** `EXPLAIN QUERY PLAN`, sargable Filter, Composite-Indizes nach ESR. (5) **Sicherheit & Verlässlichkeit:** Kurze ACID-Transaktionen und ausnahmslos **Prepared Statements** gegen SQL-Injection!',
              analogy: 'Du bist jetzt nicht mehr nur „Abfrage-Abtipper“, sondern Datenbank-Architekt:in, der/die Korrektheit, Performance und Sicherheit gemeinsam denkt.',
              takeaway: 'Korrektes SQL (CTEs & Window Functions) + sauberes 3NF-Schema + gemessene Indizes + ACID + Prepared Statements = Produktionsreife!',
              contrast: {
                myth: 'Datenbank-Performance löst man einfach durch teurere Server-Hardware.',
                reality: 'Ein fehlender Index oder ein nicht-sargables Prädikat macht selbst den teuersten Server 1.000× langsamer – ein sauberer Index + gutes Schema schlägt rohe Hardware fast immer!',
                why: 'Algorithmen ($O(\\log n)$ vs. $O(n)$) schlagen Hardware-Skalierung um Größenordnungen.',
              },
              check: {
                type: 'choice',
                q: 'Welche Kombination bildet das Fundament für ein sicheres, konsistentes und schnelles Produktiv-Backend?',
                options: [
                  '3NF-Schema mit Constraints + ACID-Transaktionen + per `EXPLAIN` geprüfte Indizes + Prepared Statements',
                  'Alles in einer Textspalte + String-Verkettung + keine Indizes',
                  'Pauschal 15 Indizes pro Tabelle + `ON DELETE CASCADE` überall + Autocommit ohne Transaktionen',
                ],
                correct: 0,
                why: 'Genau dieses Zusammenspiel aus Datenmodell, Integrität, Performance und Sicherheit macht professionelle Datenbank-Entwicklung aus!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier wichtigsten Datenbank-Modelle und ihre idealen Einsatzgebiete.',
              diagram: {
                type: 'compare',
                title: 'SQL vs. NoSQL: Welches Modell wofür?',
                columns: [
                  { title: 'Relational (SQL)', items: ['Tabellen, JOINs, ACID', 'Finanzen, Shop, ERP, SaaS', 'PostgreSQL, SQLite, MySQL'] },
                  { title: 'Key-Value & Document', items: ['Key-Value (Redis): Cache, Sessions', 'Document (MongoDB): flexible JSONs', 'Schneller Zugriff per Schlüssel/Objekt'] },
                  { title: 'Graph-Datenbank', items: ['Knoten & Kanten direkt verknüpft', 'Betrugsringe, Empfehlungen, Netzwerke', 'Beispiel: Neo4j'] },
                ],
              },
            },
            {
              caption: 'Typische Polyglot-Persistence-Architektur einer modernen Web-Plattform.',
              diagram: {
                type: 'layers',
                title: 'Polyglot Persistence in der Praxis',
                layers: [
                  { label: 'App / API (Prepared Statements!)', note: 'Parameterisierte Queries & Allowlists' },
                  { label: 'Redis (Key-Value Cache)', note: 'Sessions, Rate-Limits, heiße Antworten (< 1 ms)' },
                  { label: 'PostgreSQL (3NF + ACID + B-Tree)', note: 'Single Source of Truth für Nutzer & Zahlungen' },
                  { label: 'Analytics / Data Warehouse (OLAP)', note: 'Denormalisiertes Star-Schema für BI-Reports' },
                ],
              },
            },
          ],
          example: {
            problem: 'Finale SaaS-Analyse auf `kunden` und `rechnungen`: Finde pro `land` die **umsatzstärkste Firma** (nur `status = \'bezahlt\'`) mit ihrem Gesamtumsatz `gesamt` – per CTE + `JOIN` + `DENSE_RANK()`.',
            steps: [
              'CTE `kunden_umsatz`: Verknüpfe `kunden k` mit `rechnungen r` (`WHERE r.status = \'bezahlt\'`), summiere `SUM(r.betrag) AS gesamt` pro `k.id, k.land, k.firma`.',
              'CTE `ranked`: Ergänze `DENSE_RANK() OVER (PARTITION BY land ORDER BY gesamt DESC) AS rang`.',
              'Hauptabfrage: Filtere auf `WHERE rang = 1` und sortiere `ORDER BY land ASC, firma ASC`.',
            ],
            code: `WITH kunden_umsatz AS (
  SELECT k.land, k.firma, SUM(r.betrag) AS gesamt
  FROM kunden k
  JOIN rechnungen r ON r.kunde_id = k.id
  WHERE r.status = 'bezahlt'
  GROUP BY k.id, k.land, k.firma
),
ranked AS (
  SELECT land, firma, gesamt,
    DENSE_RANK() OVER (PARTITION BY land ORDER BY gesamt DESC) AS rang
  FROM kunden_umsatz
)
SELECT land, firma, gesamt
FROM ranked
WHERE rang = 1
ORDER BY land ASC, firma ASC;`,
            answer: 'AT: DonauData (600) · CH: AlpenTech (1200) · DE: RheinCloud (900).',
            checkpoint: {
              afterStep: 1,
              question: 'Warum schneidet `RheinCloud` (900) vor `IsarLabs` (800) ab, obwohl RheinCloud insgesamt 1300 in `rechnungen` stehen hat?',
              options: [
                'Weil RheinClouds zweite Rechnung (`400`) den Status `storniert` hat und durch `WHERE r.status = \'bezahlt\'` korrekt ausgeschlossen wurde',
                'Weil `DENSE_RANK()` nur den Januar zählt',
                'Weil `GROUP BY` maximal eine Rechnung pro Firma zulässt',
              ],
              correct: 0,
              explain: 'Saubere Vorfilterung vor der Aggregation verhindert verfälschte Management-Zahlen!',
            },
            whatIf: {
              question: 'Wie sähe die Query aus, wenn auch Länder ohne bezahlte Rechnungen sichtbar bleiben sollten?',
              answer: 'Dann nutzt man `LEFT JOIN rechnungen r ON r.kunde_id = k.id AND r.status = \'bezahlt\'` (Bedingung im `ON`, nicht im `WHERE`!) und `COALESCE(SUM(r.betrag), 0)`.',
            },
          },
          labs: [],
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jeden Praxis-Anwendungsfall der am besten passenden Datenbank-Kategorie zu.',
              groups: ['Relational (SQL)', 'Key-Value (z. B. Redis)', 'Document (z. B. MongoDB)', 'Graph (z. B. Neo4j)'],
              items: [
                { text: 'Bankkonten, Buchhaltung & strikte ACID-Überweisungen', group: 0 },
                { text: 'Kurzlebige Login-Sessions & API-Rate-Limiting unter 1 ms', group: 1 },
                { text: 'CMS-Artikel & heterogene Produkt-JSONs mit stark wechselnden Attributen', group: 2 },
                { text: 'Betrugsringe über 5 Verknüpfungsebenen zwischen Konten & Geräten erkennen', group: 3 },
                { text: 'ERP-Bestellsystem mit klaren 1:n/n:m-Beziehungen & Reporting', group: 0 },
                { text: 'Zwischenspeicher (Cache) für teure HTML-/API-Antworten mit Ablaufzeit', group: 1 },
              ],
              hints: ['ACID/Finanzen = SQL; RAM-Cache/Sessions = Key-Value; flexible JSONs = Document; tiefe Netze = Graph.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'SQL-Mastery Finale: Top-1-Firma pro Land (CTE + JOIN + DENSE_RANK)',
              task: 'Kombiniere dein Wissen aus Stufe 4–6 auf `kunden` und `rechnungen`: Berechne pro Firma den bezahlten Gesamtumsatz (`status = \'bezahlt\'`), ranke die Firmen innerhalb jedes `land` absteigend mit `DENSE_RANK()` und gib nur Platz 1 (`land`, `firma`, `gesamt`) aus, sortiert nach `land ASC, firma ASC`.',
              starter: "WITH kunden_umsatz AS (\n  -- k.land, k.firma, SUM(r.betrag) AS gesamt für bezahlte Rechnungen\n),\nranked AS (\n  -- DENSE_RANK() OVER (PARTITION BY land ORDER BY gesamt DESC) AS rang\n)\nSELECT land, firma, gesamt\nFROM ranked\nWHERE rang = 1\nORDER BY land ASC, firma ASC;\n",
              schema: SCHEMA_SAAS,
              tests: [],
              hints: [
                "CTE 1: `SELECT k.land, k.firma, SUM(r.betrag) AS gesamt FROM kunden k JOIN rechnungen r ON r.kunde_id = k.id WHERE r.status = 'bezahlt' GROUP BY k.id, k.land, k.firma`.",
                'CTE 2: `SELECT land, firma, gesamt, DENSE_RANK() OVER (PARTITION BY land ORDER BY gesamt DESC) AS rang FROM kunden_umsatz`.',
              ],
              solution: "WITH kunden_umsatz AS (SELECT k.land, k.firma, SUM(r.betrag) AS gesamt FROM kunden k JOIN rechnungen r ON r.kunde_id = k.id WHERE r.status = 'bezahlt' GROUP BY k.id, k.land, k.firma), ranked AS (SELECT land, firma, gesamt, DENSE_RANK() OVER (PARTITION BY land ORDER BY gesamt DESC) AS rang FROM kunden_umsatz) SELECT land, firma, gesamt FROM ranked WHERE rang = 1 ORDER BY land ASC, firma ASC;",
            },
            {
              type: 'scenario',
              level: 3,
              prompt: 'Datenbank-Architektur-Finale: Du bist Lead-Architekt:in für eine neue Ticketing- & Zahlungsplattform. Triff in drei kritischen Phasen die besten Datenbank-Entscheidungen!',
              start: 'n1',
              meters: [
                { id: 'konsistenz', label: 'Konsistenz', init: 70, min: 0, max: 100, unit: '%' },
                { id: 'speed', label: 'Performance', init: 65, min: 0, max: 100, unit: '%' },
                { id: 'security', label: 'Sicherheit', init: 70, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'n1',
                  text: 'Phase 1 (Ticketkauf & Zahlung): 5.000 Fans greifen gleichzeitig auf die letzten 50 Konzert-Tickets zu. Kein Platz darf doppelt verkauft werden! Welche Basis-Architektur wählst du?',
                  choices: [
                    {
                      text: 'Relationale SQL-DB (3NF) mit UNIQUE-Constraint auf `(event_id, sitzplatz)`, ACID-Transaktion + Redis-Cache für statische Event-Seiten',
                      next: 'n2',
                      score: 2,
                      feedback: 'Perfekte Polyglot-Persistence-Wahl: ACID & Constraints verhindern Doppelbuchungen zu 100 %, während Redis den Leseansturm abfedert!',
                      effects: { konsistenz: 20, speed: 15, security: 5 },
                    },
                    {
                      text: 'Alles nur in einer unnormalisierten JSON-Datei ohne Transaktionen speichern, damit es schneller programmiert ist',
                      next: 'n2',
                      score: 0,
                      feedback: 'Riskant! Ohne Transaktionen und Constraints buchen zwei parallele Requests denselben Sitzplatz doppelt.',
                      effects: { konsistenz: -30, speed: -5, security: 0 },
                    },
                  ],
                },
                {
                  id: 'n2',
                  text: 'Phase 2 (Performance-Engpass): Das Support-Team meldet, dass die Suche nach Kundenbestellungen (`WHERE kunde_id = ? AND datum >= ?`) nach 2 Millionen Zeilen plötzlich 4 Sekunden dauert. Was tust du?',
                  choices: [
                    {
                      text: '`EXPLAIN QUERY PLAN` prüfen, Composite-Index `(kunde_id, datum)` nach ESR-Regel anlegen und sicherstellen, dass `datum` sargable (ohne Funktion) gefiltert wird',
                      next: 'n3',
                      score: 2,
                      feedback: 'Lehrbuchreif! Gemessen statt geraten – der Query-Plan wechselt von Full Table Scan auf B-Tree-Search in < 5 ms.',
                      effects: { konsistenz: 5, speed: 20, security: 0 },
                    },
                    {
                      text: 'Pauschal auf alle 14 Spalten der Tabelle einzelne Indizes anlegen und `SELECT *` beibehalten',
                      next: 'n3',
                      score: 1,
                      feedback: 'Einzelindizes helfen teilweise beim Lesen, bremsen aber beim Ticketverkauf jeden einzelnen `INSERT` unnötig aus.',
                      effects: { konsistenz: 0, speed: -10, security: 0 },
                    },
                  ],
                },
                {
                  id: 'n3',
                  text: 'Phase 3 (Security-Review vor Launch): Ein Entwickler hat einen neuen Filter gebaut: `WHERE stadt = \'${req.query.stadt}\'` und sortiert per `ORDER BY ${req.query.sort}`. Wie greifst du ein?',
                  choices: [
                    {
                      text: '`stadt` zwingend als Prepared-Statement-Parameter (`?`) binden und `sort` gegen eine feste Spalten-Allowlist im Code prüfen',
                      score: 2,
                      feedback: 'Volltreffer! Parameterized Query schließt die SQL-Injection bei Werten, und die Allowlist schützt den dynamischen `ORDER BY`-Spaltennamen!',
                      effects: { konsistenz: 5, speed: 0, security: 25 },
                    },
                    {
                      text: 'Einfach das Wort `DROP` per String-Replace entfernen – das reicht gegen Angreifer',
                      score: 0,
                      feedback: 'Gefährliche Illusion! Angreifer lesen mit `\' UNION SELECT ... --` trotzdem alle Nutzerdaten aus, ohne je `DROP` zu benutzen.',
                      effects: { konsistenz: 0, speed: 0, security: -35 },
                    },
                  ],
                },
              ],
              hints: ['Denke an 3NF + ACID für Buchungen, ESR-Index + `EXPLAIN` für Speed, und Prepared Statements + Allowlist für Security!'],
              explain: 'In echten Systemen greifen Schema-Design, Performance-Analyse und Security nahtlos ineinander.',
            },
            {
              type: 'case',
              level: 3,
              facts: 'Ein wachsendes FinTech-Startup plant drei neue Produktmodule: (A) Ein Buchungskern für Überweisungen zwischen Nutzerkonten inkl. gesetzlicher Prüfpflicht; (B) Ein Echtzeit-Session- & Rate-Limit-Speicher für 50.000 API-Anfragen pro Sekunde; (C) Ein monatliches Management-Dashboard mit kumulierten Umsätzen und Top-10-Kunden pro Land über 80 Millionen historische Buchungen.',
              question: 'Entwirf eine konkrete Datenbank-Architektur für alle drei Module (A, B, C). Begründe für jedes Modul den Datenbanktyp (SQL vs. NoSQL), das Datenmodell (3NF vs. Denormalisierung), konkrete Performance-/Integritätsmaßnahmen (ACID, Indizes, Constraints) sowie die wichtigste Sicherheitsmaßnahme im Datenzugriff.',
              rubric: [
                { criterion: 'Modul A: Relationale SQL-DB (3NF), ACID-Transaktionen, Constraints (CHECK/FK RESTRICT) & Lock-Reihenfolge gegen Deadlocks', points: 3 },
                { criterion: 'Modul B: Key-Value-Store (z. B. Redis) im RAM mit TTL für sub-millisekunden Session-/Rate-Limit-Lookups', points: 2 },
                { criterion: 'Modul C: Getrennte Analytics-/OLAP-Schicht (Read-Replica oder denormalisiertes Star-Schema) + Window Functions/CTEs, um OLTP nicht zu bremsen', points: 3 },
                { criterion: 'Sicherheit & Performance: Prepared Statements (Parameterized Queries), Allowlists & per EXPLAIN verifizierte Composite-Indizes', points: 2 },
              ],
              solution: 'Modul A (Buchungskern): Relationale SQL-Datenbank (z. B. PostgreSQL) in sauberer 3NF mit `CHECK (saldo >= 0)`, Cent-`INTEGER`/`DECIMAL`, `FOREIGN KEY ... ON DELETE RESTRICT` und strikten ACID-Transaktionen (`BEGIN ... COMMIT/ROLLBACK`) inkl. fester Lock-Reihenfolge (kleinere Konto-ID zuerst) gegen Deadlocks.\nModul B (Sessions & Rate-Limits): Key-Value-Store im RAM (z. B. Redis) mit automatischer Ablaufzeit (TTL), da reine Schlüssel-Wert-Lookups bei 50.000 Req/s extrem geringe Latenz (< 1 ms) erfordern und keine komplexen JOINs brauchen.\nModul C (Management-Dashboard): Entkoppelt vom operativen Buchungskern über ein Read-Replica oder ein kontrolliert denormalisiertes OLAP-/Star-Schema, abgefragt mit CTEs und Window Functions (`SUM() OVER`, `DENSE_RANK()`), sodass große Reports den Live-Zahlungsverkehr nicht verlangsamen.\nSicherheit & Performance: Ausnahmslos Prepared Statements / Parameterized Queries gegen SQL-Injection (plus Allowlist für dynamisches `ORDER BY`), sowie per `EXPLAIN ANALYZE` geprüfte Composite-Indizes nach der ESR-Regel.',
              hints: [
                'Denke an das Prinzip Polyglot Persistence: Nicht eine DB muss alles alleine tun, aber die Wahrheit der Buchhaltung gehört in ACID-SQL!',
                'Vergiss beim Analytics-Dashboard nicht die Trennung von OLTP und OLAP.',
              ],
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Abschluss-Check: Welche Grundsätze aus dem gesamten SQL-Mastery-Kurs stimmen? (Wähle alle richtigen)',
              options: [
                'Prepared Statements (Parameterized Queries) sind der zuverlässige Schutz gegen SQL-Injection.',
                'Für Ausschluss-Abfragen bei möglichen `NULL`-Werten ist `NOT EXISTS` sicherer als `NOT IN`.',
                'Ein Composite-Index `(kunde_id, datum)` unterstützt `WHERE kunde_id = 5 AND datum >= \'2025-01-01\'` optimal.',
                'NoSQL-Datenbanken machen relationale SQL-Datenbanken heute komplett überflüssig.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Ersetzen NoSQL-Systeme wirklich ACID-Transaktionen und relationale Geschäftsdaten?'],
            },
          ],
          bossIndex: 4,
        }),
      },
    ],
    test: makeSet('ssql-st6-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 6: Indizes, Transaktionen, Sicherheit & Architektur',
      intro: 'Der große Abschluss-Stufentest: 5 prüfungsreife Aufgaben zu B-Tree-Indizes, ACID, SQL-Injection, Views und SQL vs. NoSQL!',
      tasks: [
        {
          type: 'spotError',
          prompt: 'Finde die kritische SQL-Injection-Schwachstelle in diesem Code-Ausschnitt.',
          steps: [
            'const land = req.query.land;',
            'const sql = "SELECT id, firma FROM kunden WHERE land = \'" + land + "\'";',
            'const rows = await db.all(sql);',
            'res.json(rows);',
          ],
          errorIndex: 1,
          fixes: [
            'Nutzereingabe `land` wird per String-Konkatenation in SQL eingebaut – stattdessen `db.all("SELECT id, firma FROM kunden WHERE land = ?", [land])` verwenden!',
            '`SELECT id, firma` darf kein `WHERE` enthalten.',
            '`res.json(rows)` löst SQL-Injection aus.',
          ],
          correctFix: 0,
          hints: ['Wo wird eine ungeprüfte Nutzereingabe direkt in den SQL-String geklebt?'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Anforderung der passenden Datenbank- oder ACID-Kategorie zu.',
          groups: ['B-Tree-Index & EXPLAIN', 'ACID-Transaktion', 'NoSQL (Cache/Graph)'],
          items: [
            { text: 'Sargable Bereichssuche `datum >= \'2025-01-01\'` statt `strftime(...)`', group: 0 },
            { text: 'Abbuchung und Gutschrift atomar per `BEGIN ... COMMIT` klammern', group: 1 },
            { text: 'Millisekunden-Sessions mit automatischer TTL in Redis', group: 2 },
            { text: 'Konten immer in fester ID-Reihenfolge sperren, um Deadlocks zu vermeiden', group: 1 },
          ],
          hints: ['Performance/Query-Plan = B-Tree; Alles-oder-Nichts/Sperren = ACID; Sessions/Netze = NoSQL.'],
        },
        {
          type: 'code',
          lang: 'sql',
          title: 'Stufentest SQL: View + sargable Abfrage auf `events`',
          task: 'Erstelle eine View `v_queries`, die `id`, `erstellt_am` und `dauer_ms` aller Zeilen aus `events` mit `typ = \'query\'` enthält. Frage anschließend aus `v_queries` alle Zeilen mit `erstellt_am >= \'2025-01-01\'` ab (`id`, `erstellt_am`, `dauer_ms`), sortiert nach `id ASC`.',
          starter: "CREATE VIEW v_queries AS\n  -- SELECT ... FROM events WHERE typ = 'query'\n;\n\nSELECT id, erstellt_am, dauer_ms\nFROM v_queries\n-- WHERE ...\nORDER BY id ASC;\n",
          schema: SCHEMA_EVENTS,
          tests: [],
          hints: [
            "View: `CREATE VIEW v_queries AS SELECT id, erstellt_am, dauer_ms FROM events WHERE typ = 'query';`.",
            "Abfrage: `SELECT id, erstellt_am, dauer_ms FROM v_queries WHERE erstellt_am >= '2025-01-01' ORDER BY id ASC;`.",
          ],
          solution: "CREATE VIEW v_queries AS SELECT id, erstellt_am, dauer_ms FROM events WHERE typ = 'query'; SELECT id, erstellt_am, dauer_ms FROM v_queries WHERE erstellt_am >= '2025-01-01' ORDER BY id ASC;",
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Performance, Indizes und Transaktionen stimmen? (Wähle alle richtigen)',
          options: [
            'Ein Composite-Index `(a, b)` nutzt der Abfrage `WHERE a = 1 AND b > 5`, aber nicht allein `WHERE b > 5`.',
            'Durability (D in ACID) garantiert, dass bestätigte (`COMMIT`) Daten selbst einen Stromausfall überstehen.',
            'Halte Datenbank-Transaktionen kurz und führe keine langsamen externen API-Aufrufe darin aus.',
            'Ein `ROLLBACK` macht Änderungen auch dann noch rückgängig, wenn `COMMIT` bereits erfolgreich abgeschlossen wurde.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Kann `ROLLBACK` eine bereits per `COMMIT` abgeschlossene Transaktion widerrufen?'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schritte einer systematischen Performance- & Sicherheitsprüfung einer langsamen Produktions-Abfrage in die beste Reihenfolge.',
          items: [
            'Unsichere String-Verkettung sofort durch Prepared Statements (`?` / `$1`) ersetzen',
            'Abfrage-Plan mit `EXPLAIN QUERY PLAN` / `EXPLAIN ANALYZE` messen',
            'Nicht-sargable Ausdrücke (z. B. Funktionen auf Indexspalten) in Bereichsfilter umschreiben',
            'Gezielten Composite-Index nach ESR-Regel anlegen und neuen Query-Plan verifizieren',
          ],
          hints: ['Sicherheit zuerst, dann messen (`EXPLAIN`), dann Abfrage bereinigen, dann gezielt indizieren und erneut messen!'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6: Performance-, Transaktions- & Security-Audit einer E-Commerce-DB',
      brief: 'Du übernimmst ein bestehendes Shop-Backend vor dem Black-Friday-Ansturm. Drei Probleme drohen: (1) Die Bestellsuche `WHERE kunde_id = ? AND strftime(\'%Y\', datum) = \'2025\'` macht einen Full Table Scan auf 5 Mio. Zeilen; (2) Der Bestellabschluss bucht Lagerbestand und Zahlung ohne Transaktion; (3) Die Produktsuche konkateniert Nutzereingaben direkt in den SQL-String. Erstelle einen vollständigen Sanierungsplan mit sauberem SQL!',
      steps: [
        'Performance: Formuliere die sargable Ersatzabfrage (ohne Funktion auf `datum`) und das passende `CREATE INDEX`-Statement nach der ESR-Regel.',
        'ACID & Transaktion: Schreibe eine atomare Transaktion (`BEGIN ... COMMIT`), die Lagerbestand reduziert (`CHECK (bestand >= 0)`), eine Bestellung anlegt und erkläre die Fehlerbehandlung (`ROLLBACK`) sowie Deadlock-Prävention.',
        'Security: Zeige das unsichere Anti-Pattern und den sicheren Umbau auf Prepared Statements (inkl. Allowlist für `ORDER BY`).',
        'Architektur-Ausblick: Skizziere in 3–4 Sätzen, welche Rolle ein Key-Value-Cache (Redis) und eine Reporting-View bzw. OLAP-Schicht am Black Friday ergänzend übernehmen.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Sargable Bereichsabfrage + optimaler Composite-Index `(kunde_id, datum)` inkl. EXPLAIN-Verifikation', points: 3 },
        { criterion: 'Saubere ACID-Transaktion mit BEGIN/COMMIT/ROLLBACK & Hinweis auf Lock-Reihenfolge', points: 3 },
        { criterion: 'Korrekter SQL-Injection-Fix mit Prepared Statement + Allowlist für dynamisches ORDER BY', points: 2 },
        { criterion: 'Schlüssiger Polyglot-Persistence-Ausblick (SQL als Kern, Redis-Cache, getrennte Analytics)', points: 2 },
      ],
      starter: `-- 1) Composite-Index & sargable Abfrage
CREATE INDEX ...;
SELECT ...;

-- 2) Atomare Bestell-Transaktion
BEGIN TRANSACTION;
  ...
COMMIT;

-- 3) Sicherer Zugriff (Prepared Statement + Allowlist)
-- ...

-- 4) Architektur-Ausblick (SQL + Redis + OLAP)
-- ...`,
      solution: `-- 1) Composite-Index (ESR: Gleichheit kunde_id vor Bereich datum) & sargable Query
CREATE INDEX idx_bestellungen_kunde_datum ON bestellungen (kunde_id, datum);

SELECT id, datum, betrag, status
FROM bestellungen
WHERE kunde_id = ?
  AND datum >= '2025-01-01'
  AND datum < '2026-01-01'
ORDER BY datum DESC;
-- Verifikation per EXPLAIN QUERY PLAN -> SEARCH bestellungen USING INDEX idx_bestellungen_kunde_datum

-- 2) Atomare Bestell-Transaktion (Lock-Reihenfolge bei mehreren Artikeln: ORDER BY artikel_id ASC)
BEGIN TRANSACTION;
  UPDATE artikel
  SET bestand = bestand - 1
  WHERE id = 3 AND bestand >= 1;

  INSERT INTO bestellungen (kunde_id, produkt_id, datum, betrag, status)
  VALUES (1, 3, '2025-11-28', 40.0, 'bezahlt');
COMMIT;
-- Bei Fehler / 0 geänderten Zeilen im Bestand -> sofort ROLLBACK; (Atomicity & Consistency!)

-- 3) Security-Fix: Prepared Statement für Werte + Allowlist für dynamisches ORDER BY
-- const ALLOWED_SORT = new Set(['preis', 'name', 'datum']);
-- const sortCol = ALLOWED_SORT.has(req.query.sort) ? req.query.sort : 'preis';
-- db.all(\`SELECT id, name, preis FROM produkte WHERE kategorie = ? ORDER BY \${sortCol} ASC\`, [req.query.kat]);

-- 4) Architektur-Ausblick (Polyglot Persistence):
-- PostgreSQL (3NF + ACID) bleibt Single Source of Truth für Bestand & Bestellungen.
-- Redis (Key-Value) cacht Katalogseiten, Sessions & Rate-Limits unter 1 ms am Black Friday.
-- Management-Dashboards lesen von einem Read-Replica bzw. aus dedizierten Reporting-Views/OLAP-Tabellen, damit Live-Checkouts ungebremst bleiben.`,
    },
  };

  return [s4, s5, s6];
}
