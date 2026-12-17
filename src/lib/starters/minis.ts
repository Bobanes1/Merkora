import type { Skill } from '../skills';
import { STARTER_VERSION, makeLabelTask, makeSet } from './common';

// =====================================================================
// 8. SQL in 15 Minuten (Mini-Starter, überarbeitet + L2-Spoiler-Bug behoben)
// =====================================================================
export function buildSqlMini(now: number): Skill {
  const SCHEMA =
    'CREATE TABLE kurse (id INTEGER PRIMARY KEY, name TEXT, fach TEXT, ects INTEGER); ' +
    "INSERT INTO kurse VALUES (1,'Analysis I','Mathe',8),(2,'Algorithmen','Informatik',6),(3,'BWL Grundlagen','Wirtschaft',4),(4,'Datenbanken','Informatik',6),(5,'Lineare Algebra','Mathe',8),(6,'Mikroökonomie','Wirtschaft',5);";

  const sqlOrderDiagram = {
    type: 'flow' as const,
    title: 'Schreib-Reihenfolge einer SQL-Abfrage',
    steps: ['SELECT / FROM', 'WHERE (filtern)', 'GROUP BY (töpfe)', 'ORDER BY / LIMIT'],
  };

  return {
    id: 'mini-sql',
    starterVersion: STARTER_VERSION,
    topic: 'SQL in 15 Minuten',
    title: 'SQL in 15 Minuten',
    domain: 'java',
    levels: ['Mini-Skill'],
    targetLevel: 0,
    level: 'Mini-Starter (ohne KI)',
    mini: true,
    status: 'active',
    plan: { approach: 'Drei sofort ausführbare SQLite-Abfragen direkt im Browser: Filtern, Sortieren und Gruppieren – ohne Spoiler im Startercode.' },
    stages: [
      {
        id: 'msql-st1',
        name: 'SQL-Praxis in 3 Schritten',
        goal: 'Tabellen gezielt abfragen, filtern, sortieren und auswerten.',
        challenge: {
          id: 'ch-sql-query',
          tool: 'code',
          title: 'Praxis-Mission: SQL-Auswertung mit GROUP BY',
          goal: 'Berechne mit SQL auf der Tabelle `abgaben(fach, punkte)` die Gesamtpunkte je Fach.',
          instructions: 'Nutze `SELECT fach, SUM(punkte) AS gesamt FROM abgaben GROUP BY fach` – wird gegen echte SQLite-DB geprüft.',
          linkTab: 'code',
        },
        sheet: `# SQL Mini-Spickzettel

- **Lesen & Filtern:** \`SELECT spalte1, spalte2 FROM tabelle WHERE bedingung;\`
- **Sortieren & Begrenzen:** \`ORDER BY spalte DESC LIMIT 3;\` (\`ASC\` aufsteigend, \`DESC\` absteigend)
- **Zählen & Gruppieren:** \`SELECT fach, COUNT(*) FROM kurse GROUP BY fach;\`
- **Reihenfolge in SQL:** \`SELECT\` → \`FROM\` → \`WHERE\` → \`GROUP BY\` → \`ORDER BY\` → \`LIMIT\``,
        lessons: [
          {
            id: 'msql-l1',
            title: 'SELECT & WHERE: Filtern',
            goal: 'Nur genau die Zeilen aus einer Tabelle holen, die du brauchst.',
            set: makeSet('msql-l1-set', now, {
              kind: 'java',
              topic: 'SELECT & WHERE',
              intro: 'Mit `SELECT spalten FROM tabelle WHERE bedingung;` fragst du relationale Datenbanken ab.',
              style: 'classic',
              hook: {
                title: 'Erst tippen: Wie findest du in 10.000 Zeilen nur „Informatik“?',
                text: 'Eine Tabelle `kurse` enthält hunderte Studiengänge. Welche SQL-Klausel filtert genau die Zeilen heraus, die eine Bedingung erfüllen?',
                check: {
                  type: 'choice',
                  q: 'Welche SQL-Klausel wählt nur passende *Zeilen* aus?',
                  options: ['FROM', 'WHERE', 'ORDER BY'],
                  correct: 1,
                  why: '`FROM` nennt die Tabelle, `WHERE` filtert die Zeilen und `ORDER BY` sortiert nur das Ergebnis!',
                },
              },
              bites: [
                {
                  title: 'Tabellen wie Excel-Blätter mit Bauplan',
                  text: 'Eine relationale Datenbank (SQL) speichert Daten in **Tabellen** (z. B. `kurse`): Jede **Spalte** ist eine Eigenschaft (`name`, `fach`, `ects`), jede **Zeile** ein Datensatz. Mit `SELECT` wählst du die Spalten, mit `FROM` die Tabelle – und mit `WHERE` filterst du gezielt nur die Zeilen heraus, die deine Bedingung erfüllen.',
                  analogy: 'Wie ein Filter auf einer großen Excel-Liste: Du wählst zuerst die passenden Spalten (`SELECT`) und blendest dann mit `WHERE` alle unpassenden Zeilen aus.',
                  takeaway: '`SELECT` wählt Spalten, `FROM` die Tabelle und `WHERE` filtert die Zeilen.',
                  check: {
                    type: 'choice',
                    q: 'Wofür steht `WHERE` in einer SQL-Abfrage?',
                    options: ['Welche Tabelle geöffnet wird', 'Welche Zeilen die Bedingung erfüllen', 'In welcher Reihenfolge sortiert wird'],
                    correct: 1,
                    why: '`FROM` bestimmt die Tabelle, `WHERE` filtert die Zeilen.',
                  },
                },
                {
                  title: 'Text, Zahlen & Vergleiche in WHERE',
                  text: 'Zahlen vergleichst du direkt (`ects >= 6`), Texte stehen immer in einfachen Anführungszeichen (`fach = \'Informatik\'`). Bedingungen lassen sich mit `AND` und `OR` kombinieren.',
                  pitfall: "In SQL prüfst du Gleichheit mit einem **einfachen** `=` (nicht `==`), und Strings brauchen `'...'` statt doppelter Anführungszeichen.",
                  takeaway: 'Texte in `\'...\'`, Vergleiche mit `=`, `!=`, `<`, `>=`.',
                  check: {
                    type: 'tf',
                    statement: 'In SQL schreibt man `WHERE fach = \'Informatik\'` mit einfachem Gleichheitszeichen.',
                    answer: true,
                    why: 'Genau! Anders als in Python/Java nutzt SQL ein einfaches `=`.',
                  },
                },
              ],
              figures: [{ diagram: sqlOrderDiagram, caption: 'Diese Klausel-Reihenfolge verlangt jede SQL-Datenbank.' }],
              example: {
                problem: 'Alle Informatik-Kurse mit ihren ECTS-Punkten aus `kurse` auslesen.',
                steps: [
                  'Gewünschte Spalten wählen: `SELECT name, ects`',
                  'Tabelle angeben: `FROM kurse`',
                  'Zeilen nach Fach filtern: `WHERE fach = \'Informatik\';`',
                ],
                code: "SELECT name, ects FROM kurse\nWHERE fach = 'Informatik';",
              },
              labs: [],
              tasks: [
                {
                  type: 'code',
                  lang: 'sql',
                  title: 'Kurse ab 6 ECTS finden',
                  task: 'Wähle `name` und `ects` aus `kurse` für alle Kurse mit `ects >= 6`.',
                  starter: 'SELECT name, ects FROM kurse\n-- WHERE ...\n',
                  schema: SCHEMA,
                  tests: [],
                  hints: ['Ergänze `WHERE ects >= 6;`.'],
                  solution: 'SELECT name, ects FROM kurse WHERE ects >= 6;',
                },
                {
                  type: 'cloze',
                  afterBite: 1,
                  prompt: 'Ergänze die fehlenden SQL-Schlüsselwörter.',
                  text: 'SELECT name {{1}} kurse {{2}} fach = \'Mathe\';',
                  gaps: [['FROM'], ['WHERE']],
                  distractors: ['IN', 'HAVING'],
                  hints: ['Tabelle benennen (`FROM`) und Zeilen filtern (`WHERE`).'],
                },
                {
                  type: 'spotError',
                  prompt: 'Warum liefert diese SQL-Abfrage einen Fehler?',
                  steps: [
                    'SELECT name, ects',
                    'FROM kurse',
                    "WHERE fach == 'Mathe';",
                  ],
                  errorIndex: 2,
                  fixes: [
                    'SQL nutzt für Vergleiche ein **einfaches `=`** statt `==`!',
                    'In `SELECT` darf kein Komma stehen.',
                    '`Mathe` muss ohne Anführungszeichen geschrieben werden.',
                  ],
                  correctFix: 0,
                  hints: ['Vergleiche die Vergleichsoperatoren in SQL vs. Python.'],
                },
              ],
            }),
          },
          {
            id: 'msql-l2',
            title: 'ORDER BY & LIMIT: Sortieren',
            goal: 'Treffer nach Werten sortieren und nur die Top-N anzeigen.',
            set: makeSet('msql-l2-set', now, {
              kind: 'java',
              topic: 'ORDER BY & LIMIT',
              intro: '`ORDER BY spalte DESC` sortiert absteigend, `LIMIT 2` liefert die ersten zwei Zeilen.',
              style: 'classic',
              bites: [
                {
                  title: 'ASC & DESC: Richtung festlegen',
                  text: 'Ohne Sortierung darf eine Datenbank Zeilen in beliebiger Reihenfolge zurückgeben. Mit `ORDER BY spalte ASC` sortierst du aufsteigend (klein → groß, Standard), mit `DESC` absteigend (groß → klein).',
                  analogy: 'Wie eine Bestenliste im Spiel: Erst absteigend nach Punkten sortieren (`DESC`), damit Platz 1 ganz oben steht.',
                  takeaway: '`DESC` = descending (absteigend), `ASC` = ascending (aufsteigend).',
                  check: {
                    type: 'choice',
                    q: 'Welche Sortierung bringt die **größten** ECTS-Werte nach oben?',
                    options: ['ORDER BY ects ASC', 'ORDER BY ects DESC', 'LIMIT ects'],
                    correct: 1,
                    why: '`DESC` (descending) sortiert vom größten zum kleinsten Wert.',
                  },
                },
                {
                  title: 'Nur die Top-N mit LIMIT',
                  text: 'In echten Apps brauchst du selten alle 100.000 Zeilen auf einmal. `LIMIT n` schneidet das Ergebnis nach `n` Zeilen ab — in Kombination mit `ORDER BY` bekommst du so mühelos jede Top-Liste.',
                  pitfall: '`LIMIT` steht immer ganz am **Ende** der Abfrage — **nach** `WHERE` und `ORDER BY`.',
                  takeaway: 'Top-Liste = erst filtern (`WHERE`), dann sortieren (`ORDER BY`), dann kürzen (`LIMIT`).',
                  check: {
                    type: 'tf',
                    statement: '`LIMIT 3` ohne `ORDER BY` liefert beliebige 3 Zeilen statt garantiert die besten 3.',
                    answer: true,
                    why: 'Richtig! Erst `ORDER BY` legt fest, welche 3 Zeilen oben stehen.',
                  },
                },
              ],
              example: {
                problem: 'Den kleinsten Kurs nach ECTS anzeigen.',
                steps: [
                  'Spalten wählen: `SELECT name, ects FROM kurse`',
                  'Aufsteigend sortieren: `ORDER BY ects ASC`',
                  'Nur den ersten Treffer behalten: `LIMIT 1;`',
                ],
                code: 'SELECT name, ects FROM kurse\nORDER BY ects ASC\nLIMIT 1;',
              },
              program: {
                lang: 'sql',
                schema: SCHEMA,
                code: 'SELECT name, ects\nFROM kurse\nWHERE ects >= 5\nORDER BY ects DESC\nLIMIT 2;',
                output: 'Analysis I (8) · Lineare Algebra (8)',
                trace: [
                  { line: 2, vars: { zeilen: '6 Kurse' }, note: 'Alle 6 Zeilen aus `kurse` einlesen.' },
                  { line: 3, vars: { zeilen: '5 Kurse' }, note: 'WHERE entfernt BWL Grundlagen (4 ECTS).' },
                  { line: 4, vars: { sortiert: '8, 8, 6, 6, 5' }, note: 'ORDER BY ects DESC stellt die größten Werte nach oben.' },
                  { line: 5, vars: { ausgabe: '2 Zeilen' }, note: 'LIMIT 2 gibt exakt die beiden 8-ECTS-Kurse zurück.' },
                ],
              },
              labs: [],
              tasks: [
                {
                  type: 'code',
                  lang: 'sql',
                  title: 'Die 2 größten Kurse',
                  task: 'Wähle `name` aus `kurse`, sortiert nach `ects` absteigend (`DESC`), maximal `2` Zeilen.',
                  starter: 'SELECT name FROM kurse\n-- Sortiere nach ects absteigend und begrenze auf 2\n',
                  schema: SCHEMA,
                  tests: [],
                  hints: ['Ergänze `ORDER BY ects DESC` und darunter `LIMIT 2;`.'],
                  solution: 'SELECT name FROM kurse ORDER BY ects DESC LIMIT 2;',
                },
                {
                  type: 'order',
                  prompt: 'Bringe diese SQL-Klauseln in die richtige Schreib-Reihenfolge.',
                  items: ['SELECT name, ects', 'FROM kurse', 'WHERE ects >= 5', 'ORDER BY ects DESC', 'LIMIT 2;'],
                  hints: ['Spalten → Tabelle → Filter → Sortierung → Begrenzung.'],
                },
                {
                  type: 'spotError',
                  prompt: 'Warum lehnt SQL diese Top-2-Abfrage mit einem Syntaxfehler ab?',
                  steps: [
                    'SELECT name FROM kurse',
                    'LIMIT 2',
                    'ORDER BY ects DESC;',
                  ],
                  errorIndex: 1,
                  fixes: [
                    '`LIMIT 2` muss ganz am **Ende** stehen — erst nach `ORDER BY`!',
                    'In SQL darf `SELECT` nur eine Spalte wählen.',
                    '`DESC` ist kein gültiges Wort.',
                  ],
                  correctFix: 0,
                  hints: ['Erst sortieren, ganz zum Schluss abschneiden!'],
                },
              ],
            }),
          },
          {
            id: 'msql-l3',
            title: 'COUNT & GROUP BY: Zusammenfassen',
            goal: 'Zeilen nach Gruppen zählen und summieren.',
            set: makeSet('msql-l3-set', now, {
              kind: 'java',
              topic: 'Aggregation mit GROUP BY',
              intro: 'Mit `COUNT(*)` und `GROUP BY` fasst du hunderte Zeilen zu kompakten Übersichten zusammen.',
              style: 'classic',
              bites: [
                {
                  title: 'Aggregatfunktionen: COUNT, SUM & AVG',
                  text: 'Statt einzelne Zeilen aufzulisten, verdichtest du mit Aggregatfunktionen ganze Gruppen zu einer Kennzahl: `COUNT(*)` zählt Zeilen, `SUM(spalte)` addiert Werte und `AVG(spalte)` berechnet den Durchschnitt.',
                  analogy: 'Wie die Zusammenfassung auf dem Kassenbon: Statt jedes Artikels interessiert dich am Ende „Anzahl Positionen“ und „Gesamtsumme“.',
                  takeaway: '`COUNT(*)` zählt alle Zeilen einer Gruppe, `SUM` und `AVG` rechnen auf Zahlen-Spalten.',
                  check: {
                    type: 'choice',
                    q: 'Welche Funktion berechnet die Gesamt-ECTS über mehrere Kurse?',
                    options: ['COUNT(ects)', 'SUM(ects)', 'GROUP(ects)'],
                    correct: 1,
                    why: '`COUNT` zählt die Anzahl Zeilen, `SUM` addiert die Zahlenwerte.',
                  },
                },
                {
                  title: 'Gruppen bilden mit GROUP BY',
                  text: 'Willst du *pro Fach* zählen oder summieren, teilt `GROUP BY fach` in SQL die Tabelle zuerst in kleine Töpfe (Mathe, Informatik, Wirtschaft) und wendet `COUNT(*)` danach auf jeden Topf einzeln an.',
                  pitfall: 'In `SELECT` dürfen neben Aggregaten (`COUNT`, `SUM`) nur Spalten stehen, nach denen auch in `GROUP BY` gruppiert wird!',
                  takeaway: 'Merksatz: `WHERE` filtert **vor** der Gruppierung einzelne Zeilen; `GROUP BY` fasst sie danach zusammen.',
                  check: {
                    type: 'tf',
                    statement: 'In einer SQL-Abfrage kommt `WHERE` immer **vor** `GROUP BY`.',
                    answer: true,
                    why: 'Genau! Zuerst werden Zeilen mit `WHERE` gefiltert, dann mit `GROUP BY` gruppiert.',
                  },
                },
              ],
              figures: [
                {
                  caption: 'Jede Gruppe (hier je Fach) wird separat gezählt und summiert.',
                  diagram: {
                    type: 'compare',
                    title: 'Ergebnis von GROUP BY fach',
                    columns: [
                      { title: 'Mathe (2 Kurse)', items: ['Analysis I (8)', 'Lineare Algebra (8)', 'SUM = 16 ECTS'] },
                      { title: 'Informatik (2 Kurse)', items: ['Algorithmen (6)', 'Datenbanken (6)', 'SUM = 12 ECTS'] },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Anzahl Kurse und Summe der ECTS pro Fach berechnen.',
                steps: [
                  'Gruppierspalte + Aggregate wählen: `SELECT fach, COUNT(*), SUM(ects)`',
                  'Aus Tabelle `kurse` lesen',
                  'Nach `fach` gruppieren: `GROUP BY fach;`',
                ],
                code: 'SELECT fach, COUNT(*) AS anzahl, SUM(ects) AS gesamt_ects\nFROM kurse\nGROUP BY fach;',
              },
              labs: [],
              tasks: [
                {
                  type: 'code',
                  lang: 'sql',
                  title: 'Summe der ECTS je Fach',
                  task: 'Gib `fach` und `SUM(ects)` aus `kurse`, jeweils gruppiert nach `fach`, zurück.',
                  starter: 'SELECT fach, SUM(ects) FROM kurse\n-- Nach fach gruppieren\n',
                  schema: SCHEMA,
                  tests: [],
                  hints: ['Ergänze `GROUP BY fach;`.'],
                  solution: 'SELECT fach, SUM(ects) FROM kurse GROUP BY fach;',
                },
                {
                  type: 'cloze',
                  prompt: 'Ergänze die SQL-Klauseln in der Standard-Reihenfolge.',
                  text: 'SELECT fach, {{1}}(*) FROM kurse WHERE ects >= 4 {{2}} BY fach;',
                  gaps: [['COUNT'], ['GROUP']],
                  distractors: ['SUM', 'ORDER'],
                  hints: ['COUNT zählt Zeilen, GROUP bildet Gruppen.'],
                },
                {
                  type: 'spotError',
                  prompt: 'Finde den Reihenfolge-Fehler in dieser Gruppier-Abfrage.',
                  steps: [
                    'SELECT fach, COUNT(*)',
                    'FROM kurse',
                    'GROUP BY fach',
                    'WHERE ects >= 5;',
                  ],
                  errorIndex: 3,
                  fixes: [
                    '`WHERE` muss **vor** `GROUP BY` stehen (erst Zeilen filtern, dann gruppieren)!',
                    '`COUNT(*)` darf nicht zusammen mit `fach` verwendet werden.',
                    '`GROUP BY` braucht zwingend ein `LIMIT 1`.',
                  ],
                  correctFix: 0,
                  hints: ['Filtert man zuerst die Zeilen (`WHERE`) oder bildet man zuerst Gruppen (`GROUP BY`)?'],
                },
              ],
            }),
          },
        ],
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 9. Lernpsychologie & Merktechnik (Mini-Starter, ausgebaut)
// =====================================================================
export function buildLearningMini(now: number): Skill {
  return {
    id: 'mini-learning',
    starterVersion: STARTER_VERSION,
    topic: 'Lernpsychologie & Spaced Repetition',
    title: 'Lernpsychologie & Merktechnik',
    domain: 'general',
    levels: ['Mini-Skill'],
    targetLevel: 0,
    level: 'Mini-Starter (ohne KI)',
    mini: true,
    status: 'active',
    plan: { approach: 'Drei kurze Lektionen über Active Recall, Vergessenskurve und Fokus — genau das Prinzip hinter Merkora.' },
    stages: [
      {
        id: 'mlrn-st1',
        name: 'Wissenschaftlich besser lernen',
        goal: 'Passive Lernzeit durch wirksame Methoden ersetzen.',
        sheet: `# Lernpsychologie – Spickzettel

- **Active Recall:** Stoff aus dem Kopf abrufen statt passiv wiederlesen (vermeidet die *Fluency Illusion*).
- **Feynman-Check:** Kannst du ein Konzept einem Freund einfach erklären? Wo es hakt, liegt deine echte Lücke.
- **Spaced Repetition (FSRS):** Abruf **kurz vor dem Vergessen** vervielfacht die Langzeitstabilität.
- **Interleaving & Fokus:** Verwandte Aufgabentypen mischen + 25–45 Min. am Stück ohne Handy-Ablenkung.`,
        lessons: [
          {
            id: 'mlrn-l1',
            title: 'Active Recall vs. reines Markieren',
            goal: 'Verstehen, warum aktives Abrufen 3× mehr bringt als Textmarker.',
            set: makeSet('mlrn-l1-set', now, {
              kind: 'general',
              topic: 'Active Recall',
              intro: 'Wiederlesen fühlt sich flüssig an — täuscht aber oft Wissen vor („Fluency Illusion“).',
              style: 'discovery',
              hook: {
                title: 'Erst schätzen: Welche Technik erinnert man nach 1 Woche deutlich besser?',
                text: 'Gruppe A liest einen Sachtext **4-mal** konzentriert hintereinander. Gruppe B liest ihn **1-mal** und schreibt danach aus dem Kopf so viel wie möglich auf (*Active Recall*). Wie groß ist etwa der Vorteil von Gruppe B nach einer Woche?',
                analogy: 'Wie ein Weg ohne Navi: Einmal selbst suchen schlägt viermal als Beifahrer zuschauen.',
                check: {
                  type: 'choice',
                  q: 'Welche Gruppe erzielt im Langzeittest nach einer Woche deutlich mehr Punkte?',
                  options: [
                    'Gruppe A (4× passiv wiederlesen)',
                    'Gruppe B (1× lesen + aktiv aus dem Kopf abrufen)',
                    'Beide schneiden exakt gleich ab',
                  ],
                  correct: 1,
                  why: 'Studien (z. B. Roediger & Karpicke) zeigen: Aktiver Abruf schlägt reines Wiederlesen nach einer Woche massiv!',
                },
              },
              bites: [
                {
                  title: 'Die Fluency Illusion: Warum Wiederlesen täuscht',
                  text: 'Wenn du ein Skript zum zweiten oder dritten Mal liest, gleiten die Augen schnell über die Zeilen. Dein Gehirn verwechselt **Wiedererkennen** („Kommt mir bekannt vor“) mit **Abrufenkönnen** („Ich weiß das in der Prüfung ohne Hilfsmittel“).',
                  analogy: 'Wie den Weg auf dem Navi anzuschauen: Es fühlt sich leicht an, aber erst ohne Karte an der Kreuzung merkst du, ob du ihn wirklich kennst.',
                  pitfall: 'Schönes Ausmalen mit drei Textmarker-Farben fühlt sich produktiv an, erzeugt aber kaum aktive Gedächtnisspuren.',
                  takeaway: 'Wenn sich Lernen fast mühelos anfühlt, bleibt meistens wenig hängen.',
                  check: {
                    type: 'choice',
                    q: 'Was beschreibt die „Fluency Illusion“?',
                    options: [
                      'Man liest schneller als man spricht',
                      'Flüssiges Wiedererkennen beim Lesen wird fälschlich für echtes Wissen gehalten',
                      'Karteikarten sind schwerer als Zusammenfassungen',
                    ],
                    correct: 1,
                    why: 'Bekanntes Material liest sich flüssig — aber erst beim Abrufen ohne Vorlage zeigt sich, ob du es kannst.',
                  },
                },
                {
                  title: 'Die 30-Sekunden-Regel & Feynman-Technik',
                  text: 'Mach Active Recall im Alltag winzig klein: Nach jeder Vorlesungsfolie oder Seite kurz hochschauen und in **1–2 eigenen Sätzen** laut oder stichwortartig erklären, was gerade die Kernaussage war. Wo du ins Stocken kommst, liest du gezielt nach.',
                  takeaway: 'Lieber 10 Minuten aktiv erklären & testen als 40 Minuten passiv anstarren.',
                  check: {
                    type: 'choice',
                    q: 'Woran merkst du mit der Feynman-Technik sofort eine Verständnislücke?',
                    options: [
                      'Wenn du ein Konzept nicht in einfachen Worten ohne Fachjargon erklären kannst',
                      'Wenn deine Schrift beim Abschreiben unleserlich wird',
                      'Wenn ein Kapitel mehr als 5 Seiten hat',
                    ],
                    correct: 0,
                    why: 'Wer etwas nur auswendig abliest, scheitert meist genau an der einfachen Erklärung in eigenen Worten.',
                  },
                },
              ],
              figures: [
                {
                  caption: 'Warum sich aktives Abrufen zunächst anstrengender anfühlt, aber langfristig trägt.',
                  diagram: {
                    type: 'compare',
                    title: 'Passiv lesen vs. Active Recall',
                    columns: [
                      { title: 'Passiv wiederlesen', items: ['Fühlt sich leicht an (Illusion)', 'Vergessenskurve fällt steil ab', 'Lücken bleiben versteckt'] },
                      { title: 'Active Recall + Feynman', items: ['Leichte Anstrengung baut Spur', 'Stabil noch nach Wochen', 'Zeigt Lücken sofort auf'] },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Ein 30-seitiges Skript effektiv für eine Prüfung in 2 Wochen lernen statt es 4× zu markieren.',
                steps: [
                  'Abschnitt einmal aufmerksam lesen (ohne Gelb-Flut), dabei pro Unterkapitel 2–3 Testfragen an den Rand oder in Merkora schreiben.',
                  'Skript schließen und die Fragen direkt aus dem Kopf beantworten oder laut erklären.',
                  'Nur die wirklich vergessenen Stellen nochmal kurz nachschlagen und in den Lernstapel aufnehmen.',
                ],
                answer: 'Gleiche Lernzeit — aber deutlich sichererer Abruf in der Prüfung.',
              },
              labs: [],
              tasks: [
                {
                  type: 'classify',
                  prompt: 'Sortiere Lernmethoden nach ihrer Wirksamkeit laut Lernforschung.',
                  groups: ['Passiv (schwacher Effekt)', 'Aktiv (starker Langzeiteffekt)'],
                  items: [
                    { text: 'Skript 3× mit Textmarker markieren', group: 0 },
                    { text: 'Selbsttest ohne Buch / Karteikarten', group: 1 },
                    { text: 'Stoff einem Freund einfach erklären', group: 1 },
                    { text: 'Zusammenfassung wörtlich abschreiben', group: 0 },
                  ],
                  hints: ['Alles, wobei das Gehirn selbst abrufen oder erklären muss, gewinnt.'],
                },
                {
                  type: 'scenario',
                  prompt: 'Du hast noch 10 Tage bis zur Prüfung und 4 Vorlesungskapitel vor dir. Wie gehst du heute Abend vor?',
                  start: 'lrn_1',
                  nodes: [
                    {
                      id: 'lrn_1',
                      text: 'Nach dem ersten Durchlesen eines Kapitels überlegst du deinen nächsten Schritt.',
                      choices: [
                        { text: 'Skript zuklappen, in 3 Minuten das Wichtigste auf ein weißes Blatt skizzieren und Lücken checken.', next: 'lrn_2_ok', score: 2, feedback: 'Super! So deckst du echte Lücken sofort auf (Active Recall).' },
                        { text: 'Dasselbe Kapitel direkt nochmal mit bunteren Textmarkern abfahren.', next: 'lrn_2_bad', score: 0, feedback: 'Fluency Illusion — es wirkt vertraut, bleibt aber oberflächlich.' },
                      ],
                    },
                    {
                      id: 'lrn_2_ok',
                      text: 'Du merkst, dass dir zwei Definitionen entfallen sind. Was tust du?',
                      choices: [
                        { text: 'Gezielt nachschlagen, als Karteikarte/Notiz anlegen und morgen wieder abrufen.', next: 'lrn_end_good', score: 2, feedback: 'Perfekte Kombination aus Active Recall und Wiederholung!' },
                        { text: 'Abhaken und hoffen, dass genau die zwei in der Klausur nicht drankommen.', next: 'lrn_end_mid', score: 0, feedback: 'Schade — gerade aufgedeckte Lücken sind die wertvollsten!' },
                      ],
                    },
                    {
                      id: 'lrn_2_bad',
                      text: 'Zwei Tage später weißt du bei einer Probefrage kaum noch Details. Wie korrigierst du?',
                      choices: [
                        { text: 'Auf eigene Kontrollfragen & Abruf ohne Vorlage umstellen.', next: 'lrn_end_mid', score: 1, feedback: 'Richtige Kurskorrektur!' },
                        { text: 'Einfach noch ein fünftes Mal durchlesen.', next: 'lrn_end_bad', score: 0, feedback: 'Mehr vom Falschen hilft leider nicht.' },
                      ],
                    },
                    { id: 'lrn_end_good', text: 'Effizienteste Strategie gewählt: wenig Illusion, maximaler Behaltenseffekt!', choices: [] },
                    { id: 'lrn_end_mid', text: 'Gute Einsicht — mit gezielten Selbsttests gewinnst du enorm viel Sicherheit.', choices: [] },
                    { id: 'lrn_end_bad', text: 'Passives Lesen kostet Zeit, aber die Lücken bleiben bis zur Klausur verborgen.', choices: [] },
                  ],
                  hints: ['Wähle aktives Abrufen und gezieltes Nacharbeiten von Lücken.'],
                },
                {
                  type: 'spotError',
                  prompt: 'Finde den Fehlschluss in dieser Lern-Einschätzung.',
                  steps: [
                    'Ich habe die Zusammenfassung heute schon dreimal durchgelesen.',
                    'Jeder Satz kam mir am Ende völlig vertraut und logisch vor.',
                    'Weil es sich beim Lesen so leicht anfühlte, kann ich es garantiert morgen frei in der Klausur hinschreiben.',
                  ],
                  errorIndex: 2,
                  fixes: [
                    'Bekanntheit beim Lesen (*Fluency Illusion*) ist etwas anderes als freier Abruf ohne Vorlage — das zeigt erst ein Test mit zugeklapptem Skript.',
                    'Dreimal lesen reicht nie, man muss immer 20× lesen.',
                    'Texte versteht man grundsätzlich nur morgens.',
                  ],
                  correctFix: 0,
                  hints: ['Worin unterscheidet sich „Wiedererkennen“ von „frei Abrufen“?'],
                },
              ],
            }),
          },
          {
            id: 'mlrn-l2',
            title: 'Die Vergessenskurve schlagen (FSRS)',
            goal: 'Warum wachsende Abstände weniger Aufwand für mehr Erinnerung bedeuten.',
            set: makeSet('mlrn-l2-set', now, {
              kind: 'general',
              topic: 'Spaced Repetition',
              intro: 'Kurz bevor du etwas vergisst, festigt eine einzige Wiederholung das Gedächtnis dramatisch.',
              style: 'classic',
              bites: [
                {
                  title: 'Ebbinghaus’ Vergessenskurve: Warum Pauken verpufft',
                  text: 'Schon Hermann Ebbinghaus zeigte 1885: Neues Wissen fällt ohne Wiederholung in den ersten 24–48 Stunden steil ab. Wer alles in einer einzigen Marathonsitzung vor der Klausur paukt (*Cramming*), merkt es sich vielleicht bis morgen früh — aber eine Woche später ist fast alles weg.',
                  analogy: 'Wie ein unverdichteter Trampelpfad im Wald: Einmal 20× hin und her laufen sieht man heute, aber nach einem Monat überwuchert wieder alles.',
                  takeaway: 'Verteilte Lernzeit schlägt gleiche Gesamtzeit am Stück um Längen.',
                  check: {
                    type: 'tf',
                    statement: '4 Stunden am Stück am Vorabend bringen fürs Langzeitgedächtnis genauso viel wie 4 × 1 Stunde über zwei Wochen verteilt.',
                    answer: false,
                    why: 'Falsch — beim Bulimie-Lernen fällt die Vergessenskurve nach der Prüfung extrem schnell wieder ab.',
                  },
                },
                {
                  title: 'Wie FSRS in Merkora dein Gedächtnis modelliert',
                  text: 'Moderne Algorithmen wie **FSRS** merken sich für jede Karte zwei Werte: wie **schwierig** sie für dich ist und wie **stabil** sie gerade sitzt. Auf *Einfach* springt das Intervall stark nach vorn, auf *Nochmal* kommt die Karte kurzfristig zurück — genau kurz vorm Vergessen.',
                  pitfall: 'Bewusst ehrlich bewerten (*Nochmal* statt schönreden *Gut*), sonst rechnet der Algorithmus mit zu langen Pausen.',
                  takeaway: 'Spaced Repetition reduziert deine Gesamtlernzeit drastisch, weil leichte Karten kaum noch auftauchen.',
                  check: {
                    type: 'tf',
                    statement: 'Bei FSRS wachsen die Abstände einer sicher gewussten Karte automatisch immer weiter an.',
                    answer: true,
                    why: 'Stimmt! Mit jeder erfolgreichen Wiederholung steigt die Gedächtnis-Stabilität.',
                  },
                },
              ],
              figures: [
                {
                  caption: 'Ohne Wiederholung fällt Wissen schnell ab — jede geplante Wiederholung flacht die Kurve deutlich ab.',
                  diagram: {
                    type: 'axes',
                    title: 'Erinnerung nach Lernen (Vergessenskurve)',
                    x: 'Zeit (Tage)',
                    y: 'Behaltener Stoff (%)',
                    shape: 'fallend',
                    marks: [
                      { at: 20, label: 'Tag 1–2: steiler Abfall' },
                      { at: 65, label: 'Spaced Repetition flacht ab' },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Wie sich 5 Wiederholungen über 4 Wochen clever aufbauen lassen.',
                steps: [
                  'Tag 1: Neu lernen + erste kurze Festigung (10 Min.).',
                  'Tag 2 & Tag 5: Frühe Abrufe flachen die steile Vergessenskurve ab.',
                  'Tag 12 & Tag 26: Die Erinnerung sitzt stabil — die Lücken dazwischen wachsen automatisch.',
                ],
                answer: 'Wenige Minuten verteilt über den Monat halten über 90 % prüfungsbereit.',
              },
              labs: [],
              tasks: [
                {
                  type: 'multi',
                  prompt: 'Welche Aussagen zu Spaced Repetition (FSRS) stimmen?',
                  options: [
                    'Schwierige Karten kommen häufiger, leichte immer seltener',
                    'Kurz vorm Vergessen abzurufen stärkt die Erinnerung besonders stark',
                    'Am Abend vor der Klausur 12 Stunden pauken ist fürs Langzeitgedächtnis am besten',
                  ],
                  correct: [0, 1],
                  hints: ['Verteilte Wiederholungen schlagen nächtliches Bulimie-Lernen klar.'],
                },
                {
                  type: 'estimate',
                  prompt: 'Wenn du eine Karte nach 1 Tag, dann nach 3 Tagen, dann nach 9 Tagen sicher abrufst (Stabilität verdreifacht sich etwa): Ungefähr nach wie vielen Tagen wäre bei weiterhin guter Antwort der **nächste** sinnvolle Abstand?',
                  min: 5,
                  max: 45,
                  step: 1,
                  unit: 'Tage',
                  answer: 27,
                  tolerance: 4,
                  hints: ['`9 × 3 = ?`'],
                },
                {
                  type: 'spotError',
                  prompt: 'Welche Angewohnheit macht Spaced Repetition im Alltag unwirksam?',
                  steps: [
                    'Ich lerne Karteikarten mit FSRS jeden Tag 10 Minuten.',
                    'Bei einer Karte rate ich falsch, denke aber: „Ach, das hatte ich eigentlich gewusst!“',
                    'Deshalb klicke ich trotzdem auf „Einfach“, um schneller fertig zu werden.',
                  ],
                  errorIndex: 2,
                  fixes: [
                    '„Einfach“ schiebt die Karte wochenlang weg — unehrliches Bewerten verhindert die nötige frühe Wiederholung (ehrlich *Nochmal* drücken)!',
                    'Jeden Tag 10 Minuten üben ist zu wenig, man muss 3 Stunden täglich lernen.',
                    'Karteikarten dürfen nie gemischt werden.',
                  ],
                  correctFix: 0,
                  hints: ['Was passiert mit dem nächsten Intervall, wenn du auf eine falsche Karte „Einfach“ klickst?'],
                },
              ],
            }),
          },
          {
            id: 'mlrn-l3',
            title: 'Interleaving & Fokus-Blöcke',
            goal: 'Themen klug mischen und Ablenkung reduzieren.',
            set: makeSet('mlrn-l3-set', now, {
              kind: 'general',
              topic: 'Fokus & Interleaving',
              intro: 'Gemischtes Üben zwingt dein Gehirn zu entscheiden, *welche* Strategie gerade passt.',
              style: 'classic',
              bites: [
                {
                  title: 'Block-Üben vs. Interleaving: Warum Mischen klüger macht',
                  text: 'Wer 20× denselben Aufgabentyp (`AAA BBB CCC`) rechnet, arbeitet irgendwann wie auf Autopilot. Beim **Interleaving** mischst du verwandte Typen (`ABC BCA CAB`): Du übst nicht nur die Rechnung, sondern auch das wichtigste Prüfungsskill — **erkennen, welche Methode überhaupt gebraucht wird**.',
                  analogy: 'Im Tennis bringt es wenig, 100 Vorhandbälle auf genau denselben Punkt zu schlagen — im Match weißt du vorher nicht, ob Vorhand, Rückhand oder Stopp kommt.',
                  pitfall: 'Gemischtes Üben fühlt sich anfangs etwas schwerer an als Block-Üben, schneidet in unangekündigten Prüfungen aber deutlich besser ab.',
                  takeaway: 'Sobald die Grundlagen stehen, verschiedene Aufgabentypen bunt mischen.',
                  check: {
                    type: 'choice',
                    q: 'Was trainiert „Interleaving“ besonders im Vergleich zum reinen Block-Üben?',
                    options: [
                      'Man schreibt schneller mit der Tastatur',
                      'Das Auswählen der passenden Lösungsstrategie pro Aufgabe',
                      'Man braucht gar keine Pausen mehr',
                    ],
                    correct: 1,
                    why: 'In Prüfungen steht über der Aufgabe selten „Verwende Formel B“ — genau diese Auswahl trainiert Interleaving.',
                  },
                },
                {
                  title: 'Attention Residue & echte Fokus-Blöcke',
                  text: 'Jeder kurze Blick aufs Handy („nur 10 Sekunden Chat“) hinterlässt sogenannte **Attention Residue**: Ein Teil deiner Aufmerksamkeit klebt noch Minuten später am Thema zuvor. Darum wirken **klare 25–45-Minuten-Fokusblöcke** mit anschließender bildschirmfreier Pause so stark.',
                  takeaway: 'Handy in der Lernphase aus dem Blickfeld — in der Pause dafür bewusst entspannen.',
                  check: {
                    type: 'tf',
                    statement: 'Kurzes Nachrichten-Checken alle paar Minuten kostet deutlich mehr kognitive Leistung als nur die reine Tippzeit.',
                    answer: true,
                    why: 'Genau — jeder Kontextwechsel hinterlässt „Aufmerksamkeits-Reste“ (Attention Residue).',
                  },
                },
              ],
              figures: [
                {
                  caption: 'Mischen statt Stumpfsinn: Warum Interleaving auf Prüfungen vorbereitet.',
                  diagram: {
                    type: 'compare',
                    title: 'Block-Üben vs. Interleaving',
                    columns: [
                      { title: 'Block (AAA BBB)', items: ['Autopilot ohne Nachdenken', 'Methode ist schon bekannt', 'Fühlt sich leicht an'] },
                      { title: 'Interleaving (ABC BCA)', items: ['Trainiert Strategiewahl', 'Stärkere Unterscheidung', 'Top-Transfer in Klausuren'] },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Mathe- oder Programmierübungen für eine gemischte Klausur trainieren.',
                steps: [
                  'Handy stumm und in die Tasche legen, 25-Min.-Timer starten.',
                  'Statt 10× Typ A hintereinander: je 2–3 gemischte Aufgaben aus alten Übungsblättern lösen.',
                  'In 5 Min. Pause kurz bewegen statt Social Media, danach im zweiten Block Fehler gezielt nachbereiten.',
                ],
                answer: 'Hohe Konzentration + echtes Prüfungs-Entscheidungstraining.',
              },
              labs: [],
              tasks: [
                {
                  type: 'order',
                  prompt: 'Ordne eine effiziente 45-Minuten-Lerneinheit.',
                  items: ['Handy außer Sichtweite & konkretes Ziel setzen', '25 Min. aktives Abrufen / Aufgaben lösen', '5 Min. kurze Bildschirmpause ohne Scrollen', '15 Min. Fehlerkarten gezielt wiederholen'],
                  hints: ['Fokus-Start → Kernarbeit → kurze Erholung → Schwächen schließen.'],
                },
                {
                  type: 'classify',
                  prompt: 'Ordne zu: Block-Üben oder Interleaving / tiefer Fokus?',
                  groups: ['Block / Abgelenkt', 'Interleaving / Fokus'],
                  items: [
                    { text: '20 identische Gleichungen am Stück abarbeiten (AAA)', group: 0 },
                    { text: 'Aufgabentypen A, B, C bunt durcheinander lösen (CAB)', group: 1 },
                    { text: 'Handy im anderen Zimmer, 30 Min. Timer', group: 1 },
                    { text: 'Alle 4 Minuten kurz Social Media checken', group: 0 },
                  ],
                  hints: ['Gemischt + ungestört schlägt Monotonie + Benachrichtigungen.'],
                },
                {
                  type: 'spotError',
                  prompt: 'Was übersieht diese Pausen-Strategie?',
                  steps: [
                    'Ich arbeite hochkonzentriert 30 Minuten lang an schwerer Mathematik.',
                    'In den 5 Minuten Pause scrolle ich sofort durch hunderte Kurzvideos auf dem Handy.',
                    'Das entspannt den Arbeitsspeicher komplett für die nächste Runde.',
                  ],
                  errorIndex: 1,
                  fixes: [
                    'Reizüberflutetes Scrollen flutet das Arbeitsgedächtnis mit neuen Bildern und verhindert Erholung — besser Wasser holen, lüften oder kurz strecken!',
                    'Mathematik braucht überhaupt keine Pausen.',
                    '30 Minuten Fokus sind physikalisch unmöglich.',
                  ],
                  correctFix: 0,
                  hints: ['Erholt sich ein volles Kurzzeitgedächtnis besser bei 50 neuen Videoclips oder bei Ruhe/Bewegung?'],
                },
              ],
            }),
          },
        ],
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 10. Wie das Internet funktioniert (Mini-Starter, ausgebaut)
// =====================================================================
export function buildNetworkMini(now: number): Skill {
  const netSceneDiagram = {
    type: 'scene' as const,
    title: 'Anfrage-Kette im Web',
    actors: [
      { id: 'browser', label: 'Browser', sub: 'Client' },
      { id: 'dns', label: 'DNS-Server', sub: 'Telefonbuch' },
      { id: 'server', label: 'Webserver', sub: 'Port 443' },
    ],
    arrows: [
      { from: 'browser', to: 'dns', label: '1. IP nachschlagen', both: true },
      { from: 'browser', to: 'server', label: '2. TCP + TLS → HTTPS', both: true },
    ],
  };

  return {
    id: 'mini-network',
    starterVersion: STARTER_VERSION,
    topic: 'Netzwerke & Internet-Grundlagen',
    title: 'Wie das Internet funktioniert',
    domain: 'java',
    levels: ['Mini-Skill'],
    targetLevel: 0,
    level: 'Mini-Starter (ohne KI)',
    mini: true,
    status: 'active',
    plan: { approach: 'Drei kompakte Schritte von der Webadresse über DNS, TCP & TLS bis zur fertigen Website – mit Diagrammen & Debugging.' },
    stages: [
      {
        id: 'mnet-st1',
        name: 'Die Reise eines Datenpakets',
        goal: 'DNS, IP, TCP/TLS und HTTP-Codes sicher verstehen.',
        sheet: `# Netzwerke – Mini-Spickzettel

- **DNS:** Übersetzt Domainnamen (\`merkora.app\`) in eine IP-Adresse.
- **IP & Port:** **IP** = Rechner/Hausnummer · **Port** = Dienst/Wohnung (\`80\` HTTP, \`443\` HTTPS, \`22\` SSH).
- **TCP + TLS:** TCP sorgt für verlässliche Paketzustellung (3-Wege-Handshake), TLS für Verschlüsselung.
- **HTTP-Codes:** \`2xx\` Erfolg (\`200 OK\`) · \`3xx\` Weiterleitung · \`4xx\` Client-Fehler (\`404\`, \`401\`) · \`5xx\` Server-Fehler (\`500\`).`,
        lessons: [
          {
            id: 'mnet-l1',
            title: 'Von URL zu HTML: DNS → HTTPS',
            goal: 'Den genauen Ablauf beim Öffnen einer Webseite kennen.',
            set: makeSet('mnet-l1-set', now, {
              kind: 'java',
              topic: 'Anfrage-Kette im Web',
              intro: 'Zwischen Enter-Taste und fertiger Seite laufen blitzschnell vier Schichten zusammen.',
              style: 'classic',
              bites: [
                {
                  title: 'DNS: Das Telefonbuch des Internets',
                  text: 'Computer finden eine Web-Adresse (URL wie `merkora.app`) nicht direkt über den Namen, sondern über numerische **IP-Adressen**. Als allererstes fragt dein Browser deshalb einen **DNS-Server** (*Domain Name System*, das Adressbuch des Internets), welche IP zu diesem Namen gehört.',
                  analogy: 'Wie die Kontaktliste im Handy: Du tippst auf „Lena“ (Domainname), aber im Hintergrund wählt das Netz die eigentliche Telefonnummer (IP).',
                  takeaway: 'Ohne DNS-Auflösung weiß dein Gerät gar nicht, an welche IP das erste Paket geschickt werden soll.',
                  check: {
                    type: 'choice',
                    q: 'Was passiert als **erster** Schritt beim Aufruf einer noch unbekannten URL im Browser?',
                    options: [
                      'Der Server sendet sofort das HTML',
                      'DNS übersetzt den Domainnamen in eine IP-Adresse',
                      'TLS entschlüsselt die Cookies',
                    ],
                    correct: 1,
                    why: 'Bevor irgendeine Verbindung zum Zielserver aufgebaut wird, braucht der Client zuerst dessen IP per DNS.',
                  },
                },
                {
                  title: 'TCP-Handshake & TLS-Verschlüsselung',
                  text: 'Sobald die IP feststeht, öffnen Client und Server eine verlässliche **TCP-Verbindung** (*Transmission Control Protocol* = gesicherter Paketaustausch per „Hallo — Hallo gehört — Alles klar“ 3-Wege-Handshake). Bei **HTTPS** folgt direkt danach der **TLS-Handshake** (*Transport Layer Security*): Das Server-Zertifikat wird geprüft und ein geheimer Sitzungsschlüssel ausgehandelt.',
                  pitfall: 'Erst wenn sowohl TCP als auch TLS stehen, sendet der Browser die eigentliche `GET /`-Anfrage — sonst wären URL-Pfad und Cookies unverschlüsselt sichtbar.',
                  takeaway: 'Reihenfolge merken: **DNS → TCP → TLS → HTTP GET**.',
                  check: {
                    type: 'tf',
                    statement: 'Bei HTTPS beginnt der TLS-Schutz erst, nachdem die TCP-Verbindung grundsätzlich aufgebaut wurde.',
                    answer: true,
                    why: 'Stimmt! TCP baut den verlässlichen Transportkanal auf, TLS verschlüsselt anschließend darüber.',
                  },
                },
              ],
              figures: [{ diagram: netSceneDiagram, caption: 'Zusammenspiel von Browser, DNS-Server und Webserver.' }],
              example: {
                problem: 'Aufruf von `https://example.com/start` im Zeitraffer nachvollziehen.',
                steps: [
                  '1. DNS liefert z. B. `93.184.216.34` zurück.',
                  '2. TCP-Handshake (SYN → SYN-ACK → ACK) öffnet den Kanal zu Port 443.',
                  '3. TLS prüft das Zertifikat und verschlüsselt den Tunnel.',
                  '4. Browser sendet `GET /start` und empfängt das HTML.',
                ],
                answer: 'Alles dauert bei guter Verbindung oft nur 30–80 Millisekunden.',
              },
              labs: [],
              tasks: [
                {
                  type: 'order',
                  prompt: 'Bringe die Schritte beim Öffnen von `https://merkora.app` in die richtige Reihenfolge.',
                  items: ['DNS schlägt die IP-Adresse nach', 'TCP-Handshake baut die Verbindung auf', 'TLS verschlüsselt die Verbindung', 'HTTPS GET lädt die Webseite'],
                  hints: ['Adresse finden → Leitung öffnen → Schloss anbringen → Daten holen.'],
                },
                makeLabelTask(
                  'Beschrifte die drei beteiligten Rollen in der Web-Anfrage.',
                  netSceneDiagram,
                  [0, 1, 2],
                  ['Wer startet die Anfrage, wer schlägt IPs nach, wer liefert die Seite auf Port 443?'],
                ),
                {
                  type: 'spotError',
                  prompt: 'Welcher Sicherheitsfehler steckt in diesem Verbindungsablauf?',
                  steps: [
                    '1. Browser holt die IP über DNS.',
                    '2. Browser öffnet per TCP Port 443.',
                    '3. Browser sendet sofort Passwort & GET-Anfrage im Klartext und startet erst *danach* TLS.',
                  ],
                  errorIndex: 2,
                  fixes: [
                    'Der **TLS-Handshake** (Verschlüsselung + Zertifikatscheck) muss *vor* jeder HTTP-Anfrage stehen — sonst fliegt das Passwort im Klartext übers Netz!',
                    'DNS kommt erst nach HTTP GET.',
                    'HTTPS läuft über Port 22.',
                  ],
                  correctFix: 0,
                  hints: ['Wann werden URL-Pfad, Cookies und Passwörter übertragen?'],
                },
              ],
            }),
          },
          {
            id: 'mnet-l2',
            title: 'IP-Adressen & Ports',
            goal: 'Gerät (IP) und Dienst (Port) sauber unterscheiden.',
            set: makeSet('mnet-l2-set', now, {
              kind: 'java',
              topic: 'IP & Ports',
              intro: 'Die IP-Adresse ist die Hausnummer des Rechners, der Port die Wohnungsnummer des Programms.',
              style: 'classic',
              bites: [
                {
                  title: 'IPv4 vs. IPv6: Jedes Gerät hat eine Adresse',
                  text: 'Eine **IP-Adresse** identifiziert ein Gerät im Netzwerk — z. B. `192.168.1.42` (IPv4, 32 Bit) oder `2001:db8::1` (IPv6, 128 Bit). Im privaten WLAN nutzt dein Router **NAT**, damit mehrere Geräte über eine einzige öffentliche IP ins Internet gehen können.',
                  takeaway: 'Die IP-Adresse bringt das Datenpaket bis zum richtigen **Computer**.',
                  check: {
                    type: 'tf',
                    statement: 'IPv4-Adressen bestehen aus 4 Bytes (32 Bit) und sind deshalb weltweit knapp geworden.',
                    answer: true,
                    why: 'Genau — 32 Bit ergeben rund 4,3 Milliarden Adressen, weshalb IPv6 (128 Bit) eingeführt wurde.',
                  },
                },
                {
                  title: 'Ports: Die richtige Tür am Rechner finden',
                  text: 'Auf demselben Server laufen oft mehrere Dienste gleichzeitig (Webserver, Datenbank, SSH). Ein **Port** (Zahl `0–65535`) sorgt dafür, dass ein Paket genau bei der richtigen Anwendung landet: HTTP nutzt Port `80`, HTTPS Port `443` und SSH Port `22`.',
                  analogy: 'Die IP ist die Postanschrift des Hochhauses, der Port der Name am Briefkasten (Wohnung 443).',
                  takeaway: '**IP + Port** zusammen bilden einen eindeutigen Endpunkt (Socket), z. B. `127.0.0.1:5173`.',
                  check: {
                    type: 'choice',
                    q: 'Welchen Standard-Port verwendet verschlüsseltes **HTTPS**?',
                    options: ['22', '80', '443'],
                    correct: 2,
                    why: 'Port 80 ist unverschlüsseltes HTTP, Port 443 HTTPS und Port 22 SSH.',
                  },
                },
              ],
              figures: [
                {
                  caption: 'Wie Paketadressierung im Netz geschichtet ist: erst der Rechner, dann die App.',
                  diagram: {
                    type: 'layers',
                    title: 'Adressierung: IP + Port',
                    layers: [
                      { label: 'Anwendung / Dienst', note: 'z. B. HTTPS-Webserver oder Datenbank' },
                      { label: 'Port (0–65535)', note: 'z. B. 443 (HTTPS), 80 (HTTP), 22 (SSH)' },
                      { label: 'IP-Adresse', note: 'z. B. 127.0.0.1 (Zielrechner im Netz)' },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Warum kann ein lokaler Server unter `http://localhost:5173` laufen, obwohl auf Port 80 nichts antwortet?',
                steps: [
                  '`localhost` (`127.0.0.1`) zeigt immer auf deinen eigenen Rechner (Loopback).',
                  '`:5173` adressiert gezielt den Prozess, der auf Port 5173 lauscht.',
                ],
                answer: 'Mehrere Server können problemlos parallel auf demselben Rechner laufen — solange jeder einen eigenen Port nutzt.',
              },
              labs: [],
              tasks: [
                {
                  type: 'cloze',
                  prompt: 'Fülle die Standard-Begriffe der Netzwerkwelt aus.',
                  text: 'Während {{1}} Namen wie example.com in eine IP übersetzt, schützt {{2}} die Daten unterwegs durch Verschlüsselung.',
                  gaps: [['DNS'], ['TLS', 'HTTPS']],
                  distractors: ['SQL', 'RAM'],
                  hints: ['Domain Name System und Transport Layer Security.'],
                },
                {
                  type: 'classify',
                  prompt: 'Ordne die bekannten Standard-Ports ihren Diensten zu.',
                  groups: ['HTTPS (verschlüsseltes Web)', 'HTTP (unverschlüsselt)', 'SSH (Fernzugriff)'],
                  items: [
                    { text: 'Port 443', group: 0 },
                    { text: 'Port 80', group: 1 },
                    { text: 'Port 22', group: 2 },
                  ],
                  hints: ['`80` ist altes HTTP, `443` verschlüsseltes HTTPS.'],
                },
                {
                  type: 'spotError',
                  prompt: 'Warum kollidiert dieser Server-Startplan?',
                  steps: [
                    'Auf einem Server läuft bereits ein Web-Dienst auf IP 10.0.0.5, Port 443.',
                    'Ein zweiter unabhängiger Prozess soll ebenfalls auf derselben IP 10.0.0.5 und ebenfalls genau Port 443 lauschen.',
                    'Beide Prozesse teilen sich automatisch exakt denselben Port gleichzeitig.',
                  ],
                  errorIndex: 2,
                  fixes: [
                    'Auf derselben IP kann pro Port gleichzeitig nur **ein** Prozess lauschen — der zweite braucht einen freien Port (z. B. `8443`)!',
                    'Eine IP-Adresse hat nur genau 1 Port.',
                    'Port 443 ist für SSH reserviert.',
                  ],
                  correctFix: 0,
                  hints: ['Kann auf einer Briefkasten-Nummer zweimal unabhängig gelauscht werden?'],
                },
              ],
            }),
          },
          {
            id: 'mnet-l3',
            title: 'HTTP-Statuscodes lesen',
            goal: '200, 404 und 500 sofort richtig einordnen.',
            set: makeSet('mnet-l3-set', now, {
              kind: 'java',
              topic: 'HTTP Statuscodes',
              intro: 'Die erste Ziffer verrät schon die Kategorie: 2xx Erfolg, 4xx Client-Fehler, 5xx Server-Fehler.',
              style: 'classic',
              bites: [
                {
                  title: 'Die 5 Gruppen auf einen Blick',
                  text: 'Jede HTTP-Antwort (z. B. von einer Website oder Schnittstelle / API) beginnt mit einem 3-stelligen Statuscode. Schon die **erste Ziffer** verrät die Bedeutung: `2xx` = hat geklappt (`200 OK`, `201 Created`), `3xx` = woanders suchen (Weiterleitung), `4xx` = Fehler auf **Client-Seite**, `5xx` = Fehler auf **Server-Seite**.',
                  analogy: 'Wie im Restaurant: `200` = Essen wird serviert, `404` = Gericht gibt es auf der Karte nicht (deine Bestellung), `500` = Herd in der Küche ausgefallen (Serverproblem).',
                  takeaway: '`2xx` gut · `3xx` Umleitung · `4xx` Anfrage/Client-Problem · `5xx` Server-Problem.',
                  check: {
                    type: 'choice',
                    q: 'Ein API-Aufruf liefert `502 Bad Gateway`. Wo liegt wahrscheinlich das Problem?',
                    options: ['Beim Nutzer-Browser bzw. Tippfehler in der Anfrage', 'Auf der Server-/Backend-Seite', 'Erfolgreiche Weiterleitung'],
                    correct: 1,
                    why: 'Alle Codes mit einer `5` vorne (`5xx`) zeigen einen Fehler beim Server oder Upstream-Dienst an.',
                  },
                },
                {
                  title: '401 vs. 403 vs. 404 unterscheiden',
                  text: 'Beim Web-Debugging begegnen dir drei `4xx`-Codes besonders oft: `401 Unauthorized` heißt *„Ich kenne dich noch nicht (Login/Token fehlt)“*, `403 Forbidden` heißt *„Ich kenne dich, aber du darfst hier nicht rein“* und `404 Not Found` bedeutet *„Diese Adresse existiert nicht“*.',
                  pitfall: '`401` heißt historisch „Unauthorized“, meint aber eigentlich **Unauthenticated** (nicht angemeldet)!',
                  takeaway: '`401` = Einloggen nötig · `403` = keine Berechtigung · `404` = Pfad existiert nicht.',
                  check: {
                    type: 'tf',
                    statement: 'Statuscode `404` bedeutet, dass die angeforderte Ressource auf dem Server nicht gefunden wurde.',
                    answer: true,
                    why: 'Richtig! Häufig wegen eines Tippfehlers in der URL oder einer gelöschten Seite.',
                  },
                },
              ],
              figures: [
                {
                  caption: 'Schnell-Diagnose nach der ersten Ziffer des HTTP-Statuscodes.',
                  diagram: {
                    type: 'decision',
                    title: 'HTTP-Fehler eingrenzen',
                    question: 'Beginnt der Code mit 5xx?',
                    yes: 'Server / Backend prüfen',
                    no: { question: 'Beginnt er mit 4xx?', yes: 'Client: URL (404) / Login (401/403)', no: '2xx OK oder 3xx Redirect' },
                  },
                },
              ],
              example: {
                problem: 'Fehleranalyse im Netzwerk-Tab: Warum schlägt ein API-Fetch fehl?',
                steps: [
                  'Bei `404`: URL-Pfad, Schreibweise oder Route prüfen.',
                  'Bei `401` / `403`: API-Key, Login-Session oder Berechtigung prüfen.',
                  'Bei `500`: Server-Logs anschauen — hier liegt ein Absturz im Backend vor.',
                ],
                answer: 'Ein Blick auf die erste Ziffer zeigt sofort, ob du im Frontend oder im Backend suchen musst.',
              },
              labs: [],
              tasks: [
                {
                  type: 'classify',
                  prompt: 'Ordne die bekannten HTTP-Codes richtig zu.',
                  groups: ['Erfolg (2xx)', 'Client-Problem (4xx)', 'Server-Problem (5xx)'],
                  items: [
                    { text: '200 OK', group: 0 },
                    { text: '404 Not Found', group: 1 },
                    { text: '500 Internal Server Error', group: 2 },
                    { text: '401 Unauthorized', group: 1 },
                  ],
                  hints: ['2 = gut, 4 = deine Anfrage, 5 = der Server.'],
                },
                {
                  type: 'scenario',
                  prompt: 'In deiner App scheitert beim Speichern ein API-Aufruf mit `401 Unauthorized`. Wo suchst du zuerst?',
                  start: 'api_1',
                  nodes: [
                    {
                      id: 'api_1',
                      text: 'Die Konsole meldet `POST /api/notes → 401 Unauthorized`. Welchen Schritt prüfst du zuerst?',
                      choices: [
                        { text: 'Ob das Login-Token / der API-Key fehlt oder abgelaufen ist.', next: 'api_2_ok', score: 2, feedback: 'Volltreffer! `401` bedeutet fehlende oder ungültige Authentifizierung.' },
                        { text: 'Die Server-Festplatte auf physische Defekte untersuchen.', next: 'api_2_bad', score: 0, feedback: 'Hardwareprobleme wären ein `5xx`-Fehler, kein `401`!' },
                      ],
                    },
                    {
                      id: 'api_2_ok',
                      text: 'Mit gültigem Token kommt nun `403 Forbidden`. Was heißt das?',
                      choices: [
                        { text: 'Du bist erkannt, hast für diese Ressource aber keine Berechtigung (Rechte/Rolle prüfen).', next: 'api_end_good', score: 2, feedback: 'Genau richtig unterschieden zwischen 401 und 403!' },
                        { text: 'Die URL hat einen Tippfehler.', next: 'api_end_mid', score: 0, feedback: 'Tippfehler in der URL wären eher `404`.' },
                      ],
                    },
                    {
                      id: 'api_2_bad',
                      text: 'Die Festplatte ist intakt, der Fehler bleibt `401`. Was zeigt dir der Statuscode?',
                      choices: [
                        { text: '`4xx` weist auf die Anfrage selbst (Client/Auth) hin.', next: 'api_end_mid', score: 1, feedback: 'Genau — erste Ziffer `4` spart langes Suchen!' },
                        { text: 'Vermutlich ist der Monitor defekt.', next: 'api_end_bad', score: 0, feedback: 'Der Statuscode kommt direkt über HTTP vom Server.' },
                      ],
                    },
                    { id: 'api_end_good', text: 'Sauber gedebuggt: 401 (Wer bist du?) vs. 403 (Darfst du das?) sicher auseinandergehalten.', choices: [] },
                    { id: 'api_end_mid', text: 'Gute Orientierung an den HTTP-Klassen!', choices: [] },
                    { id: 'api_end_bad', text: 'Ein Blick auf die erste Ziffer (4 = Client, 5 = Server) führt sofort in die richtige Richtung.', choices: [] },
                  ],
                  hints: ['`4xx` = Anfrage-Problem; `401` = Anmeldung fehlt, `403` = keine Rechte.'],
                },
                {
                  type: 'spotError',
                  prompt: 'Wo liegt das Missverständnis beim Statuscode?',
                  steps: [
                    'Unser Backend wirft beim Speichern eine Datenbank-Exception.',
                    'Der Server liefert deshalb HTTP `500 Internal Server Error` zurück.',
                    'Das bedeutet laut Code, der Nutzer hat sich beim URL-Tippen verschrieben.',
                  ],
                  errorIndex: 2,
                  fixes: [
                    '`500` ist ein **`5xx`-Serverfehler** (Backend-Absturz) — ein URL-Tippfehler des Clients wäre `404`!',
                    '`500` bedeutet alles erfolgreich gespeichert.',
                    'Datenbankfehler liefern `200 OK`.',
                  ],
                  correctFix: 0,
                  hints: ['Vergleiche `4xx` vs. `5xx`.'],
                },
              ],
            }),
          },
        ],
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 11. Weltgeschichte im Überblick (NEU – Mini-Starter mit Zeitleisten-Labor!)
// =====================================================================
export function buildHistoryMini(now: number): Skill {
  return {
    id: 'mini-history',
    starterVersion: STARTER_VERSION,
    topic: 'Weltgeschichte im Überblick',
    title: 'Weltgeschichte im Überblick',
    domain: 'general',
    levels: ['Mini-Skill'],
    targetLevel: 0,
    level: 'Mini-Starter (ohne KI)',
    mini: true,
    status: 'active',
    plan: { approach: 'Von der Antike über Buchdruck & Aufklärung bis 1989 — mit eingebautem Zeitleisten-Labor zum interaktiven Sortieren.' },
    stages: [
      {
        id: 'mhis-st1',
        name: 'Vier große Epochen verstehen',
        goal: 'Schlüsselereignisse zeitlich einordnen und Ursache-Wirkung-Ketten erkennen.',
        sheet: `# Weltgeschichte – Mini-Spickzettel

- **Antike (ca. 800 v. Chr. – 476 n. Chr.):** Griechische Demokratie (ca. 508 v. Chr.), Römische Republik → Kaiserreich (44 v. Chr.)
- **Mittelalter (476 – ca. 1492):** Untergang Westroms (476) · Karl der Große (800) · Gutenberg-Buchdruck (~1450)
- **Frühe Neuzeit (1492 – 1789):** Reformation (1517) · Aufklärung · Französische Revolution (1789)
- **Moderne (ab 1789):** Industrialisierung · Ende 2. WK & UNO (1945) · Mauerfall (1989)`,
        lessons: [
          {
            id: 'mhis-l1',
            title: 'Antike bis Mittelalter (508 v. Chr. – 800)',
            goal: 'Den Übergang von Antike zum europäischen Mittelalter zeitlich greifen.',
            set: makeSet('mhis-l1-set', now, {
              kind: 'general',
              topic: 'Antike & frühes Mittelalter',
              intro: 'Erkunde unten auf der Zeitleiste die ersten Stationen von der attischen Demokratie bis Karl dem Großen.',
              style: 'classic',
              bites: [
                {
                  title: 'v. Chr. zählt rückwärts auf null zu!',
                  text: 'Bei Jahreszahlen **vor Christus** liegt ein größerer Zahlenwert *weiter zurück* in der Vergangenheit: `508 v. Chr.` (Athen) geschah also fast **460 Jahre vor** `44 v. Chr.` (Caesar).',
                  analogy: 'Wie Minusgrade oder der Zahlenstrahl links von 0: `-508` liegt weiter links (früher) als `-44`.',
                  takeaway: 'Von `-508` über `0` nach `+476` wächst die Zeit von links nach rechts.',
                  check: {
                    type: 'tf',
                    statement: 'Die Reformen in Athen (508 v. Chr.) fanden früher statt als die Ermordung Caesars (44 v. Chr.).',
                    answer: true,
                    why: 'Ja! 508 v. Chr. liegt über 460 Jahre vor 44 v. Chr.',
                  },
                },
                {
                  title: '476 & 800: Zäsur zur mittelalterlichen Ordnung',
                  text: 'Historiker setzen traditionell `476` (Absetzung des letzten weströmischen Kaisers) als Grenze zwischen **Antike** und **Mittelalter**. Mit der Kaiserkrönung **Karls des Großen (800)** entstand im Fränkischen Reich ein neues christlich-westliches Großreich.',
                  takeaway: '`476` gilt klassisch als Beginn des Mittelalters; `800` als Höhepunkt des frühen Kaisertums.',
                  check: {
                    type: 'choice',
                    q: 'Welches Jahr markiert traditionell den Übergang von der Antike ins Mittelalter?',
                    options: ['44 v. Chr.', '476 n. Chr.', '1450 n. Chr.'],
                    correct: 1,
                    why: '476 n. Chr. endete das Weströmische Reich.',
                  },
                },
              ],
              figures: [
                {
                  caption: 'Schlüsseldaten von Athen bis zum frühen Mittelalter.',
                  diagram: {
                    type: 'timeline',
                    title: 'Antike → Frühmittelalter',
                    events: [
                      { when: '508 v. Chr.', label: 'Attische Demokratie' },
                      { when: '44 v. Chr.', label: 'Tod Caesars (Rom)' },
                      { when: '476', label: 'Ende Westrom' },
                      { when: '800', label: 'Karl der Große' },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Wie viele Jahre liegen zwischen dem Tod Caesars (`44 v. Chr.`) und dem Ende Westroms (`476 n. Chr.`)?',
                steps: [
                  'Bis zur Zeitenwende: `44 Jahre`',
                  'Ab der Zeitenwende: `476 Jahre`',
                  'Zusammen (kein Jahr 0 dazwischen, grob): `44 + 476 = 520 Jahre`',
                ],
                answer: 'Rund `520 Jahre` — über ein halbes Jahrtausend römische Kaiserzeit.',
              },
              labs: [{ type: 'timeline', presetId: 'tl_history_modern', mode: 'view', ask: 'Klicke im Zeitleisten-Labor durch die Epochen von Antike bis Moderne.' }],
              tasks: [
                {
                  type: 'order',
                  prompt: 'Bringe diese frühen Meilensteine in die richtige zeitliche Reihenfolge.',
                  items: [
                    'Attische Demokratie in Athen (508 v. Chr.)',
                    'Ermordung Julius Caesars (44 v. Chr.)',
                    'Untergang Westroms / Beginn Mittelalter (476)',
                    'Kaiserkrönung Karls des Großen (800)',
                  ],
                  hints: ['Große `v. Chr.`-Zahlen stehen ganz am Anfang!'],
                },
                {
                  type: 'calc',
                  problem: 'In welchem Jahr wurde Karl der Große in Rom zum Kaiser gekrönt?',
                  answer: { type: 'number', value: '800', tolerance: 0 },
                  hints: ['Eine runde Jahrhundertzahl am Ende des 8. Jahrhunderts.'],
                  steps: ['Weihnachten `800` n. Chr.'],
                },
                {
                  type: 'spotError',
                  prompt: 'Finde den Datums-Denkfehler in dieser Schüler-Notiz.',
                  steps: [
                    '508 v. Chr. begannen demokratische Reformen in Athen.',
                    '44 v. Chr. starb Julius Caesar in Rom.',
                    'Weil 44 kleiner ist als 508, lebte Caesar natürlich Jahrhunderte *vor* der athenischen Demokratie.',
                  ],
                  errorIndex: 2,
                  fixes: [
                    'Bei `v. Chr.` liegt die **größere** Zahl weiter in der Vergangenheit — Athen (508 v. Chr.) war lange *vor* Caesar (44 v. Chr.)!',
                    'Caesar starb erst 1450.',
                    '508 v. Chr. liegt nach Christi Geburt.',
                  ],
                  correctFix: 0,
                  hints: ['Stell dir einen Zahlenstrahl mit `-508` und `-44` vor!'],
                },
              ],
            }),
          },
          {
            id: 'mhis-l2',
            title: 'Buchdruck, Reformation & 1789',
            goal: 'Wie eine Medientechnik (1450) Umbrüche bis zur Französischen Revolution beschleunigte.',
            set: makeSet('mhis-l2-set', now, {
              kind: 'general',
              topic: 'Frühe Neuzeit & Aufklärung',
              intro: 'Ohne den Buchdruck mit beweglichen Lettern hätten sich Reformation und Aufklärung kaum in Windeseile verbreitet.',
              style: 'classic',
              bites: [
                {
                  title: 'Gutenberg (ca. 1450): Das erste Massenmedium',
                  text: 'Vor Johannes Gutenberg musste jedes Buch monatelang von Hand abgeschrieben werden. Mit gegossenen **beweglichen Metalllettern** ließen sich Flugblätter und Bücher plötzlich günstig vervielfältigen — die Alphabetisierung und Verbreitung neuer Ideen explodierten.',
                  analogy: 'Der Buchdruck war für das 15. Jahrhundert das, was später Internet & Smartphone für das 21. Jahrhundert wurden.',
                  takeaway: 'Um `1450`: Gutenberg → rasend schnelle Verbreitung von Texten in ganz Europa.',
                  check: {
                    type: 'choice',
                    q: 'Welcher Meilenstein ermöglichte um `1450` die rasche Verbreitung von Flugschriften in Europa?',
                    options: ['Die Dampfmaschine', 'Der Buchdruck mit beweglichen Lettern', 'Der Telegraf'],
                    correct: 1,
                    why: 'Johannes Gutenberg erfand den Buchdruck mit gegossenen beweglichen Metalllettern um 1450 in Mainz.',
                  },
                },
                {
                  title: '1517 bis 1789: Von der Kirche zur Menschenrechtserklärung',
                  text: '`1517` lösten Martin Luthers Thesen (massenhaft gedruckt!) die **Reformation** und Kirchenspaltung aus. Über zweihundert Jahre später mündete die Aufklärung `1789` in der **Französischen Revolution**: „Freiheit, Gleichheit, Brüderlichkeit“ stürzte die absolutistische Ständeordnung.',
                  pitfall: '`1789` ist das klassische Ende der Frühen Neuzeit und Beginn der **Moderne**!',
                  takeaway: 'Medienwandel (1450) → Glaubensumbruch (1517) → Politischer Umbruch (1789).',
                  check: {
                    type: 'tf',
                    statement: 'Die Französische Revolution begann 1789 und markiert für viele Historiker den Übergang zur Moderne.',
                    answer: true,
                  },
                },
              ],
              figures: [
                {
                  caption: 'Ursache und Wirkung vom Buchdruck bis zu den Menschenrechten.',
                  diagram: {
                    type: 'flow',
                    title: 'Vom Medienwandel zur Revolution',
                    steps: ['Buchdruck (~1450)', 'Reformation (1517)', 'Aufklärung (18. Jh.)', 'Revolution (1789)'],
                  },
                },
              ],
              example: {
                problem: 'Warum verbreiteten sich Luthers Ideen von 1517 innerhalb weniger Wochen statt Jahrzehnten?',
                steps: [
                  'Flugschriften in deutscher Sprache (statt nur Latein) wurden in lokalen Druckereien nachgedruckt.',
                  'Innerhalb von 2 Wochen kursierten die Texte in vielen Städten des Reiches.',
                ],
                answer: 'Buchdruck + Volkssprache machten Wissen erstmalig massentauglich.',
              },
              labs: [],
              tasks: [
                {
                  type: 'cloze',
                  prompt: 'Ergänze die Epochen-Meilensteine.',
                  text: 'Um 1450 revolutionierte {{1}} die Wissensverbreitung; 1789 erschütterte die {{2}} das absolutistische Europa.',
                  gaps: [['Gutenberg', 'der Buchdruck'], ['Französische Revolution']],
                  distractors: ['Karl der Große', 'Reformation'],
                  hints: ['Erfinder aus Mainz; Umbruch in Paris 1789.'],
                },
                {
                  type: 'order',
                  prompt: 'Ordne die vier Umbrüche vom frühesten zum spätesten.',
                  items: [
                    'Buchdruck mit beweglichen Lettern (~1450)',
                    'Beginn der Reformation (1517)',
                    'Französische Revolution (1789)',
                    'Fall der Berliner Mauer (1989)',
                  ],
                  hints: ['1450 → 1517 → 1789 → 1989.'],
                },
                {
                  type: 'spotError',
                  prompt: 'Welcher chronologische Widerspruch steckt hier?',
                  steps: [
                    '1450 entstand der Buchdruck mit beweglichen Lettern.',
                    '1789 begann die Französische Revolution.',
                    'Schon im Jahr 1200 feierten Pariser Revolutionäre den Sturm auf die Bastille mit gedruckten Zeitungen.',
                  ],
                  errorIndex: 2,
                  fixes: [
                    'Beides stimmt zeitlich nicht: Der Sturm auf die Bastille war **1789** — und `1200` gab es in Europa noch keinen Buchdruck!',
                    'Der Buchdruck entstand erst 1945.',
                    'Die Bastille lag in Rom.',
                  ],
                  correctFix: 0,
                  hints: ['Vergleiche die Jahreszahlen `1450` und `1789` mit `1200`.'],
                },
              ],
            }),
          },
          {
            id: 'mhis-l3',
            title: '20. Jahrhundert & Chronologie-Quiz',
            goal: '1945 und 1989 im Kalten Krieg einordnen und im Zeitleisten-Quiz testen.',
            set: makeSet('mhis-l3-set', now, {
              kind: 'general',
              topic: 'Moderne & Kalter Krieg',
              intro: 'Teste direkt im Chronologie-Quiz des Zeitleisten-Labors, wie sicher dein Zeitgefühl sitzt!',
              style: 'classic',
              bites: [
                {
                  title: '1945: Zäsur, UNO & Kalter Krieg',
                  text: 'Mit dem Ende des Zweiten Weltkriegs `1945` wurden die **Vereinten Nationen (UNO)** gegründet. Gleichzeitig zerfiel die Welt für über vier Jahrzehnte in den **Kalten Krieg** zwischen den USA/Westblock und der Sowjetunion/Ostblock — sichtbar geteilt durch den Eisernen Vorhang und ab 1961 die Berliner Mauer.',
                  takeaway: '`1945` = Ende 2. WK + UNO + Beginn der Blockkonfrontation.',
                  check: {
                    type: 'choice',
                    q: 'Welche internationale Organisation wurde direkt nach dem Zweiten Weltkrieg `1945` gegründet?',
                    options: ['Römisches Reich', 'Vereinte Nationen (UNO)', 'Hanse'],
                    correct: 1,
                    why: '1945 entstand die UNO zur Friedenssicherung.',
                  },
                },
                {
                  title: '1989: Das Ende der europäischen Teilung',
                  text: 'Am **9. November 1989** öffnete sich nach friedlichen Protesten die Berliner Mauer (`1989`). Das Datum steht symbolisch für das Ende des Kalten Krieges und den Weg zur deutschen Wiedervereinigung (1990).',
                  pitfall: 'Verwechsle `1989` (Mauerfall) nicht mit `1990` (offizielle Wiedervereinigung am 3. Oktober).',
                  takeaway: '`1945` bis `1989` spannt den Bogen der Nachkriegs-Teilung Europas.',
                  check: {
                    type: 'tf',
                    statement: 'Der Fall der Berliner Mauer fand genau 200 Jahre nach der Französischen Revolution (1789 → 1989) statt.',
                    answer: true,
                    why: 'Genau — ein toller Merk-Anker: `1789 + 200 = 1989`!',
                  },
                },
              ],
              figures: [
                {
                  caption: 'Epochen-Spannweite vom Mittelalter bis zur Gegenwart.',
                  diagram: {
                    type: 'compare',
                    title: 'Zwei Schlüsseljahre des 20. Jahrhunderts',
                    columns: [
                      { title: '1945', items: ['Ende Zweiter Weltkrieg', 'Gründung der UNO', 'Beginn Kalter Krieg'] },
                      { title: '1989', items: ['Friedliche Revolution', 'Fall der Berliner Mauer', 'Ende der Block-Teilung'] },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Schneller Epochen-Check über drei Jahrhunderte.',
                steps: [
                  '`1789` → Französische Revolution (Ende Frühe Neuzeit)',
                  '`1945` → Ende Zweiter Weltkrieg & UNO-Gründung',
                  '`1989` → Mauerfall (exakt 200 Jahre nach 1789)',
                ],
                answer: 'Mit nur 6 Ankerzahlen (`-508, -44, 476, 1450, 1789, 1989`) sitzt das komplette Gerüst.',
              },
              labs: [{ type: 'timeline', presetId: 'tl_history_modern', mode: 'quiz', ask: 'Starte das Chronologie-Quiz im Labor und sortiere die zufälligen Ereignisse ohne Jahreszahl!' }],
              tasks: [
                {
                  type: 'classify',
                  prompt: 'Ordne die Ereignisse ihrer Epoche zu.',
                  groups: ['Antike & Mittelalter', 'Frühe Neuzeit (1492–1789)', 'Moderne (20. Jh.)'],
                  items: [
                    { text: 'Untergang Westroms (476)', group: 0 },
                    { text: 'Luthers Thesen / Reformation (1517)', group: 1 },
                    { text: 'UNO-Gründung (1945)', group: 2 },
                    { text: 'Fall der Berliner Mauer (1989)', group: 2 },
                  ],
                  hints: ['476 = Übergang Mittelalter; 1517 = Frühe Neuzeit; 1945/1989 = 20. Jh.'],
                },
                {
                  type: 'calc',
                  problem: 'Wie viele Jahre liegen zwischen dem Ende des Zweiten Weltkriegs (`1945`) und dem Mauerfall (`1989`)?',
                  answer: { type: 'number', value: '44', tolerance: 0 },
                  hints: ['`1989 - 1945`'],
                  steps: ['`44 Jahre`'],
                },
                {
                  type: 'multi',
                  prompt: 'Welche Ereignisse fanden im 20. Jahrhundert (1901–2000) statt?',
                  options: [
                    'Ende des Zweiten Weltkriegs & UNO-Gründung',
                    'Fall der Berliner Mauer',
                    'Gutenberg-Buchdruck',
                    'Französische Revolution',
                  ],
                  correct: [0, 1],
                  hints: ['Buchdruck (~1450) war im 15. Jh., Französische Revolution (1789) im 18. Jh.'],
                },
              ],
            }),
          },
        ],
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 12. Musiktheorie & Gehör in 15 Minuten (NEU – Mini-Starter mit Noten & Audio!)
// =====================================================================
export function buildMusicMini(now: number): Skill {
  return {
    id: 'mini-music',
    starterVersion: STARTER_VERSION,
    topic: 'Musiktheorie & Gehör',
    title: 'Musiktheorie & Gehör in 15 Minuten',
    domain: 'music',
    levels: ['Mini-Skill'],
    targetLevel: 0,
    level: 'Mini-Starter (ohne KI)',
    mini: true,
    status: 'active',
    plan: { approach: 'Noten lesen, Intervalle direkt im Browser anhören und Dur/Moll-Akkorde selbst am Klavier bauen.' },
    stages: [
      {
        id: 'mmus-st1',
        name: 'Noten, Intervalle & Dreiklänge',
        goal: 'Stammtöne lesen, Abstände hören und Dur vs. Moll sicher unterscheiden.',
        sheet: `# Musiktheorie – Mini-Spickzettel

- **Stammtöne:** \`C – D – E – F – G – A – H\` (international B statt H; in Deutschland ist \`B = H♭\`)
- **Violinschlüssel (G-Schlüssel):** Umschlingt die **2. Linie von unten (\`G4\`)**; Zwischenräume von unten: **F – A – C – E**
- **Wichtige Intervalle (Halbtonschritte):** kleine Terz (**3**) · große Terz (**4**) · reine Quinte (**7**) · Oktave (**12**)
- **Dreiklang:** **Dur** = große Terz (\`+4\`) + kleine Terz (\`+3\` → 0-4-7) · **Moll** = kleine Terz (\`+3\`) + große Terz (\`+4\` → 0-3-7)`,
        lessons: [
          {
            id: 'mmus-l1',
            title: 'Noten lesen & Stammtöne',
            goal: 'Noten im Violinschlüssel sicher benennen und anhören.',
            set: makeSet('mmus-l1-set', now, {
              kind: 'music',
              topic: 'Notenlesen im Violinschlüssel',
              intro: 'Fünf Linien, vier Zwischenräume — mit nur zwei Merkhilfen liest du den Violinschlüssel sofort.',
              style: 'classic',
              bites: [
                {
                  title: 'Violinschlüssel & Merkwort „FACE“',
                  text: 'Der **Violinschlüssel** heißt auch G-Schlüssel, weil sein Kringel genau um die **zweite Linie von unten (`G4`)** schwingt. Die vier Zwischenräume dazwischen ergeben von unten nach oben das englische Wort **F – A – C – E**!',
                  analogy: 'Wie eine Leiter mit Stockwerken: Jede Linie und jeder Zwischenraum ist exakt ein Stammtönen-Schritt höher.',
                  takeaway: '2. Linie = **G**; Zwischenräume von unten = **F – A – C – E**.',
                  check: {
                    type: 'choice',
                    q: 'Welcher Ton liegt auf der zweiten Notenlinie von unten (Mitte des Violinschlüssel-Kringels)?',
                    options: ['E4', 'G4', 'H4'],
                    correct: 1,
                    why: 'Deshalb heißt er auch **G-Schlüssel**!',
                  },
                },
                {
                  title: 'Halbtonschritte & Vorzeichen (# / ♭)',
                  text: 'Zwischen den Stammtönen liegt meist ein Ganzton (2 Halbtöne) – außer zwischen **E–F** und **H–C** (dort fehlt am Klavier die schwarze Taste!). `#` (*-is*) erhöht um 1 Halbton, `♭` (*-es*) senkt um 1 Halbton.',
                  pitfall: 'Achtung im Deutschen: Ein erniedrigtes `H` heißt **B** (nicht Hes!), während im Englischen `H` selbst schon *B* heißt!',
                  takeaway: 'Natürliche Halbtonschritte ohne schwarze Taste: **E–F** und **H–C**.',
                  check: {
                    type: 'tf',
                    statement: 'Zwischen den weißen Tasten `E` und `F` liegt am Klavier genau ein Halbtonschritt.',
                    answer: true,
                    why: 'Richtig! Ebenso zwischen `H` und `C`.',
                  },
                },
              ],
              score: {
                clef: 'treble',
                time: '4/4',
                caption: 'C-Dur-Tonleiter — spiele die Noten ab und achte auf Linien vs. Zwischenräume.',
                items: [
                  { notes: ['C4'], dur: 1, label: 'C' },
                  { notes: ['D4'], dur: 1, label: 'D' },
                  { notes: ['E4'], dur: 1, label: 'E' },
                  { notes: ['F4'], dur: 1, label: 'F' },
                  { notes: ['G4'], dur: 1, label: 'G' },
                  { notes: ['A4'], dur: 1, label: 'A' },
                  { notes: ['H4'], dur: 1, label: 'H' },
                  { notes: ['C5'], dur: 1, label: 'C' },
                ],
              },
              figures: [
                {
                  caption: 'Orientierung im Violinschlüssel: Linien und Zwischenräume wechseln sich ab.',
                  diagram: {
                    type: 'compare',
                    title: 'Violinschlüssel-Anker',
                    columns: [
                      { title: 'Linien (unten → oben)', items: ['1. Linie: E4', '2. Linie: G4 (G-Schlüssel)', '3. Linie: H4'] },
                      { title: 'Zwischenräume (FACE)', items: ['1. Raum: F4', '2. Raum: A4', '3. Raum: C5', '4. Raum: E5'] },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Den Ton auf der 3. Notenlinie von unten bestimmen.',
                steps: [
                  'Anker: 2. Linie ist `G4`.',
                  'Darüber folgt der 2. Zwischenraum (`A4`) und die 3. Linie (`H4`).',
                ],
                answer: 'Auf der mittleren (3.) Linie sitzt `H4`.',
              },
              labs: [],
              tasks: [
                {
                  type: 'music',
                  prompt: 'Lies die markierte Note im Violinschlüssel und wähle ihren Namen.',
                  music: { mode: 'name-note', note: 'G4', clef: 'treble' },
                  hints: ['Sie liegt direkt auf der zweiten Linie (Anker des G-Schlüssels).'],
                  explain: 'Auf der 2. Linie von unten steht das `G4`.',
                },
                {
                  type: 'classify',
                  prompt: 'Ordne die Töne im Violinschlüssel danach, ob sie auf einer **Linie** oder in einem **Zwischenraum** stehen.',
                  groups: ['Auf einer Notenlinie', 'Im Zwischenraum (FACE)'],
                  items: [
                    { text: 'G4 (2. von unten)', group: 0 },
                    { text: 'F4 (1. Zwischenraum)', group: 1 },
                    { text: 'H4 (3. von unten)', group: 0 },
                    { text: 'A4 (2. Zwischenraum)', group: 1 },
                  ],
                  hints: ['Merke dir **FACE** für die vier Zwischenräume!'],
                },
                {
                  type: 'spotError',
                  prompt: 'Welcher Irrtum steckt in dieser Klavier-Regel?',
                  steps: [
                    'Zwischen C und D liegt eine schwarze Taste (2 Halbtöne = Ganzton).',
                    'Zwischen D und E liegt ebenfalls eine schwarze Taste.',
                    'Zwischen E und F liegt genau wie bei C–D eine schwarze Taste (Eis).',
                  ],
                  errorIndex: 2,
                  fixes: [
                    'Zwischen **E und F** (sowie H und C) liegt **keine** schwarze Taste — das ist ein natürlicher Halbtonschritt!',
                    'Zwischen C und D liegt auch keine schwarze Taste.',
                    'Eine Oktave besteht aus 8 Halbtönen.',
                  ],
                  correctFix: 0,
                  hints: ['Schau dir eine Klaviertastatur zwischen E–F und H–C an!'],
                },
              ],
            }),
          },
          {
            id: 'mmus-l2',
            title: 'Intervalle hören & zählen',
            goal: 'Große Terz, reine Quinte und Oktave nach Gehör & Halbtönen erkennen.',
            set: makeSet('mmus-l2-set', now, {
              kind: 'music',
              topic: 'Intervalle & Gehörbildung',
              intro: 'Jeder Abstand zweier Töne hat eine eigene Klangfarbe — höre sie dir oben an und trainiere dein Gehör!',
              style: 'classic',
              bites: [
                {
                  title: 'Die drei wichtigsten Klang-Anker',
                  text: 'Die **reine Quinte (7 Halbtöne, z. B. C–G)** klingt offen und stabil (Star-Wars-Thema). Die **große Terz (4 Halbtöne, C–E)** strahlt hell, die **kleine Terz (3 Halbtöne, C–Es)** klingt weicher/melancholisch.',
                  analogy: 'Wie bekannte Liedanfänge im Kopf als Abkürzung: „Alle meine Entchen“ startet mit Sekunde, Quarte klingt wie „Tatü-Tata“ oder Hochzeitsmarsch!',
                  takeaway: 'Kleine Terz = **3 HT**, große Terz = **4 HT**, reine Quinte = **7 HT**, Oktave = **12 HT**.',
                  check: {
                    type: 'choice',
                    q: 'Wie viele Halbtonschritte liegen zwischen Grundton und **reiner Quinte** (z. B. C → G)?',
                    options: ['5 Halbtöne', '7 Halbtöne', '12 Halbtöne'],
                    correct: 1,
                    why: 'Eine reine Quinte umfasst exakt `7` Halbtonschritte (`C → Cis → D → Dis → E → F → Fis → G`).',
                  },
                },
                {
                  title: 'Oktave = Doppelte Frequenz (12 Halbtöne)',
                  text: 'Nach genau `12` Halbtonschritten erreichst du denselben Tonnamen eine Etage höher (**Oktave**): Die Schwingungsfrequenz hat sich exakt verdoppelt (z. B. `A4 = 440 Hz` → `A5 = 880 Hz`).',
                  takeaway: '`12` Halbtöne = Oktave = Frequenz × 2.',
                  check: {
                    type: 'tf',
                    statement: 'Eine Oktave umfasst 12 Halbtonschritte.',
                    answer: true,
                  },
                },
              ],
              score: {
                clef: 'treble',
                time: '4/4',
                caption: 'Von C4 aus: große Terz (E4), reine Quinte (G4) und Oktave (C5).',
                items: [
                  { notes: ['C4', 'E4'], dur: 2, label: 'gr. Terz' },
                  { notes: ['C4', 'G4'], dur: 2, label: 'Quinte' },
                  { notes: ['C4', 'C5'], dur: 2, label: 'Oktave' },
                ],
              },
              figures: [
                {
                  caption: 'Abstände ab dem Grundton gemessen in Halbtonschritten.',
                  diagram: {
                    type: 'numberline',
                    title: 'Halbtöne ab dem Grundton',
                    min: 0,
                    max: 12,
                    unit: 'HT',
                    marks: [
                      { value: 0, label: 'Prime (0)' },
                      { value: 3, label: 'kl. Terz (3)' },
                      { value: 4, label: 'gr. Terz (4)' },
                      { value: 7, label: 'Quinte (7)' },
                      { value: 12, label: 'Oktave (12)' },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Welches Intervall liegt zwischen `D4` und `A4`?',
                steps: [
                  'Stammtöne zählen (D mitzählen): D (1) – E (2) – F (3) – G (4) – A (5) → also eine **Quinte**.',
                  'Halbtöne prüfen: D→E (+2), E→F (+1), F→G (+2), G→A (+2) = **7 Halbtöne** → **reine Quinte**.',
                ],
                answer: '`reine Quinte`',
              },
              labs: [],
              tasks: [
                {
                  type: 'music',
                  prompt: 'Höre dir den Klang ab `C4` an und erkenne das Intervall.',
                  music: { mode: 'interval-ear', root: 'C4', interval: 'reine Quinte' },
                  hints: ['Offener, stabiler Klang (7 Halbtöne über C).'],
                  explain: 'Das Intervall `C4 → G4` ist eine **reine Quinte**.',
                },
                {
                  type: 'calc',
                  problem: 'Wie viele Halbtonschritte liegen zwischen `C` und seiner **großen Terz** (`E`)?',
                  answer: { type: 'number', value: '4', tolerance: 0 },
                  hints: ['C→Cis (1), →D (2), →Dis (3), →E (4).'],
                  steps: ['`4 Halbtöne`'],
                },
                {
                  type: 'cloze',
                  prompt: 'Ordne die Intervall-Abstände.',
                  text: 'Eine kleine Terz misst 3 Halbtöne, eine große Terz {{1}} Halbtöne und eine Oktave {{2}} Halbtöne.',
                  gaps: [['4'], ['12']],
                  distractors: ['7', '8'],
                  hints: ['3, 4, …, 12'],
                },
              ],
            }),
          },
          {
            id: 'mmus-l3',
            title: 'Dur- & Moll-Akkorde bauen',
            goal: 'Dur und Moll am Klavier selbst bauen und im Klang unterscheiden.',
            set: makeSet('mmus-l3-set', now, {
              kind: 'music',
              topic: 'Dreiklänge: Dur & Moll',
              intro: 'Ein einziger Halbton am mittleren Ton entscheidet über strahlendes Dur vs. nachdenkliches Moll!',
              style: 'classic',
              bites: [
                {
                  title: 'Der Bauplan jedes Dreiklangs: 0–4–7 vs. 0–3–7',
                  text: 'Ein Dreiklang stapelt Grundton, Terz und Quinte übereinander. Bei **Dur** liegt unten die *große* Terz (**+4** Halbtöne) und oben die *kleine* (+3 → zusammen 7). Bei **Moll** ist es umgekehrt: unten **+3**, oben **+4**.',
                  analogy: 'Das äußere Gerüst (`Grundton + Quinte = 7 Halbtöne`) bleibt genau gleich stabil — nur die mittlere Strebe (Terz) wandert einen Schritt nach links (Moll) oder rechts (Dur).',
                  takeaway: '**Dur** = 4 + 3 Halbtöne (`C–E–G`) · **Moll** = 3 + 4 Halbtöne (`C–Es–G`).',
                  check: {
                    type: 'choice',
                    q: 'Welche Töne bilden einen **a-Moll**-Dreiklang?',
                    options: ['A – Cis – E', 'A – C – E', 'A – D – E'],
                    correct: 1,
                    why: 'Von A nach C sind es `3` Halbtöne (kleine Terz), von C nach E sind es `4` (große Terz) → `A–C–E`.',
                  },
                },
                {
                  title: 'Warum D-Dur ein „Fis“ braucht',
                  text: 'Baust du von `D` auf mit nur weißen Tasten (`D–F–A`), misst `D → F` bloß **3** Halbtöne (d-Moll!). Für helles **D-Dur** musst du die mittlere Terz um einen Halbton auf **`Fis`** anheben (`D–Fis–A`).',
                  pitfall: 'Schreibe den Ton als **`Fis`** (Terz-Buchstabe über D ist F!) — nicht `Ges`, auch wenn es auf derselben schwarzen Taste liegt!',
                  takeaway: 'Dreiklang immer jeden zweiten Buchstaben überspringen (`D–F*–A`) und Abstände (4+3 / 3+4) anpassen.',
                  check: {
                    type: 'tf',
                    statement: 'Der einzige Unterschied zwischen `C-Dur (C-E-G)` und `c-Moll (C-Es-G)` ist die um einen Halbton tiefere Terz.',
                    answer: true,
                  },
                },
              ],
              score: {
                clef: 'treble',
                time: '4/4',
                caption: 'Direkter Hörvergleich: C-Dur (hell) gegen c-Moll (dunkler/weicher).',
                items: [
                  { notes: ['C4', 'E4', 'G4'], dur: 2, label: 'C-Dur' },
                  { notes: ['C4', 'Es4', 'G4'], dur: 2, label: 'c-Moll' },
                ],
              },
              figures: [
                {
                  caption: 'Die Halbtöne im Grunddreiklang — nur der mittlere Ton verschiebt sich um 1 Halbton.',
                  diagram: {
                    type: 'compare',
                    title: 'Dur vs. Moll im Aufbau',
                    columns: [
                      { title: 'Dur-Dreiklang (0–4–7)', items: ['Unten: große Terz (+4 HT)', 'Oben: kleine Terz (+3 HT)', 'Beispiel: C – E – G'] },
                      { title: 'Moll-Dreiklang (0–3–7)', items: ['Unten: kleine Terz (+3 HT)', 'Oben: große Terz (+4 HT)', 'Beispiel: C – Es – G'] },
                    ],
                  },
                },
              ],
              example: {
                problem: 'Baue einen `G-Dur`-Dreiklang ab `G4`.',
                steps: [
                  'Buchstaben im Terzabstand festlegen: `G – H – D`',
                  'Halbtöne prüfen: `G→H` sind 4 Halbtöne (große Terz), `H→D` sind 3 Halbtöne (kleine Terz)',
                  'Passt schon ohne schwarze Tasten!',
                ],
                answer: '`G – H – D`',
              },
              labs: [],
              tasks: [
                {
                  type: 'music',
                  prompt: 'Baue auf der Klaviatur einen **C-Dur**-Dreiklang ab `C4`.',
                  music: { mode: 'build-chord', root: 'C4', chord: 'Dur' },
                  hints: ['Grundton C, +4 Halbtöne (E), +3 Halbtöne (G).'],
                  explain: '`C4 – E4 – G4` ist der C-Dur-Dreiklang.',
                },
                {
                  type: 'music',
                  prompt: 'Höre dir den Akkord ab `A3` an: Ist es Dur, Moll oder etwas anderes?',
                  music: { mode: 'chord-ear', root: 'A3', chord: 'Moll' },
                  hints: ['Achte auf die weiche, nachdenkliche Klangfarbe der kleinen Terz (A–C–E).'],
                  explain: 'Erklungen ist `a-Moll` (`A – C – E`).',
                },
                {
                  type: 'spotError',
                  prompt: 'Warum ergibt dieser Dreiklang kein richtiges D-Dur?',
                  steps: [
                    'Gewünschter Akkord: D-Dur ab Grundton D.',
                    'Buchstaben im Terzabstand: D – F – A',
                    'Also sind D, F und A der D-Dur-Dreiklang.',
                  ],
                  errorIndex: 2,
                  fixes: [
                    '`D → F` hat nur **3 Halbtöne** (das ist d-Moll!) — für **D-Dur** braucht man `4` Halbtöne bis zur Terz, also **`D – Fis – A`**!',
                    'In D-Dur darf das A nicht vorkommen.',
                    'Dur hat immer 3 Halbtöne unten.',
                  ],
                  correctFix: 0,
                  hints: ['Zähle die Halbtöne von `D` bis `F` (`D→Dis→E→F` = 3)!'],
                },
              ],
            }),
          },
        ],
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}
