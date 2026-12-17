import type { Skill, Stage } from '../skills';
import { LEVELS_STD, STARTER_VERSION, makeSet } from './common';

export function buildPythonSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sp-st1',
    name: 'Stufe 1: Variablen & Bedingungen',
    goal: 'Daten in Variablen speichern und mit if/elif/else Entscheidungen treffen.',
    sheet: `# Python Stufe 1 – Spickzettel

- **Variablen:** \`name = "Ada"\`, \`alter = 21\`, \`faktor = 1.5\`, \`aktiv = True\`
- **Operatoren:** \`+\`, \`-\`, \`*\`, \`/\`, \`//\` (Ganzzahl-Division), \`%\` (Rest/Modulo), \`**\` (Potenz)
- **Vergleiche:** \`==\` (gleich), \`!=\` (ungleich), \`<\`, \`<=\`, \`>\`, \`>=\`
- **Bedingungen:** Einrückung mit **4 Leerzeichen** nach \`if\`, \`elif\` und \`else:\`!
- **Logik:** \`and\` (beide wahr), \`or\` (mindestens eins wahr), \`not\` (umkehren)`,
    lessons: [
      {
        id: 'sp-l1',
        title: 'Variablen, Typen & Funktionen',
        goal: 'Werte in Variablen speichern, sauber rechnen und per return zurückgeben.',
        set: makeSet('sp-l1-set', now, {
          kind: 'java',
          topic: 'Variablen & Ausdrücke in Python',
          intro: 'Variablen geben Werten einen Namen, Funktionen bündeln Rechenschritte wiederverwendbar.',
          style: 'classic',
          hook: {
            title: 'Erst tippen: Was steht am Ende in b?',
            text: 'In Python laufen diese drei Zeilen von oben nach unten:\n```python\na = 5\nb = a\na = 9\n```\nWelchen Wert hat `b` ganz am Schluss?',
            analogy: 'Denk an eine Zahl auf einem Zettel: Erst kopierst du die 5 auf Zettel B, danach radierst du nur Zettel A aus.',
            check: {
              type: 'choice',
              q: 'Was ist `b` nach `a = 9`?',
              options: ['5', '9', '14'],
              correct: 0,
              why: '`b = a` kopiert den Wert `5` in `b`. Wenn sich `a` später auf `9` ändert, bleibt `b` unverändert bei `5`!',
            },
          },
          bites: [
            {
              title: 'Schachteln mit Etikett',
              text: 'Mit `preis = 12` legst du den Wert `12` unter dem Namen `preis` ab. Python erkennt Zahlen (`int`/`float`), Texte (`str`) und Wahrheitswerte (`bool`) automatisch am Wert.',
              analogy: 'Wie eine beschriftete Vorratsdose in der Küche: Du schaust aufs Etikett `preis` und bekommst sofort den aktuellen Inhalt.',
              takeaway: '`=` weist einen Wert zu; `==` prüft auf Gleichheit.',
              pitfall: 'Verwechsle beim Prüfen nie `=` (Zuweisung) mit `==` (Vergleich)!',
              check: {
                type: 'choice',
                q: 'Welchen Wert hat `x` nach `x = 4` und `x = x + 3`?',
                options: ['4', '7', '43'],
                correct: 1,
                why: 'Zuerst wird die rechte Seite `4 + 3 = 7` berechnet und danach neu in `x` gespeichert.',
              },
            },
            {
              title: 'Rechnen mit // und %',
              text: 'Normale Division `/` liefert in Python immer eine Kommazahl (`7 / 2 == 3.5`). Mit `//` bekommst du den **ganzzahligen Anteil** (`7 // 2 == 3`), mit `%` (Modulo) den **Rest** (`7 % 2 == 1`).',
              analogy: '7 Bonbons fair auf 2 Kinder aufteilen: jedes bekommt `7 // 2 = 3` Stück, und `7 % 2 = 1` bleibt übrig.',
              takeaway: '`zahl % 2 == 0` prüft sofort, ob eine Zahl gerade ist.',
              check: {
                type: 'gap',
                prompt: 'Was ergibt `13 % 5` in Python?',
                answer: ['3'],
                options: ['2', '3', '5', '8'],
                why: '5 passt zweimal in 13 (10), es bleibt der Rest `3`.',
              },
            },
            {
              title: 'Funktionen liefern Ergebnisse mit return zurück',
              text: 'Mit `def verdoppeln(n):` definierst du eine kleine Rechenmaschine. Alles hinter `return` geht als Ergebnis an den Aufrufer zurück – `print()` zeigt Text dagegen nur an.',
              pitfall: 'Fehlt `return` am Ende einer Funktion, liefert sie automatisch `None` – automatische Tests schlagen dann fehl.',
              takeaway: '`return` übergibt das Ergebnis; `print()` schreibt nur in die Konsole.',
              check: {
                type: 'tf',
                statement: 'Ohne `return` gibt eine Python-Funktion automatisch `None` zurück.',
                answer: true,
                why: 'Stimmt! Nur mit `return` erhält der Aufrufer einen berechneten Rückgabewert.',
              },
            },
          ],
          example: {
            problem: 'Berechne den Endpreis für `anzahl` Tickets zu je `15 CHF` abzüglich `5 CHF` Gutschein.',
            steps: [
              'Funktionskopf mit Parameter definieren: `def endpreis(anzahl):`',
              'Zwischenwert in Variable `brutto` speichern: `brutto = anzahl * 15`',
              'Gutschein abziehen und mit `return brutto - 5` zurückgeben',
            ],
            code: 'def endpreis(anzahl):\n    brutto = anzahl * 15\n    return brutto - 5',
          },
          program: {
            lang: 'python',
            code: 'def endpreis(anzahl):\n    brutto = anzahl * 15\n    rabatt = 5\n    return brutto - rabatt\n\nergebnis = endpreis(3)',
            output: 'ergebnis -> 40',
            trace: [
              { line: 1, vars: { anzahl: '3' }, note: 'Aufruf endpreis(3): Parameter anzahl startet mit 3.' },
              { line: 2, vars: { anzahl: '3', brutto: '45' }, note: '3 * 15 ergibt 45 und wird in brutto gespeichert.' },
              { line: 3, vars: { anzahl: '3', brutto: '45', rabatt: '5' }, note: 'Variable rabatt wird auf 5 gesetzt.' },
              { line: 4, vars: { ergebnis: '40' }, note: 'return gibt 45 - 5 = 40 an die Variable ergebnis zurück.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'cloze',
              prompt: 'Vervollständige den Python-Code für Variablenzuweisung und Rückgabe.',
              text: 'n {{1}} 10\n\ndef quadrat(n):\n    {{2}} n * n\n\nergebnis = quadrat(n)',
              gaps: [['='], ['return']],
              distractors: ['==', 'print'],
              hints: ['Zuweisungen nutzen ein einfaches Gleichheitszeichen.', 'Funktionen liefern Werte mit `return` zurück.'],
              explain: '`n = 10` speichert den Wert in `n`, `return n * n` gibt das Quadrat zurück – beim Aufruf `quadrat(n)` landet `100` in `ergebnis`.',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Rechteck-Fläche berechnen',
              task: 'Schreibe eine Funktion `flaeche(breite, hoehe)`, die die Fläche eines Rechtecks zurückgibt.',
              starter: 'def flaeche(breite, hoehe):\n    # Dein Code hier\n    return 0\n',
              tests: [
                { call: 'flaeche(4, 5)', expected: '20' },
                { call: 'flaeche(10, 3)', expected: '30' },
              ],
              hints: ['Multipliziere einfach `breite * hoehe`.'],
              solution: 'def flaeche(breite, hoehe):\n    return breite * hoehe',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne diese Python-Werte dem richtigen Datentyp zu.',
              groups: ['Ganzzahl (int)', 'Text (str)', 'Wahrheitswert (bool)'],
              items: [
                { text: '42', group: 0 },
                { text: '"Merkora"', group: 1 },
                { text: 'True', group: 2 },
                { text: '-7', group: 0 },
                { text: "'Hallo'", group: 1 },
                { text: 'False', group: 2 },
              ],
              hints: ['Texte stehen immer in Anführungszeichen.'],
            },
            {
              type: 'spotError',
              prompt: 'Warum liefert diese Funktion bei automatischen Tests immer `None` statt der Summe?',
              steps: [
                'def addiere(a, b):',
                '    gesamt = a + b',
                '    print(gesamt)',
                'ergebnis = addiere(3, 4)',
              ],
              errorIndex: 2,
              fixes: [
                '`print(gesamt)` zeigt den Wert nur auf dem Bildschirm an – es fehlt `return gesamt`.',
                'In Python darf man keine zwei Parameter `a, b` verwenden.',
                'Variablen dürfen nicht `gesamt` heißen.',
              ],
              correctFix: 0,
              hints: ['Schau dir den Unterschied zwischen Ausgabe auf dem Bildschirm und Rückgabewert an.'],
              explain: 'Nur `return gesamt` gibt den Wert an den Aufrufer (`ergebnis = ...`) zurück.',
            },
          ],
        }),
      },
      {
        id: 'sp-l2',
        title: 'Bedingungen mit if, elif & else',
        goal: 'Programme abhängig von Schwellenwerten und Logik verzweigen lassen.',
        set: makeSet('sp-l2-set', now, {
          kind: 'java',
          topic: 'Verzweigungen in Python',
          intro: 'Mit `if`, `elif` und `else` reagiert dein Code flexibel auf verschiedene Eingaben.',
          style: 'classic',
          bites: [
            {
              title: 'Aufbau einer Entscheidung',
              text: 'Nach `if bedingung:` rückt Python den zugehörigen Block um **4 Leerzeichen** ein. Trifft die erste Bedingung zu, überspringt Python alle folgenden `elif`- und `else`-Zweige.',
              analogy: 'Wie eine Weiche am Bahnhof: Sobald der Zug auf ein Gleis abbiegt, fährt er die übrigen Abzweige gar nicht mehr an.',
              takeaway: 'Die Reihenfolge von `if` und `elif` zählt: Der erste wahre Zweig gewinnt.',
              check: {
                type: 'choice',
                q: 'Was steht am Ende jeder `if`-, `elif`- und `else`-Zeile in Python zwingend?',
                options: ['Ein Semikolon `;`', 'Ein Doppelpunkt `:`', 'Eine geschweifte Klammer `{`'],
                correct: 1,
                why: 'Python leitet eingerückte Blöcke immer mit einem Doppelpunkt `:` ein.',
              },
            },
            {
              title: 'Bedingungen mit and, or und not verknüpfen',
              text: '`a and b` ist nur wahr, wenn **beide** Seiten wahr sind. `a or b` reicht schon eine wahre Seite. `not a` dreht `True` in `False` um.',
              pitfall: 'Schreibe nicht `x == 1 or 2` (das ist immer wahr!), sondern `x == 1 or x == 2`.',
              takeaway: 'Auf beiden Seiten von `and` / `or` muss eine vollständige Bedingung stehen.',
              check: {
                type: 'tf',
                statement: 'Der Ausdruck `(10 > 5) and (3 > 8)` ergibt `False`.',
                answer: true,
                why: 'Bei `and` müssen beide Teile wahr sein – da `3 > 8` falsch ist, wird der Gesamtausdruck `False`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Entscheidungsbaum: Python prüft von oben nach unten und stoppt beim ersten Treffer.',
              diagram: {
                type: 'decision',
                title: 'Ticket-Rabatt prüfen',
                question: 'alter < 12?',
                yes: 'Kinderpreis: 6 CHF',
                no: { question: 'alter < 26?', yes: 'Jugend/Studi: 9 CHF', no: 'Regulär: 14 CHF' },
              },
            },
          ],
          example: {
            problem: 'Gib `"Sehr gut"` ab 90 Punkten, `"Bestanden"` ab 50 Punkten und sonst `"Nochmal üben"` zurück.',
            steps: ['Mit dem strengsten Wert starten: `if punkte >= 90:`', 'Danach `elif punkte >= 50:`', 'Auffangzweig `else:`'],
            code: 'def status(punkte):\n    if punkte >= 90:\n        return "Sehr gut"\n    elif punkte >= 50:\n        return "Bestanden"\n    else:\n        return "Nochmal üben"',
          },
          program: {
            lang: 'python',
            code: 'punkte = 72\nif punkte >= 90:\n    note = "Sehr gut"\nelif punkte >= 50:\n    note = "Bestanden"\nelse:\n    note = "Nochmal üben"',
            output: 'note -> "Bestanden"',
            trace: [
              { line: 1, vars: { punkte: '72' }, note: 'punkte startet mit 72.' },
              { line: 2, vars: { punkte: '72' }, note: '72 >= 90 ist False – Zweig wird übersprungen.' },
              { line: 4, vars: { punkte: '72' }, note: '72 >= 50 ist True – dieser elif-Zweig greift.' },
              { line: 5, vars: { punkte: '72', note: '"Bestanden"' }, note: 'note erhält "Bestanden", else wird nicht mehr geprüft.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Rabatt prüfen',
              task: 'Schreibe `ticketpreis(alter)`: Personen unter 18 (`alter < 18`) zahlen `8`, alle anderen `14`.',
              starter: 'def ticketpreis(alter):\n    # Prüfe alter < 18\n    return 14\n',
              tests: [
                { call: 'ticketpreis(15)', expected: '8' },
                { call: 'ticketpreis(18)', expected: '14' },
                { call: 'ticketpreis(30)', expected: '14' },
              ],
              hints: ['Nutze `if alter < 18: return 8` und darunter `return 14`.'],
              solution: 'def ticketpreis(alter):\n    if alter < 18:\n        return 8\n    return 14',
            },
            {
              type: 'multi',
              prompt: 'Welche der folgenden Bedingungen sind in Python wahr (`True`), wenn `x = 12` ist?',
              options: ['x >= 12', 'x > 10 and x < 20', 'x == 10 or x == 15', 'not (x < 5)'],
              correct: [0, 1, 3],
              hints: ['12 ist >= 12, liegt zwischen 10 und 20 und ist nicht kleiner als 5.'],
              explain: 'Nur `x == 10 or x == 15` ist falsch, da `x` den Wert `12` hat.',
            },
            {
              type: 'spotError',
              prompt: 'Finde den Logikfehler in dieser Noten-Funktion (Reihenfolge von if/elif).',
              context: 'Bei `bewertung(95)` soll `"Sehr gut"` zurückgegeben werden.',
              steps: [
                'def bewertung(punkte):',
                '    if punkte >= 50: return "Bestanden"',
                '    elif punkte >= 90: return "Sehr gut"',
                '    else: return "Offen"',
              ],
              errorIndex: 1,
              fixes: [
                'Die strengste Bedingung (`punkte >= 90`) muss zuerst stehen, sonst fängt `punkte >= 50` auch 95 ab.',
                'Nach `elif` fehlt in Python eine zweite Einrückungsebene.',
                'Die `else`-Zeile darf kein `return` enthalten.',
              ],
              correctFix: 0,
              hints: ['Python prüft `if` und `elif` streng von oben nach unten und stoppt beim ersten Treffer.'],
              explain: 'Da `95 >= 50` sofort wahr ist, wird `elif punkte >= 90` nie erreicht – man prüft Schwellenwerte immer vom größten zum kleinsten.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Zugangs-Check (Mindestalter 16 UND gültiges Ticket).',
              text: 'if alter >= 16 {{1}} hat_ticket:\n    erlaubt = True\n{{2}}:\n    erlaubt = False',
              gaps: [['and'], ['else']],
              distractors: ['or', 'elif'],
              hints: ['Beide Bedingungen müssen gelten (`and`), sonst gilt der Auffangzweig (`else`).'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sp-st1-test', now, {
      kind: 'java',
      topic: 'Stufentest: Variablen & Bedingungen',
      intro: 'Zeige, dass du Variablen, Modulo und `if/elif/else` sicher beherrschst.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'python',
          title: 'Maximum zweier Zahlen',
          task: 'Schreibe `groesser(a, b)`, die die größere der beiden Zahlen zurückgibt.',
          starter: 'def groesser(a, b):\n    return a\n',
          tests: [
            { call: 'groesser(3, 9)', expected: '9' },
            { call: 'groesser(12, 4)', expected: '12' },
          ],
          hints: ['Vergleiche mit `if b > a: return b`.'],
          solution: 'def groesser(a, b):\n    if b > a:\n        return b\n    return a',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Gerade Zahl erkennen',
          task: 'Schreibe `ist_gerade(n)`, die `True` zurückgibt, wenn `n` durch 2 teilbar ist, sonst `False`.',
          starter: 'def ist_gerade(n):\n    return False\n',
          tests: [
            { call: 'ist_gerade(8)', expected: 'True' },
            { call: 'ist_gerade(7)', expected: 'False' },
          ],
          hints: ['Nutze den Rest-Operator `%`: `return n % 2 == 0`.'],
          solution: 'def ist_gerade(n):\n    return n % 2 == 0',
        },
        {
          type: 'cloze',
          prompt: 'Fülle den fehlenden Operator und das Schlüsselwort ein.',
          text: 'if note {{1}} 4.0:\n    ergebnis = "bestanden"\n{{2}}:\n    ergebnis = "offen"',
          gaps: [['>='], ['else']],
          distractors: ['<=', 'elif'],
          hints: ['Ab 4.0 inklusive bedeutet größer-gleich.'],
        },
        {
          type: 'spotError',
          prompt: 'Warum lehnt Python diese Gleichheitsprüfung mit einem SyntaxError ab?',
          steps: [
            'pin = 1234',
            'if pin = 1234:',
            '    zugang = True',
          ],
          errorIndex: 1,
          fixes: [
            'In Bedingungen muss `==` statt der Zuweisung `=` stehen.',
            'Nach `True` fehlt ein Doppelpunkt.',
            'Zahlen wie `1234` dürfen nicht in `if`-Zeilen stehen.',
          ],
          correctFix: 0,
          hints: ['Vergleiche brauchen in Python zwei Gleichheitszeichen.'],
        },
      ],
    }),
  };

  const flowLoopDiagram = {
    type: 'flow' as const,
    title: 'Akkumulator-Muster',
    steps: ['total = 0 setzen', 'Nächstes Element x', 'total += x rechnen', 'Nächstes Element / return'],
  };

  const s2: Stage = {
    id: 'sp-st2',
    name: 'Stufe 2: Schleifen & Listen',
    goal: 'Datenreihen durchlaufen, summieren, zählen und filtern.',
    sheet: `# Python Stufe 2 – Spickzettel

- **Liste:** \`werte = [10, 20, 35]\` · Länge: \`len(werte)\` · Anhängen: \`werte.append(40)\`
- **Index:** \`werte[0]\` ist das erste Element, \`werte[-1]\` das letzte
- **Schleife:** \`for x in werte:\` geht Element für Element durch
- **Zählbereich:** \`range(5)\` erzeugt \`0, 1, 2, 3, 4\`
- **Akkumulator-Muster:** Vor der Schleife \`total = 0\` setzen, in der Schleife \`total += x\``,
    lessons: [
      {
        id: 'sp-l3',
        title: 'Listen & for-Schleifen',
        goal: 'Mit einer Schleife durch Listen laufen und Werte sauber aufaddieren.',
        set: makeSet('sp-l3-set', now, {
          kind: 'java',
          topic: 'for-Schleifen & Listen in Python',
          intro: 'Statt 100 Zeilen Code zu kopieren, erledigen Schleifen wiederkehrende Arbeit in 3 Zeilen.',
          style: 'classic',
          bites: [
            {
              title: 'Listen speichern geordnete Reihen',
              text: 'In eckigen Klammern `preise = [12, 8, 25]` bündelst du beliebig viele Werte. Mit `len(preise)` liest du die Anzahl Elemente (`3`), mit `preise[0]` greifst du auf das erste Element (`12`) zu.',
              pitfall: 'Listen starten in Python immer bei Index `0`, nicht bei `1`!',
              takeaway: 'Listen indexieren bei `0`; `len(liste)` liefert die Anzahl.',
              check: {
                type: 'choice',
                q: 'Welchen Wert liefert `werte[1]` bei `werte = [10, 25, 40]`?',
                options: ['10', '25', '40'],
                correct: 1,
                why: 'Index `0` ist `10`, Index `1` ist `25`.',
              },
            },
            {
              title: 'Zählschleifen mit range() & Sammler-Muster',
              text: 'Mit `range(n)` zählst du von `0` bis `n - 1` (`range(3)` liefert `0, 1, 2`). Um alle Zahlen aufzusummieren, startest du mit `summe = 0` **vor** der Schleife und addierst in jedem Durchlauf `summe += zahl`.',
              analogy: 'Wie Münzen in ein Sparschwein werfen: Das Sparschwein (`summe = 0`) stellst du *vor* der Runde hin, nicht vor jeder einzelnen Münze ein neues.',
              takeaway: '`range(n)` startet bei `0` und endet *vor* `n`; Initialisiere Zähler immer **vor** der Schleife.',
              check: {
                type: 'choice',
                q: 'Welche Zahlen erzeugt `range(3)` in einer `for`-Schleife?',
                options: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3'],
                correct: 1,
                why: '`range(3)` startet bei `0` und hört *vor* `3` auf → `0, 1, 2`.',
              },
            },
          ],
          figures: [{ diagram: flowLoopDiagram, caption: 'Jeder Schleifendurchlauf aktualisiert denselben Gesamtwert `total`.' }],
          example: {
            problem: 'Zähle, wie viele Werte in `liste` mindestens 10 sind.',
            steps: ['`treffer = 0` vor der Schleife setzen', 'Mit `for x in liste:` jeden Wert prüfen', 'Bei `x >= 10` um 1 erhöhen'],
            code: 'def zaehlen(liste):\n    treffer = 0\n    for x in liste:\n        if x >= 10:\n            treffer += 1\n    return treffer',
          },
          program: {
            lang: 'python',
            code: 'total = 0\nfor x in [4, 7, 2]:\n    total += x\nergebnis = total',
            output: 'ergebnis -> 13',
            trace: [
              { line: 1, vars: { total: '0' }, note: 'Sammler startet vor der Schleife bei 0.' },
              { line: 3, vars: { x: '4', total: '4' }, note: '1. Durchlauf: total = 0 + 4 = 4.' },
              { line: 3, vars: { x: '7', total: '11' }, note: '2. Durchlauf: total = 4 + 7 = 11.' },
              { line: 3, vars: { x: '2', total: '13' }, note: '3. Durchlauf: total = 11 + 2 = 13.' },
              { line: 4, vars: { ergebnis: '13' }, note: 'Nach der Schleife steht die Gesamtsumme 13 fest.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'order',
              prompt: 'Bringe die Zeilen für die Summenfunktion in die richtige Ablauf-Reihenfolge.',
              items: ['def summe_alle(zahlen):', '    total = 0', '    for n in zahlen:', '        total += n', '    return total'],
              hints: ['Erst Funktionskopf, dann Startwert 0, dann for-Schleife, am Schluss return.'],
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Umsatz addieren',
              task: 'Schreibe `gesamtumsatz(betraege)`, die die Summe aller Zahlen in der Liste `betraege` zurückgibt.',
              starter: 'def gesamtumsatz(betraege):\n    total = 0\n    # Schleife hier ergänzen\n    return total\n',
              tests: [
                { call: 'gesamtumsatz([10, 20, 5])', expected: '35' },
                { call: 'gesamtumsatz([])', expected: '0' },
              ],
              hints: ['Nutze `for b in betraege:` und `total += b`.'],
              solution: 'def gesamtumsatz(betraege):\n    total = 0\n    for b in betraege:\n        total += b\n    return total',
            },
            {
              type: 'spotError',
              prompt: 'Warum gibt diese Funktion bei `[5, 10, 3]` am Ende nur `3` statt `18` zurück?',
              steps: [
                'def summe(liste):',
                '    for x in liste:',
                '        total = 0',
                '        total += x',
                '    return total',
              ],
              errorIndex: 2,
              fixes: [
                '`total = 0` steht *in* der Schleife und löscht die Zwischensumme bei jedem Schritt – es gehört davor!',
                '`total += x` muss `total =+ x` heißen.',
                'Der Funktionsname `summe` ist verboten.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit `total`, wenn Zeile 3 bei jedem Durchlauf neu ausgeführt wird?'],
              explain: 'Initialisierungen (`total = 0`) müssen vor der `for`-Schleife stehen.',
            },
            {
              type: 'calc',
              problem: 'Welchen Wert hat `punkte[-1]` bei `punkte = [12, 18, 25, 31]`?',
              answer: { type: 'number', value: '31', tolerance: 0 },
              hints: ['Der Index `-1` greift in Python von hinten auf das letzte Element zu.'],
              steps: ['Letztes Element der Liste ist `31`.'],
            },
          ],
        }),
      },
      {
        id: 'sp-l4',
        title: 'Listen filtern & Durchschnitt',
        goal: 'Schleife und Bedingung kombinieren, um saubere Auswertungen zu programmieren.',
        set: makeSet('sp-l4-set', now, {
          kind: 'java',
          topic: 'Kombinierte Algorithmen in Python',
          intro: 'Jetzt kombinierst du `for`-Schleifen mit `if` — die Basis fast jeder Datenverarbeitung.',
          style: 'classic',
          bites: [
            {
              title: 'Schleife + Bedingung = Filter',
              text: 'Lege eine leere Ergebnisliste `neu = []` an und hänge mit `neu.append(x)` nur die Elemente an, die dein `if`-Kriterium erfüllen.',
              takeaway: 'Mit `if` innerhalb einer `for`-Schleife filterst oder zählst du gezielt Teilmengen.',
              check: {
                type: 'tf',
                statement: 'Eine Funktion kann sowohl eine Schleife als auch `if`-Abfragen enthalten.',
                answer: true,
              },
            },
            {
              title: 'Leere Listen beim Durchschnitt abfangen',
              text: 'Für den Mittelwert teilst du die Summe durch `len(liste)`. Ist die Liste leer (`len(liste) == 0`), stürzt das Programm mit `ZeroDivisionError` ab – prüfe also zuerst `if not liste: return 0`.',
              pitfall: 'Teilen durch `len(liste)` ohne Leer-Check ist eine der häufigsten Absturzursachen.',
              takeaway: 'Randfall `[]` (leere Liste) bei Durchschnitten und Minimum/Maximum immer zuerst prüfen!',
              check: {
                type: 'choice',
                q: 'Was passiert bei `0 / len([])` in Python?',
                options: ['Es ergibt 0', 'ZeroDivisionError', 'Es ergibt None'],
                correct: 1,
                why: '`len([])` ist `0` — Division durch null wirft einen Fehler.',
              },
            },
          ],
          example: {
            problem: 'Alle positiven Werte aus einer Messreihe in einer neuen Liste sammeln.',
            steps: ['Leere Liste `pos = []` vorbereiten', 'Jedes Element mit `if w > 0:` prüfen', 'Passende Werte per `pos.append(w)` ergänzen'],
            code: 'def nur_positiv(werte):\n    pos = []\n    for w in werte:\n        if w > 0:\n            pos.append(w)\n    return pos',
          },
          program: {
            lang: 'python',
            code: 'treffer = []\nfor x in [-2, 5, 9]:\n    if x > 0:\n        treffer.append(x)\nergebnis = len(treffer)',
            output: 'ergebnis -> 2',
            trace: [
              { line: 1, vars: { treffer: '[]' }, note: 'Leere Ergebnisliste startet leer.' },
              { line: 3, vars: { x: '-2', treffer: '[]' }, note: '-2 > 0 ist False → nichts angehängt.' },
              { line: 4, vars: { x: '5', treffer: '[5]' }, note: '5 > 0 ist True → 5 kommt in die Liste.' },
              { line: 4, vars: { x: '9', treffer: '[5, 9]' }, note: '9 > 0 ist True → 9 kommt in die Liste.' },
              { line: 5, vars: { ergebnis: '2' }, note: 'len([5, 9]) ergibt 2.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Nur gerade Zahlen zählen',
              task: 'Schreibe `anzahl_gerade(liste)`, die zählt, wie viele gerade Zahlen (`x % 2 == 0`) in `liste` stehen.',
              starter: 'def anzahl_gerade(liste):\n    cnt = 0\n    return cnt\n',
              tests: [
                { call: 'anzahl_gerade([1, 2, 4, 7, 8])', expected: '3' },
                { call: 'anzahl_gerade([1, 3, 5])', expected: '0' },
              ],
              hints: ['Prüfe `if x % 2 == 0: cnt += 1`.'],
              solution: 'def anzahl_gerade(liste):\n    cnt = 0\n    for x in liste:\n        if x % 2 == 0:\n            cnt += 1\n    return cnt',
            },
            {
              type: 'calc',
              problem: 'Welchen Wert gibt `len([4, 8, 15, 16, 23, 42])` in Python zurück?',
              answer: { type: 'number', value: '6', tolerance: 0 },
              hints: ['`len(...)` zählt die Anzahl der Elemente in der Liste.'],
              steps: ['Zähle die Listenelemente: 4, 8, 15, 16, 23, 42 → 6 Stück.'],
            },
            {
              type: 'spotError',
              prompt: 'Wo crasht diese Durchschnitts-Funktion, sobald man `schnitt([])` aufruft?',
              steps: [
                'def schnitt(werte):',
                '    total = 0',
                '    for w in werte: total += w',
                '    return total / len(werte)',
              ],
              errorIndex: 3,
              fixes: [
                'Bei `werte = []` ist `len(werte) == 0` → es fehlt vorher `if not werte: return 0`.',
                '`for w in werte:` darf nicht einzeilig geschrieben werden.',
                'Statt `total / len(werte)` muss `len(werte) / total` gerechnet werden.',
              ],
              correctFix: 0,
              hints: ['Setze im Kopf für `werte` eine leere Liste `[]` ein.'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die List-Filterung in Python.',
              text: 'kleine = []\nfor z in zahlen:\n    if z < 10:\n        kleine.{{1}}(z)\nreturn {{2}}(kleine)',
              gaps: [['append'], ['len']],
              distractors: ['push', 'count'],
              hints: ['Element anhängen mit `append`, Anzahl bestimmen mit `len`.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sp-st2-test', now, {
      kind: 'java',
      topic: 'Stufentest: Schleifen & Listen',
      intro: 'Kombiniere Schleifen, Bedingungen und Listen sicher.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'python',
          title: 'Positive Summe',
          task: 'Schreibe `summe_positiv(zahlen)`, die nur alle Zahlen `> 0` addiert.',
          starter: 'def summe_positiv(zahlen):\n    s = 0\n    return s\n',
          tests: [
            { call: 'summe_positiv([-5, 4, 0, 6])', expected: '10' },
            { call: 'summe_positiv([-2, -1])', expected: '0' },
          ],
          hints: ['Prüfe vor `s += z`, ob `z > 0` gilt.'],
          solution: 'def summe_positiv(zahlen):\n    s = 0\n    for z in zahlen:\n        if z > 0:\n            s += z\n    return s',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Werte ab 10 verdoppeln',
          task: 'Schreibe `grosse_verdoppeln(nums)`, die eine Liste aller Werte `>= 10` jeweils mal 2 zurückgibt.',
          starter: 'def grosse_verdoppeln(nums):\n    out = []\n    return out\n',
          tests: [
            { call: 'grosse_verdoppeln([4, 10, 15])', expected: '[20, 30]' },
            { call: 'grosse_verdoppeln([1, 2])', expected: '[]' },
          ],
          hints: ['Prüfe `if n >= 10: out.append(n * 2)`.'],
          solution: 'def grosse_verdoppeln(nums):\n    out = []\n    for n in nums:\n        if n >= 10:\n            out.append(n * 2)\n    return out',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Begriffe.',
          text: 'ergebnis = []\nfor x in werte:\n    if x > 0:\n        ergebnis.{{1}}(x)\nanzahl = {{2}}(ergebnis)',
          gaps: [['append'], ['len']],
          distractors: ['push', 'size'],
          hints: ['In Python hängt man Elemente mit append an und misst die Länge mit len.'],
        },
        {
          type: 'spotError',
          prompt: 'Welcher Fehler verhindert, dass `zaehle_treffer([10, 20, 5], 10)` den Wert `2` liefert?',
          steps: [
            'def zaehle_treffer(liste, grenze):',
            '    anzahl = 0',
            '    for x in liste:',
            '        if x >= grenze:',
            '            return anzahl + 1',
            '    return anzahl',
          ],
          errorIndex: 4,
          fixes: [
            'Zeile 5 bricht mit `return` schon beim allerersten Treffer ab statt `anzahl += 1` hochzuzählen!',
            'Es fehlt ein `else`-Block nach `if`.',
            '`anzahl = 0` muss `1` sein.',
          ],
          correctFix: 0,
          hints: ['Sobald `return` ausgeführt wird, ist die ganze Funktion sofort vorbei.'],
        },
      ],
    }),
  };

  return {
    id: 'starter-python',
    starterVersion: STARTER_VERSION,
    topic: 'Python Programmieren',
    title: 'Python & Programmier-Grundlagen',
    domain: 'java',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'SQL in 15 Minuten', why: 'Daten direkt abfragen & filtern lernen', mini: true },
      { title: 'Digitaltechnik & Logikgatter', why: 'Verstehen, wie Code ganz unten auf Hardware läuft' },
    ],
    plan: {
      approach: 'In 4 interaktiven Lektionen mit Live-Code-Traces lernst du direkt im Browser Python schreiben, verzweigen und Listen auswerten – mit Sofort-Tests ohne API-Key.',
      duration: 'ca. 40 Minuten',
    },
    stages: [
      s1,
      {
        ...s2,
        challenge: {
          id: 'ch-coding-primes',
          tool: 'code',
          title: 'Praxis-Mission: Python Filter & Auswertung',
          goal: 'Schreibe direkt hier eine Python-Funktion filter_quadrat(nums), die alle geraden Zahlen über 10 quadriert zurückgibt.',
          instructions: 'Wird automatisch mit 3 Testfällen geprüft (z. B. `[4, 12, 15, 20]` → `[144, 400]`).',
          linkTab: 'code',
        },
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}
