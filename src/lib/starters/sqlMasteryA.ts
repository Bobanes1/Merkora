/**
 * Flagship offline SQL & Relational Databases course — Part 1 (Stages 1–3):
 * 3 stages (`ssql-st1`..`3`) · 12 deep lessons (`ssql-l1`..`12`) · 3 cheat sheets ·
 * 3 handcrafted 5-task stage tests (`ssql-st1..3-test`) · 3 stage projects.
 * Every `lang: 'sql'` task executes against real in-browser SQLite (`sql.js`) via `codeRun.ts`.
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

/* ============================================================================
   VERIFIED SQLITE SAMPLE SCHEMAS (executed live via sql.js in codeRun.ts)
   ============================================================================ */

const SCHEMA_SHOP =
  'CREATE TABLE buecher (id INTEGER PRIMARY KEY, titel TEXT, autor TEXT, genre TEXT, preis REAL, jahr INTEGER, bewertung REAL); ' +
  'INSERT INTO buecher VALUES ' +
  "(1,'Dune','Frank Herbert','Sci-Fi',14.5,1965,4.9)," +
  "(2,'Der Marsianer','Andy Weir','Sci-Fi',12.0,2014,4.8)," +
  "(3,'Clean SQL','Lukas Weber','Sachbuch',29.9,2023,4.7)," +
  "(4,'Mord im Orientexpress','Agatha Christie','Krimi',9.5,1934,4.6)," +
  "(5,'Datenbanken verstehen','Eva Lindner','Sachbuch',34.0,2024,NULL)," +
  "(6,'Der Name des Windes','Patrick Rothfuss','Fantasy',18.5,2007,4.8)," +
  "(7,'Schatten über Zürich','Marc Keller','Krimi',16.0,2022,4.2)," +
  "(8,'Sternenpfad','Nora Falk','Sci-Fi',19.5,2025,NULL); " +
  'CREATE TABLE kunden (id INTEGER PRIMARY KEY, name TEXT, stadt TEXT, email TEXT, rabatt INTEGER); ' +
  'INSERT INTO kunden VALUES ' +
  "(1,'Anna','Zürich','anna@mail.ch',10)," +
  "(2,'Ben','Berlin','ben@mail.de',NULL)," +
  "(3,'Clara','Wien','clara@mail.at',5)," +
  "(4,'David','Zürich',NULL,0)," +
  "(5,'Eva','Basel','eva@mail.ch',15)," +
  "(6,'Felix','Berlin','felix@mail.de',NULL);";

const SCHEMA_VERKAUF =
  'CREATE TABLE bestellungen (id INTEGER PRIMARY KEY, kunde TEXT, stadt TEXT, kategorie TEXT, betrag REAL, rabatt REAL, datum TEXT, status TEXT); ' +
  'INSERT INTO bestellungen VALUES ' +
  "(1,'Anna','Zürich','Elektronik',320.0,20.0,'2025-01-12','bezahlt')," +
  "(2,'Ben','Berlin','Bücher',45.0,NULL,'2025-01-18','bezahlt')," +
  "(3,'Clara','Wien','Elektronik',180.0,10.0,'2025-02-03','bezahlt')," +
  "(4,'Anna','Zürich','Büro',95.0,NULL,'2025-02-14','bezahlt')," +
  "(5,'David','Zürich','Elektronik',450.0,50.0,'2025-02-20','storniert')," +
  "(6,'Ben','Berlin','Büro',60.0,5.0,'2025-03-01','bezahlt')," +
  "(7,'Eva','Wien','Bücher',35.0,NULL,'2025-03-09','bezahlt')," +
  "(8,'Clara','Wien','Elektronik',240.0,20.0,'2025-03-19','bezahlt')," +
  "(9,'Felix','Berlin','Bücher',80.0,10.0,'2025-03-25','offen')," +
  "(10,'Anna','Zürich','Bücher',55.0,NULL,'2025-04-02','bezahlt');";

const SCHEMA_ECOM =
  'CREATE TABLE kunden (kunde_id INTEGER PRIMARY KEY, name TEXT, stadt TEXT); ' +
  'INSERT INTO kunden VALUES ' +
  "(1,'Anna','Zürich')," +
  "(2,'Ben','Bern')," +
  "(3,'Clara','Basel')," +
  "(4,'David','Zürich')," +
  "(5,'Eva','Wien'); " +
  'CREATE TABLE produkte (produkt_id INTEGER PRIMARY KEY, produkt TEXT, kategorie TEXT, preis REAL); ' +
  'INSERT INTO produkte VALUES ' +
  "(10,'SQL-Handbuch','Buch',35.0)," +
  "(11,'USB-C Hub','Technik',50.0)," +
  "(12,'Tastatur','Technik',90.0)," +
  "(13,'Notizbuch','Büro',15.0)," +
  "(14,'Webcam','Technik',75.0); " +
  'CREATE TABLE bestellungen (best_id INTEGER PRIMARY KEY, kunde_id INTEGER, produkt_id INTEGER, menge INTEGER, datum TEXT); ' +
  'INSERT INTO bestellungen VALUES ' +
  "(101,1,10,2,'2025-01-10')," +
  "(102,1,12,1,'2025-01-15')," +
  "(103,2,11,1,'2025-02-02')," +
  "(104,4,10,1,'2025-02-11')," +
  "(105,4,13,4,'2025-02-20')," +
  "(106,2,13,2,'2025-03-05');";

const SCHEMA_TEAM =
  'CREATE TABLE mitarbeiter (id INTEGER PRIMARY KEY, name TEXT, abteilung TEXT, chef_id INTEGER); ' +
  'INSERT INTO mitarbeiter VALUES ' +
  "(1,'Dr. Meyer','Leitung',NULL)," +
  "(2,'Lena','Daten',1)," +
  "(3,'Tom','Backend',1)," +
  "(4,'Mia','Daten',2)," +
  "(5,'Jonas','Daten',2)," +
  "(6,'Sara','Backend',3);";

const SCHEMA_EVENTS =
  'CREATE TABLE newsletter_abos (email TEXT, name TEXT); ' +
  'INSERT INTO newsletter_abos VALUES ' +
  "('anna@mail.ch','Anna')," +
  "('ben@mail.de','Ben')," +
  "('clara@mail.at','Clara')," +
  "('david@mail.ch','David'); " +
  'CREATE TABLE workshop_gaeste (email TEXT, name TEXT); ' +
  'INSERT INTO workshop_gaeste VALUES ' +
  "('ben@mail.de','Ben')," +
  "('david@mail.ch','David')," +
  "('eva@mail.ch','Eva')," +
  "('felix@mail.de','Felix');";

export function buildSqlMasteryStagesA(now: number): Stage[] {
  /* ==========================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ========================================================================== */

  const sqlWriteOrderDiagram: Diagram = {
    type: 'flow',
    title: 'Schreib-Reihenfolge einer SELECT-Abfrage',
    steps: [
      'SELECT (Spalten / DISTINCT)',
      'FROM (Tabelle)',
      'WHERE (Zeilen filtern)',
      'ORDER BY (Sortieren)',
      'LIMIT / OFFSET (Begrenzen)',
    ],
  };

  const sqlExecOrderDiagram: Diagram = {
    type: 'flow',
    title: 'Logische Ausführungsreihenfolge in SQL',
    steps: [
      '1. FROM (Quelle laden)',
      '2. WHERE (Zeilen filtern)',
      '3. GROUP BY (Gruppen bilden)',
      '4. HAVING (Gruppen filtern)',
      '5. SELECT (Spalten & Aliase)',
      '6. ORDER BY (Sortieren)',
    ],
  };

  /* ==========================================================================
     STUFE 1: ABFRAGEN, FILTERN & SORTIEREN (`ssql-st1`)
     ========================================================================== */

  const s1: Stage = {
    id: 'ssql-st1',
    name: 'Stufe 1: Abfragen, Filtern & Sortieren',
    goal: 'Relationale Tabellen sicher verstehen, gezielte SELECT-Abfragen schreiben, mit WHERE, AND/OR, IN, BETWEEN, LIKE und IS NULL filtern sowie Ergebnisse mit ORDER BY, DISTINCT, LIMIT/OFFSET und AS aufbereiten.',
    sheet: `# SQL Stufe 1 – Spickzettel: Abfragen, Filtern & Sortieren

- **Relationales Modell:** Daten liegen in **Tabellen** (*Relationen*). Jede **Spalte** (*Attribut*) hat einen Datentyp (\`INTEGER\`, \`REAL\`, \`TEXT\`), jede **Zeile** (*Tupel / Datensatz*) beschreibt ein konkretes Objekt. Der **Primärschlüssel** (\`PRIMARY KEY\`) identifiziert jede Zeile eindeutig.
- **Grundabfrage:** \`SELECT spalte1, spalte2 FROM tabelle;\` — wähle lieber konkrete Spalten statt \`SELECT *\`.
- **Zeilen filtern (\`WHERE\`):**
  - Vergleiche: \`=\` (einfaches Gleichheitszeichen!), \`!=\` oder \`<>\`, \`<\`, \`<=\`, \`>\`, \`>=\`
  - Texte stehen immer in **einfachen Anführungszeichen**: \`WHERE genre = 'Sci-Fi'\`
  - Verknüpfung: \`AND\` bindet **stärker** als \`OR\`! Bei Mischungen **immer Klammern** setzen: \`WHERE (a = 1 OR a = 2) AND b > 10\`
- **Kompakte Filter-Helfer:**
  - \`IN ('Krimi', 'Sci-Fi')\` statt langer \`OR\`-Ketten
  - \`BETWEEN 2015 AND 2024\` (beide Grenzen **inklusive**!)
  - \`LIKE 'D%'\`: \`%\` steht für **beliebig viele** Zeichen (auch 0), \`_\` für **genau ein** Zeichen
- **Die \`NULL\`-Falle:** \`NULL\` heißt *unbekannt / kein Wert* (nicht \`0\` und nicht \`''\`). Jeder Vergleich \`= NULL\` liefert *UNKNOWN* (nie wahr!). Immer \`IS NULL\` oder \`IS NOT NULL\` verwenden!
- **Sortieren, Duplikate & Paginierung:**
  - \`ORDER BY spalte ASC\` (aufsteigend, Standard) oder \`DESC\` (absteigend), mehrere Spalten möglich: \`ORDER BY genre ASC, preis DESC\`
  - \`SELECT DISTINCT stadt\` entfernt doppelte Ergebniszeilen
  - \`LIMIT 5 OFFSET 10\` überspringt 10 Zeilen und gibt die nächsten 5 zurück
  - Spalten-Aliase: \`SELECT titel AS buchtitel\`
- **Schreib-Reihenfolge:** \`SELECT\` → \`FROM\` → \`WHERE\` → \`ORDER BY\` → \`LIMIT\` → \`OFFSET\``,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'ssql-l1',
        title: 'Was ist eine relationale Datenbank? Tabellen, Zeilen, Spalten & dein erstes SELECT',
        goal: 'Aufbau relationaler Tabellen (Zeilen, Spalten, Primärschlüssel, Datentypen) durchschauen und erste gezielte SELECT-Abfragen auf echten SQLite-Tabellen ausführen.',
        set: makeSet('ssql-l1-set', now, {
          kind: 'java',
          topic: 'Relationale Datenbanken & SELECT',
          intro: 'Hinter fast jeder App, jedem Shop und jeder Bank steckt eine relationale Datenbank – und mit `SELECT` sprichst du ihre Muttersprache.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Erster Tag im Buchladen-Datenteam',
            role: 'Junior Data Analyst',
            setting: 'Ein Online-Buchladen speichert seinen Katalog in der Tabelle `buecher` und seine Käufer in `kunden`. Das Produktteam braucht gezielte Listen statt unübersichtlicher Komplett-Exporte.',
            goal: 'Den Aufbau relationaler Tabellen sicher erklären und deine ersten eigenen `SELECT`-Abfragen live ausführen.',
          },
          glossary: [
            { term: 'Tabelle (Relation)', def: 'Strukturierte Datensammlung zu genau einem Objekttyp (z. B. `buecher` oder `kunden`), aufgebaut aus Spalten und Zeilen.' },
            { term: 'Spalte (Attribut)', def: 'Einzelne Eigenschaft mit festem Datentyp wie `TEXT`, `INTEGER` oder `REAL` (z. B. `titel`, `preis`).' },
            { term: 'Zeile (Datensatz / Tupel)', def: 'Ein konkreter Eintrag in der Tabelle, z. B. genau ein Buch mit allen seinen Werten.' },
            { term: 'Primärschlüssel (Primary Key)', def: 'Spalte (oft `id`), die jede Zeile eindeutig identifiziert – niemals doppelt und niemals leer (`NULL`).' },
            { term: 'Projektion (SELECT)', def: 'Auswahl genau der Spalten, die im Ergebnis erscheinen sollen.' },
          ],
          hook: {
            title: 'Erst tippen: Warum reicht ein riesiges Excel-Blatt irgendwann nicht mehr?',
            text: 'Ein Online-Shop hat 50.000 Bücher und 200.000 Kunden. Gleichzeitig kaufen 400 Menschen pro Minute ein. Was unterscheidet eine **relationale SQL-Datenbank** grundlegend von einer einzelnen Tabellenkalkulation?',
            analogy: 'Excel ist wie ein einzelner Notizblock auf dem Schreibtisch; eine SQL-Datenbank ist ein durchorganisiertes Hochregallager mit festen Fächern, Typkontrolle und Blitz-Suche.',
            check: {
              type: 'choice',
              q: 'Was garantiert eine relationale Datenbank für jede Spalte einer Tabelle?',
              options: [
                'Jede Spalte hat einen klaren Namen und Datentyp, und Tabellen lassen sich sauber über Schlüssel verbinden',
                'Jede Zeile darf beliebig viele verschiedene Spalten erfinden',
                'Daten werden immer alphabetisch nach dem Nachnamen sortiert abgespeichert',
              ],
              correct: 0,
              why: 'Ein festes Schema (Spaltennamen + Datentypen) und eindeutige Schlüssel machen relationale Datenbanken blitzschnell, konsistent und verknüpfbar.',
            },
          },
          bites: [
            {
              title: 'Tabellen, Spalten, Zeilen & Primärschlüssel',
              text: 'Eine relationale Datenbank besteht aus sauber getrennten **Tabellen** (z. B. `buecher` und `kunden`). Jede **Spalte** beschreibt genau eine Eigenschaft (`titel`, `autor`, `preis`) mit festem Datentyp (`TEXT`, `INTEGER`, `REAL`). Jede **Zeile** ist ein einzelner Datensatz – zum Beispiel genau ein Buch. Damit keine Verwechslung entsteht (z. B. zwei Bücher mit demselben Titel), bekommt jede Zeile eine eindeutige **`id`** als **Primärschlüssel (Primary Key)**.',
              analogy: 'Wie ein Ausweis-Register: Selbst wenn zwei Personen „Anna Müller“ heißen, unterscheidet ihre Ausweisnummer (`id`) sie zu 100 % eindeutig.',
              takeaway: 'Spalten = Eigenschaften (Schema), Zeilen = einzelne Datensätze, Primärschlüssel = eindeutige Kennnummer jeder Zeile.',
              pitfall: 'Verlass dich niemals auf die physische Reihenfolge der Zeilen in der Tabelle – eine Tabelle ist mathematisch eine *Menge* ohne garantierte Sortierung!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was ist ein **Primärschlüssel** (`PRIMARY KEY`) in der Tabelle `buecher`?',
                options: [
                  'Die erste Textspalte einer Tabelle (`titel`)',
                  'Eine Spalte (z. B. `id`), die jede Zeile eindeutig identifiziert und nie doppelt vorkommt',
                  'Das Passwort, mit dem man sich an der Datenbank anmeldet',
                ],
                correct: 1,
                why: 'Der Primärschlüssel identifiziert jeden Datensatz eindeutig – er darf weder Duplikate noch `NULL` enthalten.',
              },
            },
            {
              title: 'Dein erstes SELECT: Spalten gezielt auswählen',
              text: 'SQL ist **deklarativ**: Du beschreibst *was* du haben möchtest, nicht *wie* die Datenbank jede Zeile durchsuchen soll. Die kürzeste sinnvolle Abfrage lautet:\n`SELECT titel, preis FROM buecher;`\n`SELECT` bestimmt die gewünschten Spalten (in genau deiner Reihenfolge), `FROM` nennt die Tabelle, und ein Semikolon `;` schließt die Anweisung sauber ab. Groß-/Kleinschreibung bei SQL-Schlüsselwörtern (`SELECT` vs. `select`) ist der Datenbank egal – Großschreibung macht Abfragen aber sofort lesbar.',
              analogy: 'Wie eine Bestellung im Restaurant: Du sagst „Bitte Titel und Preis aus der Bücherkarte“ (`SELECT ... FROM ...`) – wie der Koch in der Küche danach sucht, übernimmt die Datenbank-Engine.',
              takeaway: '`SELECT spalte1, spalte2 FROM tabelle;` holt exakt die gewünschten Spalten aus der Tabelle.',
              pitfall: 'Vergiss nicht das Komma **zwischen** zwei Spaltennamen – und setze **kein** Komma direkt vor `FROM`!',
              labIndex: 0,
              check: {
                type: 'gap',
                prompt: 'Welche Klausel gibt an, aus welcher Tabelle gelesen wird: `SELECT titel ___ buecher;`?',
                answer: ['FROM'],
                options: ['FROM', 'TABLE', 'IN', 'WHERE'],
                why: '`FROM` nennt immer die Quelltabelle.',
              },
            },
            {
              title: 'SELECT * vs. explizite Spaltenliste',
              text: 'Mit dem Sternchen `SELECT * FROM buecher;` holst du **alle** Spalten auf einmal. Zum schnellen Reinschauen beim Erkunden ist `SELECT *` super praktisch – in produktivem Code (Apps, Reports, APIs) solltest du aber fast immer **explizit die benötigten Spalten** auflisten (`SELECT id, titel, preis`). So überträgst du weniger Daten übers Netz und dein Code bricht nicht, wenn später neue Spalten hinzukommen.',
              contrast: {
                myth: '`SELECT *` ist immer die beste und kürzeste Schreibweise für jede Abfrage.',
                reality: '`SELECT *` eignet sich zum schnellen Inspizieren, aber in echten Anwendungen sind explizite Spalten schneller, sicherer und stabiler gegen Schema-Änderungen.',
                why: 'Wird später z. B. eine riesige Text- oder Passwort-Spalte ergänzt, zieht `SELECT *` sie ungewollt mit heraus.',
              },
              takeaway: '`SELECT *` zum schnellen Spicken – explizite Spaltennamen für sauberen Produktions-Code.',
              check: {
                type: 'tf',
                statement: 'Die Spaltenreihenfolge im Ergebnis einer SQL-Abfrage richtet sich nach der Reihenfolge hinter `SELECT`.',
                answer: true,
                why: 'Genau! `SELECT preis, titel FROM buecher;` zeigt zuerst `preis` und dann `titel`, unabhängig vom Tabellenaufbau.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau der relationalen Tabelle `buecher`: Spalten definieren das Schema, Zeilen sind einzelne Datensätze.',
              diagram: {
                type: 'table',
                title: 'Tabelle: buecher (Auszug)',
                headers: ['id (PK)', 'titel', 'autor', 'genre', 'preis'],
                rows: [
                  ['1', 'Dune', 'Frank Herbert', 'Sci-Fi', '14.5'],
                  ['2', 'Der Marsianer', 'Andy Weir', 'Sci-Fi', '12.0'],
                  ['3', 'Clean SQL', 'Lukas Weber', 'Sachbuch', '29.9'],
                  ['4', 'Mord im Orientexpress', 'Agatha Christie', 'Krimi', '9.5'],
                ],
              },
            },
          ],
          example: {
            problem: 'Alle Buchtitel gemeinsam mit ihrem Erscheinungsjahr aus der Tabelle `buecher` abfragen.',
            steps: [
              'Benötigte Spalten festlegen: `titel` und `jahr` (kommagetrennt nach `SELECT`).',
              'Quelltabelle angeben: `FROM buecher`.',
              'Abfrage mit Semikolon `;` abschließen.',
            ],
            code: 'SELECT titel, jahr\nFROM buecher;',
            answer: 'Liefert alle 8 Zeilen der Tabelle `buecher` mit genau den beiden Spalten `titel` und `jahr`.',
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'kunden_bestellungen',
              mode: 'visual',
              ask: 'Schau dir im SQL-Labor Schritt 1 (`FROM kunden`) an: Welche Spalten und Zeilen liegen in der Basistabelle, bevor weitere Schritte greifen?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jedes Beispiel aus dem Buchladen dem richtigen Datenbank-Begriff zu.',
              groups: ['Tabelle', 'Spalte (Attribut)', 'Zeile (Datensatz)', 'Primärschlüssel'],
              items: [
                { text: 'buecher', group: 0 },
                { text: 'preis', group: 1 },
                { text: "(1, 'Dune', 'Frank Herbert', 'Sci-Fi', 14.5, 1965, 4.9)", group: 2 },
                { text: 'id (eindeutig, nie doppelt, nie NULL)', group: 3 },
                { text: 'kunden', group: 0 },
                { text: 'stadt', group: 1 },
              ],
              hints: ['Eine Tabelle bündelt viele Zeilen; jede Spalte ist eine Eigenschaft; eine Zeile ist ein kompletter Eintrag.'],
            },
            {
              type: 'code',
              lang: 'sql',
              afterBite: 1,
              level: 1,
              title: 'Dein erstes SELECT: Titel & Preis',
              task: 'Wähle genau die Spalten `titel` und `preis` aus der Tabelle `buecher` aus.',
              starter: '-- Wähle titel und preis aus buecher\nSELECT \n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: ['Trenne die beiden Spalten mit einem Komma: `SELECT titel, preis`', 'Hänge `FROM buecher;` an.'],
              solution: 'SELECT titel, preis FROM buecher;',
            },
            {
              type: 'cloze',
              level: 1,
              prompt: 'Vervollständige die SQL-Abfrage, um Name und Stadt aller Kunden auszulesen.',
              text: '{{1}} name, stadt {{2}} kunden;',
              gaps: [['SELECT'], ['FROM']],
              distractors: ['WHERE', 'TABLE'],
              hints: ['Zuerst wählst du Spalten (`SELECT`), danach benennst du die Tabelle (`FROM`).'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Warum meldet SQLite bei dieser Abfrage sofort einen Syntaxfehler?',
              steps: [
                'SELECT titel, autor,',
                'FROM buecher;',
              ].concat(['-- Erwartet: Liste aller Buchtitel und Autoren']),
              errorIndex: 0,
              fixes: [
                'Nach der letzten Spalte `autor` steht ein überflüssiges Komma direkt vor `FROM`!',
                'Die Tabelle `buecher` muss in Anführungszeichen stehen.',
                'In SQL darf man maximal eine Spalte pro `SELECT` abfragen.',
              ],
              correctFix: 0,
              hints: ['Schau ans Ende der ersten Zeile: Steht dort ein Zeichen zu viel?'],
              explain: 'In SQL darf direkt vor `FROM` kein abschließendes Komma stehen (`SELECT titel, autor FROM buecher;`).',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 2,
              title: 'Boss-Mission: Katalog-Steckbrief abrufen',
              task: 'Das Redaktionsteam braucht aus `buecher` genau die drei Spalten `titel`, `autor` und `jahr` (in dieser Reihenfolge).',
              starter: '-- Gib titel, autor und jahr aus buecher aus\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: ['Liste alle drei Spalten kommagetrennt hinter `SELECT`: `titel, autor, jahr`.', 'Beende die Abfrage mit `FROM buecher;`.'],
              solution: 'SELECT titel, autor, jahr FROM buecher;',
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'ssql-l2',
        title: 'Filtern mit WHERE, Vergleichsoperatoren, AND / OR / NOT & Klammer-Vorrang',
        goal: 'Zeilen mit Vergleichsoperatoren gezielt filtern und logische Bedingungen mit AND, OR, NOT sowie Klammern fehlerfrei kombinieren.',
        set: makeSet('ssql-l2-set', now, {
          kind: 'java',
          topic: 'WHERE, Vergleiche & boolesche Logik',
          intro: 'Selten willst du alle Zeilen einer Tabelle – mit `WHERE` pickst du blitzschnell exakt die passenden Datensätze heraus.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Die vermisste Rabatt-Liste',
            role: 'SQL-Detektiv im Shop-Support',
            setting: 'Das Marketing will eine gezielte Aktion für günstige Sci-Fi- und Fantasy-Bücher starten – doch die erste Abfrage eines Kollegen hat plötzlich teure Krimis mit ausgegeben.',
            goal: 'Vergleichsoperatoren sicher nutzen und den berüchtigten `AND`/`OR`-Klammerfehler endgültig aufklären.',
          },
          glossary: [
            { term: 'WHERE-Klausel', def: 'Filtert Zeilen anhand einer logischen Bedingung – nur Zeilen, für die der Ausdruck wahr ist, bleiben im Ergebnis.' },
            { term: 'Operator-Vorrang', def: 'Regel, welcher Operator zuerst ausgewertet wird: `NOT` vor `AND` vor `OR` (wie Punkt- vor Strichrechnung).' },
            { term: 'Ungleich (`!=` / `<>`)', def: 'Beide Operatoren prüfen in SQL, ob zwei Werte verschieden sind (`<>` ist ANSI-Standard, `!=` in SQLite/PostgreSQL/MySQL ebenfalls gültig).' },
          ],
          hook: {
            title: 'Erst tippen: Welche Bücher überleben diese ungeklammerte Bedingung?',
            text: 'Ein Kollege schreibt:\n```sql\nWHERE genre = \'Sci-Fi\' OR genre = \'Fantasy\' AND preis <= 15\n```\nEr erwartet nur Bücher bis 15 €. Warum rutscht **„Sternenpfad“ (Sci-Fi, 19.50 €)** trotzdem durch?',
            analogy: 'Wie bei `2 + 3 * 4`: Malrechnung bindet stärker als Plus – genauso bindet `AND` stärker als `OR`!',
            check: {
              type: 'choice',
              q: 'Wie klammert SQL `A OR B AND C` intern automatisch?',
              options: ['(A OR B) AND C', 'A OR (B AND C)', 'Immer streng von links nach rechts'],
              correct: 1,
              why: '`AND` bindet stärker als `OR`! Deshalb gilt `preis <= 15` ohne Klammern nur für `Fantasy`, und jedes Sci-Fi-Buch – egal wie teuer – rutscht durch.',
            },
          },
          bites: [
            {
              title: 'Vergleichsoperatoren & einfache Anführungszeichen',
              text: 'Nach `WHERE` prüfst du jede Zeile gegen eine Bedingung: `=`, `!=` (oder `<>`), `<`, `<=`, `>`, `>=`. Zahlen stehen nackt (`preis < 20`), **Texte immer in einfachen Anführungszeichen** (`genre = \'Krimi\'`). Wichtig: In SQL ist Gleichheit ein **einfaches `=`** (nicht `==` wie in Python oder Java!).',
              analogy: 'Wie ein Türsteher mit Checkliste: Jede Zeile wird einzeln geprüft – stimmt die Bedingung, darf sie rein; sonst fliegt sie raus.',
              takeaway: 'Einfaches `=` für Gleichheit, `!=` oder `<>` für Ungleichheit, Texte immer in `\'...\'`.',
              pitfall: 'In SQLite/PostgreSQL ist `genre = \'sci-fi\'` standardmäßig **groß-/kleinschreibungsabhängig**! `\'Sci-Fi\'` findet nicht `\'sci-fi\'`.',
              check: {
                type: 'choice',
                q: 'Welche `WHERE`-Bedingung ist in SQL syntaktisch korrekt?',
                options: [
                  "WHERE genre == 'Krimi'",
                  "WHERE genre = 'Krimi'",
                  'WHERE genre = Krimi',
                ],
                correct: 1,
                why: 'SQL nutzt ein einfaches `=` und einfache Anführungszeichen für Textwerte.',
              },
            },
            {
              title: 'AND, OR & NOT kombinieren',
              text: 'Mit **`AND`** müssen **beide** Teilbedingungen zutreffen (engerer Filter → weniger Zeilen). Mit **`OR`** reicht bereits **eine** wahre Bedingung (weiterer Filter → meist mehr Zeilen). **`NOT`** kehrt das Ergebnis um (`NOT genre = \'Krimi\'` entspricht `genre != \'Krimi\'`). Achtung: Jede Seite von `AND` / `OR` muss eine vollständige Bedingung sein – schreib `genre = \'Krimi\' OR genre = \'Sci-Fi\'`, niemals `genre = \'Krimi\' OR \'Sci-Fi\'`!',
              analogy: '`AND` ist ein Schloss mit zwei Schlüsseln (beide nötig); `OR` ist eine Tür mit zwei gültigen Codes (einer genügt).',
              takeaway: 'Beide Seiten von `AND` / `OR` brauchen Spalte, Operator und Wert.',
              pitfall: 'Der Shortcut `WHERE genre = \'Krimi\' OR \'Sci-Fi\'` ist ein klassischer Bug – der zweite Teil `\'Sci-Fi\'` wird nicht gegen `genre` verglichen!',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Die Bedingung `preis < 15 AND genre = \'Sci-Fi\'` liefert höchstens so viele Zeilen wie `preis < 15` allein.',
                answer: true,
                why: 'Stimmt! Ein zusätzliches `AND` schränkt die Treffermenge immer weiter ein (oder lässt sie gleich).',
              },
            },
            {
              title: 'Punkt-vor-Strich in SQL: NOT → AND → OR',
              text: 'Genau wie `*` stärker bindet als `+`, bindet in SQL **`NOT` vor `AND` vor `OR`**. Sobald du `AND` und `OR` in derselben `WHERE`-Klausel mischst, setze **immer explizite Klammern**:\n`WHERE (genre = \'Sci-Fi\' OR genre = \'Fantasy\') AND preis <= 20;`\nSo lesen Mensch *und* Datenbank exakt dieselbe Logik.',
              figure: 0,
              takeaway: 'Goldene Regel: Sobald `AND` und `OR` gemeinsam auftreten, gehören zwingend Klammern um die `OR`-Gruppe!',
              pitfall: 'Ohne Klammern liefert eine scheinbar harmlose Marketing-Abfrage falsche Kunden oder Preise – oft ohne jede Fehlermeldung!',
              check: {
                type: 'choice',
                q: 'Welche Abfrage findet zuverlässig alle Bücher aus `Sci-Fi` oder `Fantasy`, die höchstens `20` Euro kosten?',
                options: [
                  "WHERE genre = 'Sci-Fi' OR genre = 'Fantasy' AND preis <= 20",
                  "WHERE (genre = 'Sci-Fi' OR genre = 'Fantasy') AND preis <= 20",
                  "WHERE genre = 'Sci-Fi' AND genre = 'Fantasy' AND preis <= 20",
                ],
                correct: 1,
                why: 'Erst die Klammern stellen sicher, dass `preis <= 20` für beide Genres gilt. Option 3 findet 0 Zeilen, weil ein Buch nicht gleichzeitig zwei Genres in derselben Spalte haben kann.',
              },
            },
          ],
          figures: [
            {
              caption: 'Ohne Klammern bindet `AND` stärker als `OR` – das verändert das Ergebnis dramatisch.',
              diagram: {
                type: 'compare',
                title: 'Klammer-Vorrang bei AND & OR',
                columns: [
                  {
                    title: 'Ohne Klammern (Falle!)',
                    items: [
                      "genre = 'Sci-Fi' OR genre = 'Fantasy' AND preis <= 15",
                      "SQL liest: Sci-Fi OR (Fantasy AND <= 15)",
                      'Teure Sci-Fi-Bücher (19.50 €) rutschen durch!',
                    ],
                  },
                  {
                    title: 'Mit Klammern (Korrekt)',
                    items: [
                      "(genre = 'Sci-Fi' OR genre = 'Fantasy') AND preis <= 15",
                      'Erst Genre-Auswahl, dann Preis-Grenze',
                      'Nur passende Bücher bis 15 € bleiben drin',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Alle bezahlbaren Bücher (`preis < 20`) aus den Genres `Krimi` oder `Fantasy` aus `buecher` abrufen.',
            steps: [
              'Gewünschte Spalten wählen: `SELECT titel, genre, preis FROM buecher`',
              'Die beiden erlaubten Genres in Klammern mit `OR` verknüpfen: `(genre = \'Krimi\' OR genre = \'Fantasy\')`',
              'Mit `AND preis < 20` kombinieren, sodass die Preisgrenze für beide Genres gilt.',
            ],
            code: "SELECT titel, genre, preis\nFROM buecher\nWHERE (genre = 'Krimi' OR genre = 'Fantasy')\n  AND preis < 20;",
            checkpoint: {
              afterStep: 1,
              question: 'Warum schreiben wir nicht `genre = \'Krimi\' AND genre = \'Fantasy\'`?',
              options: [
                'Weil in jeder Zeile nur ein einziger Wert in der Spalte `genre` steht – `AND` wäre also immer falsch (0 Treffer)',
                'Weil `AND` nur für Zahlen funktioniert',
                'Weil `OR` schneller als `AND` ist',
              ],
              correct: 0,
              explain: 'Eine einzelne Buchzeile kann in `genre` nicht gleichzeitig `Krimi` und `Fantasy` sein – für „entweder … oder …“ brauchst du `OR`.',
            },
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'studierende_kurse',
              mode: 'visual',
              ask: 'Schau dir im SQL-Labor den `WHERE`-Schritt an und ändere Operator oder Schwellenwert: Sieh sofort, welche Zeilen grün bleiben und welche herausgefiltert werden!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: 'Günstige Sci-Fi-Bücher finden',
              task: 'Wähle `titel` und `preis` aus `buecher` für alle Bücher im Genre `\'Sci-Fi\'`, die weniger als `15` kosten (`preis < 15`).',
              starter: "SELECT titel, preis FROM buecher\n-- Filter mit WHERE und AND ergänzen\n",
              schema: SCHEMA_SHOP,
              tests: [],
              hints: ['Verknüpfe beide Bedingungen mit `AND`: `WHERE genre = \'Sci-Fi\' AND preis < 15;`.'],
              solution: "SELECT titel, preis FROM buecher WHERE genre = 'Sci-Fi' AND preis < 15;",
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 1,
              prompt: 'Ergänze die fehlenden Operatoren für alle Bücher nach dem Jahr 2010, die **nicht** im Genre `Sachbuch` liegen.',
              text: "SELECT titel FROM buecher WHERE jahr {{1}} 2010 {{2}} genre {{3}} 'Sachbuch';",
              gaps: [['>'], ['AND'], ['!=', '<>']],
              distractors: ['OR', '=='],
              hints: ['„nach 2010“ heißt streng größer (`>`), „nicht“ als Vergleich ist `!=` oder `<>`.'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Finde den logischen Bug: Gesucht sind Bücher aus `Sci-Fi` oder `Krimi`, die ab `2020` erschienen sind (`jahr >= 2020`).',
              steps: [
                'SELECT titel, genre, jahr',
                'FROM buecher',
                "WHERE genre = 'Sci-Fi' OR genre = 'Krimi' AND jahr >= 2020;",
              ],
              errorIndex: 2,
              fixes: [
                'Es fehlen Klammern um die `OR`-Bedingung: `WHERE (genre = \'Sci-Fi\' OR genre = \'Krimi\') AND jahr >= 2020;`!',
                '`jahr >= 2020` muss vor `FROM` stehen.',
                'Für Jahreszahlen darf man nicht `>=` benutzen.',
              ],
              correctFix: 0,
              hints: ['Welcher Operator bindet stärker: `AND` oder `OR`?'],
              explain: 'Ohne Klammern prüft SQL `jahr >= 2020` nur bei Krimis und liefert uralte Sci-Fi-Bücher wie *Dune* (1965) mit aus!',
            },
            {
              type: 'calc',
              level: 2,
              problem: 'In einer 4-zeiligen Tabelle haben 4 Bücher diese Daten:\n- Buch A: `Sci-Fi`, 12 €\n- Buch B: `Sci-Fi`, 25 €\n- Buch C: `Krimi`, 10 €\n- Buch D: `Krimi`, 22 €\nWie viele Zeilen liefert `WHERE genre = \'Sci-Fi\' OR genre = \'Krimi\' AND preis < 15;` (also **ohne** Klammern)?',
              answer: { type: 'number', value: '3', tolerance: 0 },
              hints: ['SQL wertet `genre = \'Krimi\' AND preis < 15` zuerst aus. Welche Bücher erfüllen das – und welche erfüllen `genre = \'Sci-Fi\'`?'],
              steps: [
                'Ohne Klammern gilt: `genre = \'Sci-Fi\' OR (genre = \'Krimi\' AND preis < 15)`.',
                'Alle `Sci-Fi`-Bücher passen (A und B → 2 Zeilen).',
                'Dazu kommt `Krimi` mit `< 15 €` (nur C → 1 Zeile). Buch D fällt raus. Gesamt: `3` Zeilen!',
              ],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Klammer-sichere Aktion',
              task: 'Wähle `titel`, `genre` und `preis` aus `buecher` für alle Bücher aus `\'Sci-Fi\'` oder `\'Fantasy\'`, deren `preis <= 19` ist.',
              starter: '-- Achte auf Klammern bei OR + AND!\nSELECT titel, genre, preis FROM buecher\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: ['Klammere die beiden Genres: `(genre = \'Sci-Fi\' OR genre = \'Fantasy\')`.', 'Kombiniere mit `AND preis <= 19;`.'],
              solution: "SELECT titel, genre, preis FROM buecher WHERE (genre = 'Sci-Fi' OR genre = 'Fantasy') AND preis <= 19;",
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'ssql-l3',
        title: 'IN, BETWEEN, LIKE (Muster) & die NULL-Falle (IS NULL statt = NULL!)',
        goal: 'Listenfilter mit IN, Wertebereiche mit BETWEEN, Textmuster mit LIKE und fehlende Werte mit IS NULL / IS NOT NULL fehlerfrei abfragen.',
        set: makeSet('ssql-l3-set', now, {
          kind: 'java',
          topic: 'IN, BETWEEN, LIKE & NULL-Logik',
          intro: 'Schluss mit endlosen `OR`-Ketten – und hinein in die berühmteste Anfängerfalle von SQL: `NULL`!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Lücken & Muster im Kundenstamm aufspüren',
            role: 'Data Quality Engineer',
            setting: 'Im Buchladen fehlen bei manchen Neuerscheinungen noch Bewertungen (`NULL`) und bei manchen Kunden die E-Mail-Adresse. Du brauchst präzise Prüf-Abfragen.',
            goal: 'Kompakte Filter (`IN`, `BETWEEN`, `LIKE`) beherrschen und die dreiwertige `NULL`-Logik endgültig durchschauen.',
          },
          glossary: [
            { term: 'IN (...)', def: 'Prüft kompakt, ob ein Spaltenwert in einer Werteliste enthalten ist – ersetzt lange `OR`-Ketten.' },
            { term: 'BETWEEN a AND b', def: 'Prüft, ob ein Wert im Bereich von `a` bis `b` liegt – beide Grenzen sind **inklusive** (`>= a AND <= b`).' },
            { term: 'LIKE-Wildcards (`%`, `_`)', def: '`%` steht für 0, 1 oder beliebig viele Zeichen; `_` steht für genau ein einzelnes Zeichen.' },
            { term: 'NULL (Dreiwertige Logik)', def: 'Markiert einen fehlenden/unbekannten Wert. Jeder Vergleich mit `=` oder `!=` gegen `NULL` ergibt `UNKNOWN`, niemals `TRUE`.' },
          ],
          hook: {
            title: 'Erst tippen: Wie viele Bücher findet `WHERE bewertung = NULL`?',
            text: 'In unserer Tabelle `buecher` haben 2 brandneue Bücher noch keine Bewertung – in der Spalte `bewertung` steht dort `NULL`. Du führst aus:\n```sql\nSELECT titel FROM buecher WHERE bewertung = NULL;\n```\nWie viele Zeilen gibt SQL zurück?',
            analogy: 'Stell dir zwei verschlossene Umschläge mit unbekanntem Inhalt vor: Kannst du sicher sagen „Inhalt A = Inhalt B“? Nein – die Antwort ist „Unbekannt“!',
            check: {
              type: 'choice',
              q: 'Wie viele Zeilen liefert `WHERE bewertung = NULL;`?',
              options: ['2 Zeilen (alle unbewerteten Bücher)', '0 Zeilen (weil `= NULL` nie wahr ist!)', 'Einen Syntaxfehler'],
              correct: 1,
              why: '`NULL = NULL` ergibt in SQL **nicht** `TRUE`, sondern `UNKNOWN` – und `WHERE` behält nur `TRUE`-Zeilen! Deshalb liefert `= NULL` immer 0 Zeilen.',
            },
          },
          bites: [
            {
              title: 'Kompakt filtern mit IN und BETWEEN',
              text: 'Statt `genre = \'Krimi\' OR genre = \'Sci-Fi\' OR genre = \'Fantasy\'` schreibst du viel lesbarer:\n`WHERE genre IN (\'Krimi\', \'Sci-Fi\', \'Fantasy\')` (und `NOT IN` für den Ausschluss).\nFür zusammenhängende Bereiche von Zahlen oder ISO-Daten gibt es **`BETWEEN`**: `WHERE preis BETWEEN 10 AND 20` bedeutet exakt `preis >= 10 AND preis <= 20` – **beide Grenzen zählen mit!**',
              analogy: '`IN` ist wie eine Gästeliste (steht dein Name drauf?); `BETWEEN` ist wie ein Türrahmen mit Mindest- und Maximalhöhe inklusive Rand.',
              takeaway: '`IN (...)` ersetzt `OR`-Listen; `BETWEEN a AND b` schließt `a` und `b` immer ein.',
              pitfall: 'Bei `BETWEEN` muss der kleinere Wert immer zuerst stehen (`BETWEEN 10 AND 20`, niemals `BETWEEN 20 AND 10` → 0 Treffer)!',
              check: {
                type: 'tf',
                statement: 'Die Bedingung `preis BETWEEN 10 AND 20` findet auch ein Buch, das exakt `20.0` Euro kostet.',
                answer: true,
                why: 'Genau! `BETWEEN` ist immer inklusive beider Randwerte (`10 <= preis <= 20`).',
              },
            },
            {
              title: 'Textmuster suchen mit LIKE (% und _)',
              text: 'Wenn du nicht den exakten Text kennst, suchst du mit **`LIKE`** und zwei Platzhaltern (**Wildcards**):\n- **`%`** steht für **beliebig viele Zeichen** (auch 0 Zeichen): `\'Der%\'` beginnt mit „Der“, `\'%SQL%\'` enthält „SQL“ irgendwo, `\'%.ch\'` endet auf „.ch“.\n- **`_`** (Unterstrich) steht für **genau ein einzelnes Zeichen**: `\'___\'` passt auf genau 3-buchstabige Namen wie `\'Ben\'` oder `\'Eva\'`.',
              analogy: '`%` ist ein dehnbares Gummiband (0 bis unendlich Zeichen), `_` ist genau eine einzelne Lücke beim Galgenmännchen.',
              takeaway: '`%` = 0..∞ Zeichen · `_` = exakt 1 Zeichen · `LIKE` nutzt Muster statt exakter Gleichheit.',
              pitfall: 'In SQLite ist `LIKE` für ASCII-Buchstaben (`A–Z`) standardmäßig **case-insensitive** (`\'%sql%\'` findet `\'Clean SQL\'`), in PostgreSQL dagegen case-sensitive (`ILIKE` für egal).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Muster findet alle E-Mail-Adressen, die auf `.ch` enden?',
                options: ["email LIKE '.ch%'", "email LIKE '%.ch'", "email LIKE '_.ch'"],
                correct: 1,
                why: '`%.ch` erlaubt beliebig viele Zeichen vor `.ch` und verlangt `.ch` exakt am Ende.',
              },
            },
            {
              title: 'Die NULL-Falle: Dreiwertige Logik (IS NULL / IS NOT NULL)',
              text: '`NULL` bedeutet **„kein Wert vorhanden / unbekannt“** – es ist weder die Zahl `0` noch ein leerer Text `\'\'`. Weil ein unbekannter Wert mit nichts sicher gleich oder ungleich sein kann, arbeitet SQL mit **dreiwertiger Logik**: `TRUE`, `FALSE` und **`UNKNOWN`**. Jeder Vergleich wie `bewertung = NULL`, `bewertung != NULL` oder `bewertung < 5` ergibt bei `NULL` immer `UNKNOWN` – und wird von `WHERE` verworfen! Um auf fehlende Werte zu prüfen, brauchst du zwingend **`IS NULL`** oder **`IS NOT NULL`**.',
              contrast: {
                myth: '`WHERE bewertung != 5` liefert alle Bücher mit anderer Note **und** alle noch unbewerteten (`NULL`) Bücher.',
                reality: '`NULL != 5` ergibt `UNKNOWN`, nicht `TRUE`! Unbewertete Bücher verschwinden lautlos, solange du nicht explizit `OR bewertung IS NULL` prüfst.',
                why: 'Genau diese stille `NULL`-Falle sorgt in der Praxis für die meisten versteckten Reporting-Fehler.',
              },
              takeaway: 'Niemals `= NULL` oder `!= NULL` schreiben — immer `IS NULL` bzw. `IS NOT NULL`!',
              check: {
                type: 'gap',
                prompt: 'Wie findest du alle Kunden, bei denen eine E-Mail hinterlegt ist: `WHERE email ___ NULL;`?',
                answer: ['IS NOT'],
                options: ['IS NOT', '!=', 'NOT =', 'IS'],
                why: 'Vorhandene (nicht-leere) Werte prüfst du immer mit `IS NOT NULL`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wildcards bei `LIKE` und der entscheidende Unterschied bei `NULL`-Prüfungen.',
              diagram: {
                type: 'compare',
                title: 'LIKE-Muster & NULL-Prüfung',
                columns: [
                  {
                    title: 'LIKE-Platzhalter',
                    items: [
                      "'D%' → startet mit D (Dune, Der Marsianer)",
                      "'%SQL%' → enthält SQL irgendwo (Clean SQL)",
                      "'___' → exakt 3 Zeichen (Ben, Eva)",
                    ],
                  },
                  {
                    title: 'NULL richtig prüfen',
                    items: [
                      'FALSCH: bewertung = NULL (immer 0 Zeilen)',
                      'RICHTIG: bewertung IS NULL',
                      'RICHTIG: bewertung IS NOT NULL',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Alle Schweizer Kunden (`email` endet auf `.ch`) mit eingetragenem Rabatt (`rabatt IS NOT NULL`) finden.',
            steps: [
              'Spalten wählen: `SELECT name, email, rabatt FROM kunden`',
              'Textmuster für `.ch`-Endung: `email LIKE \'%.ch\'`',
              'Fehlende Rabatte sauber ausschließen: `AND rabatt IS NOT NULL;`',
            ],
            code: "SELECT name, email, rabatt\nFROM kunden\nWHERE email LIKE '%.ch'\n  AND rabatt IS NOT NULL;",
            answer: 'Findet Anna (10 %) und Eva (15 %); David (E-Mail NULL) und Kunden aus `.de`/`.at` bleiben draußen.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: 'Moderne Krimis & Sci-Fi mit IN & BETWEEN',
              task: 'Wähle `titel` und `jahr` aus `buecher` für alle Bücher im Genre `\'Krimi\'` oder `\'Sci-Fi\'` (nutze `IN`), die zwischen `2010` und `2024` (inklusive, nutze `BETWEEN`) erschienen sind.',
              starter: 'SELECT titel, jahr FROM buecher\n-- Nutze IN (...) und BETWEEN ... AND ...\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: ['`WHERE genre IN (\'Krimi\', \'Sci-Fi\') AND jahr BETWEEN 2010 AND 2024;`.'],
              solution: "SELECT titel, jahr FROM buecher WHERE genre IN ('Krimi', 'Sci-Fi') AND jahr BETWEEN 2010 AND 2024;",
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Filter-Aufgabe dem passendsten SQL-Operator zu.',
              groups: ['IN', 'BETWEEN', 'LIKE', 'IS NULL'],
              items: [
                { text: "Stadt ist 'Zürich', 'Bern' oder 'Basel'", group: 0 },
                { text: 'Preis liegt zwischen 10 € und 25 € inklusive', group: 1 },
                { text: 'Buchtitel beginnt mit dem Wort „Der“', group: 2 },
                { text: 'Kunde hat noch keine E-Mail hinterlegt', group: 3 },
                { text: 'E-Mail endet auf „@mail.ch“', group: 2 },
                { text: 'Bewertung fehlt noch komplett', group: 3 },
              ],
              hints: ['Werteliste = IN, Bereich = BETWEEN, Textmuster = LIKE, fehlender Wert = IS NULL.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Obwohl zwei Bücher noch unbewertet sind, liefert diese Abfrage 0 Zeilen. Wo liegt der Fehler?',
              steps: [
                'SELECT titel, jahr',
                'FROM buecher',
                'WHERE bewertung = NULL;',
              ],
              errorIndex: 2,
              fixes: [
                'Vergleiche mit `= NULL` ergeben immer `UNKNOWN` – es muss `WHERE bewertung IS NULL;` heißen!',
                '`NULL` muss in einfache Anführungszeichen `\'NULL\'` gesetzt werden.',
                'In `SELECT` muss `bewertung` mit aufgelistet werden.',
              ],
              correctFix: 0,
              hints: ['Wie prüft man in SQL auf fehlende Werte?'],
              explain: '`NULL` ist kein Wert, den man mit `=` vergleichen kann – nur `IS NULL` findet fehlende Einträge.',
            },
            {
              type: 'cloze',
              level: 2,
              prompt: 'Ergänze das passende `LIKE`-Muster (alle Namen mit genau 3 Buchstaben) und die `NULL`-Prüfung.',
              text: "SELECT name FROM kunden WHERE name {{1}} '___' AND email {{2}} NULL;",
              gaps: [['LIKE'], ['IS NOT']],
              distractors: ['=', '!='],
              hints: ['Drei Unterstriche `___` sind ein Muster für `LIKE`; „vorhanden“ prüft `IS NOT NULL`.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Unbewertete Bücher & Muster-Check',
              task: 'Finde `titel` und `autor` aller Bücher aus `buecher`, die noch **keine Bewertung** haben (`bewertung IS NULL`) **oder** deren `titel` mit `\'Der\'` beginnt (`LIKE`).',
              starter: '-- Unbewertet ODER Titel startet mit Der\nSELECT titel, autor FROM buecher\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: ['Prüfe `bewertung IS NULL` und verknüpfe mit `OR titel LIKE \'Der%\';`.'],
              solution: "SELECT titel, autor FROM buecher WHERE bewertung IS NULL OR titel LIKE 'Der%';",
            },
          ],
        }),
      },

      /* ---------- Lektion 4 ---------- */
      {
        id: 'ssql-l4',
        title: 'Sortieren & Begrenzen: ORDER BY ASC/DESC, DISTINCT, LIMIT / OFFSET & Spalten-Aliase (AS)',
        goal: 'Ergebnisse mehrstufig sortieren, Duplikate mit DISTINCT entfernen, Seiten mit LIMIT/OFFSET blättern und Spalten mit AS lesbar benennen.',
        set: makeSet('ssql-l4-set', now, {
          kind: 'java',
          topic: 'ORDER BY, DISTINCT, LIMIT/OFFSET & AS',
          intro: 'Aus Rohzeilen werden echte Ranglisten, Filter-Dropdowns und Seitenblätter-Ansichten für moderne Apps.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Bestseller-Leiste & Städte-Filter bauen',
            role: 'Backend-Entwickler:in',
            setting: 'Die Startseite des Buchladens braucht drei Abfragen: (1) ein Städte-Dropdown ohne Duplikate, (2) die Top-3-Bücher nach Bewertung und (3) Seite 2 der Preisliste.',
            goal: '`DISTINCT`, `ORDER BY`, `LIMIT/OFFSET` und `AS` sauber in der richtigen Reihenfolge kombinieren.',
          },
          glossary: [
            { term: 'ORDER BY (ASC / DESC)', def: 'Sortiert das Endergebnis aufsteigend (`ASC`, Standard) oder absteigend (`DESC`) – auch nach mehreren Spalten.' },
            { term: 'DISTINCT', def: 'Entfernt identische Zeilen aus dem `SELECT`-Ergebnis, sodass jeder Wert/jede Kombination nur einmal erscheint.' },
            { term: 'LIMIT / OFFSET', def: '`LIMIT n` begrenzt auf maximal `n` Zeilen; `OFFSET k` überspringt zuerst `k` Zeilen (z. B. für Seiten-Paginierung).' },
            { term: 'Spalten-Alias (`AS`)', def: 'Vergibt einen sprechenden Ausgabenamen für eine Spalte oder Berechnung, z. B. `preis AS euro_preis`.' },
          ],
          hook: {
            title: 'Erst tippen: Wie bekommst du Seite 2 (Einträge 4 bis 6) einer 10er-Liste?',
            text: 'Ein Webshop zeigt pro Seite **3 Bücher** an. Seite 1 holt `LIMIT 3 OFFSET 0`. Welche Werte brauchst du für **Seite 2**?',
            analogy: 'Wie beim Vorblättern in einem Buch: Du überspringst die 3 Einträge von Seite 1 (`OFFSET 3`) und liest die nächsten 3 (`LIMIT 3`).',
            check: {
              type: 'choice',
              q: 'Welche Klausel liefert exakt die Einträge 4, 5 und 6 (Seite 2 bei 3 Einträgen pro Seite)?',
              options: ['LIMIT 3 OFFSET 3', 'LIMIT 6 OFFSET 3', 'LIMIT 3 OFFSET 2'],
              correct: 0,
              why: '`OFFSET 3` überspringt die ersten 3 Zeilen (1–3), und `LIMIT 3` liefert danach genau die Zeilen 4, 5 und 6!',
            },
          },
          bites: [
            {
              title: 'Sortieren mit ORDER BY (auch mehrstufig!)',
              text: '`ORDER BY spalte ASC` sortiert aufsteigend (klein → groß, A → Z; `ASC` ist Standard und darf weggelassen werden). `ORDER BY spalte DESC` sortiert absteigend (groß → klein). Bei Gleichstand (z. B. zwei Bücher im selben Genre) ergänzt du eine zweite Sortierspalte:\n`ORDER BY genre ASC, preis DESC;` — zuerst alphabetisch nach Genre, und innerhalb jedes Genres vom teuersten zum günstigsten Buch.',
              analogy: 'Wie ein Telefonbuch: Erst nach Nachname (`ASC`), und bei gleichem Nachnamen nach Vorname (`ASC`).',
              takeaway: '`ASC` = aufsteigend (Standard), `DESC` = absteigend; mehrere Spalten lösen Gleichstände sauber auf.',
              pitfall: 'Wenn du `ORDER BY a, b DESC` schreibst, gilt `DESC` **nur** für `b` – für `a` gilt automatisch `ASC`! Richtung immer pro Spalte angeben.',
              check: {
                type: 'choice',
                q: 'In welcher Reihenfolge erscheinen die Bücher bei `ORDER BY genre ASC, preis DESC`?',
                options: [
                  'Beide Spalten absteigend',
                  'Erst alphabetisch nach `genre` (A→Z), innerhalb desselben Genres vom höchsten zum niedrigsten `preis`',
                  'Erst teuerstes Buch ganz oben, danach alphabetisch nach Genre',
                ],
                correct: 1,
                why: 'Die erste Spalte nach `ORDER BY` hat Vorrang; die zweite bricht nur Gleichstände innerhalb der ersten.',
              },
            },
            {
              title: 'Duplikate entfernen (DISTINCT) & Spalten umbenennen (AS)',
              text: 'In `kunden` kommt `\'Zürich\'` zweimal und `\'Berlin\'` zweimal vor. Für ein Filter-Menü willst du jede Stadt nur **einmal**:\n`SELECT DISTINCT stadt AS kundenstadt FROM kunden ORDER BY stadt ASC;`\n**`DISTINCT`** steht direkt hinter `SELECT` und wirkt immer auf die **gesamte** ausgewählte Spaltenkombination. Mit **`AS`** verpasst du Spalten klare, sprechende Namen für Apps oder Reports.',
              analogy: '`DISTINCT` ist wie eine Teilnehmerliste, aus der alle doppelten Namen gestrichen werden; `AS` ist ein neues Namensschild auf der Spaltenüberschrift.',
              takeaway: '`SELECT DISTINCT` entfernt doppelte Ergebniszeilen; `AS` vergibt sprechende Spaltennamen.',
              pitfall: 'Setze `DISTINCT` nicht „aus Gewohnheit“ auf jede Abfrage – wenn Duplikate auftreten, sind sie oft ein Hinweis auf einen fehlerhaften Filter oder JOIN (kommt in Stufe 3!).',
              check: {
                type: 'tf',
                statement: '`SELECT DISTINCT stadt FROM kunden` ändert die Tabelle `kunden` dauerhaft und löscht doppelte Kundenzeilen.',
                answer: false,
                why: 'Falsch! `SELECT` (auch mit `DISTINCT`) liest immer nur und verändert niemals die gespeicherten Daten in der Tabelle.',
              },
            },
            {
              title: 'Top-N & Paginierung mit LIMIT und OFFSET',
              text: 'Mit **`LIMIT n`** begrenzt du die Ausgabe auf maximal `n` Zeilen; mit **`OFFSET k`** überspringst du vorher `k` Zeilen. Wichtig: **`LIMIT` ohne `ORDER BY` ist unvorhersehbar**, weil die Tabelle keine garantierte Reihenfolge hat! Merke dir die feste **SQL-Schreib-Reihenfolge** von Stufe 1: `SELECT` → `FROM` → `WHERE` → `ORDER BY` → `LIMIT` → `OFFSET`.',
              figure: 0,
              labIndex: 0,
              takeaway: 'Top-Liste = erst filtern (`WHERE`), dann sortieren (`ORDER BY`), ganz am Schluss schneiden (`LIMIT / OFFSET`).',
              pitfall: 'In SQLite werden `NULL`-Werte bei `ORDER BY spalte ASC` standardmäßig **ganz oben** einsortiert (bei `DESC` ganz unten) – filtere sie bei Top-Listen bei Bedarf mit `IS NOT NULL` weg!',
              check: {
                type: 'choice',
                q: 'Welche Klausel muss in einer SQL-Abfrage ganz am **Ende** stehen?',
                options: ['WHERE', 'ORDER BY', 'LIMIT / OFFSET'],
                correct: 2,
                why: 'Erst wenn gefiltert (`WHERE`) und sortiert (`ORDER BY`) wurde, schneidet `LIMIT / OFFSET` die gewünschten Zeilen aus.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die verbindliche Schreib-Reihenfolge jeder SQL-Abfrage aus Stufe 1.',
              diagram: sqlWriteOrderDiagram,
            },
          ],
          example: {
            problem: 'Die 2 bestbewerteten Bücher mit vorhandener Bewertung anzeigen – inklusive lesbarem Alias `buchtitel`.',
            steps: [
              'Spalten mit Alias wählen: `SELECT titel AS buchtitel, bewertung FROM buecher`',
              'Unbewertete Bücher ausschließen: `WHERE bewertung IS NOT NULL`',
              'Absteigend nach `bewertung` (und bei Gleichstand nach `titel` aufsteigend) sortieren, dann `LIMIT 2;`.',
            ],
            code: 'SELECT titel AS buchtitel, bewertung\nFROM buecher\nWHERE bewertung IS NOT NULL\nORDER BY bewertung DESC, titel ASC\nLIMIT 2;',
            answer: 'Liefert `Dune (4.9)` und `Der Marsianer (4.8)` (vor `Der Name des Windes`, da `M` vor `N` kommt).',
          },
          program: {
            lang: 'sql',
            schema: SCHEMA_SHOP,
            code: 'SELECT titel, preis\nFROM buecher\nWHERE preis <= 20\nORDER BY preis ASC\nLIMIT 3;',
            output: 'Mord im Orientexpress (9.5) · Der Marsianer (12.0) · Dune (14.5)',
            trace: [
              { line: 2, vars: { zeilen: '8 Bücher' }, note: 'FROM lädt alle 8 Bücher aus der Tabelle `buecher`.' },
              { line: 3, vars: { zeilen: '6 Bücher' }, note: 'WHERE entfernt die 2 teuren Sachbücher (29.9 und 34.0 €).' },
              { line: 4, vars: { sortiert: '9.5, 12.0, 14.5, 16.0, 18.5, 19.5' }, note: 'ORDER BY preis ASC sortiert vom günstigsten zum teuersten Buch.' },
              { line: 5, vars: { ausgabe: '3 Zeilen' }, note: 'LIMIT 3 behält exakt die 3 günstigsten Bücher.' },
            ],
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'kunden_bestellungen',
              mode: 'visual',
              ask: 'Aktiviere im SQL-Labor den `ORDER BY`-Schritt und wechsle zwischen `ASC` und `DESC` – achte darauf, wohin `NULL`-Zeilen wandern!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: 'Die 3 günstigsten Bücher',
              task: 'Wähle `titel` und `preis` aus `buecher`, sortiert nach `preis` aufsteigend (`ASC`), und begrenze auf die `3` günstigsten Bücher.',
              starter: 'SELECT titel, preis FROM buecher\n-- Sortieren und begrenzen\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: ['Ergänze `ORDER BY preis ASC LIMIT 3;`.'],
              solution: 'SELECT titel, preis FROM buecher ORDER BY preis ASC LIMIT 3;',
            },
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Bringe alle Bausteine dieser paginierten Abfrage in die gültige SQL-Schreibreihenfolge.',
              items: [
                'SELECT DISTINCT stadt AS ort',
                'FROM kunden',
                'WHERE email IS NOT NULL',
                'ORDER BY stadt ASC',
                'LIMIT 2 OFFSET 1;',
              ],
              hints: ['Spalten → Tabelle → Filter → Sortierung → Begrenzung/Versatz.'],
            },
            makeLabelTask(
              'Beschrifte die fünf Stationen der SQL-Schreibreihenfolge.',
              sqlWriteOrderDiagram,
              [0, 1, 2, 3, 4],
              ['Starte mit SELECT, gefolgt von FROM, WHERE, ORDER BY und LIMIT / OFFSET.'],
              'Jede SQL-Abfrage folgt dieser festen Schreib-Reihenfolge – erst am Ende wird sortiert und begrenzt.',
            ),
            {
              type: 'spotError',
              level: 2,
              prompt: 'Warum scheitert diese Top-3-Abfrage mit einem Syntaxfehler?',
              steps: [
                'SELECT titel, preis',
                'FROM buecher',
                'LIMIT 3',
                'ORDER BY preis DESC;',
              ],
              errorIndex: 2,
              fixes: [
                '`LIMIT 3` muss **nach** `ORDER BY preis DESC` ganz am Ende stehen!',
                '`DESC` darf nur auf Textspalten angewendet werden.',
                'Hinter `FROM buecher` fehlt ein Komma.',
              ],
              correctFix: 0,
              hints: ['Welche Klausel kommt immer zuletzt: `ORDER BY` oder `LIMIT`?'],
              explain: 'In SQL steht `ORDER BY` immer vor `LIMIT` (und `OFFSET` ganz zum Schluss).',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Eindeutige Städte-Liste & Seite 2',
              task: 'Gib alle **eindeutigen** Städte (`stadt` mit Alias `kundenstadt`) aus `kunden` alphabetisch aufsteigend (`ASC`) zurück – überspringe die erste Stadt (`OFFSET 1`) und zeige genau `2` Städte (`LIMIT 2`).',
              starter: '-- Eindeutige Städte, alphabetisch, Platz 2 und 3\n',
              schema: SCHEMA_SHOP,
              tests: [],
              hints: [
                'Nutze `SELECT DISTINCT stadt AS kundenstadt FROM kunden`.',
                'Hänge `ORDER BY stadt ASC LIMIT 2 OFFSET 1;` an.',
              ],
              solution: 'SELECT DISTINCT stadt AS kundenstadt FROM kunden ORDER BY stadt ASC LIMIT 2 OFFSET 1;',
            },
          ],
        }),
      },
    ],
    test: makeSet('ssql-st1-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 1: Abfragen, Filtern & Sortieren',
      intro: '5 praxisnahe Aufgaben zu `SELECT`, `WHERE`, `AND/OR`-Klammern, `IN/BETWEEN/LIKE`, `IS NULL` sowie `ORDER BY` & `LIMIT`.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'sql',
          title: 'Sci-Fi & Krimi nach 2010',
          task: 'Wähle `titel` und `jahr` aus `buecher` für alle Bücher aus `\'Sci-Fi\'` oder `\'Krimi\'` mit `jahr >= 2010`, sortiert nach `jahr` absteigend (`DESC`).',
          starter: 'SELECT titel, jahr FROM buecher\n-- Filter & Sortierung ergänzen\n',
          schema: SCHEMA_SHOP,
          tests: [],
          hints: ['Nutze `WHERE genre IN (\'Sci-Fi\', \'Krimi\') AND jahr >= 2010 ORDER BY jahr DESC;`.'],
          solution: "SELECT titel, jahr FROM buecher WHERE genre IN ('Sci-Fi', 'Krimi') AND jahr >= 2010 ORDER BY jahr DESC;",
        },
        {
          type: 'code',
          lang: 'sql',
          title: 'Kunden mit fehlendem Rabatt',
          task: 'Finde `name` und `stadt` aller Kunden aus `kunden`, bei denen `rabatt` noch fehlt (`IS NULL`), sortiert nach `name` aufsteigend.',
          starter: 'SELECT name, stadt FROM kunden\n',
          schema: SCHEMA_SHOP,
          tests: [],
          hints: ['Prüfe `WHERE rabatt IS NULL ORDER BY name ASC;`.'],
          solution: 'SELECT name, stadt FROM kunden WHERE rabatt IS NULL ORDER BY name ASC;',
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Suche nach günstigen Sachbüchern oder Krimis (unter 20 €).',
          steps: [
            'SELECT titel, preis',
            'FROM buecher',
            "WHERE genre = 'Sachbuch' OR genre = 'Krimi' AND preis < 20",
            'ORDER BY preis ASC;',
          ],
          errorIndex: 2,
          fixes: [
            'Ohne Klammern bindet `AND` stärker als `OR` – es muss `WHERE (genre = \'Sachbuch\' OR genre = \'Krimi\') AND preis < 20` (oder `genre IN (...)`) heißen!',
            '`ORDER BY preis ASC` muss vor `WHERE` stehen.',
            '`preis < 20` braucht Anführungszeichen um `20`.',
          ],
          correctFix: 0,
          hints: ['Prüfe den Operator-Vorrang zwischen `OR` und `AND`.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die SQL-Klauseln in die einzig gültige Schreib-Reihenfolge.',
          items: [
            'SELECT DISTINCT genre',
            'FROM buecher',
            'WHERE bewertung IS NOT NULL',
            'ORDER BY genre ASC',
            'LIMIT 3;',
          ],
          hints: ['SELECT → FROM → WHERE → ORDER BY → LIMIT.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Stufe 1 sind richtig? (Wähle alle zutreffenden)',
          options: [
            '`BETWEEN 10 AND 20` schließt sowohl `10` als auch `20` ein.',
            'Bei `LIKE` steht `%` für beliebig viele Zeichen und `_` für genau ein Zeichen.',
            '`WHERE email = NULL` findet zuverlässig alle Zeilen ohne E-Mail.',
            'Ohne `ORDER BY` ist die Zeilenreihenfolge bei `LIMIT 3` nicht garantiert.',
          ],
          correct: [0, 1, 3],
          hints: ['Prüfe Aussage 3: Was ergibt `= NULL` in SQL?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 1: Katalog- & Kunden-Dashboard für den Buchladen',
      brief: 'Erstelle vier sofort einsatzbereite SQL-Abfragen auf den Tabellen `buecher(id, titel, autor, genre, preis, jahr, bewertung)` und `kunden(id, name, stadt, email, rabatt)` für das Shop-Dashboard.',
      steps: [
        'Abfrage 1 (Neuerscheinungen): Alle Bücher ab 2020 (`jahr >= 2020`) aus `Sci-Fi` oder `Sachbuch`, sortiert vom neuesten zum ältesten Jahr.',
        'Abfrage 2 (Datenqualität): Alle Kunden ohne E-Mail-Adresse (`email IS NULL`) oder ohne Rabatt (`rabatt IS NULL`).',
        'Abfrage 3 (Städte-Dropdown): Alle eindeutigen Städte aus `kunden` alphabetisch sortiert unter dem Alias `standort`.',
        'Abfrage 4 (Top-Preistipps Seite 2): `titel` und `preis` der Bücher mit Bewertung (`bewertung IS NOT NULL`), aufsteigend nach Preis sortiert, Einträge 3 und 4 (`LIMIT 2 OFFSET 2`).',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Saubere Filter mit IN / Klammern und korrekter Vergleichslogik', points: 3 },
        { criterion: 'Fehlerfreie NULL-Prüfung mit IS NULL / IS NOT NULL (niemals = NULL)', points: 3 },
        { criterion: 'Korrekte Nutzung von DISTINCT, AS und ORDER BY', points: 2 },
        { criterion: 'Saubere Paginierung mit ORDER BY + LIMIT 2 OFFSET 2', points: 2 },
      ],
      starter:
        '-- 1. Neuerscheinungen (Sci-Fi / Sachbuch ab 2020)\nSELECT ...\n\n-- 2. Kunden mit fehlender E-Mail oder fehlendem Rabatt\nSELECT ...\n\n-- 3. Eindeutige Städte als standort\nSELECT ...\n\n-- 4. Preistipps Seite 2 (bewertet, Preis ASC, LIMIT 2 OFFSET 2)\nSELECT ...',
      solution:
        "-- 1. Neuerscheinungen\nSELECT titel, genre, jahr FROM buecher WHERE genre IN ('Sci-Fi', 'Sachbuch') AND jahr >= 2020 ORDER BY jahr DESC;\n\n-- 2. Datenqualität\nSELECT name, email, rabatt FROM kunden WHERE email IS NULL OR rabatt IS NULL;\n\n-- 3. Städte-Dropdown\nSELECT DISTINCT stadt AS standort FROM kunden ORDER BY stadt ASC;\n\n-- 4. Preistipps Seite 2\nSELECT titel, preis FROM buecher WHERE bewertung IS NOT NULL ORDER BY preis ASC LIMIT 2 OFFSET 2;",
    },
  };

  /* ==========================================================================
     STUFE 2: RECHNEN, AGGREGIEREN & GRUPPIEREN (`ssql-st2`)
     ========================================================================== */

  const s2: Stage = {
    id: 'ssql-st2',
    name: 'Stufe 2: Rechnen, Aggregieren & Gruppieren',
    goal: 'Mit Aggregatfunktionen (COUNT, SUM, AVG, MIN, MAX) sicher rechnen, die logische Ausführungsreihenfolge von GROUP BY und HAVING meistern sowie berechnete Spalten mit CASE WHEN, COALESCE und Text-/Datumsfunktionen erstellen.',
    sheet: `# SQL Stufe 2 – Spickzettel: Rechnen, Aggregieren & Gruppieren

- **Aggregatfunktionen:**
  - \`COUNT(*)\` zählt **alle Zeilen** (inkl. \`NULL\`)
  - \`COUNT(spalte)\` zählt nur Zeilen, in denen \`spalte IS NOT NULL\`
  - \`COUNT(DISTINCT spalte)\` zählt unterschiedliche Nicht-\`NULL\`-Werte
  - \`SUM(spalte)\`, \`AVG(spalte)\`, \`MIN(spalte)\`, \`MAX(spalte)\` **ignorieren \`NULL\`-Zeilen**! (\`AVG\` teilt durch die Anzahl *vorhandener* Werte, nicht durch \`COUNT(*)\`!)
- **Gruppieren (\`GROUP BY\`):** Zerlegt Zeilen in Töpfe pro Gruppenwert und verdichtet jeden Topf zu einer Zeile.
  - **Regel:** Jede Spalte in \`SELECT\`, die *kein* Aggregat ist, gehört in \`GROUP BY\`!
- **Logische Ausführungsreihenfolge (entscheidend!):**
  \`1. FROM\` → \`2. WHERE\` → \`3. GROUP BY\` → \`4. HAVING\` → \`5. SELECT\` → \`6. ORDER BY\` → \`7. LIMIT\`
  - Darum funktionieren \`SELECT\`-Aliase oft erst in \`ORDER BY\`, **nicht** in \`WHERE\`!
- **\`WHERE\` vs. \`HAVING\`:**
  - \`WHERE\` filtert **einzelne Zeilen** *vor* der Gruppierung (keine Aggregate wie \`SUM()\` erlaubt!).
  - \`HAVING\` filtert **fertige Gruppen** *nach* \`GROUP BY\` (z. B. \`HAVING SUM(betrag) >= 200\`).
- **Rechnen & Fallunterscheidung:**
  - **\`COALESCE(wert, ersatz)\`** liefert den ersten Nicht-\`NULL\`-Wert – schützt Rechnungen wie \`betrag - COALESCE(rabatt, 0)\` vor \`NULL\`!
  - **\`CASE WHEN bedingung THEN ergebnis ELSE standard END\`** für Kategorien und Stufen directly in SQL.
  - **Text & Datum (SQLite):** \`UPPER(s)\`, \`LOWER(s)\`, \`LENGTH(s)\`, \`SUBSTR(s, start, laenge)\`, \`TRIM(s)\`, Verkettung \`a || ' ' || b\`, \`ROUND(x, 2)\`, Jahr/Monat aus ISO-Datum: \`strftime('%Y-%m', datum)\` oder \`SUBSTR(datum, 1, 7)\`.`,
    lessons: [
      /* ---------- Lektion 5 ---------- */
      {
        id: 'ssql-l5',
        title: 'Aggregatfunktionen (COUNT(*), COUNT(col), SUM, AVG, MIN, MAX) & wie sie NULL behandeln',
        goal: 'Tabellen zu Kennzahlen verdichten und den feinen, aber kritischen Unterschied bei NULL-Werten zwischen COUNT(*), COUNT(col) und AVG beherrschen.',
        set: makeSet('ssql-l5-set', now, {
          kind: 'java',
          topic: 'Aggregatfunktionen & NULL-Verhalten',
          intro: 'Aus tausenden Einzelbestellungen werden mit fünf Funktionen sofort echte Business-Kennzahlen – solange `NULL` dir keinen Streich spielt!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Der vertrackte Durchschnitts-Rabatt',
            role: 'Business Analyst im Controlling',
            setting: 'Die Geschäftsführung fragt: „Wie hoch ist unser durchschnittlicher Rabatt pro Bestellung?“ Zwei Analysten liefern komplett unterschiedliche Zahlen – wegen `NULL`-Werten!',
            goal: 'Alle 5 Aggregatfunktionen präzise anwenden und genau berechnen, wie `NULL` auf `COUNT` und `AVG` wirkt.',
          },
          glossary: [
            { term: 'Aggregatfunktion', def: 'Funktion, die mehrere Zeilen zu einem einzigen Wert zusammenfasst (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`).' },
            { term: 'COUNT(*) vs. COUNT(spalte)', def: '`COUNT(*)` zählt jede Zeile; `COUNT(spalte)` ignoriert Zeilen mit `NULL` in dieser Spalte.' },
            { term: 'AVG(spalte)', def: 'Berechnet den arithmetischen Mittelwert aller Nicht-`NULL`-Werte (Summe geteilt durch `COUNT(spalte)`).' },
          ],
          hook: {
            title: 'Erst schätzen: Was liefert `AVG(rabatt)` bei den Werten `20, NULL, 10, NULL`?',
            text: 'Vier Bestellungen haben diese Einträge in der Spalte `rabatt`: `20`, `NULL`, `10`, `NULL`. Was berechnet `SELECT AVG(rabatt) FROM ...;`?',
            analogy: 'Wenn zwei Schüler bei einer Prüfung gefehlt haben (`NULL`), teilst du den Klassenschnitt auch nur durch die 2 anwesenden Schüler – nicht durch 4!',
            check: {
              type: 'choice',
              q: 'Welchen Wert liefert `AVG(rabatt)` für `[20, NULL, 10, NULL]`?',
              options: ['7.5  (30 / 4)', '15.0 (30 / 2)', 'NULL'],
              correct: 1,
              why: '`AVG` ignoriert `NULL` komplett: Summe `20 + 10 = 30`, geteilt durch `2` vorhandene Werte = `15.0`! (Wenn `NULL` wie `0 €` zählen soll, brauchst du `AVG(COALESCE(rabatt, 0))` → `7.5`.)',
            },
          },
          bites: [
            {
              title: 'Die 5 großen Aggregatfunktionen',
              text: 'Statt 10.000 Einzelzeilen auszugeben, verdichtest du Daten direkt in der Datenbank:\n- **`COUNT(*)`**: Anzahl aller Zeilen\n- **`SUM(betrag)`**: Summe aller Zahlen\n- **`AVG(betrag)`**: Durchschnitt (Mittelwert)\n- **`MIN(betrag)` / `MAX(betrag)`**: kleinster bzw. größter Wert (klappt auch bei Texten A–Z und ISO-Daten!)\nMit `WHERE` filterst du *vorher*, welche Zeilen überhaupt in die Rechnung eingehen – z. B. nur `WHERE status = \'bezahlt\'`.',
              analogy: 'Wie die Summenzeile am Ende eines Kassenbons: Statt 40 Einzelartikeln siehst du sofort Stückzahl, Gesamtsumme und teuersten Artikel.',
              takeaway: '`COUNT`, `SUM`, `AVG`, `MIN`, `MAX` fassen viele Zeilen zu einer Kennzahl zusammen; `WHERE` filtert vorab.',
              check: {
                type: 'choice',
                q: 'Welche Abfrage berechnet den höchsten Betrag aller **bezahlten** Bestellungen?',
                options: [
                  "SELECT MAX(betrag) FROM bestellungen WHERE status = 'bezahlt';",
                  "SELECT SUM(betrag) FROM bestellungen WHERE status = 'bezahlt';",
                  "SELECT COUNT(betrag) FROM bestellungen WHERE status = 'bezahlt';",
                ],
                correct: 0,
                why: '`MAX(betrag)` liefert den größten Wert, und `WHERE status = \'bezahlt\'` schließt stornierte/offene Bestellungen vorher aus.',
              },
            },
            {
              title: 'COUNT(*) vs. COUNT(spalte) vs. COUNT(DISTINCT spalte)',
              text: 'Beim Zählen gibt es drei Varianten, die du sauber unterscheiden musst:\n1. **`COUNT(*)`** zählt **alle Zeilen** (auch wenn einzelne Spalten `NULL` sind).\n2. **`COUNT(rabatt)`** zählt nur Zeilen, in denen `rabatt` **nicht `NULL`** ist (also wie oft überhaupt ein Rabatt gewährt wurde).\n3. **`COUNT(DISTINCT kunde)`** zählt, wie viele **verschiedene** Kunden bestellt haben – auch wenn Anna dreimal bestellt hat, zählt sie hier genau 1×!',
              figure: 0,
              takeaway: '`COUNT(*)` = alle Zeilen · `COUNT(col)` = befüllte Zellen · `COUNT(DISTINCT col)` = eindeutige Werte.',
              pitfall: 'Verwechsle nie „Anzahl Bestellungen“ (`COUNT(*)`) mit „Anzahl verschiedener Kunden“ (`COUNT(DISTINCT kunde)`)!',
              check: {
                type: 'choice',
                q: 'Anna bestellt 3×, Ben 2×, Clara 1× (6 Zeilen insgesamt). Was liefern `COUNT(*)` und `COUNT(DISTINCT kunde)`?',
                options: ['Beide liefern 6', 'COUNT(*) = 6, COUNT(DISTINCT kunde) = 3', 'COUNT(*) = 3, COUNT(DISTINCT kunde) = 6'],
                correct: 1,
                why: 'Es gibt 6 Bestellzeilen (`COUNT(*) = 6`), aber nur 3 verschiedene Kundennamen (`COUNT(DISTINCT kunde) = 3`).',
              },
            },
            {
              title: 'Wie SUM, AVG, MIN & MAX mit NULL umgehen',
              text: 'Alle Aggregatfunktionen außer `COUNT(*)` **überspringen `NULL`-Werte** stillschweigend. Bei `SUM` macht das keinen Unterschied (nichts addieren = +0). Bei **`AVG`** ist der Effekt aber riesig: `AVG(rabatt)` berechnet den Schnitt **nur unter den rabattierten Bestellungen** – *nicht* über alle Bestellungen! Und Achtung: Wenn eine Tabelle (oder ein Filter) **0 Zeilen** übrig lässt, liefert `COUNT(*)` die Zahl `0`, während `SUM`, `AVG`, `MIN`, `MAX` alle **`NULL`** zurückgeben.',
              contrast: {
                myth: '`AVG(rabatt)` behandelt `NULL`-Zellen automatisch als `0`.',
                reality: '`AVG(rabatt)` ignoriert `NULL`-Zellen komplett und verkleinert den Nenner! Das erhöht den berechneten Durchschnitt oft massiv.',
                why: 'In `bestellungen` sind 4 bezahlte Bestellungen ohne Rabatt (`NULL`) und 4 mit Rabatt (`20, 10, 5, 20`): `AVG(rabatt)` ist `55 / 4 = 13.75`, nicht `55 / 8 = 6.875`!',
              },
              takeaway: '`SUM/AVG/MIN/MAX` ignorieren `NULL` – bei `AVG` schrumpft dadurch der Nenner!',
              check: {
                type: 'tf',
                statement: 'Wenn nach `WHERE` genau 0 Zeilen übrig bleiben, liefert `COUNT(*)` die Zahl `0`, `SUM(betrag)` aber `NULL`.',
                answer: true,
                why: 'Exakt! Keine Zeile zum Zählen ergibt `0`, keine Zahl zum Aufsummieren ergibt `NULL`.',
              },
            },
          ],
          figures: [
            {
              caption: 'So unterschiedlich reagieren `COUNT(*)`, `COUNT(col)` und `AVG(col)` auf dieselben 4 Zeilen mit `NULL`.',
              diagram: {
                type: 'compare',
                title: 'Werte: [20, NULL, 10, NULL]',
                columns: [
                  {
                    title: 'Zählen (COUNT)',
                    items: [
                      'COUNT(*) → 4 (alle Zeilen)',
                      'COUNT(rabatt) → 2 (nur Nicht-NULL)',
                      'COUNT(DISTINCT rabatt) → 2',
                    ],
                  },
                  {
                    title: 'Rechnen (SUM & AVG)',
                    items: [
                      'SUM(rabatt) → 30',
                      'AVG(rabatt) → 15.0 (30 ÷ 2!)',
                      'AVG(COALESCE(rabatt,0)) → 7.5 (30 ÷ 4)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Für alle **bezahlten** Bestellungen in `bestellungen` berechnen: Gesamtanzahl, Anzahl verschiedener Kunden und Gesamtumsatz.',
            steps: [
              'Die drei Kennzahlen hinter `SELECT` mit klaren Aliassen schreiben.',
              'Vor der Aggregation mit `WHERE status = \'bezahlt\'` stornierte und offene Bestellungen ausschließen.',
            ],
            code: "SELECT COUNT(*) AS anzahl,\n       COUNT(DISTINCT kunde) AS kunden,\n       SUM(betrag) AS umsatz\nFROM bestellungen\nWHERE status = 'bezahlt';",
            answer: 'Liefert genau 1 Ergebniszeile: `anzahl = 8`, `kunden = 4`, `umsatz = 1030.0`.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: 'Umsatz, Minimum & Maximum bezahlter Bestellungen',
              task: 'Berechne aus `bestellungen` (nur `WHERE status = \'bezahlt\'`) in einer Abfrage genau die vier Werte `COUNT(*)`, `SUM(betrag)`, `MIN(betrag)` und `MAX(betrag)`.',
              starter: "SELECT \nFROM bestellungen\nWHERE status = 'bezahlt';\n",
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: ['Schreibe `SELECT COUNT(*), SUM(betrag), MIN(betrag), MAX(betrag)`.'],
              solution: "SELECT COUNT(*), SUM(betrag), MIN(betrag), MAX(betrag) FROM bestellungen WHERE status = 'bezahlt';",
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 2,
              problem: 'Eine Spalte `trinkgeld` enthält 5 Zeilen: `4`, `NULL`, `8`, `NULL`, `6`. Welchen exakten Wert liefert `SELECT AVG(trinkgeld) FROM t;`?',
              answer: { type: 'number', value: '6', tolerance: 0 },
              hints: ['`AVG` ignoriert beide `NULL`-Werte und teilt `4 + 8 + 6` nur durch `3`!'],
              steps: ['Summe der Nicht-NULL-Werte: `4 + 8 + 6 = 18`. Anzahl Nicht-NULL-Werte: `3`. Ergebnis: `18 / 3 = 6`.'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Business-Frage der exakt richtigen Aggregatfunktion zu.',
              groups: ['COUNT(*)', 'COUNT(DISTINCT col)', 'SUM(col)', 'AVG(col)'],
              items: [
                { text: 'Wie viele Bestellungen liegen insgesamt vor?', group: 0 },
                { text: 'Wie viele verschiedene Städte haben bestellt?', group: 1 },
                { text: 'Wie hoch ist der Gesamtumsatz in Euro?', group: 2 },
                { text: 'Wie hoch ist der mittlere Bestellwert?', group: 3 },
                { text: 'Wie viele unterschiedliche Kategorien wurden verkauft?', group: 1 },
              ],
              hints: ['Gesamtzeilen = COUNT(*), einzigartige Werte = COUNT(DISTINCT ...), Summe = SUM, Mittelwert = AVG.'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Ein Analyst will wissen, wie viele bezahlte Bestellungen **insgesamt** eingegangen sind – bekommt aber 4 statt 8 heraus. Wo liegt der Denkfehler?',
              steps: [
                'SELECT COUNT(rabatt) AS anzahl_bestellungen',
                'FROM bestellungen',
                "WHERE status = 'bezahlt';",
              ],
              errorIndex: 0,
              fixes: [
                '`COUNT(rabatt)` überspringt alle Zeilen mit `rabatt IS NULL` – für alle Zeilen braucht man `COUNT(*)`!',
                '`WHERE status = \'bezahlt\'` filtert automatisch die Hälfte heraus.',
                'Der Alias `anzahl_bestellungen` halbiert das Ergebnis.',
              ],
              correctFix: 0,
              hints: ['Welche `COUNT`-Variante zählt auch Zeilen, in denen `rabatt` leer (`NULL`) ist?'],
              explain: 'In `bestellungen` haben 4 von 8 bezahlten Bestellungen keinen Rabatt (`NULL`). Nur `COUNT(*)` zählt alle 8 Bestellungen.',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Rabatt-Audit',
              task: 'Berechne für alle bezahlten Bestellungen (`status = \'bezahlt\'`) in genau dieser Spaltenreihenfolge: (1) Gesamtanzahl Bestellungen `COUNT(*)`, (2) Anzahl Bestellungen **mit** Rabatt `COUNT(rabatt)`, (3) auf 2 Nachkommastellen gerundeten Durchschnittsbetrag `ROUND(AVG(betrag), 2)`.',
              starter: "-- 3 Kennzahlen für bezahlte Bestellungen\nSELECT \nFROM bestellungen\n",
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'Spalten: `COUNT(*), COUNT(rabatt), ROUND(AVG(betrag), 2)`.',
                'Vergiss `WHERE status = \'bezahlt\';` nicht!',
              ],
              solution: "SELECT COUNT(*), COUNT(rabatt), ROUND(AVG(betrag), 2) FROM bestellungen WHERE status = 'bezahlt';",
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'ssql-l6',
        title: 'Gruppieren mit GROUP BY & die logische Ausführungsreihenfolge von SQL',
        goal: 'Daten nach Gruppen verdichten und das mentale Modell der 6-stufigen SQL-Ausführungsreihenfolge (FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY) verinnerlichen.',
        set: makeSet('ssql-l6-set', now, {
          kind: 'java',
          topic: 'GROUP BY & Ausführungsreihenfolge',
          intro: 'Der wichtigste Aha-Moment beim SQL-Lernen: SQL führt deine Abfrage **nicht** von oben nach unten aus, sondern in einer festen logischen Reihenfolge!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Umsatz nach Stadt & Kategorie aufschlüsseln',
            role: 'Analytics Engineer',
            setting: 'Eine einzige Gesamtsumme reicht dem Management nicht mehr: Du sollst den Umsatz pro Stadt und pro Produktkategorie berechnen – und verstehen, warum manche `SELECT`-Aliase in `WHERE` nicht funktionieren.',
            goal: '`GROUP BY` sicher einsetzen und die logische Ausführungsreihenfolge von SQL im Schlaf beherrschen.',
          },
          glossary: [
            { term: 'GROUP BY', def: 'Fasst alle Zeilen mit demselben Wert in der Gruppierspalte zu einem „Topf“ (einer Gruppe) zusammen, bevor Aggregate berechnet werden.' },
            { term: 'Logische Ausführungsreihenfolge', def: 'Die innere Reihenfolge der Datenbank: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.' },
            { term: 'Mehrspaltige Gruppierung', def: '`GROUP BY stadt, kategorie` bildet für jede einzigartige Kombination aus Stadt und Kategorie eine eigene Gruppe.' },
          ],
          hook: {
            title: 'Erst tippen: Warum kennt `WHERE` deinen Alias aus `SELECT` nicht?',
            text: 'Ein Entwickler schreibt:\n```sql\nSELECT stadt AS ort, betrag FROM bestellungen WHERE ort = \'Zürich\';\n```\nWarum melden viele SQL-Datenbanken (z. B. PostgreSQL) *„column ort does not exist“*, obwohl `AS ort` doch schon in Zeile 1 stand?',
            analogy: 'Wie ein Bauplan, der oben das Dach zeigt, aber beim Bauen trotzdem mit dem Fundament (`FROM` → `WHERE`) startet – das Dach (`SELECT`) existiert beim Filtern noch gar nicht!',
            check: {
              type: 'choice',
              q: 'Welche Klausel führt SQL logisch als **allererstes** aus?',
              options: ['SELECT', 'FROM', 'WHERE'],
              correct: 1,
              why: 'SQL startet immer mit `FROM` (Quelle laden), filtert dann mit `WHERE`, gruppiert mit `GROUP BY` und berechnet `SELECT` erst ganz spät!',
            },
          },
          bites: [
            {
              title: 'GROUP BY: Töpfe bilden & jeden Topf verdichten',
              text: 'Sobald du eine Kennzahl **pro** Kategorie, **pro** Stadt oder **pro** Kunde brauchst, nutzt du **`GROUP BY`**. SQL sortiert alle Zeilen in getrennte Töpfe (z. B. `Zürich`, `Berlin`, `Wien`) und wendet `COUNT(*)`, `SUM(betrag)` oder `AVG(betrag)` auf **jeden Topf einzeln** an.\nDu kannst auch nach mehreren Spalten gruppieren: `GROUP BY stadt, kategorie` liefert eine Zeile pro Stadt-Kategorie-Kombination.',
              analogy: 'Wie Münzen nach Währung in einzelne Schalen sortieren (`GROUP BY waehrung`) und danach jede Schale einzeln zählen (`SUM`).',
              takeaway: 'Immer wenn in der Aufgabe das Wort **„pro“** oder **„je“** vorkommt, ruft das nach `GROUP BY`!',
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Unsere bezahlten Bestellungen kommen aus 3 Städten (`Zürich`, `Berlin`, `Wien`). Wie viele Zeilen liefert `SELECT stadt, SUM(betrag) FROM bestellungen WHERE status = \'bezahlt\' GROUP BY stadt;`?',
                options: ['1 Zeile', '3 Zeilen (eine pro Stadt)', '8 Zeilen (eine pro Bestellung)'],
                correct: 1,
                why: '`GROUP BY stadt` faltet alle 8 Bestellungen zu genau 1 Ergebniszeile pro vorkommender Stadt zusammen.',
              },
            },
            {
              title: 'Die eiserne SELECT-Regel bei GROUP BY',
              text: 'Wenn du nach `stadt` gruppierst, fasst SQL z. B. drei verschiedene Kunden (`Anna`, `David`, …) in einen Topf `Zürich` zusammen. Was sollte SQL anzeigen, wenn du `SELECT stadt, kunde, SUM(betrag) ... GROUP BY stadt` fragst? Welchen der drei Kunden?! Darum gilt die **eiserne Regel**: Jede Spalte in `SELECT` muss entweder:\n1. in **`GROUP BY`** stehen, **oder**\n2. in einer **Aggregatfunktion** (`SUM`, `COUNT`, `MAX`, …) stecken!',
              pitfall: 'SQLite ist hier gnädiger als PostgreSQL/MySQL und wählt bei einer vergessenen Gruppierspalte still einen beliebigen Wert – in Standard-SQL ist das ein harter Fehler und fachlich fast immer ein Bug!',
              takeaway: 'Jede Nicht-Aggregat-Spalte im `SELECT` muss exakt so auch im `GROUP BY` stehen!',
              check: {
                type: 'tf',
                statement: 'Bei `SELECT stadt, kategorie, SUM(betrag) FROM bestellungen GROUP BY stadt;` fehlt `kategorie` im `GROUP BY`.',
                answer: true,
                why: 'Genau! Da `kategorie` nicht aggregiert wird, muss `GROUP BY stadt, kategorie` stehen.',
              },
            },
            {
              title: 'Die logische Ausführungsreihenfolge von SQL',
              text: 'Auch wenn du `SELECT` ganz oben hinschreibst, arbeitet die Datenbank-Engine logisch in dieser festen Pipeline:\n1. **`FROM`** (Tabelle(n) laden / JOINen)\n2. **`WHERE`** (einzelne Zeilen filtern)\n3. **`GROUP BY`** (übrige Zeilen in Gruppen falten)\n4. **`HAVING`** (Gruppen filtern)\n5. **`SELECT`** (Spalten berechnen & Aliase vergeben)\n6. **`ORDER BY`** (fertiges Ergebnis sortieren – hier funktionieren `SELECT`-Aliase!)\n7. **`LIMIT / OFFSET`** (abschneiden)',
              figure: 0,
              takeaway: 'Merksatz: **F-W-G-H-S-O-L** (`FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`).',
              check: {
                type: 'choice',
                q: 'Warum darf man einen Spalten-Alias wie `SUM(betrag) AS umsatz` in `ORDER BY umsatz DESC` nutzen, aber im Standard-SQL nicht in `WHERE`?',
                options: [
                  'Weil `ORDER BY` logisch **nach** `SELECT` ausgeführt wird, `WHERE` aber **vor** `SELECT`',
                  'Weil `WHERE` grundsätzlich keine Textnamen versteht',
                  'Weil `AS` nur zusammen mit `DESC` erlaubt ist',
                ],
                correct: 0,
                why: 'Zum Zeitpunkt von `WHERE` wurde `SELECT` noch gar nicht ausgewertet; bei `ORDER BY` existiert der Alias `umsatz` dagegen bereits!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die 6-stufige logische Ausführungsreihenfolge erklärt 90 % aller SQL-Fehlermeldungen auf einen Schlag.',
              diagram: sqlExecOrderDiagram,
            },
          ],
          example: {
            problem: 'Berechne für jede Stadt die Anzahl und Summe aller **bezahlten** Bestellungen, sortiert vom höchsten zum niedrigsten Umsatz.',
            steps: [
              '1. `FROM bestellungen` lädt alle 10 Zeilen.',
              '2. `WHERE status = \'bezahlt\'` filtert stornierte/offene Bestellungen heraus (8 bleiben).',
              '3. `GROUP BY stadt` bildet 3 Töpfe (`Zürich`, `Berlin`, `Wien`).',
              '4. `SELECT stadt, COUNT(*) AS anzahl, SUM(betrag) AS umsatz` berechnet die Kennzahlen pro Topf.',
              '5. `ORDER BY umsatz DESC` sortiert nach dem neuen Alias absteigend.',
            ],
            code: "SELECT stadt, COUNT(*) AS anzahl, SUM(betrag) AS umsatz\nFROM bestellungen\nWHERE status = 'bezahlt'\nGROUP BY stadt\nORDER BY umsatz DESC;",
            answer: 'Zürich (3 · 470.0), Wien (3 · 455.0), Berlin (2 · 105.0).',
          },
          program: {
            lang: 'sql',
            schema: SCHEMA_VERKAUF,
            code: "SELECT stadt, SUM(betrag) AS umsatz\nFROM bestellungen\nWHERE status = 'bezahlt'\nGROUP BY stadt\nORDER BY umsatz DESC;",
            output: 'Zürich (470.0) · Wien (455.0) · Berlin (105.0)',
            trace: [
              { line: 2, vars: { zeilen: '10 Bestellungen' }, note: 'Schritt 1 (FROM): Alle 10 Zeilen aus `bestellungen` laden.' },
              { line: 3, vars: { zeilen: '8 Bestellungen' }, note: 'Schritt 2 (WHERE): Stornierte (ID 5) und offene (ID 9) Zeilen entfernen.' },
              { line: 4, vars: { gruppen: 'Zürich (3), Wien (3), Berlin (2)' }, note: 'Schritt 3 (GROUP BY): Übrige 8 Zeilen in 3 Städte-Töpfe falten.' },
              { line: 1, vars: { ergebnis: 'Zürich: 470, Berlin: 105, Wien: 455' }, note: 'Schritt 4 (SELECT): SUM(betrag) pro Topf berechnen & Alias `umsatz` vergeben.' },
              { line: 5, vars: { sortiert: 'Zürich, Wien, Berlin' }, note: 'Schritt 5 (ORDER BY): Absteigend nach `umsatz` sortieren.' },
            ],
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'filme_bewertungen',
              mode: 'group',
              ask: 'Klicke im SQL-Labor durch die Pipeline-Schritte bis `GROUP BY titel` und `ORDER BY`: Beobachte, wie Einzelzeilen in Gruppen-Karten gefaltet werden!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 2,
              level: 1,
              prompt: 'Bringe die Klauseln in ihre **logische Ausführungsreihenfolge** (wie die Datenbank sie intern abarbeitet – *nicht* die Schreibreihenfolge!).',
              items: [
                'FROM (Tabellen laden)',
                'WHERE (Einzelzeilen filtern)',
                'GROUP BY (Gruppen bilden)',
                'HAVING (Gruppen filtern)',
                'SELECT (Spalten & Aliase berechnen)',
                'ORDER BY (Ergebnis sortieren)',
              ],
              hints: ['Denk an F-W-G-H-S-O: `SELECT` kommt erst *nach* `GROUP BY` und `HAVING`!'],
            },
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: 'Umsatz je Stadt',
              task: 'Berechne für alle bezahlten Bestellungen (`status = \'bezahlt\'`) `stadt` und `SUM(betrag)` (Alias `umsatz`), gruppiert nach `stadt` und absteigend sortiert nach `umsatz`.',
              starter: "SELECT stadt, SUM(betrag) AS umsatz\nFROM bestellungen\n-- WHERE, GROUP BY und ORDER BY ergänzen\n",
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: ['Filtere zuerst mit `WHERE status = \'bezahlt\'`, gruppiere mit `GROUP BY stadt` und sortiere mit `ORDER BY umsatz DESC;`.'],
              solution: "SELECT stadt, SUM(betrag) AS umsatz FROM bestellungen WHERE status = 'bezahlt' GROUP BY stadt ORDER BY umsatz DESC;",
            },
            makeLabelTask(
              'Beschrifte die Stationen der logischen SQL-Ausführungsreihenfolge.',
              sqlExecOrderDiagram,
              [0, 1, 2, 3, 4, 5],
              ['Merksatz F-W-G-H-S-O: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.'],
              'Wer diese 6 Schritte verinnerlicht, versteht sofort, warum `WHERE` keine Aggregate kennt und `ORDER BY` auf `SELECT`-Aliase zugreifen darf.',
            ),
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Finde den schweren Gruppierungs-Fehler in dieser Standard-SQL-Abfrage.',
              steps: [
                'SELECT stadt, kunde, SUM(betrag) AS umsatz',
                'FROM bestellungen',
                "WHERE status = 'bezahlt'",
                'GROUP BY stadt;',
              ],
              errorIndex: 0,
              fixes: [
                '`kunde` steht im `SELECT`, aber weder in `GROUP BY` noch in einer Aggregatfunktion – entweder `kunde` entfernen oder `GROUP BY stadt, kunde` schreiben!',
                '`SUM(betrag)` darf nicht zusammen mit `WHERE` verwendet werden.',
                '`GROUP BY stadt` muss vor `WHERE` stehen.',
              ],
              correctFix: 0,
              hints: ['Welche Spalte im `SELECT` ist weder gruppiert noch aggregiert?'],
              explain: 'Pro Stadt gibt es mehrere verschiedene Kunden – SQL kann ohne `GROUP BY stadt, kunde` nicht eindeutig entscheiden, welcher Kundenname ausgegeben werden soll.',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Kategorie-Ranking',
              task: 'Gib für alle bezahlten Bestellungen (`status = \'bezahlt\'`) pro `kategorie` genau `kategorie`, `COUNT(*)` (Anzahl) und `SUM(betrag)` (Gesamtumsatz) aus – sortiert nach Gesamtumsatz absteigend (`DESC`).',
              starter: '-- Kategorie, Anzahl und Umsatz (nur bezahlt), Umsatz DESC\n',
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'Nutze `SELECT kategorie, COUNT(*) AS anzahl, SUM(betrag) AS umsatz`.',
                'Kombiniere `WHERE status = \'bezahlt\'`, `GROUP BY kategorie` und `ORDER BY umsatz DESC;`.',
              ],
              solution: "SELECT kategorie, COUNT(*) AS anzahl, SUM(betrag) AS umsatz FROM bestellungen WHERE status = 'bezahlt' GROUP BY kategorie ORDER BY umsatz DESC;",
            },
          ],
        }),
      },

      /* ---------- Lektion 7 ---------- */
      {
        id: 'ssql-l7',
        title: 'Gruppen filtern mit HAVING vs. Zeilen filtern mit WHERE',
        goal: 'Sicher unterscheiden, welche Bedingungen vor GROUP BY in WHERE und welche nach GROUP BY in HAVING gehören, und beide in einer Abfrage kombinieren.',
        set: makeSet('ssql-l7-set', now, {
          kind: 'java',
          topic: 'HAVING vs. WHERE',
          intro: '„Gib mir nur Städte mit mindestens 300 € Gesamtumsatz!“ – Warum `WHERE SUM(betrag) >= 300` abstürzt und `HAVING` die Lösung ist.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'VIP-Kunden & Top-Kategorien herausfiltern',
            role: 'SQL-Fehlerermittler:in',
            setting: 'Ein Report über Stammkunden (`COUNT(*) >= 2`) bricht mit „misuse of aggregate: COUNT()“ ab. Du klärst den Unterschied zwischen Zeilen-Filter und Gruppen-Filter endgültig.',
            goal: '`WHERE` und `HAVING` sauber trennen und in produktiven Auswertungen kombinieren.',
          },
          glossary: [
            { term: 'HAVING', def: 'Filtert die durch `GROUP BY` entstandenen Gruppen anhand von Aggregat-Bedingungen (z. B. `HAVING COUNT(*) >= 2`).' },
            { term: 'Vor-Filter (WHERE)', def: 'Filtert einzelne Tabellenzeilen *bevor* Gruppen gebildet und Summen berechnet werden.' },
            { term: 'Nach-Filter (HAVING)', def: 'Filtert fertige Gruppen *nachdem* `GROUP BY` und die Aggregate ausgewertet wurden.' },
          ],
          hook: {
            title: 'Erst tippen: Warum verbietet SQL `WHERE SUM(betrag) > 300`?',
            text: 'Du willst nur Städte mit mehr als 300 € Gesamtumsatz sehen und schreibst `WHERE SUM(betrag) > 300`. SQL antwortet mit einem harten Fehler (*„misuse of aggregate“*). Warum?',
            analogy: 'Du kannst nicht schon beim Sortieren einzelner Äpfel prüfen, ob die fertige Kiste mehr als 5 kg wiegt – erst die Kiste packen (`GROUP BY`), dann die Kiste wiegen (`HAVING`)!',
            check: {
              type: 'choice',
              q: 'Warum darf in `WHERE` keine Aggregatfunktion wie `SUM(betrag)` stehen?',
              options: [
                'Weil `WHERE` logisch **vor** `GROUP BY` läuft – zu diesem Zeitpunkt gibt es noch gar keine Gruppen-Summen!',
                'Weil `SUM()` nur in PostgreSQL existiert',
                'Weil `WHERE` nur auf Textspalten funktioniert',
              ],
              correct: 0,
              why: '`WHERE` prüft jede einzelne Zeile *vor* dem Gruppieren. Erst *nach* `GROUP BY` existieren Gruppensummen, die `HAVING` prüfen kann.',
            },
          },
          bites: [
            {
              title: 'WHERE = Zeilen-Sieb · HAVING = Gruppen-Sieb',
              text: 'Stell dir zwei Siebe hintereinander vor:\n1. **`WHERE`** steht **vor** `GROUP BY` und prüft Eigenschaften einer **einzelnen Zeile** (z. B. `status = \'bezahlt\'`, `datum >= \'2025-02-01\'`, `betrag > 20`).\n2. **`HAVING`** steht **nach** `GROUP BY` und prüft Eigenschaften einer **ganzen Gruppe** (z. B. `COUNT(*) >= 2`, `SUM(betrag) >= 200`, `AVG(betrag) > 100`).',
              figure: 0,
              takeaway: 'Einzelne Zeile prüfen → `WHERE` (vor `GROUP BY`). Gruppenergebnis (`COUNT`/`SUM`/`AVG`) prüfen → `HAVING` (nach `GROUP BY`).',
              check: {
                type: 'choice',
                q: 'Welche Klausel nutzt du für die Bedingung „nur Kunden mit mindestens 2 Bestellungen“?',
                options: ['WHERE COUNT(*) >= 2', 'HAVING COUNT(*) >= 2', 'ORDER BY COUNT(*) >= 2'],
                correct: 1,
                why: '`COUNT(*) >= 2` ist eine Gruppenbedingung – sie gehört zwingend in `HAVING` nach `GROUP BY`.',
              },
            },
            {
              title: 'WHERE und HAVING im perfekten Zusammenspiel',
              text: 'In echten Auswertungen kombinierst du **beide** Klauseln fast immer:\n```sql\nSELECT kunde, COUNT(*) AS bestellungen, SUM(betrag) AS umsatz\nFROM bestellungen\nWHERE status = \'bezahlt\'\nGROUP BY kunde\nHAVING SUM(betrag) >= 200;\n```\nErst wirft `WHERE` stornierte und offene Bestellungen raus, dann summiert `GROUP BY kunde`, und am Schluss behält `HAVING` nur echte 200-Euro-Kunden!',
              analogy: 'Erst faule Äpfel aussortieren (`WHERE`), dann Kisten packen (`GROUP BY`), dann nur volle Kisten über 5 kg verschicken (`HAVING`).',
              takeaway: 'Erst `WHERE`, dann `GROUP BY`, dann `HAVING` – jedes Sieb an seinem Platz!',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Eine SQL-Abfrage darf `WHERE` und `HAVING` problemlos gleichzeitig enthalten.',
                answer: true,
                why: 'Genau! `WHERE` filtert zuerst ungeeignete Einzelzeilen aus, `HAVING` filtert danach die gebildeten Gruppen.',
              },
            },
            {
              title: 'Performance-Falle: Nicht-Aggregate gehören in WHERE, nicht in HAVING!',
              text: 'Manche Datenbanken erlauben technisch auch `GROUP BY stadt HAVING stadt != \'Berlin\'`. Das ist aber **schlechter Stil und langsam**, weil die Datenbank zuerst alle Berlin-Zeilen mühsam gruppiert und summiert – nur um die Gruppe am Ende wegzuwerfen! Alles, was sich schon an der Einzelzeile entscheiden lässt (`stadt != \'Berlin\'`, `status = \'bezahlt\'`), gehört **immer in `WHERE`**.',
              pitfall: 'In `HAVING` gehören nur Bedingungen auf Aggregaten (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) – Zeilenfilter immer nach vorn ins `WHERE` ziehen!',
              takeaway: 'Faustregel: Steht ein Aggregat (`COUNT`, `SUM`, …) in der Bedingung? → `HAVING`. Sonst → `WHERE`!',
              check: {
                type: 'choice',
                q: 'Wohin gehört `status = \'bezahlt\'` und wohin gehört `AVG(betrag) > 100`?',
                options: [
                  'Beide in `WHERE`',
                  '`status = \'bezahlt\'` in `WHERE`, `AVG(betrag) > 100` in `HAVING`',
                  '`status = \'bezahlt\'` in `HAVING`, `AVG(betrag) > 100` in `WHERE`',
                ],
                correct: 1,
                why: '`status` ist eine Einzelzeilen-Spalte (`WHERE`), `AVG(betrag)` ein Gruppen-Aggregat (`HAVING`).',
              },
            },
          ],
          figures: [
            {
              caption: 'Der direkte Vergleich: Wann greift `WHERE`, wann greift `HAVING`?',
              diagram: {
                type: 'compare',
                title: 'WHERE vs. HAVING',
                columns: [
                  {
                    title: 'WHERE (vor GROUP BY)',
                    items: [
                      'Filtert einzelne Tabellenzeilen',
                      'Keine Aggregate (SUM/COUNT) erlaubt',
                      "Beispiel: WHERE status = 'bezahlt'",
                    ],
                  },
                  {
                    title: 'HAVING (nach GROUP BY)',
                    items: [
                      'Filtert fertige Gruppen',
                      'Arbeitet mit COUNT, SUM, AVG, MIN, MAX',
                      'Beispiel: HAVING SUM(betrag) >= 200',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Alle Städte finden, die mindestens `3` bezahlte Bestellungen hatten – inklusive Bestellanzahl.',
            steps: [
              'Einzelzeilen vorab auf bezahlt einschränken: `WHERE status = \'bezahlt\'`',
              'Nach `stadt` gruppieren: `GROUP BY stadt`',
              'Nur Gruppen mit mindestens 3 Zeilen behalten: `HAVING COUNT(*) >= 3`',
              'Alphabetisch nach `stadt` sortieren.',
            ],
            code: "SELECT stadt, COUNT(*) AS anzahl\nFROM bestellungen\nWHERE status = 'bezahlt'\nGROUP BY stadt\nHAVING COUNT(*) >= 3\nORDER BY stadt ASC;",
            answer: 'Wien (3) und Zürich (3); Berlin (nur 2 bezahlte Bestellungen) wird von `HAVING` ausgefiltert.',
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'kunden_bestellungen',
              mode: 'group',
              ask: 'Aktiviere im SQL-Labor `WHERE` und `GROUP BY` gemeinsam: Vergleiche, wie `WHERE` die Zeilen *vor* den Gruppen-Karten reduziert!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Filterbedingung der richtigen Klausel zu: `WHERE` oder `HAVING`?',
              groups: ['WHERE (Einzelzeile)', 'HAVING (Gruppe)'],
              items: [
                { text: "status = 'bezahlt'", group: 0 },
                { text: 'SUM(betrag) >= 300', group: 1 },
                { text: 'COUNT(*) >= 2', group: 1 },
                { text: "datum >= '2025-02-01'", group: 0 },
                { text: 'AVG(betrag) > 100', group: 1 },
                { text: 'rabatt IS NOT NULL', group: 0 },
              ],
              hints: ['Steht eine Aggregatfunktion (`COUNT`, `SUM`, `AVG`) in der Bedingung? Dann `HAVING`!'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Warum lehnt SQLite diese Umsatz-Abfrage mit „misuse of aggregate: SUM()“ ab?',
              steps: [
                'SELECT stadt, SUM(betrag) AS umsatz',
                'FROM bestellungen',
                "WHERE status = 'bezahlt' AND SUM(betrag) > 200",
                'GROUP BY stadt;',
              ],
              errorIndex: 2,
              fixes: [
                '`SUM(betrag) > 200` darf nicht in `WHERE` stehen – es gehört nach `GROUP BY stadt` in eine `HAVING`-Klausel!',
                '`SUM(betrag)` braucht immer `DISTINCT`.',
                'In `WHERE` darf kein `AND` vorkommen.',
              ],
              correctFix: 0,
              hints: ['Wann existiert `SUM(betrag)` erst: vor oder nach `GROUP BY`?'],
              explain: 'Korrekt: `WHERE status = \'bezahlt\' GROUP BY stadt HAVING SUM(betrag) > 200;`.',
            },
            {
              type: 'code',
              lang: 'sql',
              afterBite: 1,
              level: 2,
              title: 'Stammkunden mit mindestens 2 bezahlten Bestellungen',
              task: 'Gib `kunde` und `COUNT(*)` (Anzahl) aus `bestellungen` für alle Kunden zurück, die mindestens `2` **bezahlte** Bestellungen (`status = \'bezahlt\'`) haben – sortiert nach `kunde` aufsteigend.',
              starter: "SELECT kunde, COUNT(*) AS anzahl\nFROM bestellungen\n-- WHERE, GROUP BY, HAVING, ORDER BY\n",
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'Erst `WHERE status = \'bezahlt\'`, dann `GROUP BY kunde`.',
                'Danach `HAVING COUNT(*) >= 2 ORDER BY kunde ASC;`.',
              ],
              solution: "SELECT kunde, COUNT(*) AS anzahl FROM bestellungen WHERE status = 'bezahlt' GROUP BY kunde HAVING COUNT(*) >= 2 ORDER BY kunde ASC;",
            },
            {
              type: 'cloze',
              level: 2,
              prompt: 'Vervollständige die kombinierte Filter- & Gruppen-Abfrage.',
              text: "SELECT kategorie, SUM(betrag) FROM bestellungen {{1}} status = 'bezahlt' {{2}} BY kategorie {{3}} SUM(betrag) >= 150;",
              gaps: [['WHERE'], ['GROUP'], ['HAVING']],
              distractors: ['ORDER', 'LIMIT'],
              hints: ['Einzelzeilen (`WHERE`) → Gruppen bilden (`GROUP BY`) → Gruppen filtern (`HAVING`).'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Umsatzstarke Kategorien',
              task: 'Finde alle Produktkategorien (`kategorie`) samt ihrem Gesamtumsatz `SUM(betrag)` aus `bestellungen`, bei denen der Gesamtumsatz aller **bezahlten** Bestellungen mindestens `150` beträgt (`>= 150`), sortiert nach Gesamtumsatz absteigend (`DESC`).',
              starter: '-- Kategorien mit bezahltem Gesamtumsatz >= 150\n',
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'Starte mit `SELECT kategorie, SUM(betrag) AS umsatz FROM bestellungen WHERE status = \'bezahlt\'`.',
                'Ergänze `GROUP BY kategorie HAVING SUM(betrag) >= 150 ORDER BY umsatz DESC;`.',
              ],
              solution: "SELECT kategorie, SUM(betrag) AS umsatz FROM bestellungen WHERE status = 'bezahlt' GROUP BY kategorie HAVING SUM(betrag) >= 150 ORDER BY umsatz DESC;",
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'ssql-l8',
        title: 'Berechnete Spalten, CASE WHEN ... THEN ... END, COALESCE & Text-/Datumsfunktionen',
        goal: 'Direkt in SQL rechnen, NULL-Werte mit COALESCE abfangen, Kategorien mit CASE WHEN bilden sowie Texte und ISO-Daten sauber transformieren.',
        set: makeSet('ssql-l8-set', now, {
          kind: 'java',
          topic: 'Ausdrücke, CASE WHEN, COALESCE & Funktionen',
          intro: 'SQL kann weit mehr als rohe Spalten ausgeben: Mit `COALESCE`, `CASE WHEN` und eingebauten Funktionen baust du fertige Kennzahlen direkt in der Abfrage.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Netto-Abrechnung & Bestellgrößen-Ampel',
            role: 'BI-Entwickler:in',
            setting: 'Das Controlling braucht für jede Bestellung den echten Zahlbetrag (`betrag - rabatt`), eine Größenklasse (`Klein` / `Mittel` / `Gross`) und eine Monatsauswertung aus dem Datumsfeld.',
            goal: 'Arithmetik mit `COALESCE` vor `NULL` schützen, mit `CASE WHEN` klassifizieren und Text-/Datumsfunktionen sicher einsetzen.',
          },
          glossary: [
            { term: 'COALESCE(a, b, ...)', def: 'Gibt das erste Argument zurück, das nicht `NULL` ist – ideal als Ersatzwert (`COALESCE(rabatt, 0)`).' },
            { term: 'CASE WHEN ... THEN ... ELSE ... END', def: 'SQLs `if/elif/else`-Ausdruck: Prüft Bedingungen von oben nach unten und liefert den ersten passenden Wert.' },
            { term: 'SQLite-String-Verkettung (`||`)', def: 'Verbindet zwei Texte zu einem String, z. B. `kunde || \' (\' || stadt || \')\'`.' },
            { term: 'strftime(format, datum)', def: 'Extrahiert in SQLite Bestandteile aus ISO-Daten (`YYYY-MM-DD`), z. B. `strftime(\'%Y-%m\', datum)` für den Monat.' },
          ],
          hook: {
            title: 'Erst tippen: Was ergibt `45.0 - NULL` in SQL?',
            text: 'Ben hat für `45.0 €` bestellt und keinen Rabatt bekommen (`rabatt` ist `NULL`). Du rechnest:\n```sql\nSELECT betrag - rabatt AS endbetrag FROM bestellungen;\n```\nWas steht für Ben in `endbetrag`?',
            analogy: 'Wenn du `45 €` minus „einen unbekannten Betrag“ rechnest, bleibt das Ergebnis selbst unbekannt (`NULL`)!',
            check: {
              type: 'choice',
              q: 'Was liefert `45.0 - NULL` in SQL?',
              options: ['45.0', '0.0', 'NULL'],
              correct: 2,
              why: '`NULL` ist ansteckend! Jede Rechenoperation mit `NULL` ergibt wieder `NULL` – erst `betrag - COALESCE(rabatt, 0)` liefert `45.0`!',
            },
          },
          bites: [
            {
              title: 'Rechnen in SELECT & die Rettung durch COALESCE',
              text: 'Du darfst in `SELECT` direkt rechnen (`preis * 1.19 AS brutto`, `ROUND(betrag * 0.9, 2)`). Aber Vorsicht: Sobald ein Operand `NULL` ist, frisst `NULL` das gesamte Ergebnis (`45 - NULL` → `NULL`)! Die Lösung heißt **`COALESCE(wert, ersatz)`**: Sie liefert den ersten Nicht-`NULL`-Wert in ihrer Argumentliste. Mit `betrag - COALESCE(rabatt, 0)` wird jeder fehlende Rabatt sauber zu `0`!',
              analogy: '`COALESCE` ist ein Fallschirm: Solange ein echter Wert da ist, bleibt er zu; bei `NULL` öffnet sich sofort der Ersatzwert.',
              takeaway: '`NULL` + Zahl = `NULL`! Schütze Rechnungen auf optionalen Spalten immer mit `COALESCE(spalte, 0)`.',
              pitfall: 'Auch bei Textverkettungen (`vorname || \' \' || mittelname`) macht ein einziges `NULL` den ganzen String zu `NULL` – auch dort hilft `COALESCE(mittelname, \'\')`!',
              check: {
                type: 'gap',
                prompt: 'Welche Funktion ersetzt `NULL` standardkonform durch `0`: `betrag - ___(rabatt, 0)`?',
                answer: ['COALESCE'],
                options: ['COALESCE', 'ISNULL', 'DEFAULT', 'REPLACE'],
                why: '`COALESCE` ist ANSI-SQL-Standard und funktioniert identisch in SQLite, PostgreSQL, MySQL und SQL Server.',
              },
            },
            {
              title: 'Fallunterscheidungen mit CASE WHEN ... THEN ... ELSE ... END',
              text: 'Mit **`CASE`** baust du ein `if / elif / else` direkt in SQL ein:\n```sql\nCASE\n  WHEN betrag >= 200 THEN \'Gross\'\n  WHEN betrag >= 50  THEN \'Mittel\'\n  ELSE \'Klein\'\nEND AS klasse\n```\nSQL prüft die `WHEN`-Zweige streng **von oben nach unten** und stoppt beim **ersten** Treffer. Vergiss niemals das abschließende **`END`** (und ohne `ELSE` liefert ein nicht getroffener Fall automatisch `NULL`).',
              figure: 0,
              takeaway: '`CASE WHEN ... THEN ... ELSE ... END` wertet von oben nach unten aus – erster Treffer gewinnt!',
              pitfall: 'Prüfe Schwellenwerte immer geordnet (z. B. erst `>= 200`, dann `>= 50`) – sonst fängt `>= 50` auch alle 300-Euro-Bestellungen ab!',
              check: {
                type: 'choice',
                q: 'Was liefert ein `CASE`-Ausdruck ohne `ELSE`-Zweig, wenn keine der `WHEN`-Bedingungen zutrifft?',
                options: ['0', 'Einen leeren Text ""', 'NULL'],
                correct: 2,
                why: 'Ohne `ELSE` gibt `CASE` automatisch `NULL` zurück – deshalb lohnt sich fast immer ein expliziter `ELSE`-Auffangzweig.',
              },
            },
            {
              title: 'Text- & Datumsfunktionen in SQL (SQLite-Praxis)',
              text: 'Für saubere Reports brauchst du eine Handvoll Standard-Funktionen:\n- **Text:** `UPPER(s)` / `LOWER(s)` (Groß-/Kleinschreibung), `LENGTH(s)` (Zeichenlänge), `TRIM(s)` (Rand-Leerzeichen weg), `SUBSTR(s, start, laenge)` (Ausschnitt ab Position 1!), Verkettung mit `||` (z. B. `kunde || \' - \' || stadt`).\n- **Zahlen:** `ROUND(x, 2)` rundet auf 2 Nachkommastellen.\n- **ISO-Datum (`YYYY-MM-DD`):** Lässt sich direkt alphabetisch sortieren und filtern (`datum >= \'2025-02-01\'`); mit `strftime(\'%Y-%m\', datum)` oder `SUBSTR(datum, 1, 7)` extrahierst du den Monat (`\'2025-02\'`) zum Gruppieren!',
              takeaway: 'ISO-Daten (`YYYY-MM-DD`) sortieren automatisch chronologisch; `strftime(\'%Y-%m\', datum)` oder `SUBSTR(datum, 1, 7)` liefert den Monat.',
              pitfall: 'In SQL startet `SUBSTR(text, 1, 4)` bei Position **`1`** (nicht bei `0` wie in Python/JavaScript)!',
              check: {
                type: 'choice',
                q: 'Was liefert `SUBSTR(\'2025-03-19\', 1, 7)` in SQLite?',
                options: ["'2025-03'", "'2025-0'", "'025-03-'"],
                correct: 0,
                why: 'Position 1 ist `\'2\'`, und 7 Zeichen ab Position 1 ergeben genau `\'2025-03\'`!',
              },
            },
          ],
          figures: [
            {
              caption: '`CASE WHEN` prüft jede Zeile wie einen Entscheidungsbaum von oben nach unten.',
              diagram: {
                type: 'decision',
                title: 'CASE WHEN Bestellklasse',
                question: 'betrag >= 200?',
                yes: "THEN 'Gross'",
                no: { question: 'betrag >= 50?', yes: "THEN 'Mittel'", no: "ELSE 'Klein'" },
              },
            },
          ],
          example: {
            problem: 'Für alle bezahlten Bestellungen den Monat (`YYYY-MM`) und den echten Netto-Umsatz (`SUM(betrag - COALESCE(rabatt, 0))`) pro Monat berechnen.',
            steps: [
              'Monat aus dem ISO-Datum extrahieren: `SUBSTR(datum, 1, 7) AS monat` (oder `strftime(\'%Y-%m\', datum)`).',
              'Fehlende Rabatte vor dem Abziehen absichern: `SUM(betrag - COALESCE(rabatt, 0)) AS netto`.',
              'Auf `status = \'bezahlt\'` filtern, nach `monat` gruppieren und chronologisch sortieren.',
            ],
            code: "SELECT SUBSTR(datum, 1, 7) AS monat,\n       SUM(betrag - COALESCE(rabatt, 0)) AS netto\nFROM bestellungen\nWHERE status = 'bezahlt'\nGROUP BY monat\nORDER BY monat ASC;",
            answer: '2025-01: 345.0 · 2025-02: 265.0 · 2025-03: 310.0 · 2025-04: 55.0.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: 'Netto-Zahlbetrag mit COALESCE',
              task: 'Gib für alle bezahlten Bestellungen (`status = \'bezahlt\'`) `id` und den berechneten Zahlbetrag `betrag - COALESCE(rabatt, 0)` (Alias `netto`) aus `bestellungen`, sortiert nach `id ASC`.',
              starter: "SELECT id, -- berechnete Spalte netto\nFROM bestellungen\nWHERE status = 'bezahlt'\nORDER BY id ASC;\n",
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: ['Nutze `betrag - COALESCE(rabatt, 0) AS netto`.'],
              solution: "SELECT id, betrag - COALESCE(rabatt, 0) AS netto FROM bestellungen WHERE status = 'bezahlt' ORDER BY id ASC;",
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Warum liefert dieser Netto-Report bei 4 bezahlten Bestellungen plötzlich `NULL` als Endbetrag?',
              steps: [
                'SELECT id, kunde, betrag - rabatt AS netto',
                'FROM bestellungen',
                "WHERE status = 'bezahlt';",
              ],
              errorIndex: 0,
              fixes: [
                'Wenn `rabatt` `NULL` ist, ergibt `betrag - rabatt` immer `NULL` – es muss `betrag - COALESCE(rabatt, 0)` heißen!',
                'In SQL darf man keine zwei Spalten voneinander subtrahieren.',
                'Der Alias `netto` überschreibt die Spalte `betrag`.',
              ],
              correctFix: 0,
              hints: ['Was passiert beim Rechnen mit `NULL`?'],
              explain: '`COALESCE(rabatt, 0)` verwandelt fehlende Rabatte sicher in `0`, sodass `betrag` erhalten bleibt.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Vervollständige den `CASE`-Ausdruck und die `NULL`-Absicherung.',
              text: "SELECT id, {{1}} WHEN betrag >= 200 {{2}} 'Gross' ELSE 'Standard' {{3}} AS klasse, {{4}}(rabatt, 0) AS rabatt_eff FROM bestellungen;",
              gaps: [['CASE'], ['THEN'], ['END'], ['COALESCE']],
              distractors: ['IF', 'SWITCH'],
              hints: ['`CASE WHEN ... THEN ... ELSE ... END` und `COALESCE(wert, ersatz)`.'],
            },
            {
              type: 'multi',
              afterBite: 2,
              level: 2,
              prompt: 'Welche Aussagen zu Ausdrücken und Funktionen in SQLite stimmen? (Wähle alle richtigen)',
              options: [
                '`COALESCE(NULL, NULL, 42)` liefert `42`.',
                'In `CASE WHEN` wird der erste zutreffende Zweig von oben nach unten gewählt.',
                '`SUBSTR(\'2025-03-19\', 1, 4)` liefert `\'2025\'` (Index startet bei 1).',
                '`100 - NULL` ergibt automatisch `100`.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Ist `NULL` ansteckend beim Rechnen?'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Bestell-Klassen zählen',
              task: 'Teile alle **bezahlten** Bestellungen (`status = \'bezahlt\'`) mit `CASE` in drei Klassen ein: `betrag >= 200` → `\'Gross\'`, `betrag >= 50` → `\'Mittel\'`, sonst `\'Klein\'` (Alias `klasse`). Gib `klasse` und `COUNT(*)` (Anzahl) gruppiert nach `klasse` und sortiert nach `klasse ASC` aus.',
              starter: "-- CASE WHEN + GROUP BY klasse\nSELECT\n  CASE\n    -- ...\n  END AS klasse,\n  COUNT(*) AS anzahl\nFROM bestellungen\n",
              schema: SCHEMA_VERKAUF,
              tests: [],
              hints: [
                'Schreibe `CASE WHEN betrag >= 200 THEN \'Gross\' WHEN betrag >= 50 THEN \'Mittel\' ELSE \'Klein\' END AS klasse`.',
                'Ergänze `WHERE status = \'bezahlt\' GROUP BY klasse ORDER BY klasse ASC;`.',
              ],
              solution:
                "SELECT CASE WHEN betrag >= 200 THEN 'Gross' WHEN betrag >= 50 THEN 'Mittel' ELSE 'Klein' END AS klasse, COUNT(*) AS anzahl FROM bestellungen WHERE status = 'bezahlt' GROUP BY klasse ORDER BY klasse ASC;",
            },
          ],
        }),
      },
    ],
    test: makeSet('ssql-st2-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 2: Aggregieren, Gruppieren & Ausdrücke',
      intro: '5 praxisnahe Prüfungsaufgaben zu Aggregaten, `GROUP BY`, `HAVING`, `COALESCE`, `CASE WHEN` und der logischen Ausführungsreihenfolge.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'sql',
          title: 'Netto-Umsatz pro Stadt mit HAVING',
          task: 'Berechne für alle bezahlten Bestellungen (`status = \'bezahlt\'`) pro `stadt` den Netto-Umsatz `SUM(betrag - COALESCE(rabatt, 0))` (Alias `netto`). Behalte nur Städte mit `netto >= 200` und sortiere nach `netto DESC`.',
          starter: "SELECT stadt, SUM(betrag - COALESCE(rabatt, 0)) AS netto\nFROM bestellungen\n",
          schema: SCHEMA_VERKAUF,
          tests: [],
          hints: ['Nutze `WHERE status = \'bezahlt\' GROUP BY stadt HAVING SUM(betrag - COALESCE(rabatt, 0)) >= 200 ORDER BY netto DESC;`.'],
          solution:
            "SELECT stadt, SUM(betrag - COALESCE(rabatt, 0)) AS netto FROM bestellungen WHERE status = 'bezahlt' GROUP BY stadt HAVING SUM(betrag - COALESCE(rabatt, 0)) >= 200 ORDER BY netto DESC;",
        },
        {
          type: 'code',
          lang: 'sql',
          title: 'Monats-Report mit Datumsfunktion',
          task: 'Gib für alle bezahlten Bestellungen den Monat (`SUBSTR(datum, 1, 7)` als `monat`) und `COUNT(*)` (Anzahl) aus, gruppiert nach `monat` und sortiert nach `monat ASC`.',
          starter: "SELECT SUBSTR(datum, 1, 7) AS monat, COUNT(*) AS anzahl\nFROM bestellungen\n",
          schema: SCHEMA_VERKAUF,
          tests: [],
          hints: ['Ergänze `WHERE status = \'bezahlt\' GROUP BY monat ORDER BY monat ASC;`.'],
          solution: "SELECT SUBSTR(datum, 1, 7) AS monat, COUNT(*) AS anzahl FROM bestellungen WHERE status = 'bezahlt' GROUP BY monat ORDER BY monat ASC;",
        },
        {
          type: 'order',
          prompt: 'Ordne diese 5 Schritte in die **logische Ausführungsreihenfolge** der SQL-Engine.',
          items: ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT'],
          hints: ['Merksatz: F-W-G-H-S.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Auswertung nach Kunden mit über 100 € Durchschnitt.',
          steps: [
            'SELECT kunde, AVG(betrag) AS schnitt',
            'FROM bestellungen',
            "WHERE status = 'bezahlt' AND AVG(betrag) > 100",
            'GROUP BY kunde;',
          ],
          errorIndex: 2,
          fixes: [
            '`AVG(betrag) > 100` ist ein Aggregat-Filter und muss nach `GROUP BY kunde` in `HAVING AVG(betrag) > 100` stehen!',
            '`AVG(betrag)` funktioniert nur mit `COUNT(*)`.',
            '`GROUP BY kunde` muss vor `FROM` stehen.',
          ],
          correctFix: 0,
          hints: ['Einzelzeilen in `WHERE`, Gruppen-Aggregate in `HAVING`!'],
        },
        {
          type: 'calc',
          problem: 'In einer Spalte stehen die vier Werte `10`, `20`, `NULL`, `30`. Welchen Wert liefert `AVG(spalte)`?',
          answer: { type: 'number', value: '20', tolerance: 0 },
          hints: ['`AVG` ignoriert `NULL`: `(10 + 20 + 30) / 3`.'],
          steps: ['Summe `60`, geteilt durch `3` Nicht-`NULL`-Werte = `20`.'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 2: Quartals-Umsatzreport für das Management',
      brief: 'Erstelle vier analytische SQL-Abfragen auf der Tabelle `bestellungen(id, kunde, stadt, kategorie, betrag, rabatt, datum, status)`, die dem Management sofort belastbare Quartalszahlen liefern.',
      steps: [
        'Abfrage 1 (Gesamt-KPIs): Anzahl bezahlter Bestellungen (`COUNT(*)`), Anzahl Bestellungen mit Rabatt (`COUNT(rabatt)`), Bruttoumsatz und Nettoumsatz (`SUM(betrag - COALESCE(rabatt, 0))`).',
        'Abfrage 2 (Top-Städte): Pro `stadt` die Anzahl bezahlter Bestellungen und den Nettoumsatz – nur Städte mit mindestens `2` bezahlten Bestellungen (`HAVING`), sortiert nach Nettoumsatz `DESC`.',
        'Abfrage 3 (Monatsverlauf): Gruppiere alle bezahlten Bestellungen nach Monat (`strftime(\'%Y-%m\', datum)` oder `SUBSTR(datum, 1, 7)`) mit Gesamtumsatz, chronologisch sortiert.',
        'Abfrage 4 (Preisklassen-Mix): Klassifiziere alle bezahlten Bestellungen per `CASE WHEN` in `Gross` (>= 200), `Mittel` (>= 50) und `Klein` (< 50) und zähle jede Klasse.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrekte Nutzung von COUNT(*), COUNT(rabatt) und COALESCE bei Netto-Berechnung', points: 3 },
        { criterion: 'Saubere Trennung von WHERE (status = bezahlt) und HAVING (Gruppenfilter)', points: 3 },
        { criterion: 'Korrekte Monats-Extraktion und chronologische Gruppierung/Sortierung', points: 2 },
        { criterion: 'Vollständiger, sauber geordneter CASE WHEN ... END Ausdruck mit GROUP BY', points: 2 },
      ],
      starter:
        '-- 1. Gesamt-KPIs (nur bezahlt)\nSELECT ...\n\n-- 2. Top-Städte (>= 2 bezahlte Bestellungen)\nSELECT ...\n\n-- 3. Monatsverlauf\nSELECT ...\n\n-- 4. Preisklassen-Mix mit CASE WHEN\nSELECT ...',
      solution:
        "-- 1. Gesamt-KPIs\nSELECT COUNT(*) AS anzahl, COUNT(rabatt) AS mit_rabatt, SUM(betrag) AS brutto, SUM(betrag - COALESCE(rabatt, 0)) AS netto FROM bestellungen WHERE status = 'bezahlt';\n\n-- 2. Top-Städte\nSELECT stadt, COUNT(*) AS anzahl, SUM(betrag - COALESCE(rabatt, 0)) AS netto FROM bestellungen WHERE status = 'bezahlt' GROUP BY stadt HAVING COUNT(*) >= 2 ORDER BY netto DESC;\n\n-- 3. Monatsverlauf\nSELECT strftime('%Y-%m', datum) AS monat, SUM(betrag) AS umsatz FROM bestellungen WHERE status = 'bezahlt' GROUP BY monat ORDER BY monat ASC;\n\n-- 4. Preisklassen-Mix\nSELECT CASE WHEN betrag >= 200 THEN 'Gross' WHEN betrag >= 50 THEN 'Mittel' ELSE 'Klein' END AS klasse, COUNT(*) AS anzahl FROM bestellungen WHERE status = 'bezahlt' GROUP BY klasse ORDER BY klasse ASC;",
    },
  };

  /* ==========================================================================
     STUFE 3: TABELLEN VERKNÜPFEN (JOINS & MENGEN) (`ssql-st3`)
     ========================================================================== */

  const s3: Stage = {
    id: 'ssql-st3',
    name: 'Stufe 3: Tabellen verknüpfen (JOINs & Mengen)',
    goal: 'Tabellen über Primär- und Fremdschlüssel mit INNER JOIN, LEFT JOIN (inkl. Anti-Join), Mehrfach-JOINs und SELF JOIN sicher kombinieren sowie Ergebnismengen mit UNION, UNION ALL, INTERSECT und EXCEPT verarbeiten.',
    sheet: `# SQL Stufe 3 – Spickzettel: JOINs & Mengenoperatoren

- **Primärschlüssel (PK) & Fremdschlüssel (FK):** Statt Kundendaten in jeder Bestellung zu wiederholen, speichert \`bestellungen\` nur \`kunde_id\` (FK) als Verweis auf \`kunden.kunde_id\` (PK) → **1:n-Beziehung** (1 Kunde, viele Bestellungen).
- **\`INNER JOIN\`:** Liefert nur Zeilenpaare, bei denen die \`ON\`-Bedingung auf **beiden Seiten** passt. Kunden ohne Bestellung fallen heraus.
  - \`SELECT k.name, b.best_id FROM kunden k INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id;\`
- **\`LEFT JOIN\` (und \`RIGHT\` / \`FULL OUTER\`):** Behält **alle** Zeilen der linken Tabelle; fehlt rechts ein Partner, füllt SQL die rechten Spalten mit \`NULL\`.
  - **Anti-Join (fehlende Zuordnungen finden!):** \`FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id WHERE b.best_id IS NULL;\`
  - **Achtung:** Ein \`WHERE\`-Filter auf eine Spalte der rechten Tabelle (z. B. \`WHERE b.menge > 1\`) verwirft alle \`NULL\`-Zeilen und zerstört den \`LEFT JOIN\` heimlich zu einem \`INNER JOIN\`! Rechte Filterbedingungen gehören bei \`LEFT JOIN\` in die \`ON\`-Klausel.
  - **Zählen nach \`LEFT JOIN\`:** \`COUNT(b.best_id)\` zählt echte Bestellungen (\`0\` für Kunden ohne Bestellung!), während \`COUNT(*)\` fälschlich \`1\` zählen würde!
- **Mehrfach-JOINs & \`SELF JOIN\`:**
  - Mehrere Tabellen verketten: \`FROM kunden k JOIN bestellungen b ON ... JOIN produkte p ON ...\`
  - **\`SELF JOIN\`:** Eine Tabelle wird mit sich selbst gejoint (z. B. Mitarbeiter → Vorgesetzter) — **unterschiedliche Tabellen-Aliase (\`m\` und \`c\`) sind Pflicht!**
- **Mengenoperatoren (vertikal kombinieren):**
  - Gleiche Spaltenanzahl & kompatible Datentypen erforderlich; \`ORDER BY\` steht **einmal ganz am Ende**.
  - \`UNION\` (vereinigt + entfernt Duplikate) vs. \`UNION ALL\` (schneller, behält alle Duplikate)
  - \`INTERSECT\` (nur Zeilen, die in **beiden** Abfragen vorkommen)
  - \`EXCEPT\` (Zeilen aus Abfrage 1, die in Abfrage 2 **nicht** vorkommen)`,
    lessons: [
      /* ---------- Lektion 9 ---------- */
      {
        id: 'ssql-l9',
        title: 'Primärschlüssel (PK), Fremdschlüssel (FK) & INNER JOIN',
        goal: 'Verstehen, warum Daten auf mehrere Tabellen verteilt werden, wie PK und FK sie verbinden und wie INNER JOIN zusammengehörige Zeilen wieder zusammenfügt.',
        set: makeSet('ssql-l9-set', now, {
          kind: 'java',
          topic: 'PK, FK & INNER JOIN',
          intro: 'Jetzt kommt das „Relational“ in relationale Datenbanken: Tabellen über Schlüssel verknüpfen statt Daten doppelt zu pflegen!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Bestellungen wieder mit Kundennamen verbinden',
            role: 'Datenbank-Entwickler:in im E-Commerce',
            setting: 'Aus Datenschutz- und Konsistenzgründen stehen Kundennamen in `kunden` und Aufträge getrennt in `bestellungen` (nur mit `kunde_id`). Für den Versandschein brauchst du beides in einer Abfrage.',
            goal: 'PK/FK-Beziehungen sicher lesen und erste `INNER JOIN`-Abfragen inkl. Tabellen-Aliassen schreiben.',
          },
          glossary: [
            { term: 'Fremdschlüssel (Foreign Key / FK)', def: 'Spalte in einer Tabelle (z. B. `bestellungen.kunde_id`), die auf den Primärschlüssel einer anderen Tabelle (`kunden.kunde_id`) verweist.' },
            { term: '1:n-Beziehung', def: 'Ein Datensatz links (1 Kunde) kann beliebig viele zugehörige Datensätze rechts (n Bestellungen) haben.' },
            { term: 'INNER JOIN', def: 'Verknüpft zwei Tabellen anhand der `ON`-Bedingung und liefert nur Zeilenpaare mit Treffer auf **beiden** Seiten.' },
            { term: 'Tabellen-Alias', def: 'Kurzname hinter einem Tabellennamen (`kunden k`, `bestellungen b`), um Spalten eindeutig zu qualifizieren (`k.name`, `b.datum`).' },
          ],
          hook: {
            title: 'Erst tippen: Warum speichern wir `stadt` nicht direkt in jeder Bestellzeile?',
            text: 'Anna bestellt 50-mal im Shop und zieht danach von Zürich nach Basel. Was passiert, wenn ihre Adresse in 50 Bestellzeilen kopiert wurde statt in einer eigenen `kunden`-Tabelle?',
            analogy: 'Wie eine Telefonliste im Büro: Wenn eine Nummer an 50 Zetteln klebt, vergisst man beim Umzug garantiert 7 Zettel – an genau einer Stelle geändert stimmt sie sofort überall!',
            check: {
              type: 'choice',
              q: 'Was verhindert die Aufteilung in `kunden` und `bestellungen` (verknüpft über `kunde_id`)?',
              options: [
                'Redundanz und Widersprüche (Update-Anomalien), weil jeder Kunde nur einmal gepflegt wird',
                'Dass Kunden mehr als einmal bestellen dürfen',
                'Dass man jemals `SELECT` benutzen muss',
              ],
              correct: 0,
              why: 'Durch die Trennung steht jeder Kunde genau einmal in `kunden`; `bestellungen` verweist nur per `kunde_id` (FK) darauf.',
            },
          },
          bites: [
            {
              title: 'Primärschlüssel (PK) trifft Fremdschlüssel (FK)',
              text: 'In `kunden` ist **`kunde_id`** der **Primärschlüssel (PK)** – jeder Kunde hat genau eine feste Nummer. In `bestellungen` taucht **`kunde_id`** als **Fremdschlüssel (FK)** wieder auf: Er zeigt auf genau den Kunden, der bestellt hat. So entsteht eine klassische **1:n-Beziehung**: Ein Kunde kann 0, 1 oder 100 Bestellungen haben, aber jede Bestellung gehört zu genau einem Kunden.',
              figure: 0,
              takeaway: 'PK identifiziert die eigene Zeile eindeutig; FK verweist auf den PK einer anderen Tabelle.',
              check: {
                type: 'choice',
                q: 'Darf derselbe Wert `kunde_id = 1` in der Tabelle `bestellungen` mehrfach vorkommen?',
                options: [
                  'Nein, `kunde_id` ist überall eindeutig',
                  'Ja! In `bestellungen` ist `kunde_id` ein Fremdschlüssel – Anna darf beliebig oft bestellen',
                  'Nur wenn der Betrag identisch ist',
                ],
                correct: 1,
                why: 'In `kunden` ist `kunde_id` einmalig (PK), in `bestellungen` dagegen ein Fremdschlüssel (FK) – beliebig viele Bestellungen desselben Kunden sind völlig normal!',
              },
            },
            {
              title: 'INNER JOIN: Nur passende Paare verbinden',
              text: 'Mit **`INNER JOIN`** (kurz auch nur `JOIN`) fügst du die beiden Tabellen anhand ihrer Schlüssel wieder zusammen:\n```sql\nSELECT k.name, b.best_id, b.datum\nFROM kunden k\nINNER JOIN bestellungen b\n  ON k.kunde_id = b.kunde_id;\n```\nJede Zeile aus `kunden` wird mit jeder Zeile aus `bestellungen` kombiniert, bei der `k.kunde_id = b.kunde_id` zutrifft. Kunden **ohne** Bestellung (wie Clara und Eva) haben keinen Partner und erscheinen im `INNER JOIN` **nicht**!',
              labIndex: 0,
              takeaway: '`INNER JOIN` = Schnittmenge: Nur Datensätze mit gültigem Partner auf beiden Seiten bleiben drin.',
              pitfall: 'Kommt ein Spaltenname (wie `kunde_id`) in **beiden** Tabellen vor, musst du ihn mit Tabellen-Alias qualifizieren (`k.kunde_id`), sonst meldet SQL *„ambiguous column name“*!',
              check: {
                type: 'tf',
                statement: 'Wenn Kunde 1 (Anna) genau 2 Bestellungen hat, erscheint Anna im Ergebnis von `kunden INNER JOIN bestellungen` genau 2-mal.',
                answer: true,
                why: 'Genau! Jede passende Bestellung erzeugt eine kombinierte Ergebniszeile mit Annas Kundendaten.',
              },
            },
            {
              title: 'Die Kreuzprodukt-Falle & JOIN + GROUP BY',
              text: 'Vergisst man die `ON`-Bedingung (oder nutzt versehentlich `CROSS JOIN`), kombiniert SQL **jede** Zeile links mit **jeder** Zeile rechts (`5 Kunden × 6 Bestellungen = 30` sinnlose Zeilen – ein **kartesisches Produkt**!). Und sobald der `INNER JOIN` steht, kannst du ihn direkt mit `WHERE`, `GROUP BY` und `ORDER BY` kombinieren – die Ausführungsreihenfolge beginnt nämlich mit `FROM + JOIN`!',
              takeaway: 'Nie ohne `ON`-Bedingung joinen! `FROM` + `JOIN` bilden gemeinsam Schritt 1 der SQL-Pipeline.',
              check: {
                type: 'choice',
                q: 'Was passiert, wenn du 100 Kunden mit 200 Bestellungen verbindest und die `ON`-Bedingung vergisst (Kreuzprodukt)?',
                options: ['0 Zeilen', '300 Zeilen', '20.000 Zeilen (100 × 200)'],
                correct: 2,
                why: 'Ohne `ON`-Bedingung wird jede linke Zeile mit jeder rechten Zeile gepaart: `100 × 200 = 20.000` Zeilen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Relationale Verknüpfung über Primär- und Fremdschlüssel (1:n-Beziehung).',
              diagram: {
                type: 'model',
                title: 'Schema-Beziehung (1:n)',
                nodes: ['kunden (PK: kunde_id)', 'bestellungen (FK: kunde_id, produkt_id)', 'produkte (PK: produkt_id)'],
                links: [
                  { from: 'kunden (PK: kunde_id)', to: 'bestellungen (FK: kunde_id, produkt_id)', label: '1 : n' },
                  { from: 'produkte (PK: produkt_id)', to: 'bestellungen (FK: kunde_id, produkt_id)', label: '1 : n' },
                ],
              },
            },
          ],
          example: {
            problem: 'Alle Bestellungen mit Kundenname, Bestell-ID und Bestellmenge ausgeben, sortiert nach `best_id`.',
            steps: [
              'Starttabelle mit kurzem Alias `k` angeben: `FROM kunden k`.',
              'Mit `bestellungen b` über den Schlüssel verknüpfen: `INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id`.',
              'Gewünschte Spalten aus beiden Tabellen wählen und nach `b.best_id ASC` sortieren.',
            ],
            code: 'SELECT k.name, b.best_id, b.menge\nFROM kunden k\nINNER JOIN bestellungen b\n  ON k.kunde_id = b.kunde_id\nORDER BY b.best_id ASC;',
            answer: 'Liefert alle 6 Bestellungen mit dem jeweiligen Kundennamen (Anna, Ben, David). Clara & Eva fehlen, da sie noch keine Bestellung haben.',
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'kunden_bestellungen',
              mode: 'join',
              ask: 'Stelle im SQL-Labor `INNER JOIN` ein und fahre über die Zeilen in `kunden`: Beobachte, welche Linien zu `bestellungen` leuchten und dass Clara (ohne Bestellung) herausfällt!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'connect',
              afterBite: 0,
              level: 1,
              prompt: 'Verbinde im E-Commerce-Schema die Tabellen korrekt über ihre Primär- und Fremdschlüssel (1:n-Richtung: von der 1-Seite zur n-Seite).',
              nodes: [
                { id: 'kunden', label: 'kunden (PK: kunde_id)', role: 'Stammdaten' },
                { id: 'produkte', label: 'produkte (PK: produkt_id)', role: 'Katalog' },
                { id: 'bestellungen', label: 'bestellungen (FK: kunde_id, produkt_id)', role: 'Bewegungsdaten' },
              ],
              edgeKinds: [
                { id: 'fk', label: '1 : n (PK → FK)', tone: 'primary' },
              ],
              expected: [
                { from: 'kunden', to: 'bestellungen', kind: 'fk' },
                { from: 'produkte', to: 'bestellungen', kind: 'fk' },
              ],
              hints: ['Sowohl `kunden` als auch `produkte` zeigen mit ihrem PK auf die Fremdschlüssel in `bestellungen`.'],
              explain: 'Ein Kunde kann viele Bestellungen aufgeben (`kunden → bestellungen`), und ein Produkt kann in vielen Bestellungen vorkommen (`produkte → bestellungen`).',
            },
            {
              type: 'code',
              lang: 'sql',
              afterBite: 1,
              level: 1,
              title: 'Erster INNER JOIN: Kunden & Bestellungen',
              task: 'Verknüpfe `kunden k` und `bestellungen b` per `INNER JOIN` über `kunde_id` und gib `k.name`, `b.best_id` und `b.datum` aus, sortiert nach `b.best_id ASC`.',
              starter: 'SELECT k.name, b.best_id, b.datum\nFROM kunden k\n-- INNER JOIN ergänzen\nORDER BY b.best_id ASC;\n',
              schema: SCHEMA_ECOM,
              tests: [],
              hints: ['Ergänze `INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id`.'],
              solution: 'SELECT k.name, b.best_id, b.datum FROM kunden k INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id ORDER BY b.best_id ASC;',
            },
            {
              type: 'cloze',
              level: 1,
              prompt: 'Ergänze die fehlenden JOIN-Schlüsselwörter und Tabellen-Aliase.',
              text: 'SELECT k.name, b.menge FROM kunden k {{1}} JOIN bestellungen b {{2}} k.kunde_id = {{3}}.kunde_id;',
              gaps: [['INNER'], ['ON'], ['b']],
              distractors: ['WHERE', 'BY', 'k'],
              hints: ['`INNER JOIN ... ON k.kunde_id = b.kunde_id`.'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Warum meldet SQLite bei dieser JOIN-Abfrage „ambiguous column name: kunde_id“?',
              steps: [
                'SELECT kunde_id, k.name, b.best_id',
                'FROM kunden k',
                'INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id;',
              ],
              errorIndex: 0,
              fixes: [
                'Die Spalte `kunde_id` existiert in **beiden** Tabellen – sie muss eindeutig als `k.kunde_id` (oder `b.kunde_id`) qualifiziert werden!',
                '`INNER JOIN` darf maximal 2 Spalten im `SELECT` haben.',
                'Tabellen-Aliase dürfen nicht aus einem einzelnen Buchstaben bestehen.',
              ],
              correctFix: 0,
              hints: ['In welchen Tabellen gibt es eine Spalte namens `kunde_id`?'],
              explain: 'Sobald zwei gejointe Tabellen denselben Spaltennamen besitzen, verlangt SQL ein Präfix (`k.kunde_id`).',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Bestellte Stückzahl pro Kunde',
              task: 'Verknüpfe `kunden k` und `bestellungen b` per `INNER JOIN` und gib für jeden aktiven Kunden `k.name` und `SUM(b.menge)` (Alias `gesamt_menge`) aus – gruppiert nach `k.name` und sortiert nach `gesamt_menge DESC, k.name ASC`.',
              starter: '-- INNER JOIN + GROUP BY für aktive Kunden\n',
              schema: SCHEMA_ECOM,
              tests: [],
              hints: [
                'Starte mit `SELECT k.name, SUM(b.menge) AS gesamt_menge FROM kunden k INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id`.',
                'Hänge `GROUP BY k.name ORDER BY gesamt_menge DESC, k.name ASC;` an.',
              ],
              solution:
                'SELECT k.name, SUM(b.menge) AS gesamt_menge FROM kunden k INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id GROUP BY k.name ORDER BY gesamt_menge DESC, k.name ASC;',
            },
          ],
        }),
      },

      /* ---------- Lektion 10 ---------- */
      {
        id: 'ssql-l10',
        title: 'LEFT JOIN (und RIGHT / FULL OUTER): Fehlende Zuordnungen finden (Anti-Join!)',
        goal: 'Alle Datensätze der linken Tabelle inkl. fehlender Partner erhalten, per Anti-Join (WHERE b.id IS NULL) Lücken aufdecken und die tückische WHERE-Falle beim LEFT JOIN vermeiden.',
        set: makeSet('ssql-l10-set', now, {
          kind: 'java',
          topic: 'LEFT JOIN, OUTER JOIN & Anti-Join',
          intro: 'Wer hat **noch nie** bestellt? Welches Produkt liegt wie Blei im Regal? Genau dafür ist `LEFT JOIN` dein mächtigstes Werkzeug!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Inaktive Kunden & Ladenhüter aufspüren',
            role: 'CRM-Datenanalyst:in',
            setting: 'Das Marketing möchte allen registrierten Kunden, die noch nie bestellt haben, einen Willkommensgutschein schicken – doch `INNER JOIN` verschluckt genau diese Kunden!',
            goal: '`LEFT JOIN`, den **Anti-Join** (`WHERE b.id IS NULL`) sowie `COUNT(b.id)` statt `COUNT(*)` meistern.',
          },
          glossary: [
            { term: 'LEFT JOIN (LEFT OUTER JOIN)', def: 'Behält **alle** Zeilen der linken Tabelle; findet sich rechts kein Partner, werden alle rechten Spalten mit `NULL` aufgefüllt.' },
            { term: 'Anti-Join', def: 'Muster `LEFT JOIN rechts ON ... WHERE rechts.pk IS NULL` – liefert ausschließlich linke Zeilen **ohne** Partner rechts.' },
            { term: 'RIGHT / FULL OUTER JOIN', def: '`RIGHT JOIN` behält alle rechten Zeilen (spiegelbildlich zu `LEFT JOIN`); `FULL OUTER JOIN` behält alle ungematchten Zeilen von **beiden** Seiten.' },
          ],
          hook: {
            title: 'Erst tippen: Was zeigt `COUNT(*)` nach einem `LEFT JOIN` für Clara (0 Bestellungen)?',
            text: 'Clara hat **0 Bestellungen**. Nach `kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id` steht sie trotzdem genau **1-mal** in der Ergebnistabelle (mit `b.best_id = NULL`). Was liefert `COUNT(*)` für Claras Gruppe?',
            analogy: 'Clara sitzt allein am Tisch mit einem leeren Teller (`NULL`). Wenn du die Stühle zählst (`COUNT(*)`), zählst du 1 Stuhl – nur wenn du die gefüllten Teller zählst (`COUNT(b.best_id)`), bekommst du ehrlich `0`!',
            check: {
              type: 'choice',
              q: 'Wie zählst du nach einem `LEFT JOIN` korrekt `0` Bestellungen für Clara?',
              options: ['COUNT(*)', 'COUNT(b.best_id)', 'COUNT(k.kunde_id)'],
              correct: 1,
              why: '`COUNT(*)` und `COUNT(k.kunde_id)` zählen auch Claras `NULL`-Zeile als `1`! Nur `COUNT(b.best_id)` ignoriert `NULL` und liefert ehrlich `0`!',
            },
          },
          bites: [
            {
              title: 'LEFT JOIN, RIGHT JOIN & FULL OUTER JOIN im Überblick',
              text: 'Ein **`LEFT JOIN`** (Langform: `LEFT OUTER JOIN`) hält jede einzelne Zeile der **linken** Tabelle fest. Gibt es rechts Treffer, werden sie angehängt; gibt es keinen Treffer, füllt SQL alle rechten Spalten mit **`NULL`** auf.\n- **`RIGHT JOIN`** macht exakt dasselbe spiegelbildlich für die rechte Tabelle (in der Praxis dreht man Tabellen fast immer um und schreibt lesbareres `LEFT JOIN`).\n- **`FULL OUTER JOIN`** behält alle ungematchten Zeilen von **beiden** Seiten (mit `NULL` auf der jeweils fehlenden Gegenseite).',
              figure: 0,
              labIndex: 0,
              takeaway: '`LEFT JOIN` = alles von links + Treffer von rechts (sonst `NULL`).',
              check: {
                type: 'choice',
                q: 'Welche Werte stehen bei einem `LEFT JOIN` in den Spalten der rechten Tabelle, wenn kein Partner gefunden wurde?',
                options: ['0 oder leerer String', 'NULL', 'Die Zeile wird komplett gelöscht'],
                correct: 1,
                why: 'Genau daran erkennst du fehlende Partner beim `LEFT JOIN`: Alle Spalten der rechten Tabelle sind `NULL`!',
              },
            },
            {
              title: 'Der Anti-Join: Fehlende Zuordnungen gezielt finden',
              text: 'Du willst **nur** die Kunden sehen, die noch **nie** bestellt haben? Kombiniere `LEFT JOIN` mit `WHERE b.best_id IS NULL`:\n```sql\nSELECT k.name, k.stadt\nFROM kunden k\nLEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id\nWHERE b.best_id IS NULL;\n```\nDieses Muster heißt **Anti-Join**: Erst holt `LEFT JOIN` alle Kunden herein (inkl. `NULL`-Zeilen für Nicht-Käufer), danach behält `WHERE b.best_id IS NULL` ausschließlich genau jene Kunden, die rechts keinen einzigen Treffer hatten!',
              analogy: 'Wie eine Anwesenheitsliste: Erst alle Eingeladenen links aufschreiben (`LEFT JOIN`), dann genau die Zeilen ohne Unterschrift rechts (`IS NULL`) markieren.',
              takeaway: 'Anti-Join = `LEFT JOIN rechts ON ... WHERE rechts.pk IS NULL` (findet Lücken & Ladenhüter!).',
              check: {
                type: 'gap',
                prompt: 'Wie ergänzt du den Anti-Join für Kunden ohne Bestellung: `FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id WHERE b.best_id ___ NULL;`?',
                answer: ['IS'],
                options: ['IS', '=', 'IS NOT', '!='],
                why: 'Kunden ohne Bestellung haben in `b.best_id` den Wert `NULL`, geprüft mit `IS NULL`.',
              },
            },
            {
              title: 'Die heimliche LEFT-JOIN-Falle im WHERE!',
              text: 'Schreibst du nach einem `LEFT JOIN` eine normale Bedingung auf eine **rechte** Spalte ins `WHERE` – z. B. `WHERE b.menge >= 2` – fliegen alle `NULL`-Zeilen (Clara & Eva) sofort raus, weil `NULL >= 2` `UNKNOWN` ergibt! Dein `LEFT JOIN` wurde **heimlich zum `INNER JOIN`**! Willst du alle Kunden behalten und nur Bestellungen mit `menge >= 2` anknüpfen, gehört diese Bedingung direkt in die **`ON`-Klausel**:\n`LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id AND b.menge >= 2`!',
              contrast: {
                myth: 'Bei `LEFT JOIN` ist es egal, ob `b.menge >= 2` in `ON` oder in `WHERE` steht.',
                reality: 'In `WHERE` löscht `b.menge >= 2` alle `NULL`-Zeilen der linken Tabelle und zerstört den `LEFT JOIN`! Nur in `ON` bleiben alle linken Zeilen erhalten.',
                why: 'In `ON` filterst du *vor* dem Auffüllen mit `NULL`; in `WHERE` filterst du *nach* dem Join und wirfst alle `NULL`-Zeilen weg.',
              },
              takeaway: 'Filter auf die rechte Tabelle bei `LEFT JOIN` gehören in `ON` – nur `IS NULL` (Anti-Join) gehört in `WHERE`!',
              check: {
                type: 'tf',
                statement: 'Bei `FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id WHERE b.menge >= 2` bleiben Kunden ohne Bestellungen im Ergebnis erhalten.',
                answer: false,
                why: 'Falsch! Für Kunden ohne Bestellungen ist `b.menge` `NULL`, und `NULL >= 2` ist `UNKNOWN` – sie werden durch `WHERE` gelöscht!',
              },
            },
          ],
          figures: [
            {
              caption: 'Mengenbild der wichtigsten JOIN-Arten auf zwei Tabellen A (links) und B (rechts).',
              diagram: {
                type: 'venn',
                title: 'INNER JOIN vs. LEFT JOIN vs. Anti-Join',
                sets: [
                  { label: 'Nur links (Anti-Join: B.id IS NULL)', items: ['Clara', 'Eva'] },
                  { label: 'Nur rechts (unmatched B)', items: ['—'] },
                ],
                shared: ['INNER JOIN: Anna, Ben, David', 'LEFT JOIN = Links + Schnittmenge'],
              },
            },
          ],
          example: {
            problem: 'Alle registrierten Kunden mit ihrer echten Bestellanzahl (inkl. `0` für Kunden ohne Bestellung!) anzeigen.',
            steps: [
              'Alle Kunden über `LEFT JOIN` behalten: `FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id`.',
              'Nach `k.name` gruppieren und zwingend **`COUNT(b.best_id)`** statt `COUNT(*)` zählen!',
              'Nach Bestellanzahl absteigend und Name aufsteigend sortieren.',
            ],
            code: 'SELECT k.name, COUNT(b.best_id) AS bestellungen\nFROM kunden k\nLEFT JOIN bestellungen b\n  ON k.kunde_id = b.kunde_id\nGROUP BY k.name\nORDER BY bestellungen DESC, k.name ASC;',
            answer: 'Anna (2), Ben (2), David (2), Clara (0), Eva (0) – niemand geht verloren!',
          },
          labs: [
            {
              type: 'sqlFlow',
              preset: 'kunden_bestellungen',
              mode: 'join',
              ask: 'Schalte im SQL-Labor direkt zwischen `INNER` und `LEFT` JOIN hin und her: Achte auf Clara (`kunde_id = 3`) und ihre `NULL`-Badges in den rechten Spalten!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: 'Alle Kunden inkl. fehlender Bestellungen',
              task: 'Gib per `LEFT JOIN` für **alle** Kunden aus `kunden k` die Spalten `k.name` und `b.best_id` aus `bestellungen b` zurück, sortiert nach `k.kunde_id ASC, b.best_id ASC`.',
              starter: 'SELECT k.name, b.best_id\nFROM kunden k\n-- LEFT JOIN ergänzen\nORDER BY k.kunde_id ASC, b.best_id ASC;\n',
              schema: SCHEMA_ECOM,
              tests: [],
              hints: ['Ergänze `LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id`.'],
              solution: 'SELECT k.name, b.best_id FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id ORDER BY k.kunde_id ASC, b.best_id ASC;',
            },
            {
              type: 'code',
              lang: 'sql',
              afterBite: 1,
              level: 2,
              title: 'Anti-Join: Wer hat noch nie bestellt?',
              task: 'Finde per Anti-Join (`LEFT JOIN ... WHERE ... IS NULL`) `k.name` und `k.stadt` aller Kunden aus `kunden k`, die noch **keine einzige Bestellung** in `bestellungen b` haben, sortiert nach `k.name ASC`.',
              starter: 'SELECT k.name, k.stadt\nFROM kunden k\n-- LEFT JOIN + WHERE ... IS NULL\n',
              schema: SCHEMA_ECOM,
              tests: [],
              hints: ['`LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id WHERE b.best_id IS NULL ORDER BY k.name ASC;`.'],
              solution: 'SELECT k.name, k.stadt FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id WHERE b.best_id IS NULL ORDER BY k.name ASC;',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Alle Kunden sollen angezeigt werden – zusammen mit ihren Bestellungen ab Februar 2025 (sonst NULL). Warum verschwinden Clara und Eva hier trotzdem?',
              steps: [
                'SELECT k.name, b.best_id, b.datum',
                'FROM kunden k',
                'LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id',
                "WHERE b.datum >= '2025-02-01';",
              ],
              errorIndex: 3,
              fixes: [
                '`WHERE b.datum >= \'2025-02-01\'` wirft alle `NULL`-Zeilen weg und zerstört den `LEFT JOIN` – die Bedingung muss mit `AND` in die `ON`-Klausel!',
                'Ein `LEFT JOIN` darf kein Datum vergleichen.',
                '`k.name` muss durch `b.kunde_id` ersetzt werden.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit `NULL >= \'2025-02-01\'` in `WHERE`?'],
              explain: 'In der `ON`-Klausel (`ON k.kunde_id = b.kunde_id AND b.datum >= \'2025-02-01\'`) bleiben auch Kunden ohne Februar-Bestellung erhalten!',
            },
            {
              type: 'classify',
              level: 2,
              prompt: 'Welcher JOIN-Typ löst welche Geschäftsfrage am saubersten?',
              groups: ['INNER JOIN', 'LEFT JOIN', 'Anti-Join (LEFT + IS NULL)'],
              items: [
                { text: 'Nur tatsächlich bezahlte Bestellungen mit zugehörigem Kundennamen', group: 0 },
                { text: 'Alle Produkte im Katalog inkl. ihrer bisherigen Verkaufszahl (auch 0)', group: 1 },
                { text: 'Ausschließlich Ladenhüter-Produkte, die noch nie gekauft wurden', group: 2 },
                { text: 'Ausschließlich registrierte Kunden ohne eine einzige Bestellung', group: 2 },
                { text: 'Alle Kunden mit ihren Bestellungen, auch wenn manche noch nichts gekauft haben', group: 1 },
              ],
              hints: ['Nur Treffer = INNER; alle links + evtl. NULL = LEFT; nur die ohne Treffer = Anti-Join.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Ehrliche Bestellanzahl aller Kunden (inkl. 0!)',
              task: 'Gib für **alle** 5 Kunden aus `kunden k` ihren `k.name` und die exakte Anzahl ihrer Bestellungen (`COUNT(b.best_id)` als `anzahl` – inklusive `0` für Clara & Eva!) zurück, sortiert nach `anzahl DESC, k.name ASC`.',
              starter: '-- Achtung: COUNT(b.best_id) statt COUNT(*)!\nSELECT k.name, \nFROM kunden k\n',
              schema: SCHEMA_ECOM,
              tests: [],
              hints: [
                'Nutze `LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id`.',
                'Zähle mit `COUNT(b.best_id) AS anzahl`, gruppiere nach `k.name` und sortiere `ORDER BY anzahl DESC, k.name ASC;`.',
              ],
              solution:
                'SELECT k.name, COUNT(b.best_id) AS anzahl FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id GROUP BY k.name ORDER BY anzahl DESC, k.name ASC;',
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'ssql-l11',
        title: 'Mehrfach-JOINs über 3+ Tabellen & SELF JOIN (z. B. Mitarbeiter → Vorgesetzte)',
        goal: 'Drei oder mehr Tabellen schrittweise verketten und hierarchische Daten innerhalb einer einzigen Tabelle per SELF JOIN mit zwei Aliassen auflösen.',
        set: makeSet('ssql-l11-set', now, {
          kind: 'java',
          topic: 'Mehrfach-JOINs & SELF JOIN',
          intro: 'In echten Datenbanken hängen oft 3, 4 oder 5 Tabellen zusammen – und manchmal zeigt eine Tabelle sogar auf sich selbst!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Kunden-Umsatz über 3 Tabellen & Organigramm auslesen',
            role: 'Senior SQL Developer',
            setting: 'Teil 1: Um den Euro-Umsatz pro Kunde zu berechnen, liegen Name in `kunden`, Menge in `bestellungen` und Preis in `produkte`. Teil 2: Die HR-Tabelle `mitarbeiter` speichert nur `chef_id` – du sollst den Namen der jeweiligen Führungskraft daneben ausgeben.',
            goal: '3-Tabellen-JOINs sauber verketten und einen `SELF JOIN` fehlerfrei mit zwei verschiedenen Aliassen aufbauen.',
          },
          glossary: [
            { term: 'Mehrfach-JOIN (Chained JOIN)', def: 'Verkettung mehrerer `JOIN`-Klauseln hintereinander: Das Zwischenergebnis der ersten Verknüpfung wird mit der nächsten Tabelle verbunden.' },
            { term: 'SELF JOIN', def: 'Eine Tabelle wird über eine Fremdschlüsselspalte (z. B. `chef_id`) mit einer zweiten Kopie **derselben** Tabelle verknüpft.' },
            { term: 'Hierarchische Daten', def: 'Baumstrukturen wie Organigramme, Kategoriebäume oder Antwort-Threads, oft gespeichert über `parent_id` / `chef_id`.' },
          ],
          hook: {
            title: 'Erst tippen: Wie verknüpfst du `kunden` mit `produkte`, wenn beide keine gemeinsame Spalte haben?',
            text: '`kunden` hat `kunde_id`. `produkte` hat `produkt_id`. Keine der beiden Tabellen enthält die ID der anderen! Wie berechnest du trotzdem, wie viel Euro Anna ausgegeben hat?',
            analogy: 'Wie eine Bahnreise von Zürich nach Rom mit Umstieg in Mailand: Du fährst über die Brückentabelle `bestellungen`, die beide Schlüssel kennt!',
            check: {
              type: 'choice',
              q: 'Welche Tabelle bildet die Brücke zwischen `kunden` und `produkte`?',
              options: [
                '`bestellungen` (enthält sowohl `kunde_id` als auch `produkt_id`)',
                'Man muss `kunden.kunde_id = produkte.produkt_id` setzen',
                'Das geht in SQL nicht mit einer Abfrage',
              ],
              correct: 0,
              why: '`bestellungen` verbindet Kunden und Produkte über beide Fremdschlüssel: `kunden → bestellungen → produkte`!',
            },
          },
          bites: [
            {
              title: 'Mehrfach-JOINs: Tabelle für Tabelle anketten',
              text: 'Ein JOIN erzeugt immer eine neue (virtuelle) Tabelle, an die du sofort die nächste Tabelle hängen kannst:\n```sql\nSELECT k.name, p.produkt, b.menge * p.preis AS position_eur\nFROM kunden k\nINNER JOIN bestellungen b ON k.kunde_id = b.kunde_id\nINNER JOIN produkte p     ON b.produkt_id = p.produkt_id;\n```\nArbeite immer mit klaren, kurzen Aliassen (`k`, `b`, `p`) und prüfe bei jedem Schritt: Welche Schlüssel verbinden die neue Tabelle mit dem bisherigen Ergebnis?',
              takeaway: '3-Tabellen-JOIN = Kette aus zwei `JOIN ... ON`-Schritten über die Verbindungstabelle (`k → b → p`).',
              pitfall: 'Achte bei einer Mischung aus `LEFT JOIN` und `INNER JOIN`: Ein späterer `INNER JOIN` auf eine Spalte aus dem vorherigen `LEFT JOIN` wirft dessen `NULL`-Zeilen wieder raus – ziehe den `LEFT JOIN` daher sauber durch!',
              check: {
                type: 'choice',
                q: 'Wie viele `JOIN`-Klauseln brauchst du mindestens, um **4** Tabellen miteinander zu verknüpfen?',
                options: ['2', '3', '4'],
                correct: 1,
                why: 'Die erste Tabelle steht hinter `FROM`, jede weitere kommt mit einem eigenen `JOIN` dazu → für `n` Tabellen immer `n - 1` JOINs (`4 - 1 = 3`).',
              },
            },
            {
              title: 'SELF JOIN: Eine Tabelle mit sich selbst verknüpfen',
              text: 'In `mitarbeiter(id, name, abteilung, chef_id)` verweist `chef_id` auf die Spalte `id` **derselben Tabelle**! Um neben jedem Namen den Namen des Vorgesetzten anzuzeigen, lädst du `mitarbeiter` logisch **zweimal** – einmal als Mitarbeiter `m` und einmal als Chef `c`:\n```sql\nSELECT m.name AS mitarbeiter, c.name AS vorgesetzter\nFROM mitarbeiter m\nLEFT JOIN mitarbeiter c ON m.chef_id = c.id;\n```',
              figure: 0,
              takeaway: 'Beim `SELF JOIN` sind **zwei verschiedene Tabellen-Aliase** (`m` und `c`) zwingend Pflicht!',
              pitfall: 'Wenn du beim `SELF JOIN` einen `INNER JOIN` statt `LEFT JOIN` nimmst, verschwindet die oberste Leitung (`Dr. Meyer`, `chef_id IS NULL`) komplett aus dem Organigramm!',
              check: {
                type: 'tf',
                statement: 'Bei einem `SELF JOIN` auf `mitarbeiter` muss man `LEFT JOIN` statt `INNER JOIN` wählen, damit auch die Geschäftsführung (`chef_id IS NULL`) im Ergebnis erscheint.',
                answer: true,
                why: 'Richtig! Da `Dr. Meyer` keinen Vorgesetzten hat (`chef_id IS NULL`), würde ein `INNER JOIN` sie herauswerfen.',
              },
            },
            {
              title: 'Kardinalität prüfen: Fan-Out-Fehler vermeiden',
              text: 'Wenn du 3 Tabellen verbindest und anschließend `SUM()` rechnest, prüfe immer kurz die **Zeilenanzahl**: Verknüpfst du aus Versehen zwei unabhängige 1:n-Tabellen gleichzeitig an dieselbe Haupttabelle (z. B. `kunden` mit `bestellungen` **und** `support_tickets`), vervielfachen sich Zeilen (z. B. 2 Bestellungen × 3 Tickets = 6 Zeilen) und `SUM(betrag)` wird **dreifach zu hoch**! In `kunden → bestellungen → produkte` passiert das *nicht*, weil jede Bestellung genau **1** Produkt hat (`n:1`).',
              takeaway: 'Vor jedem `SUM()` über mehrere JOINs kurz prüfen: Vervielfacht ein JOIN meine Zeilen ungewollt?',
              check: {
                type: 'choice',
                q: 'Warum bleibt die Zeilenanzahl stabil, wenn wir `bestellungen` (6 Zeilen) mit `produkte` über `b.produkt_id = p.produkt_id` (PK) joinen?',
                options: [
                  'Weil jede Bestellung auf genau **ein** Produkt (eindeutiger PK) zeigt – keine Zeile wird dupliziert',
                  'Weil `INNER JOIN` immer maximal 6 Zeilen ausgibt',
                  'Weil `produkte` keinen Preis enthält',
                ],
                correct: 0,
                why: 'Ein JOIN auf einen eindeutigen Primärschlüssel (`n:1`) erzeugt pro Zeile links höchstens eine Ergebniszeile – kein Fan-Out!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Tabelle `mitarbeiter` speichert ein Organigramm über `chef_id` → aufgelöst per `SELF JOIN`.',
              diagram: {
                type: 'hierarchy',
                title: 'Organigramm (mitarbeiter.chef_id → id)',
                root: '1: Dr. Meyer (chef_id: NULL)',
                children: [
                  { label: '2: Lena (Daten · chef_id: 1)', children: ['4: Mia (chef_id: 2)', '5: Jonas (chef_id: 2)'] },
                  { label: '3: Tom (Backend · chef_id: 1)', children: ['6: Sara (chef_id: 3)'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Alle Bestellungen mit Kundenname, Produktname und Positionswert (`b.menge * p.preis`) ausgeben.',
            steps: [
              'Starte bei `kunden k`, hänge `bestellungen b` an (`ON k.kunde_id = b.kunde_id`).',
              'Hänge `produkte p` an (`ON b.produkt_id = p.produkt_id`).',
              'Berechne `b.menge * p.preis AS gesamt` und sortiere nach `b.best_id ASC`.',
            ],
            code: 'SELECT b.best_id, k.name, p.produkt, b.menge * p.preis AS gesamt\nFROM kunden k\nINNER JOIN bestellungen b ON k.kunde_id = b.kunde_id\nINNER JOIN produkte p     ON b.produkt_id = p.produkt_id\nORDER BY b.best_id ASC;',
            answer: 'Liefert 6 klare Bestellpositionen von `101: Anna · SQL-Handbuch · 70.0` bis `106: Ben · Notizbuch · 30.0`.',
          },
          program: {
            lang: 'sql',
            schema: SCHEMA_ECOM,
            code: 'SELECT k.name, SUM(b.menge * p.preis) AS umsatz\nFROM kunden k\nINNER JOIN bestellungen b ON k.kunde_id = b.kunde_id\nINNER JOIN produkte p     ON b.produkt_id = p.produkt_id\nGROUP BY k.name\nORDER BY umsatz DESC;',
            output: 'Anna (160.0) · David (95.0) · Ben (80.0)',
            trace: [
              { line: 2, vars: { zeilen: '5 Kunden' }, note: 'Basistabelle `kunden k` laden.' },
              { line: 3, vars: { zeilen: '6 Paare' }, note: 'Erster JOIN verbindet Kunden mit ihren 6 Bestellungen.' },
              { line: 4, vars: { zeilen: '6 Positionen' }, note: 'Zweiter JOIN ergänzt Produktname & Preis pro Bestellung.' },
              { line: 5, vars: { gruppen: 'Anna, David, Ben' }, note: 'GROUP BY k.name summiert `b.menge * p.preis` pro Kunde.' },
              { line: 6, vars: { ausgabe: 'Anna 160 · David 95 · Ben 80' }, note: 'ORDER BY umsatz DESC erstellt das Umsatz-Ranking.' },
            ],
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: '3-Tabellen-JOIN: Kunden-Umsatz in Euro',
              task: 'Verknüpfe `kunden k`, `bestellungen b` und `produkte p` per `INNER JOIN` und berechne pro Kunde `k.name` den Gesamtumsatz `SUM(b.menge * p.preis)` (Alias `umsatz`), sortiert nach `umsatz DESC`.',
              starter: 'SELECT k.name, SUM(b.menge * p.preis) AS umsatz\nFROM kunden k\n-- zwei INNER JOINs + GROUP BY + ORDER BY\n',
              schema: SCHEMA_ECOM,
              tests: [],
              hints: [
                'Erster Join: `INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id`.',
                'Zweiter Join: `INNER JOIN produkte p ON b.produkt_id = p.produkt_id GROUP BY k.name ORDER BY umsatz DESC;`.',
              ],
              solution:
                'SELECT k.name, SUM(b.menge * p.preis) AS umsatz FROM kunden k INNER JOIN bestellungen b ON k.kunde_id = b.kunde_id INNER JOIN produkte p ON b.produkt_id = p.produkt_id GROUP BY k.name ORDER BY umsatz DESC;',
            },
            {
              type: 'cloze',
              afterBite: 1,
              level: 2,
              prompt: 'Ergänze den `SELF JOIN` für das Organigramm (inkl. Geschäftsführung ohne Chef).',
              text: 'SELECT m.name, c.name AS chef FROM mitarbeiter {{1}} {{2}} JOIN mitarbeiter {{3}} ON m.chef_id = c.{{4}};',
              gaps: [['m'], ['LEFT'], ['c'], ['id']],
              distractors: ['INNER', 'chef_id'],
              hints: ['Zwei Aliase `m` und `c`, `LEFT JOIN` behält die Spitze, und `m.chef_id` zeigt auf `c.id`.'],
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Warum scheitert dieser `SELF JOIN` sofort mit einer Fehlermeldung?',
              steps: [
                'SELECT mitarbeiter.name, mitarbeiter.name',
                'FROM mitarbeiter',
                'LEFT JOIN mitarbeiter ON mitarbeiter.chef_id = mitarbeiter.id;',
              ],
              errorIndex: 2,
              fixes: [
                'Dieselbe Tabelle taucht zweimal auf – ohne zwei verschiedene Aliase (`mitarbeiter m` und `mitarbeiter c`) kann SQL beide Kopien nicht unterscheiden!',
                'Ein `SELF JOIN` darf nicht `LEFT JOIN` nutzen.',
                'In `ON` muss `chef_id = chef_id` stehen.',
              ],
              correctFix: 0,
              hints: ['Woher weiß SQL, welches `mitarbeiter` der Angestellte und welches der Vorgesetzte ist?'],
              explain: 'Erst durch zwei verschiedene Aliase (`m` und `c`) wird `ON m.chef_id = c.id` eindeutig.',
            },
            {
              type: 'scenario',
              afterBite: 2,
              level: 2,
              prompt: 'Du sollst den Gesamtumsatz pro Kunde (inkl. 0 € für Nicht-Käufer) aus `kunden`, `bestellungen` und `produkte` berechnen. Triff zwei kluge SQL-Entscheidungen!',
              start: 'j1',
              nodes: [
                {
                  id: 'j1',
                  text: 'Du startest mit `FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id`. Jetzt hängst du `produkte p` an. Welchen JOIN-Typ wählst du für `produkte`?',
                  choices: [
                    {
                      text: 'Ebenfalls `LEFT JOIN produkte p ON b.produkt_id = p.produkt_id`',
                      next: 'j2_ok',
                      score: 2,
                      feedback: 'Genau! So bleiben Kunden ohne Bestellung (`b.produkt_id IS NULL`) erhalten.',
                    },
                    {
                      text: '`INNER JOIN produkte p ON b.produkt_id = p.produkt_id`',
                      next: 'j2_bad',
                      score: 0,
                      feedback: 'Falle! Der `INNER JOIN` wirft alle Kunden raus, bei denen `b.produkt_id` `NULL` ist!',
                    },
                  ],
                },
                {
                  id: 'j2_ok',
                  text: 'Für Kunden ohne Bestellung liefert `SUM(b.menge * p.preis)` jetzt `NULL`. Wie machst du daraus sauber `0`?',
                  choices: [
                    {
                      text: '`COALESCE(SUM(b.menge * p.preis), 0)`',
                      next: 'j_end_good',
                      score: 2,
                      feedback: 'Perfekt! `COALESCE` verwandelt `NULL` sauber in `0`.',
                    },
                    {
                      text: '`WHERE b.menge > 0` ergänzen',
                      next: 'j_end_mid',
                      score: 0,
                      feedback: 'Schade – damit löschst du die Nicht-Käufer wieder komplett aus dem Report!',
                    },
                  ],
                },
                {
                  id: 'j2_bad',
                  text: 'Du bemerkst im Test, dass Clara und Eva fehlen. Wie reparierst du die Abfrage?',
                  choices: [
                    {
                      text: 'Den zweiten Join ebenfalls auf `LEFT JOIN` umstellen und `COALESCE(SUM(...), 0)` nutzen.',
                      next: 'j_end_mid',
                      score: 1,
                      feedback: 'Gute Korrektur – jetzt bleiben alle Kunden sauber im Report!',
                    },
                    {
                      text: '`SELECT DISTINCT` hinzufügen.',
                      next: 'j_end_bad',
                      score: 0,
                      feedback: '`DISTINCT` kann verlorene Zeilen niemals zurückholen.',
                    },
                  ],
                },
                { id: 'j_end_good', text: 'Meisterhaft! Kette aus `LEFT JOIN`s + `COALESCE` liefert den exakten 360°-Report.', choices: [] },
                { id: 'j_end_mid', text: 'Ziel erreicht – merke dir: `LEFT JOIN`-Kette nicht mit `INNER JOIN` oder `WHERE` auf rechte Spalten brechen!', choices: [] },
                { id: 'j_end_bad', text: 'Ein späterer `INNER JOIN` macht den vorherigen `LEFT JOIN` rückgängig.', choices: [] },
              ],
              hints: ['Wenn linke `NULL`-Zeilen überleben sollen, müssen Folge-JOINs ebenfalls `LEFT JOIN` sein.'],
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Vollständiges Organigramm per SELF JOIN',
              task: 'Gib aus `mitarbeiter` für **alle** 6 Personen `m.name` (Alias `mitarbeiter`) und den Namen ihres Vorgesetzten (Alias `vorgesetzter`, bei `NULL` soll `\'Keine\'` via `COALESCE` stehen) aus – sortiert nach `m.id ASC`.',
              starter: "SELECT m.name AS mitarbeiter,\n       COALESCE(c.name, 'Keine') AS vorgesetzter\nFROM mitarbeiter m\n-- SELF JOIN + ORDER BY ergänzen\n",
              schema: SCHEMA_TEAM,
              tests: [],
              hints: ['Nutze `LEFT JOIN mitarbeiter c ON m.chef_id = c.id ORDER BY m.id ASC;`.'],
              solution:
                "SELECT m.name AS mitarbeiter, COALESCE(c.name, 'Keine') AS vorgesetzter FROM mitarbeiter m LEFT JOIN mitarbeiter c ON m.chef_id = c.id ORDER BY m.id ASC;",
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'ssql-l12',
        title: 'Mengenoperatoren (UNION vs. UNION ALL, INTERSECT, EXCEPT) & komplexe Auswertungen',
        goal: 'Zwei Abfrage-Ergebnisse vertikal mit UNION, UNION ALL, INTERSECT und EXCEPT kombinieren und die exakten Regeln für Spalten, Duplikate und ORDER BY anwenden.',
        set: makeSet('ssql-l12-set', now, {
          kind: 'java',
          topic: 'Mengenoperatoren in SQL',
          intro: '`JOIN` klebt Tabellen **nebeneinander** (mehr Spalten); Mengenoperatoren stapeln Ergebnisse **untereinander** (mehr oder gefilterte Zeilen)!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Newsletter-Abos vs. Workshop-Gäste abgleichen',
            role: 'Growth & Data Specialist',
            setting: 'Nach einem SQL-Workshop hast du zwei Kontaktlisten: `newsletter_abos` und `workshop_gaeste`. Du brauchst (1) alle Kontakte ohne Duplikate, (2) Personen in beiden Listen und (3) Workshop-Gäste, die den Newsletter noch nicht abonniert haben.',
            goal: '`UNION`, `UNION ALL`, `INTERSECT` und `EXCEPT` sicher einsetzen und typische Syntax-Fallen vermeiden.',
          },
          glossary: [
            { term: 'UNION', def: 'Vereinigt die Zeilen zweier Abfragen und **entfernt doppelte Zeilen** (Deduplizierung).' },
            { term: 'UNION ALL', def: 'Hängt alle Zeilen beider Abfragen direkt aneinander **inkl. Duplikate** – deutlich schneller als `UNION`!' },
            { term: 'INTERSECT', def: 'Schnittmenge: Liefert nur Zeilen, die in **beiden** Abfragen exakt vorkommen.' },
            { term: 'EXCEPT', def: 'Differenzmenge (`A EXCEPT B`): Liefert Zeilen aus Abfrage 1, die in Abfrage 2 **nicht** vorkommen (in Oracle: `MINUS`).' },
          ],
          hook: {
            title: 'Erst tippen: Wie viele Zeilen liefern `UNION` vs. `UNION ALL` bei 2 Überschneidungen?',
            text: 'Liste A (`newsletter_abos`) hat **4** Personen, Liste B (`workshop_gaeste`) hat **4** Personen – **2 Personen** (Ben und David) stehen in beiden Listen. Wie viele Zeilen liefert `UNION` und wie viele `UNION ALL`?',
            analogy: 'Beim `UNION ALL` heftest du beide Gästelisten blind zusammen (8 Zeilen); beim `UNION` streichst du jeden doppelten Namen weg (6 eindeutige Gäste).',
            check: {
              type: 'choice',
              q: 'Wie viele Zeilen entstehen bei `UNION` bzw. `UNION ALL`?',
              options: ['UNION = 8, UNION ALL = 6', 'UNION = 6, UNION ALL = 8', 'Beide liefern 6'],
              correct: 1,
              why: '`UNION` entfernt die 2 Duplikate (`4 + 4 - 2 = 6`); `UNION ALL` behält alle Zeilen ungeprüft (`4 + 4 = 8`).',
            },
          },
          bites: [
            {
              title: 'UNION vs. UNION ALL: Performance & Duplikate',
              text: 'Während ein `JOIN` Tabellen **horizontal** (Spalten nebeneinander) verbindet, stapeln Mengenoperatoren zwei `SELECT`-Ergebnisse **vertikal** übereinander:\n- **`UNION`** vereint beide Ergebnisse und entfernt doppelte Zeilen (dafür muss SQL intern sortieren/hashen).\n- **`UNION ALL`** hängt die Zeilen einfach direkt aneinander – **keine Deduplizierung, deutlich schneller!** Wenn du weißt, dass es keine Duplikate gibt (oder sie bewusst zählen willst), nimm immer `UNION ALL`.',
              figure: 0,
              takeaway: '`UNION` = eindeutig (dedupliziert); `UNION ALL` = alles behalten & schneller!',
              check: {
                type: 'choice',
                q: 'Wann ist `UNION ALL` klar besser als `UNION`?',
                options: [
                  'Wenn man Duplikate behalten möchte oder bereits weiß, dass beide Teilmengen sich nicht überschneiden (spart Rechenzeit)',
                  'Wenn beide Abfragen unterschiedlich viele Spalten haben',
                  'Wenn man nur die Schnittmenge sucht',
                ],
                correct: 0,
                why: '`UNION ALL` spart den teuren Sortier-/Deduplizierungsschritt, wenn Duplikate erlaubt oder ausgeschlossen sind.',
              },
            },
            {
              title: 'INTERSECT (beide) & EXCEPT (nur in der ersten)',
              text: 'Neben der Vereinigung beherrscht SQL zwei weitere elegante Mengenoperatoren:\n- **`INTERSECT`**: Liefert ausschließlich Zeilen, die in **beiden** Abfragen enthalten sind (Schnittmenge: Wer hat den Newsletter **und** war im Workshop?).\n- **`EXCEPT`**: Liefert alle Zeilen aus Abfrage 1, die in Abfrage 2 **nicht** vorkommen (Differenz: `workshop_gaeste EXCEPT newsletter_abos` = Workshop-Gäste **ohne** Newsletter!). Achtung: Bei `EXCEPT` ist die **Reihenfolge** entscheidend (`A EXCEPT B` ≠ `B EXCEPT A`)!',
              takeaway: '`INTERSECT` = A ∩ B (beide) · `EXCEPT` = A \\ B (nur in A, Reihenfolge zählt!).',
              check: {
                type: 'tf',
                statement: '`A EXCEPT B` liefert im Allgemeinen ein anderes Ergebnis als `B EXCEPT A`.',
                answer: true,
                why: 'Genau! `workshop EXCEPT newsletter` findet Workshop-Gäste ohne Newsletter; umgekehrt findet es Abonnenten, die nicht im Workshop waren.',
              },
            },
            {
              title: 'Die 3 strengen Regeln aller Mengenoperatoren',
              text: 'Damit `UNION`, `INTERSECT` und `EXCEPT` fehlerfrei laufen, prüft SQL drei Regeln:\n1. **Gleiche Spaltenanzahl:** Beide `SELECT`-Listen müssen exakt gleich viele Spalten liefern.\n2. **Kompatible Datentypen & Reihenfolge:** Spalte 1 oben wird mit Spalte 1 unten gestapelt (also `email, name` oben und `email, name` unten – niemals vertauscht!).\n3. **Spaltennamen & `ORDER BY`:** Die Spaltennamen kommen immer aus dem **ersten** `SELECT`, und **`ORDER BY` steht genau einmal ganz am Ende** der gesamten Abfrage!',
              pitfall: 'Ein `ORDER BY` direkt in der ersten Teil-Abfrage vor `UNION` erzeugt in SQLite/Standard-SQL einen Syntaxfehler – sortiere immer ganz am Schluss!',
              takeaway: 'Gleiche Spaltenzahl · passende Typ-Reihenfolge · `ORDER BY` einmal ganz am Ende.',
              check: {
                type: 'choice',
                q: 'Wo steht `ORDER BY` bei einer `UNION`-Abfrage aus zwei `SELECT`-Teilen?',
                options: [
                  'Nach jedem einzelnen `SELECT`-Teil',
                  'Einmal ganz am Ende nach dem zweiten `SELECT`',
                  '`ORDER BY` ist bei `UNION` verboten',
                ],
                correct: 1,
                why: 'Mengenoperatoren sortieren immer das fertige Gesamtergebnis mit genau einem `ORDER BY` ganz am Ende.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier Mengenoperatoren auf zwei Kontaktlisten A (`newsletter_abos`) und B (`workshop_gaeste`).',
              diagram: {
                type: 'venn',
                title: 'Mengenoperatoren auf A und B',
                sets: [
                  { label: 'A EXCEPT B (nur Newsletter)', items: ['Anna', 'Clara'] },
                  { label: 'B EXCEPT A (nur Workshop)', items: ['Eva', 'Felix'] },
                ],
                shared: ['INTERSECT: Ben, David', 'UNION = alle 6 eindeutig'],
              },
            },
          ],
          example: {
            problem: 'Alle eindeutigen Kontakte aus Newsletter und Workshop alphabetisch nach `name` auflisten.',
            steps: [
              'Gleiche Spalten in beiden Abfragen wählen: `email, name`.',
              'Mit `UNION` verbinden, damit Ben und David nur einmal erscheinen.',
              'Genau ein `ORDER BY name ASC` ganz am Ende setzen.',
            ],
            code: 'SELECT email, name FROM newsletter_abos\nUNION\nSELECT email, name FROM workshop_gaeste\nORDER BY name ASC;',
            answer: 'Liefert genau 6 eindeutige Kontakte: Anna, Ben, Clara, David, Eva, Felix.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Aufgabe dem passenden Mengenoperator zu.',
              groups: ['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'],
              items: [
                { text: 'Alle Kontakte aus zwei Listen ohne doppelte E-Mails', group: 0 },
                { text: 'Alle Log-Zeilen aus Januar und Februar schnell untereinander hängen (Duplikate behalten)', group: 1 },
                { text: 'Personen, die sowohl im Newsletter als auch im Workshop stehen', group: 2 },
                { text: 'Workshop-Gäste, die noch keinen Newsletter abonniert haben', group: 3 },
                { text: 'Abonnenten, die noch nie einen Workshop besucht haben', group: 3 },
              ],
              hints: ['Eindeutige Vereinigung = UNION, roh stapeln = UNION ALL, beide = INTERSECT, nur links = EXCEPT.'],
            },
            {
              type: 'code',
              lang: 'sql',
              afterBite: 0,
              level: 1,
              title: 'Alle eindeutigen Kontakte mit UNION',
              task: 'Kombiniere `email` und `name` aus `newsletter_abos` und `workshop_gaeste` **ohne Duplikate** (`UNION`) und sortiere das Ergebnis nach `name ASC`.',
              starter: 'SELECT email, name FROM newsletter_abos\n-- UNION + zweite Abfrage + ORDER BY\n',
              schema: SCHEMA_EVENTS,
              tests: [],
              hints: ['Nutze `UNION SELECT email, name FROM workshop_gaeste ORDER BY name ASC;`.'],
              solution: 'SELECT email, name FROM newsletter_abos UNION SELECT email, name FROM workshop_gaeste ORDER BY name ASC;',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Warum lehnt SQL diese `UNION`-Abfrage ab?',
              steps: [
                'SELECT email, name FROM newsletter_abos',
                'ORDER BY name ASC',
                'UNION',
                'SELECT email FROM workshop_gaeste;',
              ],
              errorIndex: 3,
              fixes: [
                'Beide `SELECT`-Teile haben unterschiedlich viele Spalten (2 vs. 1) – und `ORDER BY` gehört erst ganz ans Ende nach dem zweiten `SELECT`!',
                '`UNION` funktioniert nicht mit E-Mail-Adressen.',
                'Statt `UNION` muss immer `INNER JOIN` stehen.',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Spaltenanzahl beider `SELECT`-Klauseln und die Position von `ORDER BY`.'],
              explain: 'Beide Teilabfragen müssen dieselbe Spaltenanzahl liefern (`email, name`), und `ORDER BY` darf nur ganz am Ende stehen.',
            },
            {
              type: 'code',
              lang: 'sql',
              afterBite: 1,
              level: 2,
              title: 'Workshop-Gäste ohne Newsletter (EXCEPT)',
              task: 'Finde mit `EXCEPT` alle `email` und `name` aus `workshop_gaeste`, die **nicht** in `newsletter_abos` stehen – sortiert nach `name ASC`.',
              starter: '-- Erst workshop_gaeste, dann EXCEPT newsletter_abos\n',
              schema: SCHEMA_EVENTS,
              tests: [],
              hints: ['`SELECT email, name FROM workshop_gaeste EXCEPT SELECT email, name FROM newsletter_abos ORDER BY name ASC;`.'],
              solution: 'SELECT email, name FROM workshop_gaeste EXCEPT SELECT email, name FROM newsletter_abos ORDER BY name ASC;',
            },
            {
              type: 'code',
              lang: 'sql',
              level: 3,
              title: 'Boss-Mission: Stamm-Community per INTERSECT',
              task: 'Finde mit `INTERSECT` alle `email` und `name`, die **sowohl** in `newsletter_abos` **als auch** in `workshop_gaeste` vorkommen – sortiert nach `name ASC`.',
              starter: '-- Schnittmenge beider Kontaktlisten\n',
              schema: SCHEMA_EVENTS,
              tests: [],
              hints: ['`SELECT email, name FROM newsletter_abos INTERSECT SELECT email, name FROM workshop_gaeste ORDER BY name ASC;`.'],
              solution: 'SELECT email, name FROM newsletter_abos INTERSECT SELECT email, name FROM workshop_gaeste ORDER BY name ASC;',
            },
          ],
        }),
      },
    ],
    test: makeSet('ssql-st3-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 3: JOINs, Anti-Join, SELF JOIN & Mengen',
      intro: '5 anspruchsvolle Prüfungsaufgaben zu Mehrfach-JOINs, Anti-Join, SELF JOIN und Mengenoperatoren.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'sql',
          title: 'Ladenhüter per Anti-Join finden',
          task: 'Finde per `LEFT JOIN ... WHERE ... IS NULL` den `p.produkt`-Namen aller Produkte aus `produkte p`, die noch **nie** in `bestellungen b` bestellt wurden, sortiert nach `p.produkt ASC`.',
          starter: 'SELECT p.produkt\nFROM produkte p\n',
          schema: SCHEMA_ECOM,
          tests: [],
          hints: ['`LEFT JOIN bestellungen b ON p.produkt_id = b.produkt_id WHERE b.best_id IS NULL ORDER BY p.produkt ASC;`.'],
          solution: 'SELECT p.produkt FROM produkte p LEFT JOIN bestellungen b ON p.produkt_id = b.produkt_id WHERE b.best_id IS NULL ORDER BY p.produkt ASC;',
        },
        {
          type: 'code',
          lang: 'sql',
          title: 'Umsatz pro Kategorie über 2 Tabellen',
          task: 'Verknüpfe `produkte p` und `bestellungen b` per `INNER JOIN` und gib `p.kategorie` sowie `SUM(b.menge * p.preis)` (Alias `umsatz`) gruppiert nach `p.kategorie` und sortiert nach `umsatz DESC` aus.',
          starter: 'SELECT p.kategorie, SUM(b.menge * p.preis) AS umsatz\nFROM produkte p\n',
          schema: SCHEMA_ECOM,
          tests: [],
          hints: ['`INNER JOIN bestellungen b ON p.produkt_id = b.produkt_id GROUP BY p.kategorie ORDER BY umsatz DESC;`.'],
          solution:
            'SELECT p.kategorie, SUM(b.menge * p.preis) AS umsatz FROM produkte p INNER JOIN bestellungen b ON p.produkt_id = b.produkt_id GROUP BY p.kategorie ORDER BY umsatz DESC;',
        },
        {
          type: 'code',
          lang: 'sql',
          title: 'SELF JOIN: Teammitglieder von Lena',
          task: 'Finde per `SELF JOIN` auf `mitarbeiter` alle `m.name` (sortiert `ASC`), deren direkter Vorgesetzter `c.name = \'Lena\'` ist.',
          starter: "SELECT m.name\nFROM mitarbeiter m\n-- JOIN auf mitarbeiter c\n",
          schema: SCHEMA_TEAM,
          tests: [],
          hints: ['`INNER JOIN mitarbeiter c ON m.chef_id = c.id WHERE c.name = \'Lena\' ORDER BY m.name ASC;`.'],
          solution: "SELECT m.name FROM mitarbeiter m INNER JOIN mitarbeiter c ON m.chef_id = c.id WHERE c.name = 'Lena' ORDER BY m.name ASC;",
        },
        {
          type: 'spotError',
          prompt: 'Welcher Fehler verwandelt diesen `LEFT JOIN` heimlich in einen `INNER JOIN`?',
          steps: [
            'SELECT k.name, b.best_id',
            'FROM kunden k',
            'LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id',
            'WHERE b.menge >= 2;',
          ],
          errorIndex: 3,
          fixes: [
            'Der Filter `b.menge >= 2` in `WHERE` löscht alle `NULL`-Zeilen der rechten Tabelle – er gehört mit `AND b.menge >= 2` in die `ON`-Klausel!',
            'Man muss `RIGHT JOIN` statt `LEFT JOIN` schreiben.',
            '`b.best_id` darf bei `LEFT JOIN` nicht im `SELECT` stehen.',
          ],
          correctFix: 0,
          hints: ['Wohin gehören Filter auf die rechte Tabelle bei einem `LEFT JOIN`?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu JOINs und Mengenoperatoren stimmen? (Wähle alle zutreffenden)',
          options: [
            'Nach einem `LEFT JOIN` zählt `COUNT(b.best_id)` korrekt `0` für Zeilen ohne Treffer, während `COUNT(*)` mindestens `1` zählt.',
            '`UNION ALL` behält Duplikate und ist schneller als `UNION`.',
            'Bei einem `SELF JOIN` sind zwei verschiedene Tabellen-Aliase Pflicht.',
            'Bei `EXCEPT` ist die Reihenfolge der beiden Abfragen völlig egal.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Ist `A \\ B` dasselbe wie `B \\ A`?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 3: 360°-Kunden- & Produkt-Analyse im E-Commerce',
      brief: 'Kombiniere alle Werkzeuge aus Stufe 1–3 auf dem E-Commerce-Schema (`kunden`, `bestellungen`, `produkte`), der Team-Tabelle (`mitarbeiter`) und den Event-Listen (`newsletter_abos`, `workshop_gaeste`) in vier echten Produktions-Abfragen.',
      steps: [
        'Abfrage 1 (Kunden-Umsatz inkl. 0 €): Verknüpfe `kunden` → `bestellungen` → `produkte` über zwei `LEFT JOIN`s und berechne pro Kunde `COALESCE(SUM(b.menge * p.preis), 0)` als `umsatz`, absteigend sortiert.',
        'Abfrage 2 (Ladenhüter-Check): Finde per Anti-Join alle Produkte aus `produkte`, die bisher noch kein einziges Mal bestellt wurden.',
        'Abfrage 3 (Organigramm): Gib per `SELF JOIN` auf `mitarbeiter` für jede Person `mitarbeiter`, `abteilung` und `vorgesetzter` (mit `COALESCE(..., \'Geschäftsführung\')`) aus.',
        'Abfrage 4 (Marketing-Zielgruppe): Finde per `EXCEPT` alle Workshop-Gäste, die noch keinen Newsletter abonniert haben.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Durchgängige LEFT-JOIN-Kette über 3 Tabellen + COALESCE(SUM(...), 0)', points: 3 },
        { criterion: 'Sauberer Anti-Join mit LEFT JOIN ... WHERE b.best_id IS NULL', points: 2 },
        { criterion: 'Korrekter SELF JOIN mit zwei verschiedenen Aliassen und LEFT JOIN', points: 3 },
        { criterion: 'Korrekter EXCEPT-Abgleich in der richtigen Reihenfolge + ORDER BY am Ende', points: 2 },
      ],
      starter:
        '-- 1. Umsatz aller Kunden (inkl. 0 € via 2x LEFT JOIN)\nSELECT ...\n\n-- 2. Unverkaufte Produkte (Anti-Join)\nSELECT ...\n\n-- 3. Organigramm (SELF JOIN)\nSELECT ...\n\n-- 4. Workshop-Gäste ohne Newsletter (EXCEPT)\nSELECT ...',
      solution:
        "-- 1. Umsatz aller Kunden inkl. 0 €\nSELECT k.name, COALESCE(SUM(b.menge * p.preis), 0) AS umsatz FROM kunden k LEFT JOIN bestellungen b ON k.kunde_id = b.kunde_id LEFT JOIN produkte p ON b.produkt_id = p.produkt_id GROUP BY k.name ORDER BY umsatz DESC, k.name ASC;\n\n-- 2. Unverkaufte Produkte\nSELECT p.produkt, p.kategorie, p.preis FROM produkte p LEFT JOIN bestellungen b ON p.produkt_id = b.produkt_id WHERE b.best_id IS NULL ORDER BY p.produkt ASC;\n\n-- 3. Organigramm\nSELECT m.name AS mitarbeiter, m.abteilung, COALESCE(c.name, 'Geschäftsführung') AS vorgesetzter FROM mitarbeiter m LEFT JOIN mitarbeiter c ON m.chef_id = c.id ORDER BY m.id ASC;\n\n-- 4. Workshop-Gäste ohne Newsletter\nSELECT email, name FROM workshop_gaeste EXCEPT SELECT email, name FROM newsletter_abos ORDER BY name ASC;",
    },
  };

  return [s1, s2, s3];
}
