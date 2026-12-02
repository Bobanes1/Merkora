import { taskList, type Domain, type PracticeSet, type Task } from './practice';
import type { NextIdea, Skill, Stage } from './skills';

export type StarterSkillMeta = {
  id: string;
  title: string;
  domain: Domain;
  mini?: boolean;
  minutes: string;
  badge: string;
  desc: string;
  highlights: string[];
  build: (now?: number) => Skill;
};

type SetSpec = Omit<PracticeSet, 'id' | 'createdAt' | 'progress' | 'checked'> & { tasks: Task[] };

function makeSet(id: string, now: number, spec: SetSpec): PracticeSet {
  const count = taskList({
    id,
    createdAt: now,
    ...spec,
    progress: [],
  }).length;
  return {
    id,
    createdAt: now,
    ...spec,
    checked: { at: now, fixed: 0, dropped: 0 },
    progress: Array.from({ length: count }, () => ({ tries: 0, hints: 0 })),
  };
}

const LEVELS_STD = ['Einsteiger', 'Grundlagen sicher', 'Anwender', 'Vertieft'];

// =====================================================================
// 1. Python & Programmier-Grundlagen (Offline-Starter)
// =====================================================================
function buildPythonSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sp-st1',
    name: 'Stufe 1: Variablen & Bedingungen',
    goal: 'Daten in Variablen speichern und mit if/elif/else Entscheidungen treffen.',
    sheet: `# Python Stufe 1 – Spickzettel

- **Variablen:** \`name = "Ada"\`, \`alter = 21\`, \`faktor = 1.5\`
- **Vergleiche:** \`==\` (gleich), \`!=\` (ungleich), \`<\`, \`<=\`, \`>\`, \`>=\`
- **Bedingungen:** Einrückung mit **4 Leerzeichen** nach \`if\`, \`elif\` und \`else:\`!
- **Logik:** \`and\` (beide wahr), \`or\` (mindestens eins wahr), \`not\` (umkehren)`,
    lessons: [
      {
        id: 'sp-l1',
        title: 'Variablen, Zahlen & Strings',
        goal: 'Du kannst Werte in Variablen speichern und einfache Funktionen berechnen lassen.',
        set: makeSet('sp-l1-set', now, {
          kind: 'java',
          topic: 'Variablen & Ausdrücke in Python',
          intro: 'Variablen geben Werten einen Namen, damit ein Programm damit weiterrechnen kann.',
          style: 'classic',
          bites: [
            {
              title: 'Schachteln mit Etikett',
              text: 'Mit `preis = 12` legst du den Wert `12` unter dem Namen `preis` ab. In Python musst du den Datentyp nicht extra davorschreiben – Python erkennt Zahlen (`int`/`float`), Texte (`str`) und Wahrheitswerte (`bool`) automatisch.',
              analogy: 'Wie eine beschriftete Vorratsdose in der Küche: Du schaust aufs Etikett `zucker` und weißt sofort, was drin ist.',
              takeaway: '`=` weist einen Wert zu; `==` prüft auf Gleichheit.',
              pitfall: 'Verwechsle beim Prüfen nie `=` (Zuweisung) mit `==` (Vergleich)!',
              check: {
                type: 'choice',
                q: 'Welchen Wert hat `x` nach `x = 4` und `x = x + 3`?',
                options: ['4', '7', '43'],
                correct: 1,
                why: 'Zuerst wird `4 + 3 = 7` berechnet und anschließend neu in `x` gespeichert.',
              },
            },
            {
              title: 'Funktionen liefern Ergebnisse zurück',
              text: 'Mit `def verdoppeln(n):` definierst du eine kleine Maschine. Alles, was mit `return` zurückgegeben wird, kann direkt weiterverarbeitet oder getestet werden.',
              takeaway: '`return` gibt den Ergebniswert zurück – `print()` schreibt ihn nur auf den Bildschirm.',
              check: {
                type: 'tf',
                statement: 'Ohne `return` gibt eine Python-Funktion automatisch `None` zurück.',
                answer: true,
                why: 'Stimmt! Nur mit `return` erhält der Aufrufer einen berechneten Rückgabewert.',
              },
            },
          ],
          example: {
            problem: 'Berechne den Gesamtpreis für `anzahl` Tickets zu je 15 CHF mit einer Funktion.',
            steps: ['Definiere `def gesamt(anzahl):`', 'Multipliziere `anzahl * 15`', 'Gib das Ergebnis mit `return` zurück'],
            code: 'def gesamt(anzahl):\n    return anzahl * 15',
          },
          labs: [],
          tasks: [
            {
              type: 'cloze',
              prompt: 'Vervollständige den Python-Code für Variablenzuweisung und Rückgabe.',
              text: 'basis {{1}} 10\ndef quadrat(n):\n    {{2}} n * n',
              gaps: [['='], ['return']],
              distractors: ['==', 'print'],
              hints: ['Zuweisungen nutzen ein einfaches Gleichheitszeichen.', 'Funktionen liefern Werte mit return zurück.'],
              explain: '`=` weist `10` zu, `return` liefert das Quadrat zurück.',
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
          ],
        }),
      },
      {
        id: 'sp-l2',
        title: 'Bedingungen mit if, elif & else',
        goal: 'Programme abhängig von Schwellenwerten verzweigen lassen.',
        set: makeSet('sp-l2-set', now, {
          kind: 'java',
          topic: 'Verzweigungen in Python',
          intro: 'Mit `if`, `elif` und `else` reagiert dein Code flexibel auf verschiedene Eingaben.',
          style: 'classic',
          bites: [
            {
              title: 'Aufbau einer Entscheidung',
              text: 'Nach `if bedingung:` rückt Python den zugehörigen Block ein. Trifft die erste Bedingung zu, überspringt Python alle folgenden `elif`- und `else`-Zweige.',
              takeaway: 'Die Reihenfolge von `if` und `elif` zählt: Der erste wahre Zweig gewinnt.',
              check: {
                type: 'choice',
                q: 'Was fehlt am Ende jeder `if`-Zeile in Python zwingend?',
                options: ['Ein Semikolon `;`', 'Ein Doppelpunkt `:`', 'Eine geschweifte Klammer `{`'],
                correct: 1,
                why: 'Python leitet eingerückte Blöcke immer mit einem Doppelpunkt `:` ein.',
              },
            },
          ],
          example: {
            problem: 'Gib "Bestanden" zurück, wenn `punkte >= 50`, sonst "Nochmal üben".',
            steps: ['Prüfe `if punkte >= 50:`', 'Sonst `else:`', 'Jeweils passenden String zurückgeben'],
            code: 'def status(punkte):\n    if punkte >= 50:\n        return "Bestanden"\n    else:\n        return "Nochmal üben"',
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
          ],
        }),
      },
    ],
    test: makeSet('sp-st1-test', now, {
      kind: 'java',
      topic: 'Stufentest: Variablen & Bedingungen',
      intro: 'Zeige, dass du Variablen, Vergleiche und `if`-Verzweigungen sicher beherrschst.',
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
          type: 'cloze',
          prompt: 'Fülle den fehlenden Operator und das Schlüsselwort ein.',
          text: 'if note {{1}} 4.0:\n    ergebnis = "bestanden"\n{{2}}:\n    ergebnis = "offen"',
          gaps: [['>='], ['else']],
          distractors: ['<=', 'elif'],
          hints: ['Ab 4.0 inklusive bedeutet größer-gleich.'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sp-st2',
    name: 'Stufe 2: Schleifen & Listen',
    goal: 'Datenreihen durchlaufen, summieren und filtern.',
    sheet: `# Python Stufe 2 – Spickzettel

- **Liste:** \`werte = [10, 20, 35]\` · Länge: \`len(werte)\` · Anhängen: \`werte.append(40)\`
- **Schleife:** \`for x in werte:\` geht Element für Element durch
- **Zählbereich:** \`range(5)\` erzeugt \`0, 1, 2, 3, 4\`
- **Akkumulator-Muster:** Vor der Schleife \`total = 0\` setzen, in der Schleife \`total += x\``,
    lessons: [
      {
        id: 'sp-l3',
        title: 'Listen & for-Schleifen',
        goal: 'Mit einer Schleife durch Listen laufen und Werte aufaddieren.',
        set: makeSet('sp-l3-set', now, {
          kind: 'java',
          topic: 'for-Schleifen & Listen in Python',
          intro: 'Statt 100 Zeilen Code zu kopieren, erledigen Schleifen wiederkehrende Arbeit in 3 Zeilen.',
          style: 'classic',
          bites: [
            {
              title: 'Das Sammler-Muster (Akkumulator)',
              text: 'Um alle Zahlen einer Liste aufzusummieren, startest du mit `summe = 0` vor der Schleife und addierst in jedem Durchlauf `summe += zahl`.',
              takeaway: 'Initialisiere Zähler oder Summen immer *vor* der Schleife, sonst wird jeder Schritt überschrieben.',
              check: {
                type: 'choice',
                q: 'Welche Zahlen erzeugt `range(3)` in einer `for`-Schleife?',
                options: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3'],
                correct: 1,
                why: '`range(3)` startet bei `0` und hört *vor* `3` auf → `0, 1, 2`.',
              },
            },
          ],
          example: {
            problem: 'Zähle, wie viele Werte in `liste` mindestens 10 sind.',
            steps: ['`treffer = 0` vor der Schleife setzen', 'Mit `for x in liste:` jeden Wert prüfen', 'Bei `x >= 10` um 1 erhöhen'],
            code: 'def zaehlen(liste):\n    treffer = 0\n    for x in liste:\n        if x >= 10:\n            treffer += 1\n    return treffer',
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
          ],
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
          type: 'cloze',
          prompt: 'Ergänze die fehlenden Begriffe.',
          text: 'ergebnis = []\nfor x in werte:\n    if x > 0:\n        ergebnis.{{1}}(x)\nanzahl = {{2}}(ergebnis)',
          gaps: [['append'], ['len']],
          distractors: ['push', 'size'],
          hints: ['In Python hängt man Elemente mit append an und misst die Länge mit len.'],
        },
      ],
    }),
  };

  return {
    id: 'starter-python',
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
      approach: 'In 4 interaktiven Lektionen lernst du direkt im Browser echten Python-Code schreiben, verzweigen und Listen auswerten – mit Sofort-Tests ohne API-Key.',
      duration: 'ca. 35 Minuten',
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

// =====================================================================
// 2. Digitaltechnik & Logikgatter (mit Logik-Labor!)
// =====================================================================
function buildLogicSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sl-st1',
    name: 'Stufe 1: Binärsystem & Grundgatter',
    goal: 'Aus 0 und 1 werden logische Entscheidungen mit AND, OR, NOT und XOR.',
    sheet: `# Digitaltechnik Stufe 1 – Spickzettel

- **Binärstellen (8 Bit):** \`128 | 64 | 32 | 16 | 8 | 4 | 2 | 1\`
- **AND:** 1 nur wenn **alle** Eingänge 1 sind
- **OR:** 1 wenn **mindestens ein** Eingang 1 ist
- **NOT:** Kehrt 0 ↔ 1 um
- **XOR:** 1 genau dann, wenn A und B **unterschiedlich** sind (Herzstück des Addierers!)`,
    lessons: [
      {
        id: 'sl-l1',
        title: 'Binärzahlen & Stellenwerte',
        goal: 'Binärzahlen sicher ins Dezimalsystem umrechnen und umgekehrt.',
        set: makeSet('sl-l1-set', now, {
          kind: 'java',
          topic: 'Das Binärsystem',
          intro: 'Computer kennen keine Ziffern 2–9 — nur Strom an (1) oder Strom aus (0).',
          style: 'classic',
          bites: [
            {
              title: 'Zweierpotenzen statt Zehnerpotenzen',
              text: 'Rechts steht die `1`, links daneben die `2`, dann `4`, `8`, `16`. Überall dort, wo eine `1` steht, addierst du den Stellenwert.',
              analogy: 'Wie Gewichte auf einer Balkenwaage: Du hast genau ein 8g-, ein 4g-, ein 2g- und ein 1g-Gewicht.',
              takeaway: '`1010` im Binärsystem = `8 + 0 + 2 + 0 = 10`.',
              check: {
                type: 'choice',
                q: 'Welche Dezimalzahl steckt hinter der Binärzahl `1101`?',
                options: ['11', '13', '14'],
                correct: 1,
                why: '`8 + 4 + 0 + 1 = 13`.',
              },
            },
          ],
          labs: [],
          tasks: [
            {
              type: 'calc',
              problem: 'Rechne die Binärzahl `10110` ins Dezimalsystem um.',
              answer: { type: 'number', value: '22', tolerance: 0 },
              hints: ['Die Stellenwerte von links nach rechts sind 16, 8, 4, 2, 1.'],
              steps: ['`1×16 + 0×8 + 1×4 + 1×2 + 0×1 = 16 + 4 + 2 = 22`'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Dezimalzahlen ihren 4-Bit-Binärwerten zu.',
              groups: ['Wert < 8 (MSB = 0)', 'Wert >= 8 (MSB = 1)'],
              items: [
                { text: '0101 (5)', group: 0 },
                { text: '1001 (9)', group: 1 },
                { text: '0111 (7)', group: 0 },
                { text: '1110 (14)', group: 1 },
              ],
              hints: ['Steht ganz links eine 1, ist mindestens die 8 enthalten.'],
            },
          ],
        }),
      },
      {
        id: 'sl-l2',
        title: 'Logikgatter im Schaltkreis testen',
        goal: 'AND, OR, NOT und XOR selbst verdrahten und beobachten.',
        set: makeSet('sl-l2-set', now, {
          kind: 'java',
          topic: 'Grundgatter AND, OR, NOT, XOR',
          intro: 'Teste direkt unten im Logik-Labor, wie Schalter und Gatter zusammenarbeiten.',
          style: 'classic',
          bites: [
            {
              title: 'Vier Bausteine für jede Logik',
              text: 'Mit **AND**, **OR** und **NOT** lässt sich jede denkbare logische Schaltung der Welt bauen. **XOR** ergänzt den „Entweder-Oder“-Vergleich.',
              takeaway: '`1 XOR 1 = 0` — genau das unterscheidet XOR von OR (`1 OR 1 = 1`).',
              check: {
                type: 'choice',
                q: 'Beide Eingänge stehen auf `1`. Welcher Ausgang ist `0`?',
                options: ['AND', 'OR', 'XOR'],
                correct: 2,
                why: 'XOR gibt nur `1` aus, wenn beide Eingänge verschieden sind!',
              },
            },
          ],
          labs: [{ type: 'logic', preset: 'and-or', mode: 'circuit', ask: 'Schalte A und B um und beobachte im Logik-Labor die Unterschiede zwischen AND und OR.' }],
          tasks: [
            {
              type: 'multi',
              prompt: 'Bei welchen Gattern ist der Ausgang `1`, wenn `A = 1` und `B = 0` gilt?',
              options: ['AND', 'OR', 'XOR', 'NOR'],
              correct: [1, 2],
              hints: ['Mindestens eins ist 1 (OR) und beide sind verschieden (XOR).'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die Gatter-Regeln.',
              text: 'Ein {{1}}-Gatter liefert nur 1, wenn beide Eingänge 1 sind. Ein {{2}}-Gatter kehrt 0 zu 1 um.',
              gaps: [['AND'], ['NOT']],
              distractors: ['XOR', 'OR'],
              hints: ['Englisch für UND bzw. NICHT.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sl-st1-test', now, {
      kind: 'java',
      topic: 'Stufentest: Binär & Grundgatter',
      intro: 'Prüfe dein Wissen zu Binärzahlen und Gattern.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Welchen Dezimalwert hat `1111` in Binär?',
          answer: { type: 'number', value: '15', tolerance: 0 },
          hints: ['8 + 4 + 2 + 1'],
          steps: ['8 + 4 + 2 + 1 = 15'],
        },
        {
          type: 'multi',
          prompt: 'Welches Gatter liefert `1`, wenn `A = 0` und `B = 0` sind?',
          options: ['NAND', 'NOR', 'XNOR', 'AND'],
          correct: [0, 1, 2],
          hints: ['NAND = not(0), NOR = not(0), XNOR = gleich!'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sl-st2',
    name: 'Stufe 2: Halbaddierer & CPU-Prinzip',
    goal: 'Wie aus Gattern ein Addierwerk entsteht und wie eine CPU Befehle abarbeitet.',
    sheet: `# Digitaltechnik Stufe 2 – Spickzettel

- **Halbaddierer:** \`S (Summe) = A XOR B\`, \`C (Übertrag) = A AND B\`
- **CPU-Zyklus (Von-Neumann):** \`FETCH\` (Befehl holen) → \`DECODE\` (entschlüsseln) → \`EXECUTE\` (ausführen)
- **Register:** \`PC\` (Program Counter = nächste Adresse), \`ACC\` (Akkumulator = Rechenwert), \`IR\` (aktueller Befehl)`,
    lessons: [
      {
        id: 'sl-l3',
        title: 'Halbaddierer: Rechnen mit 0 und 1',
        goal: 'Verstehen, wie XOR und AND zusammen binär addieren.',
        set: makeSet('sl-l3-set', now, {
          kind: 'java',
          topic: 'Der Halbaddierer',
          intro: 'Schau dir im Labor an, wie nur 2 Gatter zusammen `1 + 1 = 10` (Summe 0, Übertrag 1) berechnen!',
          style: 'classic',
          bites: [
            {
              title: 'Summe und Übertrag getrennt berechnen',
              text: 'Die Einerstelle einer Binäraddition verhält sich exakt wie **XOR** (`0+0=0`, `0+1=1`, `1+1=0`). Der Übertrag ins nächste Bit verhält sich exakt wie **AND** (`1+1 → Übertrag 1`).',
              takeaway: '`S = A XOR B` und `C = A AND B` ergeben zusammen den Halbaddierer.',
              check: {
                type: 'choice',
                q: 'Was zeigt ein Halbaddierer an `(S, C)`, wenn `A = 1` und `B = 1` sind?',
                options: ['S = 1, C = 0', 'S = 0, C = 1', 'S = 1, C = 1'],
                correct: 1,
                why: '`1 + 1 = 2`, also binär `10` → Summe `S = 0`, Übertrag `C = 1`.',
              },
            },
          ],
          labs: [{ type: 'logic', preset: 'half-adder', mode: 'circuit', ask: 'Teste alle 4 Schalterkombinationen für A und B am Halbaddierer und öffne die Wahrheitstabelle!' }],
          tasks: [
            {
              type: 'cloze',
              prompt: 'Benenne die beiden Gatter im Halbaddierer.',
              text: 'Die Summe S wird mit einem {{1}}-Gatter berechnet, der Übertrag C mit einem {{2}}-Gatter.',
              gaps: [['XOR'], ['AND']],
              distractors: ['NOT', 'OR'],
              hints: ['1 XOR 1 = 0, 1 AND 1 = 1.'],
            },
          ],
        }),
      },
      {
        id: 'sl-l4',
        title: 'So arbeitet eine CPU (Fetch-Decode-Execute)',
        goal: 'Den Arbeitstakt von Program Counter, Steuerwerk und ALU nachvollziehen.',
        set: makeSet('sl-l4-set', now, {
          kind: 'java',
          topic: 'CPU-Architektur Schritt für Schritt',
          intro: 'Starte unten im CPU-Simulator das erste Programm und verfolge jeden Takt von FETCH bis EXECUTE.',
          style: 'classic',
          bites: [
            {
              title: 'Der ewige Drei-Schritt-Takt',
              text: 'Jeder Prozessor wiederholt milliardenfach pro Sekunde drei Schritte: **1. FETCH** lädt den nächsten Befehl aus dem RAM (Adresse steht im `PC`), **2. DECODE** erkennt Operation und Adresse, **3. EXECUTE** lässt die ALU rechnen.',
              takeaway: '`PC` zeigt immer auf den nächsten Befehl; die `ALU` führt echte Berechnungen aus.',
              check: {
                type: 'choice',
                q: 'Welche CPU-Einheit führt Additionen und Vergleiche aus?',
                options: ['PC (Program Counter)', 'ALU (Rechenwerk)', 'IR (Befehlsregister)'],
                correct: 1,
                why: 'Die ALU (Arithmetic Logic Unit) ist das Rechenwerk der CPU.',
              },
            },
          ],
          labs: [{ type: 'logic', mode: 'cpu', ask: 'Führe im CPU-Simulator ein Programm schrittweise aus und beobachte PC, ACC und RAM.' }],
          tasks: [
            {
              type: 'order',
              prompt: 'Bringe den Von-Neumann-Befehlszyklus einer CPU in die richtige Reihenfolge.',
              items: ['FETCH (Befehl aus RAM laden)', 'DECODE (Befehl entschlüsseln)', 'EXECUTE (In ALU / RAM ausführen)'],
              hints: ['Holen → Verstehen → Ausführen.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sl-st2-test', now, {
      kind: 'java',
      topic: 'Stufentest: Addierer & CPU',
      intro: 'Zeige, dass du Halbaddierer und CPU-Zyklus sicher verstehst.',
      labs: [],
      tasks: [
        {
          type: 'multi',
          prompt: 'Welche Register bzw. Komponenten gehören direkt zur im Labor simulierten CPU?',
          options: ['Program Counter (PC)', 'Akkumulator (ACC)', 'ALU (Rechenwerk)', 'HTML-Parser'],
          correct: [0, 1, 2],
          hints: ['Nur echte CPU-Bestandteile auswählen.'],
        },
        {
          type: 'calc',
          problem: 'Wenn ein Halbaddierer `A = 1` und `B = 0` addiert, welchen Wert hat der Summen-Ausgang `S`?',
          answer: { type: 'number', value: '1', tolerance: 0 },
          hints: ['1 XOR 0 = ?'],
          steps: ['`S = 1 XOR 0 = 1`, `C = 0`'],
        },
      ],
    }),
  };

  return {
    id: 'starter-logic',
    topic: 'Digitaltechnik & Logik',
    title: 'Digitaltechnik & Logikgatter',
    domain: 'java',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Netzwerke & Internet-Grundlagen', why: 'Vom Bit-Signal hoch bis DNS & HTTPS', mini: true },
      { title: 'Python & Programmier-Grundlagen', why: 'Von Hardware-Logik zur ersten Hochsprache' },
    ],
    plan: {
      approach: 'Du rechnest binär, verdrahtest AND/OR/XOR-Gatter bis zum Halbaddierer direkt im eingebauten Logik-Labor und siehst danach in der Mini-CPU, wie ein Prozessor taktet.',
      duration: 'ca. 35 Minuten',
    },
    stages: [
      s1,
      {
        ...s2,
        challenge: {
          id: 'ch-logic-halfadder',
          tool: 'logic',
          title: 'Praxis-Mission: Halbaddierer-Schaltung prüfen',
          goal: 'Wähle für den Halbaddierer die passenden Gatter für SUM und CARRY und teste den Übertrag bei 1 + 1.',
          instructions: 'Prüfe direkt hier die komplette 4-zeilige Wahrheitstabelle automatisch.',
          linkTab: 'logic',
        },
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 3. Statistik & Wahrscheinlichkeit (mit Mathe-Laboren!)
// =====================================================================
function buildStatsSkill(now: number): Skill {
  const s1: Stage = {
    id: 'ss-st1',
    name: 'Stufe 1: Wahrscheinlichkeit & Bayes',
    goal: 'Zufallsexperimente berechnen und bedingte Wahrscheinlichkeiten sicher durchblicken.',
    sheet: `# Statistik Stufe 1 – Spickzettel

- **Laplace-Regel:** $P(A) = \\frac{\\text{günstige Ergebnisse}}{\\text{mögliche Ergebnisse}}$
- **Gegenereignis:** $P(\\bar{A}) = 1 - P(A)$
- **Pfadregeln (Baumdiagramm):** Entlang eines Pfades **multiplizieren**, mehrere passende Pfade **addieren**
- **Satz von Bayes:** Basisrate ($P(A)$) nie vergessen – selbst genaue Tests produzieren bei seltenen Ereignissen viele Fehlalarme!`,
    lessons: [
      {
        id: 'ss-l1',
        title: 'Laplace & Gesetz der großen Zahlen',
        goal: 'Wahrscheinlichkeiten sauber zählen und im Würfel-Labor überprüfen.',
        set: makeSet('ss-l1-set', now, {
          kind: 'math',
          topic: 'Wahrscheinlichkeit & Würfel-Experimente',
          intro: 'Experimentiere unten mit zwei Würfeln und vergleiche theoretische Werte mit deinen Würfen.',
          style: 'classic',
          bites: [
            {
              title: 'Günstige geteilt durch Mögliche',
              text: 'Haben alle Ergebnisse die gleiche Chance (fairer Würfel), gilt: **Anzahl günstiger Fälle / Anzahl aller möglichen Fälle**. Bei 2 Würfeln gibt es $6 \\cdot 6 = 36$ Kombinationen.',
              takeaway: 'Einzelne Würfe streuen wild — erst bei vielen Versuchen pendelt sich der Anteil beim wahren Wert ein.',
              check: {
                type: 'choice',
                q: 'Welche Augensumme erscheint beim Werfen mit **zwei** fairen Würfeln am häufigsten?',
                options: ['2', '7', '12'],
                correct: 1,
                why: 'Für die 7 gibt es 6 Kombinationen `(1+6, 2+5, 3+4, 4+3, 5+2, 6+1)`, für 2 und 12 jeweils nur eine.',
              },
            },
          ],
          labs: [{ type: 'dice', dice: 2, ask: 'Wirf im Labor 100× zwei Würfel und schau auf die Verteilung der Augensummen.' }],
          tasks: [
            {
              type: 'calc',
              problem: 'Wie groß ist die Wahrscheinlichkeit (als Bruch oder Dezimalzahl), mit zwei fairen Würfeln einen Pasch (zwei gleiche Zahlen) zu werfen?',
              answer: { type: 'fraction', value: '1/6', tolerance: 0.002 },
              hints: ['Es gibt 6 Pasch-Paare (1-1 bis 6-6) von insgesamt 36 Kombinationen.'],
              steps: ['6 günstige Paare / 36 mögliche = 6/36 = 1/6 ≈ 0,167.'],
            },
            {
              type: 'calc',
              problem: 'Die Chance auf Regen heute liegt bei 0,35. Wie groß ist die Wahrscheinlichkeit für *keinen* Regen?',
              answer: { type: 'number', value: '0.65', tolerance: 0.001 },
              hints: ['Nutze das Gegenereignis: `1 - P(A)`.'],
              steps: ['1 - 0,35 = 0,65'],
            },
          ],
        }),
      },
      {
        id: 'ss-l2',
        title: 'Baumdiagramm & Satz von Bayes',
        goal: 'Bedingte Wahrscheinlichkeiten und Test-Trefferquoten intuitiv berechnen.',
        set: makeSet('ss-l2-set', now, {
          kind: 'math',
          topic: 'Baumdiagramme & Medizin-Tests (Bayes)',
          intro: 'Warum ein „zu 99 % genauer“ Test trotzdem oft falsch liegt — probiere es im Bayes-Labor aus!',
          style: 'classic',
          bites: [
            {
              title: 'Die Basisraten-Falle',
              text: 'Ist eine Krankheit sehr selten (z. B. 1 % in der Bevölkerung), überwiegen bei einem Massentest selbst bei 95 % Spezifität die **Falsch-Positiven** der 99 % Gesunden.',
              takeaway: 'Vergleiche immer echte Treffer (`Krank & Positiv`) mit *allen* Positiven im Baumdiagramm.',
              check: {
                type: 'tf',
                statement: 'Die Pfadwahrscheinlichkeit entlang von zwei Ästen berechnet man durch Addieren.',
                answer: false,
                why: 'Entlang eines Pfades wird **multipliziert**; erst verschiedene Zielpfade werden addiert.',
              },
            },
          ],
          labs: [
            { type: 'tree', pA: 0.3, pBA: 0.8, pBnA: 0.2, a: 'Gelernt', b: 'Bestanden', ask: 'Verändere die Äste im Baumdiagramm und lies P(B) ab.' },
            { type: 'bayes', prevalence: 0.02, sensitivity: 0.95, specificity: 0.92, ask: 'Senke die Basisrate (Prävalenz) auf 1 % und prüfe, wie stark die echte Trefferchance sinkt!' },
          ],
          tasks: [
            {
              type: 'calc',
              problem: 'In einem Baumdiagramm gilt $P(A) = 0{,}4$ und $P(B \\mid A) = 0{,}5$. Wie groß ist $P(A \\cap B)$?',
              answer: { type: 'number', value: '0.2', tolerance: 0.001 },
              hints: ['Multipliziere die beiden Werte entlang des Pfades.'],
              steps: ['0,4 · 0,5 = 0,2'],
            },
          ],
        }),
      },
    ],
    test: makeSet('ss-st1-test', now, {
      kind: 'math',
      topic: 'Stufentest: Wahrscheinlichkeit & Bayes',
      intro: 'Teste Pfadregeln und Gegenereignisse.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Zwei faire Münzen werden geworfen. Mit welcher Wahrscheinlichkeit fällt mindestens einmal „Kopf“?',
          answer: { type: 'fraction', value: '3/4', tolerance: 0.002 },
          hints: ['Gegenereignis ist zweimal „Zahl“ (1/2 · 1/2 = 1/4).'],
          steps: ['1 - (1/2 · 1/2) = 1 - 1/4 = 3/4 = 0,75'],
        },
        {
          type: 'classify',
          prompt: 'Ordne die Rechenschritte den beiden Pfadregeln zu.',
          groups: ['1. Pfadregel (Multiplizieren)', '2. Pfadregel (Addieren)'],
          items: [
            { text: 'Wahrscheinlichkeit eines einzelnen Ast-Verlaufs berechnen', group: 0 },
            { text: 'Mehrere günstige End-Pfade zusammenzählen', group: 1 },
            { text: 'Dreimal hintereinander „6“ würfeln: (1/6)³', group: 0 },
          ],
          hints: ['Längs = mal, quer = plus.'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'ss-st2',
    name: 'Stufe 2: Verteilungen verstehen',
    goal: 'Binomial- und Normalverteilung an konkreten Beispielen anwenden.',
    sheet: `# Statistik Stufe 2 – Spickzettel

- **Binomialverteilung $B(n, p)$:** $n$ unabhängige Versuche mit gleicher Trefferchance $p$; Erwartungswert $\\mu = n \\cdot p$
- **Normalverteilung (Glockenkurve):** Symmetrisch um Mittelwert $\\mu$, Breite durch Standardabweichung $\\sigma$
- **68-95-99,7-Regel:** Ca. **68 %** der Werte liegen im Bereich $[\\mu - \\sigma,\\; \\mu + \\sigma]$, ca. **95 %** innerhalb $\\pm 2\\sigma$`,
    lessons: [
      {
        id: 'ss-l3',
        title: 'Binomialverteilung B(n, p)',
        goal: 'Trefferanzahlen in Serien vorhersagen und den Erwartungswert berechnen.',
        set: makeSet('ss-l3-set', now, {
          kind: 'math',
          topic: 'Binomialverteilung & Erwartungswert',
          intro: 'Wann darf man mit $B(n, p)$ rechnen? Probiere $n$ und $p$ im Labor direkt aus.',
          style: 'classic',
          bites: [
            {
              title: 'Bernoulli-Kette: Nur Ja oder Nein',
              text: 'Immer wenn ein Versuch genau 2 Ausgänge hat (Treffer/Niete), $n$-mal unabhängig wiederholt wird und $p$ gleich bleibt, gilt $\\mu = n \\cdot p$.',
              takeaway: 'Erwartungswert einer Binomialverteilung: einfach $\\mu = n \\cdot p$.',
              check: {
                type: 'choice',
                q: 'Du rätst bei 20 Multiple-Choice-Fragen mit je 4 Antworten ($p = 0{,}25$). Wie viele Treffer erwartest du im Schnitt?',
                options: ['4', '5', '10'],
                correct: 1,
                why: '`20 · 0,25 = 5` Treffer im Durchschnitt.',
              },
            },
          ],
          labs: [{ type: 'binomial', n: 12, p: 0.4, ask: 'Beobachte im Labor, wie sich der Schwerpunkt verschiebt, wenn du p auf 0,7 erhöhst.' }],
          tasks: [
            {
              type: 'calc',
              problem: 'Eine Basketballspielerin trifft mit $p = 0{,}8$ bei $n = 25$ Freiwürfen. Berechne die erwartete Trefferzahl $\\mu$.',
              answer: { type: 'number', value: '20', tolerance: 0 },
              hints: ['Rechne `n * p`.'],
              steps: ['`25 · 0,8 = 20`'],
            },
          ],
        }),
      },
      {
        id: 'ss-l4',
        title: 'Normalverteilung & 68-95-Regel',
        goal: 'Die Glockenkurve und Standardabweichungen im Alltag interpretieren.',
        set: makeSet('ss-l4-set', now, {
          kind: 'math',
          topic: 'Glockenkurve & Streuung',
          intro: 'Körpergrößen, IQ-Werte oder Messfehler folgen oft der berühmten Gauß-Kurve.',
          style: 'classic',
          bites: [
            {
              title: 'Was sagt $\\sigma$ (Sigma) aus?',
              text: 'Der Mittelwert $\\mu$ legt die Mitte der Kurve fest, die Standardabweichung $\\sigma$ ihre Breite: Im Bereich $[\\mu - \\sigma, \\mu + \\sigma]$ liegen etwa **68 %**, innerhalb $\\pm 2\\sigma$ bereits etwa **95 %** aller Daten.',
              takeaway: 'Kleines $\\sigma$ = steile Kurve (konzentrierte Werte); großes $\\sigma$ = flache Kurve (starke Streuung).',
              check: {
                type: 'estimate',
                q: 'Wie viel Prozent aller normalverteilten Werte liegen im Bereich $\\mu \\pm 1\\sigma$?',
                min: 0,
                max: 100,
                step: 1,
                unit: '%',
                answer: 68,
                tolerance: 3,
                why: 'Rund 68,3 % liegen innerhalb einer Standardabweichung rund um den Mittelwert.',
              },
            },
          ],
          labs: [{ type: 'normal', mu: 100, sigma: 15, a: 85, b: 115, ask: 'Verschiebe a und b im Normalverteilungs-Labor auf ±2σ (70 bis 130) und lies den Flächenanteil ab.' }],
          tasks: [
            {
              type: 'multi',
              prompt: 'Was gilt für eine symmetrische Normalverteilung mit $\\mu = 100$ und $\\sigma = 10$?',
              options: ['Genau 50 % der Werte sind ≥ 100', 'Zwischen 90 und 110 liegen ca. 68 %', 'Fast alle Werte (ca. 95 %) liegen zwischen 80 und 120', 'Mittelwert ist immer doppelt so groß wie σ'],
              correct: [0, 1, 2],
              hints: ['Denke an Symmetrie und die 68-95-99,7-Regel.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('ss-st2-test', now, {
      kind: 'math',
      topic: 'Stufentest: Verteilungen',
      intro: 'Kombiniere Binomial- und Normalverteilung.',
      labs: [],
      tasks: [
        {
          type: 'calc',
          problem: 'Bei $n = 50$ Würfen mit einer leicht gezinkten Münze ($p = 0{,}6$) ist welcher Erwartungswert $\\mu$ zu erwarten?',
          answer: { type: 'number', value: '30', tolerance: 0 },
          hints: ['50 · 0,6'],
          steps: ['50 · 0,6 = 30'],
        },
        {
          type: 'cloze',
          prompt: 'Vervollständige die Merkregeln zu Verteilungen.',
          text: 'Bei einer Normalverteilung beschreibt {{1}} den Schwerpunkt und {{2}} die Streuung rund um die Mitte.',
          gaps: [['μ', 'Mittelwert'], ['σ', 'Standardabweichung']],
          distractors: ['n', 'Median'],
          hints: ['Griechische Buchstaben Mü und Sigma.'],
        },
      ],
    }),
  };

  return {
    id: 'starter-stats',
    topic: 'Statistik & Wahrscheinlichkeit',
    title: 'Statistik & Wahrscheinlichkeit',
    domain: 'math',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Börse & Finanzen verstehen', why: 'Streuung & Risiko direkt auf Depots anwenden' },
      { title: 'Lernpsychologie & Spaced Repetition', why: 'Wahrscheinlichkeit des Erinnerns verstehen', mini: true },
    ],
    plan: {
      approach: 'Mit eingebauten Würfel-, Baumdiagramm-, Bayes-, Binomial- und Normalverteilungs-Laboren begreifst du Wahrscheinlichkeit visuell statt über trockene Formeln.',
      duration: 'ca. 35 Minuten',
    },
    stages: [
      s1,
      {
        ...s2,
        challenge: {
          id: 'ch-math-binom',
          tool: 'math',
          title: 'Praxis-Mission: Binomialverteilung berechnen',
          goal: 'Bestimme für n = 20, p = 0,4 den Erwartungswert μ = n·p, Standardabweichung σ und 2σ-Obergrenze.',
          instructions: 'Deine Eingaben werden direkt mathematisch gegen n=20, p=0,4 geprüft.',
          linkTab: 'calc',
        },
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 4. Börse & Finanzen verstehen (verzahnt mit dem Trading-Simulator!)
// =====================================================================
function buildFinanceSkill(now: number): Skill {
  const s1: Stage = {
    id: 'sf-st1',
    name: 'Stufe 1: Aktien, ETFs & Preisbildung',
    goal: 'Unternehmensanteile, Indexfonds und den Spread im Orderbuch verstehen.',
    sheet: `# Börse Stufe 1 – Spickzettel

- **Aktie:** Anteil an *einem* Unternehmen (höheres Einzelrisiko)
- **ETF:** Bündelt hunderte Aktien in einem Index (z. B. MSCI World) → starke Risikostreuung
- **Bid / Ask:** \`Bid\` = höchstes Kaufgebot; \`Ask\` = günstigstes Verkaufsangebot
- **Spread:** Abstand zwischen Ask und Bid — bei liquiden ETFs & Standardwerten winzig`,
    lessons: [
      {
        id: 'sf-l1',
        title: 'Aktien vs. ETFs einfach erklärt',
        goal: 'Den Unterschied zwischen Einzelwerten und Indexfonds sicher beurteilen.',
        set: makeSet('sf-l1-set', now, {
          kind: 'general',
          topic: 'Aktien & ETFs',
          intro: 'Warum stecken viele Einsteiger 70–80 % in einen Welt-ETF statt alles in nur eine Firma?',
          style: 'classic',
          bites: [
            {
              title: 'Einzelnes Boot oder ganze Flotte?',
              text: 'Eine **Einzelaktie** kann sich verdreifachen – aber bei einer Krise auch stark abstürzen. Ein **Welt-ETF** (z. B. MSCI World) verteilt dein Geld automatisch auf über 1.400 Konzerne.',
              analogy: 'Wie ein Obstkorb aus 50 Sorten statt 10 kg nur einer empfindlichen Erdbeersorte.',
              takeaway: 'ETFs senken das Einzelunternehmensrisiko drastisch.',
              check: {
                type: 'choice',
                q: 'Was besitzt du, wenn du 1 Anteil eines S&P-500-ETF kaufst?',
                options: [
                  'Einen Kredit an die USA',
                  'Einen anteiligen Korb aus den 500 größten börsennotierten US-Firmen',
                  'Eine feste Zinsgarantie von 5 %',
                ],
                correct: 1,
                why: 'Ein Index-ETF investiert anteilig in die im Index enthaltenen Unternehmen.',
              },
            },
          ],
          labs: [],
          tasks: [
            {
              type: 'classify',
              prompt: 'Ordne die Merkmale richtig zu: Einzelaktie oder Welt-ETF?',
              groups: ['Einzelaktie', 'Welt-ETF'],
              items: [
                { text: 'Hohes Risiko bei Firmen-Skandal', group: 0 },
                { text: 'Automatische Streuung über Länder', group: 1 },
                { text: 'Kann den Markt extrem schlagen oder halbieren', group: 0 },
                { text: 'Solides „Core“-Fundament fürs Depot', group: 1 },
              ],
              hints: ['Breite Streuung = ETF.'],
            },
          ],
        }),
      },
      {
        id: 'sf-l2',
        title: 'Orderbuch, Bid, Ask & Spread',
        goal: 'Ausrechnen, was eine sofortige Market-Order durch den Spread kostet.',
        set: makeSet('sf-l2-set', now, {
          kind: 'general',
          topic: 'Preisbildung an der Börse',
          intro: 'Börsenkurse würfelt niemand aus — sie entstehen in Echtzeit aus offenen Kauf- und Verkaufsgeboten.',
          style: 'classic',
          bites: [
            {
              title: 'Warum Kauf- und Verkaufskurs nie exakt gleich sind',
              text: 'Der höchste Käuferpreis heißt **Bid** (Geld), der niedrigste Verkäuferpreis heißt **Ask** (Brief). Der Abstand `Ask − Bid` ist der **Spread**.',
              takeaway: 'Wer sofort (Market) kauft, zahlt den Ask-Kurs; wer sofort verkauft, bekommt den Bid-Kurs.',
              check: {
                type: 'tf',
                statement: 'Je mehr Menschen eine Aktie aktiv handeln (hohe Liquidität), desto kleiner ist normalerweise der Spread.',
                answer: true,
              },
            },
          ],
          labs: [],
          tasks: [
            {
              type: 'calc',
              problem: 'Der Bid-Kurs steht bei `99,80 CHF`, der Ask-Kurs bei `100,10 CHF`. Wie groß ist der Spread in CHF?',
              answer: { type: 'number', value: '0.3', tolerance: 0.01 },
              hints: ['Spread = Ask minus Bid.'],
              steps: ['100,10 - 99,80 = 0,30 CHF'],
            },
            {
              type: 'cloze',
              prompt: 'Ordne die Börsenbegriffe korrekt ein.',
              text: 'Im Orderbuch bieten Käufer den {{1}}-Kurs, während Verkäufer den {{2}}-Kurs verlangen.',
              gaps: [['Bid'], ['Ask']],
              distractors: ['Stop', 'Spread'],
              hints: ['B wie Bieten (Bid), A wie Anbieten/Ask.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sf-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest: Aktien, ETFs & Spread',
      intro: 'Kurzer Check der Börsengrundlagen.',
      labs: [],
      tasks: [
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu ETFs & Börsenpreisen treffen zu?',
          options: ['Ein ETF streut Kapital auf viele Firmen', 'Der Spread ist Ask minus Bid', 'Market-Orders garantieren immer den gestrigen Schlusskurs', 'Aktienkurse entstehen durch Angebot und Nachfrage'],
          correct: [0, 1, 3],
          hints: ['Market-Orders nutzen den aktuellen Kurs ohne Preisgarantie.'],
        },
      ],
    }),
  };

  const s2: Stage = {
    id: 'sf-st2',
    name: 'Stufe 2: Ordertypen & Risiko-Kontrolle',
    goal: 'Limit und Stop-Loss gezielt einsetzen und im Crash ruhig bleiben.',
    sheet: `# Börse Stufe 2 – Spickzettel

- **Limit-Kauf:** „Kaufe erst, wenn der Kurs ≤ meinem Wunschpreis ist“
- **Stop-Loss:** „Verkaufe automatisch zur Absicherung, falls der Kurs ≤ Marke fällt“
- **Klumpenrisiko vermeiden:** Keine einzelne Position zu groß werden lassen; Branchen mischen`,
    lessons: [
      {
        id: 'sf-l3',
        title: 'Market, Limit & Stop-Loss im Alltag',
        goal: 'In konkreten Marktsituationen den passenden Ordertyp wählen.',
        set: makeSet('sf-l3-set', now, {
          kind: 'general',
          topic: 'Ordertypen meistern',
          intro: 'Probiere deine Entscheidung im Szenario aus und teste es danach direkt im Merkora Börsen-Simulator!',
          style: 'classic',
          bites: [
            {
              title: 'Drei Befehle, drei Zwecke',
              text: '**Market** = sofort rein/raus. **Limit** = Disziplin beim Preis. **Stop-Loss** = automatischer Sicherheitsgurt nach unten.',
              takeaway: 'Ein Stop-Loss schützt vor bösen Überraschungen, wenn man gerade nicht auf den Chart schaut.',
              check: {
                type: 'choice',
                q: 'Du besitzt Aktien bei `120 €` (+20 % Gewinn) und willst mindestens bei `108 €` automatisch verkaufen, falls sie abstürzen. Was setzt du?',
                options: ['Limit-Kauf @ 108 €', 'Stop-Loss Verkauf @ 108 €', 'Market-Kauf'],
                correct: 1,
                why: 'Ein Stop-Loss löst eine Verkaufsorder aus, sobald der Kurs unter `108 €` rutscht.',
              },
            },
          ],
          labs: [],
          tasks: [
            {
              type: 'scenario',
              prompt: 'Quartalszahlen stehen heute Abend an — die Aktie könnte ±12 % springen. Wie reagierst du klug?',
              start: 'start',
              nodes: [
                {
                  id: 'start',
                  text: 'Die Tech-Aktie steht bei 200 USD. Nach Börsenschluss kommen wichtige Zahlen. Du überlegst deinen Einstieg.',
                  choices: [
                    { text: 'Ich setze eine Limit-Kauf-Order deutlich tiefer (182 USD) für den Fall eines kurzen Rücksetzers.', next: 'end_ok', score: 3, feedback: 'Sehr diszipliniert! So jagst du keinem Spike hinterher.' },
                    { text: 'Ich stecke 100 % meines Bargelds per Market-Order sofort rein, egal zu welchem Preis.', next: 'end_bad', score: 0, feedback: 'Hohes Klumpenrisiko genau vor ungewissen Zahlen!' },
                  ],
                },
                { id: 'end_ok', text: 'Gute Risiko-Disziplin! Im Merkora Börsen-Simulator kannst du genau solche Limit-Orders testen.', choices: [] },
                { id: 'end_bad', text: 'FOMO-Falle! Bei heftigen News verliert man ohne Preisgrenze schnell unnötig Geld.', choices: [] },
              ],
              hints: ['Wähle diszipliniertes Risikomanagement.'],
            },
          ],
        }),
      },
      {
        id: 'sf-l4',
        title: 'Zinseszins, Diversifikation & Psychologie',
        goal: 'Warum Zeit im Markt und ruhige Nerven langfristig schlagen.',
        set: makeSet('sf-l4-set', now, {
          kind: 'general',
          topic: 'Zinseszins & Börsenpsychologie',
          intro: 'Auch Profis schlagen selten den Index — aber Disziplin schlägt fast immer Impulsivität.',
          style: 'classic',
          bites: [
            {
              title: 'Der Schneeball-Effekt (Zinseszins)',
              text: 'Rendite auf frühere Gewinne sorgt dafür, dass Kapital langfristig exponentiell wächst statt nur linear.',
              takeaway: 'FOMO (Gier nach steilen Anstiegen) und Panikverkauf im Tief kosten am meisten Rendite.',
              check: {
                type: 'tf',
                statement: 'Wenn man nach -30 % Crash panisch verkauft und die Erholung verpasst, zementiert man Buchverluste zu echten Verlusten.',
                answer: true,
              },
            },
          ],
          labs: [],
          tasks: [
            {
              type: 'calc',
              problem: 'Du startest mit `10.000 CHF` und machst 2 Jahre lang jeweils `10 %` Gewinn pro Jahr (mit Zinseszins). Wie hoch ist dein Depot nach 2 Jahren?',
              answer: { type: 'number', value: '12100', tolerance: 1 },
              hints: ['Jahr 1: 11.000 CHF. Im 2. Jahr gibt es 10 % auf 11.000 CHF!'],
              steps: ['10.000 · 1,1 · 1,1 = 12.100 CHF'],
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte für einen besonnenen Trade-Ablauf in die richtige Reihenfolge.',
              items: ['Anlageidee & Branche prüfen', 'Positionsgröße (z. B. max. 15 %) festlegen', 'Einstieg & Stop-Loss bestimmen', 'Kurzen Grund im Trade-Journal notieren'],
              hints: ['Erst Analyse & Risiko, am Ende Ausführung & Journal.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('sf-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest: Ordertypen & Psychologie',
      intro: 'Abschluss-Check für dein virtuelles Depot.',
      labs: [],
      tasks: [
        {
          type: 'multi',
          prompt: 'Welche Maßnahmen schützen dein Depot vor unnötigen Verlusten?',
          options: ['Streuung über mehrere Branchen & ETFs', 'Stop-Loss vorab definieren', 'Trade-Begründung vor dem Klick notieren', 'Bei -15 % sofort alles in eine einzige Krypto-Münze umschichten'],
          correct: [0, 1, 2],
          hints: ['Streuung, Plan und Stop-Loss statt Panik.'],
        },
      ],
    }),
  };

  return {
    id: 'starter-finance',
    topic: 'Börse & Finanzen',
    title: 'Börse & Finanzen verstehen',
    domain: 'general',
    levels: LEVELS_STD,
    targetLevel: 1,
    level: 'Starter (ohne KI)',
    status: 'active',
    nextIdeas: [
      { title: 'Statistik & Wahrscheinlichkeit', why: 'Streuung & Erwartungswert mathematisch meistern' },
      { title: 'Lernpsychologie & Spaced Repetition', why: 'Entscheidungen und Wissen langfristig festigen', mini: true },
    ],
    plan: {
      approach: 'Perfekte Begleitung zum Merkora Börsen-Simulator: Du lernst Aktien, ETFs, Spread, Limit/Stop-Loss und Börsenpsychologie an klaren Rechen- und Praxisbeispielen.',
      duration: 'ca. 30 Minuten',
    },
    stages: [
      s1,
      {
        ...s2,
        challenge: {
          id: 'ch-finance-diversify',
          tool: 'trading',
          title: 'Praxis-Mission: Crash-Resilienz (-25 % Stresstest)',
          goal: 'Stelle ein Depot aus mind. 3 Werten (inkl. ETF) zusammen und sichere einen Titel per Stop-Loss gegen einen −25 %-Crash.',
          instructions: 'Die Handels-Engine prüft Diversifikation und Stop-Loss-Auslösung automatisch im Crash-Test.',
          linkTab: 'trading',
        },
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

// =====================================================================
// 5–7. Offline Mini-Starter-Skills (je 3 knackige Lektionen, ohne Key!)
// =====================================================================
function buildSqlMini(now: number): Skill {
  const SCHEMA =
    'CREATE TABLE kurse (id INTEGER PRIMARY KEY, name TEXT, fach TEXT, ects INTEGER); ' +
    "INSERT INTO kurse VALUES (1,'Analysis I','Mathe',8),(2,'Algorithmen','Informatik',6),(3,'BWL Grundlagen','Wirtschaft',4),(4,'Datenbanken','Informatik',6);";
  return {
    id: 'mini-sql',
    topic: 'SQL in 15 Minuten',
    title: 'SQL in 15 Minuten',
    domain: 'java',
    levels: ['Mini-Skill'],
    targetLevel: 0,
    level: 'Mini-Starter (ohne KI)',
    mini: true,
    status: 'active',
    plan: { approach: 'Drei sofort ausführbare SQLite-Abfragen direkt im Browser: Filtern, Sortieren und Gruppieren.' },
    stages: [
      {
        id: 'msql-st1',
        name: 'SQL-Praxis in 3 Schritten',
        goal: 'Tabellen gezielt abfragen, filtern und auswerten.',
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
              bites: [
                {
                  title: 'Tabellen wie Excel-Blätter mit Bauplan',
                  text: 'Eine relationale Datenbank speichert Daten in **Tabellen** (z. B. `kurse`): Jede **Spalte** ist eine Eigenschaft (`name`, `fach`, `ects`), jede **Zeile** ein Datensatz. Mit `SELECT` wählst du die Spalten, mit `FROM` die Tabelle.',
                  analogy: 'Wie ein Filter auf einer großen Excel-Liste: Du blendest erst die unwichtigen Spalten aus und pickst dann genau die passenden Zeilen heraus.',
                  takeaway: '`SELECT *` holt alle Spalten — besser explizit die gewünschten Spalten nennen.',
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
                  title: 'Informatik-Kurse finden',
                  task: 'Wähle `name` und `ects` aus `kurse` für alle Kurse mit `ects >= 6`.',
                  starter: 'SELECT name, ects FROM kurse\n-- WHERE ...\n',
                  schema: SCHEMA,
                  tests: [],
                  hints: ['Ergänze `WHERE ects >= 6`.'],
                  solution: 'SELECT name, ects FROM kurse WHERE ects >= 6;',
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
              labs: [],
              tasks: [
                {
                  type: 'code',
                  lang: 'sql',
                  title: 'Die 2 größten Kurse',
                  task: 'Wähle `name` aus `kurse`, sortiert nach `ects` absteigend (`DESC`), maximal `2` Zeilen.',
                  starter: 'SELECT name FROM kurse\nORDER BY ects DESC\nLIMIT 2;',
                  schema: SCHEMA,
                  tests: [],
                  hints: ['Achte auf `ORDER BY ects DESC LIMIT 2`.'],
                  solution: 'SELECT name FROM kurse ORDER BY ects DESC LIMIT 2;',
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
                  text: 'Willst du *pro Fach* zählen oder summieren, teilt `GROUP BY fach` die Tabelle zuerst in kleine Töpfe (Mathe, Informatik, Wirtschaft) und wendet `COUNT(*)` danach auf jeden Topf einzeln an.',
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
                  type: 'cloze',
                  prompt: 'Ergänze die SQL-Klauseln in der Standard-Reihenfolge.',
                  text: 'SELECT fach, {{1}}(*) FROM kurse WHERE ects >= 4 {{2}} BY fach;',
                  gaps: [['COUNT'], ['GROUP']],
                  distractors: ['SUM', 'ORDER'],
                  hints: ['COUNT zählt Zeilen, GROUP bildet Gruppen.'],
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

function buildLearningMini(now: number): Skill {
  return {
    id: 'mini-learning',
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
              style: 'classic',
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
                  title: 'Der Testing-Effekt: Anstrengung baut den Speicherpfad',
                  text: 'Sobald du den Deckel zuklappst und versuchst, die Antwort selbst aus dem Gedächtnis zu holen (**Active Recall**), feuern genau die neuronalen Pfade, die später in der Klausur gefragt sind. Selbst ein fehlgeschlagener Abrufversuch bereitet das Gehirn viel besser aufs Nachlesen vor als passives Lesen.',
                  analogy: 'Muskeln wachsen beim Stemmen des Gewichts, nicht beim Zuschauen — im Gedächtnis zählt der Abrufversuch.',
                  takeaway: 'Erst selbst abrufen oder hinschreiben, **danach** kurz prüfen und korrigieren.',
                  check: {
                    type: 'tf',
                    statement: 'Ein kurzer Selbsttest ohne Nachschauen festigt Wissen auch dann, wenn man beim ersten Versuch noch Lücken hat.',
                    answer: true,
                    why: 'Richtig! Durch den Abrufversuch erkennt das Gehirn die Lücke und speichert die anschließende Korrektur deutlich tiefer.',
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
                  title: 'Wünschenswerte Schwierigkeit: Der magische Zeitpunkt',
                  text: 'Wiederholst du schon nach 5 Minuten, ist es zu leicht — kaum Lerneffekt. Wartest du bis zum **genauen Moment kurz vorm Vergessen**, braucht dein Gehirn leichte Anstrengung beim Abruf: Die Erinnerung wird neu verankert und hält beim nächsten Mal **doppelt bis dreimal so lange** (z. B. 1 T. → 3 T. → 10 T. → 1 Mon.).',
                  takeaway: 'Leichte Mühe beim Abrufen („Desirable Difficulty“) ist kein Fehler, sondern das Signal für echtes Lernen.',
                  check: {
                    type: 'choice',
                    q: 'Wann bringt eine Wiederholung pro investierter Minute den größten Gewinn?',
                    options: [
                      'Sofort 3× direkt hintereinander, solange man die Antwort noch wörtlich im Kopf hat',
                      'Kurz bevor man die Information sonst vergessen hätte',
                      'Erst nach Monaten, wenn man komplett neu anfangen muss',
                    ],
                    correct: 1,
                    why: 'Genau vor dem Vergessen ist der Abruf gerade noch möglich, aber anspruchsvoll — das maximiert das neue Intervall.',
                  },
                },
                {
                  title: 'Wie FSRS in Merkora dein Gedächtnis modelliert',
                  text: 'Moderne Algorithmen wie **FSRS** (Free Spaced Repetition Scheduler) merken sich für jede Karte zwei Werte: wie **schwierig** sie für dich ist und wie **stabil** sie gerade sitzt. Auf *Einfach* springt das Intervall stark nach vorn, auf *Nochmal* kommt die Karte kurzfristig zurück — während der Prüfungsmodus zusätzlich aufs Zieldatum hinarbeitet.',
                  pitfall: 'Bewusst ehrlich bewerten (*Nochmal* statt schönreden *Gut*), sonst rechnet der Algorithmus mit falschen Intervallen.',
                  takeaway: 'Spaced Repetition reduziert deine Gesamtlernzeit drastisch, weil leichte Karten kaum noch auftauchen.',
                  check: {
                    type: 'tf',
                    statement: 'Bei FSRS wachsen die Abstände einer sicher gewussten Karte automatisch immer weiter an.',
                    answer: true,
                    why: 'Stimmt! Mit jeder erfolgreichen Wiederholung steigt die Gedächtnis-Stabilität.',
                  },
                },
              ],
              example: {
                problem: 'Wie sich 6 Wiederholungen über 4 Wochen clever aufbauen lassen.',
                steps: [
                  'Tag 1: Neu lernen + erste kurze Festigung (10 Min.).',
                  'Tag 2 & Tag 5: Frühe Abrufe flachen die steile Vergessenskurve ab.',
                  'Tag 12 & Tag 26: Die Erinnerung sitzt schon stabiler — die Lücken dazwischen werden größer, der Zeitaufwand pro Karte sinkt.',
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
                  text: 'Wer 20× denselben Aufgabentyp (AAA BBB CCC) rechnet, arbeitet irgendwann wie auf Autopilot. Beim **Interleaving** mischst du verwandte Typen (ABC BCA CAB): Du übst nicht nur die Rechnung, sondern auch das wichtigste Prüfungsskill — **erkennen, welche Methode überhaupt gebraucht wird**.',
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
                  text: 'Jeder kurze Blick aufs Handy („nur 10 Sekunden WhatsApp“) hinterlässt sogenannte **Attention Residue**: Ein Teil deiner Aufmerksamkeit klebt noch Minuten später am Thema zuvor. Darum wirken **klare 25–45-Minuten-Fokusblöcke** (z. B. mit Merkoras Fokus-Timer) mit anschließender kurzer bildschirmfreier Pause so stark.',
                  takeaway: 'Handy in der Lernphase aus dem Blickfeld — in der Pause dafür bewusst entspannen.',
                  check: {
                    type: 'tf',
                    statement: 'Kurzes Nachrichten-Checken alle paar Minuten kostet deutlich mehr kognitive Leistung als nur die reine Tippzeit.',
                    answer: true,
                    why: 'Genau — jeder Kontextwechsel hinterlässt „Aufmerksamkeits-Reste“ (Attention Residue).',
                  },
                },
              ],
              example: {
                problem: 'Mathe- oder Programmierübungen für eine gemischte Klausur trainieren.',
                steps: [
                  'Handy stumm und in die Tasche legen, 25-Min.-Timer starten.',
                  'Statt 10× Typ A hintereinander: je 2–3 gemischte Aufgaben aus alten Übungsblättern (15 Min.-Mix) lösen.',
                  'In 5 Min. Pause kurz bewegen oder Wasser trinken statt Social Media, danach im zweiten Block Fehler gezielt nachbereiten.',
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

function buildNetworkMini(now: number): Skill {
  return {
    id: 'mini-network',
    topic: 'Netzwerke & Internet-Grundlagen',
    title: 'Wie das Internet funktioniert',
    domain: 'java',
    levels: ['Mini-Skill'],
    targetLevel: 0,
    level: 'Mini-Starter (ohne KI)',
    mini: true,
    status: 'active',
    plan: { approach: 'Drei kompakte Schritte von der Webadresse über DNS, TCP & TLS bis zur fertigen Website.' },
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
                  text: 'Computer finden sich im Netz nicht über Namen wie `merkora.app`, sondern über numerische **IP-Adressen**. Als allererstes fragt dein Browser deshalb einen **DNS-Server** (Domain Name System), welche IP zu diesem Namen gehört — meistens aus dem lokalen Cache oder vom Router.',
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
                  text: 'Sobald die IP feststeht, öffnen Client und Server eine verlässliche **TCP-Verbindung** („Hallo — Hallo gehört — Alles klar“, 3-Wege-Handshake). Bei **HTTPS** folgt direkt danach der **TLS-Handshake**: Das Server-Zertifikat wird geprüft und ein geheimer Sitzungsschlüssel ausgehandelt.',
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
                  text: 'Eine **IP-Adresse** identifiziert ein Gerät (bzw. Netz-Interface) im Netzwerk — z. B. `192.168.1.42` (IPv4, 32 Bit) oder `2001:db8::1` (IPv6, 128 Bit). Im privaten WLAN nutzt dein Router **NAT**, damit mehrere Geräte über eine einzige öffentliche IP ins Internet gehen können.',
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
                  text: 'Auf demselben Server laufen oft mehrere Dienste gleichzeitig (Webserver, Datenbank, SSH). Ein **Port** (Zahl `0–65535`) sorgt dafür, dass ein Paket genau bei der richtigen Anwendung landet: Standardmäßig nutzt HTTP Port `80`, HTTPS Port `443` und SSH Port `22`.',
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
              example: {
                problem: 'Warum kann dein lokaler Entwicklungsserver unter `http://localhost:5173` laufen, obwohl auf Port 80 nichts antwortet?',
                steps: [
                  '`localhost` (`127.0.0.1`) zeigt immer auf deinen eigenen Rechner (Loopback).',
                  '`:5173` adressiert gezielt den Prozess (Vite Dev-Server), der auf Port 5173 lauscht.',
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
                  text: 'Jede HTTP-Antwort beginnt mit einem 3-stelligen Statuscode. Schon die **erste Ziffer** verrät die Bedeutung: `2xx` = hat geklappt (`200 OK`, `201 Created`), `3xx` = woanders suchen (Weiterleitung), `4xx` = Fehler auf **Client-Seite**, `5xx` = Fehler auf **Server-Seite**.',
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

export const STARTER_SKILLS: StarterSkillMeta[] = [
  {
    id: 'starter-python',
    title: 'Python & Programmier-Grundlagen',
    domain: 'java',
    minutes: 'ca. 35 Min.',
    badge: 'Interaktiver Code',
    desc: 'Variablen, if/else, for-Schleifen & Listen – mit direkt ausführbarem Python im Browser.',
    highlights: ['2 Stufen · 4 Lektionen', 'Echte Code-Tests', 'Spickzettel inklusive'],
    build: (now = Date.now()) => buildPythonSkill(now),
  },
  {
    id: 'starter-logic',
    title: 'Digitaltechnik & Logikgatter',
    domain: 'java',
    minutes: 'ca. 35 Min.',
    badge: 'Logik-Labor',
    desc: 'Binärzahlen, AND/OR/XOR, Halbaddierer und wie eine CPU Befehle abarbeitet.',
    highlights: ['2 Stufen · 4 Lektionen', 'Eingebautes Logik-Labor', 'CPU-Zyklus live testen'],
    build: (now = Date.now()) => buildLogicSkill(now),
  },
  {
    id: 'starter-stats',
    title: 'Statistik & Wahrscheinlichkeit',
    domain: 'math',
    minutes: 'ca. 35 Min.',
    badge: 'Mathe-Labore',
    desc: 'Laplace, Baumdiagramm, Bayes, Binomial- & Normalverteilung mit interaktiven Laboren.',
    highlights: ['2 Stufen · 4 Lektionen', 'Würfel-, Bayes- & Gauß-Labor', 'Sofortige Rechenprüfung'],
    build: (now = Date.now()) => buildStatsSkill(now),
  },
  {
    id: 'starter-finance',
    title: 'Börse & Finanzen verstehen',
    domain: 'general',
    minutes: 'ca. 30 Min.',
    badge: 'Praxis & Szenario',
    desc: 'Aktien, ETFs, Orderbuch-Spread, Limit/Stop-Loss, Zinseszins und Börsenpsychologie.',
    highlights: ['2 Stufen · 4 Lektionen', 'Passend zum Börsen-Simulator', 'Fallstricke & Szenarien'],
    build: (now = Date.now()) => buildFinanceSkill(now),
  },
  {
    id: 'mini-sql',
    title: 'SQL in 15 Minuten',
    domain: 'java',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Mini-Starter',
    desc: 'SELECT, WHERE, ORDER BY & GROUP BY direkt auf einer echten Mini-Datenbank testen.',
    highlights: ['3 Lektionen', 'Echtes SQLite im Browser'],
    build: (now = Date.now()) => buildSqlMini(now),
  },
  {
    id: 'mini-learning',
    title: 'Lernpsychologie & Merktechnik',
    domain: 'general',
    mini: true,
    minutes: 'ca. 12 Min.',
    badge: 'Mini-Starter',
    desc: 'Active Recall, Vergessenskurve (FSRS) und clevere Lernblöcke kompakt verstanden.',
    highlights: ['3 Lektionen', 'Sofort anwendbar'],
    build: (now = Date.now()) => buildLearningMini(now),
  },
  {
    id: 'mini-network',
    title: 'Wie das Internet funktioniert',
    domain: 'java',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Mini-Starter',
    desc: 'DNS-Abfrage, IP, TCP/TLS und HTTP-Statuscodes in 3 kompakten Schritten.',
    highlights: ['3 Lektionen', 'Praxisnah & visuell'],
    build: (now = Date.now()) => buildNetworkMini(now),
  },
];

/**
 * Installs a curated offline starter skill (or reuses an existing copy so clicking twice never duplicates).
 * Pure helper; caller persists `res.skill` via `addSkill(res.skill)` if `!res.reused`.
 */
export function installStarterSkill(
  starterId: string,
  existingSkills: Skill[],
  opts?: { courseId?: string; now?: number },
): { id: string; skill?: Skill; reused: boolean } {
  const existing = existingSkills.find((s) => s.id === starterId);
  if (existing) return { id: existing.id, reused: true };
  const meta = STARTER_SKILLS.find((m) => m.id === starterId);
  if (!meta) throw new Error(`Unbekannter Starter-Skill: ${starterId}`);
  const built = meta.build(opts?.now ?? Date.now());
  const nextIdeas: NextIdea[] | undefined = built.nextIdeas;
  return {
    id: built.id,
    reused: false,
    skill: {
      ...built,
      ...(opts?.courseId ? { courseId: opts.courseId } : {}),
      ...(nextIdeas ? { nextIdeas } : {}),
    },
  };
}

/**
 * Upgrades already-installed starter/mini skills in-place when curated theory (`bites`, `example`, `sheet`)
 * was added later, while keeping all user progress, tasks, pins and linked course data untouched.
 * Returns `null` when nothing is missing (idempotent).
 */
export function hydrateStarterSkillContent(skill: Skill): Skill | null {
  const meta = STARTER_SKILLS.find((m) => m.id === skill.id);
  if (!meta) return null;
  const tpl = meta.build(skill.createdAt);
  let changed = false;

  const stages = skill.stages.map((st, si) => {
    const tplStage = tpl.stages.find((x) => x.id === st.id) ?? tpl.stages[si];
    if (!tplStage) return st;

    let stageChanged = false;
    let sheet = st.sheet;
    if (!sheet && tplStage.sheet) {
      sheet = tplStage.sheet;
      stageChanged = true;
    }
    let challenge = st.challenge;
    if (!challenge && tplStage.challenge) {
      challenge = tplStage.challenge;
      stageChanged = true;
    }

    const lessons = st.lessons.map((l, li) => {
      const tplLesson = tplStage.lessons.find((x) => x.id === l.id) ?? tplStage.lessons[li];
      if (!l.set || !tplLesson?.set) return l;

      let setChanged = false;
      const nextSet = { ...l.set };
      if ((!nextSet.bites || nextSet.bites.length === 0) && tplLesson.set.bites?.length) {
        nextSet.bites = tplLesson.set.bites;
        setChanged = true;
      }
      if (!nextSet.example && tplLesson.set.example) {
        nextSet.example = tplLesson.set.example;
        setChanged = true;
      }
      if (!nextSet.style && tplLesson.set.style) {
        nextSet.style = tplLesson.set.style;
        setChanged = true;
      }
      if (!setChanged) return l;
      stageChanged = true;
      return { ...l, set: nextSet };
    });

    if (!stageChanged) return st;
    changed = true;
    return { ...st, ...(sheet ? { sheet } : {}), ...(challenge ? { challenge } : {}), lessons };
  });

  if (!changed) return null;
  return { ...skill, stages };
}
