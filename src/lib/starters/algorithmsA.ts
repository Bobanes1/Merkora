/**
 * Flagship Offline Course: „Algorithmen, Datenstrukturen & Informatik-Fundament“ (`starter-algorithms`, domain `'java'`).
 * PART 1 (Stages 1–3 · 12 Deep Lessons · 3 Cheatsheets · 3 Handcrafted 5-Task Stage Tests · 3 Stage Projects).
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildAlgorithmsStagesA(now: number): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const binaryTreeDiagram: Diagram = {
    type: 'hierarchy',
    title: 'Beispiel-Binärbaum (Wurzel 10)',
    root: '10 (Wurzel)',
    children: [
      { label: '5 (links)', children: ['2 (Blatt)', '7 (Blatt)'] },
      { label: '15 (rechts)', children: ['12 (Blatt)', '20 (Blatt)'] },
    ],
  };

  /* ============================================================================
     STUFE 1: LAUFZEIT, BIG-O & GRUND-DATENSTRUKTUREN
     ============================================================================ */

  const s1: Stage = {
    id: 'salg-st1',
    name: 'Stufe 1: Laufzeit, Big-O & Grund-Datenstrukturen',
    goal: 'Algorithmen präzise über Korrektheit, Terminierung und Big-O-Wachstum bewerten, Best-/Average-/Worst-Case sowie amortisierte Kosten unterscheiden und Arrays, verkettete Listen, Stacks, Queues und Ringpuffer sicher einsetzen.',
    sheet: `# Algorithmen & Datenstrukturen Stufe 1 – Spickzettel

- **Was ist ein Algorithmus?** Eine **endliche, eindeutige** Schrittfolge zur Lösung eines Problems. Zwei Pflichtkriterien: **Terminierung** (hält für jede gültige Eingabe nach endlich vielen Schritten an) und **Korrektheit** (liefert stets das richtige Ergebnis).
- **Big-O-Notation ($O$):** Beschreibt das **asymptotische Wachstum** der Schritte für große Eingaben $n$ — konstante Faktoren ($5n \\to O(n)$) und kleinere Terme ($n^2 + 100n \\to O(n^2)$) fallen weg.
  - $O(1)$ konstant (Array-Indexzugriff)
  - $O(\\log n)$ logarithmisch (Binäre Suche — pro Schritt halbiert sich der Suchraum)
  - $O(n)$ linear (einmaliges Durchlaufen einer Liste)
  - $O(n \\log n)$ linearithmisch (Merge Sort, Timsort)
  - $O(n^2)$ quadratisch (verschachtelte Schleife über alle Paare)
  - $O(2^n)$ exponentiell (naives Ausprobieren aller Teilmengen)
- **Fallunterscheidung & Speicher:** **Best-Case ($\\Omega$)** = günstigste Eingabe, **Average-Case** = typischer Durchschnitt, **Worst-Case ($O$)** = obere Garantie für die ungünstigste Eingabe. **In-Place** bedeutet $O(1)$ Zusatzspeicher.
- **Amortisierte Analyse:** Ein dynamisches Array verdoppelt bei voller Kapazität seine Größe (einzelner teurer $O(n)$-Kopiervorgang), doch verteilt über $n$ Einfügungen kostet jedes \`push\` im Schnitt nur **$O(1)$ amortisiert**.
- **Array vs. Verkettete Liste (Linked List):**
  - **Array:** Zusammenhängender Speicher → Indexzugriff \`arr[i]\` in **$O(1)$** (Adresse = Basis + $i \\cdot \\text{Elementgröße}$), extrem CPU-Cache-freundlich; Einfügen/Löschen am Anfang kostet **$O(n)$** (Verschieben).
  - **Linked List:** Knoten \`{ val, next }\` verstreut im Speicher → Einfügen/Löschen am Kopf in **$O(1)$** (nur Zeiger umhängen), aber Indexzugriff \`get(i)\` kostet **$O(n)$**.
- **Stack, Queue & Ringpuffer:**
  - **Stack (LIFO — Last In, First Out):** \`push\`, \`pop\`, \`peek\` in $O(1)$. Typisch für Undo/Redo, Klammerprüfung, Call-Stack.
  - **Queue (FIFO — First In, First Out):** \`enqueue\` hinten, \`dequeue\` vorn. Mit verketteter Liste oder **Ringpuffer** in $O(1)$!
  - **Ringpuffer (Circular Buffer):** Festes Array mit \`head\`/\`tail\` und Modulo-Umbruch \`(index + 1) % capacity\`.`,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'salg-l1',
        title: 'Was ist ein Algorithmus? Korrektheit, Terminierung & Big-O-Notation',
        goal: 'Algorithmen anhand von Korrektheit und Terminierung prüfen sowie Laufzeitklassen von O(1) bis O(n²) sicher vergleichen und berechnen.',
        set: makeSet('salg-l1-set', now, {
          kind: 'java',
          topic: 'Algorithmen, Terminierung & Big-O-Notation',
          intro: 'Warum läuft eine Suche in 1 Milliarde Einträgen in Millisekunden, während ein naiver Code dafür Stunden braucht? Willkommen bei der Big-O-Notation!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Performance-Rettung vor dem Produkt-Launch',
            role: 'Performance-Engineer',
            setting: 'Euer neues Shop-Portal lief im Test mit 100 Artikeln blitzschnell — doch beim Lasttest mit 100.000 Artikeln friert der Server komplett ein.',
            goal: 'Den quadratischen Flaschenhals mit Big-O-Wachstumsanalyse entlarven und Laufzeitklassen sicher abschätzen.',
          },
          glossary: [
            { term: 'Algorithmus', def: 'Eine präzise, endliche Schritt-für-Schritt-Vorschrift, die eine Eingabe eindeutig in eine Ausgabe überführt.' },
            { term: 'Terminierung', def: 'Die Garantie, dass ein Algorithmus für jede erlaubte Eingabe nach endlich vielen Schritten anhält und nicht in einer Endlosschleife hängt.' },
            { term: 'Big-O-Notation', def: 'Mathematische Schreibweise für die obere Wachstumsgrenze der Schrittzahl eines Algorithmus bei wachsender Eingabegröße n.' },
            { term: 'Dominanter Term', def: 'Der am schnellsten wachsende Summand einer Laufzeitformel (z. B. n² in 3n² + 50n + 20), der für große n allein das Verhalten prägt.' },
          ],
          hook: {
            title: 'Erst tippen: 10-mal so viele Nutzer — wie viel länger dauert O(n²)?',
            text: 'Eine Funktion vergleicht jeden Nutzer mit jedem anderen Nutzer (zwei verschachtelte Schleifen, also $O(n^2)$). Bei `n = 1.000` Nutzern dauert der Lauf genau **1 Sekunde**. Jetzt wächst eure App auf das **10-Fache** (`n = 10.000`). Wie lange dauert derselbe Code ungefähr?',
            analogy: 'Wenn ein Quadrat zehnmal so breit und zehnmal so hoch wird, wächst seine Fläche nicht um das 10-Fache, sondern um $10 \\times 10 = 100$.',
            check: {
              type: 'choice',
              q: 'Wie lange dauert ein $O(n^2)$-Algorithmus ungefähr, wenn sich die Eingabegröße `n` verzehnfacht?',
              options: ['Etwa 10 Sekunden', 'Etwa 100 Sekunden', 'Etwa 20 Sekunden'],
              correct: 1,
              why: 'Bei $O(n^2)$ vergrößert eine Verzehnfachung von $n$ die Schrittzahl um $10^2 = 100$ — aus 1 Sekunde werden 100 Sekunden!',
            },
          },
          bites: [
            {
              title: 'Korrektheit & Terminierung: Das Fundament jedes Algorithmus',
              text: 'Ein **Algorithmus** ist nicht irgendein Code-Schnipsel, sondern eine **eindeutige, ausführbare Vorschrift** mit klarer Eingabe und Ausgabe. Zwei Eigenschaften sind unverzichtbar: (1) **Terminierung**: Jeder Durchlauf muss nach endlich vielen Schritten enden (eine Schleife `while (n !== 0) { n -= 2; }` terminiert für ungerade Zahlen `n = 5` *nie*!). (2) **Korrektheit**: Für *alle* zulässigen Eingaben — inklusive Randfällen wie leerer Liste oder `n = 0` — kommt das richtige Ergebnis heraus.',
              analogy: 'Ein Kochrezept, das sagt „Rühre, bis die Suppe perfekt ist“, ist kein sauberer Algorithmus; ein Rezept mit klaren Bedingungen („Koche 12 Minuten bei 100 °C“) schon.',
              takeaway: 'Ein gültiger Algorithmus ist eindeutig, hält garantiert an (Terminierung) und liefert für jeden erlaubten Fall das richtige Ergebnis (Korrektheit).',
              pitfall: 'Ein Programm, das in 99 Testfällen stimmt, aber bei leerer Eingabe `[]` abstürzt oder endlos läuft, ist weder korrekt noch sicher terminierend.',
              check: {
                type: 'tf',
                statement: 'Die Schleife `while (x !== 0) { x = x - 2; }` terminiert für jede positive ganze Zahl `x > 0`.',
                answer: false,
                why: 'Falsch! Startet `x = 3`, läuft `x` durch `3 -> 1 -> -1 -> -3 -> ...` und trifft niemals `0` — eine klassische Endlosschleife.',
              },
            },
            {
              title: 'Warum Big-O keine Sekunden misst, sondern Wachstum',
              text: 'Auf einem Gaming-PC läuft Code schneller als auf einem alten Handy. Deshalb messen Informatiker:innen keine Sekunden, sondern zählen, wie die Anzahl der **Elementaroperationen** mit der Eingabegröße $n$ wächst. Dabei gilt die goldene Big-O-Kürzungsregel: **Konstante Faktoren und kleinere Terme fallen weg!** Aus $T(n) = 4n^2 + 30n + 120$ wird schlicht **$O(n^2)$**, weil für $n = 100.000$ der Term $4n^2$ ($4 \\cdot 10^{10}$) den Rest komplett erschlägt.',
              analogy: 'Wenn du ein Haus für 500.000 € kaufst, entscheidet nicht das 3-€-Eis auf dem Rückweg über den Preis — der größte Posten dominiert alles.',
              takeaway: 'In der Big-O-Notation zählt nur der am schnellsten wachsende Term ohne konstanten Vorfaktor: $7n + 500 \\in O(n)$.',
              contrast: {
                myth: 'Ein Algorithmus mit $5n$ Schritten ist $O(5n)$ und deutlich schlechter als ein $O(n^2)$-Algorithmus mit $0{,}5n^2$ Schritten.',
                reality: 'Beide linearen Varianten liegen in $O(n)$! Schon ab $n > 10$ überholt $0{,}5n^2$ die Funktion $5n$ gnadenlos — bei $n = 10.000$ braucht $5n$ nur 50.000 Schritte, $0{,}5n^2$ dagegen 50 Millionen.',
                why: 'Konstanten verschieben nur den Schnittpunkt, aber die Wachstumsklasse entscheidet, was bei großen Daten überhaupt noch machbar ist.',
              },
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welche Big-O-Klasse beschreibt die exakte Schrittzahl $T(n) = 12n + 3n^2 + 500$?',
                options: ['$O(n)$', '$O(n^2)$', '$O(3n^2)$'],
                correct: 1,
                why: 'Der dominante Term ist $3n^2$; nach Weglassen des konstanten Faktors `3` bleibt $O(n^2)$.',
              },
            },
            {
              title: 'Die großen Wachstumsklassen im direkten Vergleich',
              text: 'Merke dir die sechs wichtigsten Stufen vom Turbolader bis zur Notbremse: **$O(1)$** (konstant: ein direkter Array-Griff `arr[5]`), **$O(\\log n)$** (logarithmisch: bei 1 Million Einträgen reichen ca. 20 Halbierungen!), **$O(n)$** (linear: einmal die Liste durchgehen), **$O(n \\log n)$** (Standard guter Sortierverfahren), **$O(n^2)$** (verschachtelte Doppelschleife: bei $n = 10^6$ bereits $10^{12}$ Schritte!) und **$O(2^n)$** (exponentiell: schon bei $n = 50$ praktisch unberechenbar).',
              analogy: '$O(\\log n)$ ist wie ein Wörterbuch in der Mitte aufschlagen; $O(n)$ ist Seite für Seite durchblättern; $O(n^2)$ ist jedes Wort mit jedem anderen Wort im ganzen Buch vergleichen.',
              takeaway: 'Von $O(n^2)$ auf $O(n \\log n)$ oder $O(n)$ zu kommen schlägt oft einen 1.000-mal schnelleren Computer.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Ein Algorithmus halbiert in jedem Schritt die verbleibende Datenmenge. Seine Laufzeitklasse lautet $O({{1}})$.',
                answer: ['log n', 'log(n)', 'log2 n'],
                options: ['1', 'log n', 'n', 'n^2'],
                why: 'Ständiges Halbieren von $n$ bis auf $1$ braucht genau $\\log_2(n)$ Schritte, also $O(\\log n)$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wachstumskurven im Vergleich: Während O(1) und O(log n) flach bleiben, schießt O(n²) steil in die Höhe.',
              diagram: {
                type: 'plot',
                title: 'Big-O-Wachstumsklassen für n = 1 bis 12',
                x: { label: 'Eingabegröße n', min: 1, max: 12 },
                y: { label: 'Operationen', min: 0, max: 60 },
                functions: [
                  { label: 'O(1)', expr: '1' },
                  { label: 'O(log n)', expr: 'ln(x)/ln(2)' },
                  { label: 'O(n)', expr: 'x' },
                  { label: 'O(n log n)', expr: 'x*ln(x)/ln(2)' },
                  { label: 'O(n²)', expr: 'x^2' },
                ],
                points: [{ x: 8, label: 'n=8: log=3, n=8, n²=64' }],
              },
            },
            {
              caption: 'Konkrete Schrittzahlen zeigen den gigantischen Unterschied zwischen O(log n), O(n) und O(n²).',
              diagram: {
                type: 'table',
                title: 'Schrittzahlen bei wachsendem n',
                headers: ['Klasse', 'n = 10', 'n = 1.000', 'n = 1.000.000'],
                rows: [
                  ['O(1)', '1', '1', '1'],
                  ['O(log₂ n)', '≈ 3', '≈ 10', '≈ 20'],
                  ['O(n)', '10', '1.000', '1.000.000'],
                  ['O(n log₂ n)', '≈ 33', '≈ 10.000', '≈ 20.000.000'],
                  ['O(n²)', '100', '1.000.000', '1.000.000.000.000'],
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme die exakte Big-O-Laufzeit dieses JavaScript-Codes, der prüft, ob ein Array doppelte Zahlen enthält:\n```js\nfunction hasDuplicate(arr) {\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = i + 1; j < arr.length; j++) {\n      if (arr[i] === arr[j]) return true;\n    }\n  }\n  return false;\n}\n```',
            steps: [
              'Die äußere Schleife läuft für $i = 0, 1, \\dots, n-1$.',
              'Für jedes $i$ prüft die innere Schleife alle restlichen Elemente rechts davon: $(n-1) + (n-2) + \\dots + 1 + 0$.',
              'Nach der Gaußschen Summenformel sind das im ungünstigsten Fall (kein Duplikat) genau $\\frac{n(n-1)}{2} = \\frac{1}{2}n^2 - \\frac{1}{2}n$ Vergleiche.',
              'Konstanter Faktor $\\frac{1}{2}$ und kleinerer Term $-\\frac{1}{2}n$ fallen in Big-O weg → **$O(n^2)$**!',
            ],
            answer: 'Laufzeit im Worst-Case: **$O(n^2)$** (genauer $\\frac{n(n-1)}{2}$ Vergleiche).',
            checkpoint: {
              afterStep: 2,
              question: 'Obwohl die innere Schleife erst bei `j = i + 1` startet (also nur halb so viele Paare prüft), bleibt die Big-O-Klasse ...?',
              options: [
                '$O(n^2)$ — denn der Faktor $\\frac{1}{2}$ ist eine Konstante und fällt weg',
                '$O(n)$ — weil die Hälfte von $n^2$ linear ist',
                '$O(n \\log n)$ — weil sich die Schleife verkürzt',
              ],
              correct: 0,
              explain: 'Halbieren der Schrittzahl ändert nur den Vorfaktor ($0{,}5 n^2$), nicht den quadratischen Exponenten.',
            },
            whatIf: {
              question: 'Wie könnte man `hasDuplicate(arr)` statt in $O(n^2)$ in nur $O(n)$ lösen?',
              answer: 'Man merkt sich jede gesehene Zahl in einem `Set` (Hash-Tabelle): Jedes Nachschlagen `seen.has(x)` und Einfügen `seen.add(x)` kostet im Mittel $O(1)$, sodass ein einziger Durchlauf in $O(n)$ genügt!',
            },
          },
          labs: [
            {
              type: 'function',
              expr: 'a*x^2 + b*x',
              params: { a: 1, b: 10 },
              min: 1,
              max: 30,
              ask: 'Erhöhe im Funktionslabor den linearen Vorfaktor `b` (z. B. auf 20) und beobachte: Ab welchem `x` dominiert dennoch das quadratische `a*x²` klar über `b*x`?',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Operation der passenden Big-O-Laufzeitklasse zu.',
              groups: ['O(1) konstant', 'O(log n) logarithmisch', 'O(n) linear', 'O(n²) quadratisch'],
              items: [
                { text: 'Direktes Lesen von `arr[42]` in einem Array', group: 0 },
                { text: 'Binäre Suche in einer sortierten Telefonliste', group: 1 },
                { text: 'Das Maximum in einer unsortierten Liste suchen', group: 2 },
                { text: 'Alle möglichen Freundschafts-Paare unter n Nutzern prüfen', group: 3 },
                { text: 'Prüfen, ob eine Zahl gerade ist (`n % 2 === 0`)', group: 0 },
                { text: 'Jedes Zeichen eines Strings einmal in Großbuchstaben umwandeln', group: 2 },
              ],
              hints: ['Frag dich immer: Wie verändert sich die Schrittzahl, wenn n doppelt so groß wird?'],
              explain: 'Konstante Schritte = O(1), Halbieren = O(log n), einmal alles durchgehen = O(n), Paare in Doppelschleife = O(n²).',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Eine Doppelschleife prüft alle Paare $(i, j)$ mit $0 \\le i < j < n$ (also $\\frac{n(n-1)}{2}$ Vergleiche). Wie viele Vergleiche sind das exakt für $n = 20$ Elemente?',
              answer: { type: 'number', value: '190', tolerance: 0 },
              hints: ['Setze $n = 20$ in $\\frac{n(n-1)}{2}$ ein: $\\frac{20 \\cdot 19}{2}$.'],
              steps: ['$\\frac{20 \\cdot 19}{2} = 10 \\cdot 19 = 190$ Vergleiche.'],
            },
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Sortiere die Big-O-Laufzeitklassen von der **schnellsten** (oben) bis zur **langsamsten** (unten) für große $n$.',
              items: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
              hints: ['Konstant ist unschlagbar; exponentiell (`2ⁿ`) wächst am schnellsten von allen.'],
              explain: 'Die Standard-Hierarchie lautet $O(1) < O(\\log n) < O(n) < O(n \\log n) < O(n^2) < O(2^n)$.',
            },
            {
              type: 'tune',
              level: 2,
              prompt: 'Ein $O(n^2)$-Filter macht genau $c \\cdot n^2$ Operationen. Dein Server schafft maximal **2.500 Operationen** pro Anfrage. Stelle die Eingabegröße `n` und Konstante `c` so ein, dass das Budget eingehalten wird (`≤ 2.500`)!',
              expr: 'c * n^2',
              vars: [
                { name: 'n', label: 'Eingabegröße n', min: 10, max: 100, step: 5, init: 80 },
                { name: 'c', label: 'Konstante c', min: 1, max: 4, step: 1, init: 2 },
              ],
              result: { label: 'Operationen', unit: 'Ops' },
              plot: { xVar: 'n', min: 10, max: 100 },
              goal: { kind: 'below', value: 2500, claim: 'Bei n²-Wachstum muss n klein gehalten werden, damit die Operationen unter 2.500 bleiben.' },
              predictFirst: {
                q: 'Was passiert mit $c \\cdot n^2$, wenn du `n` halbierst (z. B. von 80 auf 40)?',
                options: ['Die Operationen sinken auf ein Viertel (Faktor 4)', 'Die Operationen halbieren sich genau', 'Die Operationen bleiben gleich'],
                correct: 0,
              },
              hints: ['Halbierst du `n`, sinkt `n²` auf ein Viertel. Mit `c = 1` darf `n` bis `50` gehen (`50² = 2.500`).'],
              explain: 'Wegen $n^2$ reduziert bereits eine Halbierung von $n$ die Arbeit um 75 % — umgekehrt explodiert die Last beim Verdoppeln um Faktor 4!',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Algorithmen und die Big-O-Notation sind fachlich korrekt? (Wähle alle richtigen)',
              options: [
                'Die Laufzeitfunktion $T(n) = 8n \\log n + 1000n + 42$ liegt in $O(n \\log n)$.',
                'Ein Algorithmus, der bei bestimmten gültigen Eingaben in eine Endlosschleife gerät, verletzt die Terminierung.',
                'Zwei aufeinanderfolgende (nicht verschachtelte!) Schleifen über $n$ Elemente haben zusammen die Laufzeit $O(n)$, nicht $O(n^2)$.',
                'Ein Algorithmus in $O(n^2)$ ist für jedes kleine $n$ (auch $n = 2$) garantiert langsamer als ein Algorithmus in $O(n)$.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4 sorgfältig: Was gilt bei $n = 2$, wenn der $O(n)$-Algorithmus einen riesigen Vorfaktor $1000n$ hat?'],
              explain: 'Big-O gilt asymptotisch für große $n$: Bei winzigem $n = 2$ kann $n^2 = 4$ schneller sein als $1000n = 2000$. Zwei getrennte Schleifen ergeben $n + n = 2n \\in O(n)$.',
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'salg-l2',
        title: 'Best-, Average- & Worst-Case, Speicherkomplexität & Amortisierte Analyse',
        goal: 'Laufzeitgarantien über Best/Average/Worst-Case unterscheiden, Zusatzspeicher (In-Place vs. O(n)) bestimmen und das amortisierte O(1)-Wachstum dynamischer Arrays begründen.',
        set: makeSet('salg-l2-set', now, {
          kind: 'java',
          topic: 'Best/Average/Worst-Case, Speicher & Amortisierte Analyse',
          intro: 'Warum reicht „im Durchschnitt schnell“ für ein Bremssystem nicht — und wieso ist `array.push()` trotz gelegentlichem Umkopieren blitzschnelles O(1)?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'SLA-Garantien & Speicher-Budget prüfen',
            role: 'Backend-Architekt:in',
            setting: 'Ein Entwickler behauptet, sein neues Array-Logging sei „zu langsam, weil Array-Verdoppeln O(n) kostet“, und gleichzeitig verbraucht eine Funktion 4 GB RAM zu viel.',
            goal: 'Zeit- vs. Speicherkomplexität exakt auseinanderhalten und amortisierte Kosten mathematisch beweisen.',
          },
          glossary: [
            { term: 'Worst-Case', def: 'Die maximal mögliche Schrittzahl über alle Eingaben der Größe n — entscheidend für garantierte Antwortzeiten (SLAs).' },
            { term: 'Best-Case (Ω)', def: 'Die minimal mögliche Schrittzahl bei idealer Eingabe (z. B. gesuchtes Element steht gleich an Index 0).' },
            { term: 'In-Place', def: 'Ein Algorithmus arbeitet direkt auf den Eingabedaten und benötigt nur O(1) konstanten Zusatzspeicher.' },
            { term: 'Amortisierte Analyse', def: 'Berechnet die durchschnittlichen Kosten pro Operation über eine Folge von n Operationen im Worst-Case (ohne Zufallsannahme).' },
          ],
          hook: {
            title: 'Erst tippen: Der Glückstreffer bei der linearen Suche',
            text: 'Du suchst einen Namen in einer unsortierten Liste mit `100.000` Einträgen per linearer Suche. Im **Best-Case** steht der Name an Index `0` (1 Vergleich). Warum geben Entwickler:innen trotzdem **$O(n)$** statt $O(1)$ als Laufzeit an?',
            analogy: 'Wenn du deine Fahrtzeit zum Flughafen planst, rechnest du nicht mit dem Best-Case „alle Ampeln grün“, sondern mit dem realistischen bzw. ungünstigen Fall.',
            check: {
              type: 'choice',
              q: 'Warum ist der Best-Case allein für die Praxis fast immer nutzlos?',
              options: [
                'Weil er keine obere Schranke garantiert — fast alle echten Eingaben können viel länger dauern',
                'Weil Computer im Best-Case keine Schleifen ausführen dürfen',
                'Weil der Best-Case immer gleich dem Worst-Case ist',
              ],
              correct: 0,
              why: 'Der Best-Case zeigt nur den allergünstigsten Ausnahmefall. Für verlässliche Software zählen Worst-Case und Average-Case.',
            },
          },
          bites: [
            {
              title: 'Best-, Average- & Worst-Case sauber auseinanderhalten',
              text: 'Ein und derselbe Algorithmus kann je nach Eingabe sehr unterschiedlich lange laufen! Bei der linearen Suche durch `n` Elemente gilt: **Best-Case** = $O(1)$ (Treffer auf Platz 0), **Average-Case** = $\\approx n/2 \\in O(n)$ (Treffer irgendwo in der Mitte), **Worst-Case** = $O(n)$ (Element steht ganz am Ende oder fehlt komplett). Wenn in der Informatik ohne Zusatz von „der Laufzeit in Big-O“ gesprochen wird, ist fast immer die **Worst-Case-Garantie** gemeint.',
              analogy: 'Wie bei einer Zugverbindung: Best-Case = 42 Min., Average = 45 Min., Worst-Case (mit Stellwerksstörung) = 90 Min. Für den Anschlussflug zählt die obere Grenze!',
              takeaway: 'Worst-Case liefert eine feste Garantie für jede Eingabe; Best-Case zeigt nur das theoretische Minimum.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'In einer unsortierten Liste mit `n` Elementen fehlt der gesuchte Wert komplett. Welcher Fall tritt bei linearer Suche ein?',
                options: ['Best-Case: O(1)', 'Worst-Case: O(n)', 'Konstant: O(log n)'],
                correct: 1,
                why: 'Um sicher zu wissen, dass ein Wert *nicht* vorhanden ist, muss die lineare Suche jedes einzelne der `n` Elemente prüfen → Worst-Case $O(n)$.',
              },
            },
            {
              title: 'Speicherkomplexität & der Time-Space-Tradeoff',
              text: 'Neben der Zeit zählt der **Zusatzspeicher** (Auxiliary Space), den ein Algorithmus während der Arbeit belegt. Tauschst du ein Array **in-place** mit zwei Indexvariablen `i` und `j` um, brauchst du nur **$O(1)$ Zusatzspeicher**. Legst du stattdessen eine komplette Kopie des Arrays an, kostet das **$O(n)$ Zusatzspeicher**. Oft besteht ein **Time-Space-Tradeoff**: Durch zusätzlichen Speicher (z. B. eine Hash-Tabelle oder einen Cache) senkst du die Laufzeit dramatisch — etwa von $O(n^2)$ auf $O(n)$.',
              analogy: 'Ein kleiner Schreibtisch ($O(1)$ Platz) zwingt dich, ständig im Archiv nachzuschlagen; ein großer Schreibtisch ($O(n)$ Platz) erlaubt dir, alle Akten griffbereit auszubreiten.',
              takeaway: 'In-Place = $O(1)$ Zusatzspeicher. Mehr Speicher (Cache, Hash-Map) kauft dir oft massiv schnellere Laufzeit.',
              pitfall: 'Vergiss bei rekursiven Funktionen nie den Call-Stack! Eine Rekursion der Tiefe $n$ verbraucht mindestens $O(n)$ Speicher, selbst ohne extra Arrays.',
              check: {
                type: 'tf',
                statement: 'Eine Funktion, die ein Array der Länge `n` komplett in ein neues Array `copy` kopiert, arbeitet In-Place mit $O(1)$ Zusatzspeicher.',
                answer: false,
                why: 'Falsch! Das neue Array `copy` wächst proportional zu `n`, also liegt die Speicherkomplexität bei $O(n)$, nicht $O(1)$.',
              },
            },
            {
              title: 'Amortisierte Analyse: Warum Array-Verdoppeln O(1) ist',
              text: 'Dynamische Arrays (wie `Array` in JS, `list` in Python oder `ArrayList` in Java) reservieren einen festen Speicherblock. Ist er voll, wird ein **doppelt so großer** Block angelegt und alle bisherigen Elemente werden umkopiert — dieser eine Schritt kostet $O(n)$. Warum gilt `push()` trotzdem als **$O(1)$ amortisiert**? Zähle alle Kopien bis Größe $n = 16$: $1 + 2 + 4 + 8 = 15 < 16$! Da die geometrische Reihe $1 + 2 + 4 + \\dots + n/2 = n - 1$ ergibt, fallen über $n$ Einfügungen insgesamt nur $n + (n - 1) < 2n$ Schreibvorgänge an → unter **2 Schreibvorgänge pro Element**, also $O(1)$ amortisiert!',
              analogy: 'Wenn du jedes Jahr einmal 120 € Jahresgebühr zahlst, ist dieser eine Tag teuer — auf 12 Monate verteilt zahlst du aber nur konstante 10 € pro Monat.',
              takeaway: 'Verdoppeln der Kapazität verteilt die seltenen $O(n)$-Kopierkosten so, dass jedes Einfügen im Mittel $O(1)$ amortisiert kostet.',
              contrast: {
                myth: 'Würde ein dynamisches Array statt zu verdoppeln immer nur um +10 Plätze wachsen, bliebe `push()` ebenfalls $O(1)$ amortisiert.',
                reality: 'Nein! Konstantes Wachstum (+10) führt zu Kopien von $10 + 20 + 30 + \\dots + n \\approx \\frac{n^2}{20} \\in O(n^2)$ gesamt — also $O(n)$ pro Element!',
                why: 'Nur *multiplikatives* Wachstum (z. B. Faktor 2 oder 1,5) hält die Summe als geometrische Reihe linear in $n$.',
              },
              figure: 1,
              check: {
                type: 'choice',
                q: 'Ein dynamisches Array startet mit Kapazität `1` und verdoppelt bei jedem Überlauf (`1 -> 2 -> 4 -> 8 -> 16`). Wie viele Elemente werden beim Erreichen von 16 Elementen insgesamt umkopiert?',
                options: ['15 Kopien (1 + 2 + 4 + 8)', '160 Kopien', '256 Kopien'],
                correct: 0,
                why: 'Genau $1 + 2 + 4 + 8 = 15$ Kopien — immer strikt weniger als $n = 16$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Blickwinkel auf die Laufzeit eines Algorithmus.',
              diagram: {
                type: 'compare',
                title: 'Best-, Average- & Worst-Case',
                columns: [
                  {
                    title: 'Best-Case (Ω)',
                    items: ['Günstigste denkbare Eingabe', 'Untere Schranke', 'Beispiel: Treffer direkt an Index 0', 'Allein ungeeignet für Garantien'],
                  },
                  {
                    title: 'Average-Case',
                    items: ['Erwartungswert über Eingaben', 'Hängt von Datenverteilung ab', 'Beispiel: Quicksort Ø O(n log n)', 'Wichtig für Praxis-Durchsatz'],
                  },
                  {
                    title: 'Worst-Case (O)',
                    items: ['Ungünstigste erlaubte Eingabe', 'Harte obere Garantie (SLA)', 'Schützt vor DoS-Angriffen', 'Standard-Angabe in Big-O'],
                  },
                ],
              },
            },
            {
              caption: 'Schreibkosten pro push() beim Verdoppeln: Selten hoch, aber im Schnitt unter 2 Operationen pro Element.',
              diagram: {
                type: 'bars',
                title: 'Operationen je push() bei Kapazitäts-Verdopplung (Element 1 bis 9)',
                unit: 'Ops',
                bars: [
                  { label: '#1 (Cap 1)', value: 1 },
                  { label: '#2 (→2)', value: 2 },
                  { label: '#3 (→4)', value: 3 },
                  { label: '#4', value: 1 },
                  { label: '#5 (→8)', value: 5 },
                  { label: '#6', value: 1 },
                  { label: '#7', value: 1 },
                  { label: '#8', value: 1 },
                  { label: '#9 (→16)', value: 9 },
                ],
              },
            },
          ],
          example: {
            problem: 'Vergleiche zwei Wege, ein Array `arr` der Länge $n$ umzudrehen: (A) Neues Array `res` anlegen und rückwärts füllen. (B) Zwei Zeiger `l = 0, r = n - 1` tauschen direkt in `arr`. Bestimme jeweils Zeit- und Zusatzspeicher-Komplexität.',
            steps: [
              'Variante A läuft einmal rückwärts über alle $n$ Elemente → Zeit **$O(n)$**. Das neue Array `res` speichert alle $n$ Elemente zusätzlich → Zusatzspeicher **$O(n)$**.',
              'Variante B läuft mit `l` von links und `r` von rechts bis zur Mitte ($n/2$ Tausche) → Zeit **$O(n)$**.',
              'Variante B braucht neben dem gegebenen Array nur drei Hilfsvariablen (`l`, `r`, `tmp`) unabhängig von $n$ → Zusatzspeicher **$O(1)$ (In-Place)**!',
              'Fazit: Beide sind zeitlich $O(n)$, aber Variante B spart den kompletten Zusatzspeicher (wichtig bei großen Datenmengen, sofern das Original verändert werden darf).',
            ],
            answer: 'Variante A: Zeit $O(n)$, Speicher $O(n)$. Variante B (In-Place): Zeit $O(n)$, Speicher $O(1)$.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum zählt bei Variante B nur die Hilfsvariablen-Anzahl und nicht das Eingabe-Array `arr` selbst zum Zusatzspeicher?',
              options: [
                'Weil der Zusatzspeicher (Auxiliary Space) misst, wie viel *extra* RAM der Algorithmus neben der Eingabe belegt',
                'Weil Arrays im Arbeitsspeicher keinen Platz verbrauchen',
                'Weil `tmp` automatisch $O(n)$ belegt',
              ],
              correct: 0,
              explain: 'In-Place bedeutet $O(1)$ *Zusatzspeicher* über die bereits vorhandene Eingabe hinaus.',
            },
            whatIf: {
              question: 'Was wäre, wenn die aufrufende Funktion das Original-Array `arr` später noch unverändert braucht?',
              answer: 'Dann darfst du nicht In-Place mutieren, sondern wählst bewusst Variante A mit $O(n)$ Zusatzspeicher (Immutability schützt vor überraschenden Nebeneffekten).',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Aussage dem passenden Analyse-Begriff zu.',
              groups: ['Best-Case', 'Worst-Case', 'Amortisiert'],
              items: [
                { text: 'Gesuchtes Element steht zufällig direkt an Position 0', group: 0 },
                { text: 'Garantierte Obergrenze für harte Echtzeit-Systeme', group: 1 },
                { text: 'Gelegentliches Array-Verdoppeln verteilt auf n push-Aufrufe', group: 2 },
                { text: 'Ein Element fehlt komplett in einer unsortierten Liste', group: 1 },
                { text: 'Durchschnittskosten pro Operation über eine feste Sequenz im schlechtesten Fall', group: 2 },
              ],
              hints: ['Amortisiert glättet seltene teure Spitzen über viele billige Schritte; Worst-Case betrachtet den ungünstigsten Einzelfall.'],
              explain: 'Saubere Trennung zwischen Best-Case (Glück), Worst-Case (harte Garantie) und amortisierter Analyse (Folge von Operationen).',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Ein dynamisches Array startet mit Kapazität `1` und verdoppelt jedes Mal bei Überlauf (`1 -> 2 -> 4 -> 8 -> 16 -> 32`). Wie viele Elemente werden insgesamt umkopiert, bis die Kapazität `32` erreicht ist?',
              answer: { type: 'number', value: '31', tolerance: 0 },
              hints: ['Addiere alle bisherigen Array-Größen bei jedem Verdoppeln: $1 + 2 + 4 + 8 + 16$.'],
              steps: ['$1 + 2 + 4 + 8 + 16 = 31$ Kopien (allgemein $2^k - 1$).'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'In einem Code-Review bewertet ein Entwickler ein dynamisches Array. Wo steckt der Denkfehler?',
              steps: [
                'Schritt 1: Das Array verdoppelt seine Kapazität immer dann, wenn es voll ist.',
                'Schritt 2: Beim Verdoppeln von Größe n auf 2n müssen n Elemente in den neuen Block kopiert werden.',
                'Schritt 3: Da das Kopieren O(n) dauert, kostet eine Folge von n push()-Aufrufen insgesamt O(n²) Zeit.',
                'Schritt 4: Für latenzkritische Echtzeit-Aufgaben sollte man die Kapazität trotzdem vorab reservieren, um einzelne Spitzen zu vermeiden.',
              ],
              errorIndex: 2,
              fixes: [
                'Falsch gerechnet: Verdoppeln passiert nur nach 1, 2, 4, 8, ... Schritten, sodass die Gesamtkosten für n Aufrufe unter 2n = O(n) bleiben — also O(1) amortisiert.',
                'Beim Verdoppeln müssen überhaupt keine Elemente kopiert werden.',
                'Vorab-Reservieren von Kapazität ist in keiner Programmiersprache möglich.',
              ],
              correctFix: 0,
              hints: ['Wie oft tritt der teure $O(n)$-Fall während $n$ Einfügungen tatsächlich auf?'],
              explain: 'Nicht *jedes* `push()` kopiert! Nur an Zweierpotenzen wird kopiert, daher summieren sich die Kosten zu $O(n)$ gesamt ($O(1)$ amortisiert).',
            },
            {
              type: 'cloze',
              level: 2,
              prompt: 'Vervollständige die Merkregeln zu Speicher und amortisierter Laufzeit.',
              text: 'Ein Algorithmus, der nur konstant viele Hilfsvariablen neben der Eingabe nutzt, heißt {{1}} und hat die Speicherkomplexität {{2}}. Wächst ein dynamisches Array bei Überlauf um den Faktor 2, kostet ein einzelnes `push` {{3}} nur O(1).',
              gaps: [['In-Place', 'in-place'], ['O(1)'], ['amortisiert']],
              distractors: ['O(n²)', 'rekursiv'],
              hints: ['Welcher Fachbegriff steht für „direkt am Ort“ ohne Kopie?'],
              explain: 'In-Place entspricht $O(1)$ Zusatzspeicher; Verdoppeln garantiert amortisiert $O(1)$ pro `push`.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Zeit-/Speicherkomplexität und amortisierte Analyse stimmen? (Wähle alle richtigen)',
              options: [
                'Ein Time-Space-Tradeoff tauscht oft zusätzlichen Speicher (z. B. ein Hash-Set) gegen deutlich schnellere Laufzeit ein.',
                'Wächst ein dynamisches Array bei jedem Überlauf nur um eine feste Konstante (+100 Plätze), kosten n push()-Aufrufe zusammen $O(n^2)$.',
                'Selbst wenn `push()` amortisiert $O(1)$ ist, kann ein einzelner Aufruf beim Verdoppeln kurz $O(n)$ dauern.',
                'Jeder Algorithmus mit $O(n)$ Laufzeit verbraucht automatisch auch mindestens $O(n)$ Zusatzspeicher.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Wie viel Zusatzspeicher braucht eine einfache Schleife, die das Maximum eines Arrays sucht?'],
              explain: 'Das Maximum zu finden läuft in $O(n)$ Zeit mit nur $O(1)$ Zusatzspeicher (`max`-Variable). Alle ersten drei Aussagen sind zentrale Informatik-Wahrheiten.',
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'salg-l3',
        title: 'Arrays vs. Verkettete Listen (Linked Lists): Zugriffszeit, Einfügen & Speicherlayout',
        goal: 'Das physische Speicherlayout von Arrays und verketteten Listen vergleichen, O(1)- vs. O(n)-Operationen ableiten und Zeiger-Manipulationen fehlerfrei tracen und coden.',
        set: makeSet('salg-l3-set', now, {
          kind: 'java',
          topic: 'Arrays vs. Verkettete Listen (Linked Lists)',
          intro: 'Zusammenhängender Speicherblock gegen flexible Zeigerkette: Wer gewinnt beim direkten Zugriff, wer beim Einfügen am Anfang — und warum liebt deine CPU Arrays?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Speicher-Layout für die Musik-Playlist wählen',
            role: 'System-Entwickler:in',
            setting: 'Euer Audio-Player soll sowohl blitzschnell zu Song #420 springen können als auch häufig Songs an den Anfang einer Warteschlange setzen.',
            goal: 'Arrays und einfach verkettete Listen über Adressrechnung, Zeiger-Umhängen und Cache-Lokalität meistern.',
          },
          glossary: [
            { term: 'Random Access', def: 'Direkter Zugriff auf jedes beliebige Element über seinen Index in konstanter Zeit O(1), ohne vorherige Elemente zu durchlaufen.' },
            { term: 'Linked List (Verkettete Liste)', def: 'Folge von Knoten (Nodes), wobei jeder Knoten seinen Wert sowie einen Zeiger (next) auf den nächsten Knoten enthält.' },
            { term: 'Cache-Lokalität', def: 'Geschwindigkeitsvorteil zusammenhängender Speicherblöcke (Arrays), weil die CPU benachbarte Daten gemeinsam in den schnellen Cache lädt.' },
            { term: 'Head-Pointer', def: 'Verweis auf den allerersten Knoten einer verketteten Liste — der einzige Einstiegspunkt bei einer einfach verketteten Liste.' },
          ],
          hook: {
            title: 'Erst tippen: Wie findet ein Array `arr[7]` in nur einem Schritt?',
            text: 'Ein Array aus 4-Byte-Ganzzahlen startet an Speicheradresse `1000`. Wo im Arbeitsspeicher liegt `arr[7]` — muss der Computer erst die Elemente `0` bis `6` einzeln durchzählen?',
            analogy: 'Wie Hausnummern in einer geraden Straße mit exakt 10 m Grundstücksbreite: Haus Nr. 7 liegt genau 70 m vom Start entfernt — du musst nicht bei jedem Nachbarn klingeln!',
            check: {
              type: 'choice',
              q: 'Wie berechnet der Computer die Speicheradresse von `arr[7]` bei Startadresse `1000` und `4 Byte` pro Element?',
              options: ['1000 + 7 * 4 = 1028 in O(1)', 'Er zählt alle 7 Vorgänger ab — O(n)', 'Er sucht zufällig im RAM'],
              correct: 0,
              why: 'Da alle Elemente lückenlos nebeneinander liegen, reicht eine einzige Formel $\\text{Basis} + i \\cdot \\text{Größe}$ → echtes $O(1)$!',
            },
          },
          bites: [
            {
              title: 'Arrays: Zusammenhängend im RAM, O(1)-Zugriff, O(n)-Verschieben',
              text: 'Ein **Array** legt alle Elemente **direkt nebeneinander** im Arbeitsspeicher ab. Deshalb kostet der Indexzugriff `arr[i]` immer **$O(1)$** (eine einzige Adressberechnung) und profitiert enorm von der **CPU-Cache-Lokalität**. Der Preis für diese enge Nachbarschaft zeigt sich beim Einfügen oder Löschen am Anfang (`index 0`): Alle `n` dahinterliegenden Elemente müssen einen Platz nach rechts (bzw. links) rücken → **$O(n)$**!',
              analogy: 'Wie eine voll besetzte Kino-Sitzreihe: Platz Nr. 14 findest du sofort, aber wenn sich jemand ganz links hineindrängt, müssen alle anderen einen Stuhl aufrutschen.',
              takeaway: 'Array = $O(1)$ Indexzugriff & Top-Cache-Speed, aber $O(n)$ beim Einfügen/Löschen am Anfang oder in der Mitte.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Was kostet das Entfernen des allerersten Elements (`shift`) in einem Array mit `n` Elementen?',
                options: ['O(1)', 'O(log n)', 'O(n)'],
                correct: 2,
                why: 'Alle verbleibenden $n - 1$ Elemente müssen um eine Position nach links verschoben werden → $O(n)$.',
              },
            },
            {
              title: 'Verkettete Listen: Knoten & Zeiger statt Nachbarschaft',
              text: 'Eine **einfach verkettete Liste (Singly Linked List)** verzichtet auf zusammenhängenden Speicher. Jeder Knoten (**Node**) besteht aus `{ val, next }`: dem Wert und einem Zeiger auf den Nachfolger (am Ende `null`). Willst du vorn ein neues Element einfügen, erstellst du nur einen Knoten, setzt `neu.next = head` und `head = neu` — fertig in **$O(1)$**, ganz ohne Verschieben! Dafür verlierst du den Direktzugriff: Um zu Index `k` zu gelangen, musst du ab `head` jeden einzelnen `next`-Zeiger entlanghangeln → **$O(n)$**.',
              analogy: 'Wie eine Schnitzeljagd: Jeder Zettel nennt nur das Versteck des nächsten Zettels. Du kannst am Start sofort einen neuen ersten Zettel davorkleben, aber zum 50. Zettel musst du alle 49 davor ablaufen.',
              takeaway: 'Linked List = $O(1)$ Einfügen/Löschen am Kopf (oder an bekanntem Knoten), aber $O(n)$ für Suche und Indexzugriff.',
              pitfall: 'Beim Einfügen eines Knotens `neu` nach `curr` immer zuerst `neu.next = curr.next` setzen und erst danach `curr.next = neu`! In umgekehrter Reihenfolge verlierst du den Rest der Liste komplett.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'In einer einfach verketteten Liste kannst du das 500. Element direkt per Adressformel in $O(1)$ lesen.',
                answer: false,
                why: 'Falsch! Die Knoten liegen verstreut im Speicher — du musst ab `head` alle 500 `next`-Zeiger der Reihe nach verfolgen ($O(n)$).',
              },
            },
            {
              title: 'Wann Array, wann Linked List? Die Praxis-Realität',
              text: 'Auf dem Papier wirken Array und Linked List ebenbürtig — in der Praxis gewinnt in über 90 % der Fälle das **Array** (bzw. dynamische Array)! Warum? Erstens speichert jeder Listen-Knoten zusätzlich einen 8-Byte-Zeiger (bei doppelt verketteten Listen sogar `prev` und `next`). Zweitens zwingt jedes `curr = curr.next` die CPU zu Sprüngen quer durch den RAM (**Cache Misses**). Linked Lists glänzen gezielt dort, wo ständig Knoten am Kopf/Ende oder mitten in einer Kette per bekanntem Zeiger umgehängt werden (z. B. LRU-Cache, Undo-Kette, Adjacency-Listen).',
              analogy: 'Ein zusammenhängendes Buch liest sich flüssiger als 1.000 lose Zettel, die in verschiedenen Schubladen liegen — selbst wenn einzelne Zettel leicht umzuheften sind.',
              takeaway: 'Standardwahl ist das Array (Cache-freundlich, $O(1)$-Zugriff); Linked Lists lohnen sich gezielt für häufiges $O(1)$-Umhängen an bekannten Knoten.',
              check: {
                type: 'choice',
                q: 'Welche Struktur eignet sich am besten, wenn du extrem häufig per Index `arr[i]` liest und fast nur hinten anhängst?',
                options: ['Dynamisches Array', 'Einfach verkettete Liste ohne Tail-Zeiger', 'Keine der beiden'],
                correct: 0,
                why: 'Dynamische Arrays liefern $O(1)$ Indexzugriff, amortisiert $O(1)$ Anhängen am Ende und hervorragende Cache-Lokalität.',
              },
            },
          ],
          figures: [
            {
              caption: 'Direkter Vergleich der Laufzeiten und Speicher-Eigenschaften.',
              diagram: {
                type: 'compare',
                title: 'Array vs. Verkettete Liste',
                columns: [
                  {
                    title: 'Array (zusammenhängend)',
                    items: [
                      'Indexzugriff arr[i]: O(1)',
                      'Einfügen am Anfang: O(n)',
                      'Anhängen am Ende: O(1) amort.',
                      'Sehr hohe CPU-Cache-Lokalität',
                      'Kein extra Zeiger-Overhead',
                    ],
                  },
                  {
                    title: 'Linked List (Knoten + Zeiger)',
                    items: [
                      'Indexzugriff get(i): O(n)',
                      'Einfügen am Kopf: O(1)',
                      'Löschen an bekanntem Knoten: O(1)',
                      'Verstreut im RAM (Cache Misses)',
                      'Zusatzspeicher für next/prev-Zeiger',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Im Array liegen die Elemente lückenlos nebeneinander — die Adresse von Index i folgt direkt aus Basis + i · Größe.',
              diagram: {
                type: 'memory',
                title: 'Array-Speicherlayout (4 Byte pro int, Startadresse 1000)',
                cells: [
                  { id: 'c0', index: '0', label: '1000', value: '14' },
                  { id: 'c1', index: '1', label: '1004', value: '27' },
                  { id: 'c2', index: '2', label: '1008', value: '35', highlight: true },
                  { id: 'c3', index: '3', label: '1012', value: '48' },
                  { id: 'c4', index: '4', label: '1016', value: '91' },
                ],
                pointers: [{ label: 'arr[2] → 1000 + 2·4 = 1008', to: 2 }],
              },
            },
          ],
          example: {
            problem: 'Gegeben ist eine verkettete Liste `10 -> 20 -> 30 -> null` mit `head` auf `10`. Füge den neuen Knoten `15` sauber *zwischen* `10` und `20` ein und bestimme die exakte Zeiger-Reihenfolge.',
            steps: [
              'Starte beim Knoten `curr = head` (Wert `10`). Sein aktueller Nachfolger `curr.next` zeigt auf Knoten `20`.',
              'Erstelle den neuen Knoten `neu = { val: 15, next: null }`.',
              '**Zuerst** den neuen Knoten an den Rest der Liste hängen: `neu.next = curr.next` (jetzt zeigt `15 -> 20 -> 30`).',
              '**Danach** den Vorgänger umbiegen: `curr.next = neu` (jetzt zeigt `10 -> 15 -> 20 -> 30 -> null`). Fertig in $O(1)$!',
            ],
            code: 'const neu = { val: 15, next: curr.next };\ncurr.next = neu;',
            answer: 'Reihenfolge zwingend: erst `neu.next = curr.next`, dann `curr.next = neu`.',
            checkpoint: {
              afterStep: 2,
              question: 'Was passiert, wenn du die beiden Zeilen vertauschst (erst `curr.next = neu`, dann `neu.next = curr.next`)?',
              options: [
                '`neu.next` zeigt auf `neu` selbst (Endlosschleife!) und die Knoten `20 -> 30` sind verloren',
                'Die Liste wird automatisch rückwärts sortiert',
                'Das Ergebnis ist exakt identisch',
              ],
              correct: 0,
              explain: 'Nach `curr.next = neu` zeigt `curr.next` bereits auf `neu` — der alte Verweis auf `20` wurde überschrieben und ist unwiederbringlich weg!',
            },
            whatIf: {
              question: 'Wie lange dauert das Einfügen am Ende einer einfach verketteten Liste, wenn du zusätzlich einen `tail`-Zeiger auf den letzten Knoten führst?',
              answer: 'Mit einem `tail`-Zeiger sinkt das Anhängen am Ende von $O(n)$ auf **$O(1)$**: `tail.next = neu; tail = neu;`!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Operation zu: Welche Datenstruktur erledigt sie in **$O(1)$** (schneller)?',
              groups: ['Array ist O(1)', 'Linked List ist O(1)'],
              items: [
                { text: 'Direktes Lesen des 1000. Elements `get(999)`', group: 0 },
                { text: 'Neues Element ganz am Anfang (Kopf) einfügen', group: 1 },
                { text: 'Erstes Element entfernen (`popFront`) ohne Verschieben', group: 1 },
                { text: 'Wert an bekanntem Index `i` direkt überschreiben `set(i, x)`', group: 0 },
                { text: 'Neuen Knoten direkt hinter einem bekannten Zeiger `node` einhängen', group: 1 },
              ],
              hints: ['Arrays glänzen bei Indizes, Linked Lists beim Umhängen am Kopf oder an einem bekannten Knoten.'],
              explain: 'Indexzugriff ist im Array $O(1)$, während Einfügen/Löschen am Kopf in der Linked List $O(1)$ ist.',
            },
            {
              type: 'trace',
              afterBite: 1,
              level: 2,
              prompt: 'Verfolge die Traversierung einer verketteten Liste `4 -> 7 -> 2 -> null` Schritt für Schritt!',
              lang: 'javascript',
              code: `let sum = 0;
let curr = head;
while (curr !== null) {
  sum += curr.val;
  curr = curr.next;
}
return sum;`,
              steps: [
                { line: 1, vars: { sum: 0, curr: 'Node(4)' }, note: 'sum startet bei 0, curr zeigt auf den ersten Knoten (4).' },
                { line: 4, vars: { sum: 4, curr: 'Node(4)' }, note: 'Erster Schleifendurchlauf: sum = 0 + 4 = 4.' },
                { line: 5, vars: { sum: 4, curr: 'Node(7)' }, note: 'curr wandert über .next zum Knoten 7.' },
                { line: 4, vars: { sum: 11, curr: 'Node(7)' }, note: 'Zweiter Durchlauf: sum = 4 + 7 = 11.' },
                { line: 5, vars: { sum: 11, curr: 'Node(2)' }, note: 'curr wandert weiter zum letzten Knoten 2.' },
                { line: 4, vars: { sum: 13, curr: 'Node(2)' }, note: 'Dritter Durchlauf: sum = 11 + 2 = 13.' },
                { line: 5, vars: { sum: 13, curr: 'null' }, note: 'curr wird null — die while-Bedingung wird beim nächsten Check falsch.' },
                { line: 7, vars: { sum: 13, curr: 'null' }, output: '13', note: 'Schleife endet; return gibt 13 zurück.' },
              ],
              checkpoints: [
                { stepIndex: 3, ask: 'varValue', varName: 'sum', expected: '11', options: ['4', '7', '11', '13'] },
                { stepIndex: 6, ask: 'nextLine', expected: '7', options: ['3', '4', '7'] },
              ],
              hints: ['Verfolge `sum` nach jedem Knoten: `0 -> 4 -> 11 -> 13`. Sobald `curr === null`, verlässt das Programm die `while`-Schleife.'],
              explain: 'Eine Linked-List-Traversierung folgt `curr = curr.next`, bis `curr === null` die Schleife sauber beendet.',
            },
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Ein Array aus `8-Byte`-Gleitkommazahlen beginnt an Speicheradresse `2000`. An welcher exakten Byte-Adresse beginnt `arr[12]`?',
              answer: { type: 'number', value: '2096', tolerance: 0 },
              hints: ['Formel: `Basisadresse + Index * Elementgröße`, also $2000 + 12 \\cdot 8$.'],
              steps: ['$2000 + 12 \\cdot 8 = 2000 + 96 = 2096$.'],
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein neuer Knoten `neu` soll direkt hinter `curr` in eine einfach verkettete Liste eingefügt werden. Finde den fatalen Zeiger-Bug!',
              steps: [
                'const neu = { val: 99, next: null };',
                'curr.next = neu;',
                'neu.next = curr.next;',
                '// Ziel: curr -> neu -> alterNachfolger',
              ],
              errorIndex: 1,
              fixes: [
                'Zeile 2 und 3 sind vertauscht: Zuerst muss `neu.next = curr.next` den alten Nachfolger sichern, erst danach `curr.next = neu`!',
                'Ein Knoten darf den Wert 99 nicht speichern.',
                'Statt `next: null` muss `next: 0` geschrieben werden.',
              ],
              correctFix: 0,
              hints: ['Worauf zeigt `curr.next` in Zeile 3, nachdem Zeile 2 es bereits überschrieben hat?'],
              explain: 'Überschreibst du `curr.next` zuerst, zeigt `neu.next` auf `neu` selbst (Zyklus) und der Rest der Liste geht verloren.',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Verkettete Liste summieren',
              task: 'Schreibe `sumList(head)`, das alle `val`-Werte einer verketteten Liste (`{ val, next }` oder `null` für leer) aufsummiert und zurückgibt.',
              starter: 'function sumList(head) {\n  // Durchlaufe die Knoten ab head bis null\n  return 0;\n}\n',
              tests: [
                { call: 'sumList({ val: 4, next: { val: 7, next: { val: 2, next: null } } })', expected: '13' },
                { call: 'sumList({ val: -5, next: { val: 10, next: null } })', expected: '5' },
                { call: 'sumList(null)', expected: '0' },
              ],
              hints: ['Nutze `let sum = 0, curr = head;` und eine Schleife `while (curr !== null)`.'],
              solution: 'function sumList(head) {\n  let sum = 0;\n  let curr = head;\n  while (curr !== null) {\n    sum += curr.val;\n    curr = curr.next;\n  }\n  return sum;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 4 ---------- */
      {
        id: 'salg-l4',
        title: 'Stacks (LIFO), Queues (FIFO) & Ringpuffer: Klammerprüfung, Undo-Stapel & BFS-Warteschlange',
        goal: 'LIFO-Stacks, FIFO-Queues und Modulo-Ringpuffer sicher anwenden und eine O(n)-Klammerprüfung mit Stack in JavaScript implementieren.',
        set: makeSet('salg-l4-set', now, {
          kind: 'java',
          topic: 'Stacks (LIFO), Queues (FIFO) & Ringpuffer',
          intro: 'Browser-Zurück-Taste, Druckwarteschlange und Code-Editor-Klammerprüfung: Hinter allen drei stecken zwei einfache, aber extrem mächtige Strukturen!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Code-Linter & Ringpuffer reparieren',
            role: 'Tooling-Entwickler:in',
            setting: 'Euer neuer JSON-Prüfer akzeptiert fehlerhafte Klammern wie `([)]` und eure Warteschlange wird durch `array.shift()` immer langsamer.',
            goal: 'Stack-basierte Klammerprüfung wasserdicht bauen und eine O(1)-Queue mit Ringpuffer verstehen.',
          },
          glossary: [
            { term: 'Stack (Stapel, LIFO)', def: 'Last In, First Out: Das zuletzt abgelegte Element wird als Erstes wieder entnommen (push, pop, peek in O(1)).' },
            { term: 'Queue (Warteschlange, FIFO)', def: 'First In, First Out: Das zuerst eingereihte Element wird als Erstes bedient (enqueue hinten, dequeue vorn).' },
            { term: 'Ringpuffer (Circular Buffer)', def: 'Array fester Kapazität, bei dem Lese- (head) und Schreibzeiger (tail) per Modulo `% capacity` kreisförmig wieder bei Index 0 starten.' },
            { term: 'Abstrakter Datentyp (ADT)', def: 'Beschreibt *welche* Operationen eine Struktur anbietet (z. B. Queue: enqueue/dequeue), unabhängig davon, ob sie intern mit Array oder Liste gebaut ist.' },
          ],
          hook: {
            title: 'Erst tippen: Reicht einfaches Zählen für Klammerprüfung?',
            text: 'Ein Kollege schlägt vor: „Um `([)]` zu prüfen, zähle ich einfach, ob es gleich viele `(` wie `)` und gleich viele `[` wie `]` gibt!“ Warum fällt dieser Trick bei `([)]` durch?',
            analogy: 'Wenn du zuerst deine Socken und dann die Schuhe anziehst, musst du die **Schuhe zuerst** wieder ausziehen — die Reihenfolge zählt!',
            check: {
              type: 'choice',
              q: 'Was fehlt beim reinen Zählen von Klammern gegenüber einem **Stack**?',
              options: [
                'Die Verschachtelungs-Reihenfolge: Die *zuletzt* geöffnete Klammer muss als *Erstes* wieder geschlossen werden (LIFO)',
                'Zählen kann keine runden Klammern erkennen',
                'Ein Stack zählt doppelt so schnell wie ein Zähler',
              ],
              correct: 0,
              why: 'In `([)]` sind die Anzahlen gleich, aber `[` wurde zuletzt geöffnet und muss deshalb *vor* `(` wieder geschlossen werden → genau das prüft ein LIFO-Stack!',
            },
          },
          bites: [
            {
              title: 'Stack (LIFO): Zuletzt drauf, zuerst runter',
              text: 'Ein **Stack** arbeitet strikt nach dem Prinzip **LIFO (Last In, First Out)**. Alle drei Kernoperationen laufen in **$O(1)$**: `push(x)` legt oben auf, `pop()` nimmt das oberste Element herunter, `peek()` schaut nur nach oben. Weil genau diese Umkehr-Reihenfolge überall in der Informatik gebraucht wird, steckt ein Stack hinter **Undo/Redo** im Editor, der **Zurück-Historie** im Browser, der **Klammerprüfung** im Compiler und dem **Call-Stack** für Funktionsaufrufe!',
              analogy: 'Wie ein Stapel frisch gewaschener Teller in der Kantine: Du stellst den neuen Teller oben drauf und nimmst den obersten Teller wieder herunter.',
              takeaway: 'Stack = LIFO (`push`/`pop`/`peek` in $O(1)$) — perfekt für Verschachtelungen, Rückgängig-Schritte und Tiefensuche (DFS).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Auf einen leeren Stack werden nacheinander `push(10)`, `push(20)`, `push(30)` ausgeführt, dann zweimal `pop()`. Welcher Wert liegt jetzt oben?',
                options: ['10', '20', '30'],
                correct: 0,
                why: 'Das erste `pop()` entfernt `30`, das zweite entfernt `20` — oben liegt wieder `10`.',
              },
            },
            {
              title: 'Queue (FIFO) & warum `array.shift()` eine Falle ist',
              text: 'Eine **Queue** folgt dem fairen Prinzip **FIFO (First In, First Out)**: Neue Elemente kommen hinten hinein (`enqueue`), älteste Elemente verlassen die Schlange vorn (`dequeue`). Das ist das Herzstück von **Druckaufträgen**, **Nachrichten-Warteschlangen** und der **Breitensuche (BFS)** in Graphen. **Achtung Falle:** Wer in JavaScript eine Queue naiv mit `arr.push(x)` und `arr.shift()` baut, zahlt bei jedem `shift()` satte **$O(n)$**, weil alle restlichen Elemente nach links verschoben werden!',
              analogy: 'An der Supermarktkasse wird bedient, wer zuerst ankam — niemand drängelt sich von hinten vor.',
              takeaway: 'Queue = FIFO. Für echtes $O(1)$-`dequeue` niemals `array.shift()` nutzen, sondern Linked List (mit `head`/`tail`) oder Ringpuffer!',
              pitfall: 'In einer BFS mit 100.000 Knoten verwandelt naives `queue.shift()` einen $O(n)$-Algorithmus heimlich in langsames $O(n^2)$!',
              check: {
                type: 'tf',
                statement: 'Eine Warteschlange (Queue) mit `arr.push()` und `arr.shift()` auf einem normalen Array bietet `dequeue` in $O(1)$.',
                answer: false,
                why: 'Falsch! `arr.shift()` muss alle verbleibenden Elemente im Array um 1 nach links kopieren → $O(n)$ pro Entnahme.',
              },
            },
            {
              title: 'Der Ringpuffer (Circular Buffer): O(1)-Queue im festen Array',
              text: 'Wie bekommt man eine **$O(1)$-Queue** mit perfekter Array-Cache-Lokalität? Mit einem **Ringpuffer**! Statt Elemente beim `dequeue` nach links zu schieben, bewegen sich nur zwei Indizes im Kreis: `head` (wo gelesen wird) und `tail` (wo geschrieben wird). Erreicht ein Zeiger das Ende des Arrays der Größe `cap`, springt er per **Modulo** elegant zurück an Index `0`: `tail = (tail + 1) % cap` und `head = (head + 1) % cap`! Beide Operationen sind pures **$O(1)$**.',
              analogy: 'Wie eine analoge Uhr mit 12 Ziffern: Nach 11 Uhr kommt nicht 12, sondern mit `% 12` wieder die 0 — ein endloser Kreis auf begrenztem Platz.',
              takeaway: 'Ringpuffer-Formel: `nextIndex = (index + 1) % capacity` ermöglicht $O(1)$-Queue ohne Verschieben und ohne Zeiger-Overhead.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'In einem Ringpuffer der Kapazität `8` steht `tail` auf Index `7`. Nach einem weiteren `enqueue` steht `tail = (7 + 1) % 8` auf Index {{1}}.',
                answer: ['0'],
                options: ['0', '1', '7', '8'],
                why: '`(7 + 1) % 8 = 8 % 8 = 0` — der Schreibzeiger wickelt sich nahtlos an den Anfang zurück!',
              },
            },
          ],
          figures: [
            {
              caption: 'Stack (LIFO), Queue (FIFO) und Ringpuffer im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Stack vs. Queue vs. Ringpuffer',
                columns: [
                  {
                    title: 'Stack (LIFO)',
                    items: ['Zuletzt rein → zuerst raus', 'push / pop / peek: O(1)', 'Klammerprüfung & Parser', 'Undo/Redo & Call-Stack'],
                  },
                  {
                    title: 'Queue (FIFO)',
                    items: ['Zuerst rein → zuerst raus', 'enqueue / dequeue: O(1)*', 'BFS & Task-Scheduler', '*nur mit Liste oder Ringpuffer!'],
                  },
                  {
                    title: 'Ringpuffer',
                    items: ['Festes Array im Kreis', 'head / tail mit % capacity', 'O(1) ohne Verschieben', 'Ideal für Audio-/Netzwerk-Streams'],
                  },
                ],
              },
            },
            {
              caption: 'Im Ringpuffer (Kapazität 6) wandern head und tail im Kreis, ohne dass Elemente verschoben werden.',
              diagram: {
                type: 'memory',
                title: 'Ringpuffer (cap = 6): Nach Umbruch über Index 5 → 0',
                cells: [
                  { id: 'r0', index: '0', value: 'E', note: 'neu nach Umbruch' },
                  { id: 'r1', index: '1', value: '—', note: 'frei (tail)' },
                  { id: 'r2', index: '2', value: '—', note: 'frei' },
                  { id: 'r3', index: '3', value: 'B', highlight: true, note: 'ältestes (head)' },
                  { id: 'r4', index: '4', value: 'C' },
                  { id: 'r5', index: '5', value: 'D' },
                ],
                pointers: [
                  { label: 'head (lesen)', to: 3 },
                  { label: 'tail (schreiben)', to: 1 },
                ],
              },
            },
          ],
          example: {
            problem: 'Prüfe mit einem Stack Schritt für Schritt, ob der Ausdruck `"{[()]}"` gültig geklammert ist — und vergleiche mit `"{[(])}"`.',
            steps: [
              'Regel: Jede öffnende Klammer `(`, `[`, `{` kommt per `push` auf den Stack. Bei jeder schließenden Klammer holen wir mit `pop` das oberste Element und prüfen, ob es das passende Gegenstück ist.',
              'Für `"{[()]}"`: `{` → Stack `["{"]`; `[` → `["{","["]`; `(` → `["{","[","("]`.',
              'Jetzt kommen die schließenden Zeichen: `)` passt zu `(` (pop) → `["{","["]`; `]` passt zu `[` (pop) → `["{"]`; `}` passt zu `{` (pop) → `[]` (leer!).',
              'Ganz am Ende prüfen wir `stack.length === 0` → **true**! Bei `"{[(])}"` trifft `]` auf oberstes `(` → sofort **false**!',
            ],
            code: 'const pairs = { ")": "(", "]": "[", "}": "{" };\n// Bei schließender Klammer: stack.pop() === pairs[ch]',
            answer: '`"{[()]}"` → `true` (Stack am Ende leer); `"{[(])}"` → `false` (Mismatch bei `]`).',
            checkpoint: {
              afterStep: 3,
              question: 'Warum ist die Abschlussprüfung `return stack.length === 0` am Ende unverzichtbar?',
              options: [
                'Weil Eingaben wie `"((("` nie eine schließende Klammer haben und sonst fälschlich `true` liefern würden',
                'Weil ein Stack sonst nie geleert werden darf',
                'Weil `stack.length` immer größer als 0 sein muss',
              ],
              correct: 0,
              explain: 'Ohne den Leer-Check am Schluss würden ungeschlossene öffnende Klammern wie `"((["` unentdeckt bleiben!',
            },
            whatIf: {
              question: 'Was passiert, wenn der String direkt mit einer schließenden Klammer `")"` beginnt?',
              answer: 'Der Stack ist leer (`stack.length === 0`), `stack.pop()` liefert `undefined !== "("`, und die Funktion gibt sofort korrekt `false` zurück!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jeden Anwendungsfall der passenden Datenstruktur zu: Stack (LIFO) oder Queue (FIFO)?',
              groups: ['Stack (LIFO)', 'Queue (FIFO)'],
              items: [
                { text: 'Undo-Verlauf (Strg+Z) in einem Texteditor', group: 0 },
                { text: 'Drucker-Warteschlange im Büro', group: 1 },
                { text: 'Aufruf-Stapel (Call-Stack) verschachtelter Funktionen', group: 0 },
                { text: 'Kunden-Tickets im Support nach Eingangszeit abarbeiten', group: 1 },
                { text: 'Prüfung korrekt verschachtelter HTML-Tags und Klammern', group: 0 },
                { text: 'Breitensuche (BFS) Ebene für Ebene im Graphen', group: 1 },
              ],
              hints: ['Frag dich: Soll das *neueste* (Stack) oder das *älteste* Element (Queue) zuerst verarbeitet werden?'],
              explain: 'LIFO (Stack) kehrt Reihenfolgen um; FIFO (Queue) erhält die faire Ankunftsreihenfolge.',
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'Ein Ringpuffer hat die feste Kapazität `8`. Der Schreibzeiger `tail` steht aktuell auf Index `6`. Auf welchem Index steht `tail` nach genau **3 weiteren** `enqueue`-Operationen? (Formel: `(6 + 3) % 8`)',
              answer: { type: 'number', value: '1', tolerance: 0 },
              hints: ['Berechne `6 + 3 = 9` und nimm den Rest bei Division durch `8`.'],
              steps: ['`(6 + 3) % 8 = 9 % 8 = 1` (Index-Folge: `6 -> 7 -> 0 -> 1`).'],
            },
            {
              type: 'trace',
              afterBite: 1,
              level: 2,
              prompt: 'Verfolge die Stack-Höhe bei der Verarbeitung des Klammer-Strings `"([()])"`.',
              lang: 'javascript',
              code: `const st = [];
for (const ch of "([()])") {
  if (ch === "(" || ch === "[") {
    st.push(ch);
  } else {
    st.pop();
  }
}
const ok = st.length === 0;`,
              steps: [
                { line: 4, vars: { ch: '(', len: 1, top: '(' }, note: 'Öffnende Klammer ( kommt auf den Stack.' },
                { line: 4, vars: { ch: '[', len: 2, top: '[' }, note: 'Öffnende Klammer [ liegt jetzt oben.' },
                { line: 4, vars: { ch: '(', len: 3, top: '(' }, note: 'Zweite ( erhöht den Stack auf Höhe 3.' },
                { line: 6, vars: { ch: ')', len: 2, top: '[' }, note: 'Schließende ) nimmt die oberste ( herunter.' },
                { line: 6, vars: { ch: ']', len: 1, top: '(' }, note: 'Schließende ] nimmt [ herunter.' },
                { line: 6, vars: { ch: ')', len: 0, top: 'leer' }, note: 'Letzte ) leert den Stack komplett.' },
                { line: 9, vars: { len: 0, ok: true }, output: 'true', note: 'Stack ist leer → ok = true.' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'len', expected: '3', options: ['1', '2', '3', '4'] },
                { stepIndex: 4, ask: 'varValue', varName: 'top', expected: '(', options: ['(', '[', 'leer'] },
              ],
              hints: ['Bei `(` und `[` wächst `len` um 1; bei `)` und `]` schrumpft `len` um 1.'],
              explain: 'Nach `"([("` ist `len === 3`; nach `")"` und `"]"` bleibt nur das erste `"("` ganz unten übrig.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Diese Klammerprüfung scheitert bei bestimmten Eingaben. Finde den Fehler!',
              steps: [
                'function check(s) {',
                '  const st = []; const map = { ")": "(", "]": "[", "}": "{" };',
                '  for (const ch of s) {',
                '    if ("([{".includes(ch)) st.push(ch);',
                '    else if (st.pop() !== map[ch]) return false;',
                '  }',
                '  return true;',
                '}',
              ],
              errorIndex: 6,
              fixes: [
                'Am Ende muss `return st.length === 0;` stehen — sonst liefert `"((["` fälschlich `true`!',
                'In Zeile 4 muss `st.shift(ch)` statt `st.push(ch)` stehen.',
                'Geschweifte Klammern dürfen nicht im Objekt `map` stehen.',
              ],
              correctFix: 0,
              hints: ['Was gibt `check("(((")` aktuell in Zeile 7 zurück?'],
              explain: 'Nur wenn nach der Schleife keine ungeschlossene Klammer mehr auf dem Stack liegt (`st.length === 0`), ist der Ausdruck gültig.',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Klammerprüfung mit Stack',
              task: 'Implementiere `isBalanced(str)`, das für einen String aus `()`, `[]`, `{}` prüft, ob alle Klammern korrekt und in passender Reihenfolge geschlossen sind (`true` / `false`).',
              starter: 'function isBalanced(str) {\n  // Nutze einen Stack (Array mit push/pop)\n  return false;\n}\n',
              tests: [
                { call: 'isBalanced("([{}])")', expected: 'true' },
                { call: 'isBalanced("([)]")', expected: 'false' },
                { call: 'isBalanced("(((")', expected: 'false' },
                { call: 'isBalanced("")', expected: 'true' },
              ],
              hints: [
                'Lege eine Zuordnung `const pairs = { ")": "(", "]": "[", "}": "{" };` an.',
                'Öffnende Klammern auf den Stack legen, bei schließenden mit `stack.pop() !== pairs[ch]` prüfen und am Ende `stack.length === 0` zurückgeben.',
              ],
              solution: 'function isBalanced(str) {\n  const stack = [];\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  for (const ch of str) {\n    if (ch === "(" || ch === "[" || ch === "{") {\n      stack.push(ch);\n    } else if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    }\n  }\n  return stack.length === 0;\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('salg-st1-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 1: Laufzeit, Big-O & Grund-Datenstrukturen',
      intro: '5 kompakte Prüfungsaufgaben zu Big-O, Speicher & amortisierter Analyse, Arrays, Linked Lists, Stacks und Ringpuffern!',
      tasks: [
        {
          type: 'order',
          prompt: 'Ordne die Big-O-Klassen von der schnellsten (oben) bis zur langsamsten (unten).',
          items: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
          hints: ['Konstant → logarithmisch → linear → linearithmisch → quadratisch.'],
        },
        {
          type: 'calc',
          problem: 'Ein Array aus `4-Byte`-Integern beginnt an Speicheradresse `4000`. An welcher Byte-Adresse liegt `arr[15]`?',
          answer: { type: 'number', value: '4060', tolerance: 0 },
          hints: ['Rechne `4000 + 15 * 4`.'],
          steps: ['$4000 + 15 \\cdot 4 = 4060$.'],
        },
        {
          type: 'calc',
          problem: 'In einem Ringpuffer der Kapazität `10` steht `head = 8`. Nach 4 `dequeue`-Schritten steht `head = (8 + 4) % 10` auf welchem Index?',
          answer: { type: 'number', value: '2', tolerance: 0 },
          hints: ['Berechne `12 % 10`.'],
          steps: ['`(8 + 4) % 10 = 12 % 10 = 2`.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Eigenschaft der passenden Datenstruktur zu.',
          groups: ['Array', 'Verkettete Liste', 'Stack (LIFO)'],
          items: [
            { text: 'Indexzugriff `get(i)` in O(1) per Adressrechnung', group: 0 },
            { text: 'Einfügen am Kopf in O(1) ohne Verschieben anderer Elemente', group: 1 },
            { text: 'Klammerprüfung und Undo-Funktion', group: 2 },
            { text: 'Beste CPU-Cache-Lokalität durch lückenlosen Speicher', group: 0 },
          ],
          hints: ['Trenne Speicherlayout (Array vs. Liste) von Zugriffsdisziplin (LIFO).'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 1 sind richtig? (Wähle alle richtigen)',
          options: [
            'Bei Kapazitäts-Verdopplung ist `push()` auf einem dynamischen Array amortisiert $O(1)$.',
            'Die Laufzeit $T(n) = 5n^2 + 200n + 999$ gehört zur Klasse $O(n^2)$.',
            'Eine Queue per `array.shift()` hat für `dequeue` eine Laufzeit von $O(n)$, nicht $O(1)$.',
            'In einer einfach verketteten Liste dauert das Lesen von Element `k` immer $O(1)$.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Hat eine Linked List Direktzugriff auf Index `k`?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 1: Datenstruktur-Architektur für einen Live-Ticket-Shop',
      brief: 'Ein Konzert-Ticket-Shop erwartet 200.000 gleichzeitige Besucher:innen. Entwirf ein sauberes Datenstruktur- und Laufzeitkonzept für drei Kernkomponenten: (1) Warteraum vor dem Checkout, (2) Sitzplatz-Plan mit direkter Platznummer-Abfrage und (3) Rückgängig-Historie im Admin-Saalplan-Editor.',
      steps: [
        'Wähle für jede der drei Komponenten die optimale Datenstruktur aus Stufe 1 (Array, Linked List, Stack, Queue/Ringpuffer) und begründe deine Wahl mit konkreten Big-O-Laufzeiten.',
        'Erkläre, warum `array.shift()` im Warteraum bei 200.000 Besuchern den Server lahmlegen würde (Gesamtlaufzeit!) und wie ein Ringpuffer oder eine Head/Tail-Liste das Problem löst.',
        'Analysiere für die dynamische Buchungsliste kurz Best-/Worst-Case sowie die amortisierte Laufzeit beim Verdoppeln der Kapazität.',
        'Formuliere ein kurzes Fazit zu Time-Space-Tradeoff und Cache-Lokalität beim Sitzplatz-Plan.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Treffende Datenstrukturwahl mit korrekten Big-O-Angaben für alle 3 Komponenten', points: 4 },
        { criterion: 'Begründung gegen array.shift() (O(n²)-Falle) und saubere O(1)-Queue-Alternative', points: 2 },
        { criterion: 'Korrekte Erklärung von Worst-Case vs. amortisiertem O(1) beim dynamischen Array', points: 2 },
        { criterion: 'Klare Einordnung von Cache-Lokalität und Speicher-Zeit-Abwägung', points: 2 },
      ],
      starter: '1. Komponenten & Datenstrukturen:\n- Warteraum: ...\n- Sitzplatz-Plan: ...\n- Admin-Undo: ...\n\n2. Warum kein array.shift():\n...\n\n3. Dynamische Liste & amortisierte Analyse:\n...\n\n4. Cache-Lokalität & Speicher-Zeit-Abwägung:\n...',
      solution:
        '1. Komponenten: (a) Warteraum = FIFO-Queue (Ringpuffer oder verkettete Liste mit head/tail), damit enqueue und dequeue in O(1) laufen und faire Reihenfolge gilt. (b) Sitzplatz-Plan = Array fester Größe, weil jeder Platz direkt per Index `seats[nr]` in O(1) les- und aktualisierbar ist. (c) Admin-Undo = LIFO-Stack (`push`/`pop` in O(1)), da stets die zuletzt gemachte Bearbeitung zuerst rückgängig gemacht wird.\n2. Shift-Falle: Bei 200.000 Besuchern verschiebt jedes `array.shift()` bis zu 200.000 Elemente (O(n) pro Schritt → O(n²) ≈ 2·10¹⁰ Operationen gesamt!). Ein Ringpuffer nutzt `(head + 1) % cap` und bleibt bei O(1) pro Entnahme (O(n) gesamt).\n3. Amortisierte Analyse: Wächst die Buchungsliste bei Überlauf um Faktor 2, kostet ein einzelner Resize im Worst-Case O(n), aber über n Buchungen summieren sich die Kopien auf < n → amortisiert O(1) pro Buchung.\n4. Cache-Lokalität: Das zusammenhängende Sitzplatz-Array liegt kompakt im RAM, vermeidet Pointer-Overhead und lädt Nachbarsitze direkt in den CPU-Cache; bei knapper Latenz lohnt es sich, die Array-Kapazität vorab zu allokieren.',
    },
  };

  /* ============================================================================
     STUFE 2: SUCHEN, SORTIEREN & HASHING
     ============================================================================ */

  const s2: Stage = {
    id: 'salg-st2',
    name: 'Stufe 2: Suchen, Sortieren & Hashing',
    goal: 'Binäre Suche fehlerfrei ohne Off-by-One-Bugs umsetzen, einfache Sortierverfahren (Insertion, Selection, Bubble) von schnellen Teile-und-Herrsche-Verfahren (Merge Sort, Quicksort) abgrenzen und Hash-Tabellen samt Kollisionsbehandlung und Load Factor meistern.',
    sheet: `# Algorithmen & Datenstrukturen Stufe 2 – Spickzettel

- **Lineare vs. Binäre Suche:**
  - **Lineare Suche:** $O(n)$, funktioniert auf jeder Liste (auch unsortiert).
  - **Binäre Suche:** **$O(\\log n)$**, setzt ein **sortiertes Array** (Random Access!) voraus. Pro Schritt halbiert sich der Suchbereich: bei $n = 1.000.000$ genügen maximal **20 Vergleiche**!
  - **Off-by-One-Schutz:** Schleife \`while (lo <= hi)\`, Mitte \`mid = lo + Math.floor((hi - lo) / 2)\`, Grenzen echt verkleinern: \`lo = mid + 1\` bzw. \`hi = mid - 1\` (niemals \`lo = mid\`!).
- **Einfache Sortierverfahren ($O(n^2)$):**
  - **Insertion Sort:** Fügt jedes Element in den bereits sortierten linken Bereich ein. **Stabil**, In-Place, und auf *fast sortierten* Daten blitzschnell (**Best-Case $O(n)$**!).
  - **Selection Sort:** Sucht in jedem Durchgang das Minimum und tauscht es nach vorn. Immer $\\frac{n(n-1)}{2}$ Vergleiche ($O(n^2)$), aber nur maximal $n - 1$ Tausche; **instabil**.
  - **Bubble Sort:** Tauscht falsche Nachbarpaare, sodass das Maximum pro Runde nach rechts „blubbert“. **Stabil**, mit Early-Exit-Flag Best-Case $O(n)$, aber in der Praxis meist langsamer als Insertion Sort.
- **Schnelles Sortieren ($O(n \\log n)$, Teile-und-Herrsche):**
  - **Merge Sort:** Teilt rekursiv in Hälften und führt sortiert zusammen (**Merge**). **Garantiert $O(n \\log n)$** auch im Worst-Case, **stabil**, braucht aber **$O(n)$ Zusatzspeicher**.
  - **Quicksort:** Wählt ein **Pivot**, partitioniert in $\\le \\text{Pivot}$ und $> \\text{Pivot}$. Durchschnitt **$O(n \\log n)$**, In-Place ($O(\\log n)$ Stack), extrem Cache-schnell, **instabil**. Achtung: Bei naiver Pivot-Wahl auf sortierten Daten droht **Worst-Case $O(n^2)$** → Zufalls-Pivot oder Median-of-Three nutzen!
  - **Stabilität:** Ein Sortierverfahren ist **stabil**, wenn Elemente mit gleichem Schlüssel ihre ursprüngliche Reihenfolge behalten (wichtig beim Mehrspalten-Sortieren!).
- **Hash-Tabellen (Hash Maps / Sets):**
  - Bildet Schlüssel per deterministischer **Hash-Funktion** auf Bucket-Index \`hash(key) % m\` ab → durchschnittlich **$O(1)$** für Suchen, Einfügen, Löschen!
  - **Kollisionen:** Zwei Schlüssel treffen denselben Bucket. Lösungen: **Separate Chaining** (Liste pro Bucket) oder **Open Addressing / Linear Probing** (nächsten freien Slot im Array suchen).
  - **Load Factor $\\alpha = n / m$:** Verhältnis von Einträgen $n$ zu Buckets $m$. Überschreitet $\\alpha$ typischerweise **0,75**, erfolgt **Rehashing** (Tabelle verdoppeln und alle Schlüssel neu einordnen).`,
    lessons: [
      /* ---------- Lektion 5 ---------- */
      {
        id: 'salg-l5',
        title: 'Lineare vs. Binäre Suche (O(log n)) & typische Off-by-One-Fehler',
        goal: 'Die Halbierungs-Kraft der Binären Suche verstehen, Grenzen (lo, mid, hi) sicher tracen, Off-by-One-Endlosschleifen erkennen und Binäre Suche fehlerfrei coden.',
        set: makeSet('salg-l5-set', now, {
          kind: 'java',
          topic: 'Lineare vs. Binäre Suche & Off-by-One-Fallen',
          intro: 'Aus 1.000.000 Vergleichen werden 20: Warum Binäre Suche einer der elegantesten Tricks der Informatik ist — und an welchen 3 Stellen fast jeder einen Bug einbaut.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Endlosschleife in der Produkt-Suche aufspüren',
            role: 'Senior Debugging-Engineer',
            setting: 'Ein Entwickler hat die lineare Suche durch Binäre Suche ersetzt — doch bei fehlenden Artikelnummern friert der Browser in einer Endlosschleife ein!',
            goal: 'Binäre Suche mathematisch durchdringen, klassische Off-by-One-Bugs entlarven und die saubere Standard-Variante implementieren.',
          },
          glossary: [
            { term: 'Binäre Suche', def: 'Suchverfahren auf einem sortierten Array, das in jedem Schritt die Mitte prüft und eine ganze Hälfte ausschließt — Laufzeit O(log n).' },
            { term: 'Off-by-One-Fehler', def: 'Ein klassischer Index- oder Grenz-Fehler um genau 1 (z. B. `<` statt `<=` oder `mid` statt `mid + 1`), der zu falschen Ergebnissen oder Endlosschleifen führt.' },
            { term: 'Schleifeninvariante', def: 'Eine Bedingung, die vor und nach jedem Schleifendurchlauf wahr bleibt: Falls das Ziel existiert, liegt es garantiert im Intervall [lo, hi].' },
            { term: 'Integer Overflow (Mitte)', def: 'In Sprachen mit 32-Bit-Integern kann `(lo + hi) / 2` überlaufen; `lo + Math.floor((hi - lo) / 2)` bleibt stets sicher.' },
          ],
          hook: {
            title: 'Erst tippen: Zahlenraten zwischen 1 und 1.000',
            text: 'Ich denke mir eine ganze Zahl zwischen `1` und `1.000`. Nach jedem Tipp sage ich nur „zu klein“, „zu groß“ oder „Treffer!“. Wie viele Tipps brauchst du im **allerungünstigsten Fall** höchstens, wenn du immer exakt die Mitte rätst?',
            analogy: 'Wie beim Aufschlagen eines Lexikons: Jede einzelne Frage streicht sofort die halbe Restmenge weg!',
            check: {
              type: 'choice',
              q: 'Wie viele Versuche genügen bei geschicktem Halbieren garantiert für eine Zahl zwischen `1` und `1.000`?',
              options: ['Maximal 10 Versuche', 'Maximal 50 Versuche', 'Maximal 500 Versuche'],
              correct: 0,
              why: '$2^{10} = 1024 > 1000$: Nach spätestens 10 Halbierungen ist genau noch 1 einzige Zahl übrig!',
            },
          },
          bites: [
            {
              title: 'Die Superkraft des Halbierens: O(n) vs. O(log n)',
              text: 'Die **lineare Suche** prüft Element für Element von links nach rechts ($O(n)$) — funktioniert dafür immer, auch bei chaotischen Listen. Sobald die Daten aber **sortiert in einem Array** liegen, zündet die **Binäre Suche** den Turbo: Wir schauen direkt in die Mitte `mid`. Ist `arr[mid] === target`, sind wir fertig! Ist `arr[mid] < target`, werfen wir die *gesamte linke Hälfte inklusive `mid`* weg; ist `arr[mid] > target`, verwerfen wir die rechte Hälfte. Aus `1.000.000` Einträgen werden `500.000 -> 250.000 -> ... -> 1` in höchstens **20 Schritten ($O(\\log n)$)**!',
              analogy: 'Statt 1.000.000 Karteikarten einzeln durchzugehen, schlägst du die Mitte auf und wirfst mit einem einzigen Blick 500.000 Karten aus dem Rennen.',
              takeaway: 'Binäre Suche braucht zwingend (1) sortierte Daten und (2) $O(1)$-Indexzugriff (Array) — dann schrumpft die Suche auf $O(\\log n)$.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Warum funktioniert klassische Binäre Suche auf einer **einfach verketteten Liste** *nicht* in $O(\\log n)$?',
                options: [
                  'Weil man die Mitte `mid` in einer verketteten Liste nicht in $O(1)$ anspringen kann — man müsste erst $O(n)$ Schritte hinlaufen',
                  'Weil verkettete Listen niemals Zahlen speichern können',
                  'Weil man verkettete Listen nicht sortieren kann',
                ],
                correct: 0,
                why: 'Ohne $O(1)$-Random-Access (wie im Array) kostet schon das Finden des ersten Mittelpunkts $O(n)$!',
              },
            },
            {
              title: 'Die Schleifeninvariante: [lo, hi] inklusive halten',
              text: 'Saubere Binäre Suche folgt einem glasklaren Vertrag (**Invariante**): *„Wenn `target` im Array liegt, dann garantiert im geschlossenen Intervall `[lo, hi]`.“* Deshalb starten wir mit `lo = 0` und `hi = arr.length - 1`. Solange noch mindestens ein Kandidat im Intervall liegt, gilt **`lo <= hi`**. In jeder Runde berechnen wir `mid = lo + Math.floor((hi - lo) / 2)`. Passt `arr[mid]` nicht, wissen wir sicher, dass `mid` es *nicht* ist — also schließen wir `mid` konsequent aus: **`lo = mid + 1`** oder **`hi = mid - 1`**!',
              analogy: 'Wenn du weißt, dass der gesuchte Schlüssel nicht in Fach 5 liegt, durchsuchst du beim nächsten Mal ab Fach 6 (oder bis Fach 4) — nie wieder inklusive Fach 5!',
              takeaway: 'Goldene Formel: `while (lo <= hi)`, `mid = lo + Math.floor((hi - lo) / 2)`, und echt verschieben mit `mid + 1` / `mid - 1`.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'In der Binären Suche mit geschlossenem Intervall `[lo, hi]` muss die Schleifenbedingung `while (lo {{1}} hi)` lauten, damit auch ein einzelnes Restelement (`lo === hi`) geprüft wird.',
                answer: ['<='],
                options: ['<', '<=', '===', '!='],
                why: 'Bei `lo === hi` liegt noch genau ein letztes Element im Suchbereich — mit `<` würde genau dieses Element übersprungen!',
              },
            },
            {
              title: 'Die 3 klassischen Off-by-One-Bugs (und wie du sie vermeidest)',
              text: 'Selbst erfahrene Programmierer:innen stolpern bei Binärer Suche über drei berühmte Fallen: **(1)** `while (lo < hi)` statt `lo <= hi` → ein gesuchter Wert an der letzten verbliebenen Position wird übersehen! **(2)** `lo = mid` oder `hi = mid` statt `mid + 1` / `mid - 1` → wenn `lo` und `hi` nebeneinander liegen (`lo = 4, hi = 5 -> mid = 4`), bewegt sich `lo = mid` nie weiter → **Endlosschleife!** **(3)** `(lo + hi) / 2` ohne `Math.floor(...)` (in JS entsteht eine Kommazahl wie `2.5` → `arr[2.5]` ist `undefined`!) oder in 32-Bit-Sprachen (Java/C++) droht Integer-Overflow bei sehr großen Indizes.',
              analogy: 'Ein Off-by-One-Fehler ist wie eine Schere, die einen Millimeter vor dem Faden stoppt — das Stück fällt nie ab und du schneidest endlos weiter.',
              takeaway: 'Teste Binäre Suche immer an 4 Pflichtfällen: erstes Element, letztes Element, Element fehlt, und leeres Array `[]`.',
              pitfall: 'In JavaScript liefert `(0 + 1) / 2` die Kommazahl `0.5`! Immer `Math.floor(...)` (oder `lo + ((hi - lo) >> 1)`) verwenden.',
              check: {
                type: 'tf',
                statement: 'Wenn man bei `arr[mid] < target` versehentlich `lo = mid` statt `lo = mid + 1` schreibt, kann die Binäre Suche in einer Endlosschleife hängen bleiben.',
                answer: true,
                why: 'Stimmt genau! Sobald `lo === mid` (z. B. `lo = 2, hi = 3 -> mid = 2`), ändert `lo = mid` nichts mehr und die Schleife dreht ewig.',
              },
            },
          ],
          figures: [
            {
              caption: 'Wann lohnt sich Lineare Suche, wann Binäre Suche?',
              diagram: {
                type: 'compare',
                title: 'Lineare Suche vs. Binäre Suche',
                columns: [
                  {
                    title: 'Lineare Suche',
                    items: ['Laufzeit: O(n)', 'Keine Sortierung nötig', 'Funktioniert auf Array & Liste', 'Ideal für sehr kleine oder einmalige Suchen'],
                  },
                  {
                    title: 'Binäre Suche',
                    items: ['Laufzeit: O(log n)', 'Erfordert sortiertes Array', 'Braucht O(1)-Indexzugriff', '20 Schritte statt 1.000.000!'],
                  },
                ],
              },
            },
            {
              caption: 'Der exakte Entscheidungskreislauf einer fehlerfreien Binären Suche.',
              diagram: {
                type: 'flow',
                title: 'Binäre Suche: Ein Durchlauf der while (lo <= hi)-Schleife',
                steps: [
                  'mid = lo + floor((hi - lo) / 2)',
                  'Vergleiche arr[mid] mit target',
                  'Gleich? → return mid (Treffer!)',
                  'arr[mid] < target? → lo = mid + 1',
                  'arr[mid] > target? → hi = mid - 1',
                ],
              },
            },
          ],
          example: {
            problem: 'Suche die Zahl `23` per Binärer Suche im sortierten Array `[2, 5, 8, 12, 16, 23, 38]` (Indizes `0..6`).',
            steps: [
              'Start: `lo = 0, hi = 6`. Mitte: `mid = 0 + Math.floor((6 - 0) / 2) = 3`. Wert `arr[3] = 12 < 23` → linke Hälfte weg: `lo = 3 + 1 = 4`.',
              'Runde 2: `lo = 4, hi = 6`. Mitte: `mid = 4 + Math.floor((6 - 4) / 2) = 5`. Wert `arr[5] = 23 === 23` → **Treffer an Index 5!**',
              'Ergebnis nach nur **2 Vergleichen** (lineare Suche hätte 6 Vergleiche gebraucht).',
            ],
            code: 'let lo = 0, hi = arr.length - 1;\nwhile (lo <= hi) {\n  const mid = lo + Math.floor((hi - lo) / 2);\n  if (arr[mid] === target) return mid;\n  if (arr[mid] < target) lo = mid + 1;\n  else hi = mid - 1;\n}\nreturn -1;',
            answer: 'Index `5` nach nur 2 Vergleichen (`mid = 3`, dann `mid = 5`).',
            checkpoint: {
              afterStep: 0,
              question: 'Warum setzen wir nach `arr[3] = 12 < 23` die linke Grenze auf `lo = 4` und nicht auf `lo = 3`?',
              options: [
                'Weil `arr[3]` bereits geprüft wurde und sicher zu klein ist — so schrumpft `[lo, hi]` garantiert weiter',
                'Weil Index 3 ungerade ist',
                'Weil Binäre Suche immer alle geraden Indizes überspringt',
              ],
              correct: 0,
              explain: 'Da `arr[3] = 12 < 23` und das Array sortiert ist, können weder Index `3` noch `0..2` den Wert `23` enthalten.',
            },
            whatIf: {
              question: 'Was passiert im selben Array, wenn du nach `20` (nicht enthalten) suchst?',
              answer: 'Runde 1: `mid = 3 (12 < 20)` → `lo = 4`. Runde 2: `mid = 5 (23 > 20)` → `hi = 4`. Runde 3: `lo = 4, hi = 4, mid = 4 (16 < 20)` → `lo = 5`. Jetzt ist `lo = 5 > hi = 4` → Schleife bricht ab und gibt sauber `-1` zurück!',
            },
          },
          labs: [
            {
              type: 'algo',
              algo: 'bst',
              ask: 'Erlebe das Halbierungsprinzip interaktiv im Suchbaum-Labor: Bei jedem Knoten entscheidest du „links“ oder „rechts“ und halbierst so den verbleibenden Suchraum!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Ein sortiertes Array hat genau $n = 1024$ Elemente. Wie oft lässt sich $1024$ exakt halbieren, bis man bei $1$ ankommt (d. h. was ist $\\log_2(1024)$)?',
              answer: { type: 'number', value: '10', tolerance: 0 },
              hints: ['Welche Zweierpotenz $2^k$ ergibt genau $1024$? ($2^8 = 256, 2^9 = 512, \\dots$)'],
              steps: ['$2^{10} = 1024$, also $\\log_2(1024) = 10$.'],
            },
            {
              type: 'trace',
              afterBite: 1,
              level: 2,
              prompt: 'Verfolge die Binäre Suche nach `target = 16` im Array `arr = [2, 5, 8, 12, 16, 23, 38]`!',
              lang: 'javascript',
              code: `let lo = 0, hi = 6;
while (lo <= hi) {
  let mid = lo + Math.floor((hi - lo) / 2);
  if (arr[mid] === 16) return mid;
  if (arr[mid] < 16) lo = mid + 1;
  else hi = mid - 1;
}
return -1;`,
              steps: [
                { line: 1, vars: { lo: 0, hi: 6 }, note: 'Initialisierung des Suchintervalls [0..6].' },
                { line: 3, vars: { lo: 0, hi: 6, mid: 3, val: 12 }, note: 'mid = 3, arr[3] = 12.' },
                { line: 5, vars: { lo: 4, hi: 6, mid: 3 }, note: '12 < 16 → lo wird auf mid + 1 = 4 gesetzt.' },
                { line: 3, vars: { lo: 4, hi: 6, mid: 5, val: 23 }, note: 'mid = 5, arr[5] = 23.' },
                { line: 6, vars: { lo: 4, hi: 4, mid: 5 }, note: '23 > 16 → hi wird auf mid - 1 = 4 gesetzt.' },
                { line: 3, vars: { lo: 4, hi: 4, mid: 4, val: 16 }, note: 'mid = 4, arr[4] = 16.' },
                { line: 4, vars: { lo: 4, hi: 4, mid: 4 }, output: '4', note: 'arr[4] === 16 → Treffer! Rückgabe 4.' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'lo', expected: '4', options: ['3', '4', '5'] },
                { stepIndex: 4, ask: 'varValue', varName: 'hi', expected: '4', options: ['3', '4', '5', '6'] },
              ],
              hints: ['Rechne nach jedem Vergleich: `arr[mid] < 16` schiebt `lo = mid + 1`; `arr[mid] > 16` schiebt `hi = mid - 1`.'],
              explain: 'Erst engt `lo` auf `4` ein (`[4..6]`), dann engt `hi` auf `4` ein (`[4..4]`), und schließlich trifft `mid = 4` exakt die `16`!',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Diese Binäre Suche hängt bei `binarySearch([1, 4, 9], 9)` oder fehlenden Werten in einer Endlosschleife! Finde die fehlerhafte Zeile.',
              steps: [
                'let lo = 0, hi = arr.length - 1;',
                'while (lo <= hi) {',
                '  const mid = lo + Math.floor((hi - lo) / 2);',
                '  if (arr[mid] === target) return mid;',
                '  if (arr[mid] < target) lo = mid;',
                '  else hi = mid - 1;',
                '}',
              ],
              errorIndex: 4,
              fixes: [
                'In Zeile 5 muss `lo = mid + 1` stehen — bei `lo = mid` bleibt die Schleife bei `[1, 2]` (lo=1, hi=2, mid=1) für immer stehen!',
                'In Zeile 1 muss `hi = arr.length` statt `arr.length - 1` stehen.',
                'In Zeile 2 muss `while (lo === hi)` stehen.',
              ],
              correctFix: 0,
              hints: ['Prüfe, was passiert, wenn `lo = 1, hi = 2` gilt: `mid` ist `1`, und `lo = mid` lässt `lo` unverändert bei `1`!'],
              explain: 'Da `arr[mid]` bereits als zu klein ausgeschlossen wurde, muss `lo` echt weiterwandern: `lo = mid + 1`.',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 2,
              title: 'Binäre Suche implementieren',
              task: 'Implementiere `binarySearch(arr, target)` für ein aufsteigend sortiertes Zahlen-Array. Gib den Index von `target` zurück — oder `-1`, falls `target` nicht enthalten ist.',
              starter: 'function binarySearch(arr, target) {\n  // Nutze lo, hi und mid in O(log n)\n  return -1;\n}\n',
              tests: [
                { call: 'binarySearch([2, 5, 8, 12, 16, 23, 38], 23)', expected: '5' },
                { call: 'binarySearch([2, 5, 8, 12, 16, 23, 38], 2)', expected: '0' },
                { call: 'binarySearch([2, 5, 8, 12, 16, 23, 38], 15)', expected: '-1' },
                { call: 'binarySearch([], 7)', expected: '-1' },
              ],
              hints: [
                'Starte mit `let lo = 0, hi = arr.length - 1;` und `while (lo <= hi)`.',
                'Berechne `const mid = lo + Math.floor((hi - lo) / 2);` und aktualisiere `lo = mid + 1` bzw. `hi = mid - 1`.',
              ],
              solution: 'function binarySearch(arr, target) {\n  let lo = 0;\n  let hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = lo + Math.floor((hi - lo) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Lineare und Binäre Suche treffen zu? (Wähle alle richtigen)',
              options: [
                'Binäre Suche benötigt höchstens $O(\\log n)$ Vergleiche, setzt aber ein sortiertes Array voraus.',
                'Wenn man eine unsortierte Liste nur ein einziges Mal durchsuchen will, ist Lineare Suche ($O(n)$) schneller als erst zu sortieren ($O(n \\log n)$) und dann binär zu suchen.',
                'Die Formel `lo + Math.floor((hi - lo) / 2)` vermeidet in 32-Bit-Sprachen den Overflow von `(lo + hi) / 2`.',
                'Binäre Suche funktioniert ohne Änderungen auch auf völlig unsortierten Arrays.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 2: Wann lohnt sich das einmalige Vorsortieren erst? Bei vielen wiederholten Suchanfragen!'],
              explain: 'Sortieren kostet $O(n \\log n)$ — für genau eine Suche ist Lineare Suche ($O(n)$) günstiger; ab vielen Suchen zahlt sich Sortieren + Binäre Suche gewaltig aus!',
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'salg-l6',
        title: 'Einfache Sortierverfahren: Insertion Sort, Selection Sort & Bubble Sort',
        goal: 'Die drei klassischen O(n²)-Sortierverfahren Schritt für Schritt nachvollziehen, Stabilität und Fast-Sortiert-Verhalten vergleichen und Insertion Sort in JavaScript coden.',
        set: makeSet('salg-l6-set', now, {
          kind: 'java',
          topic: 'Insertion Sort, Selection Sort & Bubble Sort',
          intro: 'Alle drei liegen im Worst-Case in O(n²) — und doch steckt genau eines von ihnen heimlich in modernen Top-Sortieralgorithmen wie Timsort! Welches und warum?',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Sortier-Benchmark im interaktiven Algo-Labor',
            role: 'Algorithmik-Coach',
            setting: 'Du testest im Labor, wie sich Insertion, Selection und Bubble Sort auf zufälligen vs. fast sortierten Daten verhalten.',
            goal: 'Alle drei Verfahren durchschauen, ihre Vergleiche und Swaps einschätzen und Insertion Sort sauber implementieren.',
          },
          glossary: [
            { term: 'Insertion Sort', def: 'Baut links einen sortierten Bereich auf und schiebt das nächste Element (`key`) an die passende Stelle ein — Best-Case O(n)!' },
            { term: 'Selection Sort', def: 'Wählt in jeder Runde das kleinste noch unsortierte Element und tauscht es direkt an die nächste Zielposition.' },
            { term: 'Bubble Sort', def: 'Vergleicht benachbarte Paare und tauscht sie bei falscher Reihenfolge, sodass große Werte schrittweise nach rechts wandern.' },
            { term: 'Stabiles Sortieren', def: 'Elemente mit gleichem Sortierschlüssel behalten garantiert ihre ursprüngliche relative Reihenfolge bei.' },
          ],
          hook: {
            title: 'Erst tippen: Wie sortierst du Spielkarten auf der Hand?',
            text: 'Du ziehst eine neue Spielkarte nach der anderen vom Stapel und steckst jede neue Karte sofort an die richtige Stelle zwischen deinen bereits geordneten Karten. Welcher Algorithmus ist das?',
            analogy: 'Genau diese intuitive Handbewegung heißt in der Informatik **Insertion Sort** (Sortieren durch Einfügen)!',
            check: {
              type: 'choice',
              q: 'Welcher Sortieralgorithmus arbeitet genau wie das Einsortieren neuer Spielkarten auf der Hand?',
              options: ['Insertion Sort', 'Selection Sort', 'Bubble Sort'],
              correct: 0,
              why: 'Bei **Insertion Sort** bleibt der linke Teil jederzeit sortiert, und jedes neue Element wird passend eingefügt.',
            },
          },
          bites: [
            {
              title: 'Insertion Sort: Der geheime Favorit für kleine & fast sortierte Arrays',
              text: 'Bei **Insertion Sort** gilt der linke Teil `arr[0..i-1]` stets als sortiert. Wir greifen uns `key = arr[i]` und schieben alle größeren Elemente links davon eins nach rechts (`arr[j + 1] = arr[j]`), bis die Lücke passt — dort legen wir `key` ab. Im Worst-Case (umgekehrt sortiert) braucht das **$O(n^2)$**, doch auf **fast sortierten Daten** bricht die innere `while`-Schleife sofort ab → **Best-Case $O(n)$**! Zudem ist Insertion Sort **stabil** und **In-Place** — genau deshalb nutzt selbst Pythons & Javas **Timsort** für kleine Teilblöcke Insertion Sort!',
              analogy: 'Wie ein Bücherregal, das schon alphabetisch steht: Ein einziges neues Buch einschieben geht ruckzuck, ohne das ganze Regal neu auszupacken.',
              takeaway: 'Insertion Sort = stabil, In-Place, Worst-Case $O(n^2)$, aber bei kleinen oder fast sortierten Listen mit $O(n)$ unschlagbar!',
              figure: 1,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Wie schnell läuft Insertion Sort auf einem bereits komplett aufsteigend sortierten Array der Länge `n`?',
                options: ['O(n) — nur 1 Vergleich pro Element, 0 Verschiebungen', 'O(n²)', 'O(n log n)'],
                correct: 0,
                why: 'Für jedes `i` von `1` bis `n - 1` ist `arr[i - 1] <= key`, die innere Schleife startet gar nicht → nur `n - 1` Vergleiche ($O(n)$)!',
              },
            },
            {
              title: 'Selection Sort: Minimale Tausche, aber blind für Vor-Sortierung',
              text: '**Selection Sort** geht radikal simpel vor: Suche im Restbereich `[i..n-1]` das **kleinste Element** und tausche es mit `arr[i]`. Das hat einen hübschen Vorteil: Es gibt höchstens **`n - 1` Tausche (Swaps)** — nützlich, wenn Schreiben extrem teuer ist. Aber der Nachteil wiegt schwer: Selbst auf einem *bereits perfekt sortierten* Array durchsucht Selection Sort stur den gesamten Rest → **immer** $\\frac{n(n-1)}{2}$ Vergleiche (**Best-Case = Worst-Case = $O(n^2)$**)! Außerdem ist es wegen weiter Sprünge beim Tauschen **instabil**.',
              analogy: 'Wie beim Auswählen des kleinsten Spielers aus einer Reihe: Selbst wenn alle schon nach Größe stehen, misst du jedes Mal wieder die komplette Reihe nach.',
              takeaway: 'Selection Sort spart Tausche (max. $n - 1$), macht aber *immer* $O(n^2)$ Vergleiche und ist instabil.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Selection Sort erkennt automatisch, wenn ein Array bereits sortiert ist, und terminiert dann in $O(n)$.',
                answer: false,
                why: 'Falsch! Selection Sort muss in jedem Durchgang den kompletten unsortierten Rest prüfen, um sicher das Minimum zu finden → immer $O(n^2)$ Vergleiche.',
              },
            },
            {
              title: 'Bubble Sort: Anschaulich, stabil — aber im Alltag abgeschlagen',
              text: '**Bubble Sort** läuft wiederholt über Nachbarpaare `(arr[j], arr[j + 1])` und tauscht sie, falls `arr[j] > arr[j + 1]`. Nach Runde 1 sitzt garantiert das größte Element ganz rechts, nach Runde 2 das zweitgrößte usw. Mit einem `swapped`-Flag (Abbruch, sobald eine Runde ohne Tausch bleibt) erreicht Bubble Sort im Best-Case ebenfalls **$O(n)$** und ist **stabil**. Dennoch ist es im Durchschnitt langsamer als Insertion Sort, weil es statt sauberer Verschiebungen deutlich mehr komplette 3-Schritt-Tausche ausführt.',
              analogy: 'Wie schwere Luftblasen in einem Glas, die schrittweise bis ganz nach oben aufsteigen — anschaulich zum Lernen, aber im echten Code ersetzt man es durch Insertion Sort oder $O(n \\log n)$-Verfahren.',
              takeaway: 'Bubble Sort ist lehrreich und stabil, wird aber in der Praxis von Insertion Sort (bei kleinen Daten) und Merge/Quicksort (bei großen Daten) klar geschlagen.',
              labIndex: 1,
              check: {
                type: 'choice',
                q: 'Welche Eigenschaft teilen **Insertion Sort** und **Bubble Sort**, die dem klassischen **Selection Sort** fehlt?',
                options: [
                  'Beide sind stabil (gleiche Schlüssel behalten ihre Reihenfolge)',
                  'Beide laufen im Worst-Case in O(n log n)',
                  'Beide benötigen O(n) Zusatzspeicher',
                ],
                correct: 0,
                why: 'Insertion Sort und Bubble Sort vergleichen bzw. verschieben nur benachbarte Elemente bei strikt `>` — gleiche Werte überholen sich nie (stabil).',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei einfachen O(n²)-Verfahren im direkten Technik-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Insertion vs. Selection vs. Bubble Sort',
                columns: [
                  {
                    title: 'Insertion Sort',
                    items: ['Best-Case: O(n) (fast sortiert!)', 'Worst-Case: O(n²)', 'Stabil: Ja · In-Place: Ja', 'Praxis-Sieger für kleine n'],
                  },
                  {
                    title: 'Selection Sort',
                    items: ['Best-Case: O(n²) (immer!)', 'Worst-Case: O(n²)', 'Stabil: Nein · In-Place: Ja', 'Maximal n - 1 Tausche'],
                  },
                  {
                    title: 'Bubble Sort',
                    items: ['Best-Case: O(n) (mit Flag)', 'Worst-Case: O(n²)', 'Stabil: Ja · In-Place: Ja', 'Viele Swaps → eher Lehrzweck'],
                  },
                ],
              },
            },
            {
              caption: 'Insertion Sort baut links Schritt für Schritt den sortierten Bereich auf.',
              diagram: {
                type: 'table',
                title: 'Insertion Sort Schritt-für-Schritt auf [5, 2, 4, 1, 3]',
                headers: ['Schritt', 'key', 'Array danach', 'Sortierter Präfix'],
                rows: [
                  ['Start', '—', '[5, 2, 4, 1, 3]', '[5]'],
                  ['i = 1', '2', '[2, 5, 4, 1, 3]', '[2, 5]'],
                  ['i = 2', '4', '[2, 4, 5, 1, 3]', '[2, 4, 5]'],
                  ['i = 3', '1', '[1, 2, 4, 5, 3]', '[1, 2, 4, 5]'],
                  ['i = 4', '3', '[1, 2, 3, 4, 5]', '[1, 2, 3, 4, 5]'],
                ],
              },
            },
          ],
          example: {
            problem: 'Sortiere das Array `[6, 3, 5, 1]` mit **Insertion Sort** und zähle, wie viele Elemente insgesamt nach rechts verschoben werden.',
            steps: [
              '`i = 1`, `key = 3`: `6 > 3` → `6` rückt auf Index 1 (1 Verschiebung), `3` kommt auf Index 0 → `[3, 6, 5, 1]`.',
              '`i = 2`, `key = 5`: `6 > 5` → `6` rückt auf Index 2 (1 Verschiebung); `3 > 5` ist falsch → Stopp! `5` kommt auf Index 1 → `[3, 5, 6, 1]`.',
              '`i = 3`, `key = 1`: `6`, `5` und `3` sind alle `> 1` → 3 Verschiebungen nach rechts, `1` landet an Index 0 → `[1, 3, 5, 6]`.',
              'Insgesamt: $1 + 1 + 3 = 5$ Verschiebungen (entspricht exakt der Anzahl der „Inversionen“ im Start-Array!).',
            ],
            code: 'for (let i = 1; i < a.length; i++) {\n  const key = a[i];\n  let j = i - 1;\n  while (j >= 0 && a[j] > key) {\n    a[j + 1] = a[j];\n    j--;\n  }\n  a[j + 1] = key;\n}',
            answer: 'Sortiert: `[1, 3, 5, 6]` mit exakt **5 Verschiebungen**.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum prüfen wir in `while (j >= 0 && a[j] > key)` strikt `>` und nicht `>=`?',
              options: [
                'Damit gleiche Werte nicht unnötig verschoben werden — genau das bewahrt die Stabilität!',
                'Weil `>=` in JavaScript ein Syntaxfehler ist',
                'Damit der Algorithmus absteigend sortiert',
              ],
              correct: 0,
              explain: 'Bei `a[j] === key` stoppt `>` sofort, sodass das spätere Element *hinter* dem früheren bleibt → stabil!',
            },
            whatIf: {
              question: 'Was ändert sich, wenn `a` anfangs schon fast sortiert ist, z. B. `[1, 3, 5, 6]` mit nur einem falschen Nachbarpaar `[1, 5, 3, 6]`?',
              answer: 'Dann gibt es nur eine einzige Verschiebung (`5` nach rechts) und insgesamt nur 4 Vergleiche — Insertion Sort läuft praktisch linear in $O(n)$!',
            },
          },
          labs: [
            {
              type: 'algo',
              algo: 'insertion',
              interactive: true,
              ask: 'Trainiere Insertion Sort im „Du bist der Algorithmus!“-Modus: Markiere die Verschiebungen und achte auf Vergleiche vs. Swaps!',
            },
            {
              type: 'algo',
              algo: 'bubble',
              ask: 'Vergleiche im Algo-Labor Bubble Sort auf demselben Array: Beobachte, wie das Maximum pro Durchgang ganz nach rechts wandert.',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Bringe die Schritte einer einzelnen Runde (`i`) von **Insertion Sort** in die exakte Reihenfolge.',
              items: [
                'Aktuelles Element als `key = a[i]` merken und `j = i - 1` setzen',
                'Prüfen, ob `j >= 0` und `a[j] > key` gilt',
                'Das größere Element `a[j]` um eine Position nach rechts (`a[j + 1]`) verschieben und `j--`',
                'Nach Schleifenende `key` in die entstandene Lücke `a[j + 1]` einsetzen',
              ],
              hints: ['Zuerst `key` sichern, dann größere Elemente nach rechts schieben, zuletzt `key` ablegen.'],
              explain: 'Erst durch das Sichern von `key` können die größeren Elemente gefahrlos nach rechts überschrieben werden.',
            },
            {
              type: 'trace',
              afterBite: 0,
              level: 2,
              prompt: 'Verfolge die `i = 2`-Runde von Insertion Sort auf `a = [3, 8, 5]`!',
              lang: 'javascript',
              code: `const a = [3, 8, 5];
let key = a[2];
let j = 1;
while (j >= 0 && a[j] > key) {
  a[j + 1] = a[j];
  j--;
}
a[j + 1] = key;`,
              steps: [
                { line: 2, vars: { key: 5, j: '—', a: '[3,8,5]' }, note: 'key erhält den Wert a[2] = 5.' },
                { line: 3, vars: { key: 5, j: 1, a: '[3,8,5]' }, note: 'j startet links von i = 2 bei Index 1.' },
                { line: 5, vars: { key: 5, j: 1, a: '[3,8,8]' }, note: 'a[1] = 8 > 5 → 8 wird auf Index 2 verschoben.' },
                { line: 6, vars: { key: 5, j: 0, a: '[3,8,8]' }, note: 'j wird auf 0 verringert; im nächsten Check ist a[0] = 3 > 5 falsch!' },
                { line: 8, vars: { key: 5, j: 0, a: '[3,5,8]' }, output: '[3,5,8]', note: 'key = 5 wird an Position j + 1 = 1 eingefügt.' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'a', expected: '[3,8,8]', options: ['[3,5,8]', '[3,8,8]', '[5,8,8]'] },
                { stepIndex: 3, ask: 'nextLine', expected: '8', options: ['5', '6', '8'] },
              ],
              hints: ['Solange `a[j] > 5`, rückt `a[j]` nach rechts; bei `a[0] = 3` bricht die `while`-Schleife ab und springt zu Zeile 8!'],
              explain: 'Nach dem Verschieben von `8` ist `a[0] = 3 <= 5`, daher verlässt der Code die Schleife und legt `5` an `a[0 + 1]` ab.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jede Eigenschaft dem am besten passenden einfachen Sortierverfahren zu.',
              groups: ['Insertion Sort', 'Selection Sort', 'Bubble Sort'],
              items: [
                { text: 'Wird von Timsort in Python & Java für kleine Teilblöcke genutzt', group: 0 },
                { text: 'Macht garantiert höchstens n - 1 Tausche, ist aber instabil', group: 1 },
                { text: 'Tauscht direkt benachbarte Elemente, bis das Maximum nach rechts wandert', group: 2 },
                { text: 'Führt selbst auf bereits sortierten Daten immer O(n²) Vergleiche aus', group: 1 },
                { text: 'Fügt jedes neue Element direkt in einen links wachsenden sortierten Präfix ein', group: 0 },
              ],
              hints: ['Selection = wenige Swaps, aber immer O(n²) Vergleiche; Insertion = Karten auf der Hand; Bubble = Nachbarpaare.'],
              explain: 'Alle drei liegen im Worst-Case bei $O(n^2)$, unterscheiden sich aber deutlich in Stabilität, Swaps und Verhalten auf fast sortierten Daten.',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Selection Sort vergleicht für ein Array der Länge $n$ immer exakt $\\frac{n(n-1)}{2}$ Paare. Wie viele Vergleiche sind das für $n = 6$ Elemente?',
              answer: { type: 'number', value: '15', tolerance: 0 },
              hints: ['Berechne $5 + 4 + 3 + 2 + 1 = \\frac{6 \\cdot 5}{2}$.'],
              steps: ['$\\frac{6 \\cdot 5}{2} = 15$ Vergleiche (unabhängig davon, wie die 6 Zahlen anfangs stehen).'],
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Insertion Sort schreiben',
              task: 'Implementiere `insertionSort(arr)`, das eine **neue**, aufsteigend sortierte Kopie des Arrays per Insertion Sort zurückgibt (ohne `arr.sort()` zu benutzen!).',
              starter: 'function insertionSort(arr) {\n  const a = [...arr];\n  // Sortiere a per Insertion Sort (ohne .sort())\n  return a;\n}\n',
              tests: [
                { call: 'insertionSort([5, 2, 4, 1, 3])', expected: '[1,2,3,4,5]' },
                { call: 'insertionSort([9, -2, 0, 9, 4])', expected: '[-2,0,4,9,9]' },
                { call: 'insertionSort([1])', expected: '[1]' },
                { call: 'insertionSort([])', expected: '[]' },
              ],
              hints: [
                'Äußere Schleife: `for (let i = 1; i < a.length; i++)`, merke `const key = a[i]; let j = i - 1;`.',
                'Innere Schleife: `while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }` und danach `a[j + 1] = key;`.',
              ],
              solution: 'function insertionSort(arr) {\n  const a = [...arr];\n  for (let i = 1; i < a.length; i++) {\n    const key = a[i];\n    let j = i - 1;\n    while (j >= 0 && a[j] > key) {\n      a[j + 1] = a[j];\n      j--;\n    }\n    a[j + 1] = key;\n  }\n  return a;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 7 ---------- */
      {
        id: 'salg-l7',
        title: 'Schnelles Sortieren: Merge Sort & Quicksort (Teile-und-Herrsche, O(n log n), Stabilität)',
        goal: 'Das Teile-und-Herrsche-Prinzip durchdringen, Merge Sort und Quicksort in Laufzeit, Speicher und Stabilität vergleichen und den O(n+m)-Merge-Schritt implementieren.',
        set: makeSet('salg-l7-set', now, {
          kind: 'java',
          topic: 'Merge Sort & Quicksort (Divide & Conquer)',
          intro: 'Wie sortiert man 1 Million Einträge 50.000-mal schneller als mit Bubble Sort? Zwei legendäre Algorithmen sprengen die O(n²)-Mauer!',
          style: 'classic',
          format: 'story',
          mission: {
            title: '1 Million Bestellungen in Millisekunden sortieren',
            role: 'Core-Engine-Entwickler:in',
            setting: 'Euer Rechnungs-Export soll 1 Million Bestellungen stabil erst nach Datum, dann nach Kundenname sortieren — doch der alte Sortierer braucht Minuten.',
            goal: 'Merge Sort und Quicksort im Algo-Labor vergleichen, den Pivot-Worst-Case entschärfen und die stabile Merge-Funktion selbst coden.',
          },
          glossary: [
            { term: 'Teile-und-Herrsche (Divide & Conquer)', def: 'Algorithmus-Paradigma: Problem in kleinere Teilprobleme zerlegen (Divide), rekursiv lösen (Conquer) und Teillösungen kombinieren (Combine).' },
            { term: 'Merge Sort', def: 'Stabiles Divide-&-Conquer-Verfahren mit garantiert O(n log n) in allen Fällen und O(n) Zusatzspeicher.' },
            { term: 'Quicksort & Pivot', def: 'In-Place-Verfahren, das Elemente um ein Pivot-Element in links (≤) und rechts (>) partitioniert — im Schnitt O(n log n), Worst-Case O(n²).' },
            { term: 'Sortier-Stabilität', def: 'Bewahrt die ursprüngliche Reihenfolge bei gleichen Schlüsseln — entscheidend beim mehrstufigen Sortieren (z. B. nach Preis und Name).' },
          ],
          hook: {
            title: 'Erst tippen: Warum zählt Stabilität bei Tabellen?',
            text: 'Deine Musik-Tabelle ist bereits alphabetisch nach **Interpret** sortiert. Jetzt klickst du zusätzlich auf „Sortiere nach **Erscheinungsjahr**“. Was erwartest du bei zwei Alben aus demselben Jahr `2024`?',
            analogy: 'Ein **stabiles** Sortierverfahren respektiert deine vorherige Ordnung bei Gleichstand — ein instabiles würfelt Gleichstände wild durcheinander!',
            check: {
              type: 'choice',
              q: 'Welcher der beiden schnellen Algorithmen garantiert diese **Stabilität** von Haus aus?',
              options: ['Merge Sort', 'Klassisches In-Place-Quicksort', 'Beide sind grundsätzlich instabil'],
              correct: 0,
              why: '**Merge Sort** nimmt bei Gleichstand (`a[i] <= b[j]`) stets das linke Element zuerst und bleibt damit perfekt **stabil**!',
            },
          },
          bites: [
            {
              title: 'Merge Sort: Teilen, rekursiv lösen, in O(n) sauber verschmelzen',
              text: '**Merge Sort** ist das Paradebeispiel für **Teile-und-Herrsche (Divide & Conquer)**: (1) **Divide**: Halbiere das Array bis nur noch 1-Element-Arrays übrig sind (jedes 1-Element-Array ist trivial sortiert!). (2) **Conquer**: Sortiere linke und rechte Hälfte rekursiv. (3) **Combine (Merge)**: Führe zwei bereits sortierte Hälften mit zwei Laufzeigern in **$O(n)$** zu einem sortierten Array zusammen. Weil sich das Array genau $\\log_2 n$-mal halbieren lässt und jede der $\\log_2 n$ Ebenen genau $O(n)$ Arbeit leistet, ergibt sich **garantiert $O(n \\log n)$** — im Best-, Average- und Worst-Case!',
              analogy: 'Wie zwei sortierte Kartenstapel mit dem Reißverschluss-Prinzip zusammenzuführen: Du vergleichst immer nur die beiden obersten Karten und legst die kleinere ab.',
              takeaway: 'Merge Sort = garantiert $O(n \\log n)$ + **stabil**, erkauft sich diese Garantie aber mit **$O(n)$ Zusatzspeicher**.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Wie viele Ebenen hat der Rekursionsbaum von Merge Sort bei $n$ Elementen (und wie viel Arbeit fällt pro Ebene an)?',
                options: [
                  'Etwa $\\log_2 n$ Ebenen mit jeweils $O(n)$ Arbeit → gesamt $O(n \\log n)$',
                  'Etwa $n$ Ebenen mit jeweils $O(n)$ Arbeit → gesamt $O(n^2)$',
                  'Immer genau 2 Ebenen → gesamt $O(n)$',
                ],
                correct: 0,
                why: 'Durch ständiges Halbieren entstehen $\\log_2 n$ Ebenen; in jeder Ebene wird jedes der $n$ Elemente genau einmal gemerged → $O(n \\log n)$.',
              },
            },
            {
              title: 'Quicksort: Blitzschnell In-Place — mit der Pivot-Falle!',
              text: '**Quicksort** dreht die Arbeit um: Statt beim Zusammensetzen zu arbeiten, teilt es gleich am Anfang clever auf (**Partitionierung**). Es wählt ein **Pivot-Element** und tauscht direkt im Array (**In-Place**, nur $O(\\log n)$ Stack-Speicher!) alle Werte $\\le \\text{Pivot}$ nach links und alle Werte $> \\text{Pivot}$ nach rechts. Danach steht das Pivot an seiner finalen Position und beide Seiten werden rekursiv sortiert. Im Schnitt ist Quicksort dank hoher Cache-Lokalität extrem schnell (**Ø $O(n \\log n)$**). **Gefahr:** Trifft das Pivot immer das Kleinste oder Größte (z. B. letztes Element in einem schon sortierten Array!), entstehen Partitionen der Größe `0` und `n - 1` → **Worst-Case $O(n^2)$**!',
              analogy: 'Beim Teile-und-Herrsche hilft ein gutes Pivot in der Mitte wie ein fairer Schnitt durch die Torte. Schneidest du immer nur 1 Krümel ab, brauchst du n Schnitte statt log n!',
              takeaway: 'Quicksort glänzt durch In-Place-Speed (Ø $O(n \\log n)$), braucht aber eine gute Pivot-Wahl (Zufall oder Median-of-Three), um $O(n^2)$ zu verhindern.',
              pitfall: 'Wähle niemals blind `arr[0]` oder `arr[n-1]` als Pivot ohne Absicherung — auf bereits sortierten Eingaben explodiert die Laufzeit sofort auf $O(n^2)$!',
              labIndex: 1,
              check: {
                type: 'tf',
                statement: 'Wenn Quicksort immer stur das letzte Element als Pivot wählt und ein bereits aufsteigend sortiertes Array erhält, fällt seine Laufzeit auf $O(n^2)$ ab.',
                answer: true,
                why: 'Stimmt! Das letzte Element ist stets das Maximum, sodass die Partitionierung `n - 1` vs. `0` Elemente erzeugt → $n + (n-1) + \\dots + 1 = O(n^2)$.',
              },
            },
            {
              title: 'Untere Schranke & Praxis: Warum kein Vergleichssortierer schneller als O(n log n) ist',
              text: 'Lässt sich Vergleichs-Sortieren noch weiter auf $O(n)$ drücken? Ein berühmtes Theorem der Informatik beweist: **Nein!** Für $n$ Elemente gibt es $n!$ mögliche Reihenfolgen; jeder Ja/Nein-Vergleich halbiert die Möglichkeiten, sodass im Worst-Case mindestens $\\log_2(n!) = \\Omega(n \\log n)$ Vergleiche nötig sind. Genau deshalb setzen reale Standardbibliotheken auf clevere **Hybride**: Python & Java nutzen **Timsort** (Merge Sort + Insertion Sort, stabil), C++ nutzt **Introsort** (Quicksort + Heapsort-Fallback + Insertion Sort).',
              analogy: 'Wie beim 20-Fragen-Spiel: Um eine aus $n!$ Permutationen sicher zu identifizieren, brauchst du mathematisch mindestens $\\log_2(n!)$ Ja/Nein-Fragen.',
              takeaway: '$O(n \\log n)$ ist die bewiesene mathematische Untergrenze für jedes allgemeine vergleichsbasierte Sortierverfahren.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum kombinieren moderne Bibliotheken wie C++ (`Introsort`) Quicksort mit einem Fallback auf Heapsort oder Merge Sort?',
                options: [
                  'Um im Normalfall die hohe Cache-Geschwindigkeit von Quicksort zu nutzen, aber im Worst-Case garantiert bei $O(n \\log n)$ zu bleiben',
                  'Weil Quicksort keine negativen Zahlen sortieren kann',
                  'Um die Laufzeit auf $O(1)$ zu senken',
                ],
                correct: 0,
                why: 'Sobald die Rekursionstiefe von Quicksort zu tief wird (Anzeichen für schlechte Pivots), schaltet Introsort auf ein garantiertes $O(n \\log n)$-Verfahren um.',
              },
            },
          ],
          figures: [
            {
              caption: 'Teile-und-Herrsche-Baum von Merge Sort: Erst bis auf Einzelwerte halbieren, dann geordnet verschmelzen.',
              diagram: {
                type: 'hierarchy',
                title: 'Merge Sort Divide-Phase für [38, 27, 43, 3]',
                root: '[38, 27, 43, 3] → Merge: [3, 27, 38, 43]',
                children: [
                  { label: 'Links: [38, 27] → [27, 38]', children: ['[38]', '[27]'] },
                  { label: 'Rechts: [43, 3] → [3, 43]', children: ['[43]', '[3]'] },
                ],
              },
            },
            {
              caption: 'Merge Sort vs. Quicksort: Garantie & Stabilität gegen In-Place-Cache-Speed.',
              diagram: {
                type: 'compare',
                title: 'Merge Sort vs. Quicksort',
                columns: [
                  {
                    title: 'Merge Sort',
                    items: ['Best/Avg/Worst: immer O(n log n)', 'Zusatzspeicher: O(n)', 'Stabil: Ja!', 'Perfekt für Listen & große Dateien'],
                  },
                  {
                    title: 'Quicksort',
                    items: ['Avg: O(n log n) · Worst: O(n²)', 'In-Place (Stack O(log n))', 'Stabil: Nein', 'Oft schnellster In-Memory-Sortierer'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Führe die zwei bereits sortierten Arrays `a = [2, 7, 12]` und `b = [4, 7, 9]` mit dem Merge-Schritt stabil zusammen.',
            steps: [
              'Starte mit zwei Indizes `i = 0` (für `a`) und `j = 0` (für `b`) sowie `res = []`.',
              '`a[0] = 2 <= b[0] = 4` → `2` übernehmen (`i = 1`), `res = [2]`.',
              '`a[1] = 7 > b[0] = 4` → `4` übernehmen (`j = 1`), `res = [2, 4]`.',
              '`a[1] = 7 <= b[1] = 7` → **Gleichstand!** Wegen `<=` kommt das linke `7` aus `a` zuerst (`i = 2`) → Stabilität gewahrt! Dann `7` aus `b`, `9` aus `b`, und Rest `12` aus `a` → `[2, 4, 7, 7, 9, 12]`.',
            ],
            code: 'while (i < a.length && j < b.length) {\n  if (a[i] <= b[j]) res.push(a[i++]);\n  else res.push(b[j++]);\n}',
            answer: '`[2, 4, 7, 7, 9, 12]` in exakt $O(|a| + |b|)$ Schritten.',
            checkpoint: {
              afterStep: 3,
              question: 'Welcher kleine Operator im Merge-Vergleich sorgt für die **Stabilität** von Merge Sort?',
              options: ['`a[i] <= b[j]` (bei Gleichstand gewinnt links)', '`a[i] < b[j]` (bei Gleichstand gewinnt rechts)', '`a[i] !== b[j]`'],
              correct: 0,
              explain: 'Nur mit `<=` wird bei gleichen Schlüsseln das früher im Eingabe-Array stehende Element aus der linken Hälfte zuerst übernommen!',
            },
            whatIf: {
              question: 'Was passiert, nachdem die erste `while (i < a.length && j < b.length)`-Schleife endet?',
              answer: 'Genau eines der beiden Arrays hat noch unverarbeitete Restelemente (alle bereits sortiert!) — diese werden einfach direkt ans Ende von `res` angehängt.',
            },
          },
          labs: [
            {
              type: 'algo',
              algo: 'merge',
              ask: 'Starte Merge Sort im Algo-Labor und verfolge live, wie erst geteilt und dann in jedem Teilbereich sauber gemerged wird.',
            },
            {
              type: 'algo',
              algo: 'quick',
              interactive: true,
              ask: 'Teste Quicksort im Algo-Labor: Beobachte das markierte Pivot-Element und die Partitionierung in kleinere (links) und größere (rechts) Werte!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne die vier Phasen von **Merge Sort** (Teile-und-Herrsche) in die logische Reihenfolge.',
              items: [
                'Basisfall prüfen: Array mit Länge ≤ 1 ist bereits sortiert',
                'Divide: Array in der Mitte in linke und rechte Hälfte teilen',
                'Conquer: Beide Hälften rekursiv mit Merge Sort sortieren',
                'Combine: Beide sortierten Hälften mit zwei Zeigern in O(n) verschmelzen',
              ],
              hints: ['Zuerst die Abbruchbedingung (Basisfall), dann Teilen → Lösen → Zusammenführen.'],
              explain: 'Jeder Divide-&-Conquer-Algorithmus folgt exakt diesem Vierklang: Basisfall → Divide → Conquer → Combine.',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 2,
              prompt: 'Ordne jedes Merkmal sauber **Merge Sort** oder **Quicksort** zu.',
              groups: ['Merge Sort', 'Quicksort'],
              items: [
                { text: 'Garantiert auch im Worst-Case O(n log n)', group: 0 },
                { text: 'Arbeitet In-Place durch Partitionierung um ein Pivot-Element', group: 1 },
                { text: 'Standardmäßig stabil (Gleichstände bleiben in Ursprungsfolge)', group: 0 },
                { text: 'Kann bei naiver Pivot-Wahl auf sortierten Daten auf O(n²) abfallen', group: 1 },
                { text: 'Benötigt O(n) Zusatzspeicher beim Zusammenführen von Arrays', group: 0 },
              ],
              hints: ['Merge Sort = Garantie + stabil + O(n) RAM; Quicksort = Pivot + In-Place + Worst-Case-Risiko.'],
              explain: 'Genau dieser Tradeoff erklärt, warum beide Algorithmen in der Informatik nebeneinander existieren.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              level: 2,
              prompt: 'Ein Team klagt, dass ihr eigenes Quicksort bei bereits vorsortierten Log-Daten plötzlich 1.000-mal langsamer läuft. Finde die Ursache im Code!',
              steps: [
                'function quicksort(arr, lo, hi) {',
                '  if (lo >= hi) return;',
                '  const pivot = arr[hi]; // Immer starr das letzte Element!',
                '  const p = partition(arr, lo, hi, pivot);',
                '  quicksort(arr, lo, p - 1); quicksort(arr, p + 1, hi);',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                'Bei vorsortierten Daten ist `arr[hi]` immer das Maximum → entartete Partitionen (n-1 vs. 0) mit O(n²)! Lösung: zufälliges Pivot oder Median-of-Three.',
                'In Zeile 2 muss `if (lo === hi)` gelöscht werden.',
                'Man darf `quicksort` nicht zweimal rekursiv aufrufen.',
              ],
              correctFix: 0,
              hints: ['Welchen Wert hat `arr[hi]`, wenn `arr` bereits aufsteigend sortiert ist?'],
              explain: 'Zufällige Pivot-Wahl oder Median aus `(arr[lo], arr[mid], arr[hi])` verhindert systematisch den sortierten $O(n^2)$-Worst-Case!',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 2,
              title: 'Stabiles Merge zweier sortierter Arrays',
              task: 'Schreibe `mergeSorted(a, b)`, das zwei bereits aufsteigend sortierte Zahlen-Arrays `a` und `b` in einem einzigen $O(n+m)$-Durchlauf (ohne `.sort()`) zu einem neuen sortierten Array zusammenführt.',
              starter: 'function mergeSorted(a, b) {\n  const res = [];\n  // Zwei Zeiger i und j nutzen\n  return res;\n}\n',
              tests: [
                { call: 'mergeSorted([1, 4, 7], [2, 3, 8])', expected: '[1,2,3,4,7,8]' },
                { call: 'mergeSorted([2, 5], [1, 5, 9, 10])', expected: '[1,2,5,5,9,10]' },
                { call: 'mergeSorted([], [3, 6])', expected: '[3,6]' },
                { call: 'mergeSorted([4, 9], [])', expected: '[4,9]' },
              ],
              hints: [
                'Solange `i < a.length && j < b.length`, schiebe den kleineren Wert (`a[i] <= b[j]`) in `res` und erhöhe den jeweiligen Index.',
                'Vergiss danach nicht, die verbliebenen Reste aus `a` oder `b` anzuhängen!',
              ],
              solution: 'function mergeSorted(a, b) {\n  const res = [];\n  let i = 0, j = 0;\n  while (i < a.length && j < b.length) {\n    if (a[i] <= b[j]) res.push(a[i++]);\n    else res.push(b[j++]);\n  }\n  while (i < a.length) res.push(a[i++]);\n  while (j < b.length) res.push(b[j++]);\n  return res;\n}',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Merge Sort, Quicksort und Sortier-Theorie sind wahr? (Wähle alle richtigen)',
              options: [
                'Kein allgemeines vergleichsbasiertes Sortierverfahren kann im Worst-Case schneller als $\\Omega(n \\log n)$ sein.',
                'Stabilität ist entscheidend, wenn man eine Tabelle nacheinander nach mehreren Spalten sortiert.',
                'Ein zufällig gewähltes Pivot oder Median-of-Three macht den $O(n^2)$-Worst-Case von Quicksort auf realen Daten praktisch extrem unwahrscheinlich.',
                'Merge Sort sortiert Arrays standardmäßig mit nur $O(1)$ Zusatzspeicher.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Braucht das klassische Array-Merge ein Hilfsarray?'],
              explain: 'Standard-Merge-Sort auf Arrays benötigt $O(n)$ Zusatzspeicher für das Zusammenführen; die ersten drei Aussagen sind fundamentale Sortier-Gesetze.',
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'salg-l8',
        title: 'Hash-Tabellen & Hash-Funktionen: Kollisionen (Chaining vs. Probing), Load Factor & O(1) Lookup',
        goal: 'Verstehen, wie Hash-Funktionen Schlüssel auf Array-Indizes abbilden, Chaining vs. Open Addressing vergleichen, den Load Factor steuern und Two-Sum in O(n) per Hash-Map coden.',
        set: makeSet('salg-l8-set', now, {
          kind: 'java',
          topic: 'Hash-Tabellen, Kollisionen & Load Factor',
          intro: 'Wie findet `map.get("alice")` in 10 Millionen Einträgen sofort den Treffer in O(1) — ganz ohne Sortieren und ohne Durchsuchen?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Two-Sum-Algorithmus von O(n²) auf O(n) beschleunigen',
            role: 'Backend-Performance-Engineer',
            setting: 'Euer Zahlungsabgleich sucht zwei Transaktionen mit exakter Zielsumme — die verschachtelte Schleife dauert 18 Sekunden, obwohl eine Hash-Tabelle es in 4 Millisekunden schafft.',
            goal: 'Das Innenleben von Hash-Tabellen (Hash-Funktion, Kollisionen, Load Factor) beherrschen und Two-Sum in O(n) implementieren.',
          },
          glossary: [
            { term: 'Hash-Funktion', def: 'Deterministische Funktion, die einen beliebigen Schlüssel (z. B. String) in eine Ganzzahl und per `% m` in einen Bucket-Index übersetzt.' },
            { term: 'Kollision', def: 'Zwei verschiedene Schlüssel erhalten denselben Bucket-Index (`hash(k1) % m === hash(k2) % m`).' },
            { term: 'Separate Chaining', def: 'Kollisionsbehandlung, bei der jeder Bucket eine kleine Liste (Kette) aller dort gelandeten Einträge speichert.' },
            { term: 'Load Factor (α = n / m)', def: 'Auslastungsgrad einer Hash-Tabelle (Einträge n geteilt durch Buckets m) — ab ca. 0,75 wird vergrößert (Rehashing).' },
          ],
          hook: {
            title: 'Erst tippen: Warum müssen Kollisionen zwingend passieren?',
            text: 'Du hast eine Hash-Tabelle mit `100` Fächern (Buckets), aber es gibt Milliarden möglicher Benutzernamen. Kann selbst die genialste Hash-Funktion der Welt Kollisionen für *alle* Eingaben zu 100 % ausschließen?',
            analogy: 'Schubfachprinzip (Pigeonhole Principle): Wenn du 101 Tauben in 100 Nester steckst, müssen sich mindestens zwei Tauben ein Nest teilen!',
            check: {
              type: 'choice',
              q: 'Warum braucht *jede* allgemeine Hash-Tabelle zwingend eine Kollisionsbehandlung?',
              options: [
                'Weil unendlich viele mögliche Schlüssel auf endlich viele Buckets abgebildet werden — Kollisionen sind mathematisch unvermeidbar',
                'Weil Modulo `%` nicht für gerade Zahlen funktioniert',
                'Nur als Schutz gegen Tippfehler im Namen',
              ],
              correct: 0,
              why: 'Nach dem Schubfachprinzip treffen zwangsläufig verschiedene Schlüssel denselben Bucket — gute Hash-Funktionen machen Kollisionen selten, aber nie unmöglich.',
            },
          },
          bites: [
            {
              title: 'Von Schlüssel zum Array-Index in O(1): Die Hash-Pipeline',
              text: 'Unter der Haube ist eine **Hash-Tabelle** (JS `Map`/`Set`, Python `dict`, Java `HashMap`) gar keine Magie, sondern ein normales **Array** der Größe `m` (Buckets)! Eine **Hash-Funktion** rechnet jeden Schlüssel (z. B. `"ada"`) blitzschnell in eine Zahl um, und `% m` liefert direkt den Array-Index: `index = hash(key) % m`. Zwei goldene Gesetze jeder Hash-Funktion: **(1) Determinismus**: Derselbe Schlüssel muss *immer* exakt denselben Hash liefern (niemals Zufall!). **(2) Gleichverteilung**: Ähnliche Schlüssel (`"user1"`, `"user2"`) sollen möglichst breit über alle `m` Buckets streuen.',
              analogy: 'Wie eine Garderobe, bei der dein Nachname sofort die exakte Hakennummer verrät: Du gehst direkt zu Haken Nr. 17, statt alle 500 Jacken abzusuchen!',
              takeaway: 'Hash-Lookup = `hash(key) % m` → direkter Array-Index in durchschnittlich **$O(1)$**!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Eine Tabelle hat `m = 11` Buckets und nutzt `index = key % 11`. In welchem Bucket landet der Schlüssel `47`?',
                options: ['Bucket 3', 'Bucket 4', 'Bucket 7'],
                correct: 0,
                why: '`47 = 4 * 11 + 3`, also `47 % 11 = 3` → direkt in Bucket 3!',
              },
            },
            {
              title: 'Kollisionen lösen: Separate Chaining vs. Open Addressing',
              text: 'Treffen zwei Schlüssel denselben Bucket, gibt es zwei klassische Lösungen: **(1) Separate Chaining (Verkettung):** Jeder Bucket speichert eine kleine Liste aller Einträge, die dort landen — einfach, robust auch bei höherer Auslastung, aber extra Zeiger-Overhead. **(2) Open Addressing (z. B. Linear Probing):** Alle Einträge liegen direkt im selben Array! Ist Bucket `i` belegt, prüft man einfach `i + 1`, `i + 2`, … (mit `% m`) bis zum nächsten freien Platz — super Cache-freundlich, aber anfällig für **Clustering** (lange belegte Klumpen) und empfindlich bei hohem Load Factor!',
              analogy: 'Separate Chaining = an denselben Garderobenhaken noch eine zweite Jacke hängen. Linear Probing = wenn Parkplatz #5 besetzt ist, einfach den nächsten freien Parkplatz #6, #7 nehmen.',
              takeaway: 'Chaining nutzt Listen pro Bucket; Open Addressing (Probing) sucht direkt im Array nach dem nächsten freien Slot.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Beim **Linear Probing** auf einer Tabelle der Größe `7` ist Bucket `5` schon belegt und Bucket `6` ebenfalls. Welchen Index prüft Linear Probing als Nächstes?',
                options: ['Index 0 (Umbruch per `% 7`)', 'Index 7 (Array vergrößern)', 'Index 4 (rückwärts)'],
                correct: 0,
                why: 'Linear Probing rechnet `(i + 1) % m` — nach `6` folgt `(6 + 1) % 7 = 0`!',
              },
            },
            {
              title: 'Load Factor, Rehashing & der Worst-Case O(n)',
              text: 'Der **Load Factor** $\\alpha = \\frac{n}{m}$ misst, wie voll die Tabelle ist (`n` Einträge auf `m` Buckets). Bleibt $\\alpha$ klein (typisch $\\alpha \\le 0{,}75$), stehen pro Bucket im Schnitt weniger als 1 Element → **Lookup, Insert & Delete in Ø $O(1)$**! Steigt $\\alpha$ über `0,75`, führt die Tabelle automatisch **Rehashing** aus: neues, doppelt so großes Array anlegen und alle `n` Einträge neu hashen (einmalig $O(n)$, aber wie beim dynamischen Array **amortisiert $O(1)$**!). **Achtung:** Bei einer katastrophalen Hash-Funktion (alle `n` Schlüssel landen im selben Bucket!) degradiert jede Suche zu **$O(n)$**.',
              analogy: 'Auf einem zu 98 % vollen Parkplatz kreist du minutenlang (Clustering!). Deshalb baut man rechtzeitig bei 75 % Belegung das nächste Parkdeck an (Rehashing).',
              takeaway: 'Load Factor $\\alpha = n / m \\le 0{,}75$ halten → Ø $O(1)$ Zugriff; ohne Streuung droht Worst-Case $O(n)$.',
              contrast: {
                myth: 'Eine Hash-Map garantiert für jeden einzelnen Zugriff im absoluten Worst-Case immer $O(1)$.',
                reality: 'Nur im **Durchschnitt** (und amortisiert) ist sie $O(1)$! Im theoretischen Worst-Case (alle Schlüssel kollidieren im selben Bucket oder beim einzelnen Rehashing) kostet ein Zugriff $O(n)$.',
                why: 'Deshalb nutzen moderne Sprachen kryptografisch gesalzene Hash-Funktionen, um Hash-Flooding-Angriffe zu verhindern.',
              },
              check: {
                type: 'tf',
                statement: 'Eine Hash-Tabelle mit `18` Einträgen und `24` Buckets hat einen Load Factor von genau `0,75`.',
                answer: true,
                why: 'Genau: $\\alpha = \\frac{18}{24} = \\frac{3}{4} = 0{,}75$ — direkt an der typischen Rehashing-Schwelle!',
              },
            },
          ],
          figures: [
            {
              caption: 'Der Weg eines Schlüssels vom String zum Datenfeld in einer Hash-Tabelle.',
              diagram: {
                type: 'flow',
                title: 'Hash-Tabellen-Pipeline: Lookup in Ø O(1)',
                steps: [
                  'Schlüssel (z. B. "ada")',
                  'Deterministische Hash-Funktion → Ganzzahl',
                  'Kompression: index = hash % m',
                  'Direkter Sprung zu buckets[index]',
                  'Kollisionsprüfung (Chaining / Probing)',
                ],
              },
            },
            {
              caption: 'Die zwei großen Strategien gegen Hash-Kollisionen im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Separate Chaining vs. Open Addressing (Linear Probing)',
                columns: [
                  {
                    title: 'Separate Chaining',
                    items: ['Jeder Bucket hält eine kleine Liste', 'Verträgt auch Load Factor > 1', 'Löschen sehr einfach', 'Extra Speicher für Listen-Knoten'],
                  },
                  {
                    title: 'Open Addressing (Probing)',
                    items: ['Alle Daten direkt im Array', 'Sehr hohe CPU-Cache-Lokalität', 'Braucht Load Factor < 0,75', 'Anfällig für Clustering & Löschen braucht Tombstones'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Gegeben sind `nums = [2, 7, 11, 15]` und `target = 9`. Finde die zwei Indizes `[i, j]` mit `nums[i] + nums[j] === 9` in **$O(n)$** statt $O(n^2)$ mithilfe einer `Map`.',
            steps: [
              'Lege eine leere Hash-Map `seen = new Map()` an (speichert `Zahl -> Index`).',
              '`i = 0`, Wert `2`: Gesuchtes Gegenstück `need = 9 - 2 = 7`. Ist `7` schon in `seen`? Nein! Speichere `seen.set(2, 0)`.',
              '`i = 1`, Wert `7`: Gesuchtes Gegenstück `need = 9 - 7 = 2`. Ist `2` schon in `seen`? **Ja, an Index `0`!**',
              'Sofortige Rückgabe `[0, 1]`! Jeder Wert wird nur einmal besucht und in Ø $O(1)$ nachgeschlagen → Gesamtlaufzeit **$O(n)$**!',
            ],
            code: 'const seen = new Map();\nfor (let i = 0; i < nums.length; i++) {\n  const need = target - nums[i];\n  if (seen.has(need)) return [seen.get(need), i];\n  seen.set(nums[i], i);\n}',
            answer: '`[0, 1]` in $O(n)$ Zeit und $O(n)$ Zusatzspeicher (klassischer Time-Space-Tradeoff!).',
            checkpoint: {
              afterStep: 2,
              question: 'Warum prüfen wir `seen.has(need)` *bevor* wir `seen.set(nums[i], i)` ausführen?',
              options: [
                'Damit wir nicht versehentlich dasselbe Element an Index `i` zweimal mit sich selbst addieren (z. B. `4 + 4 = 8` bei nur einer `4`)',
                'Weil `Map.set()` die Map sonst löscht',
                'Weil `seen.has()` nur auf leeren Maps funktioniert',
              ],
              correct: 0,
              explain: 'Erst prüfen, dann eintragen garantiert automatisch zwei *verschiedene* Indizes `seen.get(need) < i`!',
            },
            whatIf: {
              question: 'Was passiert, wenn die Zahl `4` zweimal vorkommt (`nums = [4, 4]`, `target = 8`)?',
              answer: 'Bei `i = 0` ist `seen` noch leer → `seen.set(4, 0)`. Bei `i = 1` sucht `need = 8 - 4 = 4`, findet Index `0` in `seen` und liefert perfekt `[0, 1]`!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'calc',
              afterBite: 0,
              level: 1,
              problem: 'Eine Hash-Tabelle hat `m = 13` Buckets und nutzt `index = key % 13`. In welchem Bucket landet der Schlüssel `57`?',
              answer: { type: 'number', value: '5', tolerance: 0 },
              hints: ['Teile `57` durch `13` (`4 * 13 = 52`) und bestimme den Rest.'],
              steps: ['$57 = 4 \\cdot 13 + 5 \\implies 57 \\bmod 13 = 5$.'],
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Eigenschaft entweder **Separate Chaining** oder **Open Addressing (Linear Probing)** zu.',
              groups: ['Separate Chaining', 'Open Addressing (Probing)'],
              items: [
                { text: 'Jeder Bucket verweist auf eine verkettete Liste von Einträgen', group: 0 },
                { text: 'Bei besetztem Slot wird einfach der nächste freie Array-Index geprüft', group: 1 },
                { text: 'Hohe CPU-Cache-Lokalität, weil alles im selben flachen Array liegt', group: 1 },
                { text: 'Kann sogar bei Load Factor > 1 noch weitere Elemente aufnehmen', group: 0 },
                { text: 'Anfällig für Primär-Clustering (lange belegte Blöcke nebeneinander)', group: 1 },
              ],
              hints: ['Chaining = Listen pro Fach; Probing = alles flach im selben Array.'],
              explain: 'Beide Verfahren lösen Kollisionen zuverlässig — Chaining punktet mit Einfachheit, Probing mit Cache-Lokalität.',
            },
            {
              type: 'tune',
              afterBite: 2,
              level: 2,
              prompt: 'Deine Hash-Tabelle hat aktuell zu viele Kollisionen ($\\alpha = n / m > 0{,}75$). Erhöhe die Bucket-Anzahl `m` (oder senke `n`), bis der **Load Factor** sicher unter **0,75** fällt!',
              expr: 'n / m',
              vars: [
                { name: 'n', label: 'Einträge n', min: 10, max: 120, step: 5, init: 90 },
                { name: 'm', label: 'Buckets m', min: 16, max: 256, step: 16, init: 64 },
              ],
              result: { label: 'Load Factor α' },
              plot: { xVar: 'm', min: 16, max: 256 },
              goal: { kind: 'below', value: 0.75, claim: 'Ab m ≥ 128 bei n = 90 fällt der Load Factor unter 0,75 und die Tabelle bleibt blitzschnell.' },
              predictFirst: {
                q: 'Wenn du bei gleichbleibenden `n = 90` Einträgen die Bucket-Anzahl `m` verdoppelst (Rehashing von `64` auf `128`), was passiert mit dem Load Factor?',
                options: ['Er halbiert sich (von ca. 1,41 auf ca. 0,70)', 'Er verdoppelt sich', 'Er bleibt konstant'],
                correct: 0,
              },
              hints: ['Verdopple `m` auf `128` (`90 / 128 ≈ 0,703 < 0,75`) — genau das tut Rehashing!'],
              explain: 'Rehashing verdoppelt `m` und halbiert damit sofort den Load Factor $\\alpha = n / m$ zurück in den schnellen Bereich!',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Ein Entwickler schreibt eine eigene Hash-Funktion für eine Hash-Tabelle. Warum funktioniert danach kein einziges `get(key)` mehr zuverlässig?',
              steps: [
                'function badHash(key, tableSize) {',
                '  let sum = 0;',
                '  for (const ch of String(key)) sum += ch.charCodeAt(0);',
                '  const jitter = Math.floor(Math.random() * 10);',
                '  return (sum + jitter) % tableSize;',
                '}',
              ],
              errorIndex: 3,
              fixes: [
                '`Math.random()` bricht den Determinismus: Beim `set("ada")` landet der Eintrag in einem anderen Bucket als beim späteren `get("ada")`!',
                '`charCodeAt(0)` funktioniert nicht für Buchstaben.',
                'Modulo `% tableSize` darf in Hash-Funktionen nicht verwendet werden.',
              ],
              correctFix: 0,
              hints: ['Was ist das erste goldene Gesetz jeder Hash-Funktion?'],
              explain: 'Eine Hash-Funktion muss **100 % deterministisch** sein: Gleicher Schlüssel → garantiert immer derselbe Hash-Wert!',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Two-Sum in O(n) mit Map',
              task: 'Schreibe `twoSumIndices(nums, target)`, das mithilfe einer `Map` in $O(n)$ das erste Indexpaar `[i, j]` (`i < j`) zurückgibt, für das `nums[i] + nums[j] === target` gilt — oder `[]`, falls kein solches Paar existiert.',
              starter: 'function twoSumIndices(nums, target) {\n  const seen = new Map();\n  // Finde [i, j] in einem Durchlauf O(n)\n  return [];\n}\n',
              tests: [
                { call: 'twoSumIndices([2, 7, 11, 15], 9)', expected: '[0,1]' },
                { call: 'twoSumIndices([3, 2, 4], 6)', expected: '[1,2]' },
                { call: 'twoSumIndices([4, 4], 8)', expected: '[0,1]' },
                { call: 'twoSumIndices([1, 2, 3], 10)', expected: '[]' },
              ],
              hints: [
                'Berechne in der Schleife `const need = target - nums[i];`.',
                'Prüfe zuerst `if (seen.has(need)) return [seen.get(need), i];` und speichere danach `seen.set(nums[i], i);`.',
              ],
              solution: 'function twoSumIndices(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}',
            },
          ],
        }),
      },
    ],
    test: makeSet('salg-st2-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 2: Suchen, Sortieren & Hashing',
      intro: '5 kompakte Prüfungsaufgaben zu Binärer Suche, Insertion/Selection/Bubble Sort, Merge/Quicksort und Hash-Tabellen!',
      tasks: [
        {
          type: 'calc',
          problem: 'Wie oft muss man ein sortiertes Array mit $n = 256$ Elementen halbieren, bis genau 1 Element übrig bleibt ($\\log_2(256)$)?',
          answer: { type: 'number', value: '8', tolerance: 0 },
          hints: ['$2^8 = 256$.'],
          steps: ['$\\log_2(256) = 8$ Halbierungen.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jeden Algorithmus seiner **Worst-Case**-Laufzeit zu.',
          groups: ['O(log n)', 'O(n log n)', 'O(n²)'],
          items: [
            { text: 'Binäre Suche auf einem sortierten Array', group: 0 },
            { text: 'Merge Sort', group: 1 },
            { text: 'Quicksort (bei ungünstigster Pivot-Wahl)', group: 2 },
            { text: 'Insertion Sort (auf umgekehrt sortiertem Array)', group: 2 },
          ],
          hints: ['Beachte: Gefragt ist der **Worst-Case**, auch bei Quicksort!'],
        },
        {
          type: 'calc',
          problem: 'Eine Hash-Tabelle enthält `21` Einträge in `28` Buckets. Wie groß ist der Load Factor $\\alpha = n / m$? (als Dezimalzahl)',
          answer: { type: 'number', value: '0.75', tolerance: 0.01 },
          hints: ['Kürze den Bruch $\\frac{21}{28}$ durch `7`.'],
          steps: ['$\\alpha = \\frac{21}{28} = \\frac{3}{4} = 0{,}75$.'],
        },
        {
          type: 'spotError',
          prompt: 'Wo liegt der klassische Fehler in dieser Binären Suche?',
          steps: [
            'let lo = 0, hi = arr.length - 1;',
            'while (lo < hi) {',
            '  const mid = lo + Math.floor((hi - lo) / 2);',
            '  if (arr[mid] === target) return mid;',
            '  if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;',
            '}',
          ],
          errorIndex: 1,
          fixes: [
            'Mit `while (lo < hi)` wird der letzte verbliebene Kandidat (`lo === hi`) übersprungen — es muss `while (lo <= hi)` lauten!',
            'In Zeile 5 darf `hi` nicht auf `mid - 1` gesetzt werden.',
            'In Zeile 1 muss `lo = 1` stehen.',
          ],
          correctFix: 0,
          hints: ['Teste im Kopf ein Array der Länge 1: `arr = [7], target = 7` → `lo = 0, hi = 0`!'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 2 sind richtig? (Wähle alle richtigen)',
          options: [
            'Insertion Sort läuft auf bereits fast sortierten Arrays in nahezu $O(n)$.',
            'Merge Sort ist stabil und garantiert $O(n \\log n)$, braucht aber $O(n)$ Zusatzspeicher.',
            'Hash-Funktionen müssen deterministisch sein, sonst findet `get(key)` gespeicherte Werte nicht wieder.',
            'Selection Sort ist das schnellste $O(n \\log n)$-Verfahren für große Datenmengen.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Welche Laufzeit hat Selection Sort wirklich?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 2: Produkt-Index mit Deduplizierung, Merge & Binärer Suche',
      brief: 'Du baust das Such-Backend für zwei zusammengeschlossene Online-Shops. Beide liefern dir sortierte Listen von Produkt-IDs (Nummern). Kombiniere deine Werkzeuge aus Stufe 2 zu einer schlanken JavaScript-Pipeline!',
      steps: [
        'Schreibe `mergeUnique(a, b)`: Führe zwei sortierte ID-Arrays in $O(n+m)$ zusammen und filtere doppelte IDs per `Set` (oder direktem Vergleich mit dem letzten Element) aus.',
        'Implementiere `hasProduct(sortedIds, id)` mittels sauberer Binärer Suche in $O(\\log n)$ (Rückgabe `true` / `false`).',
        'Schreibe `countPairsWithSum(prices, budget)` mit einer Hash-`Map` oder einem `Set`, um zwei Preise für ein exaktes Bundle-Budget in $O(n)$ zu finden.',
        'Notiere als kurzen Kommentar die Zeit- und Speicherkomplexität jeder deiner drei Funktionen.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrektes O(n+m)-Mergen zweier sortierter Listen ohne doppelte IDs', points: 3 },
        { criterion: 'Off-by-One-freie Binäre Suche in O(log n)', points: 3 },
        { criterion: 'Hash-basierte O(n)-Suche für das Bundle-Budget', points: 2 },
        { criterion: 'Saubere Big-O-Angaben für Zeit und Speicher', points: 2 },
      ],
      starter: '// 1) Zwei sortierte ID-Arrays stabil & ohne Duplikate zusammenführen — O(n + m)\nfunction mergeUnique(a, b) {\n  // Dein Code hier\n}\n\n// 2) Binäre Suche — O(log n)\nfunction hasProduct(sortedIds, id) {\n  // Dein Code hier\n}\n\n// 3) Zwei Preise mit exakter Summe budget finden — O(n)\nfunction findBundle(prices, budget) {\n  // Dein Code hier\n}\n',
      solution:
        '// 1) Zeit: O(n + m), Zusatzspeicher: O(n + m)\nfunction mergeUnique(a, b) {\n  const res = [];\n  let i = 0, j = 0;\n  const pushUnique = (v) => {\n    if (res.length === 0 || res[res.length - 1] !== v) res.push(v);\n  };\n  while (i < a.length && j < b.length) {\n    if (a[i] <= b[j]) pushUnique(a[i++]);\n    else pushUnique(b[j++]);\n  }\n  while (i < a.length) pushUnique(a[i++]);\n  while (j < b.length) pushUnique(b[j++]);\n  return res;\n}\n\n// 2) Zeit: O(log n), Zusatzspeicher: O(1)\nfunction hasProduct(sortedIds, id) {\n  let lo = 0, hi = sortedIds.length - 1;\n  while (lo <= hi) {\n    const mid = lo + Math.floor((hi - lo) / 2);\n    if (sortedIds[mid] === id) return true;\n    if (sortedIds[mid] < id) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return false;\n}\n\n// 3) Zeit: Ø O(n), Zusatzspeicher: O(n)\nfunction findBundle(prices, budget) {\n  const seen = new Map();\n  for (let i = 0; i < prices.length; i++) {\n    const need = budget - prices[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(prices[i], i);\n  }\n  return [];\n}',
    },
  };

  /* ============================================================================
     STUFE 3: REKURSION, ZWEI-ZEIGER & BÄUME
     ============================================================================ */

  const s3: Stage = {
    id: 'salg-st3',
    name: 'Stufe 3: Rekursion, Zwei-Zeiger & Bäume',
    goal: 'Rekursion samt Call-Stack und Rekursionsbäumen sicher meistern, quadratische Schleifen mit Two Pointers & Sliding Window auf O(n) drücken sowie Binärbäume, Traversierungen, balancierte BSTs und Binary Heaps beherrschen.',
    sheet: `# Algorithmen & Datenstrukturen Stufe 3 – Spickzettel

- **Rekursion & Call-Stack:**
  - Jede gültige rekursive Funktion braucht zwei Pflichtteile: **(1) Basisfall** (Abbruchbedingung ohne weiteren Selbstaufruf) und **(2) Rekursiver Schritt**, der das Problem echt kleiner Richtung Basisfall macht.
  - Jeder aktive Aufruf belegt einen **Stack-Frame** auf dem **Call-Stack** (Speicherbedarf = Rekursionstiefe $O(d)$). Fehlt der Basisfall → **Stack Overflow**!
  - **Rekursionsbaum-Falle:** Naives \`fib(n) = fib(n-1) + fib(n-2)\` berechnet dieselben Teilprobleme exponentiell oft (**$O(2^n)$**). Lösung: Iteration oder **Memoization** (Cache) → **$O(n)$**!
- **Zwei-Zeiger (Two Pointers) & Sliding Window ($O(n^2) \\to O(n)$):**
  - **Gegenläufige Zeiger (\`left = 0\`, \`right = n - 1\`):** Perfekt für Palindrome, In-Place-Umdrehen und Two-Sum auf *sortierten* Arrays — in $O(n)$ Zeit und $O(1)$ Zusatzspeicher.
  - **Sliding Window:** Verschiebt ein Fenster fester Breite $k$ (oder variabler Breite) über ein Array. Statt jedes Fenster neu aufzusummieren ($O(n \\cdot k)$), aktualisiert man in **$O(1)$**: \`sum = sum - arr[i - k] + arr[i]\` → gesamt **$O(n)$**!
- **Binärbäume & 4 Traversierungen:**
  - Ein **Binärbaum** hat pro Knoten höchstens 2 Kinder (\`left\`, \`right\`). **Wurzel** = oberster Knoten (Tiefe 0), **Blatt** = Knoten ohne Kinder.
  - **Pre-Order (Wurzel → Links → Rechts):** Baum kopieren / serialisieren.
  - **In-Order (Links → Wurzel → Rechts):** Gibt einen **BST** exakt **aufsteigend sortiert** aus!
  - **Post-Order (Links → Rechts → Wurzel):** Kinder vor Eltern verarbeiten (Ordnergröße berechnen, Baum löschen).
  - **Level-Order (Ebenenweise, BFS mit Queue):** Schicht für Schicht von oben nach unten.
- **BST, Balancierung (AVL / Rot-Schwarz) & Binary Heap:**
  - **BST-Invariante (global!):** Im *gesamten* linken Teilbaum stehen nur Werte $< \\text{Knoten}$, im *gesamten* rechten Teilbaum nur Werte $> \\text{Knoten}$.
  - **Balancierung:** Ein unbalancierter BST kann bei sortierter Eingabe zur Kette entarten ($O(n)$). **AVL-** und **Rot-Schwarz-Bäume** nutzen **Rotationen**, um die Höhe garantiert bei **$O(\\log n)$** zu halten.
  - **Binary Heap (Priority Queue):** Kompakter vollständiger Binärbaum in einem **Array**! 0-basierte Indizes: Eltern = \`Math.floor((i - 1) / 2)\`, linkes Kind = \`2*i + 1\`, rechtes Kind = \`2*i + 2\`. Min-Heap garantiert: Minimum lesen **$O(1)$**, \`insert\` & \`extractMin\` **$O(\\log n)$**!`,
    lessons: [
      /* ---------- Lektion 9 ---------- */
      {
        id: 'salg-l9',
        title: 'Rekursion & Call-Stack meistern: Basisfall, Rekursionsbaum & Stack Overflow vermeiden',
        goal: 'Den Aufruf-Stapel (Call-Stack) Schritt für Schritt nachvollziehen, Stack-Overflow-Fehler erkennen, exponentielle Rekursionsbäume analysieren und sauber rekursiv coden.',
        set: makeSet('salg-l9-set', now, {
          kind: 'java',
          topic: 'Rekursion, Call-Stack & Rekursionsbäume',
          intro: 'Eine Funktion ruft sich selbst auf — klingt erst nach Magie, ist aber in Wahrheit ein ganz normaler Stapel aus Zetteln auf dem Call-Stack!',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Stack-Overflow-Absturz im Produktionsserver debuggen',
            role: 'Incident-Debugger',
            setting: 'Nach einem Release stürzt euer Server mit `RangeError: Maximum call stack size exceeded` ab — und ein zweiter Service friert bei `fib(45)` minutenlang ein.',
            goal: 'Call-Stack-Frames tracen, fehlende Basisfälle reparieren und exponentielle Mehrfacharbeit im Rekursionsbaum entlarven.',
          },
          glossary: [
            { term: 'Basisfall (Base Case)', def: 'Die einfachste Eingabe, bei der die rekursive Funktion sofort ein Ergebnis zurückgibt, ohne sich erneut aufzurufen.' },
            { term: 'Call-Stack', def: 'LIFO-Stapel im Arbeitsspeicher, der für jeden offenen Funktionsaufruf Parameter, lokale Variablen und Rücksprungadresse (Stack-Frame) festhält.' },
            { term: 'Stack Overflow', def: 'Laufzeitfehler, wenn zu viele offene Aufrufe den begrenzten Call-Stack überfüllen (meist durch fehlenden oder unerreichbaren Basisfall).' },
            { term: 'Rekursionsbaum', def: 'Baumdiagramm aller entstehenden Funktionsaufrufe — zeigt sofort die Gesamtzahl der Schritte und doppelte Teilberechnungen.' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert ohne Basisfall?',
            text: 'Stell dir vor, du stehst in einer langen Schlange und fragst deinen Vordermann: „Wie viele stehen vor dir?“ — er fragt seinen Vordermann — und so weiter. Wann kommt endlich eine Zahl zurück?',
            analogy: 'Erst wenn der **Allererste in der Schlange** (der Basisfall!) „0!“ ruft, kann jeder dahinter `+ 1` addieren und die Antwort zurückreichen!',
            check: {
              type: 'choice',
              q: 'Was passiert in einem Programm, wenn eine rekursive Funktion keinen erreichbaren **Basisfall** hat?',
              options: [
                'Der Call-Stack wächst bis zum Absturz (`Stack Overflow`)',
                'JavaScript gibt automatisch `0` zurück',
                'Die Funktion wird automatisch in eine Schleife verwandelt',
              ],
              correct: 0,
              why: 'Jeder Aufruf legt einen neuen Frame auf den Call-Stack; ohne Basisfall wird nie abgebaut, bis der Stack überläuft!',
            },
          },
          bites: [
            {
              title: 'Anatomie der Rekursion & der Call-Stack',
              text: 'Jede saubere Rekursion hat genau zwei Zutaten: einen **Basisfall** (z. B. `if (n <= 1) return 1;`) und einen **rekursiven Schritt**, der das Problem strikt verkleinert (`return n * fak(n - 1);`). Im Hintergrund arbeitet kein Zauber, sondern ein gewöhnlicher **LIFO-Stack** (**Call-Stack**): `fak(4)` pausiert und wartet auf `fak(3)` → wartet auf `fak(2)` → wartet auf `fak(1)`. Erst beim Basisfall `fak(1) = 1` baut sich der Stapel rückwärts wieder ab: `2 * 1 = 2` → `3 * 2 = 6` → `4 * 6 = 24`. Die maximale Stapelhöhe bestimmt den **Speicherbedarf $O(d)$**!',
              analogy: 'Wie russische Matrjoschka-Puppen: Du öffnest eine nach der anderen bis zur kleinsten Puppe (Basisfall) und setzt sie danach in umgekehrter Reihenfolge wieder zusammen.',
              takeaway: 'Basisfall + echtes Kleinerwerden = garantierte Terminierung. Speicherbedarf einer Rekursion ist mindestens ihre maximale Tiefe $O(d)$.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie viele Stack-Frames für `fak(...)` liegen bei `fak(4)` im tiefsten Moment (beim Erreichen von `fak(1)`) gleichzeitig auf dem Call-Stack?',
                options: ['4 Frames (`fak(4)`, `fak(3)`, `fak(2)`, `fak(1)`)', '1 Frame', '16 Frames'],
                correct: 0,
                why: 'Alle vier Aufrufe sind noch offen, weil `fak(4)` auf `fak(3)`, `fak(3)` auf `fak(2)` und `fak(2)` auf `fak(1)` wartet!',
              },
            },
            {
              title: 'Der Rekursionsbaum: Warum naives `fib(n)` explodiert',
              text: 'Wenn sich eine Funktion pro Schritt **zweimal** selbst aufruft — wie bei der naiven Fibonacci-Funktion `fib(n) = fib(n - 1) + fib(n - 2)` — verzweigt sich der **Rekursionsbaum** rasant! Schon für `fib(4)` wird `fib(2)` doppelt und `fib(1)` dreifach berechnet. Für `fib(5)` entstehen bereits **15 Aufrufe**, und für `fib(45)` sind es über **3 Milliarden Aufrufe ($O(2^n)$)**! Die elegante Rettung heißt **Memoization** (Zwischenergebnisse in einer Map merken) oder eine einfache **Schleife** → sofort **$O(n)$**!',
              analogy: 'Naives Fibonacci ist wie jemand, der jeden Tag vergisst, was 7 × 8 ist, und jedes Mal neu alle 7 Finger achtmal abzählt — Memoization schreibt das Ergebnis einmal auf einen Notizzettel.',
              takeaway: 'Verzweigt sich eine Rekursion mit überlappenden Teilproblemen, explodiert der Baum auf $O(2^n)$ — Memoization oder Iteration drückt ihn auf $O(n)$.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die naive rekursive Funktion `fib(n) = fib(n - 1) + fib(n - 2)` hat lineare Laufzeit $O(n)$.',
                answer: false,
                why: 'Falsch! Durch die ständige Verdopplung der Aufrufe ohne Zwischenspeichern liegt sie bei exponentiellen $O(2^n)$!',
              },
            },
            {
              title: 'Stack Overflow vermeiden & Wann Rekursion glänzt',
              text: 'Typische Stack-Overflow-Auslöser sind: (1) Basisfall vergessen, (2) falscher Fortschritt (z. B. `n + 1` statt `n - 1`), (3) zu strenge Abbruchprüfung (`n === 0` wird bei `n = -1` übersprungen → besser `n <= 0`!) oder (4) extrem tiefe lineare Rekursion (`sum(100000)` sprengt den JS-Call-Stack von ca. 10.000 Frames!). **Faustregel:** Für flache lineare Schleifen nutze Iteration ($O(1)$ Speicher); für **Bäume, Graphen, Divide & Conquer (Merge Sort, Quicksort) und Backtracking** ist Rekursion das klarste und mächtigste Werkzeug!',
              analogy: 'Um eine gerade Treppe mit 100.000 Stufen zu zählen, gehst du sie einfach ab (Schleife). Um ein verzweigtes Labyrinth oder einen Stammbaum zu erkunden, glänzt Rekursion!',
              takeaway: 'Defensive Basisfälle (`n <= 0` statt `n === 0`) schützen vor Endlosrekursion; Rekursion glänzt besonders bei Bäumen & Teile-und-Herrsche.',
              pitfall: 'Prüfe im Basisfall nach Möglichkeit mit `<=` statt `===`, damit auch unerwartete negative Eingaben sicher abgefangen werden.',
              check: {
                type: 'choice',
                q: 'Für welches Problem ist eine **einfache `for`-Schleife** gegenüber einer Rekursion klar besser (u. a. wegen Stack-Overflow-Schutz)?',
                options: [
                  'Die Summe aller Zahlen in einem Array mit 500.000 Einträgen berechnen',
                  'Einen balancierten Binärbaum der Tiefe 18 durchlaufen',
                  'Merge Sort auf einem Array ausführen (Tiefe log₂ n ≈ 20)',
                ],
                correct: 0,
                why: 'Eine lineare Rekursion der Tiefe 500.000 sprengt den Call-Stack — eine Schleife löst das sicher in $O(1)$ Speicher. Balancierte Bäume & Merge Sort haben nur Tiefe $O(\\log n) \\approx 20$!',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau und Abbau des Call-Stacks bei `fak(4)`: Erst stapeln bis zum Basisfall, dann Ergebnisse zurückreichen.',
              diagram: {
                type: 'layers',
                title: 'Call-Stack im tiefsten Punkt von fak(4)',
                layers: [
                  { label: 'fak(1) → Basisfall! gibt 1 zurück', note: 'Top of Stack (zuletzt rein, zuerst raus)' },
                  { label: 'fak(2) wartet auf 2 * fak(1) → gibt 2 zurück' },
                  { label: 'fak(3) wartet auf 3 * fak(2) → gibt 6 zurück' },
                  { label: 'fak(4) wartet auf 4 * fak(3) → Ergebnis 24', note: 'Bottom of Stack (erster Aufruf)' },
                ],
              },
            },
            {
              caption: 'Im Rekursionsbaum von fib(4) wird fib(2) unnötigerweise doppelt berechnet — Ursache für O(2ⁿ).',
              diagram: {
                type: 'hierarchy',
                title: 'Rekursionsbaum von naivem fib(4) (9 Aufrufe!)',
                root: 'fib(4) = 3',
                children: [
                  { label: 'fib(3) = 2', children: ['fib(2) = 1 [doppelt!]', 'fib(1) = 1'] },
                  { label: 'fib(2) = 1 [doppelt!]', children: ['fib(1) = 1', 'fib(0) = 0'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne rekursiv die **Quersumme** (`digitSum(n)`) einer nicht-negativen ganzen Zahl `n` (z. B. `digitSum(472) = 4 + 7 + 2 = 13`) und zeige Basisfall & Rückweg.',
            steps: [
              '**Basisfall:** Ist `n < 10` (einstellige Zahl `0..9`), ist die Quersumme einfach `n` selbst → `return n;`.',
              '**Rekursiver Schritt:** Die letzte Ziffer ist `n % 10`, die restlichen Ziffern sind `Math.floor(n / 10)` → `return (n % 10) + digitSum(Math.floor(n / 10));`.',
              'Durchlauf für `digitSum(472)`: `2 + digitSum(47)` → `2 + (7 + digitSum(4))` → Basisfall `digitSum(4) = 4`!',
              'Rückbau des Call-Stacks: `7 + 4 = 11` → `2 + 11 = 13`. Anzahl der Frames = Ziffernzahl ($O(\\log_{10} n)$)!',
            ],
            code: 'function digitSum(n) {\n  if (n < 10) return n;\n  return (n % 10) + digitSum(Math.floor(n / 10));\n}',
            answer: '`digitSum(472) = 13` nach nur 3 Stack-Frames (`472 -> 47 -> 4`).',
            checkpoint: {
              afterStep: 1,
              question: 'Warum garantiert `Math.floor(n / 10)` für jedes `n >= 10` die Terminierung?',
              options: [
                'Weil jede Division durch 10 mindestens eine Ziffer abschneidet, sodass `n` streng kleiner wird und nach endlich vielen Schritten `< 10` erreicht',
                'Weil `n % 10` immer 0 ergibt',
                'Weil JavaScript Rekursion nach 3 Schritten automatisch beendet',
              ],
              correct: 0,
              explain: 'Jeder Schritt schrumpft die Zahl um den Faktor 10 → garantiert nach $\\lfloor \\log_{10} n \\rfloor + 1$ Schritten im Basisfall `n < 10`!',
            },
            whatIf: {
              question: 'Was passiert in JavaScript, wenn man `Math.floor(...)` vergisst und `digitSum(n / 10)` schreibt?',
              answer: 'Aus `472 / 10` wird `47.2`, daraus `4.72` (ist `< 10`!) — die Rückgabe wird eine kaputte Kommazahl statt `13`! Deshalb bei Ganzzahl-Division in JS immer `Math.floor(...)` nutzen.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'trace',
              afterBite: 0,
              level: 1,
              prompt: 'Verfolge die rekursive Funktion `sumTo(3)` beim Abstieg bis zum Basisfall und beim Rückweg!',
              lang: 'javascript',
              code: `function sumTo(n) {
  if (n <= 1) return n;
  const sub = sumTo(n - 1);
  return n + sub;
}`,
              steps: [
                { line: 1, vars: { call: 'sumTo(3)', n: 3, depth: 1 }, note: 'Startaufruf sumTo(3) auf dem Call-Stack.' },
                { line: 3, vars: { call: 'sumTo(2)', n: 2, depth: 2 }, note: 'sumTo(3) pausiert und ruft sumTo(2) auf.' },
                { line: 3, vars: { call: 'sumTo(1)', n: 1, depth: 3 }, note: 'sumTo(2) pausiert und ruft sumTo(1) auf.' },
                { line: 2, vars: { call: 'sumTo(1)', n: 1, ret: 1 }, note: 'Basisfall n <= 1 erreicht → gibt 1 zurück!' },
                { line: 4, vars: { call: 'sumTo(2)', n: 2, sub: 1, ret: 3 }, note: 'sumTo(2) rechnet 2 + 1 = 3 und gibt 3 zurück.' },
                { line: 4, vars: { call: 'sumTo(3)', n: 3, sub: 3, ret: 6 }, output: '6', note: 'sumTo(3) rechnet 3 + 3 = 6 — Endergebnis!' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'depth', expected: '3', options: ['1', '2', '3', '4'] },
                { stepIndex: 4, ask: 'varValue', varName: 'ret', expected: '3', options: ['1', '2', '3', '6'] },
              ],
              hints: ['Beim Erreichen von `sumTo(1)` sind 3 Aufrufe gleichzeitig offen; danach addiert `sumTo(2)` `2 + 1 = 3`.'],
              explain: 'Der Call-Stack baut 3 Frames auf (`3 -> 2 -> 1`) und rechnet beim Abbau `1 -> 3 -> 6` zusammen.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Diese rekursive Countdown-Funktion stürzt bei `countdown(-2)` mit einem **Stack Overflow** ab. Finde die verwundbare Zeile!',
              steps: [
                'function countdown(n) {',
                '  if (n === 0) return "Start!";',
                '  return n + "," + countdown(n - 1);',
                '}',
              ],
              errorIndex: 1,
              fixes: [
                'Der Basisfall `n === 0` wird bei negativen Zahlen (`-2 -> -3 -> -4 ...`) nie getroffen — besser defensiv `if (n <= 0) return "Start!";` schreiben!',
                'In Zeile 3 muss `countdown(n + 1)` statt `countdown(n - 1)` stehen.',
                'Strings dürfen in rekursiven Funktionen nicht mit `+` verbunden werden.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit `n - 1`, wenn `n` bereits kleiner als `0` ist?'],
              explain: 'Defensive Basisfälle (`n <= 0`) fangen ungültige oder übersprungene Startwerte sauber ab und verhindern endlose Rekursion.',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 2,
              problem: 'Naives `fib(n)` ruft für $n \\ge 2$ sowohl `fib(n - 1)` als auch `fib(n - 2)` auf (`fib(0)` und `fib(1)` sind je 1 Aufruf; `fib(3)` erzeugt 5 Aufrufe; `fib(4)` erzeugt 9 Aufrufe). Wie viele Aufrufe erzeugt `fib(5)` insgesamt?',
              answer: { type: 'number', value: '15', tolerance: 0 },
              hints: ['Formel: `calls(5) = 1 + calls(4) + calls(3)`, also $1 + 9 + 5$.'],
              steps: ['`calls(5) = 1 (für fib(5) selbst) + 9 (fib(4)) + 5 (fib(3)) = 15` Aufrufe!'],
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 2,
              title: 'Rekursive Quersumme implementieren',
              task: 'Schreibe eine rekursive Funktion `digitSum(n)`, die für eine ganze Zahl `n >= 0` die Summe aller Dezimalziffern berechnet (z. B. `digitSum(472) === 13`).',
              starter: 'function digitSum(n) {\n  // Basisfall + rekursiver Aufruf mit n % 10 und Math.floor(n / 10)\n  return 0;\n}\n',
              tests: [
                { call: 'digitSum(472)', expected: '13' },
                { call: 'digitSum(9005)', expected: '14' },
                { call: 'digitSum(7)', expected: '7' },
                { call: 'digitSum(0)', expected: '0' },
              ],
              hints: [
                'Basisfall: `if (n < 10) return n;`.',
                'Rekursion: `return (n % 10) + digitSum(Math.floor(n / 10));`.',
              ],
              solution: 'function digitSum(n) {\n  if (n < 10) return n;\n  return (n % 10) + digitSum(Math.floor(n / 10));\n}',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über Rekursion und den Call-Stack stimmen? (Wähle alle richtigen)',
              options: [
                'Jeder aktive rekursive Aufruf belegt Speicher auf dem Call-Stack, weshalb die Speicherkomplexität mindestens der maximalen Rekursionstiefe entspricht.',
                'Fehlt ein erreichbarer Basisfall oder schrumpft das Problem nicht, droht ein `Stack Overflow`.',
                'Memoization (Zwischenspeichern berechneter Werte) reduziert naives `fib(n)` von $O(2^n)$ auf $O(n)$.',
                'Rekursive Funktionen sind grundsätzlich immer schneller und speichersparsamer als iterative Schleifen.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Verbraucht eine einfache Schleife Stack-Frames pro Schritt?'],
              explain: 'Iteration verbraucht meist weniger Overhead und nur $O(1)$ Stack-Speicher — Rekursion wählt man wegen Klarheit auf Bäumen, Graphen und Teile-und-Herrsche.',
            },
          ],
        }),
      },

      /* ---------- Lektion 10 ---------- */
      {
        id: 'salg-l10',
        title: 'Zwei-Zeiger-Technik (Two Pointers) & Sliding Window — von O(n²) auf O(n)!',
        goal: 'Gegenläufige Zeiger und das Sliding-Window-Muster sicher anwenden, um Doppelschleifen auf lineares O(n) zu beschleunigen, und beide Muster in JavaScript implementieren.',
        set: makeSet('salg-l10-set', now, {
          kind: 'java',
          topic: 'Two Pointers & Sliding Window (O(n))',
          intro: 'Zwei der beliebtesten Coding-Interview- und Praxis-Techniken überhaupt: Wie zwei kluge Index-Zeiger eine träge O(n²)-Doppelschleife in blitzschnelles O(n) verwandeln!',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Echtzeit-Sensordaten & Palindrom-Prüfer beschleunigen',
            role: 'Algorithm-Engineer',
            setting: 'Euer Sensor-Dashboard berechnet den heißesten 60-Sekunden-Zeitraum bisher mit einer Doppelschleife — bei 100.000 Messwerten hakt die Anzeige spürbar.',
            goal: 'Sliding Window mit O(1)-Fensterupdate und gegenläufige Two Pointers sauber tracen und coden.',
          },
          glossary: [
            { term: 'Two Pointers (Gegenläufig)', def: 'Zwei Indizes starten an den Enden (`left = 0`, `right = n - 1`) und laufen aufeinander zu, bis sie sich treffen — O(n) Zeit, O(1) Speicher.' },
            { term: 'Sliding Window', def: 'Ein zusammenhängendes Teilintervall `[start..end]`, das über ein Array gleitet und beim Weiterschieben nur den rausfallenden und den neuen Randwert aktualisiert.' },
            { term: 'In-Place-Prüfung', def: 'Prüfung oder Umordnung direkt über Indizes ohne das Anlegen eines umgedrehten Hilfs-Strings oder Kopie-Arrays.' },
            { term: 'Monotonie (Sortierte Summe)', def: 'In einem sortierten Array erhöht `left++` die Paar-Summe garantiert, während `right--` sie garantiert verkleinert.' },
          ],
          hook: {
            title: 'Erst tippen: Fenster-Summe ohne alles neu zu addieren!',
            text: 'Die Summe der 3 Messwerte `[4, 2, 7]` beträgt `13`. Jetzt rutscht das 3er-Fenster im Array `[4, 2, 7, 9]` genau eine Position nach rechts auf `[2, 7, 9]`. Wie berechnest du die neue Summe in nur **2 Rechenschritten**, statt alle Zahlen neu zu addieren?',
            analogy: 'Wenn in einem Bus mit 40 Fahrgästen vorn 1 Person aussteigt und hinten 1 Person einsteigt, zählst du nicht alle 40 neu — du rechnest einfach `-1 + 1`!',
            check: {
              type: 'choice',
              q: 'Wie lautet das $O(1)$-Update beim Verschieben des Fensters von `[4, 2, 7]` (Summe `13`) auf `[2, 7, 9]`?',
              options: ['`13 - 4 + 9 = 18`', '`13 + 9 = 22`', '`13 - 7 + 9 = 15`'],
              correct: 0,
              why: 'Die `4` fällt links aus dem Fenster heraus (`- 4`), die `9` tritt rechts neu hinein (`+ 9`) → `13 - 4 + 9 = 18` in konstantem $O(1)$!',
            },
          },
          bites: [
            {
              title: 'Gegenläufige Two Pointers: Von beiden Enden zur Mitte',
              text: 'Wenn du zwei Positionen in einem Array oder String vergleichen musst (z. B. **Palindrom-Prüfung**, **Array umdrehen** oder **Two-Sum in einem sortierten Array**), setzen wir `left = 0` ganz links und `right = n - 1` ganz rechts. Bei sortiertem Two-Sum testen wir `s = arr[left] + arr[right]`: Ist `s < target`, muss die Summe größer werden → `left++`! Ist `s > target`, muss sie kleiner werden → `right--`! Weil jeder Zeiger höchstens $n$ Schritte geht, sinkt die Laufzeit von $O(n^2)$ auf **$O(n)$** bei nur **$O(1)$ Zusatzspeicher**!',
              analogy: 'Wie zwei Menschen, die von beiden Enden eines Bücherregals aufeinander zulaufen — jeder fasst jedes Buch höchstens einmal an.',
              takeaway: 'Gegenläufige Zeiger (`left < right`) lösen Palindrome und sortiertes Two-Sum in $O(n)$ Zeit und $O(1)$ Speicher.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Im sortierten Array `[1, 3, 6, 8, 12]` suchst du das Paar mit Summe `14`. Aktuell ist `left = 0 (1)` und `right = 4 (12)`, Summe `13 < 14`. Welchen Zeiger bewegst du?',
                options: ['`left++` (auf Index 1 → Wert 3), um die Summe zu vergrößern', '`right--` (auf Index 3 → Wert 8)', 'Beide gleichzeitig'],
                correct: 0,
                why: 'Da das Array aufsteigend sortiert ist, macht nur `left++` die Summe größer (von `13` auf `3 + 12 = 15`)!',
              },
            },
            {
              title: 'Sliding Window (feste Breite k): Von O(n·k) auf O(n)',
              text: 'Sollst du die maximale Summe (oder den Durchschnitt) aller zusammenhängenden Teilstücke der Länge `k` finden, summiert ein naiver Ansatz für jeden Startpunkt alle `k` Werte neu → **$O(n \\cdot k)$** (für $k \\approx n/2$ also **$O(n^2)$**!). Das **Sliding Window** berechnet die Summe des ersten Fensters `[0..k-1]` genau einmal und schiebt das Fenster dann Schritt für Schritt weiter: **`winSum += nums[i] - nums[i - k]`**! Egal ob `k = 3` oder `k = 50.000`: Jeder Schritt kostet nur **$O(1)$**, der gesamte Durchlauf immer **$O(n)$**!',
              analogy: 'Wie ein Zugfenster, das an Häusern vorbeigleitet: Rechts kommt immer genau ein Haus neu ins Bild, links verschwindet genau eines.',
              takeaway: 'Sliding Window ersetzt wiederholtes Aufsummieren durch das $O(1)$-Delta `+ neu - alt` → immer $O(n)$!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Beim Sliding Window der festen Breite `k` fällt beim Vorrücken auf Index `i` das Element `nums[{{1}}]` links aus dem Fenster heraus.',
                answer: ['i - k', 'i-k'],
                options: ['i - 1', 'i - k', 'i + k', 'k - 1'],
                why: 'Das neue Fenster umfasst `[i - k + 1 .. i]`, also hat genau `nums[i - k]` das Fenster links verlassen!',
              },
            },
            {
              title: 'Wann greift Two Pointers / Sliding Window — und wann nicht?',
              text: 'Prüfe vor dem Einsatz immer die **Voraussetzung**: (1) Gegenläufiges Two-Sum funktioniert nur auf **sortierten** Arrays (auf unsortierten Arrays nimmst du die Hash-`Map` aus Lektion 8!). (2) **Variables Sliding Window** (z. B. *„längstes Teilstück ohne doppelte Zeichen“* oder *„kürzestes Teilstück mit Summe ≥ S“*) braucht eine **monotone Bedingung** — bei Summen etwa nur nicht-negative Zahlen, weil negative Zahlen das Schrumpfen unvorhersehbar machen! Für feste Breite `k` funktioniert Sliding Window dagegen auch mit negativen Zahlen tadellos.',
              analogy: 'Ein Schieberegler klappt nur dann gezielt, wenn „nach rechts schieben“ immer größer und „nach links schieben“ immer kleiner macht.',
              takeaway: 'Feste Fensterbreite `k`: funktioniert immer in $O(n)$. Gegenläufiges Two-Sum braucht Sortierung; variables Summen-Window braucht nicht-negative Werte.',
              pitfall: 'Achte bei `maxWindowSum` mit negativen Zahlen darauf, `best` mit der ersten Fenstersumme zu initialisieren — niemals blind mit `0` (sonst scheitert `[-5, -2, -8]`!).',
              check: {
                type: 'tf',
                statement: 'Initialisiert man `best = 0` statt `best = winSum` in `maxWindowSum`, liefert die Funktion für ein Array aus lauter negativen Zahlen (z. B. `[-5, -2, -4], k = 2`) fälschlich `0` statt `-6`.',
                answer: true,
                why: 'Stimmt! Keine Fenstersumme ist `>= 0`, daher würde `best = 0` niemals aktualisiert — immer `let best = winSum;` als Startwert nutzen!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die zwei Varianten der Zwei-Zeiger-Welt im direkten Überblick.',
              diagram: {
                type: 'compare',
                title: 'Gegenläufige Two Pointers vs. Sliding Window',
                columns: [
                  {
                    title: 'Gegenläufig (left ↔ right)',
                    items: ['Start an beiden Enden (0 und n-1)', 'Laufen aufeinander zu', 'Palindrom-Check & Array-Reverse', 'Two-Sum auf sortiertem Array'],
                  },
                  {
                    title: 'Sliding Window (start → end)',
                    items: ['Beide Zeiger wandern nach rechts', 'Betrachtet zusammenhängende Subarrays', 'Max-Summe fester Breite k in O(n)', 'Längster Substring ohne Duplikate'],
                  },
                ],
              },
            },
            {
              caption: 'Sliding Window (k = 3) über [4, 2, 7, 9, 1]: Pro Schritt fällt ein Wert links raus und einer kommt rechts rein.',
              diagram: {
                type: 'memory',
                title: 'Sliding Window der Breite k = 3',
                cells: [
                  { id: 'w0', index: '0', value: '4', note: 'fällt raus (-4)' },
                  { id: 'w1', index: '1', value: '2', highlight: true },
                  { id: 'w2', index: '2', value: '7', highlight: true },
                  { id: 'w3', index: '3', value: '9', highlight: true, note: 'kommt rein (+9)' },
                  { id: 'w4', index: '4', value: '1' },
                ],
                pointers: [
                  { label: 'Fenster-Start', to: 1 },
                  { label: 'Fenster-Ende', to: 3 },
                ],
              },
            },
          ],
          example: {
            problem: 'Finde im Array `nums = [2, 1, 5, 1, 3, 2]` die maximale Summe eines zusammenhängenden Fensters der Breite `k = 3` per Sliding Window.',
            steps: [
              'Erstes Fenster `[0..2]` = `[2, 1, 5]`: `winSum = 2 + 1 + 5 = 8`, `best = 8`.',
              '`i = 3`: Fenster wird `[1, 5, 1]`: `winSum = 8 + nums[3] - nums[0] = 8 + 1 - 2 = 7` → `best` bleibt `8`.',
              '`i = 4`: Fenster wird `[5, 1, 3]`: `winSum = 7 + nums[4] - nums[1] = 7 + 3 - 1 = 9` → neues `best = 9`!',
              '`i = 5`: Fenster wird `[1, 3, 2]`: `winSum = 9 + nums[5] - nums[2] = 9 + 2 - 5 = 6` → Endergebnis `best = 9`!',
            ],
            code: 'let win = 0;\nfor (let i = 0; i < k; i++) win += nums[i];\nlet best = win;\nfor (let i = k; i < nums.length; i++) {\n  win += nums[i] - nums[i - k];\n  if (win > best) best = win;\n}',
            answer: 'Maximale 3er-Summe = **`9`** (Fenster `[5, 1, 3]`), berechnet in $O(n)$ Zeit und $O(1)$ Speicher.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum bleibt die Laufzeit dieser Funktion selbst bei `k = 50.000` und `n = 100.000` exakt $O(n)$?',
              options: [
                'Weil jede Zahl genau einmal addiert und höchstens einmal subtrahiert wird — keine verschachtelte Schleife!',
                'Weil die zweite Schleife in `k`-er Sprüngen läuft',
                'Weil JavaScript große Schleifen überspringt',
              ],
              correct: 0,
              explain: 'Die erste Schleife läuft `k`-mal, die zweite `(n - k)`-mal → insgesamt exakt `n` Durchläufe ($O(n)$)!',
            },
            whatIf: {
              question: 'Was solltest du zurückgeben, wenn `k <= 0` oder `k > nums.length` übergeben wird?',
              answer: 'Ein sauberer Guard ganz oben (`if (k <= 0 || k > nums.length) return 0;` bzw. `null`) verhindert ungültige Array-Zugriffe `nums[i] === undefined` (`NaN`)!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Aufgabe dem besseren $O(n)$-Muster zu: **Gegenläufige Two Pointers** oder **Sliding Window**?',
              groups: ['Gegenläufige Two Pointers', 'Sliding Window'],
              items: [
                { text: 'Prüfen, ob ein Wort vorwärts und rückwärts gleich lautet (Palindrom)', group: 0 },
                { text: 'Maximale Summe von k direkt aufeinanderfolgenden Tagesumsätzen finden', group: 1 },
                { text: 'In einem sortierten Array zwei Zahlen mit Zielsumme S finden', group: 0 },
                { text: 'Längster zusammenhängender Teilstring ohne doppelte Buchstaben', group: 1 },
                { text: 'Ein Array komplett In-Place umdrehen', group: 0 },
              ],
              hints: ['Zusammenhängender Abschnitt (Subarray/Substring) = Sliding Window; Vergleich von beiden Enden = Gegenläufige Zeiger.'],
              explain: 'Das Erkennen des passenden Musters verwandelt viele knifflige Aufgaben sofort in sauberen $O(n)$-Code.',
            },
            {
              type: 'trace',
              afterBite: 0,
              level: 2,
              prompt: 'Verfolge die gegenläufigen Two Pointers auf dem sortierten Array `a = [1, 3, 4, 7, 11]` für die Zielsumme `target = 10`!',
              lang: 'javascript',
              code: `let l = 0, r = 4;
while (l < r) {
  let s = a[l] + a[r];
  if (s === 10) return [l, r];
  if (s < 10) l++;
  else r--;
}`,
              steps: [
                { line: 1, vars: { l: 0, r: 4 }, note: 'Start an beiden Enden: a[0]=1, a[4]=11.' },
                { line: 3, vars: { l: 0, r: 4, s: 12 }, note: 'Summe s = 1 + 11 = 12 (> 10).' },
                { line: 6, vars: { l: 0, r: 3, s: 12 }, note: 'Zu groß → r wandert nach links auf 3.' },
                { line: 3, vars: { l: 0, r: 3, s: 8 }, note: 'Summe s = 1 + 7 = 8 (< 10).' },
                { line: 5, vars: { l: 1, r: 3, s: 8 }, note: 'Zu klein → l wandert nach rechts auf 1.' },
                { line: 3, vars: { l: 1, r: 3, s: 10 }, note: 'Summe s = 3 + 7 = 10!' },
                { line: 4, vars: { l: 1, r: 3, s: 10 }, output: '[1,3]', note: 'Treffer! Rückgabe [1, 3].' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'r', expected: '3', options: ['2', '3', '4'] },
                { stepIndex: 3, ask: 'varValue', varName: 's', expected: '8', options: ['7', '8', '10', '12'] },
              ],
              hints: ['Bei `s = 12 > 10` wird `r` um 1 verringert (`r = 3`, Wert `7`); die nächste Summe ist `a[0] + a[3] = 1 + 7 = 8`.'],
              explain: 'In nur 3 Vergleichen finden die gegenläufigen Zeiger das Paar `[1, 3]` (`3 + 7 = 10`).',
            },
            {
              type: 'calc',
              afterBite: 1,
              level: 1,
              problem: 'Im Array `[6, 3, 8, 5, 11]` beträgt die Summe des 3er-Fensters `[6, 3, 8]` genau `17`. Wie groß ist die neue Summe nach einem Sliding-Window-Schritt nach rechts auf `[3, 8, 5]`?',
              answer: { type: 'number', value: '16', tolerance: 0 },
              hints: ['Rechne `17 - 6 + 5` (rausfallende `6` abziehen, neue `5` addieren).'],
              steps: ['$17 - 6 + 5 = 16$ (Gegenprobe: $3 + 8 + 5 = 16$).'],
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 2,
              title: 'Sliding Window: Maximale Fenstersumme',
              task: 'Schreibe `maxWindowSum(nums, k)`, das mit dem Sliding-Window-Verfahren in $O(n)$ die größte Summe eines zusammenhängenden Teilbereichs der Länge `k` zurückgibt (funktioniert auch bei negativen Zahlen; bei `k <= 0 || k > nums.length` gib `0` zurück).',
              starter: 'function maxWindowSum(nums, k) {\n  if (k <= 0 || k > nums.length) return 0;\n  // Berechne erst das Startfenster, dann schiebe in O(n)\n  return 0;\n}\n',
              tests: [
                { call: 'maxWindowSum([2, 1, 5, 1, 3, 2], 3)', expected: '9' },
                { call: 'maxWindowSum([-5, -2, -4, -1], 2)', expected: '-5' },
                { call: 'maxWindowSum([10, 4, 2, 5, 6, 3, 8, 1], 3)', expected: '17' },
                { call: 'maxWindowSum([7], 1)', expected: '7' },
              ],
              hints: [
                'Summiere erst `nums[0..k-1]` in `win` und setze `let best = win;` (nicht `0`!).',
                'In der zweiten Schleife `for (let i = k; i < nums.length; i++)`: `win += nums[i] - nums[i - k]; if (win > best) best = win;`.',
              ],
              solution: 'function maxWindowSum(nums, k) {\n  if (k <= 0 || k > nums.length) return 0;\n  let win = 0;\n  for (let i = 0; i < k; i++) win += nums[i];\n  let best = win;\n  for (let i = k; i < nums.length; i++) {\n    win += nums[i] - nums[i - k];\n    if (win > best) best = win;\n  }\n  return best;\n}',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Palindrom-Prüfung mit Two Pointers (O(1) Speicher)',
              task: 'Implementiere `isPalindrome(str)` mit gegenläufigen Zeigern (`l`, `r`) in $O(n)$ Zeit und $O(1)$ Zusatzspeicher (Groß-/Kleinschreibung ignorieren, keine `.reverse()`-Kopie bauen!).',
              starter: 'function isPalindrome(str) {\n  // Nutze l = 0 und r = str.length - 1\n  return false;\n}\n',
              tests: [
                { call: 'isPalindrome("lagerregal")', expected: 'true' },
                { call: 'isPalindrome("Anna")', expected: 'true' },
                { call: 'isPalindrome("Merkora")', expected: 'false' },
                { call: 'isPalindrome("a")', expected: 'true' },
              ],
              hints: [
                'Wandle zeichenweise mit `str[l].toLowerCase() !== str[r].toLowerCase()` ab, solange `l < r`.',
                'Bei Ungleichheit sofort `return false;`, sonst `l++; r--;`. Nach der Schleife `return true;`.',
              ],
              solution: 'function isPalindrome(str) {\n  let l = 0;\n  let r = str.length - 1;\n  while (l < r) {\n    if (str[l].toLowerCase() !== str[r].toLowerCase()) return false;\n    l++;\n    r--;\n  }\n  return true;\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'salg-l11',
        title: 'Binärbäume & Traversierungen: Pre-Order, In-Order, Post-Order & Level-Order',
        goal: 'Aufbau und Fachbegriffe von Binärbäumen sicher beherrschen, alle vier Traversierungen (Pre-, In-, Post-, Level-Order) exakt bestimmen und Baumhöhe rekursiv in JavaScript coden.',
        set: makeSet('salg-l11-set', now, {
          kind: 'java',
          topic: 'Binärbäume & Baum-Traversierungen',
          intro: 'Dateisysteme, HTML-DOM, JSON, Datenbank-Indizes und Rechenausdrücke — überall stecken Bäume! Lerne, sie in genau der richtigen Reihenfolge abzulaufen.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Baum-Navigator für Dateisystem & Ausdrucks-Parser bauen',
            role: 'Compiler- & Tooling-Entwickler:in',
            setting: 'Euer neues Werkzeug soll Ordner rekursiv löschen, Suchbäume sortiert drucken und die maximale Verschachtelungstiefe messen.',
            goal: 'Alle vier Traversierungen fehlerfrei unterscheiden und die rekursive Baumhöhe implementieren.',
          },
          glossary: [
            { term: 'Wurzel (Root) & Blatt (Leaf)', def: 'Die Wurzel ist der oberste Startknoten ohne Elternteil; ein Blatt ist ein Endknoten ohne Kinder (`left === null && right === null`).' },
            { term: 'Höhe (Height) eines Baums', def: 'Länge des längsten Pfades von der Wurzel zu einem Blatt (als Knotenanzahl: leerer Baum `null` hat Höhe 0, einzelnes Blatt hat Höhe 1).' },
            { term: 'DFS-Traversierung', def: 'Tiefensuche im Baum in drei Varianten je nach Zeitpunkt des Wurzelbesuchs: Pre-Order (W-L-R), In-Order (L-W-R), Post-Order (L-R-W).' },
            { term: 'Level-Order (BFS)', def: 'Breitensuche im Baum mit einer Queue: besucht alle Knoten vollständig Ebene für Ebene von oben nach unten.' },
          ],
          hook: {
            title: 'Erst tippen: In welcher Reihenfolge löscht man einen Ordnerbaum?',
            text: 'Ein Betriebssystem erlaubt es nicht, einen Ordner zu löschen, solange noch Dateien oder Unterordner darin liegen. In welcher Reihenfolge musst du also beim Löschen vorgehen?',
            analogy: 'Erst alle Kinder (Inhalte) entfernen, ganz zum Schluss den Eltern-Ordner selbst — das ist exakt **Post-Order (Links → Rechts → Wurzel)**!',
            check: {
              type: 'choice',
              q: 'Welche Baum-Traversierung verarbeitet immer *zuerst* beide Kinder und erst *danach* den Elternknoten?',
              options: ['Post-Order (L → R → W)', 'Pre-Order (W → L → R)', 'In-Order (L → W → R)'],
              correct: 0,
              why: '**Post**-Order bedeutet „Elternknoten **nach** (post) den Kindern“ — perfekt zum Löschen oder zum Aufsummieren von Ordnergrößen!',
            },
          },
          bites: [
            {
              title: 'Anatomie eines Binärbaums: Knoten, Wurzel, Blätter & Höhe',
              text: 'Ein **Binärbaum** ist eine rekursive Datenstruktur: Entweder ist er leer (`null`), oder er besteht aus einem Knoten `{ val, left, right }`, der auf höchstens **zwei Teilbäume** zeigt. Die **Wurzel (Root)** steht ganz oben (Tiefe 0), **innere Knoten** haben mindestens ein Kind, und **Blätter (Leaves)** haben gar keine Kinder (`left = null, right = null`). Weil jeder Teilbaum wieder selbst ein Binärbaum ist, lassen sich fast alle Baum-Probleme in 3 Zeilen Rekursion lösen — etwa die Höhe: `height(node) = node === null ? 0 : 1 + Math.max(height(node.left), height(node.right))`!',
              analogy: 'Wie ein Stammbaum auf den Kopf gestellt: Die Wurzel sitzt oben und verzweigt sich nach unten bis zu den Blättern.',
              takeaway: 'Ein Binärbaum ist rekursiv definiert (`null` oder `{ val, left, right }`) — jede Operation zerfällt natürlich in links + rechts + Knoten.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie viele Blätter (Knoten ohne Kinder) besitzt der Beispiel-Binärbaum in der Grafik (`10` → `5 (2, 7)` und `15 (12, 20)`)?',
                options: ['4 Blätter (`2, 7, 12, 20`)', '2 Blätter (`5, 15`)', '7 Blätter'],
                correct: 0,
                why: 'Genau die vier untersten Knoten `2, 7, 12, 20` haben keine Kinder mehr — `5`, `15` und `10` sind innere Knoten bzw. Wurzel.',
              },
            },
            {
              title: 'Die drei DFS-Traversierungen: Wo steht die Wurzel?',
              text: 'Alle drei Tiefensuche-Traversierungen (DFS) gehen immer **erst links, dann rechts** — sie unterscheiden sich einzig darin, *wann* der aktuelle Knoten (Wurzel **W**) besucht wird! **(1) Pre-Order (`W - L - R`):** Erst die Wurzel, dann links, dann rechts → ideal zum **Kopieren / Serialisieren** eines Baums. **(2) In-Order (`L - W - R`):** Erst links, dann Wurzel, dann rechts → besucht einen Binären Suchbaum in **exakt aufsteigend sortierter Reihenfolge** (`2, 5, 7, 10, 12, 15, 20`)! **(3) Post-Order (`L - R - W`):** Erst beide Kinder, zuletzt die Wurzel → ideal zum **Löschen** oder Berechnen von **Ordnergrößen**.',
              analogy: 'Merktrick an den lateinischen Vorsilben: **Pre** = Wurzel *vor* den Kindern, **In** = Wurzel *dazwischen*, **Post** = Wurzel *nach* den Kindern!',
              takeaway: 'Pre = W-L-R (Kopieren) · In = L-W-R (BST sortiert!) · Post = L-R-W (Löschen / Bottom-Up-Summen).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Reihenfolge liefert **Post-Order (L-R-W)** für den kleinen 3-Knoten-Baum mit Wurzel `5`, linkem Kind `2` und rechtem Kind `7`?',
                options: ['`2, 7, 5`', '`5, 2, 7`', '`2, 5, 7`'],
                correct: 0,
                why: 'Post-Order = erst Links (`2`), dann Rechts (`7`), zuletzt die Wurzel (`5`) → `2, 7, 5`!',
              },
            },
            {
              title: 'Level-Order-Traversierung (BFS): Ebene für Ebene mit einer Queue',
              text: 'Was, wenn du einen Baum nicht in die Tiefe, sondern **Etage für Etage** durchlaufen willst (erst Ebene 0: `10`, dann Ebene 1: `5, 15`, dann Ebene 2: `2, 7, 12, 20`)? Dafür tauschst du die Rekursion (Stack) einfach gegen eine **FIFO-Queue**! Du legst `root` in die Queue; solange sie nicht leer ist, entnimmst du den vordersten Knoten `curr`, verarbeitest ihn und hängst `curr.left` sowie `curr.right` (falls vorhanden) hinten an die Queue. Laufzeit für *alle* vier Traversierungen: jeder der $n$ Knoten wird genau einmal besucht → **$O(n)$**!',
              analogy: 'Wie ein Buch zeilenweise von oben nach unten zu lesen — erst die Überschrift (Ebene 0), dann alle Kapitel (Ebene 1), dann alle Unterpunkte (Ebene 2).',
              takeaway: 'Level-Order = BFS mit FIFO-Queue; alle 4 Baum-Traversierungen laufen in exakten $O(n)$ Schritten.',
              check: {
                type: 'gap',
                prompt: 'Welche Datenstruktur aus Stufe 1 steuert die **Level-Order-Traversierung** (Ebenenweise) eines Baums? Eine {{1}} (FIFO).',
                answer: ['Queue', 'Warteschlange'],
                options: ['Queue', 'Stack', 'Hash-Tabelle', 'Sortierliste'],
                why: 'Durch das FIFO-Prinzip der **Queue** werden immer erst alle Knoten der aktuellen Ebene abgearbeitet, bevor die Kinder der nächsten Ebene drankommen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Ein perfekter 7-Knoten-Binärbaum mit Wurzel 10, zwei inneren Knoten (5, 15) und vier Blättern (2, 7, 12, 20).',
              diagram: binaryTreeDiagram,
            },
            {
              caption: 'Alle vier Traversierungen für denselben Beispiel-Baum auf einen Blick.',
              diagram: {
                type: 'compare',
                title: 'Die 4 Traversierungen auf dem Baum 10 → 5(2,7), 15(12,20)',
                columns: [
                  {
                    title: 'Pre- & In-Order (DFS)',
                    items: [
                      'Pre-Order (W-L-R): 10, 5, 2, 7, 15, 12, 20',
                      'Einsatz Pre: Baum klonen / speichern',
                      'In-Order (L-W-R): 2, 5, 7, 10, 12, 15, 20',
                      'Einsatz In: BST sortiert auslesen!',
                    ],
                  },
                  {
                    title: 'Post-Order & Level-Order',
                    items: [
                      'Post-Order (L-R-W): 2, 7, 5, 12, 20, 15, 10',
                      'Einsatz Post: Löschen / Ordnergrößen',
                      'Level-Order (BFS): 10, 5, 15, 2, 7, 12, 20',
                      'Einsatz Level: Ebenenweise / kürzester Pfad',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Bestimme für den 5-Knoten-Baum mit Wurzel `8`, linkem Kind `3` (dessen rechtes Kind `6` ist) und rechtem Kind `10` (dessen rechtes Kind `14` ist) die **In-Order-** und die **Level-Order-Folge** sowie die **Höhe**.',
            steps: [
              '**In-Order (L-W-R):** Beginne ganz links bei `3` (kein linkes Kind) → besuche `3`, dann sein rechtes Kind `6` → zurück zur Wurzel `8` → rechts zu `10` (kein linkes Kind), dann `14` → **`3, 6, 8, 10, 14`** (aufsteigend sortiert!).',
              '**Level-Order (Queue):** Ebene 0: `8`; Ebene 1: `3, 10`; Ebene 2: `6, 14` → **`8, 3, 10, 6, 14`**.',
              '**Höhe (Knotenanzahl):** `height(6) = 1`, `height(3) = 1 + max(0, 1) = 2`, `height(10) = 1 + max(0, 1) = 2`, `height(8) = 1 + max(2, 2) = 3`!',
            ],
            code: 'function treeHeight(node) {\n  if (node === null) return 0;\n  return 1 + Math.max(treeHeight(node.left), treeHeight(node.right));\n}',
            answer: 'In-Order: `[3, 6, 8, 10, 14]`, Level-Order: `[8, 3, 10, 6, 14]`, Höhe: `3`.',
            checkpoint: {
              afterStep: 0,
              question: 'Warum kommt bei In-Order eine perfekt sortierte Zahlenfolge heraus?',
              options: [
                'Weil der Beispielbaum ein Binärer Suchbaum (BST) ist und In-Order (L-W-R) stets erst alle kleineren Werte links, dann die Wurzel und zuletzt die größeren Werte rechts besucht',
                'Weil In-Order das Array automatisch mit Quicksort sortiert',
                'Das ist reiner Zufall',
              ],
              correct: 0,
              explain: 'In-Order auf einem BST liefert immer die aufsteigend sortierte Reihenfolge in $O(n)$!',
            },
            whatIf: {
              question: 'Was ändert sich an `treeHeight(node)`, wenn ein Baum nur aus einer Kette von 5 rechten Kindern besteht?',
              answer: 'Jeder Knoten hat `left = null (Höhe 0)` und rechts den Rest — die Höhe wächst auf `5` (= Anzahl aller Knoten `n`), genau der entartete Fall, den wir in Lektion 12 balancieren!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            makeLabelTask(
              'Beschrifte die verdeckten Knoten im Beispiel-Binärbaum (Wurzel 10) anhand der Baumstruktur!',
              binaryTreeDiagram,
              [0, 1, 2, 4, 6],
              ['Die Wurzel `10` steht ganz oben; links hängt `5` mit den Blättern `2` und `7`, rechts hängt `15` mit `12` und `20`.'],
              'Jeder Knoten im Binärbaum hat einen eindeutigen Platz als Wurzel, innerer Knoten oder Blatt.',
            ),
            {
              type: 'order',
              afterBite: 1,
              level: 1,
              prompt: 'Bringe die Knoten des Baums `10 → 5(2, 7), 15(12, 20)` in die exakte **In-Order-Reihenfolge (Links → Wurzel → Rechts)**.',
              items: ['2', '5', '7', '10', '12', '15', '20'],
              hints: ['Erst der gesamte linke Teilbaum (`2, 5, 7`), dann die Wurzel `10`, dann der rechte Teilbaum (`12, 15, 20`).'],
              explain: 'In-Order (L-W-R) besucht einen Binären Suchbaum stets perfekt aufsteigend sortiert!',
            },
            {
              type: 'order',
              afterBite: 1,
              level: 2,
              prompt: 'Bringe die Knoten des Baums `10 → 5(2, 7), 15(12, 20)` in die exakte **Pre-Order-Reihenfolge (Wurzel → Links → Rechts)**.',
              items: ['10', '5', '2', '7', '15', '12', '20'],
              hints: ['Pre-Order beginnt immer mit der Wurzel (`10`), geht dann komplett in den linken Teilbaum (`5`, `2`, `7`) und erst danach in den rechten (`15`, `12`, `20`).'],
              explain: 'Bei Pre-Order (W-L-R) wird jeder Knoten sofort beim ersten Betreten ausgegeben.',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jeden Praxis-Einsatz der optimalen Baum-Traversierung zu.',
              groups: ['Pre-Order (W-L-R)', 'In-Order (L-W-R)', 'Post-Order (L-R-W)', 'Level-Order (BFS)'],
              items: [
                { text: 'Einen Binären Suchbaum aufsteigend sortiert ausgeben', group: 1 },
                { text: 'Einen Ordnerbaum sauber von unten nach oben löschen', group: 2 },
                { text: 'Einen Baum 1:1 klonen oder in eine Datei serialisieren', group: 0 },
                { text: 'Alle Knoten eines Baums Etage für Etage (mit Queue) anzeigen', group: 3 },
                { text: 'Gesamtgröße eines Verzeichnisses aus den Größen aller Unterordner summieren', group: 2 },
              ],
              hints: ['Sortiert = In-Order; erst Kinder dann Eltern = Post-Order; Klonen ab Wurzel = Pre-Order; Etagenweise = Level-Order.'],
              explain: 'Jede der 4 Traversierungen hat ihre ganz eigene Stärke in Compilern, Dateisystemen und Datenbanken.',
            },
            {
              type: 'code',
              lang: 'javascript',
              level: 3,
              title: 'Boss-Code: Höhe eines Binärbaums berechnen',
              task: 'Implementiere `treeHeight(node)` rekursiv: Für einen Knoten `{ val, left, right }` (oder `null`) gib die Höhe als maximale Knotenanzahl von der Wurzel bis zu einem Blatt zurück (`null` → `0`, einzelnes Blatt → `1`).',
              starter: 'function treeHeight(node) {\n  // Basisfall + 1 + max(links, rechts)\n  return 0;\n}\n',
              tests: [
                { call: 'treeHeight(null)', expected: '0' },
                { call: 'treeHeight({ val: 10, left: null, right: null })', expected: '1' },
                { call: 'treeHeight({ val: 10, left: { val: 5, left: { val: 2, left: null, right: null }, right: null }, right: { val: 15, left: null, right: null } })', expected: '3' },
                { call: 'treeHeight({ val: 1, left: null, right: { val: 2, left: null, right: null } })', expected: '2' },
              ],
              hints: [
                'Basisfall: `if (!node) return 0;`.',
                'Rekursion: `return 1 + Math.max(treeHeight(node.left), treeHeight(node.right));`.',
              ],
              solution: 'function treeHeight(node) {\n  if (!node) return 0;\n  return 1 + Math.max(treeHeight(node.left), treeHeight(node.right));\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'salg-l12',
        title: 'Binäre Suchbäume (BST), Balancierung (AVL/Rot-Schwarz-Idee) & Priority Queues / Heaps',
        goal: 'Die globale BST-Invariante prüfen, die Entartungsgefahr und Balance-Rotationen (AVL/Rot-Schwarz) verstehen sowie Binary Heaps (Priority Queues) samt Array-Indexformeln meistern.',
        set: makeSet('salg-l12-set', now, {
          kind: 'java',
          topic: 'BST, Balancierung (AVL/Rot-Schwarz) & Binary Heaps',
          intro: 'Wie halten Datenbanken Daten blitzschnell sortiert — und wie holt eine Notaufnahme-Warteschlange immer in O(1) den dringendsten Patienten hervor?',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Datenbank-Index & Notaufnahme-Prioritätsqueue absichern',
            role: 'Systems-Architekt:in',
            setting: 'Euer einfacher Suchbaum wird beim Import sortierter IDs plötzlich schneckenlangsam ($O(n)$), und für die Job-Warteschlange braucht ihr blitzschnellen Zugriff auf das kleinste Element.',
            goal: 'BST-Invariante im Algo-Labor testen, Balancierung verstehen und das Array-Layout eines Binary Min-Heaps meistern.',
          },
          glossary: [
            { term: 'Binärer Suchbaum (BST)', def: 'Binärbaum mit globaler Ordnung: Alle Knoten im linken Teilbaum sind kleiner, alle im rechten Teilbaum größer als die Wurzel.' },
            { term: 'Balancierter Baum (AVL / Rot-Schwarz)', def: 'Selbstbalancierender BST, der nach Einfügen/Löschen durch Rotationen die Höhe stets in O(log n) hält.' },
            { term: 'Priority Queue (Prioritätswarteschlange)', def: 'Abstrakter Datentyp, der statt FIFO immer das Element mit der höchsten Priorität (kleinster oder größter Schlüssel) zuerst liefert.' },
            { term: 'Binary Heap (Min-Heap)', def: 'Vollständiger Binärbaum im flachen Array: Jeder Elternknoten ist ≤ seine Kinder → Minimum lesen O(1), Einfügen/Entfernen O(log n).' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert, wenn du `1, 2, 3, 4, 5` in einen normalen BST einfügst?',
            text: 'Füge der Reihe nach die bereits sortierten Zahlen `1`, dann `2`, dann `3`, dann `4`, dann `5` in einen simplen, unbalancierten Binären Suchbaum ein. Welche Form nimmt der Baum an?',
            analogy: 'Jede neue Zahl ist größer als alle vorherigen und hängt sich immer rechts an — statt eines buschigen Baums wächst ein langer, schiefer Ast!',
            check: {
              type: 'choice',
              q: 'Zu welcher Datenstruktur entartet ein unbalancierter BST bei aufsteigend sortierter Eingabe?',
              options: [
                'Zu einer einseitigen Kette (wie eine Linked List) mit Höhe $n$ und Suchzeit $O(n)$!',
                'Zu einem perfekten balancierten Baum mit Höhe $\\log_2 n$',
                'Zu einer Hash-Tabelle mit $O(1)$',
              ],
              correct: 0,
              why: 'Ohne Balancierung wird aus der $O(\\log n)$-Traum-Suche im Worst-Case langsames $O(n)$ — genau deshalb wurden AVL- und Rot-Schwarz-Bäume erfunden!',
            },
          },
          bites: [
            {
              title: 'Binäre Suchbäume (BST): Die globale Invariante',
              text: 'Ein **Binärer Suchbaum (BST)** ordnet Werte für schnelles Suchen, Einfügen und Bereichsabfragen: Für **jeden** Knoten `x` gilt, dass **alle** Knoten im gesamten linken Teilbaum kleiner als `x` sind und **alle** Knoten im gesamten rechten Teilbaum größer als `x` sind. **Achtung Falle:** Es reicht *nicht*, nur direkte Kinder lokal über `left.val < node.val < right.val` zu vergleichen! Hängt unter der Wurzel `20` links das Kind `10`, und hat `10` rechts das Kind `25`, ist zwar `25 > 10`, aber `25` steht im *linken Teilbaum von `20`* — die BST-Regel ist verletzt!',
              analogy: 'Eine Grenze gilt nicht nur fürs nächste Zimmer, sondern fürs ganze Gebäude: Alles links der Haupttür `20` muss kleiner als `20` bleiben!',
              takeaway: 'Die BST-Invariante gilt *global* für ganze Teilbäume (nicht nur für direkte Eltern-Kind-Paare). Im balancierten Fall laufen Suchen/Einfügen/Löschen in $O(\\log n)$.',
              labIndex: 0,
              check: {
                type: 'tf',
                statement: 'Ein Baum ist genau dann ein gültiger BST, wenn für jeden Knoten nur gilt: `left.val < node.val < right.val` (ohne Prüfung tieferer Enkel).',
                answer: false,
                why: 'Falsch! Ein Enkel im rechten Teilbaum des linken Kindes könnte größer als die Wurzel sein und so die globale BST-Invariante brechen!',
              },
            },
            {
              title: 'Balancierung: Wie AVL- & Rot-Schwarz-Bäume O(log n) garantieren',
              text: 'Damit ein BST niemals zur $O(n)$-Kette entartet, halten **selbstbalancierende Suchbäume** die Höhe künstlich klein ($h = O(\\log n)$): **(1) AVL-Bäume** verlangen an jedem Knoten, dass sich die Höhen des linken und rechten Teilbaums um **höchstens 1** unterscheiden (Balance-Faktor $\\in \\{-1, 0, +1\\}$). **(2) Rot-Schwarz-Bäume** färben Knoten rot/schwarz und garantieren, dass kein Pfad mehr als **doppelt so lang** ist wie der kürzeste — etwas lockerer als AVL, dafür weniger Umbauten beim Einfügen (Standard in Javas `TreeMap` und C++ `std::map`!). Das Reparaturwerkzeug beider sind blitzschnelle **$O(1)$-Rotationen** (Links-/Rechtsrotation), die die BST-Ordnung exakt bewahren!',
              analogy: 'Wie eine Waage mit Ausgleichsgewicht: Kippt eine Seite des Baums zu tief nach unten, dreht eine Rotation den Schwerpunkt wieder in die Mitte.',
              takeaway: 'AVL- und Rot-Schwarz-Bäume garantieren per $O(1)$-Rotationen eine Höhe von $O(\\log n)$ — damit sind Suche, Einfügen und Löschen auch im Worst-Case $O(\\log n)$!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Wozu dienen **Links- und Rechtsrotationen** in AVL- und Rot-Schwarz-Bäumen?',
                options: [
                  'Sie verkürzen zu tiefe Zweige in $O(1)$, um die Höhe bei $O(\\log n)$ zu halten, ohne die In-Order-Sortierung zu zerstören',
                  'Sie verwandeln den Baum in ein unsortiertes Array',
                  'Sie löschen automatisch die Hälfte aller gespeicherten Werte',
                ],
                correct: 0,
                why: 'Rotationen hängen nur 2–3 Zeiger in $O(1)$ um, stellen die Balance wieder her und lassen die In-Order-Sortierung 100 % unverändert!',
              },
            },
            {
              title: 'Binary Heap & Priority Queue: Ein Baum ohne Zeiger im Array!',
              text: 'Brauchst du gar nicht *alle* Werte sortiert, sondern immer nur blitzschnell das **kleinste (oder größte) Element** (z. B. Notaufnahme-Triage, Task-Scheduler, Dijkstra-Algorithmus)? Dann ist der **Binary Min-Heap** die perfekte **Priority Queue**! Die **Heap-Eigenschaft** ist viel lockerer als beim BST: Jeder Elternknoten ist einfach $\\le$ seine beiden Kinder (so steht das globale Minimum **immer** an der Wurzel → `peekMin()` in **$O(1)$**!). Und der Clou: Weil ein Binary Heap stets lückenlos von links nach rechts gefüllt ist, braucht er **gar keine Zeiger** — er lebt direkt in einem **flachen Array** (0-basiert): **linkes Kind = `2*i + 1`**, **rechtes Kind = `2*i + 2`**, **Elternteil = `Math.floor((i - 1) / 2)`**! Einfügen (*Bubble-Up*) und Minimum entfernen (*Bubble-Down*) laufen in **$O(\\log n)$**.',
              analogy: 'Wie ein Firmen-Organigramm nach Dringlichkeit: Der Chef ganz oben hat die höchste Priorität, jeder Vorgesetzte ist wichtiger als seine direkten Mitarbeiter — aber Geschwister untereinander müssen nicht sortiert sein!',
              takeaway: 'Min-Heap = flaches Array mit `2i+1`, `2i+2`, `floor((i-1)/2)` → `peekMin` in $O(1)$, `insert` & `extractMin` in $O(\\log n)$!',
              figure: 0,
              check: {
                type: 'gap',
                prompt: 'In einem 0-basierten Binary Heap liegt ein Knoten an Array-Index `i = 2`. Sein **linkes Kind** steht an Index `2 * i + 1` = {{1}}.',
                answer: ['5'],
                options: ['3', '4', '5', '6'],
                why: '`2 * 2 + 1 = 5` (und sein rechtes Kind steht an `2 * 2 + 2 = 6`)!',
              },
            },
          ],
          figures: [
            {
              caption: 'Ein Min-Heap als Baum — und exakt dieselben 7 Zahlen kompakt im Array `[4, 9, 7, 15, 12, 10, 18]`!',
              diagram: {
                type: 'hierarchy',
                title: 'Min-Heap (Wurzel = globales Minimum 4 · Array-Indizes 0..6)',
                root: '[0] 4 (Minimum!)',
                children: [
                  { label: '[1] 9', children: ['[3] 15', '[4] 12'] },
                  { label: '[2] 7', children: ['[5] 10', '[6] 18'] },
                ],
              },
            },
            {
              caption: 'BST vs. Balancierter BST (AVL/Rot-Schwarz) vs. Binary Heap im direkten Praxis-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'BST vs. Balancierter BST vs. Binary Min-Heap',
                columns: [
                  {
                    title: 'Unbalancierter BST',
                    items: ['Ø Suche/Insert: O(log n)', 'Worst-Case: O(n) (Kette!)', 'In-Order liefert sortierte Folge', 'Einfach, aber ohne Garantie'],
                  },
                  {
                    title: 'AVL / Rot-Schwarz',
                    items: ['Garantiert O(log n) immer!', 'Rotationen halten Höhe klein', 'Volle Sortierung & Bereichssuche', 'Standard in TreeMap / std::map'],
                  },
                  {
                    title: 'Binary Min-Heap',
                    items: ['Minimum lesen (peek): O(1)!', 'insert & extractMin: O(log n)', 'Flaches Array (kein Pointer!)', 'Ideal für Priority Queue & Dijkstra'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Gegeben ist der Min-Heap im Array `[4, 9, 7, 15, 12]` (Indizes `0..4`). Füge den neuen Wert `3` ein und verfolge das **Bubble-Up** bis zur gültigen Heap-Struktur.',
            steps: [
              'Hänge `3` zunächst ans Ende des Arrays an Index `i = 5`: `[4, 9, 7, 15, 12, 3]`.',
              'Berechne Eltern-Index von `i = 5`: `p = Math.floor((5 - 1) / 2) = 2` (Wert `7`). Da `3 < 7`, tausche Index `5` und `2` → `[4, 9, 3, 15, 12, 7]`, jetzt `i = 2`.',
              'Berechne Eltern-Index von `i = 2`: `p = Math.floor((2 - 1) / 2) = 0` (Wert `4`). Da `3 < 4`, tausche Index `2` und `0` → `[3, 9, 4, 15, 12, 7]`, jetzt `i = 0`.',
              '`i === 0` (Wurzel erreicht) → Stopp! Das neue globale Minimum `3` sitzt nach nur 2 Tauschen ($O(\\log n)$) ganz oben!',
            ],
            answer: 'Neuer Min-Heap: `[3, 9, 4, 15, 12, 7]` nach 2 Bubble-Up-Tauschen.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum reicht beim Min-Heap nach dem Einfügen an Index `5` der Vergleich mit dem *Elternteil* (Index `2`) aus — ohne Index `1` (Wert `9`) zu prüfen?',
              options: [
                'Weil ein Heap nur die Eltern-Kind-Ordnung (`parent <= child`) verlangt, nicht aber eine Ordnung zwischen linkem und rechtem Zweig!',
                'Weil Index 1 immer gelöscht wird',
                'Weil `9` immer kleiner als `3` ist',
              ],
              correct: 0,
              explain: 'Im Min-Heap müssen Geschwister nicht geordnet sein — entscheidend ist nur der Pfad nach oben zur Wurzel (maximal $\\log_2 n$ Schritte)!',
            },
            whatIf: {
              question: 'Wie funktioniert umgekehrt `extractMin()` (das Entfernen der Wurzel `3`) im Array, ohne Lücken zu reißen?',
              answer: 'Man merkt sich `arr[0]` (`3`), setzt das *letzte* Element (`7`) an die Wurzel `arr[0]`, verkürzt das Array um 1 und lässt die `7` per **Bubble-Down** (immer mit dem kleineren der beiden Kinder tauschen) absinken → ebenfalls $O(\\log n)$!',
            },
          },
          labs: [
            {
              type: 'algo',
              algo: 'bst',
              interactive: true,
              ask: 'Experimentiere im BST-Labor: Füge Werte ein und spiele den Suchpfad im „Du bist der Algorithmus!“-Modus nach. Teste auch, wie sich aufsteigend eingefügte Zahlen auf die Baumform auswirken!',
            },
          ],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Anforderung der am besten passenden Baum-Struktur zu.',
              groups: ['Balancierter BST (AVL/Rot-Schwarz)', 'Binary Min-Heap (Priority Queue)'],
              items: [
                { text: 'Immer das kleinste/dringendste Element in O(1) ablesen (z. B. Dijkstra / Scheduler)', group: 1 },
                { text: 'Alle Schlüssel in einem Bereich `[100..500]` sortiert abfragen', group: 0 },
                { text: 'Speicher-kompakt ohne Knoten-Zeiger in einem flachen Array leben', group: 1 },
                { text: 'Garantierte O(log n)-Suche nach beliebigen Schlüsseln plus sortierte In-Order-Ausgabe', group: 0 },
                { text: 'Top-k-Elemente aus einem endlosen Datenstrom filtern', group: 1 },
              ],
              hints: ['Gesamtsortierung & beliebige Suche = balancierter BST; nur das Minimum/Maximum blitzschnell greifen = Binary Heap.'],
              explain: 'Ein Heap ersetzt keinen BST für beliebige Suchen — und ein BST ist für reine Priority-Queue-Aufgaben schwerer als ein Array-Heap.',
            },
            {
              type: 'calc',
              afterBite: 2,
              level: 1,
              problem: 'In einem 0-basierten Binary Heap steht ein Knoten an Array-Index `i = 10`. An welchem Index steht sein **Elternknoten** (`Math.floor((i - 1) / 2)`)?',
              answer: { type: 'number', value: '4', tolerance: 0 },
              hints: ['Rechne `(10 - 1) / 2 = 4.5` und runde ab (`Math.floor`).'],
              steps: ['`Math.floor((10 - 1) / 2) = Math.floor(4.5) = 4`. Gegenprobe: Kinder von `4` sind `2*4 + 1 = 9` und `2*4 + 2 = 10`!'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Jemand behauptet, dieser Baum sei ein gültiger Binärer Suchbaum (BST). Finde den Knoten, der die **globale BST-Invariante** verletzt!',
              steps: [
                'Wurzel: 20',
                'Linkes Kind von 20: 10 (10 < 20 ✓)',
                'Rechtes Kind von 20: 30 (30 > 20 ✓)',
                'Rechtes Kind von 10: 25 (25 > 10, aber im linken Teilbaum von 20!)',
              ],
              errorIndex: 3,
              fixes: [
                'Knoten `25` verletzt die globale BST-Regel: Alles im linken Teilbaum von `20` muss strikt `< 20` sein — `25` würde bei einer Suche nach `25` (rechts abbiegen!) niemals gefunden!',
                'Knoten `30` darf nicht größer als `20` sein.',
                'Knoten `10` darf kein rechtes Kind besitzen.',
              ],
              correctFix: 0,
              hints: ['Folge dem Suchpfad nach `25` ab der Wurzel `20`: Gehst du nach links oder nach rechts?'],
              explain: 'Da `25 > 20`, biegt jede BST-Suche ab Wurzel `20` nach *rechts* ab und kann eine `25` im linken Teilbaum niemals finden!',
            },
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Bringe die Schritte beim **Einfügen (`insert`)** eines neuen Werts in einen **Binary Min-Heap** in die richtige Reihenfolge.',
              items: [
                'Neuen Wert ans Ende des Heap-Arrays anhängen (nächster freier Blattplatz)',
                'Eltern-Index `p = Math.floor((i - 1) / 2)` berechnen',
                'Solange `i > 0` und `heap[i] < heap[p]`: Kind und Elternteil tauschen und `i = p` setzen',
                'Sobald die Wurzel erreicht ist oder `heap[i] >= heap[p]` gilt: Bubble-Up beenden',
              ],
              hints: ['Erst hinten anhängen (Vollständigkeit wahren), dann per Bubble-Up nach oben wandern, bis die Heap-Regel stimmt.'],
              explain: 'Genau durch dieses Bubble-Up bleibt der Baum stets vollständig (Array ohne Lücken!) und die Min-Heap-Regel in $O(\\log n)$ intakt.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen über BSTs, AVL/Rot-Schwarz-Bäume und Binary Heaps treffen zu? (Wähle alle richtigen)',
              options: [
                'Ein unbalancierter BST kann bei bereits sortierter Einfügereihenfolge auf Suchzeit $O(n)$ abfallen.',
                'AVL- und Rot-Schwarz-Bäume halten die Baumhöhe durch lokale Rotationen garantiert bei $O(\\log n)$.',
                'In einem Binary Min-Heap liefert `peekMin()` das kleinste Element in $O(1)$, während `insert` und `extractMin` jeweils $O(\\log n)$ kosten.',
                'Eine In-Order-Traversierung eines Binary Min-Heaps gibt seine Elemente immer aufsteigend sortiert aus.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Verwechsle nicht BST (globale Links<Wurzel<Rechts-Ordnung) mit Heap (nur Eltern ≤ Kinder)!'],
              explain: 'Nur ein **BST** liefert per In-Order eine sortierte Ausgabe! Im Min-Heap `[4, 9, 7]` steht links `9` und rechts `7` — In-Order ergibt `9, 4, 7` (unsortiert!).',
            },
          ],
        }),
      },
    ],
    test: makeSet('salg-st3-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 3: Rekursion, Zwei-Zeiger & Bäume',
      intro: '5 kompakte Prüfungsaufgaben zu Rekursion/Call-Stack, Two Pointers & Sliding Window, Baum-Traversierungen sowie BST & Binary Heap!',
      tasks: [
        {
          type: 'calc',
          problem: 'Sliding Window (`k = 3`): Im Array `[5, 1, 4, 8, 2]` hat das Fenster `[5, 1, 4]` die Summe `10`. Welche Summe hat das nächste Fenster `[1, 4, 8]`?',
          answer: { type: 'number', value: '13', tolerance: 0 },
          hints: ['Rechne `10 - 5 + 8`.'],
          steps: ['$10 - 5 + 8 = 13$.'],
        },
        {
          type: 'order',
          prompt: 'Gib die exakte **Post-Order-Reihenfolge (Links → Rechts → Wurzel)** für den 5-Knoten-Baum mit Wurzel `10`, linkem Kind `5` (Blätter `2` und `7`) und rechtem Kind `15` (ohne Kinder) an.',
          items: ['2', '7', '5', '15', '10'],
          hints: ['Erst der linke Teilbaum in Post-Order (`2, 7, 5`), dann das rechte Kind `15`, ganz zum Schluss die Wurzel `10`!'],
        },
        {
          type: 'calc',
          problem: 'In einem 0-basierten Binary Heap steht ein Knoten an Array-Index `i = 4`. An welchem Index steht sein **rechtes Kind** (`2 * i + 2`)?',
          answer: { type: 'number', value: '10', tolerance: 0 },
          hints: ['Setze `i = 4` in `2 * i + 2` ein.'],
          steps: ['$2 \\cdot 4 + 2 = 10$.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Konzept seinem passenden Anwendungszweck zu.',
          groups: ['Sliding Window / Two Pointers', 'Baum-Traversierung', 'Binary Min-Heap'],
          items: [
            { text: 'Maximale Summe fester Breite k in O(n) ohne Doppelschleife', group: 0 },
            { text: 'In-Order (L-W-R) für sortierte Ausgabe eines BST', group: 1 },
            { text: 'Immer das Element mit kleinster Priorität in O(1) lesen', group: 2 },
            { text: 'Palindrom-Check mit O(1) Zusatzspeicher', group: 0 },
          ],
          hints: ['Unterscheide lineare Array-Muster, Baum-Durchläufe und Prioritätswarteschlangen.'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 3 sind richtig? (Wähle alle richtigen)',
          options: [
            'Ohne erreichbaren Basisfall führt eine rekursive Funktion zu einem `Stack Overflow`.',
            'Naives rekursives `fib(n)` hat wegen exponentieller Mehrfachberechnungen Laufzeit $O(2^n)$.',
            'AVL- und Rot-Schwarz-Bäume verhindern durch Rotationen das Entarten eines BST zur $O(n)$-Kette.',
            'Ein Binary Min-Heap kann nur mit doppelt verketteten Zeiger-Knoten und niemals in einem Array gespeichert werden.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Gerade das flache Array ohne Zeiger ist das Markenzeichen des Binary Heaps!'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 3: Sensor-Analyzer & BST-Validator in JavaScript',
      brief: 'Kombiniere deine Techniken aus Stufe 3 (Rekursion, Sliding Window & Binäre Suchbäume) in einem kleinen, sauberen JavaScript-Toolkit mit drei Funktionen!',
      steps: [
        'Schreibe `bestAvgWindow(values, k)`: Berechne mit Sliding Window in $O(n)$ den höchsten gleitenden Durchschnitt über `k` aufeinanderfolgende Messwerte.',
        'Schreibe `inOrderValues(root)`: Sammle per rekursiver In-Order-Traversierung (L-W-R) alle `val`-Werte eines Binärbaums `{ val, left, right }` in ein Array.',
        'Schreibe `isValidBST(root, min = -Infinity, max = Infinity)`: Prüfe die **globale** BST-Invariante rekursiv über Bereichsgrenzen `(min, max)`!',
        'Ergänze in einem kurzen Kommentar, warum eine lokale Prüfung (`left.val < node.val`) für `isValidBST` nicht ausreicht.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrektes O(n) Sliding Window in bestAvgWindow(values, k)', points: 3 },
        { criterion: 'Saubere rekursive In-Order-Traversierung (L-W-R)', points: 2 },
        { criterion: 'Korrekte globale BST-Prüfung mit (min, max)-Schranken', points: 3 },
        { criterion: 'Treffende Erklärung, warum lokale Kinder-Prüfung allein scheitert', points: 2 },
      ],
      starter: '// 1) Höchster gleitender Durchschnitt über k Werte — O(n)\nfunction bestAvgWindow(values, k) {\n  // Dein Code hier\n}\n\n// 2) Rekursive In-Order-Traversierung (L-W-R) — O(n)\nfunction inOrderValues(root, out = []) {\n  // Dein Code hier\n}\n\n// 3) Globaler BST-Validator mit Schranken — O(n)\nfunction isValidBST(node, min = -Infinity, max = Infinity) {\n  // Dein Code hier\n}\n',
      solution:
        '// 1) Sliding Window: Zeit O(n), Speicher O(1)\nfunction bestAvgWindow(values, k) {\n  if (k <= 0 || k > values.length) return 0;\n  let sum = 0;\n  for (let i = 0; i < k; i++) sum += values[i];\n  let best = sum;\n  for (let i = k; i < values.length; i++) {\n    sum += values[i] - values[i - k];\n    if (sum > best) best = sum;\n  }\n  return best / k;\n}\n\n// 2) In-Order (L-W-R): Zeit O(n), Stack-Speicher O(h)\nfunction inOrderValues(root, out = []) {\n  if (!root) return out;\n  inOrderValues(root.left, out);\n  out.push(root.val);\n  inOrderValues(root.right, out);\n  return out;\n}\n\n// 3) Globale BST-Invariante: Jeder Knoten im linken Teilbaum muss < Wurzel\n//    (und analog > im rechten Teilbaum) bleiben; reine Nachbarprüfung verpasst tiefe Enkel!\nfunction isValidBST(node, min = -Infinity, max = Infinity) {\n  if (!node) return true;\n  if (node.val <= min || node.val >= max) return false;\n  return isValidBST(node.left, min, node.val) && isValidBST(node.right, node.val, max);\n}',
    },
  };

  return [s1, s2, s3];
}
