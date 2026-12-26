/**
 * Flagship Offline JavaScript Complete Course — PART 1 (Stages 1–3 · 12 deep lessons).
 * Covers: JS Fundamentals (Variables, Types, Coercion, Control Flow, Loops),
 * Functions, Arrays & Objects, and Scope, Closures, Classes, Collections, RegEx & Error Handling.
 * Pure & Node-safe. All `lang: 'javascript'` tasks verified against `codeRun.ts` (`sameOut`).
 */
import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeSet } from './common';

export function buildJavascriptStagesA(now: number): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS
     ============================================================================ */

  const loopFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Ablauf einer for-Schleife',
    steps: [
      'Startwert setzen (let i = 0)',
      'Bedingung prüfen (i < n)',
      'Schleifenrumpf ausführen',
      'Schritt ausführen (i++)',
      'Zurück zur Bedingung',
    ],
  };

  const pipelineFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Deklarative Array-Pipeline',
    steps: [
      'Rohdaten (Array)',
      'filter() — Relevante auswählen',
      'map() — Einträge umformen',
      'reduce() — Zu einem Wert verdichten',
    ],
  };

  const tryCatchFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Steuerfluss bei try / catch / finally',
    steps: [
      'try-Block startet',
      'Fehler per throw ausgelöst?',
      'catch(err) fängt Fehler ab',
      'finally läuft IMMER am Ende',
    ],
  };

  /* ============================================================================
     STUFE 1: JS-FUNDAMENT — VARIABLEN, TYPEN & LOGIK
     ============================================================================ */

  const s1: Stage = {
    id: 'sjs-st1',
    name: 'Stufe 1: JS-Fundament — Variablen, Typen & Logik',
    goal: 'Mit const/let, Datentypen, strikten Vergleichen, Nullish Coalescing, Verzweigungen und Schleifen sichere JavaScript-Programme schreiben.',
    sheet: `# JavaScript Stufe 1 – Spickzettel

- **Variablen:** Standardmäßig \`const\` (keine Neuzuweisung); \`let\` nur, wenn sich der Wert ändert (z. B. Zähler). **Kein \`var\`** in modernem JS (Function Scope + Hoisting-Fallen).
- **Primitive Typen:** \`number\` (\`42\`, \`3.14\`, \`NaN\`), \`string\` (\`'Hallo'\`), \`boolean\` (\`true\`/\`false\`), \`null\` (bewusst leer), \`undefined\` (nicht gesetzt). Merke: \`typeof null === 'object'\` ist ein historischer JS-Bug!
- **Template Literals:** Backticks statt \`+\`-Verkettung: \`\\\`Hallo \${name}, gesamt: \${preis * menge} EUR\\\`\`.
- **Vergleiche & Koersion:** Immer strikt vergleichen mit \`===\` und \`!==\` (kein Typ-Raten wie bei \`==\`). Achtung: \`'5' + 3 === '53'\`, aber \`'5' - 3 === 2\`.
- **Falsy vs. Truthy:** Falsy sind nur \`false\`, \`0\`, \`-0\`, \`0n\`, \`''\`, \`null\`, \`undefined\`, \`NaN\`. Alles andere – auch \`'0'\`, \`[]\` und \`{}\` – ist **Truthy**!
- **Nullish Coalescing & Optional Chaining:** \`a ?? b\` nutzt \`b\` nur bei \`null\` oder \`undefined\` (bewahrt \`0\` und \`''\`). \`user?.adresse?.stadt\` bricht bei \`null\`/\`undefined\` sicher mit \`undefined\` ab.
- **Verzweigungen:** \`if / else if / else\`, Ternary \`bed ? ja : nein\`, \`switch\` (immer mit \`break\`!). Kurzschlüsse: \`a && b\` (liefert ersten Falsy-Wert oder letzten Wert), \`a || b\` (ersten Truthy-Wert).
- **Schleifen:** \`for (let i = 0; i < n; i++)\`, \`for (const x of liste)\`, \`while (bed)\`. \`break\` beendet die Schleife sofort, \`continue\` springt zur nächsten Runde.`,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'sjs-l1',
        title: 'const, let, Datentypen & Template Literals',
        goal: 'Variablen sauber mit const/let deklarieren, die Basis-Datentypen erkennen und Texte elegant mit Template Literals bauen.',
        set: makeSet('sjs-l1-set', now, {
          kind: 'java',
          topic: 'const, let, Datentypen & Template Literals',
          intro: 'Modernes JavaScript startet mit klaren Variablenregeln, den fünf wichtigsten Basis-Typen und lesbaren Template-Strings.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Kassen-Rechner fürs Indie-Kino',
            role: 'Frontend-Entwickler*in',
            setting: 'Ein kleines Programmkino baut seine eigene Ticket-App im Browser – ohne Framework, direkt in sauberem ES6-JavaScript.',
            goal: 'Variablen fehlersicher deklarieren, Datentypen unterscheiden und Quittungstexte dynamisch erzeugen.',
          },
          glossary: [
            { term: 'const', def: 'Deklariert eine Block-Variable, deren Bindung nicht neu zugewiesen werden kann (Standardwahl in modernem JS).' },
            { term: 'let', def: 'Deklariert eine Block-Variable, deren Wert später geändert werden darf (z. B. Zähler oder Zwischensummen).' },
            { term: 'Template Literal', def: 'Mit Backticks (`...`) umschlossener String, der mit ${...} beliebige JS-Ausdrücke direkt einbettet.' },
            { term: 'undefined vs. null', def: 'undefined bedeutet „noch kein Wert zugewiesen“, null bedeutet „bewusst leer“.' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert bei const?',
            text: 'Ein Einsteiger schreibt diese zwei Zeilen in JavaScript:\n```js\nconst steuer = 0.19;\nsteuer = 0.07;\n```\nWas tut die JavaScript-Engine in Zeile 2?',
            analogy: 'Wie eine gravierte Hausnummer aus Metall: Du kannst sie ablesen, aber nicht einfach mit dem Bleistift überschreiben.',
            check: {
              type: 'choice',
              q: 'Was geschieht bei `steuer = 0.07` nach `const steuer = 0.19`?',
              options: [
                'JavaScript wirft einen TypeError, weil `const`-Variablen nicht neu zugewiesen werden dürfen',
                'Der Wert wird stillschweigend auf `0.07` geändert',
                '`steuer` wird zu `undefined`',
              ],
              correct: 0,
              why: '`const` schützt die Variable vor versehentlicher Neuzuweisung – genau deshalb ist `const` der sichere Standard!',
            },
          },
          bites: [
            {
              title: 'const zuerst, let bei Bedarf – und Finger weg von var',
              text: 'In modernem JavaScript (ES6+) gilt eine einfache Faustregel: Nimm **immer `const`**, außer du weißt sicher, dass die Variable später einen neuen Wert bekommt – dann nimm **`let`**. Beide gelten streng im umschließenden `{ ... }`-Block (**Block Scope**). Das alte Schlüsselwort **`var`** ignoriert `if`- und Schleifenblöcke und erzeugt tückische Bugs, weshalb es in neuem Code nicht mehr verwendet wird.',
              analogy: '`const` ist ein versiegelter Umschlag, `let` ein wiederverschließbarer Ordner, und `var` ein loser Zettel, der aus jedem Raum hinausfliegt.',
              takeaway: 'Standard ist `const`; greife erst zu `let`, wenn eine Neuzuweisung wirklich nötig ist – nie `var`.',
              pitfall: 'Eine `const`-Variable muss sofort bei der Deklaration initialisiert werden (`const x;` allein ist ein SyntaxError).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Deklaration wählst du für einen Rabattcode, der sich im Programmablauf nicht mehr ändert?',
                options: ['const code = "KINO10";', 'let code = "KINO10";', 'var code = "KINO10";'],
                correct: 0,
                why: 'Werte ohne Neuzuweisung gehören immer in `const` – das macht den Code sofort lesbarer und sicherer.',
              },
            },
            {
              title: 'Die 5 wichtigsten Datentypen & typeof',
              text: 'JavaScript ist dynamisch typisiert: Nicht die Variable, sondern der **Wert** hat einen Typ. Die fünf täglichen Basis-Typen sind **`number`** (Ganz- und Kommazahlen wie `12`, `4.5`, auch `NaN`), **`string`** (Text in `\'...\'` oder `"..."`), **`boolean`** (`true`/`false`), **`undefined`** (Variable deklariert, aber noch ohne Wert) und **`null`** (bewusst leerer Platzhalter). Mit dem Operator `typeof wert` fragst du den Typ als String ab.',
              analogy: 'Denk an `undefined` als leeren Briefkasten, den noch nie jemand benutzt hat – und an `null` als Zettel darin mit der Aufschrift „Heute keine Post“.',
              takeaway: 'JS kennt keinen Unterschied zwischen `int` und `float`: Alle regulären Zahlen sind `number`.',
              contrast: {
                myth: '`typeof null` gibt `"null"` zurück.',
                reality: '`typeof null` liefert aus historischen Gründen (JS 1.0, 1995) den String `"object"`!',
                why: 'Auf `null` prüfst du daher niemals mit `typeof`, sondern immer direkt mit `wert === null`.',
              },
              figure: 1,
              check: {
                type: 'tf',
                statement: 'In JavaScript gibt `typeof null` den Wert `"object"` zurück.',
                answer: true,
                why: 'Stimmt! Das ist der berühmteste historische Bug in JavaScript – deshalb prüft man immer mit `wert === null`.',
              },
            },
            {
              title: 'Template Literals mit Backticks statt +-Chaos',
              text: 'Statt Texte mühsam mit `\'Hallo \' + name + \', Summe: \' + (a + b) + \' EUR\'` zusammenzukleben, nutzt du **Template Literals** mit Backticks `` `...` ``. Innerhalb von `${...}` wertet JavaScript jeden beliebigen Ausdruck aus – Variablen, Rechenoperationen oder Funktionsaufrufe – und wandelt das Ergebnis sauber in Text um. Sogar echte Zeilenumbrüche sind direkt erlaubt.',
              analogy: 'Wie ein Lückentext-Formular: Du schreibst den kompletten Satz am Stück und setzt die Felder mit `${...}` direkt an die richtige Stelle.',
              takeaway: 'Backticks `` `...` `` + `${ausdruck}` machen Textformatierung lesbar, fehlerfrei und mehrzeilig.',
              pitfall: 'In normalen Anführungszeichen `\'Hallo ${name}\'` wird `${name}` NICHT ausgewertet, sondern wörtlich ausgegeben – nur Backticks `` `...` `` interpolieren!',
              check: {
                type: 'gap',
                prompt: 'Mit welchem Zeichenpaar schließt du ein Template Literal in JavaScript ein?',
                answer: ['Backticks (`...`)', 'Backticks'],
                options: ['Backticks (`...`)', 'Einfache Quotes (\'...\')', 'Eckige Klammern ([...])', 'Doppelte Quotes ("...")'],
                why: 'Nur Backticks (`` ` ``) aktivieren `${...}`-Interpolation und mehrzeilige Strings.',
              },
            },
          ],
          figures: [
            {
              caption: 'const, let und das veraltete var im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Variablen-Deklaration in JS',
                columns: [
                  { title: 'const (Standard)', items: ['Block-Scope ({ ... })', 'Keine Neuzuweisung erlaubt', 'Sofort initialisieren', 'Macht Absicht sofort klar'] },
                  { title: 'let (Veränderlich)', items: ['Block-Scope ({ ... })', 'Neuzuweisung erlaubt', 'Ideal für Zähler & Summen', 'Sicher vor Hoisting-Falle'] },
                  { title: 'var (Veraltet)', items: ['Nur Function-Scope', 'Ignoriert if/for-Blöcke', 'Hoisting liefert undefined', 'In modernem JS meiden!'] },
                ],
              },
            },
            {
              caption: 'Die fünf wichtigsten primitiven Werte und was typeof liefert.',
              diagram: {
                type: 'table',
                title: 'Basis-Datentypen in JavaScript',
                headers: ['Beispielwert', 'Bedeutung', 'typeof wert'],
                rows: [
                  ['42 / 3.5', 'Zahl (Ganz- & Kommazahl)', '"number"'],
                  ['"Kino" / `Hi`', 'Zeichenkette (Text)', '"string"'],
                  ['true / false', 'Wahrheitswert (Logik)', '"boolean"'],
                  ['undefined', 'Kein Wert zugewiesen', '"undefined"'],
                  ['null', 'Bewusst leer (Bug!)', '"object"'],
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne für ein Kino-Ticket (`preis = 12`, `menge = 3`) den Gesamtbetrag und gib eine formatierte Zeile per Template Literal zurück.',
            steps: [
              'Unveränderlichen Einzelpreis und Menge mit `const` bzw. Parametern nutzen',
              'Gesamtbetrag in `const gesamt = preis * menge;` berechnen',
              'Mit Backticks `` `${menge} Tickets kosten ${gesamt} EUR` `` zurückgeben',
            ],
            code: 'function ticketInfo(preis, menge) {\n  const gesamt = preis * menge;\n  return `${menge} Tickets kosten ${gesamt} EUR`;\n}',
            whatIf: {
              question: 'Was würde passieren, wenn du einfache Anführungszeichen `\'${menge} Tickets...\'` statt Backticks verwendest?',
              answer: 'Die Funktion würde wörtlich `"${menge} Tickets kosten ${gesamt} EUR"` zurückgeben, ohne die Zahlen einzusetzen.',
            },
          },
          program: {
            lang: 'javascript',
            code: 'const titel = "Dune";\nlet plaetze = 2;\nplaetze = plaetze + 1;\nconst preis = plaetze * 11;\nconst text = `${plaetze}x ${titel}: ${preis} EUR`;',
            output: 'text -> "3x Dune: 33 EUR"',
            trace: [
              { line: 1, vars: { titel: '"Dune"' }, note: 'const speichert den Filmtitel unveränderlich.' },
              { line: 2, vars: { titel: '"Dune"', plaetze: '2' }, note: 'let erlaubt spätere Änderung der Platzanzahl.' },
              { line: 3, vars: { titel: '"Dune"', plaetze: '3' }, note: 'plaetze wird von 2 auf 3 erhöht.' },
              { line: 4, vars: { plaetze: '3', preis: '33' }, note: '3 * 11 ergibt 33 (number).' },
              { line: 5, vars: { text: '"3x Dune: 33 EUR"' }, note: 'Template Literal setzt alle Werte lesbar ein.' },
            ],
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne diese JavaScript-Werte dem passenden Basis-Typ zu.',
              groups: ['number', 'string', 'boolean', 'null / undefined'],
              items: [
                { text: '19.99', group: 0 },
                { text: '"JavaScript"', group: 1 },
                { text: 'false', group: 2 },
                { text: 'null', group: 3 },
                { text: '`Summe: ${5}`', group: 1 },
                { text: 'undefined', group: 3 },
                { text: '0', group: 0 },
                { text: 'true', group: 2 },
              ],
              hints: ['Kommazahlen und 0 sind in JS beides `number`; alles in Quotes oder Backticks ist `string`.'],
              explain: 'JavaScript fasst Ganz- und Kommazahlen unter `number` zusammen; `null` und `undefined` bilden eigene Leer-Typen.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die passende Deklaration (`const`/`let`) und den Template-Ausdruck.',
              text: '{{1}} basisPreis = 10;\n{{2}} anzahl = 2;\nanzahl = anzahl + 1;\nconst zeile = `Gesamt: {{3}} EUR`;',
              gaps: [['const'], ['let'], ['${basisPreis * anzahl}', '${anzahl * basisPreis}']],
              distractors: ['var', '#{basisPreis * anzahl}'],
              hints: ['`basisPreis` ändert sich nie (`const`), `anzahl` wird erhöht (`let`), Template-Ausdrücke nutzen `${...}`.'],
              explain: '`const` sichert Konstanten ab, `let` erlaubt die Erhöhung von `anzahl`, und `${...}` rechnet direkt im Backtick-String.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Begrüßung mit Template Literal',
              task: 'Schreibe eine Funktion `begruessung(name, punkte)`, die exakt den Text `` `Hallo ${name}, du hast ${punkte} Punkte!` `` zurückgibt.',
              starter: 'function begruessung(name, punkte) {\n  // Nutze ein Template Literal mit Backticks\n  return "";\n}\n',
              tests: [
                { call: 'begruessung("Ada", 42)', expected: 'Hallo Ada, du hast 42 Punkte!' },
                { call: 'begruessung("Linus", 0)', expected: 'Hallo Linus, du hast 0 Punkte!' },
              ],
              hints: ['Verwende Backticks `` ` `` und setze `${name}` sowie `${punkte}` ein.'],
              solution: 'function begruessung(name, punkte) {\n  return `Hallo ${name}, du hast ${punkte} Punkte!`;\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum stürzt dieser Rabatt-Rechner in Zeile 3 mit einem `TypeError` ab?',
              steps: [
                'const preis = 50;',
                'const rabatt = 10;',
                'preis = preis - rabatt;',
                'console.log(preis);',
              ],
              errorIndex: 2,
              fixes: [
                '`preis` wurde mit `const` deklariert und darf nicht neu zugewiesen werden – nutze `let preis = 50;` oder eine neue `const endpreis = preis - rabatt;`.',
                'In JavaScript darf man zwei `const`-Zahlen nicht subtrahieren.',
                '`console.log` akzeptiert nur Strings, keine Zahlen.',
              ],
              correctFix: 0,
              hints: ['Schau dir an, mit welchem Schlüsselwort `preis` in Zeile 1 angelegt wurde.'],
              explain: '`const` verbietet die Neuzuweisung `preis = ...`. Entweder `let preis` verwenden oder besser eine neue Konstante `const endpreis` anlegen.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Quittungszeile berechnen',
              task: 'Schreibe `rechnungsZeile(artikel, preis, menge)`, die `gesamt = preis * menge` berechnet und `` `${menge}x ${artikel}: ${gesamt} EUR` `` zurückgibt.',
              starter: 'function rechnungsZeile(artikel, preis, menge) {\n  const gesamt = 0;\n  return "";\n}\n',
              tests: [
                { call: 'rechnungsZeile("Ticket", 12, 3)', expected: '3x Ticket: 36 EUR' },
                { call: 'rechnungsZeile("Popcorn", 5, 2)', expected: '2x Popcorn: 10 EUR' },
              ],
              hints: ['Berechne `const gesamt = preis * menge;` und gib `` `${menge}x ${artikel}: ${gesamt} EUR` `` zurück.'],
              solution: 'function rechnungsZeile(artikel, preis, menge) {\n  const gesamt = preis * menge;\n  return `${menge}x ${artikel}: ${gesamt} EUR`;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'sjs-l2',
        title: 'Typ-Koersion, === vs. ==, Truthy/Falsy, ?? & ?.',
        goal: 'Typ-Koersion durchschauen, strikt vergleichen und fehlende Daten sicher mit ?? und ?. abfangen.',
        set: makeSet('sjs-l2-set', now, {
          kind: 'java',
          topic: 'Typ-Koersion, === vs. ==, ?? & ?.',
          intro: 'JavaScript wandelt Typen oft heimlich um – wer ===, Falsy-Werte, ?? und ?. beherrscht, entgeht den berüchtigtsten JS-Fallen.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'API-Daten ohne Absturz verarbeiten',
            role: 'Backend-Integrator*in',
            setting: 'Eine externe Schnittstelle liefert manchmal `0`, manchmal `""` und manchmal unvollständige Kundenobjekte ohne `adresse`.',
            goal: 'Vergleiche wasserdicht machen und fehlende Eigenschaften elegant ohne Absturz abfangen.',
          },
          glossary: [
            { term: 'Typ-Koersion', def: 'Automatische, implizite Typumwandlung durch JavaScript (z. B. "5" + 2 -> "52", "5" - 2 -> 3).' },
            { term: 'Strikte Gleichheit (===)', def: 'Vergleicht Wert UND Datentyp ohne automatische Umwandlung (Best Practice in JS).' },
            { term: 'Nullish Coalescing (??)', def: 'Liefert den rechten Fallback NUR, wenn links null oder undefined steht (0, "" und false bleiben erhalten).' },
            { term: 'Optional Chaining (?.)', def: 'Bricht eine Eigenschaftskette bei null/undefined sicher mit undefined ab statt einen TypeError zu werfen.' },
          ],
          hook: {
            title: 'Erst tippen: Was ergibt "5" + 3 und "5" - 3?',
            text: 'In JavaScript passieren bei `+` und `-` zwei völlig verschiedene Dinge:\n```js\nconst a = "5" + 3;\nconst b = "5" - 3;\n```\nWelche Werte stehen in `a` und `b`?',
            analogy: '`+` ist auch der Klebstoff für Texte – sobald ein Text beteiligt ist, klebt es zusammen. `-` kann nur rechnen, also zwingt es den Text in eine Zahl.',
            check: {
              type: 'choice',
              q: 'Was sind die Werte von `a` (`"5" + 3`) und `b` (`"5" - 3`)?',
              options: ['a = "53", b = 2', 'a = 8, b = 2', 'a = "53", b = "53"'],
              correct: 0,
              why: 'Bei `+` gewinnt der String (`"5" + "3" = "53"`). Bei `-` wandelt JS `"5"` implizit in die Zahl `5` um → `2`!',
            },
          },
          bites: [
            {
              title: '=== statt == und explizite Umwandlung',
              text: 'Der lose Vergleich `==` versucht Typen vor dem Vergleich anzugleichen – dadurch wird `0 == false` zu `true`, `"" == 0` zu `true` und `"5" == 5` zu `true`. Der **strikte Vergleich `===`** (und `!==`) prüft **Typ und Wert** ohne Überraschungen (`"5" === 5` ist `false`). Willst du wirklich einen Text in eine Zahl wandeln, mach es **explizit** mit `Number("42")` oder `Number.parseInt("42px", 10)`.',
              analogy: '`==` ist ein nachsichtiger Türsteher, der eine Fotokopie eines Ausweises durchwinkt; `===` prüft Original UND Foto.',
              takeaway: 'Nutze grundsätzlich `===` und `!==`; wandle Typen immer explizit mit `Number(...)` oder `String(...)` um.',
              pitfall: '`Number("abc")` liefert `NaN` (*Not a Number*) – und `NaN === NaN` ist `false`! Prüfe stattdessen mit `Number.isNaN(wert)`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Ausdruck ergibt in JavaScript `false`?',
                options: ['"5" === 5', '"5" == 5', '5 === 5'],
                correct: 0,
                why: '`===` prüft Typ und Wert: String `"5"` und Number `5` haben verschiedene Typen → `false`.',
              },
            },
            {
              title: 'Truthy vs. Falsy – die exakte Liste',
              text: 'In Bedingungen (`if (wert)`) wandelt JS jeden Wert in `true` (**Truthy**) oder `false` (**Falsy**) um. Es gibt nur eine kleine, feste Menge an **Falsy**-Werten: `false`, `0`, `-0`, `0n`, `""` (leerer String), `null`, `undefined` und `NaN`. **Alles andere ist Truthy** – insbesondere auch `"0"`, `"false"`, das leere Array `[]` und das leere Objekt `{}`!',
              analogy: 'Merke dir die kurze Gästeliste der Falsy-Werte – jeder, der nicht darauf steht, gilt automatisch als Truthy.',
              takeaway: 'Achtung im Vergleich zu Python: In JavaScript sind `[]` und `{}` **Truthy**, nicht Falsy!',
              contrast: {
                myth: 'Ein leeres Array `[]` oder der String `"0"` sind in `if (x)` falsch (Falsy).',
                reality: 'In JavaScript sind `[]`, `{}` und `"0"` **Truthy**! Um auf ein leeres Array zu prüfen, schreibst du `arr.length === 0`.',
                why: 'Alle Objekte (inkl. Arrays) sind in JS immer Truthy, und jeder nicht-leere String ist Truthy.',
              },
              check: {
                type: 'tf',
                statement: 'In JavaScript gilt ein leeres Array `[]` in einer `if`-Bedingung als Truthy (wahr).',
                answer: true,
                why: 'Genau! Anders als in Python sind `[]` und `{}` in JavaScript Objekte und deshalb immer Truthy.',
              },
            },
            {
              title: 'Nullish Coalescing (??) & Optional Chaining (?.)',
              text: 'Früher setzte man Standardwerte mit `wert || 10`. Das hat eine böse Falle: Ist `wert` die gültige Zahl `0` oder der leere Text `""`, greift trotzdem `10`, weil `0` Falsy ist! Der moderne Operator **`??` (Nullish Coalescing)** nutzt den rechten Wert **nur** bei `null` oder `undefined`: `0 ?? 10` bleibt `0`. Kombiniert mit **Optional Chaining `?.`** (`kunde?.adresse?.stadt ?? "Unbekannt"`) greifst du tief auf optionale Objekte zu, ohne je einen `TypeError: Cannot read properties of undefined` zu riskieren.',
              analogy: '`?.` ist wie ein vorsichtiges Anklopfen vor jeder verschlossenen Tür: Ist der Raum nicht da, kehrst du ruhig mit `undefined` um, statt gegen die Wand zu rennen.',
              takeaway: 'Nimm `??` für Standardwerte (bewahrt `0`, `""`, `false`) und `?.` für optionale Objektpfade.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welcher Operator bewahrt den Wert `0` in `const limit = eingabe ___ 100;` und nutzt `100` nur bei `null` oder `undefined`?',
                answer: ['??'],
                options: ['??', '||', '&&', '?.'],
                why: '`??` reagiert ausschließlich auf `null` und `undefined`, während `||` auch bei `0` fälschlich auf `100` zurückfällt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Typ-Koersion und der Unterschied zwischen == und === auf einen Blick.',
              diagram: {
                type: 'table',
                title: 'Koersion & Gleichheit in JS',
                headers: ['Ausdruck', 'Ergebnis', 'Warum?'],
                rows: [
                  ['"5" == 5', 'true', 'Lose: wandelt "5" in 5 um'],
                  ['"5" === 5', 'false', 'Strikt: string !== number'],
                  ['"5" + 3', '"53"', '+ verkettet bei String'],
                  ['"5" - 3', '2', '- erzwingt Zahl'],
                  ['Number.isNaN(NaN)', 'true', 'Einziger sicherer NaN-Check'],
                ],
              },
            },
            {
              caption: 'Wann greift der Fallback 10 bei || gegenüber ?? ?',
              diagram: {
                type: 'compare',
                title: 'wert || 10  vs.  wert ?? 10',
                columns: [
                  { title: 'Logisches ODER (||)', items: ['null || 10 -> 10', 'undefined || 10 -> 10', '0 || 10 -> 10 (Falle!)', '"" || 10 -> 10 (Falle!)'] },
                  { title: 'Nullish Coalescing (??)', items: ['null ?? 10 -> 10', 'undefined ?? 10 -> 10', '0 ?? 10 -> 0 (Erhalten!)', '"" ?? 10 -> "" (Erhalten!)'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Lies aus einem möglicherweise unvollständigen Profil-Objekt die Stadt (`user.adresse.stadt`) und das Guthaben (`user.guthaben`, auch `0` ist gültig!) sicher aus.',
            steps: [
              'Mit `user?.adresse?.stadt` sicher navigieren – bricht bei fehlender `adresse` ohne Absturz ab',
              'Mit `?? "Unbekannt"` nur dann ersetzen, wenn `null` oder `undefined` herauskommt',
              'Beim Guthaben `user?.guthaben ?? 0` nutzen, damit `0` nicht verschluckt wird',
            ],
            code: 'function profilText(user) {\n  const stadt = user?.adresse?.stadt ?? "Unbekannt";\n  const guthaben = user?.guthaben ?? 0;\n  return `${stadt}: ${guthaben} EUR`;\n}',
          },
          program: {
            lang: 'javascript',
            code: 'const kunde = { name: "Lea", rabatt: 0 };\nconst ort = kunde?.adresse?.stadt ?? "Online";\nconst mitOder = kunde.rabatt || 5;\nconst mitNullish = kunde.rabatt ?? 5;',
            output: 'ort -> "Online", mitOder -> 5, mitNullish -> 0',
            trace: [
              { line: 1, vars: { 'kunde.rabatt': '0' }, note: 'kunde hat keinen adresse-Schlüssel und rabatt = 0.' },
              { line: 2, vars: { ort: '"Online"' }, note: 'kunde?.adresse ist undefined → ?? liefert "Online".' },
              { line: 3, vars: { mitOder: '5' }, note: 'Falle: 0 ist Falsy, daher ersetzt || durch 5!' },
              { line: 4, vars: { mitNullish: '0' }, note: 'Korrekt: 0 ist weder null noch undefined → 0 bleibt!' },
            ],
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne ein, ob JavaScript diese Werte in `if (wert)` als Falsy oder Truthy auswertet.',
              groups: ['Falsy (wie false)', 'Truthy (wie true)'],
              items: [
                { text: '0', group: 0 },
                { text: '""', group: 0 },
                { text: 'null', group: 0 },
                { text: 'NaN', group: 0 },
                { text: '"0"', group: 1 },
                { text: '[]', group: 1 },
                { text: '{}', group: 1 },
                { text: '"false"', group: 1 },
              ],
              hints: ['Denk an die JS-Besonderheit: Leere Arrays `[]`, leere Objekte `{}` und jeder nicht-leere String sind Truthy!'],
              explain: 'Nur `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN` sind Falsy; alle Objekte und nicht-leeren Strings sind Truthy.',
            },
            {
              type: 'multi',
              prompt: 'Welche der folgenden JavaScript-Ausdrücke werten exakt zu `true` aus?',
              options: [
                '42 === 42',
                '"42" === 42',
                '(0 ?? 99) === 0',
                'Number.isNaN(Number("abc"))',
                'null === undefined',
              ],
              correct: [0, 2, 3],
              hints: ['Striktes `===` prüft immer auch den Datentyp; `??` bewahrt `0`.'],
              explain: '`42 === 42`, `(0 ?? 99) === 0` und `Number.isNaN(Number("abc"))` sind `true`. `"42" === 42` und `null === undefined` haben verschiedene Typen (`false`).',
            },
            {
              type: 'spotError',
              prompt: 'Warum setzt dieser Code einen explizit eingestellten Versandpreis von `0` (Gratis-Versand) fälschlich auf `4.9`?',
              steps: [
                'function versand(eingabe) {',
                '  const preis = eingabe || 4.9;',
                '  return preis;',
                '}',
              ],
              errorIndex: 1,
              fixes: [
                '`||` behandelt `0` als Falsy und fällt auf `4.9` zurück – mit `eingabe ?? 4.9` bleibt `0` erhalten.',
                'Kommazahlen wie `4.9` müssen in Anführungszeichen stehen.',
                '`return preis;` funktioniert bei `0` nicht.',
              ],
              correctFix: 0,
              hints: ['Welcher Operator greift nur bei `null` oder `undefined`, aber nicht bei `0`?'],
              explain: 'Da `0` Falsy ist, überschreibt `||` den Wert `0` mit `4.9`. Nullish Coalescing (`??`) rettet `0`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Sichere Stadt mit ?. und ??',
              task: 'Schreibe `sichereStadt(kunde)`, die `kunde?.adresse?.stadt` zurückgibt – oder `"Unbekannt"`, falls ein Teil `null` oder `undefined` ist.',
              starter: 'function sichereStadt(kunde) {\n  // Nutze Optional Chaining (?.) und Nullish Coalescing (??)\n  return "";\n}\n',
              tests: [
                { call: 'sichereStadt({ adresse: { stadt: "Zürich" } })', expected: 'Zürich' },
                { call: 'sichereStadt({ adresse: {} })', expected: 'Unbekannt' },
                { call: 'sichereStadt(null)', expected: 'Unbekannt' },
              ],
              hints: ['Einzeiler: `return kunde?.adresse?.stadt ?? "Unbekannt";`.'],
              solution: 'function sichereStadt(kunde) {\n  return kunde?.adresse?.stadt ?? "Unbekannt";\n}',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Standardwert ohne 0-Verlust',
              task: 'Schreibe `punkteOderStandard(punkte, standard)`, die `punkte` zurückgibt – außer `punkte` ist `null` oder `undefined`, dann `standard`. Achtung: `0` muss `0` bleiben!',
              starter: 'function punkteOderStandard(punkte, standard) {\n  return 0;\n}\n',
              tests: [
                { call: 'punkteOderStandard(0, 10)', expected: '0' },
                { call: 'punkteOderStandard(null, 10)', expected: '10' },
                { call: 'punkteOderStandard(undefined, 25)', expected: '25' },
                { call: 'punkteOderStandard(7, 10)', expected: '7' },
              ],
              hints: ['Nutze `return punkte ?? standard;`.'],
              solution: 'function punkteOderStandard(punkte, standard) {\n  return punkte ?? standard;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'sjs-l3',
        title: 'Bedingungen (if/else, Ternary, switch) & Kurzschlüsse',
        goal: 'Entscheidungen übersichtlich mit Guard Clauses, Ternary, switch und logischen Kurzschlüssen formulieren.',
        set: makeSet('sjs-l3-set', now, {
          kind: 'java',
          topic: 'Verzweigungen & Kurzschluss-Logik in JS',
          intro: 'Saubere Verzweigungen entscheiden darüber, ob dein Code wie klare Prosa lesbar bleibt oder im Klammer-Labyrinth versinkt.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Tarif- & Rabatt-Engine für die ÖV-App',
            role: 'App-Logik-Entwickler*in',
            setting: 'Eine Nahverkehrs-App berechnet altersabhängige Fahrpreise, Wochenend-Tarife und Freigaben für Sonderaktionen.',
            goal: 'Entscheidungslogik knackig, lesbar und frei von Fall-through-Bugs programmieren.',
          },
          glossary: [
            { term: 'Guard Clause', def: 'Frühe Abbruchbedingung am Anfang einer Funktion (`if (!gueltig) return ...;`), die tiefe if/else-Pyramiden vermeidet.' },
            { term: 'Ternary-Operator (? :)', def: 'Kompakter Ausdruck `bedingung ? wertWennWahr : wertWennFalsch` für kurze Entweder-Oder-Werte.' },
            { term: 'Fall-through', def: 'Im switch-Block rutscht die Ausführung ohne `break` (oder `return`) ungewollt in den nächsten case-Zweig weiter.' },
            { term: 'Short-Circuit (Kurzschluss)', def: 'Bei `a && b` wird `b` nur ausgewertet, wenn `a` Truthy ist; bei `a || b` nur, wenn `a` Falsy ist.' },
          ],
          bites: [
            {
              title: 'if / else if / else & Guard Clauses',
              text: 'In JavaScript steht die Bedingung immer in runden Klammern `if (alter < 18) { ... }`. Statt viele `else`-Blöcke tief ineinander zu verschachteln, nutzen Profis **Guard Clauses** (frühe `return`-Anweisungen): Sobald ein Sonderfall zutrifft, gibst du sofort zurück. Die nächste Zeile weiß dann garantiert, dass der vorherige Fall ausgeschlossen ist – der Code bleibt flach und angenehm lesbar.',
              analogy: 'Wie die Sicherheitskontrolle am Flughafen: Wer keinen Ausweis hat, wird sofort abgewiesen – die übrige Kontrolle betrifft nur noch die regulären Passagiere.',
              takeaway: 'Prüfe Schwellenwerte geordnet und halte Funktionen mit frühen `return`-Guard-Clauses flach.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum sind Guard Clauses (frühe `return`-Statements) in Funktionen beliebt?',
                options: [
                  'Sie vermeiden tief verschachtelte `if/else`-Pyramiden und machen den Hauptpfad klar lesbar',
                  'Sie machen Code automatisch doppelt so schnell wie `switch`',
                  'JavaScript erlaubt maximal zwei `else if`-Zweige',
                ],
                correct: 0,
                why: 'Flacher Code ohne tiefe Einrückung ist deutlich leichter zu verstehen und zu warten.',
              },
            },
            {
              title: 'Ternary (? :) & switch ohne Fall-through-Falle',
              text: 'Für kurze Wert-Entscheidungen glänzt der **Ternary-Operator**: `const status = punkte >= 50 ? "Bestanden" : "Offen";`. Vergleiche dagegen denselben Wert gegen viele feste Konstanten (z. B. Wochentage oder HTTP-Methoden) übersichtlich mit **`switch (wert)`**. Ganz wichtig: `switch` vergleicht strikt mit `===` und braucht am Ende jedes `case`-Blocks ein **`break;`** (oder `return`), sonst läuft er ungebremst in den nächsten `case` hinein (**Fall-through**)!',
              analogy: 'Ein `switch` ohne `break` ist wie eine Murmelbahn ohne Stopper: Die Murmel fällt durch alle unteren Fächer einfach durch.',
              takeaway: 'Ternary für einfache Entweder-Oder-Ausdrücke; `switch` immer mit `break` (oder `return`) und `default:` absichern.',
              pitfall: 'Verschachtle niemals drei Ternaries ineinander (`a ? b : c ? d : e`) – nutze dann lieber klare `if`-Zeilen!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Vergisst man in einem `switch`-Case das `break;` (und steht dort kein `return`), führt JavaScript den Code des nächsten `case` ebenfalls aus.',
                answer: true,
                why: 'Genau das ist der berühmte Fall-through – nur bei bewusst gruppierten Fällen (wie `case "Sa": case "So":`) ist er erwünscht.',
              },
            },
            {
              title: 'Logische Kurzschlüsse mit && und ||',
              text: 'Die Operatoren `&&` (UND) und `||` (ODER) geben in JavaScript nicht zwangsläufig `true`/`false` zurück, sondern **einen der beiden Operanden** – und werten die rechte Seite nur aus, wenn nötig (**Short-Circuit**): `a && b` gibt `a` zurück, wenn `a` Falsy ist, sonst `b`. `a || b` gibt `a` zurück, wenn `a` Truthy ist, sonst `b`. Mit `!a` kehrst du jeden Wert in seinen gegenteiligen Boolean um.',
              analogy: 'Bei „Du darfst fahren, wenn der Tank voll ist UND der Motor startet“ prüfst du bei leerem Tank gar nicht erst den Anlasser.',
              takeaway: '`&&` stoppt beim ersten Falsy-Wert; `||` stoppt beim ersten Truthy-Wert.',
              check: {
                type: 'choice',
                q: 'Welchen Wert liefert der Ausdruck `true && "Freigegeben"` in JavaScript?',
                options: ['"Freigegeben"', 'true', 'false'],
                correct: 0,
                why: 'Da links `true` (Truthy) steht, wertet `&&` die rechte Seite aus und gibt direkt `"Freigegeben"` zurück!',
              },
            },
          ],
          figures: [
            {
              caption: 'Klare Staffelung von oben nach unten für die Tarif-Kategorie.',
              diagram: {
                type: 'decision',
                title: 'ÖV-Tarif prüfen',
                question: 'alter < 6?',
                yes: '"frei" (Kinder)',
                no: { question: 'alter < 18?', yes: '"jugend"', no: '"regulaer" / "senior"' },
              },
            },
            {
              caption: 'Wann welches Verzweigungs-Werkzeug die beste Wahl ist.',
              diagram: {
                type: 'compare',
                title: 'if/else vs. Ternary vs. switch',
                columns: [
                  { title: 'if / else if', items: ['Beliebige Bedingungen (<, &&)', 'Ideal mit Guard Clauses', 'Beste Wahl für Bereiche'] },
                  { title: 'Ternary (? :)', items: ['Kompakter Ausdruck (liefert Wert)', 'Ideal für 2 kurze Fälle', 'Nicht tief verschachteln'] },
                  { title: 'switch', items: ['Viele feste Einzelwerte (===)', 'Gruppierung möglich (Sa/So)', 'break / return nie vergessen'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme per Guard Clauses die Versandkosten: unter `0` EUR → `"Ungueltig"`, ab `50` EUR → `0`, sonst `5`.',
            steps: [
              'Ungültige Eingabe zuerst abfangen: `if (betrag < 0) return "Ungueltig";`',
              'Gratis-Schwelle per Ternary oder `if` zurückgeben: `return betrag >= 50 ? 0 : 5;`',
            ],
            code: 'function versandKosten(betrag) {\n  if (betrag < 0) return "Ungueltig";\n  return betrag >= 50 ? 0 : 5;\n}',
          },
          program: {
            lang: 'javascript',
            code: 'const tag = "Sa";\nlet art = "";\nswitch (tag) {\n  case "Sa":\n  case "So":\n    art = "Wochenende";\n    break;\n  default:\n    art = "Werktag";\n}',
            output: 'art -> "Wochenende"',
            trace: [
              { line: 1, vars: { tag: '"Sa"' }, note: 'tag wird auf "Sa" gesetzt.' },
              { line: 3, vars: { tag: '"Sa"', art: '""' }, note: 'switch vergleicht tag strikt (===) mit den Cases.' },
              { line: 4, vars: { tag: '"Sa"' }, note: 'case "Sa" trifft zu und nutzt bewussten Fall-through zu "So".' },
              { line: 6, vars: { art: '"Wochenende"' }, note: 'art wird auf "Wochenende" gesetzt.' },
              { line: 7, vars: { art: '"Wochenende"' }, note: 'break beendet den switch-Block vor default.' },
            ],
          },
          labs: [],
          bossIndex: 3,
          tasks: [
            {
              type: 'cloze',
              prompt: 'Vervollständige den Ternary-Ausdruck und das fehlende Schlüsselwort im switch-Block.',
              text: 'const label = alter >= 18 {{1}} "Erwachsen" {{2}} "Jugend";\nswitch (code) {\n  case 200:\n    status = "OK";\n    {{3}};\n  default:\n    status = "Fehler";\n}',
              gaps: [['?'], [':'], ['break']],
              distractors: ['&&', 'continue'],
              hints: ['Der Ternary besteht aus `?` und `:`; ein switch-Case wird mit `break` beendet.'],
              explain: '`bedingung ? ja : nein` wählt zwischen zwei Werten, und `break;` verhindert Fall-through in `default:`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'ÖV-Tarifkategorie bestimmen',
              task: 'Schreibe `tarifKategorie(alter)`: `< 6` -> `"frei"`, `< 18` -> `"jugend"`, `< 65` -> `"regulaer"`, ab `65` -> `"senior"`.',
              starter: 'function tarifKategorie(alter) {\n  // Nutze Guard Clauses oder if / else if\n  return "";\n}\n',
              tests: [
                { call: 'tarifKategorie(4)', expected: 'frei' },
                { call: 'tarifKategorie(15)', expected: 'jugend' },
                { call: 'tarifKategorie(30)', expected: 'regulaer' },
                { call: 'tarifKategorie(65)', expected: 'senior' },
              ],
              hints: ['Prüfe aufsteigend: `if (alter < 6) return "frei";`, dann `< 18`, dann `< 65`, zuletzt `return "senior";`.'],
              solution: 'function tarifKategorie(alter) {\n  if (alter < 6) return "frei";\n  if (alter < 18) return "jugend";\n  if (alter < 65) return "regulaer";\n  return "senior";\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum liefert `ampelAktion("gruen")` fälschlicherweise `"Warten"` statt `"Fahren"`?',
              steps: [
                'function ampelAktion(farbe) {',
                '  let aktion = "";',
                '  switch (farbe) {',
                '    case "gruen": aktion = "Fahren";',
                '    case "gelb": aktion = "Warten"; break;',
                '    default: aktion = "Stopp";',
                '  }',
                '  return aktion;',
                '}',
              ],
              errorIndex: 3,
              fixes: [
                'Hinter `case "gruen": aktion = "Fahren";` fehlt `break;` – deshalb läuft JS in `case "gelb"` weiter und überschreibt `aktion`!',
                '`switch` kann keine Strings wie `"gruen"` vergleichen.',
                '`default:` muss immer ganz oben im `switch` stehen.',
              ],
              correctFix: 0,
              hints: ['Was passiert im `switch` nach Zeile 4, wenn kein `break` folgt?'],
              explain: 'Ohne `break;` rutscht der Fall `"gruen"` in `"gelb"` durch (Fall-through) und überschreibt `"Fahren"` mit `"Warten"`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Wochentag mit switch klassifizieren',
              task: 'Schreibe `wochentagTyp(tag)`: `"Sa"` oder `"So"` -> `"Wochenende"`, `"Mo"`, `"Di"`, `"Mi"`, `"Do"`, `"Fr"` -> `"Werktag"`, alles andere -> `"Ungueltig"`.',
              starter: 'function wochentagTyp(tag) {\n  switch (tag) {\n    // Cases ergänzen\n  }\n}\n',
              tests: [
                { call: 'wochentagTyp("Sa")', expected: 'Wochenende' },
                { call: 'wochentagTyp("Mi")', expected: 'Werktag' },
                { call: 'wochentagTyp("XYZ")', expected: 'Ungueltig' },
              ],
              hints: ['Du kannst `case "Sa": case "So": return "Wochenende";` gruppieren und `default: return "Ungueltig";` nutzen.'],
              solution: 'function wochentagTyp(tag) {\n  switch (tag) {\n    case "Sa":\n    case "So":\n      return "Wochenende";\n    case "Mo":\n    case "Di":\n    case "Mi":\n    case "Do":\n    case "Fr":\n      return "Werktag";\n    default:\n      return "Ungueltig";\n  }\n}',
            },
            {
              type: 'multi',
              prompt: 'Welche der folgenden Kurzschluss-Ausdrücke liefern das angegebene Ergebnis?',
              options: [
                '"" || "Gast"  ->  "Gast"',
                'true && "OK"  ->  "OK"',
                'false && "OK"  ->  "OK"',
                '"Ada" || "Gast"  ->  "Ada"',
              ],
              correct: [0, 1, 3],
              hints: ['`&&` bricht ab, sobald links ein Falsy-Wert steht, und gibt diesen Falsy-Wert (`false`) zurück.'],
              explain: '`false && "OK"` stoppt sofort bei `false` und wertet `"OK"` gar nicht aus – Ergebnis ist `false`, nicht `"OK"`.',
            },
          ],
        }),
      },

      /* ---------- Lektion 4 ---------- */
      {
        id: 'sjs-l4',
        title: 'Schleifen (for, for...of, while) & Code-Trace',
        goal: 'Wiederholungen mit for, for...of, while, break und continue sicher steuern und Schritt für Schritt durchdenken.',
        set: makeSet('sjs-l4-set', now, {
          kind: 'java',
          topic: 'Schleifen & Debugging-Trace in JavaScript',
          intro: 'Schleifen automatisieren tausende Rechenschritte in wenigen Zeilen – mit sauberem Trace verlierst du nie die Kontrolle über Zähler und Grenzen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Sensor-Datenstrom auswerten',
            role: 'IoT-Softwareentwickler*in',
            setting: 'Ein Temperatur-Sensor schickt Messreihen als Arrays – fehlerhafte Werte müssen übersprungen und Grenzwerte sofort erkannt werden.',
            goal: 'Schleifen präzise nachverfolgen, Off-by-One-Bugs erkennen und Such- sowie Summenschleifen selbst schreiben.',
          },
          glossary: [
            { term: 'for...of', def: 'Moderne Schleife, die direkt jeden Wert eines Arrays oder Strings durchläuft (ohne Index-Zähler).' },
            { term: 'Off-by-One-Fehler', def: 'Klassischer Grenzfehler wie `i <= arr.length` statt `i < arr.length`, der ein Element zu weit liest (`undefined`).' },
            { term: 'break', def: 'Bricht die laufende Schleife sofort komplett ab.' },
            { term: 'continue', def: 'Überspringt den Rest der aktuellen Runde und startet direkt die nächste Iteration.' },
          ],
          bites: [
            {
              title: 'Klassische for-Schleife vs. modernes for...of',
              text: 'Die klassische **`for (let i = 0; i < arr.length; i++)`**-Schleife besteht aus drei Teilen: Start (`let i = 0`), Fortsetzungs-Bedingung (`i < arr.length`) und Schritt (`i++`). Brauchst du den Index `i` gar nicht, sondern nur jedes Element, ist **`for (const wert of arr)`** viel sauberer – kein Off-by-One-Risiko und sofort lesbar!',
              analogy: '`for (let i = ...)` zählt jedes Regal-Fach einzeln ab; `for (const x of arr)` greift einfach ein Buch nach dem anderen aus der Reihe.',
              takeaway: 'Nutze `for...of`, wenn du nur Werte brauchst, und klassisches `for`, wenn du den Index `i` oder eigene Schrittweiten brauchst.',
              pitfall: '`for (let i = 0; i <= arr.length; i++)` greift am Ende auf `arr[arr.length]` zu – das ist `undefined` und macht Summen zu `NaN`!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Bedingung durchläuft alle gültigen Indizes eines Arrays `arr` ohne Off-by-One-Fehler?',
                options: ['i < arr.length', 'i <= arr.length', 'i < arr.length - 1'],
                correct: 0,
                why: 'Gültige Indizes gehen von `0` bis `arr.length - 1`, daher exakt `i < arr.length`.',
              },
            },
            {
              title: 'while & do...while für offene Bedingungen',
              text: 'Kennst du die Zahl der Durchläufe nicht im Voraus (z. B. „halbiere eine Zahl, bis sie unter 1 liegt“), nimmst du **`while (bedingung)`**. Die Variante **`do { ... } while (bedingung);`** führt den Rumpf mindestens **einmal** aus, bevor geprüft wird. Ganz wichtig: Im Schleifenrumpf muss sich die Kontrollvariable in Richtung Abbruch verändern – sonst entsteht eine **Endlosschleife**.',
              analogy: 'Wie beim Würfeln auf eine 6: `while (wurf !== 6)` wiederholt so lange, bis die gewünschte Bedingung erreicht ist.',
              takeaway: 'Stelle bei jeder `while`-Schleife sicher, dass die Bedingung garantiert irgendwann `false` wird.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Eine `do...while`-Schleife wird mindestens einmal ausgeführt, selbst wenn die Bedingung von Anfang an `false` ist.',
                answer: true,
                why: 'Genau! Bei `do...while` steht die Prüfung am Ende des Blocks, nicht am Anfang.',
              },
            },
            {
              title: 'break vs. continue präzise einsetzen',
              text: 'Mit **`break`** steigst du sofort aus der gesamten Schleife aus (z. B. sobald der gesuchte Treffer gefunden wurde). Mit **`continue`** überspringst du nur den Rest der **aktuellen** Runde (z. B. negative Fehlerwerte ignorieren) und gehst direkt zum nächsten Element weiter. In Funktionen ersetzt ein direktes `return` oft `break`, weil es das Ergebnis sofort zurückgibt.',
              analogy: '`continue` ist „nächster Patient, bitte!“, `break` ist „Sprechstunde sofort beendet!“.',
              takeaway: '`continue` = diese Runde überspringen; `break` = ganze Schleife sofort abbrechen.',
              check: {
                type: 'gap',
                prompt: 'Welches Schlüsselwort überspringt nur die aktuelle Schleifenrunde und macht direkt mit dem nächsten Element weiter?',
                answer: ['continue'],
                options: ['continue', 'break', 'return', 'skip'],
                why: '`continue` springt zur nächsten Iteration, während `break` die Schleife komplett beendet.',
              },
            },
          ],
          figures: [
            { diagram: loopFlowDiagram, caption: 'Die 4 Phasen jeder klassischen for-Schleife.' },
            {
              caption: 'Die drei Schleifenarten in JavaScript im Einsatzvergleich.',
              diagram: {
                type: 'compare',
                title: 'for vs. for...of vs. while',
                columns: [
                  { title: 'for (let i = 0; ...)', items: ['Volle Kontrolle über Index i', 'Rückwärts / Zweierschritte möglich', 'Achtung auf i < arr.length'] },
                  { title: 'for (const x of arr)', items: ['Direkt über Werte iterieren', 'Kein Off-by-One-Fehler', 'Funktioniert auch für Strings'] },
                  { title: 'while (bedingung)', items: ['Unbekannte Anzahl Runden', 'Bedingung im Rumpf verändern!', 'do...while läuft mind. 1x'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Addiere alle positiven Zahlen in einem Array `werte` und ignoriere negative Werte oder `0` per `continue`.',
            steps: [
              'Akkumulator `let summe = 0;` **vor** der Schleife anlegen',
              'Mit `for (const w of werte)` durch alle Zahlen laufen',
              'Mit `if (w <= 0) continue;` nicht-positive Werte überspringen, sonst `summe += w;`',
            ],
            code: 'function summePositiv(werte) {\n  let summe = 0;\n  for (const w of werte) {\n    if (w <= 0) continue;\n    summe += w;\n  }\n  return summe;\n}',
          },
          program: {
            lang: 'javascript',
            code: 'let summe = 0;\nfor (const x of [5, -2, 8]) {\n  if (x < 0) continue;\n  summe += x;\n}\nconst ergebnis = summe;',
            output: 'ergebnis -> 13',
            trace: [
              { line: 1, vars: { summe: '0' }, note: 'summe startet vor der Schleife bei 0.' },
              { line: 2, vars: { x: '5', summe: '0' }, note: '1. Element: x = 5.' },
              { line: 4, vars: { x: '5', summe: '5' }, note: '5 < 0 ist false → summe wird 5.' },
              { line: 3, vars: { x: '-2', summe: '5' }, note: '2. Element: -2 < 0 ist true → continue überspringt Zeile 4!' },
              { line: 4, vars: { x: '8', summe: '13' }, note: '3. Element: x = 8 → summe wird 5 + 8 = 13.' },
              { line: 6, vars: { ergebnis: '13' }, note: 'Schleife fertig: ergebnis ist 13.' },
            ],
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'trace',
              prompt: 'Verfolge diese JS-Schleife mit `continue` Schritt für Schritt im Debugger und sage die Checkpoints voraus!',
              lang: 'javascript',
              code: 'let summe = 0;\nfor (let i = 1; i <= 4; i++) {\n  if (i === 3) continue;\n  summe += i;\n}\nconst ziel = summe;',
              steps: [
                { line: 1, vars: { summe: 0 }, note: 'summe wird mit 0 initialisiert.' },
                { line: 2, vars: { i: 1, summe: 0 }, note: '1. Runde: i = 1 (<= 4).' },
                { line: 4, vars: { i: 1, summe: 1 }, note: 'i !== 3, also summe = 0 + 1 = 1.' },
                { line: 2, vars: { i: 2, summe: 1 }, note: '2. Runde: i = 2 (<= 4).' },
                { line: 4, vars: { i: 2, summe: 3 }, note: 'summe = 1 + 2 = 3.' },
                { line: 3, vars: { i: 3, summe: 3 }, note: '3. Runde: i === 3 ist true → continue!' },
                { line: 2, vars: { i: 4, summe: 3 }, note: 'Zeile 4 wurde übersprungen; 4. Runde: i = 4.' },
                { line: 4, vars: { i: 4, summe: 7 }, note: 'summe = 3 + 4 = 7.' },
                { line: 6, vars: { ziel: 7, summe: 7 }, note: 'i = 5 bricht ab; ziel erhält 7.' },
              ],
              checkpoints: [
                { stepIndex: 4, ask: 'varValue', varName: 'summe', expected: '3', options: ['2', '3', '4', '6'] },
                { stepIndex: 5, ask: 'nextLine', expected: '2' },
                { stepIndex: 8, ask: 'varValue', varName: 'ziel', expected: '7', options: ['6', '7', '10', '4'] },
              ],
              hints: ['Bei `i === 3` überspringt `continue` Zeile 4 und springt zurück zum Schleifenkopf (Zeile 2).'],
              explain: 'Addiert werden `1 + 2 + 4 = 7`, weil `i === 3` per `continue` übersprungen wird.',
            },
            {
              type: 'order',
              prompt: 'Bringe die Zeilen der Funktion `maxWert(zahlen)` in die richtige Reihenfolge.',
              items: [
                'function maxWert(zahlen) {',
                '  let best = zahlen[0];',
                '  for (const n of zahlen)',
                '    if (n > best) best = n;',
                '  return best;',
                '}',
              ],
              hints: ['Initialisiere `best` vor der Schleife mit dem ersten Element und gib `best` erst nach der schließenden Schleifenklammer zurück.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Summe von 1 bis n',
              task: 'Schreibe `summeBis(n)`, die mit einer Schleife alle Ganzzahlen von `1` bis `n` addiert. Ist `n <= 0`, gib `0` zurück.',
              starter: 'function summeBis(n) {\n  let summe = 0;\n  // for-Schleife von 1 bis n\n  return summe;\n}\n',
              tests: [
                { call: 'summeBis(5)', expected: '15' },
                { call: 'summeBis(1)', expected: '1' },
                { call: 'summeBis(0)', expected: '0' },
                { call: 'summeBis(-3)', expected: '0' },
              ],
              hints: ['Mit `for (let i = 1; i <= n; i++) { summe += i; }` bleibt `summe` bei `n <= 0` automatisch `0`.'],
              solution: 'function summeBis(n) {\n  let summe = 0;\n  for (let i = 1; i <= n; i++) {\n    summe += i;\n  }\n  return summe;\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum liefert diese Summen-Funktion für `[10, 20, 30]` das Ergebnis `NaN` statt `60`?',
              steps: [
                'function summeArray(arr) {',
                '  let total = 0;',
                '  for (let i = 0; i <= arr.length; i++) {',
                '    total += arr[i];',
                '  }',
                '  return total;',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                '`i <= arr.length` läuft eine Runde zu weit (Off-by-One): `arr[3]` ist `undefined`, und `60 + undefined` ergibt `NaN`! Korrekt: `i < arr.length`.',
                '`total` muss mit `1` statt `0` initialisiert werden.',
                '`arr[i]` darf in `for`-Schleifen nicht verwendet werden.',
              ],
              correctFix: 0,
              hints: ['Welchen Wert hat `arr[3]` bei einem Array der Länge `3`?'],
              explain: 'Gültige Indizes sind `0, 1, 2`. Durch `<=` wird auch `arr[3]` (`undefined`) addiert → `NaN`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Ersten Wert über Schwelle finden',
              task: 'Schreibe `ersteUeberSchwelle(werte, schwelle)`, die mit einer Schleife das **erste** Element echt größer als `schwelle` zurückgibt – oder `-1`, falls keines passt.',
              starter: 'function ersteUeberSchwelle(werte, schwelle) {\n  // Nutze for...of und frühes return (oder break)\n  return -1;\n}\n',
              tests: [
                { call: 'ersteUeberSchwelle([4, 9, 15, 22], 10)', expected: '15' },
                { call: 'ersteUeberSchwelle([1, 5, 10], 10)', expected: '-1' },
                { call: 'ersteUeberSchwelle([], 0)', expected: '-1' },
              ],
              hints: ['Laufe mit `for (const w of werte)` und prüfe `if (w > schwelle) return w;`. Nach der Schleife `return -1;`.'],
              solution: 'function ersteUeberSchwelle(werte, schwelle) {\n  for (const w of werte) {\n    if (w > schwelle) return w;\n  }\n  return -1;\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('sjs-st1-test', now, {
      kind: 'java',
      topic: 'Stufentest 1: JS-Fundament — Variablen, Typen & Logik',
      intro: 'Zeige, dass du const/let, Template Literals, ===/??/?., Bedingungen und Schleifen sicher in echtem JavaScript beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'javascript',
          title: 'Kunden-Etikett mit ?. und ??',
          task: 'Schreibe `kundenLabel(kunde)`, die `` `${name} (${punkte} Pkt.)` `` zurückgibt. Nutze `"Gast"` falls `kunde?.name` `null`/`undefined` ist, und `0` falls `kunde?.punkte` `null`/`undefined` ist (`0` darf nicht verloren gehen!).',
          starter: 'function kundenLabel(kunde) {\n  return "";\n}\n',
          tests: [
            { call: 'kundenLabel({ name: "Mia", punkte: 0 })', expected: 'Mia (0 Pkt.)' },
            { call: 'kundenLabel({ name: "Tom", punkte: 120 })', expected: 'Tom (120 Pkt.)' },
            { call: 'kundenLabel(null)', expected: 'Gast (0 Pkt.)' },
          ],
          hints: ['Nutze `const name = kunde?.name ?? "Gast";` und `const punkte = kunde?.punkte ?? 0;`.'],
          solution: 'function kundenLabel(kunde) {\n  const name = kunde?.name ?? "Gast";\n  const punkte = kunde?.punkte ?? 0;\n  return `${name} (${punkte} Pkt.)`;\n}',
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'Gerade Zahlen zählen',
          task: 'Schreibe `zaehleGerade(zahlen)`, die zählt, wie viele Elemente in `zahlen` gerade sind (`n % 2 === 0`).',
          starter: 'function zaehleGerade(zahlen) {\n  let anzahl = 0;\n  return anzahl;\n}\n',
          tests: [
            { call: 'zaehleGerade([1, 2, 4, 7, 10])', expected: '3' },
            { call: 'zaehleGerade([1, 3, 5])', expected: '0' },
            { call: 'zaehleGerade([])', expected: '0' },
          ],
          hints: ['Nutze `for (const n of zahlen)` und `if (n % 2 === 0) anzahl++;`.'],
          solution: 'function zaehleGerade(zahlen) {\n  let anzahl = 0;\n  for (const n of zahlen) {\n    if (n % 2 === 0) anzahl++;\n  }\n  return anzahl;\n}',
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'Temperatur-Warnstufe',
          task: 'Schreibe `warnstufe(grad)`: `< 0` -> `"Frost"`, `<= 25` -> `"Normal"`, sonst `"Hitze"`.',
          starter: 'function warnstufe(grad) {\n  return "";\n}\n',
          tests: [
            { call: 'warnstufe(-4)', expected: 'Frost' },
            { call: 'warnstufe(0)', expected: 'Normal' },
            { call: 'warnstufe(25)', expected: 'Normal' },
            { call: 'warnstufe(31)', expected: 'Hitze' },
          ],
          hints: ['Prüfe `if (grad < 0) return "Frost";` und `if (grad <= 25) return "Normal";`.'],
          solution: 'function warnstufe(grad) {\n  if (grad < 0) return "Frost";\n  if (grad <= 25) return "Normal";\n  return "Hitze";\n}',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze strikten Vergleich, Nullish Coalescing und Optional Chaining.',
          text: 'const istAdmin = rolle {{1}} "admin";\nconst limit = config{{2}}maxVersuche {{3}} 3;',
          gaps: [['==='], ['?.'], ['??']],
          distractors: ['==', '||'],
          hints: ['Strikt vergleichen mit `===`, sicher navigieren mit `?.`, Standardwert für `null`/`undefined` mit `??`.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Schleife, die das erste negative Element zurückgeben soll.',
          steps: [
            'function ersteNegativ(arr) {',
            '  for (let i = 0; i <= arr.length; i++) {',
            '    if (arr[i] < 0) return arr[i];',
            '  }',
            '  return null;',
            '}',
          ],
          errorIndex: 1,
          fixes: [
            'In der Schleifenbedingung muss `i < arr.length` stehen (sonst wird unnötig auf `arr[arr.length]` = `undefined` zugegriffen).',
            '`return null;` ist in JavaScript nicht erlaubt.',
            '`if (arr[i] < 0)` muss `===` verwenden.',
          ],
          correctFix: 0,
          hints: ['Achte auf die obere Grenze der `for`-Schleife!'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt Stufe 1: Smart-Ticketrechner & Tagesabrechnung',
      brief: 'Schreibe ein kleines, eigenständiges JavaScript-Modul für die Tagesabrechnung eines Kinos: Es berechnet für eine Liste von Besuchern (mit optionalen Rabatt-Daten) den jeweiligen Ticketpreis, zählt Gratis-Tickets und gibt eine lesbare Zusammenfassung per Template Literal aus.',
      steps: [
        'Schreibe eine Hilfsfunktion `ticketPreis(besucher)`, die `besucher?.alter ?? 30` ausliest: unter `6` → `0` EUR, unter `18` → `8` EUR, ab `65` → `9` EUR, sonst `14` EUR. Ein optionaler Gutschein `besucher?.gutschein ?? 0` wird abgezogen (Endpreis nie unter `0`).',
        'Schreibe eine Funktion `tagesbericht(besucherListe)`, die mit `for...of` alle Besucher durchläuft, die Gesamteinnahmen (`let umsatz = 0`) sowie die Anzahl der `0`-EUR-Tickets zählt.',
        'Gib am Ende eine formatierte Zusammenfassung per Template Literal zurück, z. B. `"4 Besucher | Umsatz: 31 EUR | Gratis: 1"`.',
      ],
      deliverable: 'code',
      starter: 'function ticketPreis(besucher) {\n  // 1. Alter & Gutschein sicher mit ?. und ?? lesen\n}\n\nfunction tagesbericht(besucherListe) {\n  // 2. Schleife über alle Besucher + Template Literal\n}\n',
      rubric: [
        { criterion: 'Konsequente Nutzung von const/let (kein var), === sowie ?. und ?? (inkl. Erhalt von 0)', points: 3 },
        { criterion: 'Korrekte Altersstaffelung und Gutschein-Abzug mit Schutz vor negativen Preisen', points: 4 },
        { criterion: 'Saubere for...of-Auswertung und formatierte Ausgabe per Template Literal', points: 3 },
      ],
      solution: `function ticketPreis(besucher) {
  const alter = besucher?.alter ?? 30;
  const gutschein = besucher?.gutschein ?? 0;

  let basis = 14;
  if (alter < 6) basis = 0;
  else if (alter < 18) basis = 8;
  else if (alter >= 65) basis = 9;

  const endpreis = basis - gutschein;
  return endpreis > 0 ? endpreis : 0;
}

function tagesbericht(besucherListe) {
  let umsatz = 0;
  let gratis = 0;

  for (const besucher of besucherListe) {
    const preis = ticketPreis(besucher);
    umsatz += preis;
    if (preis === 0) gratis++;
  }

  return \`\${besucherListe.length} Besucher | Umsatz: \${umsatz} EUR | Gratis: \${gratis}\`;
}`,
    },
  };

  /* ============================================================================
     STUFE 2: FUNKTIONEN, ARRAYS & OBJEKTE
     ============================================================================ */

  const s2: Stage = {
    id: 'sjs-st2',
    name: 'Stufe 2: Funktionen, Arrays & Objekte',
    goal: 'Arrow Functions, Rest/Spread, unveränderliche Array-Pipelines (map/filter/reduce/sort) sowie Destructuring und tiefe Objekt-Kopien souverän einsetzen.',
    sheet: `# JavaScript Stufe 2 – Spickzettel

- **Arrow Functions:** \`const doppelt = (x) => x * 2;\` · Bei Block \`{ ... }\` ist \`return\` Pflicht! Objekt-Kurzform in Klammern: \`const mach = (x) => ({ wert: x });\`.
- **Default-Parameter:** \`function preis(n, mwst = 0.19)\` greift nur bei \`undefined\` (nicht bei \`0\` oder \`null\`).
- **Rest vs. Spread (\`...\`):** In Funktionsparametern sammelt **Rest** (\`function sum(...nums)\`) Argumente als Array; beim Aufruf oder in Literalen entpackt **Spread** (\`[...a, ...b]\`, \`{ ...user, aktiv: true }\`).
- **Arrays mutierend vs. unveränderlich:** \`push\`, \`pop\`, \`splice\`, \`sort\`, \`reverse\` verändern das Original! Unveränderliche Alternativen: \`slice(start, end)\`, \`[...arr, neu]\`, \`filter\`, \`map\`, \`[...arr].sort(...)\` (bzw. ES2023 \`toSorted\`).
- **Higher-Order Methods:** \`map\` (1:1 umformen), \`filter\` (auswählen), \`reduce((acc, cur) => ..., start)\` (verdichten), \`find\` (erstes Element), \`some\` (mind. eins), \`every\` (alle).
- **Zahlen richtig sortieren:** \`[10, 2, 1].sort()\` sortiert alphabetisch (\`[1, 10, 2]\`)! Numerisch immer mit Vergleichsfunktion: \`[...nums].sort((a, b) => a - b)\`.
- **Objekte & Kopien:** Shorthand \`{ name, alter }\`, Destructuring \`const { name, rolle = 'Gast' } = user\`, Iteration via \`Object.keys / values / entries\`. Spread \`{ ...obj }\` kopiert nur **flach** (1 Ebene) – für verschachtelte Kopien nutze \`structuredClone(obj)\`!`,
    lessons: [
      /* ---------- Lektion 5 ---------- */
      {
        id: 'sjs-l5',
        title: 'Funktionen, Arrow Functions, Defaults & Rest/Spread',
        goal: 'Funktionen kompakt mit Arrow-Syntax, Default-Parametern sowie Rest- und Spread-Operator formulieren.',
        set: makeSet('sjs-l5-set', now, {
          kind: 'java',
          topic: 'Funktionen, Arrow Functions & Rest/Spread',
          intro: 'Funktionen sind die Bausteine jedes JS-Programms – mit Arrow-Syntax, Defaults und den drei Punkten (...) wird dein Code elegant und flexibel.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Utility-Bibliothek für ein Shop-Team',
            role: 'JavaScript-Bibliotheksautor*in',
            setting: 'Dein Team braucht kleine, saubere Hilfsfunktionen für Preisberechnung, variable Summen und Listen-Zusammenführung.',
            goal: 'Arrow Functions fehlerfrei schreiben, Default-Werte sauber einsetzen und Rest von Spread sicher unterscheiden.',
          },
          glossary: [
            { term: 'Arrow Function (=>)', def: 'Kompakte Funktions-Syntax (`(a, b) => a + b`) mit implizitem return bei Einzeilern ohne geschweifte Klammern.' },
            { term: 'Default-Parameter', def: 'Standardwert in der Parameterliste (`mwst = 0.19`), der automatisch einspringt, wenn `undefined` übergeben wird.' },
            { term: 'Rest-Parameter (...args)', def: 'Sammelt beliebig viele restliche Funktionsargumente zu einem echten Array zusammen.' },
            { term: 'Spread-Operator (...arr)', def: 'Entpackt die Elemente eines Arrays oder Eigenschaften eines Objekts an Ort und Stelle.' },
          ],
          bites: [
            {
              title: 'Funktionsdeklaration vs. Arrow Function (=>)',
              text: 'Neben der klassischen Deklaration `function doppelt(x) { return x * 2; }` sind **Arrow Functions** in modernem JS allgegenwärtig: `const doppelt = (x) => x * 2;`. Steht rechts vom Pfeil `=>` **kein** `{ ... }`-Block, gibt JS den Ausdruck automatisch zurück (**implizites `return`**). Sobald du `{ ... }` schreibst, brauchst du wieder ein explizites `return`!',
              analogy: 'Ohne geschweifte Klammern ist der Pfeil `=>` wie ein direkter Einwurf in die Rückgabe-Schale; mit `{ ... }` öffnest du erst eine Werkstatt mit mehreren Schritten.',
              takeaway: 'Einzeiler ohne `{}` geben direkt zurück; willst du ein Objekt direkt zurückgeben, setze runde Klammern: `(x) => ({ wert: x })`.',
              pitfall: 'Bei `const mach = (x) => { wert: x };` hält JS `{ ... }` für einen Funktionsblock (kein Objekt!) und gibt `undefined` zurück!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Arrow Function gibt korrekt das Objekt `{ id: 7 }` zurück?',
                options: ['const mach = (id) => ({ id });', 'const mach = (id) => { id };', 'const mach = (id) => [ id ];'],
                correct: 0,
                why: 'Die runden Klammern `({ id })` zwingen JS, die geschweiften Klammern als Objekt-Literal statt als Funktionsblock zu lesen.',
              },
            },
            {
              title: 'Default-Parameter statt manueller if-Prüfung',
              text: 'Statt im Funktionsrumpf mühsam zu prüfen, ob ein Parameter fehlt, schreibst du Standardwerte direkt in den Kopf: `function endpreis(netto, mwst = 0.19)`. Der Standardwert greift **ausschließlich**, wenn das Argument weggelassen oder explizit `undefined` übergeben wird. Übergibst du `0` (z. B. `0 %` Steuer), bleibt `0` vollständig erhalten!',
              analogy: 'Wie die Voreinstellung „Standard-Versand“ im Bestellformular: Nur wenn du nichts auswählst, springt sie ein.',
              takeaway: 'Default-Parameter greifen nur bei `undefined` – niemals bei `0`, `false` oder `""`.',
              check: {
                type: 'tf',
                statement: 'Bei `function endpreis(netto, mwst = 0.19)` bleibt `mwst` beim Aufruf `endpreis(100, 0)` auf `0` und wird nicht durch `0.19` ersetzt.',
                answer: true,
                why: 'Richtig! Default-Parameter springen nur bei fehlendem Argument (`undefined`) ein, nicht bei `0`.',
              },
            },
            {
              title: 'Die drei Punkte (...): Rest sammelt, Spread entpackt',
              text: 'Dieselben drei Punkte `...` erledigen je nach Position zwei spiegelverkehrte Aufgaben: In der **Parameterliste** einer Funktion sammelt der **Rest-Parameter** (`function summe(...zahlen)`) alle übergebenen Argumente als echtes Array ein. In einem **Funktionsaufruf oder Array-/Objekt-Literal** entpackt der **Spread-Operator** (`Math.max(...werte)` oder `[...a, ...b]`) alle Elemente einzeln aus.',
              analogy: 'Rest ist das Einpacken einzelner Äpfel in eine Kiste; Spread ist das Ausleeren der Kiste auf den Tisch.',
              takeaway: 'In Parametern = Rest (bündelt zum Array); in Aufrufen/Literalen = Spread (entpackt Elemente).',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'In `const neu = [0, ...alt, 9];` wirken die drei Punkte als ___ .',
                answer: ['Spread-Operator', 'Spread'],
                options: ['Spread-Operator', 'Rest-Parameter', 'Ternary-Operator', 'Nullish-Operator'],
                why: 'Innerhalb eines Array-Literals entpackt `...alt` die vorhandenen Elemente → Spread-Operator.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier wichtigsten Schreibweisen für Arrow Functions.',
              diagram: {
                type: 'table',
                title: 'Arrow-Function-Kurzformen',
                headers: ['Fall', 'Schreibweise', 'Hinweis'],
                rows: [
                  ['1 Ausdruck', '(a, b) => a + b', 'Implizites return'],
                  ['Mehrzeilig', '(x) => { const y = x * 2; return y; }', 'return Pflicht!'],
                  ['Objekt zurück', '(name) => ({ name, aktiv: true })', 'Runde Klammern Pflicht!'],
                  ['Ohne Parameter', '() => 42', 'Leere Klammern () Pflicht'],
                ],
              },
            },
            {
              caption: 'Spiegelbild: Rest bündelt Argumente, Spread entpackt Sammlungen.',
              diagram: {
                type: 'compare',
                title: 'Rest vs. Spread (...)',
                columns: [
                  { title: 'Rest (Sammeln)', items: ['Steht in Funktions-Parametern', 'function sum(...nums) {}', 'Muss letzter Parameter sein', 'Erzeugt ein echtes Array'] },
                  { title: 'Spread (Entpacken)', items: ['Steht in Aufrufen & Literalen', 'Math.max(...nums)', 'Kombiniert: [...a, ...b]', 'Kopiert flach: { ...obj }'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Schreibe eine Arrow Function `begruesseAlle(gruss = "Hallo", ...namen)`, die jeden Namen mit dem Gruß kombiniert.',
            steps: [
              'Standardwert `gruss = "Hallo"` vor dem Rest-Parameter `...namen` definieren',
              'Rest-Parameter `namen` ist direkt ein echtes Array und lässt sich mit `.map(...)` oder `for...of` durchlaufen',
              'Ergebnis-Array zurückgeben',
            ],
            code: 'const begruesseAlle = (gruss = "Hallo", ...namen) =>\n  namen.map((n) => `${gruss}, ${n}!`);',
          },
          program: {
            lang: 'javascript',
            code: 'const basis = [10, 20];\nconst alle = [...basis, 30];\nconst summe = (...werte) => {\n  let s = 0;\n  for (const w of werte) s += w;\n  return s;\n};\nconst res = summe(...alle);',
            output: 'res -> 60',
            trace: [
              { line: 1, vars: { basis: '[10, 20]' }, note: 'Ausgangs-Array basis anlegen.' },
              { line: 2, vars: { alle: '[10, 20, 30]' }, note: 'Spread (...basis) entpackt 10 und 20 in ein neues Array.' },
              { line: 8, vars: { werte: '[10, 20, 30]' }, note: 'Spread beim Aufruf + Rest im Parameter übergibt alle 3 Zahlen.' },
              { line: 6, vars: { res: '60' }, note: '10 + 20 + 30 = 60 wird zurückgegeben.' },
            ],
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Entscheide jeweils, ob `...` hier als Rest-Parameter (sammelt) oder als Spread-Operator (entpackt) eingesetzt wird.',
              groups: ['Rest (sammelt)', 'Spread (entpackt)'],
              items: [
                { text: 'function logge(titel, ...zeilen) {}', group: 0 },
                { text: 'const kopie = [...original];', group: 1 },
                { text: 'Math.min(...preise)', group: 1 },
                { text: 'const sum = (...nums) => nums.length;', group: 0 },
                { text: 'const zusammen = [...a, ...b];', group: 1 },
                { text: 'const [erster, ...rest] = liste;', group: 0 },
              ],
              hints: ['Steht `...` links/in einer Parameter- oder Destructuring-Liste, sammelt es (Rest); rechts in einem Wert/Aufruf entpackt es (Spread).'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze Arrow-Pfeil, Default-Parameter und Rest-Parameter.',
              text: 'const multi = (a, b {{1}} 2) {{2}} a * b;\nfunction anzahl({{3}}elemente) {\n  return elemente.length;\n}',
              gaps: [['='], ['=>'], ['...']],
              distractors: ['===', '->'],
              hints: ['Default-Wert mit `=`, Arrow Function mit `=>`, Rest-Parameter mit `...`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Bruttopreis mit Default-MwSt.',
              task: 'Schreibe `endpreis(netto, mwst = 0.19)`, die `netto * (1 + mwst)` auf 2 Nachkommastellen gerundet zurückgibt (`Math.round(... * 100) / 100`).',
              starter: 'function endpreis(netto, mwst = 0.19) {\n  return 0;\n}\n',
              tests: [
                { call: 'endpreis(100)', expected: '119' },
                { call: 'endpreis(100, 0.07)', expected: '107' },
                { call: 'endpreis(50, 0)', expected: '50' },
              ],
              hints: ['Nutze `return Math.round(netto * (1 + mwst) * 100) / 100;`.'],
              solution: 'function endpreis(netto, mwst = 0.19) {\n  return Math.round(netto * (1 + mwst) * 100) / 100;\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum gibt `machePunkt(3, 5)` hier `undefined` statt `{ x: 3, y: 5 }` zurück?',
              steps: [
                'const machePunkt = (x, y) => { x, y };',
                'const p = machePunkt(3, 5);',
                'console.log(p);',
              ],
              errorIndex: 0,
              fixes: [
                'Ohne runde Klammern liest JS `{ x, y }` als Funktionsblock ohne `return` – richtig ist `const machePunkt = (x, y) => ({ x, y });`.',
                'Arrow Functions dürfen keine zwei Parameter `(x, y)` besitzen.',
                'Objekt-Eigenschaften dürfen nicht `x` und `y` heißen.',
              ],
              correctFix: 0,
              hints: ['Wie erkennt JavaScript nach `=>`, dass `{ ... }` ein Objekt-Literal sein soll?'],
              explain: 'Erst `({ x, y })` macht die geschweiften Klammern zu einem Objekt-Ausdruck mit implizitem `return`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Beliebig viele Zahlen summieren (Rest)',
              task: 'Schreibe `summeAlle(...zahlen)`, die beliebig viele übergebene Zahlen addiert (ohne Argumente -> `0`).',
              starter: 'function summeAlle(...zahlen) {\n  return 0;\n}\n',
              tests: [
                { call: 'summeAlle(1, 2, 3, 4)', expected: '10' },
                { call: 'summeAlle(42)', expected: '42' },
                { call: 'summeAlle()', expected: '0' },
              ],
              hints: ['Iteriere mit `for (const n of zahlen)` oder nutze `zahlen.reduce((a, b) => a + b, 0)`.'],
              solution: 'function summeAlle(...zahlen) {\n  let total = 0;\n  for (const n of zahlen) total += n;\n  return total;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'sjs-l6',
        title: 'Arrays meistern: slice vs. splice, Suchen & Immutability',
        goal: 'Mutierende und nicht-mutierende Array-Methoden sicher trennen, Elemente gezielt finden und Arrays unveränderlich aktualisieren.',
        set: makeSet('sjs-l6-set', now, {
          kind: 'java',
          topic: 'Arrays, slice vs. splice & Immutability',
          intro: 'Arrays sind das Arbeitspferd in JavaScript – doch ein unachtsamer Aufruf von splice oder push kann fremde Daten heimlich mitverändern.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Warenkorb-State ohne Geister-Bugs',
            role: 'Frontend-State-Entwickler*in',
            setting: 'Im Webshop verschwinden Artikel plötzlich auch aus der Bestellhistorie, sobald der Warenkorb geleert wird – Ursache sind versteckte Array-Mutationen.',
            goal: 'Mutationen gezielt erkennen, mit slice/Spread unveränderlich arbeiten und Suchmethoden sicher nutzen.',
          },
          glossary: [
            { term: 'Mutation', def: 'Direkte Veränderung eines bestehenden Arrays im Speicher (z. B. durch push, pop, splice, reverse, sort).' },
            { term: 'Immutability', def: 'Unveränderlichkeit: Statt das Original zu ändern, wird ein neues Array mit der gewünschten Änderung erzeugt.' },
            { term: 'slice(start, end)', def: 'Erstellt eine flache Teilkopie ab Index start bis (exklusive) end – lässt das Original völlig unberührt.' },
            { term: 'splice(start, delCount)', def: 'Entfernt oder fügt Elemente direkt im Original-Array ein (MUTIERT das Original!).' },
          ],
          bites: [
            {
              title: 'push/pop, unshift/shift & die Mutations-Falle',
              text: 'Arrays lassen sich am Ende mit **`push(x)`** (anhängen) und **`pop()`** (letztes entfernen) sowie am Anfang mit **`unshift(x)`** und **`shift()`** verändern. Alle vier **mutieren** das Original-Array! In modernen UI-Apps (z. B. React) und Funktionen mit fremden Daten willst du das Original oft **nicht** antasten – statt `arr.push(neu)` erzeugst du dann ein frisches Array: `const aktualisiert = [...arr, neu];`.',
              analogy: 'Mutation bedeutet, auf dem gemeinsamen Original-Dokument mit Tipp-Ex herumzumalen; Immutability heißt, eine saubere Kopie mit deiner Änderung anzulegen.',
              takeaway: 'Willst du Nebeneffekte vermeiden, nutze `[...arr, neu]` statt `arr.push(neu)`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Ausdruck hängt `"Milch"` an `liste` an, **ohne** das Original-Array `liste` zu verändern?',
                options: ['const neu = [...liste, "Milch"];', 'liste.push("Milch");', 'liste.unshift("Milch");'],
                correct: 0,
                why: 'Spread `[...liste, "Milch"]` erzeugt ein brandneues Array und lässt `liste` unangetastet.',
              },
            },
            {
              title: 'slice vs. splice – zwei ähnliche Namen, völlig andere Wirkung',
              text: 'Der häufigste Array-Verwechsler in JS: **`arr.slice(1, 3)`** schneidet eine **Kopie** von Index `1` bis *vor* Index `3` heraus (also Indizes `1` und `2`) und lässt `arr` **unverändert**. **`arr.splice(1, 2)`** dagegen entfernt ab Index `1` exakt `2` Elemente **direkt aus `arr`** (und gibt die gelöschten zurück). Merkhilfe: *slice* hat das kürzere Wort für „Scheibe abschneiden (Kopie)“, *splice* mit **p** **p**flügt das Original um!',
              analogy: '`slice` fotografiert einen Ausschnitt eines Buches; `splice` reißt die Seiten physisch heraus.',
              takeaway: '`slice(start, end)` kopiert sicher (Ende exklusiv); `splice(start, anzahl)` verändert das Original-Array!',
              contrast: {
                myth: 'Der zweite Parameter bei `slice(1, 3)` und `splice(1, 3)` bedeutet bei beiden den End-Index.',
                reality: 'Bei `slice(start, end)` ist der zweite Parameter der **exklusive End-Index**, bei `splice(start, deleteCount)` dagegen die **Anzahl zu löschender Elemente**!',
                why: 'Genau deshalb prüft man immer zweimal, ob man `slice` (Kopie + End-Index) oder `splice` (Mutation + Anzahl) meint.',
              },
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Nach `const teil = arr.slice(1, 3);` ist das ursprüngliche Array `arr` noch genauso lang wie vorher.',
                answer: true,
                why: 'Stimmt! `slice()` erzeugt immer eine neue Teilkopie und mutiert `arr` niemals.',
              },
            },
            {
              title: 'Gezielt suchen: includes, indexOf, find & findIndex',
              text: 'Für einfache Werte (Zahlen, Strings) prüfst du Vorhandensein mit **`arr.includes(wert)`** (`true`/`false`) oder suchst die Position mit **`arr.indexOf(wert)`** (Index oder `-1` falls nicht gefunden). Sobald dein Array **Objekte** enthält (z. B. Artikel mit `id`), brauchst du eine Testfunktion: **`arr.find((item) => item.id === 42)`** liefert das **erste passende Objekt** (oder `undefined`), **`arr.findIndex(...)`** dessen Position (oder `-1`).',
              analogy: '`includes` fragt „Ist Äpfel auf der Liste?“; `find` durchsucht Visitenkarten und gibt dir die erste Karte zurück, auf der „Zürich“ steht.',
              takeaway: 'Primitive Werte → `includes` / `indexOf`; Objekte nach Bedingung → `find` / `findIndex`.',
              check: {
                type: 'gap',
                prompt: 'Welche Array-Methode gibt das erste passende Objekt anhand einer Bedingungsfunktion zurück (oder `undefined`)?',
                answer: ['find', '.find()', 'find()'],
                options: ['find', 'includes', 'indexOf', 'slice'],
                why: '`find(fn)` ruft die Prüffunktion für jedes Element auf und gibt den ersten Treffer direkt zurück.',
              },
            },
          ],
          figures: [
            {
              caption: 'Mutierende Methoden ändern das Original direkt; unveränderliche liefern neue Werte.',
              diagram: {
                type: 'compare',
                title: 'Mutierend vs. Unveränderlich (Immutable)',
                columns: [
                  { title: 'Mutiert Original!', items: ['push() / pop()', 'unshift() / shift()', 'splice(start, count)', 'sort() / reverse()'] },
                  { title: 'Lässt Original ganz', items: ['slice(start, end)', '[...arr, neu] (Spread)', 'concat() / filter() / map()', 'includes() / find() / indexOf()'] },
                ],
              },
            },
            {
              caption: 'Speicherbild: nums.slice(1, 3) kopiert die Indizes 1 und 2 – Index 3 stoppt den Schnitt.',
              diagram: {
                type: 'memory',
                title: 'nums = [10, 20, 30, 40] -> slice(1, 3) = [20, 30]',
                cells: [
                  { id: 'c0', index: '0', value: '10' },
                  { id: 'c1', index: '1', value: '20', highlight: true, note: 'start' },
                  { id: 'c2', index: '2', value: '30', highlight: true, note: 'inkl.' },
                  { id: 'c3', index: '3', value: '40', note: 'end (exkl.)' },
                ],
              },
            },
          ],
          example: {
            problem: 'Entferne ein Element an Position `idx` aus `arr` **unveränderlich** (das Original `arr` darf nicht verändert werden!).',
            steps: [
              'Alle Elemente *vor* `idx` mit `arr.slice(0, idx)` kopieren',
              'Alle Elemente *nach* `idx` mit `arr.slice(idx + 1)` kopieren',
              'Beide Teile per Spread kombinieren: `[...arr.slice(0, idx), ...arr.slice(idx + 1)]`',
            ],
            code: 'function ohneIndex(arr, idx) {\n  if (idx < 0 || idx >= arr.length) return [...arr];\n  return [...arr.slice(0, idx), ...arr.slice(idx + 1)];\n}',
          },
          program: {
            lang: 'javascript',
            code: 'const korb = ["Brot", "Käse", "Apfel"];\nconst auszug = korb.slice(0, 2);\nconst erweitert = [...korb, "Tee"];\nconst hatApfel = korb.includes("Apfel");',
            output: 'korb.length -> 3, erweitert.length -> 4',
            trace: [
              { line: 1, vars: { korb: '["Brot","Käse","Apfel"]' }, note: 'Original-Warenkorb mit 3 Artikeln.' },
              { line: 2, vars: { auszug: '["Brot","Käse"]' }, note: 'slice(0, 2) kopiert Indizes 0 und 1; korb bleibt 3 Elemente lang.' },
              { line: 3, vars: { erweitert: '["Brot","Käse","Apfel","Tee"]' }, note: 'Spread erzeugt neues Array mit 4 Elementen.' },
              { line: 4, vars: { hatApfel: 'true' }, note: 'includes() prüft strikt auf "Apfel" → true.' },
            ],
          },
          labs: [],
          bossIndex: 3,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Sortiere diese Array-Methoden danach, ob sie das Original-Array verändern (mutieren) oder unverändert lassen.',
              groups: ['Mutiert das Original', 'Lässt Original unverändert'],
              items: [
                { text: 'arr.push(9)', group: 0 },
                { text: 'arr.splice(1, 2)', group: 0 },
                { text: 'arr.reverse()', group: 0 },
                { text: 'arr.slice(1, 3)', group: 1 },
                { text: 'arr.includes(9)', group: 1 },
                { text: 'arr.find(x => x > 5)', group: 1 },
              ],
              hints: ['Denk an die Merkhilfe: `splice` pflügt um, `slice` kopiert eine Scheibe.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Unveränderlich Element an Index entfernen',
              task: 'Schreibe `ohneIndex(arr, idx)`, die ein **neues** Array ohne das Element an Index `idx` zurückgibt. Wichtig: Das übergebene `arr` darf **nicht** mutiert werden!',
              starter: 'function ohneIndex(arr, idx) {\n  // Nutze slice + Spread (oder filter), kein splice auf arr!\n  return [];\n}\n',
              tests: [
                { call: 'ohneIndex(["a", "b", "c"], 1)', expected: '["a","c"]' },
                { call: '(() => { const orig = [10, 20, 30]; const neu = ohneIndex(orig, 0); return [orig.length, neu]; })()', expected: '[3,[20,30]]' },
              ],
              hints: ['Mit `arr.filter((_, i) => i !== idx)` oder `[...arr.slice(0, idx), ...arr.slice(idx + 1)]` bleibt `arr` garantiert unverändert.'],
              solution: 'function ohneIndex(arr, idx) {\n  return arr.filter((_, i) => i !== idx);\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum hat die Original-Playlist `songs` nach dem Aufruf plötzlich nur noch 2 statt 4 Einträge?',
              steps: [
                'const songs = ["Intro", "Track A", "Track B", "Outro"];',
                'const vorschau = songs.splice(0, 2);',
                'console.log(songs.length); // 2 statt 4!',
              ],
              errorIndex: 1,
              fixes: [
                '`splice(0, 2)` löscht die ersten 2 Elemente direkt aus `songs` – für eine reine Vorschau-Kopie muss es `songs.slice(0, 2)` heißen!',
                '`const` darf nicht für Arrays verwendet werden.',
                '`songs.length` zählt in JavaScript ab `1` statt `0`.',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Wirkung von `splice` und `slice` auf das Original-Array.'],
              explain: '`splice` mutiert `songs` direkt; `slice(0, 2)` kopiert die ersten beiden Einträge und lässt `songs` bei Länge 4.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Artikel per ID mit find() nachschlagen',
              task: 'Schreibe `findeArtikel(liste, id)`, die mit `.find()` den ersten Eintrag mit `item.id === id` sucht und dessen `name` zurückgibt – oder `"Nicht gefunden"`, falls kein Eintrag existiert.',
              starter: 'function findeArtikel(liste, id) {\n  return "Nicht gefunden";\n}\n',
              tests: [
                { call: 'findeArtikel([{ id: 1, name: "Maus" }, { id: 2, name: "Tastatur" }], 2)', expected: 'Tastatur' },
                { call: 'findeArtikel([{ id: 1, name: "Maus" }], 99)', expected: 'Nicht gefunden' },
              ],
              hints: ['Nutze `const treffer = liste.find((item) => item.id === id); return treffer?.name ?? "Nicht gefunden";`.'],
              solution: 'function findeArtikel(liste, id) {\n  const treffer = liste.find((item) => item.id === id);\n  return treffer?.name ?? "Nicht gefunden";\n}',
            },
            {
              type: 'calc',
              problem: 'Welchen Zahlenwert liefert `[10, 20, 30, 40, 50].slice(1, 4).length` in JavaScript?',
              answer: { type: 'number', value: '3', tolerance: 0 },
              hints: ['`slice(1, 4)` kopiert die Indizes `1`, `2` und `3` (`[20, 30, 40]`).'],
              steps: ['Indizes 1, 2, 3 ergeben 3 Elemente → `length === 3`.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 7 ---------- */
      {
        id: 'sjs-l7',
        title: 'Higher-Order Array Methods: map, filter, reduce & sort',
        goal: 'Daten deklarativ mit map, filter, reduce, some, every und einer numerischen sort-Vergleichsfunktion verarbeiten.',
        set: makeSet('sjs-l7-set', now, {
          kind: 'java',
          topic: 'map, filter, reduce, some, every & sort',
          intro: 'Higher-Order-Methoden ersetzen sperrige Schleifen durch lesbare Daten-Pipelines – die wohl wichtigste Technik im modernen JS-Alltag.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Umsatz- & Bestell-Analyse-Pipeline',
            role: 'Data-Frontend-Entwickler*in',
            setting: 'Das Dashboard soll aus rohen Bestell-Arrays den bezahlten Gesamtumsatz berechnen, Warnungen prüfen und Ranglisten korrekt sortieren.',
            goal: 'Filter-, Transformations- und Aggregationsketten sauber schreiben und die berüchtigte JS-Sortierfalle umgehen.',
          },
          glossary: [
            { term: 'Higher-Order Function', def: 'Eine Funktion, die eine andere Funktion als Argument annimmt (Callback) oder zurückgibt – wie map, filter, reduce.' },
            { term: 'map()', def: 'Wandelt jedes Element 1:1 in ein neues Element um (Ergebnis-Array hat immer exakt dieselbe Länge).' },
            { term: 'filter()', def: 'Behält nur die Elemente, für die die Prüffunktion true zurückgibt (neues Array).' },
            { term: 'reduce()', def: 'Verdichtet ein Array Schritt für Schritt über einen Akkumulator (acc) zu einem einzigen Ergebniswert.' },
          ],
          bites: [
            {
              title: 'map & filter: Deklarativ statt Schleifen-Boilerplate',
              text: 'Mit **`arr.map((x) => ...)`** transformierst du jedes Element in einen neuen Wert – das Ergebnis-Array ist **immer genauso lang** wie das Original (`[1, 2, 3].map(x => x * 2)` → `[2, 4, 6]`, oder `arr.map((u) => u.name)`). Mit **`arr.filter((x) => bedingung)`** wählst du alle passenden Elemente aus. Beide lassen das Original unberührt und lassen sich wie Rohrleitungen hintereinanderhängen: `daten.filter(...).map(...)`!',
              analogy: '`filter` ist das Sieb, das nur reife Früchte durchlässt; `map` ist die Presse, die aus jeder Frucht ein Glas Saft macht.',
              takeaway: '`map` ändert den Inhalt (gleiche Länge), `filter` ändert die Auswahl (oft kürzer).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Methode nutzt du, um aus `[{ name: "Ada" }, { name: "Linus" }]` das String-Array `["Ada", "Linus"]` zu erzeugen?',
                options: ['arr.map((u) => u.name)', 'arr.filter((u) => u.name)', 'arr.some((u) => u.name)'],
                correct: 0,
                why: 'Eine 1:1-Umwandlung jedes Elements in einen anderen Wert ist exakt der Job von `map()`.',
              },
            },
            {
              title: 'reduce, some & every: Verdichten & Prüfen',
              text: '**`arr.reduce((acc, cur) => acc + cur, 0)`** faltet ein gesamtes Array zu einem einzigen Wert zusammen (z. B. Summe, Maximum oder Gruppierungs-Objekt). Der zweite Parameter (`0`) ist der **Startwert** – vergiss ihn nie bei leeren Arrays! Für schnelle Ja/Nein-Fragen über das ganze Array gibt es **`some(fn)`** (*erfüllt mindestens eins?*) und **`every(fn)`** (*erfüllen alle?*).',
              analogy: '`reduce` ist ein Schneeball, der den Berg hinunterrollt und jedes Element einsammelt; `some` fragt „Ist mindestens ein fauler Apfel im Korb?“, `every` fragt „Sind alle reif?“.',
              takeaway: 'Bei `reduce` immer einen klaren Startwert (z. B. `0` oder `{}`) angeben, damit auch leere Arrays `[]` sicher funktionieren.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Welche Methode prüft, ob **alle** Elemente eines Arrays eine Bedingung erfüllen?',
                answer: ['every', '.every()', 'every()'],
                options: ['every', 'some', 'filter', 'find'],
                why: '`every()` gibt nur dann `true` zurück, wenn die Bedingung für jedes einzelne Element gilt.',
              },
            },
            {
              title: 'Die berüchtigte sort()-Falle in JavaScript!',
              text: 'Ein legendärer JS-Stolperstein: **`[100, 20, 3].sort()`** liefert **`[100, 20, 3]`** statt `[3, 20, 100]`! Warum? Ohne Argument wandelt `sort()` alles in **Strings** um und sortiert lexikografisch (`"100"` kommt vor `"20"`!). Außerdem **mutiert** `sort()` das Original-Array! Richtig und sicher sortierst du Zahlen immer mit Kopie + Vergleichsfunktion: **`[...nums].sort((a, b) => a - b)`** (aufsteigend) bzw. `b - a` (absteigend).',
              analogy: 'Ohne Vergleichsfunktion sortiert `sort()` wie ein Telefonbuch nach Anfangsbuchstaben – da steht „100“ tatsächlich vor „20“.',
              takeaway: 'Zahlen immer mit `[...arr].sort((a, b) => a - b)` sortieren (kopieren + numerisch vergleichen)!',
              pitfall: '`nums.sort()` ohne Vergleichsfunktion ist bei Zahlen fast immer ein schwerer Bug – und verändert `nums` direkt mit!',
              check: {
                type: 'tf',
                statement: 'Ohne Vergleichsfunktion sortiert `[10, 2, 1].sort()` in JavaScript zu `[1, 10, 2]`.',
                answer: true,
                why: 'Genau! Als Strings gilt `"1" < "10" < "2"` – deshalb immer `(a, b) => a - b` übergeben.',
              },
            },
          ],
          figures: [
            { diagram: pipelineFlowDiagram, caption: 'Vom Roh-Array über filter & map zum verdichteten Endergebnis.' },
            {
              caption: 'Die sechs wichtigsten Array-Methoden und ihr Rückgabetyp.',
              diagram: {
                type: 'table',
                title: 'Higher-Order Array Methods',
                headers: ['Methode', 'Rückgabe', 'Mutiert?'],
                rows: [
                  ['map(fn)', 'Neues Array (gleiche Länge)', 'Nein'],
                  ['filter(fn)', 'Neues Array (Teilmenge)', 'Nein'],
                  ['reduce(fn, init)', 'Einzelwert (Zahl, Objekt …)', 'Nein'],
                  ['some(fn) / every(fn)', 'boolean (true / false)', 'Nein'],
                  ['sort(cmp)', 'Dasselbe Array sortiert!', 'JA! (vorher [...arr])'],
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne die Summe aller bezahlten Bestellungen aus `[{ betrag: 20, bezahlt: true }, { betrag: 50, bezahlt: false }, { betrag: 15, bezahlt: true }]`.',
            steps: [
              'Mit `.filter((b) => b.bezahlt)` nur bezahlte Bestellungen behalten',
              'Mit `.reduce((sum, b) => sum + b.betrag, 0)` die Beträge ab Startwert `0` aufaddieren',
            ],
            code: 'function umsatzBezahlt(bestellungen) {\n  return bestellungen\n    .filter((b) => b.bezahlt)\n    .reduce((sum, b) => sum + b.betrag, 0);\n}',
          },
          program: {
            lang: 'javascript',
            code: 'const preise = [12, 5, 30, 8];\nconst ab10 = preise.filter((p) => p >= 10);\nconst rabatt = ab10.map((p) => p * 0.9);\nconst total = rabatt.reduce((s, p) => s + p, 0);',
            output: 'total -> 37.8',
            trace: [
              { line: 1, vars: { preise: '[12, 5, 30, 8]' }, note: 'Ausgangspreise.' },
              { line: 2, vars: { ab10: '[12, 30]' }, note: 'filter behält nur Preise >= 10.' },
              { line: 3, vars: { rabatt: '[10.8, 27]' }, note: 'map zieht bei jedem Preis 10 % ab.' },
              { line: 4, vars: { total: '37.8' }, note: 'reduce addiert 0 + 10.8 + 27 = 37.8.' },
            ],
          },
          labs: [],
          bossIndex: 3,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aufgabe der passendsten Array-Methode zu.',
              groups: ['map', 'filter', 'reduce', 'some / every'],
              items: [
                { text: 'Alle Namen in Großbuchstaben umwandeln', group: 0 },
                { text: 'Nur Artikel unter 20 EUR behalten', group: 1 },
                { text: 'Gesamtsumme eines Warenkorbs berechnen', group: 2 },
                { text: 'Prüfen, ob mindestens ein Task überfällig ist', group: 3 },
                { text: 'Aus User-Objekten nur die E-Mail-Strings holen', group: 0 },
                { text: 'Prüfen, ob alle Felder gültig ausgefüllt sind', group: 3 },
              ],
              hints: ['1:1-Umwandlung = `map`, Auswahl = `filter`, 1 Ergebniswert = `reduce`, Ja/Nein-Prüfung = `some`/`every`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Bezahlten Umsatz mit filter & reduce berechnen',
              task: 'Schreibe `umsatzBezahlt(bestellungen)`, die aus Objekten `{ betrag, bezahlt }` die Summe aller `betrag`-Werte mit `bezahlt === true` zurückgibt.',
              starter: 'function umsatzBezahlt(bestellungen) {\n  // Nutze filter() und reduce()\n  return 0;\n}\n',
              tests: [
                { call: 'umsatzBezahlt([{ betrag: 20, bezahlt: true }, { betrag: 50, bezahlt: false }, { betrag: 15, bezahlt: true }])', expected: '35' },
                { call: 'umsatzBezahlt([{ betrag: 10, bezahlt: false }])', expected: '0' },
                { call: 'umsatzBezahlt([])', expected: '0' },
              ],
              hints: ['Verkette `bestellungen.filter((b) => b.bezahlt).reduce((sum, b) => sum + b.betrag, 0)`.'],
              solution: 'function umsatzBezahlt(bestellungen) {\n  return bestellungen\n    .filter((b) => b.bezahlt)\n    .reduce((sum, b) => sum + b.betrag, 0);\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum liefert diese Funktion für `[100, 20, 3]` das falsche Ergebnis `[100, 20, 3]` und verändert zusätzlich das Original?',
              steps: [
                'function kleinsteZuerst(zahlen) {',
                '  return zahlen.sort();',
                '}',
              ],
              errorIndex: 1,
              fixes: [
                '`sort()` ohne Vergleichsfunktion sortiert alphabetisch als Strings UND mutiert `zahlen` – richtig ist `[...zahlen].sort((a, b) => a - b)`.',
                '`sort()` funktioniert in JavaScript nur ab 5 Elementen.',
                'Man muss zuerst `.reverse()` vor `.sort()` aufrufen.',
              ],
              correctFix: 0,
              hints: ['Wie sortiert `sort()` ohne Argument, und was tut es mit dem Original-Array?'],
              explain: 'Erst `[...zahlen].sort((a, b) => a - b)` kopiert das Array und sortiert numerisch aufsteigend zu `[3, 20, 100]`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Zahlen sauber & unveränderlich sortieren',
              task: 'Schreibe `sortiereZahlen(nums)`, die ein **neues** aufsteigend sortiertes Zahlen-Array zurückgibt, ohne `nums` zu verändern.',
              starter: 'function sortiereZahlen(nums) {\n  return [];\n}\n',
              tests: [
                { call: 'sortiereZahlen([100, 20, 3, -5])', expected: '[-5,3,20,100]' },
                { call: '(() => { const a = [10, 2, 1]; const s = sortiereZahlen(a); return [a, s]; })()', expected: '[[10,2,1],[1,2,10]]' },
              ],
              hints: ['Kopiere mit `[...nums]` und sortiere mit `.sort((a, b) => a - b)`.'],
              solution: 'function sortiereZahlen(nums) {\n  return [...nums].sort((a, b) => a - b);\n}',
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte dieser Pipeline (erst filtern, dann verdoppeln, dann summieren) in die logisch richtige Reihenfolge.',
              items: [
                'const ergebnis = zahlen',
                '  .filter((n) => n > 0)',
                '  .map((n) => n * 2)',
                '  .reduce((acc, n) => acc + n, 0);',
              ],
              hints: ['Zuerst ungültige Zahlen ausfiltern, dann verbleibende umformen, erst ganz zum Schluss auf eine einzelne Zahl reduzieren!'],
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'sjs-l8',
        title: 'Objekte, Destructuring, Object.entries & structuredClone',
        goal: 'Objekte mit Destructuring und Object.keys/values/entries verarbeiten und Referenz-Bugs durch flache vs. tiefe Kopien vermeiden.',
        set: makeSet('sjs-l8-set', now, {
          kind: 'java',
          topic: 'Objekte, Destructuring & Referenz vs. Kopie',
          intro: 'Objekte strukturieren komplexe Daten – aber weil JS Objekte per Referenz weitergibt, entstehen schnell unerwartete Änderungen an ganz anderer Stelle.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Spurensuche: Warum ändert die Profil-Vorschau echte Nutzerdaten?',
            role: 'Senior-Debugger*in',
            setting: 'In der Benutzerverwaltung überschreibt eine „Vorschau-Kopie“ plötzlich die echte Adresse des eingeloggten Nutzers.',
            goal: 'Destructuring sicher einsetzen, Objekt-Einträge aggregieren und flache von tiefen Kopien (`structuredClone`) unterscheiden.',
          },
          glossary: [
            { term: 'Destructuring', def: 'Entpackt Eigenschaften eines Objekts direkt in Variablen: `const { name, rolle = "Gast" } = user;`.' },
            { term: 'Referenz-Semantik', def: 'Objekt-Variablen speichern keinen eigenen Inhalt, sondern einen Zeiger auf das Objekt im Speicher.' },
            { term: 'Flache Kopie (Shallow Copy)', def: '`{ ...obj }` kopiert nur die oberste Ebene; verschachtelte Objekte zeigen weiterhin auf dasselbe Original!' },
            { term: 'structuredClone()', def: 'Eingebaute Standard-Funktion in modernem JS (Browser & Node), die verschachtelte Objekte/Arrays vollständig tief kopiert.' },
          ],
          bites: [
            {
              title: 'Shorthand-Properties & Object Destructuring',
              text: 'Haben Variable und Schlüssel denselben Namen, erlaubt JS **Shorthand-Properties**: `{ name, alter }` statt `{ name: name, alter: alter }`. Umgekehrt entpackt **Destructuring** Eigenschaften direkt in Konstanten – inklusive Umbenennung und Standardwert: `const { name: benutzer, rolle = "Gast" } = profil;`. Dynamische Schlüssel liest du mit eckigen Klammern `obj[schluessel]` statt `obj.schluessel`.',
              analogy: 'Destructuring ist wie das Auspacken eines Koffers direkt in beschriftete Schubladen – und fehlt der Regenschirm, liegt dort schon der Ersatz bereit.',
              takeaway: '`const { a, b = 0 } = obj` entpackt sauber; dynamische Variablen-Schlüssel brauchen immer `obj[key]`.',
              check: {
                type: 'choice',
                q: 'Was steht in `rolle` nach `const { name, rolle = "Gast" } = { name: "Ada" };`?',
                options: ['"Gast"', 'undefined', 'Fehler (ReferenceError)'],
                correct: 0,
                why: 'Weil `rolle` im Objekt `undefined` ist, greift der Destructuring-Default `"Gast"`.',
              },
            },
            {
              title: 'Über Objekte iterieren: Object.keys, values & entries',
              text: 'Objekte sind nicht direkt mit `for...of` durchlaufbar – dafür liefert `Object` drei Super-Werkzeuge, die echte Arrays zurückgeben: **`Object.keys(obj)`** (alle Schlüssel), **`Object.values(obj)`** (alle Werte) und **`Object.entries(obj)`** (Array aus `[key, value]`-Paaren). Damit nutzt du sofort `for (const [k, v] of Object.entries(obj))` oder `.map/.filter/.reduce` – und baust mit **`Object.fromEntries(paare)`** wieder ein Objekt daraus!',
              analogy: '`Object.entries()` macht aus einem Karteikasten eine sortierbare Tabelle aus `[Etikett, Inhalt]`-Zeilen.',
              takeaway: '`Object.entries(obj)` + `Object.fromEntries(...)` verwandeln jedes Objekt in eine Array-Pipeline und zurück.',
              check: {
                type: 'gap',
                prompt: 'Welche Methode gibt alle `[schluessel, wert]`-Paare eines Objekts als Array zurück?',
                answer: ['Object.entries', 'Object.entries()'],
                options: ['Object.entries', 'Object.keys', 'Object.values', 'Object.assign'],
                why: '`Object.entries(obj)` liefert `[["a", 1], ["b", 2]]` – ideal zum Destructuren in Schleifen.',
              },
            },
            {
              title: 'Referenz vs. Kopie: { ...obj } vs. structuredClone()',
              text: 'Schreibst du `const b = user;` für ein Objekt `user`, entsteht **keine** Kopie – beide Variablen zeigen auf **dasselbe Objekt** im Speicher! Mit Spread `const kopie = { ...user };` erstellst du zwar ein neues äußeres Objekt, aber **verschachtelte Unterobjekte** (`kopie.adresse.stadt` und `user.adresse.stadt`) werden weiter geteilt (**flache Kopie / Shallow Copy**). Willst du eine echte, vollständig unabhängige **tiefe Kopie (Deep Copy)** über alle Ebenen, nutze **`structuredClone(user)`** oder kopiere die geänderte Unterebene gezielt per Spread mit!',
              analogy: 'Eine flache Kopie kopiert nur den Deckel eines Ordners – die eingehefteten Unterordner sind noch dieselben Originale. `structuredClone` kopiert jede einzelne Seite bis ins letzte Fach.',
              takeaway: '`b = a` ist ein Alias; `{ ...a }` kopiert 1 Ebene flach; `structuredClone(a)` kopiert tief.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Bei `const kopie = { ...user };` verändert `kopie.adresse.stadt = "Bern"` auch `user.adresse.stadt`, weil Spread nur eine Ebene tief kopiert.',
                answer: true,
                why: 'Genau das ist die Shallow-Copy-Falle! `kopie.adresse` und `user.adresse` zeigen noch auf dasselbe innere Objekt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vergleich zwischen Alias, flacher Kopie und tiefer Kopie.',
              diagram: {
                type: 'compare',
                title: 'Referenz vs. Flache Kopie vs. Tiefe Kopie',
                columns: [
                  { title: 'Alias (const b = a)', items: ['Keine Kopie!', 'Gleiche Referenz im Speicher', 'Jede Änderung trifft beide'] },
                  { title: 'Flach ({ ...a })', items: ['Neues äußeres Objekt', 'Unterobjekte bleiben geteilt!', 'Schnell für flache Objekte'] },
                  { title: 'Tief (structuredClone)', items: ['Alle Ebenen neu kopiert', 'Unterobjekte & Arrays getrennt', 'Sicher gegen Seiteneffekte'] },
                ],
              },
            },
            {
              caption: 'Speichermodell: Bei flacher Kopie verweisen beide Objekte auf dieselbe adresse-Referenz.',
              diagram: {
                type: 'memory',
                title: 'Shallow Copy: user & kopie teilen sich adresse',
                cells: [
                  { id: 'u', index: 'user', value: '{ name: "Lea", adresse: #A1 }' },
                  { id: 'k', index: 'kopie', value: '{ name: "Lea", adresse: #A1 }', note: 'flach' },
                  { id: 'a1', index: '#A1', value: '{ stadt: "Basel" }', highlight: true, note: 'geteilt!' },
                ],
              },
            },
          ],
          example: {
            problem: 'Aktualisiere die Stadt in `user.adresse.stadt` unveränderlich, sodass weder `user` noch `user.adresse` mutiert werden.',
            steps: [
              'Äußeres Objekt per Spread kopieren: `{ ...user, ... }`',
              'Verschachteltes `adresse`-Objekt ebenfalls per Spread kopieren und `stadt` überschreiben: `adresse: { ...user.adresse, stadt: neueStadt }`',
              'Alternativ: `const k = structuredClone(user); k.adresse.stadt = neueStadt; return k;`',
            ],
            code: 'function aktualisiereStadt(user, neueStadt) {\n  return {\n    ...user,\n    adresse: { ...user.adresse, stadt: neueStadt },\n  };\n}',
          },
          program: {
            lang: 'javascript',
            code: 'const orig = { name: "Kai", meta: { level: 1 } };\nconst flach = { ...orig };\nconst tief = structuredClone(orig);\nflach.meta.level = 9;\nconst ergebnis = [orig.meta.level, tief.meta.level];',
            output: 'ergebnis -> [9, 1]',
            trace: [
              { line: 1, vars: { 'orig.meta.level': '1' }, note: 'Original mit verschachteltem meta-Objekt.' },
              { line: 2, vars: { 'flach.meta.level': '1' }, note: 'flach teilt sich meta mit orig!' },
              { line: 3, vars: { 'tief.meta.level': '1' }, note: 'tief bekommt eine eigene Kopie von meta.' },
              { line: 4, vars: { 'orig.meta.level': '9', 'tief.meta.level': '1' }, note: 'Änderung an flach.meta trifft orig.meta mit, aber NICHT tief!' },
              { line: 5, vars: { ergebnis: '[9, 1]' }, note: 'orig ist mutiert (9), tief blieb geschützt (1).' },
            ],
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'trace',
              prompt: 'Verfolge im Debugger, wie sich Referenz-Zuweisung und flache Kopie auf `orig.punkte` und `orig.meta.vip` auswirken!',
              lang: 'javascript',
              code: 'const orig = { punkte: 10, meta: { vip: false } };\nconst kopie = { ...orig };\nkopie.punkte = 50;\nkopie.meta.vip = true;\nconst check = orig.punkte;\nconst checkVip = orig.meta.vip;',
              steps: [
                { line: 1, vars: { 'orig.punkte': 10, 'orig.meta.vip': false }, note: 'Original-Objekt angelegt.' },
                { line: 2, vars: { 'kopie.punkte': 10, 'kopie.meta.vip': false }, note: 'Flache Kopie: punkte kopiert, meta-Referenz geteilt.' },
                { line: 3, vars: { 'orig.punkte': 10, 'kopie.punkte': 50 }, note: 'Oberste Ebene ist getrennt: orig.punkte bleibt 10!' },
                { line: 4, vars: { 'orig.meta.vip': true, 'kopie.meta.vip': true }, note: 'Unterobjekt meta ist geteilt → orig.meta.vip wird true!' },
                { line: 5, vars: { check: 10 }, note: 'check liest orig.punkte = 10.' },
                { line: 6, vars: { check: 10, checkVip: true }, note: 'checkVip liest orig.meta.vip = true.' },
              ],
              checkpoints: [
                { stepIndex: 4, ask: 'varValue', varName: 'check', expected: '10', options: ['10', '50', 'undefined'] },
                { stepIndex: 5, ask: 'varValue', varName: 'checkVip', expected: 'true', options: ['true', 'false', 'undefined'] },
              ],
              hints: ['`{ ...orig }` trennt nur die erste Ebene (`punkte`), nicht das verschachtelte Objekt `meta`.'],
              explain: 'Genau der Kern der Shallow Copy: `orig.punkte` bleibt `10`, aber `orig.meta.vip` wird durch `kopie.meta.vip = true` mitgeändert.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige Object Destructuring (Umbenennung + Default) und `Object.values`.',
              text: 'const { name{{1}} benutzer, aktiv {{2}} true } = profil;\nconst werte = Object.{{3}}(punkteMap);',
              gaps: [[':'], ['='], ['values']],
              distractors: ['as', 'keys'],
              hints: ['Umbenennen im Destructuring mit `:`, Standardwert mit `=`, alle Objektwerte mit `Object.values`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Objektwerte mit Object.values() summieren',
              task: 'Schreibe `summiereWerte(obj)`, die alle Zahlenwerte eines Objekts mit `Object.values(obj)` aufaddiert (leeres Objekt `{}` -> `0`).',
              starter: 'function summiereWerte(obj) {\n  return 0;\n}\n',
              tests: [
                { call: 'summiereWerte({ apfel: 3, brot: 5, milch: 2 })', expected: '10' },
                { call: 'summiereWerte({})', expected: '0' },
              ],
              hints: ['Nutze `Object.values(obj).reduce((sum, v) => sum + v, 0)`.'],
              solution: 'function summiereWerte(obj) {\n  return Object.values(obj).reduce((sum, v) => sum + v, 0);\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum verändert diese Funktion ungewollt `original.settings.theme` auf `"dark"`?',
              steps: [
                'function mitDarkTheme(original) {',
                '  const kopie = { ...original };',
                '  kopie.settings.theme = "dark";',
                '  return kopie;',
                '}',
              ],
              errorIndex: 1,
              fixes: [
                '`{ ...original }` ist nur eine flache Kopie – `kopie.settings` zeigt noch auf `original.settings`! Nutze `structuredClone(original)` oder kopiere `settings: { ...original.settings, theme: "dark" }`.',
                'Objekt-Eigenschaften dürfen nicht `"theme"` heißen.',
                '`return kopie;` löscht automatisch `original`.',
              ],
              correctFix: 0,
              hints: ['Wie tief kopiert der Spread-Operator `{ ...original }`?'],
              explain: 'Spread kopiert nur 1 Ebene tief. Für verschachtelte Änderungen braucht es `structuredClone(original)` oder verschachtelten Spread.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Verschachteltes Profil tief/unveränderlich updaten',
              task: 'Schreibe `aktualisiereProfil(user, neueStadt)`, die ein neues Objekt mit aktualisierter `adresse.stadt` zurückgibt, ohne `user` oder `user.adresse` zu verändern.',
              starter: 'function aktualisiereProfil(user, neueStadt) {\n  // Original user und user.adresse dürfen NICHT mutiert werden!\n  return user;\n}\n',
              tests: [
                { call: '(() => { const u = { name: "Ada", adresse: { stadt: "Wien", plz: 1010 } }; const neu = aktualisiereProfil(u, "Graz"); return [u.adresse.stadt, neu.adresse.stadt, neu.adresse.plz]; })()', expected: '["Wien","Graz",1010]' },
              ],
              hints: ['Entweder `const k = structuredClone(user); k.adresse.stadt = neueStadt; return k;` oder `{ ...user, adresse: { ...user.adresse, stadt: neueStadt } }`.'],
              solution: 'function aktualisiereProfil(user, neueStadt) {\n  return {\n    ...user,\n    adresse: { ...user.adresse, stadt: neueStadt },\n  };\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('sjs-st2-test', now, {
      kind: 'java',
      topic: 'Stufentest 2: Funktionen, Arrays & Objekte',
      intro: 'Beweise dein Können mit Default-Parametern, map/filter/reduce, sicherer Sortierung und unveränderlichen Objekt-Updates.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'javascript',
          title: 'Top-Preise filtern & formatieren',
          task: 'Schreibe `teureNamen(artikel, minPreis = 20)`, die alle Artikel mit `a.preis >= minPreis` auswählt und ein Array ihrer `name`-Strings zurückgibt.',
          starter: 'function teureNamen(artikel, minPreis = 20) {\n  return [];\n}\n',
          tests: [
            { call: 'teureNamen([{ name: "Stift", preis: 3 }, { name: "Buch", preis: 25 }, { name: "Lampe", preis: 40 }])', expected: '["Buch","Lampe"]' },
            { call: 'teureNamen([{ name: "Stift", preis: 3 }, { name: "Buch", preis: 25 }], 10)', expected: '["Buch"]' },
          ],
          hints: ['Verkette `artikel.filter((a) => a.preis >= minPreis).map((a) => a.name)`.'],
          solution: 'function teureNamen(artikel, minPreis = 20) {\n  return artikel.filter((a) => a.preis >= minPreis).map((a) => a.name);\n}',
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'Absteigend sortieren ohne Mutation',
          task: 'Schreibe `topDrei(punkte)`, die ein **neues** Array mit den 3 größten Zahlen (absteigend sortiert) zurückgibt, ohne `punkte` zu mutieren.',
          starter: 'function topDrei(punkte) {\n  return [];\n}\n',
          tests: [
            { call: 'topDrei([5, 100, 20, 42, 8])', expected: '[100,42,20]' },
            { call: '(() => { const p = [3, 15, 2, 9]; const t = topDrei(p); return [p[0], t]; })()', expected: '[3,[15,9,3]]' },
          ],
          hints: ['Nutze `[...punkte].sort((a, b) => b - a).slice(0, 3)`.'],
          solution: 'function topDrei(punkte) {\n  return [...punkte].sort((a, b) => b - a).slice(0, 3);\n}',
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'Schlüssel nach Schwellenwert filtern',
          task: 'Schreibe `bestandenFaecher(noten)`, die aus einem Objekt wie `{ mathe: 80, sport: 40, info: 95 }` alle Fachnamen mit Wert `>= 50` als Array zurückgibt.',
          starter: 'function bestandenFaecher(noten) {\n  return [];\n}\n',
          tests: [
            { call: 'bestandenFaecher({ mathe: 80, sport: 40, info: 95 })', expected: '["mathe","info"]' },
            { call: 'bestandenFaecher({ chemie: 30 })', expected: '[]' },
          ],
          hints: ['Nutze `Object.entries(noten).filter(([, p]) => p >= 50).map(([fach]) => fach)`.'],
          solution: 'function bestandenFaecher(noten) {\n  return Object.entries(noten)\n    .filter(([, punkte]) => punkte >= 50)\n    .map(([fach]) => fach);\n}',
        },
        {
          type: 'classify',
          prompt: 'Ordne diese Aussagen den passenden JS-Werkzeugen zu.',
          groups: ['map / filter / reduce', 'Rest / Spread (...)', 'structuredClone'],
          items: [
            { text: 'Deklarative Daten-Pipelines über Arrays', group: 0 },
            { text: 'Beliebig viele Funktionsargumente aufsammeln', group: 1 },
            { text: 'Verschachtelte Objekte vollständig tief kopieren', group: 2 },
            { text: 'Zwei Arrays unveränderlich zu einem verbinden', group: 1 },
            { text: 'Array zu einer Gesamtsumme verdichten', group: 0 },
          ],
          hints: ['Nur `structuredClone` trennt auch beliebig tief verschachtelte Objekte sauber.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Arrow Function, die ein Benutzer-Objekt erstellen soll.',
          steps: [
            'const erstelleUser = (name, rolle = "Mitglied") => {',
            '  name,',
            '  rolle',
            '};',
          ],
          errorIndex: 0,
          fixes: [
            'Ohne `return` (oder runde Klammern `=> ({ name, rolle })`) sind die `{ ... }` ein Funktionsblock statt ein Objekt-Literal!',
            'Default-Parameter funktionieren in Arrow Functions nicht.',
            'Kommas zwischen Eigenschaften sind in JS verboten.',
          ],
          correctFix: 0,
          hints: ['Entweder `=> ({ name, rolle })` schreiben oder `return { name, rolle };` im Block ergänzen.'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt Stufe 2: Unveränderliche Shop-Analyse-Engine',
      brief: 'Entwickle ein reines JavaScript-Auswertungsmodul für Bestelldaten: Es berechnet aus einem Array von Bestellungen (mit Positionen und Status) den bezahlten Umsatz, ermittelt die Top-Produkte nach Stückzahl und legt unveränderlich neue Rabatt-Bestellungen an.',
      steps: [
        'Schreibe `berechneBestellSumme(bestellung)`, die mit `.reduce()` über `bestellung.positionen` (`{ artikel, preis, menge }`) die Gesamtsumme berechnet.',
        'Schreibe `topBezahlteBestellungen(liste, limit = 3)`, die nur `bezahlt === true` filtert, für jede Bestellung ein neues Objekt `{ id, summe }` per `.map()` baut, absteigend nach `summe` sortiert (`[...].sort(...)`) und die Top `limit` zurückgibt.',
        'Schreibe `rabattAnwenden(bestellung, faktor = 0.9)`, die per `structuredClone` (oder verschachteltem Spread) eine tiefe Kopie erstellt und alle Positionspreise reduziert, ohne die Original-Bestellung zu mutieren.',
      ],
      deliverable: 'code',
      starter: 'const berechneBestellSumme = (bestellung) => {\n  // reduce über bestellung.positionen\n};\n\nconst topBezahlteBestellungen = (liste, limit = 3) => {\n  // filter -> map -> sort (ohne Mutation!) -> slice\n};\n\nconst rabattAnwenden = (bestellung, faktor = 0.9) => {\n  // Tiefe Kopie anlegen, Preise anpassen\n};\n',
      rubric: [
        { criterion: 'Saubere Nutzung von Arrow Functions, Default-Parametern und map/filter/reduce', points: 4 },
        { criterion: 'Korrekte numerische Sortierung mit Vergleichsfunktion ohne Mutation des Originals', points: 3 },
        { criterion: 'Vollständige Immutability (tiefe Kopie der verschachtelten Positionen)', points: 3 },
      ],
      solution: `const berechneBestellSumme = (bestellung) =>
  bestellung.positionen.reduce((sum, pos) => sum + pos.preis * pos.menge, 0);

const topBezahlteBestellungen = (liste, limit = 3) =>
  liste
    .filter((b) => b.bezahlt)
    .map((b) => ({ id: b.id, summe: berechneBestellSumme(b) }))
    .sort((a, b) => b.summe - a.summe)
    .slice(0, limit);

const rabattAnwenden = (bestellung, faktor = 0.9) => {
  const kopie = structuredClone(bestellung);
  kopie.positionen = kopie.positionen.map((pos) => ({
    ...pos,
    preis: Math.round(pos.preis * faktor * 100) / 100,
  }));
  return kopie;
};`,
    },
  };

  /* ============================================================================
     STUFE 3: SCOPE, CLOSURES, KLASSEN & FEHLERBEHANDLUNG
     ============================================================================ */

  const s3: Stage = {
    id: 'sjs-st3',
    name: 'Stufe 3: Scope, Closures, Klassen & Fehlerbehandlung',
    goal: 'Lexical Scope, TDZ & Closures durchschauen, ES6-Klassen mit #private Feldern bauen, Map/Set/RegEx produktiv nutzen und Fehler sowie ES-Module sauber strukturieren.',
    sheet: `# JavaScript Stufe 3 – Spickzettel

- **Lexical Scope & TDZ:** Sichtbarkeit richtet sich nach dem Ort im Quellcode (von innen nach außen). \`let\` und \`const\` liegen vor ihrer Deklarationszeile in der **Temporal Dead Zone (TDZ)** → Zugriff wirft \`ReferenceError\`.
- **Closures:** Eine innere Funktion behält Zugriff auf die Variablen ihrer umgebenden Funktion – selbst nachdem diese bereits beendet wurde (perfekt für privaten Zustand & Funktions-Fabriken).
- **\`this\` & ES6-Klassen:** Reguläre Methoden binden \`this\` beim Aufruf (\`obj.methode()\`); **Arrow Functions** binden kein eigenes \`this\`, sondern übernehmen das äußere. Klassen nutzen \`constructor\`, \`extends\`, \`super(...)\` (immer **vor** \`this\`!) und echte private Felder mit \`#feld\`.
- **\`Set\` & \`Map\`:** \`new Set(arr)\` speichert eindeutige Werte (\`.has()\` in $O(1)$, Duplikate weg via \`[...new Set(arr)]\`). \`new Map()\` erlaubt beliebige Schlüssel (\`.set/.get/.has/.size\`).
- **RegEx in JS:** \`/muster/flags\` (\`g\` global, \`i\` case-insensitive). Prüfen mit \`re.test(str)\`, Zeichenklassen \`\\d\` (Ziffer), \`\\w\` (Wort), Quantoren \`+\`, \`*\`, \`{n,m}\`, Anker \`^\` (Anfang) und \`$\` (Ende).
- **Fehlerbehandlung:** Riskanten Code in \`try { ... } catch (err) { ... } finally { ... }\` kapseln; eigene Fehler immer mit \`throw new Error('Grund')\` werfen; Fehler niemals still im leeren \`catch {}\` schlucken!
- **ES-Module (ESM):** Named Export \`export function f() {}\` + \`import { f } from './mod.js'\` · Default Export \`export default X\` + \`import X from './mod.js'\`.`,
    lessons: [
      /* ---------- Lektion 9 ---------- */
      {
        id: 'sjs-l9',
        title: 'Lexical Scope, Hoisting, TDZ & Closures',
        goal: 'Sichtbarkeitsbereiche, Temporal Dead Zone und Closures sicher nachvollziehen und eigene Funktions-Fabriken schreiben.',
        set: makeSet('sjs-l9-set', now, {
          kind: 'java',
          topic: 'Lexical Scope, TDZ & Closures in JS',
          intro: 'Closures gelten als Geheimwaffe fortgeschrittener JS-Entwickler – einmal visuell verstanden, sind sie verblüffend logisch.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Zustands-Fabrik ohne globale Variablen',
            role: 'Core-JS-Architekt*in',
            setting: 'Mehrere unabhängige Zähler und Rabatt-Rechner sollen ihren eigenen geschützten Zustand behalten, ohne dass Code von außen ihn überschreiben kann.',
            goal: 'Scope-Ketten und TDZ fehlerfrei lesen und echte Closure-Fabriken implementieren.',
          },
          glossary: [
            { term: 'Lexical Scope', def: 'Die Sichtbarkeit einer Variable wird bereits beim Schreiben des Codes durch die Verschachtelung der Blöcke/Funktionen festgelegt.' },
            { term: 'Temporal Dead Zone (TDZ)', def: 'Bereich vom Blockanfang bis zur `let`/`const`-Deklaration, in dem ein Zugriff sofort einen `ReferenceError` wirft.' },
            { term: 'Hoisting', def: 'Funktionsdeklarationen (`function f() {}`) werden vor der Ausführung im Scope bekannt gemacht; `let`/`const` sind dagegen bis zur Zeile in der TDZ gesperrt.' },
            { term: 'Closure', def: 'Kombination aus einer Funktion und dem lexikalischen Umfeld (den „eingepackten“ äußeren Variablen), das sie mitnimmt.' },
          ],
          bites: [
            {
              title: 'Lexical Scope: Einbahnstraße von innen nach außen',
              text: 'In JavaScript bildet jeder `{ ... }`-Block (für `let`/`const`) und jede Funktion einen eigenen **Scope (Gültigkeitsbereich)**. Innere Blöcke dürfen Variablen aus äußeren Blöcken lesen – umgekehrt kann ein äußerer Block **niemals** in einen inneren Block hineinschauen! Diese Verschachtelung steht fest im Quellcode (**Lexical Scope**), ganz egal, wo die Funktion später aufgerufen wird.',
              analogy: 'Wie getönte Einweg-Spiegel in verschachtelten Räumen: Wer im innersten Raum sitzt, sieht hinaus in alle äußeren Räume; von außen sieht niemand hinein.',
              takeaway: 'Innere Scopes sehen äußere Variablen; äußere Scopes sehen innere Variablen niemals.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was passiert, wenn du außerhalb eines `if (true) { const geheim = 7; }`-Blocks auf `geheim` zugreifst?',
                options: [
                  'JavaScript wirft einen ReferenceError, weil `const` im Block Scope eingeschlossen ist',
                  'Es wird `7` ausgegeben',
                  'Es wird `null` zurückgegeben',
                ],
                correct: 0,
                why: '`const` und `let` leben ausschließlich innerhalb ihres `{ ... }`-Blocks.',
              },
            },
            {
              title: 'Hoisting & Temporal Dead Zone (TDZ)',
              text: 'Klassische **Funktionsdeklarationen** (`function hallo() {}`) werden komplett „hochgezogen“ (**Hoisting**), du kannst sie also sogar vor ihrer Definition aufrufen. Bei `var` wird nur der Name hochgezogen (Wert: `undefined` – heimliche Bugs!). **`let` und `const`** sind zwar im Block bekannt, liegen aber bis exakt zu ihrer Deklarationszeile in der **Temporal Dead Zone (TDZ)**: Jeder verfrühte Zugriff knallt sofort laut mit einem **`ReferenceError`** – und verhindert so stille Fehler.',
              analogy: 'Die TDZ ist wie ein frisch gestrichenes Zimmer mit Absperrband: Du weißt, dass es da ist, darfst es aber erst nach der Freigabe-Zeile betreten.',
              takeaway: 'Deklariere `const`/`let` immer am Anfang des Blocks, bevor du sie liest – die TDZ schützt dich vor verfrühten Zugriffen.',
              check: {
                type: 'tf',
                statement: 'Greift Code vor der Zeile `let x = 5;` auf `x` zu, wirft JavaScript wegen der Temporal Dead Zone einen `ReferenceError`.',
                answer: true,
                why: 'Genau! Anders als `var` (das stumm `undefined` liefert) schlägt `let`/`const` in der TDZ sofort mit `ReferenceError` Alarm.',
              },
            },
            {
              title: 'Closures: Funktionen mit eigenem Variablen-Rucksack',
              text: 'Gibt eine äußere Funktion (z. B. `macheZaehler()`) eine **innere Funktion** zurück, nimmt diese innere Funktion einen unsichtbaren „Rucksack“ mit allen benötigten Variablen der äußeren Funktion mit (**Closure**)! Selbst wenn die äußere Funktion längst fertig gelaufen ist, lebt ihre lokale Variable (z. B. `let count = 0`) im Rucksack weiter – **komplett privat** und für jeden Aufruf der Fabrik völlig unabhängig!',
              analogy: 'Wenn eine Bäckerin dir eine Stempelkarte mitgibt, behält deine Karte deinen persönlichen Punktestand – unabhängig von der Stempelkarte des nächsten Kunden.',
              takeaway: 'Eine Closure merkt sich den lexikalischen Zustand ihrer Geburtsfunktion – perfekt für privaten State und konfigurierbare Funktionen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Zwei Zähler entstehen durch `const a = macheZaehler(); const b = macheZaehler();`. Wenn `a()` dreimal aufgerufen wird, was liefert der erste Aufruf von `b()`?',
                options: ['1 (jeder Aufruf von macheZaehler erzeugt seinen eigenen Closure-Zustand)', '4 (alle Zähler teilen dieselbe Variable)', 'undefined'],
                correct: 0,
                why: 'Jeder Aufruf der äußeren Funktion erzeugt einen eigenen frischen Scope – `a` und `b` sind vollständig getrennt!',
              },
            },
          ],
          figures: [
            {
              caption: 'Scope-Schichten in JavaScript: Suche nach Variablen wandert nur von innen nach außen.',
              diagram: {
                type: 'layers',
                title: 'Lexical Scope in JavaScript',
                layers: [
                  { label: 'Innerer Block Scope ({ if / for })', note: 'Sieht Block + Funktion + Modul' },
                  { label: 'Funktions-Scope (Parameter & lokale const/let)', note: 'Privat nach außen!' },
                  { label: 'Modul- / Globaler Scope', note: 'Überall in der Datei sichtbar' },
                ],
              },
            },
            {
              caption: 'Wie eine Closure-Fabrik privaten Zustand dauerhaft einkapselt.',
              diagram: {
                type: 'flow',
                title: 'Lebenszyklus einer Closure',
                steps: [
                  'macheZaehler(10) startet',
                  'let stand = 10 im Scope angelegt',
                  'Innere Funktion () => ++stand zurückgegeben',
                  'Äußere Funktion endet – stand lebt im Closure-Rucksack weiter!',
                ],
              },
            },
          ],
          example: {
            problem: 'Baue eine Closure-Fabrik `macheRabatt(prozent)`, die eine konfigurierte Funktion `(preis) => ...` zurückgibt.',
            steps: [
              'Äußere Funktion empfängt `prozent` und speichert `const faktor = 1 - prozent / 100;`',
              'Innere Arrow Function `(preis) => Math.round(preis * faktor * 100) / 100` greift über Closure dauerhaft auf `faktor` zu',
              '`const minus20 = macheRabatt(20); minus20(50);` ergibt `40`',
            ],
            code: 'function macheRabatt(prozent) {\n  const faktor = 1 - prozent / 100;\n  return (preis) => Math.round(preis * faktor * 100) / 100;\n}',
          },
          program: {
            lang: 'javascript',
            code: 'function macheZaehler(start) {\n  let stand = start;\n  return () => {\n    stand += 1;\n    return stand;\n  };\n}\nconst next = macheZaehler(10);\nconst eins = next();\nconst zwei = next();',
            output: 'eins -> 11, zwei -> 12',
            trace: [
              { line: 8, vars: { start: '10' }, note: 'macheZaehler(10) legt stand = 10 im Closure-Scope an.' },
              { line: 3, vars: { stand: '10' }, note: 'Innere Funktion wird als next zurückgegeben (merkt sich stand).' },
              { line: 9, vars: { stand: '11', eins: '11' }, note: '1. Aufruf next(): stand steigt von 10 auf 11.' },
              { line: 10, vars: { stand: '12', zwei: '12' }, note: '2. Aufruf next(): derselbe Closure-stand steigt von 11 auf 12!' },
            ],
          },
          labs: [],
          bossIndex: 3,
          tasks: [
            {
              type: 'trace',
              prompt: 'Verfolge die Closure `macheZaehler(5)` über zwei Aufrufe hinweg im Debugger!',
              lang: 'javascript',
              code: 'function macheZaehler(start) {\n  let n = start;\n  return () => ++n;\n}\nconst z = macheZaehler(5);\nconst a = z();\nconst b = z();',
              steps: [
                { line: 5, vars: { start: 5 }, note: 'macheZaehler(5) wird aufgerufen.' },
                { line: 2, vars: { n: 5 }, note: 'Lokale Variable n = 5 entsteht im Closure-Scope.' },
                { line: 3, vars: { n: 5 }, note: 'Die innere Funktion () => ++n wird an z zurückgegeben.' },
                { line: 6, vars: { n: 6, a: 6 }, note: 'Erster Aufruf z(): n wird im Closure-Rucksack auf 6 erhöht.' },
                { line: 7, vars: { n: 7, a: 6, b: 7 }, note: 'Zweiter Aufruf z(): derselbe Closure-Rucksack erhöht n auf 7.' },
              ],
              checkpoints: [
                { stepIndex: 3, ask: 'varValue', varName: 'a', expected: '6', options: ['5', '6', '1', 'undefined'] },
                { stepIndex: 4, ask: 'varValue', varName: 'b', expected: '7', options: ['6', '7', '5', '12'] },
              ],
              hints: ['`++n` erhöht `n` um 1 und gibt den neuen Wert zurück; die Closure bewahrt `n` zwischen den Aufrufen.'],
              explain: 'Weil `z` die Variable `n` per Closure festhält, liefert der erste Aufruf `6` und der zweite `7`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Closure-Fabrik: Multiplikator bauen',
              task: 'Schreibe `macheMultiplikator(faktor)`, die eine neue Funktion `(x) => x * faktor` zurückgibt.',
              starter: 'function macheMultiplikator(faktor) {\n  // Gib eine Funktion zurück, die faktor per Closure nutzt\n}\n',
              tests: [
                { call: 'macheMultiplikator(3)(7)', expected: '21' },
                { call: '(() => { const mal10 = macheMultiplikator(10); return [mal10(4), mal10(-2)]; })()', expected: '[40,-20]' },
              ],
              hints: ['Einzeiler: `return (x) => x * faktor;`.'],
              solution: 'function macheMultiplikator(faktor) {\n  return (x) => x * faktor;\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum wirft dieser Code in Zeile 2 einen `ReferenceError` (Temporal Dead Zone)?',
              steps: [
                'function berechne() {',
                '  console.log(preis);',
                '  let preis = 29;',
                '  return preis;',
                '}',
              ],
              errorIndex: 1,
              fixes: [
                '`preis` wird erst in Zeile 3 mit `let` deklariert – in Zeile 2 liegt `preis` in der Temporal Dead Zone! Deklaration muss vor die Verwendung.',
                '`let` darf innerhalb einer Funktion nicht verwendet werden.',
                '`console.log` funktioniert erst nach `return`.',
              ],
              correctFix: 0,
              hints: ['Was gilt für `let`- und `const`-Variablen vor ihrer Deklarationszeile?'],
              explain: 'Bis zur Zeile `let preis = 29;` befindet sich `preis` in der Temporal Dead Zone (TDZ) – jeder Zugriff davor wirft einen `ReferenceError`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Privater Closure-Zähler mit Startwert',
              task: 'Schreibe `macheZaehler(start = 0)`, die eine Funktion ohne Parameter zurückgibt. Jeder Aufruf dieser Funktion erhöht den internen Stand um `1` und gibt den neuen Wert zurück.',
              starter: 'function macheZaehler(start = 0) {\n  // Privaten Stand in Closure kapseln\n}\n',
              tests: [
                { call: '(() => { const z = macheZaehler(); return [z(), z(), z()]; })()', expected: '[1,2,3]' },
                { call: '(() => { const a = macheZaehler(10); const b = macheZaehler(0); return [a(), b(), a()]; })()', expected: '[11,1,12]' },
              ],
              hints: ['Lege `let stand = start;` an und gib `() => { stand += 1; return stand; };` zurück.'],
              solution: 'function macheZaehler(start = 0) {\n  let stand = start;\n  return () => {\n    stand += 1;\n    return stand;\n  };\n}',
            },
            {
              type: 'multi',
              prompt: 'Welche Aussagen über Scope, TDZ und Closures in JavaScript sind korrekt?',
              options: [
                'Innere Funktionen können Variablen aus ihrer umgebenden Funktion lesen',
                'Zwei Aufrufe derselben Closure-Fabrik teilen sich automatisch denselben lokalen Zustand',
                'Zugriff auf eine `const`-Variable vor ihrer Deklarationszeile wirft einen `ReferenceError`',
                'Closures ermöglichen echten privaten Zustand ohne globale Variablen',
              ],
              correct: [0, 2, 3],
              hints: ['Jeder Aufruf einer äußeren Funktion erstellt einen eigenen neuen Scope!'],
              explain: 'Jeder Fabrik-Aufruf bekommt seinen eigenen Closure-Scope; die anderen drei Aussagen sind Kernprinzipien von JS.',
            },
          ],
        }),
      },

      /* ---------- Lektion 10 ---------- */
      {
        id: 'sjs-l10',
        title: 'this, Prototypen & ES6-Klassen (extends & #private)',
        goal: 'this richtig verstehen, wiederverwendbare ES6-Klassen mit Vererbung bauen und Daten mit #private Feldern echt kapseln.',
        set: makeSet('sjs-l10-set', now, {
          kind: 'java',
          topic: 'this, Prototypen & ES6-Klassen in JS',
          intro: 'ES6-Klassen bieten eine glasklare Syntax für Objekte mit gemeinsamem Verhalten, Vererbung und echten privaten Feldern (#).',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Bankkonto- & Geometrie-Klassen sicher kapseln',
            role: 'OOP-Entwickler*in',
            setting: 'Ein Kontostand darf niemals direkt von außen manipuliert werden – Einzahlungen müssen validiert und Spezialkonten per Vererbung abgeleitet werden.',
            goal: '`this`, `class`, `extends`, `super()` und echte `#private` Felder fehlerfrei anwenden.',
          },
          glossary: [
            { term: 'this', def: 'Zeigt in einer Methode auf das Objekt vor dem Punkt (`konto.einzahlen()` -> `this === konto`). Arrow Functions übernehmen `this` von außen.' },
            { term: 'Prototyp', def: 'Mechanismus unter der Haube von JS: Alle Instanzen einer Klasse teilen sich ihre Methoden über ein gemeinsames Prototyp-Objekt.' },
            { term: 'extends & super()', def: 'Eine Unterklasse erbt mit `extends` von einer Basisklasse und MUSS im Konstruktor zuerst `super(...)` aufrufen, bevor `this` benutzt wird.' },
            { term: '#private Feld', def: 'Echtes privates Klassenfeld (`#saldo = 0`): Von außerhalb der Klasse streng unzugänglich (SyntaxError).' },
          ],
          bites: [
            {
              title: 'this in Methoden vs. Arrow Functions',
              text: 'In einer Objekt- oder Klassenmethode zeigt **`this`** auf das Objekt, *auf dem* die Methode aufgerufen wurde (`konto.stand()` → `this` ist `konto`). Extrahierst du eine normale Methode als Callback (z. B. `setTimeout(obj.log, 100)`), geht `this` verloren! **Arrow Functions** haben dagegen **kein eigenes `this`** – sie übernehmen das `this` des umgebenden Scopes, weshalb sie in Callbacks innerhalb von Klassen (z. B. `this.items.map(...)`) ideal sind.',
              analogy: 'Bei normalen Funktionen heißt `this` „wer auch immer gerade am Mikrofon steht“; bei Arrow Functions ist `this` fest auf den ursprünglichen Raum geklebt.',
              takeaway: 'Methoden einer Klasse normal schreiben (`einzahlen() {}`), innere Callbacks darin als Arrow Function (`() => this.wert`).',
              check: {
                type: 'choice',
                q: 'Warum nutzt man in einem Callback innerhalb einer Klassenmethode (z. B. `this.items.map(...)`) am besten eine Arrow Function?',
                options: [
                  'Weil Arrow Functions kein eigenes `this` erzeugen und das `this` der Methode behalten',
                  'Weil Arrow Functions immer `this === null` setzen',
                  'Weil normale Funktionen in Klassen verboten sind',
                ],
                correct: 0,
                why: 'Arrow Functions binden `this` lexikalisch an die umgebende Methode – kein `this`-Verlust!',
              },
            },
            {
              title: 'Prototypen unter der Haube & ES6-Klassen',
              text: 'Unter der Haube ist JavaScript prototypbasiert: Statt jede Methode für jede Instanz neu zu kopieren, teilen sich alle Instanzen ihre Methoden über den **Prototyp**. Mit **`class`** schreibst du das sauber und lesbar: Der **`constructor(...)`** initialisiert neue Instanzen bei `new Klasse(...)`, Methoden stehen direkt im Klassenrumpf, und mit **`get name()`** definierst du berechnete Lese-Eigenschaften.',
              analogy: 'Die Klasse ist der Bauplan, `new` baut ein konkretes Haus daraus, und der Prototyp ist die gemeinsame Werkzeugkiste der ganzen Siedlung.',
              takeaway: '`constructor` läuft bei `new ...`; Methoden leben speichersparend auf dem Prototyp.',
              check: {
                type: 'gap',
                prompt: 'Welche spezielle Methode in einer ES6-Klasse wird automatisch ausgeführt, wenn eine Instanz mit `new` erzeugt wird?',
                answer: ['constructor'],
                options: ['constructor', 'init', 'super', 'prototype'],
                why: 'In JavaScript heißt die Initialisierungsmethode einer Klasse immer exakt `constructor`.',
              },
            },
            {
              title: 'Vererbung (extends / super) & echte Kapselung mit #private',
              text: 'Mit **`class Quadrat extends Rechteck`** erbt eine Unterklasse alle Methoden der Elternklasse. Hat die Unterklasse einen eigenen `constructor`, muss sie **als Erstes `super(...)`** aufrufen, bevor sie `this` anfasst! Für echten Datenschutz bietet modernes JS **private Felder mit `#`** (z. B. `#saldo = 0`): Von außen ist `konto.#saldo` unmöglich – Änderungen laufen kontrolliert nur über Methoden wie `einzahlen(betrag)`.',
              analogy: '`#saldo` ist der Tresor hinter dem Bankschalter: Kunden dürfen nicht selbst hineingreifen, sondern nur über die Schalter-Methode `einzahlen()` einzahlen.',
              takeaway: 'In Unterklassen immer `super(...)` vor `this` aufrufen; sensible Zustände mit `#feld` echt privat halten.',
              pitfall: 'In einer Unterklasse mit `extends` wirft jeder Zugriff auf `this` *vor* `super(...)` sofort einen `ReferenceError`!',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Auf ein privates Klassenfeld `#saldo` kann man von außerhalb der Klasse einfach per `konto.#saldo` zugreifen.',
                answer: false,
                why: 'Falsch! Felder mit `#` sind auf Sprachebene strikt privat – Zugriff von außen ist ein harter SyntaxError.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vererbungskette mit extends: Unterklassen erweitern die Elternklasse.',
              diagram: {
                type: 'hierarchy',
                title: 'Klassen- & Prototyp-Hierarchie',
                root: 'Konto (#saldo, einzahlen(), get stand())',
                children: [
                  { label: 'Sparkonto extends Konto', children: ['super(start)', 'zinsSatz', 'zinsenBuchen()'] },
                  { label: 'Girokonto extends Konto', children: ['super(start)', 'dispoLimit', 'abheben()'] },
                ],
              },
            },
            {
              caption: 'Öffentliche vs. echte private Felder (#) in ES6-Klassen.',
              diagram: {
                type: 'compare',
                title: 'Öffentliches Feld vs. #private Feld',
                columns: [
                  { title: 'Öffentlich (this.saldo)', items: ['Von außen les- & änderbar', 'k.saldo = -9999 möglich!', 'Gut für harmlose Metadaten'] },
                  { title: 'Privat (#saldo)', items: ['Nur innerhalb der Klasse lesbar', 'Geschützt vor Fehleingaben', 'Kontrollierter Zugang über get / Methoden'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Baue eine Klasse `Konto` mit privatem `#saldo`, Methode `einzahlen(betrag)` (ignoriert `<= 0`) und Getter `get stand()`.',
            steps: [
              'Privates Feld `#saldo;` oben in der Klasse deklarieren',
              'Im `constructor(start = 0)` mit `this.#saldo = start;` initialisieren',
              'In `einzahlen(betrag)` per `if (betrag > 0) this.#saldo += betrag;` absichern und über `get stand()` auslesen',
            ],
            code: 'class Konto {\n  #saldo;\n  constructor(start = 0) {\n    this.#saldo = start;\n  }\n  einzahlen(betrag) {\n    if (betrag > 0) this.#saldo += betrag;\n  }\n  get stand() {\n    return this.#saldo;\n  }\n}',
          },
          program: {
            lang: 'javascript',
            code: 'class Rechteck {\n  constructor(b, h) {\n    this.b = b;\n    this.h = h;\n  }\n  flaeche() { return this.b * this.h; }\n}\nclass Quadrat extends Rechteck {\n  constructor(s) { super(s, s); }\n}\nconst q = new Quadrat(5);\nconst f = q.flaeche();',
            output: 'f -> 25',
            trace: [
              { line: 11, vars: { s: '5' }, note: 'new Quadrat(5) ruft Quadrat.constructor(5) auf.' },
              { line: 9, vars: { b: '5', h: '5' }, note: 'super(5, 5) initialisiert this.b und this.h in Rechteck.' },
              { line: 12, vars: { 'q.b': '5', 'q.h': '5' }, note: 'q.flaeche() wird über den Prototyp von Rechteck gefunden.' },
              { line: 6, vars: { f: '25' }, note: 'this.b * this.h ergibt 25.' },
            ],
          },
          labs: [],
          bossIndex: 3,
          tasks: [
            {
              type: 'cloze',
              prompt: 'Ergänze das private Feld, das Vererbungs-Schlüsselwort und den Eltern-Konstruktoraufruf.',
              text: 'class Basis {\n  {{1}}geheim = 0;\n}\nclass Spezial {{2}} Basis {\n  constructor() {\n    {{3}}();\n  }\n}',
              gaps: [['#'], ['extends'], ['super']],
              distractors: ['private', 'inherits'],
              hints: ['JS-Privatfelder starten mit `#`, Vererbung mit `extends`, Eltern-Konstruktor mit `super()`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Gekapselte Konto-Klasse mit #saldo',
              task: 'Schreibe `class Konto`: `constructor(start = 0)` setzt privates `#saldo = start`, `einzahlen(betrag)` addiert `betrag` nur wenn `betrag > 0`, und `get stand()` gibt `#saldo` zurück.',
              starter: 'class Konto {\n  #saldo;\n  constructor(start = 0) {\n    this.#saldo = start;\n  }\n  // einzahlen(betrag) und get stand() ergänzen\n}\n',
              tests: [
                { call: '(() => { const k = new Konto(100); k.einzahlen(50); k.einzahlen(-20); return k.stand; })()', expected: '150' },
                { call: '(() => { const k = new Konto(); k.einzahlen(15); return k.stand; })()', expected: '15' },
              ],
              hints: ['Prüfe `if (betrag > 0) this.#saldo += betrag;` und definiere `get stand() { return this.#saldo; }`.'],
              solution: 'class Konto {\n  #saldo;\n  constructor(start = 0) {\n    this.#saldo = start;\n  }\n  einzahlen(betrag) {\n    if (betrag > 0) this.#saldo += betrag;\n  }\n  get stand() {\n    return this.#saldo;\n  }\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum wirft `new EAuto("Tesla", 75)` einen `ReferenceError: Must call super constructor`?',
              steps: [
                'class Auto { constructor(marke) { this.marke = marke; } }',
                'class EAuto extends Auto {',
                '  constructor(marke, akku) {',
                '    this.akku = akku;',
                '    super(marke);',
                '  }',
                '}',
              ],
              errorIndex: 3,
              fixes: [
                'In einer Unterklasse muss `super(marke);` zwingend **vor** dem ersten Zugriff auf `this` stehen!',
                'Eine Unterklasse darf keinen eigenen Parameter `akku` annehmen.',
                '`extends` funktioniert nur mit Arrow Functions.',
              ],
              correctFix: 0,
              hints: ['In welcher Reihenfolge müssen `super(...)` und `this.akku = akku` stehen?'],
              explain: '`super(marke)` erzeugt erst das `this`-Objekt der Elternklasse – daher muss es vor `this.akku = akku` laufen.',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Vererbung: Rechteck & Quadrat',
              task: 'Schreibe `class Rechteck` (`constructor(breite, hoehe)`, Methode `flaeche()` liefert `breite * hoehe`) und `class Quadrat extends Rechteck` (`constructor(seite)` ruft `super(seite, seite)` auf).',
              starter: 'class Rechteck {\n  // constructor und flaeche()\n}\n\nclass Quadrat extends Rechteck {\n  // constructor(seite) mit super(...)\n}\n',
              tests: [
                { call: 'new Rechteck(4, 6).flaeche()', expected: '24' },
                { call: 'new Quadrat(5).flaeche()', expected: '25' },
                { call: 'new Quadrat(3) instanceof Rechteck', expected: 'true' },
              ],
              hints: ['In `Rechteck`: `this.breite = breite; this.hoehe = hoehe;`. In `Quadrat`: `constructor(seite) { super(seite, seite); }`.'],
              solution: 'class Rechteck {\n  constructor(breite, hoehe) {\n    this.breite = breite;\n    this.hoehe = hoehe;\n  }\n  flaeche() {\n    return this.breite * this.hoehe;\n  }\n}\n\nclass Quadrat extends Rechteck {\n  constructor(seite) {\n    super(seite, seite);\n  }\n}',
            },
            {
              type: 'classify',
              prompt: 'Ordne diese Klassen-Bausteine ihrer genauen Aufgabe zu.',
              groups: ['Initialisierung & Vererbung', 'Kapselung & Zugriff'],
              items: [
                { text: 'constructor(...)', group: 0 },
                { text: 'extends Basisklasse', group: 0 },
                { text: 'super(...)', group: 0 },
                { text: '#privatesFeld', group: 1 },
                { text: 'get stand()', group: 1 },
              ],
              hints: ['`#` und `get` regeln Datenzugriff und Kapselung; `constructor`, `extends` und `super` den Aufbau und die Vererbung.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'sjs-l11',
        title: 'Map, Set, Strings & Reguläre Ausdrücke (RegEx)',
        goal: 'Duplikate mit Set eliminieren, Schlüssel-Wert-Daten mit Map verwalten sowie Texte mit String-Methoden und RegEx sicher prüfen.',
        set: makeSet('sjs-l11-set', now, {
          kind: 'java',
          topic: 'Map, Set, Strings & RegEx in JavaScript',
          intro: 'Neben Arrays und Objekten liefert JavaScript mit Set, Map, modernen String-Methoden und RegEx extrem mächtige Spezialwerkzeuge.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Tag-Bereiniger & Postleitzahl-Validator',
            role: 'Daten- & Formular-Entwickler*in',
            setting: 'Nutzereingaben enthalten doppelte Schlagwörter, chaotische Leerzeichen und ungültige Postleitzahlen, die vor dem Speichern geprüft werden müssen.',
            goal: 'Set, Map, String-Methoden und RegEx-Muster im interaktiven Labor testen und in echtem JS-Code anwenden.',
          },
          glossary: [
            { term: 'Set', def: 'Sammlung eindeutiger Werte (keine Duplikate), mit blitzschnellem `.has()` in O(1) und `.size`.' },
            { term: 'Map', def: 'Schlüssel-Wert-Sammlung für beliebige Schlüsseltypen (auch Objekte/Zahlen) mit `.set()`, `.get()`, `.has()` und `.size`.' },
            { term: 'RegExp (Regulärer Ausdruck)', def: 'Kompaktes Suchmuster für Textstrukturen, z. B. `/^\\d{4,5}$/` für 4- bis 5-stellige Postleitzahlen.' },
            { term: 'Anker (^ und $)', def: '`^` erzwingt den Start am String-Anfang, `$` das Ende am String-Ende – unverzichtbar bei Validierungen!' },
          ],
          bites: [
            {
              title: 'Set & Map: Schneller und sauberer als Notlösungen',
              text: 'Ein **`Set`** speichert jeden Wert höchstens **einmal** und behält die Einfügereihenfolge. Der berühmte Einzeiler **`[...new Set(arr)]`** entfernt alle Duplikate aus einem Array! Zudem prüft `set.has(x)` in $O(1)$ statt linear wie `arr.includes(x)`. Eine **`Map`** ist wie ein aufgerüstetes Wörterbuch: Sie akzeptiert beliebige Schlüsseltypen, hat immer eine exakte `.size`-Eigenschaft und keine Namenskollisionen mit Prototyp-Methoden (`toString` etc.).',
              analogy: 'Ein `Set` ist eine Gästeliste ohne doppelte Namen; eine `Map` ist eine Garderobe, bei der jeder beliebige Schlüssel eindeutig auf seinen Haken zeigt.',
              takeaway: 'Duplikate entfernen / schnelles `.has()` → `Set`; dynamische Schlüssel-Wert-Tabellen → `Map`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was liefert `[...new Set([3, 1, 3, 2, 1])]` in JavaScript?',
                options: ['[3, 1, 2]', '[1, 2, 3]', '[3, 1, 3, 2, 1]'],
                correct: 0,
                why: '`Set` entfernt Duplikate und behält exakt die Reihenfolge des ersten Auftretens (`3, 1, 2`).',
              },
            },
            {
              title: 'Moderne String-Methoden im Werkzeugkasten',
              text: 'Strings in JavaScript sind **unveränderlich** (jede Methode liefert einen neuen String). Im Alltag kombinierst du vor allem: **`.trim()`** (Rand-Leerzeichen weg), **`.toLowerCase()` / `.toUpperCase()`**, **`.split(trenner)`** (Text in Array zerlegen) + **`.join(trenner)`** (Array wieder verbinden), **`.includes()` / `.startsWith()` / `.endsWith()`** sowie **`.replaceAll(alt, neu)`**.',
              analogy: '`.split(" ")` zerlegt einen Satz in einzelne Lego-Steine (Wörter); `.join("-")` steckt sie in neuer Form wieder zusammen.',
              takeaway: '`.trim().toLowerCase().split(...)` bereinigt fast jede rohe Texteingabe in einer Zeile.',
              check: {
                type: 'gap',
                prompt: 'Welche Methode zerlegt `"a,b,c"` am Komma in das Array `["a", "b", "c"]`?',
                answer: ['split', '.split(",")', 'split(",")'],
                options: ['split', 'join', 'slice', 'trim'],
                why: '`split(",")` zerteilt einen String am Trennzeichen in ein Array von Teilstrings.',
              },
            },
            {
              title: 'Reguläre Ausdrücke (RegEx) in JavaScript',
              text: 'Mit **RegEx** (`/muster/flags`) prüfst und extrahierst du Textmuster in einer Zeile: **`\\d`** steht für eine Ziffer (`0–9`), **`\\w`** für ein Wortzeichen, **`+`** für „1-mal oder öfter“, **`{4,5}`** für „4 bis 5 Mal“. Mit **`muster.test(text)`** prüfst du `true`/`false`. Ganz wichtig bei Validierungen: Setze fast immer die Anker **`^`** (Anfang) und **`$`** (Ende) – denn `/\\d{5}/` ohne Anker findet auch mitten in `"Hallo12345Welt"` einen Treffer!',
              analogy: '`^` und `$` sind die beiden Zäune links und rechts vom Grundstück: Sie stellen sicher, dass der *gesamte* Text dem Muster entspricht, nicht nur ein Stück irgendwo darin.',
              takeaway: 'Für komplette Feld-Validierungen immer `^` und `$` nutzen (z. B. `/^\\d{4,5}$/.test(plz)`).',
              pitfall: 'Ohne `^` und `$` liefert `/\\d{4}/.test("ABC1234XYZ")` fälschlich `true`!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Der Ausdruck `/^\\d{4}$/.test("2026")` liefert `true`, während `/^\\d{4}$/.test("Jahr 2026")` wegen der Anker `^` und `$` `false` liefert.',
                answer: true,
                why: 'Exakt! `^` und `$` verlangen, dass der gesamte String aus genau 4 Ziffern besteht.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wann Object, wann Map, wann Set?',
              diagram: {
                type: 'compare',
                title: 'Object vs. Map vs. Set',
                columns: [
                  { title: 'Object ({})', items: ['Feste Datensätze (User, JSON)', 'Schlüssel nur String/Symbol', 'Direkt JSON.stringify-fähig'] },
                  { title: 'Map (new Map())', items: ['Dynamische Key-Value-Tabellen', 'Beliebige Schlüsseltypen', 'Direkt .size, .get(), .set()'] },
                  { title: 'Set (new Set())', items: ['Eindeutige Werte ohne Duplikate', 'Blitzschnelles .has() in O(1)', 'Deduplizieren: [...new Set(a)]'] },
                ],
              },
            },
            {
              caption: 'Die wichtigsten RegEx-Bausteine für den JS-Alltag.',
              diagram: {
                type: 'table',
                title: 'RegEx-Spickzettel in JS',
                headers: ['Token', 'Bedeutung', 'Beispiel'],
                rows: [
                  ['\\d / \\w / \\s', 'Ziffer / Wortzeichen / Leerzeichen', '\\d{4} -> "2026"'],
                  ['+ / * / ?', '1+ / 0+ / optional (0 oder 1)', 'colou?r -> color, colour'],
                  ['{n} / {n,m}', 'Genau n / zwischen n und m Mal', '\\d{4,5} -> DACH-PLZ'],
                  ['^ und $', 'String-Anfang und String-Ende', '^\\d{5}$ -> exakt 5 Ziffern'],
                  ['[a-z] / Flags i, g', 'Zeichenbereich / Groß-Klein egal, global', '/^[a-z]+$/i'],
                ],
              },
            },
          ],
          example: {
            problem: 'Normalisiere eine kommagetrennte Tag-Liste `" JS, css , js, HTML "` in eindeutige Kleinbuchstaben-Tags `["js", "css", "html"]`.',
            steps: [
              'String an `,` mit `.split(",")` zerlegen',
              'Jedes Tag mit `.map((t) => t.trim().toLowerCase())` säubern und leere mit `.filter(Boolean)` entfernen',
              'Mit `[...new Set(...)]` alle Duplikate in einem Schritt eliminieren',
            ],
            code: 'function saubereTags(roh) {\n  const liste = roh\n    .split(",")\n    .map((t) => t.trim().toLowerCase())\n    .filter(Boolean);\n  return [...new Set(liste)];\n}',
          },
          program: {
            lang: 'javascript',
            code: 'const woerter = ["js", "web", "js", "dom"];\nconst eindeutig = [...new Set(woerter)];\nconst zaehler = new Map();\nfor (const w of woerter) zaehler.set(w, (zaehler.get(w) ?? 0) + 1);\nconst anzahlJs = zaehler.get("js");',
            output: 'eindeutig -> ["js","web","dom"], anzahlJs -> 2',
            trace: [
              { line: 2, vars: { eindeutig: '["js","web","dom"]' }, note: 'Set entfernt das doppelte "js".' },
              { line: 3, vars: { 'zaehler.size': '0' }, note: 'Leere Map zum Zählen der Worthäufigkeiten.' },
              { line: 4, vars: { 'zaehler.get("js")': '2', 'zaehler.size': '3' }, note: 'Jedes Wort wird mit ?? 0 sauber hochgezählt.' },
              { line: 5, vars: { anzahlJs: '2' }, note: '"js" kam genau 2-mal vor.' },
            ],
          },
          labs: [
            {
              type: 'regex',
              pattern: '\\d{4}-\\d{2}-\\d{2}',
              flags: 'g',
              sample: 'Release: 2026-04-15\nFehlerhaft: 2026-9-1\nDeadline: 2026-12-31\nNotiz: 99-12-31',
              ask: 'Probiere im RegEx-Labor Muster wie `\\d{4}-\\d{2}-\\d{2}` aus und beobachte, welche Zeilen exakt getroffen werden.',
            },
          ],
          bossIndex: 3,
          tasks: [
            {
              type: 'code',
              lang: 'javascript',
              title: 'Duplikate mit Set entfernen',
              task: 'Schreibe `eindeutig(liste)`, die alle Duplikate aus `liste` entfernt und die Originalreihenfolge bewahrt.',
              starter: 'function eindeutig(liste) {\n  return [];\n}\n',
              tests: [
                { call: 'eindeutig(["js", "ts", "js", "html", "ts"])', expected: '["js","ts","html"]' },
                { call: 'eindeutig([1, 1, 1])', expected: '[1]' },
                { call: 'eindeutig([])', expected: '[]' },
              ],
              hints: ['Nutze den Einzeiler `return [...new Set(liste)];`.'],
              solution: 'function eindeutig(liste) {\n  return [...new Set(liste)];\n}',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Einzigartige Wörter mit Set zählen',
              task: 'Schreibe `zaehleEinzigartige(satz)`, die `satz` trimmt, klein schreibt, an Leerzeichen (`\\s+`) trennt und die Anzahl **einzigartiger** Wörter zurückgibt (leerer String -> `0`).',
              starter: 'function zaehleEinzigartige(satz) {\n  return 0;\n}\n',
              tests: [
                { call: 'zaehleEinzigartige("JS ist toll und js ist schnell")', expected: '5' },
                { call: 'zaehleEinzigartige("  Hallo   hallo  ")', expected: '1' },
                { call: 'zaehleEinzigartige("   ")', expected: '0' },
              ],
              hints: ['Prüfe `const clean = satz.trim(); if (!clean) return 0; return new Set(clean.toLowerCase().split(/\\s+/)).size;`.'],
              solution: 'function zaehleEinzigartige(satz) {\n  const clean = satz.trim();\n  if (!clean) return 0;\n  return new Set(clean.toLowerCase().split(/\\s+/)).size;\n}',
            },
            {
              type: 'classify',
              prompt: 'Welche Datenstruktur passt am besten zu welchem Anwendungsfall?',
              groups: ['Array', 'Set', 'Map'],
              items: [
                { text: 'Geordnete Warteschlange mit erlaubten Duplikaten', group: 0 },
                { text: 'Prüfen in O(1), ob eine User-ID bereits gesehen wurde', group: 1 },
                { text: 'Häufigkeit jedes Wortes als Wort -> Anzahl speichern', group: 2 },
                { text: 'Duplikate aus einer Tag-Liste entfernen', group: 1 },
                { text: 'Objekte als Schlüssel auf Metadaten abbilden', group: 2 },
              ],
              hints: ['Eindeutige Werte ohne Schlüssel-Wert-Paare → `Set`; Schlüssel → Wert → `Map`; geordnete Liste mit Index → `Array`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'DACH-Postleitzahl per RegEx prüfen',
              task: 'Schreibe `istPlz(text)`, die genau dann `true` zurückgibt, wenn `text` aus **exakt 4 oder 5 Ziffern** besteht (z. B. `"8001"` für CH/AT oder `"10115"` für DE) – keine Buchstaben oder Leerzeichen!',
              starter: 'function istPlz(text) {\n  return false;\n}\n',
              tests: [
                { call: 'istPlz("8001")', expected: 'true' },
                { call: 'istPlz("10115")', expected: 'true' },
                { call: 'istPlz("123")', expected: 'false' },
                { call: 'istPlz("PLZ 10115")', expected: 'false' },
              ],
              hints: ['Nutze die Anker `^` und `$` sowie `\\d{4,5}`: `return /^\\d{4,5}$/.test(text);`.'],
              solution: 'function istPlz(text) {\n  return /^\\d{4,5}$/.test(text);\n}',
            },
            {
              type: 'spotError',
              prompt: 'Warum akzeptiert dieser PIN-Check fälschlicherweise auch `"Geheim1234Test"` als gültige 4-stellige PIN?',
              steps: [
                'function istPin(eingabe) {',
                '  const muster = /\\d{4}/;',
                '  return muster.test(eingabe);',
                '}',
              ],
              errorIndex: 1,
              fixes: [
                'Es fehlen die Anker `^` und `$` – `/\\d{4}/` prüft nur, ob *irgendwo* im Text 4 Ziffern vorkommen! Richtig: `/^\\d{4}$/`.',
                '`.test()` gibt immer `true` zurück.',
                '`\\d` steht für Buchstaben statt Ziffern.',
              ],
              correctFix: 0,
              hints: ['Wodurch zwingst du eine RegEx, den *gesamten* String von Anfang bis Ende zu prüfen?'],
              explain: 'Ohne `^` und `$` reicht ein Teil-Treffer irgendwo im Text. Erst `/^\\d{4}$/` erlaubt ausschließlich 4 Ziffern.',
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'sjs-l12',
        title: 'Fehlerbehandlung (try/catch), Debugging & ES-Module',
        goal: 'Fehler gezielt werfen und mit try/catch/finally abfangen, Bugs systematisch eingrenzen und Code sauber in ES-Module teilen.',
        set: makeSet('sjs-l12-set', now, {
          kind: 'java',
          topic: 'try/catch/finally, throw & ES-Module',
          intro: 'Robuster Code geht davon aus, dass Eingaben schiefgehen – mit sauberem Error-Handling und ES-Modulen bleibt jede App wartbar.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Robustes Konfigurations-Modul produktionsreif machen',
            role: 'Lead-Entwickler*in',
            setting: 'Kaputtes JSON lässt die App komplett abstürzen, während ein leerer `catch`-Block anderswo wichtige Fehler stumm verschluckt.',
            goal: 'Gezielte Fehlerbehandlung, `throw new Error`, Debugging-Strategien und `import`/`export` souverän anwenden.',
          },
          glossary: [
            { term: 'try / catch / finally', def: 'Führt riskanten Code in `try` aus, fängt Fehler in `catch (err)` ab und führt `finally` am Ende immer aus.' },
            { term: 'throw new Error(msg)', def: 'Löst bewusst eine Fehlermeldung inkl. Stack Trace aus, statt ungültige Zustände weiterzutragen.' },
            { term: 'Silent Failure', def: 'Antipattern: Ein leerer `catch (e) {}`-Block schluckt Fehler spurlos und macht Debugging zum Albtraum.' },
            { term: 'ES-Module (ESM)', def: 'Standard-Modulsystem in JS mit `export` (Named & Default) und `import ... from "..."`.' },
          ],
          bites: [
            {
              title: 'try / catch / finally & gezielt werfen mit throw new Error',
              text: 'Riskante Operationen wie `JSON.parse(text)` gehören in einen **`try { ... } catch (err) { ... }`**-Block. Tritt im `try`-Block ein Fehler auf, springt JS sofort in `catch (err)`, wo `err.message` den Grund beschreibt. Ein optionaler **`finally`-Block** läuft **immer** – egal ob `try` gelang oder `catch` lief (ideal zum Aufräumen). Eigene Vorbedingungen prüfst du mit **`throw new Error("Klare Ursache")`** (niemals nackte Strings wie `throw "Fehler"` werfen, sonst fehlt der Stack Trace!).',
              analogy: '`try` ist das Hochseil, `catch` das Sicherheitsnetz darunter, und `finally` das Licht-Ausschalten am Ende der Show – egal ob der Artist oben blieb oder ins Netz fiel.',
              takeaway: 'Wirf immer `new Error("...")`, fange gezielt in `catch (err)` ab und nutze `finally` für garantiertes Aufräumen.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wann wird ein `finally`-Block nach `try / catch` ausgeführt?',
                options: [
                  'Immer – sowohl bei erfolgreichem `try` als auch nach einem Fehler im `catch`-Block',
                  'Nur wenn kein Fehler aufgetreten ist',
                  'Nur wenn ein Fehler in `catch` gefangen wurde',
                ],
                correct: 0,
                why: '`finally` garantiert Aufräumarbeiten in beiden Fällen (Erfolg und Fehler).',
              },
            },
            {
              title: 'Systematisch debuggen & Silent Failures vermeiden',
              text: 'Gutes Debugging rät nicht blind, sondern nutzt echte Werkzeuge: Lies den **Stack Trace** von oben nach unten (Zeilennummer + Aufrufkette), prüfe Daten übersichtlich mit `console.table(arr)` und setze gezielt Breakpoints (oder das Schlüsselwort `debugger;`) in den DevTools. Die schlimmste Sünde bei der Fehlerbehandlung ist ein **leerer `catch (err) {}`-Block** (**Silent Failure**): Der Bug verschwindet spurlos und taucht 200 Zeilen später als rätselhafter Folgefehler wieder auf!',
              analogy: 'Ein leerer `catch`-Block ist wie das Abkleben der Motorkontrollleuchte mit schwarzem Isolierband.',
              takeaway: 'Jeder `catch`-Block muss den Fehler sinnvoll behandeln, einen dokumentierten Fallback liefern oder ihn weiterwerfen – niemals stumm schlucken.',
              check: {
                type: 'tf',
                statement: 'Ein leerer `catch (err) {}`-Block gilt als gute Praxis, weil die App dann keine Fehlermeldungen mehr zeigt.',
                answer: false,
                why: 'Falsch! Das ist ein gefährlicher „Silent Failure“ – Fehler werden versteckt statt gelöst.',
              },
            },
            {
              title: 'ES-Module: Named Exports vs. Default Exports',
              text: 'Große Projekte teilst du in kleine Dateien (**ES-Module**), deren Variablen standardmäßig **datei-privat** bleiben. Nur was du explizit mit **`export`** freigibst, ist außen sichtbar. Es gibt zwei Varianten: **Named Exports** (`export function rechne() {}` → Import mit geschweiften Klammern: `import { rechne } from "./math.js";`) und höchstens einen **Default Export** pro Datei (`export default Konto;` → Import ohne Klammern: `import Konto from "./konto.js";`). Named Exports sind meist vorzuziehen, weil IDEs Namen und Autovervollständigung exakt prüfen können.',
              analogy: 'Named Exports sind beschriftete Einzelteile aus dem Katalog (`{ schraube, mutter }`); ein Default Export ist das eine Hauptprodukt der ganzen Kiste.',
              takeaway: 'Named Export ↔ `import { exaktSo } from "./datei.js"`; Default Export ↔ `import FreiWaehlbar from "./datei.js"`.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Wie importierst du eine per `export function rechne(a, b) {}` benannt exportierte Funktion aus `./math.js`?',
                answer: ['import { rechne } from "./math.js";', '{ rechne }'],
                options: ['import { rechne } from "./math.js";', 'import rechne from "./math.js";', 'require { rechne } from "./math.js";', 'export { rechne } from "./math.js";'],
                why: 'Named Exports werden beim Import immer in geschweifte Klammern `{ ... }` gesetzt.',
              },
            },
          ],
          figures: [
            { diagram: tryCatchFlowDiagram, caption: 'Ausführungsfluss bei try / catch / finally.' },
            {
              caption: 'Named Exports und Default Export in ES-Modulen gegenübergestellt.',
              diagram: {
                type: 'compare',
                title: 'Named Export vs. Default Export (ESM)',
                columns: [
                  { title: 'Named Export (Empfohlen)', items: ['Beliebig viele pro Datei', 'export const PI = 3.14;', 'import { PI } from "./m.js";', 'Umbenennen mit as: { PI as pi }'] },
                  { title: 'Default Export', items: ['Maximal 1 pro Datei', 'export default class App {}', 'import App from "./app.js";', 'Name beim Import frei wählbar'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Schreibe eine sichere JSON-Hilfsfunktion `sicherJsonParse(text, fallback)`, die kaputtes JSON abfängt und `fallback` liefert.',
            steps: [
              '`JSON.parse(text)` in den `try`-Block setzen und Ergebnis direkt zurückgeben',
              'Im `catch`-Block (nur bei fehlerhaftem JSON) den vereinbarten `fallback` zurückgeben',
            ],
            code: 'function sicherJsonParse(text, fallback) {\n  try {\n    return JSON.parse(text);\n  } catch {\n    return fallback;\n  }\n}',
          },
          program: {
            lang: 'javascript',
            code: 'let log = "";\ntry {\n  log += "A";\n  throw new Error("Stopp");\n  log += "B";\n} catch (err) {\n  log += "C";\n} finally {\n  log += "D";\n}',
            output: 'log -> "ACD"',
            trace: [
              { line: 3, vars: { log: '"A"' }, note: 'try läuft an und hängt "A" an.' },
              { line: 4, vars: { log: '"A"' }, note: 'throw bricht try sofort ab – Zeile 5 ("B") wird übersprungen!' },
              { line: 7, vars: { log: '"AC"' }, note: 'catch fängt den Fehler ab und hängt "C" an.' },
              { line: 9, vars: { log: '"ACD"' }, note: 'finally läuft garantiert zum Schluss und hängt "D" an.' },
            ],
          },
          labs: [],
          bossIndex: 2,
          tasks: [
            {
              type: 'order',
              prompt: 'Bringe die Stationen beim Auftreten eines Fehlers im `try`-Block in die exakte Ausführungsreihenfolge.',
              items: [
                'Code im try-Block startet',
                'throw new Error(...) bricht den restlichen try-Block ab',
                'catch (err) fängt das Error-Objekt ab',
                'finally-Block läuft zum Abschluss garantiert aus',
              ],
              hints: ['Nach `throw` springt JS direkt in `catch` und ganz am Ende immer in `finally`.'],
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Sicheres JSON.parse mit Fallback',
              task: 'Schreibe `sicherJsonParse(text, fallback)`, die `JSON.parse(text)` in einem `try/catch`-Block aufruft und bei ungültigem JSON `fallback` zurückgibt.',
              starter: 'function sicherJsonParse(text, fallback) {\n  // Nutze try / catch\n  return fallback;\n}\n',
              tests: [
                { call: 'sicherJsonParse(\'{"ok":true}\', null)', expected: '{"ok":true}' },
                { call: 'sicherJsonParse("kaputt{json", { ok: false })', expected: '{"ok":false}' },
              ],
              hints: ['`try { return JSON.parse(text); } catch { return fallback; }`'],
              solution: 'function sicherJsonParse(text, fallback) {\n  try {\n    return JSON.parse(text);\n  } catch {\n    return fallback;\n  }\n}',
            },
            {
              type: 'code',
              lang: 'javascript',
              title: 'Eingabe validieren & Error werfen',
              task: 'Schreibe `parsePositiv(text)`: Wandle `text` mit `Number(text)` in eine Zahl um. Ist sie `NaN` (`Number.isNaN(n)`) oder `<= 0`, wirf `new Error("Ungueltige Zahl")`; sonst gib `n` zurück.',
              starter: 'function parsePositiv(text) {\n  const n = Number(text);\n  // Prüfe NaN oder <= 0 und wirf new Error(...)\n  return n;\n}\n',
              tests: [
                { call: 'parsePositiv("42")', expected: '42' },
                { call: '(() => { try { parsePositiv("-5"); return false; } catch (e) { return e instanceof Error; } })()', expected: 'true' },
                { call: '(() => { try { parsePositiv("abc"); return false; } catch (e) { return e instanceof Error; } })()', expected: 'true' },
              ],
              hints: ['`if (Number.isNaN(n) || n <= 0) throw new Error("Ungueltige Zahl"); return n;`'],
              solution: 'function parsePositiv(text) {\n  const n = Number(text);\n  if (Number.isNaN(n) || n <= 0) {\n    throw new Error("Ungueltige Zahl");\n  }\n  return n;\n}',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die ES-Modul-Schlüsselwörter für Named Export und Import.',
              text: '// datei: preise.js\n{{1}} function mwst(netto) { return netto * 0.19; }\n\n// datei: app.js\n{{2}} { mwst } {{3}} "./preise.js";',
              gaps: [['export'], ['import'], ['from']],
              distractors: ['default', 'require'],
              hints: ['Bereitstellen mit `export`, einbinden mit `import { ... } from "..."`.'],
            },
            {
              type: 'spotError',
              prompt: 'Welches gravierende Qualitätsproblem steckt in diesem Fehlerbehandlungs-Code?',
              steps: [
                'function speichereDaten(daten) {',
                '  try {',
                '    schreibeInDb(daten);',
                '  } catch (err) {}',
                '}',
              ],
              errorIndex: 3,
              fixes: [
                'Der leere `catch (err) {}`-Block verschluckt jeden Datenbankfehler spurlos (Silent Failure) – Fehler müssen geloggt, gemeldet oder weitergereicht werden.',
                'In `try` darf man keine Funktion mit Parameter aufrufen.',
                '`catch` braucht zwingend ein Semikolon dahinter.',
              ],
              correctFix: 0,
              hints: ['Was erfährt der Nutzer oder Entwickler, wenn `schreibeInDb` fehlschlägt?'],
              explain: 'Leere `catch`-Blöcke verbergen echte Ausfälle und machen Fehlerdiagnose extrem schwierig.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sjs-st3-test', now, {
      kind: 'java',
      topic: 'Stufentest 3: Scope, Closures, Klassen, RegEx & Fehler',
      intro: 'Beweise dein Können bei Closures, privaten Klassenfeldern, Set/RegEx sowie sauberer Fehlerbehandlung.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'javascript',
          title: 'Closure-ID-Generator',
          task: 'Schreibe `macheIdGen(praefix)`, die eine Funktion zurückgibt, die bei jedem Aufruf fortlaufend `` `${praefix}-1` ``, `` `${praefix}-2` ``, ... liefert.',
          starter: 'function macheIdGen(praefix) {\n  // Closure-Zähler ab 0\n}\n',
          tests: [
            { call: '(() => { const g = macheIdGen("USR"); return [g(), g(), g()]; })()', expected: '["USR-1","USR-2","USR-3"]' },
            { call: '(() => { const a = macheIdGen("A"); const b = macheIdGen("B"); return [a(), b(), a()]; })()', expected: '["A-1","B-1","A-2"]' },
          ],
          hints: ['Lege `let nr = 0;` an und gib `() => { nr += 1; return `${praefix}-${nr}`; };` zurück.'],
          solution: 'function macheIdGen(praefix) {\n  let nr = 0;\n  return () => {\n    nr += 1;\n    return `${praefix}-${nr}`;\n  };\n}',
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'Klasse mit privatem Speicher & Validierung',
          task: 'Schreibe `class Speicher`: Privates Feld `#items = []`, Methode `add(wert)` fügt nur nicht-leere Strings (`typeof wert === "string" && wert.trim() !== ""`) hinzu, und `get anzahl()` liefert die Anzahl.',
          starter: 'class Speicher {\n  #items = [];\n  add(wert) {}\n  get anzahl() { return 0; }\n}\n',
          tests: [
            { call: '(() => { const s = new Speicher(); s.add("JS"); s.add("  "); s.add("ESM"); return s.anzahl; })()', expected: '2' },
            { call: '(() => { const s = new Speicher(); s.add(123); return s.anzahl; })()', expected: '0' },
          ],
          hints: ['Prüfe `if (typeof wert === "string" && wert.trim() !== "") this.#items.push(wert.trim());` und `return this.#items.length;`.'],
          solution: 'class Speicher {\n  #items = [];\n  add(wert) {\n    if (typeof wert === "string" && wert.trim() !== "") {\n      this.#items.push(wert.trim());\n    }\n  }\n  get anzahl() {\n    return this.#items.length;\n  }\n}',
        },
        {
          type: 'code',
          lang: 'javascript',
          title: 'ISO-Datum per RegEx prüfen',
          task: 'Schreibe `istIsoDatum(text)`, die per RegEx prüft, ob `text` exakt dem Format `JJJJ-MM-TT` entspricht (z. B. `"2026-04-15"`).',
          starter: 'function istIsoDatum(text) {\n  return false;\n}\n',
          tests: [
            { call: 'istIsoDatum("2026-04-15")', expected: 'true' },
            { call: 'istIsoDatum("2026-4-5")', expected: 'false' },
            { call: 'istIsoDatum("Datum: 2026-04-15")', expected: 'false' },
          ],
          hints: ['Nutze `/^\\d{4}-\\d{2}-\\d{2}$/.test(text)`.'],
          solution: 'function istIsoDatum(text) {\n  return /^\\d{4}-\\d{2}-\\d{2}$/.test(text);\n}',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze Fehlerbehandlung und Named Import.',
          text: 'try {\n  if (!ok) {{1}} new Error("Ungueltig");\n} {{2}} (err) {\n  melde(err.message);\n}\nimport {{3}} from "./logger.js";',
          gaps: [['throw'], ['catch'], ['{ melde }']],
          distractors: ['raise', 'except'],
          hints: ['JS wirft Fehler mit `throw`, fängt sie mit `catch`, und Named Imports stehen in `{ ... }`.'],
        },
        {
          type: 'spotError',
          prompt: 'Warum wirft dieser Code einen `ReferenceError` beim Erzeugen von `new Admin("Ada")`?',
          steps: [
            'class User { constructor(name) { this.name = name; } }',
            'class Admin extends User {',
            '  constructor(name) {',
            '    this.rolle = "admin";',
            '    super(name);',
            '  }',
            '}',
          ],
          errorIndex: 3,
          fixes: [
            '`super(name);` muss zwingend *vor* `this.rolle = "admin";` stehen.',
            '`Admin` darf keine eigene Eigenschaft `rolle` definieren.',
            'Strings wie `"admin"` müssen im `super()`-Aufruf stehen.',
          ],
          correctFix: 0,
          hints: ['Regel bei `extends`: Wann existiert `this` im Unterklassen-Konstruktor?'],
        },
      ],
    }),
    project: {
      title: 'Mini-Projekt Stufe 3: Modulares Inventar-System mit Klasse, Closure, Map & Validierung',
      brief: 'Kombiniere alle Bausteine aus Stufe 3 in einem sauberen ES-Modul: Ein privater Closure-ID-Generator vergibt Artikelnummern, eine Klasse `Inventar` verwaltet Bestände in einer privaten `#bestand = new Map()`, validiert Codes per RegEx und wirft aussagekräftige `Error`-Objekte bei Fehleingaben.',
      steps: [
        'Schreibe eine Closure-Fabrik `macheIdGen(praefix = "ART")`, die bei jedem Aufruf `"ART-1"`, `"ART-2"`, ... erzeugt.',
        'Erstelle `export class Inventar` mit privatem `#bestand = new Map()` und einem internen ID-Generator. Implementiere `hinzufuegen(name, menge)` (wirft `new Error`, wenn `name` leer oder `menge <= 0`) und `bestandVon(id)` (`this.#bestand.get(id)?.menge ?? 0`).',
        'Füge eine statische Validierung `static istGueltigerCode(code)` per RegEx `/^ART-\\d+$/` hinzu und zeige den sicheren Aufruf mit `try / catch`.',
      ],
      deliverable: 'code',
      starter: 'function macheIdGen(praefix = "ART") {\n  // Closure-ID-Generator\n}\n\nexport class Inventar {\n  #bestand = new Map();\n  #nextId = macheIdGen("ART");\n\n  hinzufuegen(name, menge) {\n    // Validieren + throw new Error bei Fehleingabe\n  }\n\n  static istGueltigerCode(code) {\n    // RegEx-Prüfung\n  }\n}\n',
      rubric: [
        { criterion: 'Funktionierender Closure-ID-Generator ohne globale Zählervariable', points: 3 },
        { criterion: 'Saubere ES6-Klasse mit #private Map, korrekter Eingabevalidierung und throw new Error', points: 4 },
        { criterion: 'Anker-sichere RegEx-Prüfung (`^...$`), ES-Modul-Export und sinnvolles try/catch-Beispiel', points: 3 },
      ],
      solution: `function macheIdGen(praefix = "ART") {
  let nr = 0;
  return () => {
    nr += 1;
    return \`\${praefix}-\${nr}\`;
  };
}

export class Inventar {
  #bestand = new Map();
  #nextId = macheIdGen("ART");

  hinzufuegen(name, menge) {
    const clean = typeof name === "string" ? name.trim() : "";
    if (!clean) throw new Error("Artikelname darf nicht leer sein");
    if (!Number.isFinite(menge) || menge <= 0) {
      throw new Error("Menge muss groesser als 0 sein");
    }
    const id = this.#nextId();
    this.#bestand.set(id, { name: clean, menge });
    return id;
  }

  bestandVon(id) {
    return this.#bestand.get(id)?.menge ?? 0;
  }

  get anzahlArtikel() {
    return this.#bestand.size;
  }

  static istGueltigerCode(code) {
    return /^ART-\\d+$/.test(code);
  }
}

// Sicherer Einsatz mit try / catch:
const lager = new Inventar();
try {
  const id = lager.hinzufuegen("USB-C Kabel", 25);
  console.log(id, Inventar.istGueltigerCode(id), lager.bestandVon(id));
} catch (err) {
  console.error("Inventar-Fehler:", err.message);
}`,
    },
  };

  return [s1, s2, s3];
}
