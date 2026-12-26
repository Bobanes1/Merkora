import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildJavaStagesB(now: number): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (also reused safely in makeLabelTask)
     ============================================================================ */

  const streamPipelineDiagram: Diagram = {
    type: 'flow',
    title: 'Anatomie einer Java Stream-Pipeline',
    steps: [
      'Quelle: list.stream()',
      'filter(x -> x > 0) [lazy]',
      'map(x -> x * 2) [lazy]',
      'sorted() [stateful]',
      'collect / toList() [terminal]',
    ],
  };

  const jvmArchDiagram: Diagram = {
    type: 'layers',
    title: 'JVM-Ausführung & Speicher-Schichten',
    layers: [
      { label: 'Java-Quellcode (.java)', note: 'Menschlich lesbarer Code, kompiliert durch javac' },
      { label: 'Bytecode (.class)', note: 'Plattformunabhängige Instruktionen für die JVM' },
      { label: 'ClassLoader & Execution Engine', note: 'Lädt Klassen, Interpreter + JIT-Compiler' },
      { label: 'Thread-Stacks (Frames)', note: 'Lokale Primitive, Objektreferenzen, Methodenaufrufe' },
      { label: 'Heap & Garbage Collector', note: 'Alle Objekte (Young/Old Gen), automatische Bereinigung' },
    ],
  };

  /* ============================================================================
     STUFE 4: COLLECTIONS, GENERICS & FEHLERBEHANDLUNG
     ============================================================================ */

  const s4: Stage = {
    id: 'sjav-st4',
    name: 'Stufe 4: Collections, Generics & Fehlerbehandlung',
    goal: 'ArrayList, LinkedList, HashMap und HashSet gezielt einsetzen, den equals()/hashCode()-Vertrag einhalten, typsichere Generics mit Wildcards schreiben und Fehler sauber mit Exceptions behandeln.',
    sheet: `# Java Stufe 4 – Spickzettel: Collections, Generics & Exceptions

- **Interface vor Implementierung:** \`List<String> namen = new ArrayList<>();\` · \`Map<String, Integer> map = new HashMap<>();\` · \`Set<String> set = new HashSet<>();\`
- **ArrayList vs. LinkedList:**
  - \`ArrayList\`: intern dynamisches Array → **O(1)** Direktzugriff \`get(i)\`, **O(1)** amortisiert am Ende \`add(x)\`, **O(n)** Einfügen/Löschen in der Mitte. Im Alltag fast immer schneller (CPU-Cache!).
  - \`LinkedList\`: doppelt verkettete Knoten → **O(n)** für \`get(i)\`, **O(1)** am Kopf/Ende (\`addFirst\`, \`removeFirst\`).
- **Wrapper-Typen & Autoboxing:** Generics akzeptieren keine Primitiven (\`List<int>\` verboten → \`List<Integer>\`). **Falle:** \`Integer\`-Objekte immer mit \`.equals()\` vergleichen, nie mit \`==\` (Cache gilt nur für \`-128..127\`!). Unboxing von \`null\` wirft \`NullPointerException\`.
- **HashMap & HashSet (\`equals\` / \`hashCode\`-Vertrag):**
  - Durchschnittlicher Zugriff **O(1)** via Hash-Bucket. Nützlich: \`getOrDefault(k, 0)\`, \`putIfAbsent\`, \`merge\`.
  - **Vertrag:** Gilt \`a.equals(b) == true\`, **muss** \`a.hashCode() == b.hashCode()\` gelten! Keys in \`HashMap\`/\`HashSet\` sollten unveränderlich sein.
- **Generics & PECS:**
  - Generics prüfen Typen zur **Compile-Zeit** (danach **Type Erasure** im Bytecode).
  - \`List<Integer>\` ist **kein** Untertyp von \`List<Number>\` (Invarianz!).
  - **PECS** (*Producer Extends, Consumer Super*): Lesen aus \`List<? extends Number>\`, Schreiben in \`List<? super Integer>\`.
  - Bounded Type Parameter: \`<T extends Comparable<T>>\` erlaubt \`.compareTo()\`.
- **Exceptions:**
  - **Checked** (erben von \`Exception\`, z. B. \`IOException\`): müssen deklariert (\`throws\`) oder gefangen (\`try/catch\`) werden.
  - **Unchecked** (erben von \`RuntimeException\`, z. B. \`IllegalArgumentException\`, \`NullPointerException\`): Programmier-/Vertragsfehler.
  - **\`try-with-resources\`:** \`try (var r = ...) { ... }\` schließt \`AutoCloseable\`-Ressourcen garantiert, auch bei Exceptions. Spezifische \`catch\`-Blöcke immer **vor** allgemeinen!`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'sjav-l13',
        title: 'ArrayList vs. LinkedList & Wrapper-Typen (Integer, Autoboxing)',
        goal: 'Dynamische Listen über das List<T>-Interface nutzen, ArrayList und LinkedList nach Laufzeit abwägen und typische Autoboxing-Fallen vermeiden.',
        set: makeSet('sjav-l13-set', now, {
          kind: 'java',
          topic: 'ArrayList, LinkedList & Wrapper-Typen',
          intro: 'Arrays haben eine feste Länge – im Java-Alltag arbeiten wir deshalb fast immer mit `List<T>`, `ArrayList` und Wrapper-Typen wie `Integer`.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Warenkorb & Warteschlange im Shop-Backend',
            role: 'Java-Backend-Entwickler:in',
            setting: 'Ein Online-Shop speichert Artikelnummern und Preise bisher in starren Arrays und stolpert beim Umstieg auf `List<Integer>` über einen rätselhaften Vergleichsbug ab 128 €.',
            goal: 'Die passende `List`-Implementierung wählen und Wrapper-Typen ohne `==`- oder `null`-Fallen einsetzen.',
          },
          glossary: [
            { term: 'List<T>', def: 'Geordnete Sammlung mit Indexzugriff (0, 1, 2, …) und erlaubten Duplikaten.' },
            { term: 'ArrayList', def: 'List-Implementierung auf Basis eines intern wachsenden Arrays – blitzschnell bei get(i).' },
            { term: 'LinkedList', def: 'Doppelt verkettete Knotenliste – schnelles Einfügen an Kopf/Ende, langsamer Indexzugriff.' },
            { term: 'Autoboxing', def: 'Automatische Umwandlung eines Primitivs (z. B. int) in sein Wrapper-Objekt (Integer) und zurück (Unboxing).' },
          ],
          hook: {
            title: 'Erst tippen: Warum gibt == bei 100 true, aber bei 200 false?',
            text: 'Schau dir diesen kurzen Java-Ausschnitt an:\n```java\nInteger a = 100, b = 100;\nInteger x = 200, y = 200;\nSystem.out.println(a == b); // true\nSystem.out.println(x == y); // ???\n```\nWas passiert bei `x == y`?',
            analogy: 'Java hält für kleine Zahlen von -128 bis 127 fertige Stempelkarten im Cache bereit – ab 128 druckt es jedes Mal eine neue Karte.',
            check: {
              type: 'choice',
              q: 'Was gibt `System.out.println(x == y)` bei `Integer x = 200, y = 200` aus?',
              options: ['false (zwei verschiedene Objekte im Heap)', 'true (beide enthalten den Wert 200)', 'Compilerfehler'],
              correct: 0,
              why: '`==` vergleicht bei Objekten wie `Integer` die Speicheradresse! Außerhalb des Integer-Caches (`-128..127`) entstehen zwei getrennte Objekte – deshalb immer `.equals()` nutzen!',
            },
          },
          bites: [
            {
              title: 'List<T>: Gegen das Interface programmieren',
              text: 'Ein klassisches Array (`int[]`) hat eine unveränderliche Größe. Das Java Collections Framework löst das mit dem Interface **`List<T>`**: Du fügst Elemente mit `add(...)` hinzu, liest sie mit `get(index)`, entfernst sie mit `remove(...)` und prüfst die Länge mit `size()`. Gute Java-Praxis: Deklariere die Variable als Interface **`List<String> artikel = new ArrayList<>();`** statt `ArrayList<String>` – so lässt sich die Implementierung später an einer einzigen Stelle austauschen.',
              analogy: 'Wie eine Steckdose (`List`): Dem Föhn ist es egal, ob der Strom aus einem Wasser- oder Solarkraftwerk (`ArrayList` oder `LinkedList`) kommt.',
              takeaway: 'Deklariere Variablen gegen das Interface `List<T>`, instanziiere konkret mit `new ArrayList<>()`.',
              pitfall: '`List.of("A", "B")` erzeugt seit Java 9 eine **unveränderliche** Liste – `add()` wirft dort eine `UnsupportedOperationException`!',
              check: {
                type: 'choice',
                q: 'Warum deklariert man meist `List<String> namen = new ArrayList<>();` statt `ArrayList<String> namen = ...`?',
                options: [
                  'Weil der restliche Code nur vom Interface `List` abhängt und die Implementierung flexibel bleibt',
                  'Weil `ArrayList` sonst keine `add()`-Methode besitzt',
                  'Weil `List` doppelt so viel Speicher spart',
                ],
                correct: 0,
                why: 'Programmieren gegen das Interface `List` hält Methoden und Signaturen entkoppelt von der konkreten Datenstruktur.',
              },
            },
            {
              title: 'ArrayList vs. LinkedList: Speicherlayout entscheidet',
              text: 'Eine **`ArrayList`** speichert Referenzen dicht nebeneinander in einem internen Array. Ist es voll, legt Java automatisch ein etwa 1,5-fach größeres Array an und kopiert die Referenzen. Folge: **`get(i)` dauert O(1)** (direkte Adressrechnung), `add(x)` am Ende amortisiert **O(1)**, aber Einfügen/Löschen in der Mitte verschiebt alle Folgeelemente (**O(n)**). Eine **`LinkedList`** verknüpft dagegen einzelne Knoten über `prev`- und `next`-Zeiger: Einfügen an Kopf oder Ende dauert **O(1)**, aber `get(i)` muss Knoten für Knoten ablaufen (**O(n)**) und verbraucht pro Element deutlich mehr Speicher.',
              analogy: '`ArrayList` ist wie nummerierte Sitzplätze im Kino (Platz 42 findest du sofort); `LinkedList` ist wie eine Schnitzeljagd, bei der jeder Zettel nur den Ort des nächsten verrät.',
              takeaway: 'Im Zweifel fast immer `ArrayList` wählen – dank zusammenhängendem Speicher nutzt sie den CPU-Cache optimal.',
              contrast: {
                myth: 'Eine `LinkedList` ist immer schneller, sobald man überhaupt Elemente einfügt oder löscht.',
                reality: 'Selbst beim Einfügen in der Mitte muss `LinkedList` erst in O(n) zur Position wandern, und die verstreuten Knoten verursachen CPU-Cache-Misses. In der Praxis schlägt `ArrayList` sie fast immer.',
                why: 'Nur wenn du eine echte Queue/Deque an beiden Enden brauchst, sind `ArrayDeque` oder `LinkedList` im Vorteil.',
              },
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Laufzeit hat `get(5000)` bei einer `ArrayList` im Vergleich zu einer `LinkedList`?',
                options: [
                  'ArrayList: O(1) Direktzugriff · LinkedList: O(n) Durchlaufen der Knoten',
                  'ArrayList: O(n) · LinkedList: O(1)',
                  'Beide arbeiten immer in O(1)',
                ],
                correct: 0,
                why: 'Die `ArrayList` springt direkt über den Array-Index zu Element 5000; die `LinkedList` hangelt sich über tausende Knoten-Referenzen dorthin.',
              },
            },
            {
              title: 'Wrapper-Typen, Autoboxing & die == / null-Fallen',
              text: 'Java-Generics funktionieren nur mit Objekttypen – `List<int>` kompiliert nicht! Deshalb existiert für jeden primitiven Typ ein **Wrapper-Typ**: `int` → `Integer`, `double` → `Double`, `boolean` → `Boolean`, `char` → `Character`. **Autoboxing** verpackt `int` automatisch in `Integer` (`list.add(42)`), **Unboxing** packt zurück (`int x = list.get(0)`). Zwei gefährliche Fallen lauern dabei: (1) Vergleiche Wrapper **immer mit `.equals()`** statt `==`, da Java nur Werte von `-128` bis `127` im Cache teilt. (2) Ist ein `Integer` gleich `null`, wirft automatisches Unboxing (`int x = wert;`) sofort eine **`NullPointerException`**! Außerdem unterscheidet `List<Integer>` bei `remove`: `list.remove(1)` löscht **Index 1**, während `list.remove(Integer.valueOf(1))` das **Element mit Wert 1** entfernt.',
              analogy: 'Autoboxing ist ein automatischer Geschenkeinpack-Service: praktisch, aber wenn die Schachtel `null` (gar nicht da!) ist, greift das Auspacken ins Leere.',
              takeaway: 'Wrapper immer mit `.equals()` vergleichen, auf `null` achten und bei `List<Integer>` `remove(Integer.valueOf(x))` für Werte nutzen.',
              pitfall: '`list.remove(1)` ruft bei `List<Integer>` die Überladung `remove(int index)` auf, NICHT `remove(Object o)`!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Bei einer `List<Integer>` entfernt `list.remove(1)` das Element an Index 1 und nicht zwingend die Zahl `1`.',
                answer: true,
                why: 'Genau! Da `1` ein primitives `int` ist, wählt Java `remove(int index)`. Um den Wert `1` zu löschen, schreibt man `list.remove(Integer.valueOf(1))`.',
              },
            },
          ],
          figures: [
            {
              caption: 'ArrayList und LinkedList im direkten Praxis-Vergleich.',
              diagram: {
                type: 'compare',
                title: 'ArrayList vs. LinkedList',
                columns: [
                  {
                    title: 'ArrayList (Standardwahl)',
                    items: [
                      'Internes dynamisches Array',
                      'get(i) in O(1) (Direktzugriff)',
                      'add(x) am Ende amortisiert O(1)',
                      'Geringer Speicherbedarf & Cache-freundlich',
                    ],
                  },
                  {
                    title: 'LinkedList (Knotenkette)',
                    items: [
                      'Doppelt verkettete Node-Objekte',
                      'get(i) in O(n) (Sequenziell suchen)',
                      'addFirst / removeFirst in O(1)',
                      'Hoher Overhead (prev + next pro Element)',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Speicherlayout einer ArrayList<Integer>: Indexzugriff springt direkt zur Zelle.',
              diagram: {
                type: 'memory',
                title: 'ArrayList<Integer> Backing-Array',
                cells: [
                  { id: 'c0', index: '0', label: 'size=3', value: 'Integer(10)', highlight: true },
                  { id: 'c1', index: '1', value: 'Integer(25)' },
                  { id: 'c2', index: '2', value: 'Integer(40)' },
                  { id: 'c3', index: '3', value: 'null (frei)', note: 'Kapazität Reserve' },
                ],
                pointers: [{ label: 'get(0) → O(1)', to: 0 }],
              },
            },
          ],
          example: {
            problem: 'Zähle in einer `List<Integer>`, wie oft ein Zielwert `target` vorkommt – sicher auch bei Werten über 127 und möglichen `null`-Einträgen.',
            steps: [
              'Initialisiere `int count = 0;` als Zähler.',
              'Iteriere per `for-each` über `Integer v : nums` (NICHT `int v`, sonst droht `NullPointerException` bei `null`!).',
              'Prüfe mit `Objects.equals(v, target)` oder `v != null && v.equals(target)` statt `==`.',
              'Erhöhe `count` bei jedem Treffer und gib `count` zurück.',
            ],
            code: 'class Solution {\n  static int countTarget(List<Integer> nums, Integer target) {\n    int count = 0;\n    for (Integer v : nums) {\n      if (Objects.equals(v, target)) count++;\n    }\n    return count;\n  }\n}',
            checkpoint: {
              afterStep: 1,
              question: 'Warum nutzen wir in der Schleife `for (Integer v : nums)` statt `for (int v : nums)`?',
              options: [
                'Weil `int v` bei einem `null`-Eintrag in der Liste beim Unboxing eine `NullPointerException` werfen würde',
                'Weil `for-each` in Java keine primitiven Typen erlaubt',
                'Weil `Integer` schneller addiert als `int`',
              ],
              correct: 0,
              explain: 'Enthält eine `List<Integer>` ein `null`-Element, ruft `int v` intern `v.intValue()` auf und stürzt mit `NullPointerException` ab.',
            },
            whatIf: {
              question: 'Was würde passieren, wenn wir `if (v == target)` schreiben und `target = 500` suchen?',
              answer: 'Bei `Integer`-Objekten außerhalb von `-128..127` vergleicht `==` die Referenzen und liefert `false` – der Zähler bliebe fälschlich bei `0`!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Eigenschaft oder Anforderung der passenden Datenstruktur zu.',
              groups: ['ArrayList', 'LinkedList'],
              items: [
                { text: 'Millionen zufällige Index-Abfragen per get(i)', group: 0 },
                { text: 'O(1)-Einfügen und Entfernen am Listenanfang (addFirst)', group: 1 },
                { text: 'Zusammenhängendes Backing-Array mit bester CPU-Cache-Nutzung', group: 0 },
                { text: 'Speichert pro Element zusätzliche prev- und next-Referenzen', group: 1 },
                { text: 'Standardwahl für 95 % aller dynamischen Listen in Java', group: 0 },
                { text: 'Benötigt O(n) Schritte, um das mittlere Element per Index zu erreichen', group: 1 },
              ],
              hints: ['ArrayList = Array mit O(1)-Indexzugriff; LinkedList = verkettete Knoten mit O(1) an beiden Enden.'],
              explain: '`ArrayList` dominiert bei Direktzugriff und Speicher-Effizienz; `LinkedList` punktet nur bei häufigen Kopf-/Ende-Operationen.',
            },
            {
              type: 'code',
              lang: 'java',
              level: 1,
              title: 'Positive Werte in neue ArrayList filtern',
              task: 'Schreibe `static List<Integer> filterPositive(List<Integer> nums)`, die eine neue `ArrayList<Integer>` mit allen Werten `> 0` (in Originalreihenfolge) zurückgibt. Überspringe `null`-Werte sicher!',
              starter: 'class Solution {\n  static List<Integer> filterPositive(List<Integer> nums) {\n    List<Integer> res = new ArrayList<>();\n    // Dein Code hier\n    return res;\n  }\n}\n',
              tests: [
                { call: 'Solution.filterPositive(Arrays.asList(-3, 0, 5, 12, -1))', expected: '[5, 12]' },
                { call: 'Solution.filterPositive(Arrays.asList(null, 4, null, -2, 7))', expected: '[4, 7]' },
                { call: 'Solution.filterPositive(List.of(-5, 0))', expected: '[]' },
              ],
              hints: [
                'Iteriere mit `for (Integer n : nums)` über die Liste.',
                'Prüfe zuerst `n != null && n > 0`, bevor du `res.add(n)` aufrufst.',
              ],
              solution: 'class Solution {\n  static List<Integer> filterPositive(List<Integer> nums) {\n    List<Integer> res = new ArrayList<>();\n    for (Integer n : nums) {\n      if (n != null && n > 0) {\n        res.add(n);\n      }\n    }\n    return res;\n  }\n}',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Ein Shop-Skript soll prüfen, ob zwei `Integer`-Preise identisch sind, und anschließend den Wert `200` aus einer `List<Integer>` entfernen. Wo steckt der erste fatale Bug?',
              context: 'Gegeben: `List<Integer> preise = new ArrayList<>(List.of(100, 200, 300));`',
              steps: [
                'Integer p1 = 200;',
                'Integer p2 = 200;',
                'if (p1 == p2) {',
                '  preise.remove(Integer.valueOf(200));',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                '`p1 == p2` vergleicht bei `Integer` ab 128 Objekt-Referenzen (`false`) – korrekt ist `p1.equals(p2)`.',
                '`Integer.valueOf(200)` darf man nicht in `remove(...)` verwenden.',
                '`new ArrayList<>(List.of(...))` ist unveränderlich.',
              ],
              correctFix: 0,
              hints: ['Was prüft `==` bei zwei `Integer`-Objekten mit dem Wert 200?'],
              explain: 'Abseits des Integer-Caches (`-128..127`) liefert `p1 == p2` `false`. Wertgleichheit von Wrappern prüft man immer mit `.equals()`!',
            },
            {
              type: 'trace',
              level: 2,
              prompt: 'Verfolge diesen Code mit `ArrayList<Integer>` Schritt für Schritt – achte besonders auf `remove(1)`!',
              lang: 'java',
              code: 'List<Integer> xs = new ArrayList<>();\nxs.add(10);\nxs.add(1);\nxs.add(20);\nxs.remove(1);\nint n = xs.size();',
              steps: [
                { line: 1, vars: { xs: '[]' }, note: 'Leere ArrayList wird angelegt.' },
                { line: 2, vars: { xs: '[10]' }, note: '10 wird per Autoboxing als Integer(10) angehängt.' },
                { line: 3, vars: { xs: '[10, 1]' }, note: '1 wird an Index 1 angehängt.' },
                { line: 4, vars: { xs: '[10, 1, 20]' }, note: '20 wird an Index 2 angehängt.' },
                { line: 5, vars: { xs: '[10, 20]' }, note: 'remove(1) entfernt Element an Index 1 (zufällig hier die 1); 20 rutscht auf Index 1!' },
                { line: 6, vars: { xs: '[10, 20]', n: 2 }, note: 'size() liefert 2.' },
              ],
              checkpoints: [
                { stepIndex: 4, ask: 'varValue', varName: 'xs', expected: '[10, 20]', options: ['[10, 20]', '[1, 20]', '[10, 1]'] },
                { stepIndex: 5, ask: 'varValue', varName: 'n', expected: '2', options: ['1', '2', '3'] },
              ],
              hints: ['`xs.remove(1)` nutzt den Index `1` (das zweite Element). Danach rückt `20` nach vorn.'],
              explain: 'Element 10 liegt auf Index 0, Element 1 auf Index 1, Element 20 auf Index 2. `remove(1)` löscht Index 1, übrig bleibt `[10, 20]` mit Länge 2.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zu `List<T>`, `ArrayList`, `LinkedList` und Wrapper-Typen sind korrekt? (Wähle alle richtigen)',
              options: [
                '`List<int>` ist in Java ungültig – Generics benötigen Wrapper-Typen wie `List<Integer>`.',
                'Das automatische Unboxing eines `null`-`Integer` in ein primitives `int` wirft eine `NullPointerException`.',
                'Bei `ArrayList` läuft `get(i)` in O(1), weil intern ein Array mit direktem Indexzugriff steckt.',
                '`Integer a = 500; Integer b = 500; a == b` ist in Java garantiert immer `true`.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Gilt der Integer-Cache noch bei 500?'],
              explain: 'Generics brauchen Objekttypen, Unboxing von `null` kracht, und `ArrayList.get(i)` ist O(1). `a == b` bei `500` ist dagegen `false` (Objektidentität)!',
            },
          ],
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'sjav-l14',
        title: 'HashMap, HashSet & der equals()/hashCode()-Vertrag',
        goal: 'Schlüssel-Wert-Daten mit HashMap und eindeutige Mengen mit HashSet in O(1) verwalten und den equals()/hashCode()-Vertrag fehlerfrei umsetzen.',
        set: makeSet('sjav-l14-set', now, {
          kind: 'java',
          topic: 'HashMap, HashSet, equals() & hashCode()',
          intro: 'Eine lineare Suche durch eine Liste dauert bei einer Million Einträgen ewig – `HashMap` und `HashSet` finden Einträge in konstanter Zeit O(1), wenn `hashCode()` und `equals()` zusammenspielen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Akte „Verschwundener Kunde“',
            role: 'Senior-Debugger im Backend-Team',
            setting: 'Ein Entwickler speichert `Kunde`-Objekte in einem `HashSet`. Obwohl derselbe Kunde zweimal angelegt wurde, liefert `set.contains(kunde2)` mysteriöserweise `false`!',
            goal: 'Das Bucket-Prinzip der Hash-Tabellen durchschauen und den `equals()`/`hashCode()`-Vertrag wasserdicht einhalten.',
          },
          glossary: [
            { term: 'HashMap<K, V>', def: 'Speichert eindeutige Schlüssel (K) mit zugehörigen Werten (V) über Hash-Buckets in O(1) im Mittel.' },
            { term: 'HashSet<T>', def: 'Menge ohne Duplikate – intern auf einer HashMap aufgebaut.' },
            { term: 'hashCode()', def: 'Liefert eine int-Prüfziffer eines Objekts, aus der die Hash-Tabelle den Ziel-Bucket berechnet.' },
            { term: 'Hash-Kollision', def: 'Zwei verschiedene Schlüssel landen im selben Bucket und werden dort per equals() unterschieden.' },
          ],
          hook: {
            title: 'Erst tippen: Findet das HashSet den identischen Punkt?',
            text: 'Eine Klasse `Punkt(int x, int y)` überschreibt **nur `equals()`**, aber **nicht `hashCode()`**. Wir legen `new Punkt(2, 3)` in ein `HashSet` und fragen `set.contains(new Punkt(2, 3))`. Was passiert?',
            analogy: 'Wie ein Aktenordner mit alphabetischen Registern: Wenn zwei identische Namen nach unterschiedlichen Buchstaben abgelegt werden, sucht man im falschen Register!',
            check: {
              type: 'choice',
              q: 'Was liefert `set.contains(new Punkt(2, 3))`, wenn `Punkt` zwar `equals()`, aber NICHT `hashCode()` überschreibt?',
              options: ['fast sicher false – es schaut im falschen Bucket nach', 'immer true, weil equals() stimmt', 'Compilerfehler'],
              correct: 0,
              why: 'Ohne eigenes `hashCode()` liefert `Object.hashCode()` für jedes `new Punkt(...)` eine andere Zahl – `HashSet` sucht im falschen Bucket und ruft `equals()` gar nicht erst auf!',
            },
          },
          bites: [
            {
              title: 'HashMap & HashSet: Turbo-Suche in O(1)',
              text: 'Eine **`HashMap<K, V>`** ordnet jedem eindeutigen Schlüssel (`Key`) einen Wert (`Value`) zu. Die wichtigsten Methoden im Alltag sind `map.put(k, v)`, `map.get(k)`, `containsKey(k)` sowie die extrem praktischen Kurzformen **`map.getOrDefault(k, 0)`**, **`putIfAbsent(k, v)`** und **`map.merge(k, 1, Integer::sum)`** zum Zählen! Ein **`HashSet<T>`** speichert nur eindeutige Elemente ohne Duplikate (intern nutzt es einfach eine `HashMap` mit Dummy-Wert). Wichtig: Weder `HashMap` noch `HashSet` garantieren eine Sortierreihenfolge – brauchst du sortierte Schlüssel, greife zu **`TreeMap`** bzw. **`TreeSet`** (O(log n)); für Einfügereihenfolge gibt es **`LinkedHashMap`**.',
              analogy: 'Eine `HashMap` ist wie eine Garderobe mit Nummernmarken: Du zeigst die Marke (`Key`) und bekommst sofort genau deine Jacke (`Value`), ohne alle 500 Jacken abzusuchen.',
              takeaway: '`HashMap`/`HashSet` liefern im Schnitt O(1) Lookup; für sortierte Schlüssel wähle `TreeMap`/`TreeSet`.',
              pitfall: 'Verlasse dich bei `HashMap` niemals auf die Iterationsreihenfolge – sie hängt von Hash-Werten und Tabellengröße ab!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Methode erhöht einen Zähler in einer `Map<String, Integer>` am elegantesten, auch wenn der Schlüssel noch fehlt?',
                options: [
                  '`map.put(k, map.getOrDefault(k, 0) + 1)` (oder `map.merge(k, 1, Integer::sum)`)',
                  '`map.get(k) + 1` ohne Prüfung',
                  '`map.add(k)`',
                ],
                correct: 0,
                why: '`get(k)` liefert bei fehlendem Key `null` (Crash bei `+ 1`!). `getOrDefault(k, 0) + 1` oder `merge` behandeln fehlende Schlüssel sicher.',
              },
            },
            {
              title: 'Unter der Haube: Buckets, Hash-Funktion & Kollisionen',
              text: 'Wie schafft `HashMap` den Zugriff in **O(1)**? Intern besitzt sie ein Array aus **Buckets** (Körben). Bei `map.get(key)` geschehen genau drei Schritte: (1) Java ruft `key.hashCode()` auf, (2) berechnet aus dem Hash den **Bucket-Index** (per Bitmaske / Modulo der Array-Länge) und (3) prüft im gefundenen Bucket per **`equals()`**, ob der exakte Schlüssel vorliegt. Landen zwei verschiedene Schlüssel im selben Bucket, spricht man von einer **Hash-Kollision** – Java verkettet sie dort (ab 8 Einträgen im selben Bucket wandelt Java 8+ die Kette sogar in einen ausgeglichenen Rot-Schwarz-Baum um, damit der Worst-Case O(log n) statt O(n) bleibt!).',
              analogy: 'Wie ein Briefsortierzentrum: Erst bringt die Postleitzahl (`hashCode()`) den Brief in die richtige Kiste (Bucket), dann prüft der Zusteller die genaue Hausnummer (`equals()`).',
              takeaway: '`hashCode()` wählt den Bucket; `equals()` entscheidet endgültig über Gleichheit innerhalb des Buckets.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Wenn zwei verschiedene Objekte denselben `hashCode()` liefern (Hash-Kollision), kann `HashMap` sie trotzdem korrekt speichern und per `equals()` unterscheiden.',
                answer: true,
                why: 'Genau! Kollisionen sind erlaubt und normal – `HashMap` prüft alle Kandidaten im selben Bucket exakt mit `equals()`.',
              },
            },
            {
              title: 'Der heilige equals()/hashCode()-Vertrag & unveränderliche Keys',
              text: 'Damit `HashMap` und `HashSet` funktionieren, schreibt Java den **Vertrag** vor: **Wenn `a.equals(b) == true`, dann MUSS `a.hashCode() == b.hashCode()` gelten!** (Die Umkehrung gilt *nicht*: Gleicher Hash erlaubt verschiedene Objekte = Kollision.) Überschreibst du `equals()`, **musst** du also immer auch `hashCode()` passend aus denselben Feldern berechnen – am saubersten mit **`Objects.hash(feld1, feld2)`** (oder direkt per Java `record`, der beides automatisch korrekt generiert!). Zweite goldene Regel: **Verändere niemals Felder eines Schlüssels, nachdem er in einer `HashMap` liegt!** Sonst ändert sich sein `hashCode()`, und die Map findet das Objekt im alten Bucket nie wieder.',
              analogy: 'Wenn du ein Buch unter „M“ (Müller) ins Regal stellst und danach heimlich den Nachnamen auf dem Einband in „Z“ (Ziegler) änderst, sucht jeder im Z-Regal vergeblich.',
              takeaway: '`equals()` und `hashCode()` immer gemeinsam auf denselben unveränderlichen Feldern definieren!',
              pitfall: 'Ein veränderlicher (mutabler) Key in einer `HashMap` erzeugt ein unsichtbares Memory Leak – der Eintrag ist noch da, aber weder per `get()` noch per `remove()` auffindbar!',
              check: {
                type: 'choice',
                q: 'Welche Aussage beschreibt den `equals()`/`hashCode()`-Vertrag in Java exakt richtig?',
                options: [
                  'Wenn `a.equals(b)` true ist, MÜSSEN `a.hashCode()` und `b.hashCode()` gleich sein',
                  'Wenn `a.hashCode() == b.hashCode()`, MUSS `a.equals(b)` immer true sein',
                  '`hashCode()` wird nur für `ArrayList` benötigt',
                ],
                correct: 0,
                why: 'Gleiche Objekte brauchen zwingend denselben Hash-Bucket. Umgekehrt dürfen verschiedene Objekte durchaus denselben Hash teilen (Kollision).',
              },
            },
          ],
          figures: [
            {
              caption: 'Ablauf eines HashMap-Lookups: Erst schnell den Bucket treffen, dann exakt vergleichen.',
              diagram: {
                type: 'flow',
                title: 'HashMap.get(key) Schritt für Schritt',
                steps: [
                  'key.hashCode() berechnen',
                  'Bucket-Index bestimmen',
                  'Bucket-Kette/Baum prüfen',
                  'key.equals(eintragKey)',
                  'Value zurückgeben (oder null)',
                ],
              },
            },
            {
              caption: 'Die wichtigsten Map- und Set-Implementierungen im Überblick.',
              diagram: {
                type: 'table',
                title: 'Map & Set Implementierungen in Java',
                headers: ['Typ', 'Reihenfolge', 'Lookup', 'Besonderheit'],
                rows: [
                  ['HashMap / HashSet', 'Keine Garantie', 'O(1) mittel', 'Standardwahl, 1x null-Key'],
                  ['LinkedHashMap', 'Einfügereihenfolge', 'O(1) mittel', 'Ideal für LRU-Caches'],
                  ['TreeMap / TreeSet', 'Sortiert (Keys)', 'O(log n)', 'Nutzt Comparable / Comparator'],
                ],
              },
            },
          ],
          example: {
            problem: 'Zähle alle Vorkommen von Produkt-Tags in einer Liste und gib sie alphabetisch sortiert zurück.',
            steps: [
              'Verwende `Map<String, Integer> counts = new TreeMap<>();` für alphabetisch sortierte Schlüssel.',
              'Gehe jedes Wort mit `for (String w : words)` durch.',
              'Aktualisiere den Zähler sicher mit `counts.put(w, counts.getOrDefault(w, 0) + 1);`.',
              'Gib `counts` zurück – dank `TreeMap` ist die Ausgabe deterministisch sortiert.',
            ],
            code: 'class Solution {\n  static Map<String, Integer> tagCounts(List<String> tags) {\n    Map<String, Integer> counts = new TreeMap<>();\n    for (String t : tags) {\n      counts.put(t, counts.getOrDefault(t, 0) + 1);\n    }\n    return counts;\n  }\n}',
            checkpoint: {
              afterStep: 0,
              question: 'Warum nutzen wir hier `TreeMap` statt `HashMap`, wenn die Ausgabe alphabetisch sortiert sein soll?',
              options: [
                '`TreeMap` hält die Schlüssel automatisch sortiert; `HashMap` hat keine feste Reihenfolge',
                '`HashMap` kann keine `String`-Schlüssel speichern',
                '`TreeMap` erlaubt doppelte Schlüssel',
              ],
              correct: 0,
              explain: '`TreeMap` sortiert nach natürlicher Ordnung (`Comparable`) in O(log n) – ideal für reproduzierbare, sortierte Ausgaben.',
            },
            whatIf: {
              question: 'Was würde passieren, wenn wir `counts.put(t, counts.get(t) + 1)` ohne `getOrDefault` schreiben?',
              answer: 'Beim allerersten Auftreten eines Tags liefert `counts.get(t)` `null` – das Unboxing bei `+ 1` wirft sofort eine `NullPointerException`!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'java',
              afterBite: 0,
              level: 1,
              title: 'Worthäufigkeit mit Map zählen',
              task: 'Schreibe `static Map<String, Integer> wordCount(List<String> words)`, die in einer `TreeMap<String, Integer>` zählt, wie oft jedes Wort (in Kleinbuchstaben via `.toLowerCase()`) vorkommt.',
              starter: 'class Solution {\n  static Map<String, Integer> wordCount(List<String> words) {\n    Map<String, Integer> map = new TreeMap<>();\n    // Dein Code hier\n    return map;\n  }\n}\n',
              tests: [
                { call: 'Solution.wordCount(List.of("Java", "java", "Map", "JAVA"))', expected: '{java=3, map=1}' },
                { call: 'Solution.wordCount(List.of("b", "a", "b"))', expected: '{a=1, b=2}' },
                { call: 'Solution.wordCount(List.of())', expected: '{}' },
              ],
              hints: [
                'Wandle jedes Wort mit `String k = w.toLowerCase();` um.',
                'Nutze `map.put(k, map.getOrDefault(k, 0) + 1);` (oder `map.merge(k, 1, Integer::sum)`).',
              ],
              solution: 'class Solution {\n  static Map<String, Integer> wordCount(List<String> words) {\n    Map<String, Integer> map = new TreeMap<>();\n    for (String w : words) {\n      String k = w.toLowerCase();\n      map.put(k, map.getOrDefault(k, 0) + 1);\n    }\n    return map;\n  }\n}',
            },
            {
              type: 'code',
              lang: 'java',
              level: 1,
              title: 'Eindeutige Zahlen mit HashSet zählen',
              task: 'Schreibe `static int uniqueCount(int[] nums)`, die mithilfe eines `HashSet<Integer>` die Anzahl der **unterschiedlichen** Zahlen im Array zurückgibt.',
              starter: 'class Solution {\n  static int uniqueCount(int[] nums) {\n    Set<Integer> seen = new HashSet<>();\n    // Dein Code hier\n    return 0;\n  }\n}\n',
              tests: [
                { call: 'Solution.uniqueCount(new int[]{4, 2, 4, 7, 2, 4})', expected: '3' },
                { call: 'Solution.uniqueCount(new int[]{})', expected: '0' },
                { call: 'Solution.uniqueCount(new int[]{9, 9, 9})', expected: '1' },
              ],
              hints: ['Füge jede Zahl aus `nums` per `seen.add(x)` hinzu und gib `seen.size()` zurück.'],
              solution: 'class Solution {\n  static int uniqueCount(int[] nums) {\n    Set<Integer> seen = new HashSet<>();\n    for (int x : nums) {\n      seen.add(x);\n    }\n    return seen.size();\n  }\n}',
            },
            {
              type: 'order',
              afterBite: 1,
              level: 2,
              prompt: 'Bringe die internen Schritte von `hashMap.get(key)` in die exakt richtige Reihenfolge.',
              items: [
                'Hash-Wert durch Aufruf von `key.hashCode()` berechnen',
                'Ziel-Bucket im internen Array aus dem Hash-Wert bestimmen',
                'Einträge im gefundenen Bucket per `equals()` mit `key` vergleichen',
                'Zugehörigen Value (oder `null`, falls nicht vorhanden) zurückgeben',
              ],
              hints: ['Zuerst braucht die HashMap den Hash-Wert, um den Bucket zu finden – `equals()` kommt erst danach im Bucket!'],
              explain: 'Zuerst berechnet `hashCode()` die Bucket-Position, dann vergleicht `equals()` nur die wenigen Einträge in diesem Bucket und liefert den Treffer.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Trotz identischer ID liefert `kunden.contains(new Kunde(42))` immer `false`. Welche Stelle verursacht den Vertragsbruch?',
              steps: [
                'class Kunde {',
                '  final int id;',
                '  Kunde(int id) { this.id = id; }',
                '  @Override public boolean equals(Object o) { return o instanceof Kunde k && this.id == k.id; }',
                '  // hashCode() wurde weggelassen – erbt Object.hashCode()',
                '}',
              ],
              errorIndex: 4,
              fixes: [
                '`hashCode()` muss passend zu `equals()` überschrieben werden (z. B. `return Objects.hash(id);`), sonst landen gleiche Kunden in verschiedenen Buckets.',
                '`final int id` darf nicht `final` sein.',
                '`equals` muss `private` statt `public` sein.',
              ],
              correctFix: 0,
              hints: ['Denk an den `equals()`/`hashCode()`-Vertrag: Was passiert, wenn `hashCode()` von `Object` geerbt bleibt?'],
              explain: '`Object.hashCode()` basiert auf Objektidentität. Zwei `new Kunde(42)`-Instanzen bekommen verschiedene Hashes und werden im `HashSet` nicht wiedergefunden!',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zu `HashMap`, `HashSet` und dem `equals()`/`hashCode()`-Vertrag stimmen? (Wähle alle richtigen)',
              options: [
                'Gilt `a.equals(b) == true`, muss auch `a.hashCode() == b.hashCode()` gelten.',
                'Veränderliche Felder, die in `hashCode()` einfließen, machen ein Objekt zu einem gefährlichen `HashMap`-Schlüssel.',
                'Zwei ungleiche Objekte dürfen denselben `hashCode()` haben – die `HashMap` löst diese Kollision über `equals()`.',
                'Eine `HashMap` sortiert alle Schlüssel automatisch alphabetisch oder numerisch.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Welche Map-Implementierung sortiert Schlüssel wirklich?'],
              explain: 'Vertrag, Immutabilität von Keys und Kollisionsauflösung per `equals()` stimmen; sortiert ist nur `TreeMap`, nicht `HashMap`!',
            },
          ],
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'sjav-l15',
        title: 'Generics (<T>, Bounded Types, Wildcards ? extends / ? super)',
        goal: 'Eigene generische Klassen und Methoden typsicher entwerfen, Invarianz verstehen und die PECS-Regel (? extends / ? super) sicher anwenden.',
        set: makeSet('sjav-l15-set', now, {
          kind: 'java',
          topic: 'Java Generics, Bounded Types & Wildcards',
          intro: 'Generics fangen Typfehler schon beim Kompilieren ab – statt dass dein Programm erst beim Kunden mit einer `ClassCastException` abstürzt.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Das typsichere Logistik-Framework',
            role: 'Bibliotheks-Architekt:in',
            setting: 'Eine alte Utility-Klasse nutzt noch rohe `List`-Typen und `Object`-Casts – prompt landet versehentlich ein `String` in einer Zahlenliste und kracht zur Laufzeit.',
            goal: 'Generische Methoden mit Bounded Types und PECS-Wildcards entwerfen, die sowohl flexibel als auch zu 100 % typsicher sind.',
          },
          glossary: [
            { term: 'Generics (<T>)', def: 'Typparameter für Klassen, Interfaces und Methoden, geprüft zur Compile-Zeit.' },
            { term: 'Bounded Type', def: 'Eingeschränkter Typparameter wie <T extends Comparable<T>>, der bestimmte Methoden garantiert.' },
            { term: 'Invarianz', def: 'List<Integer> ist KEIN Untertyp von List<Number>, obwohl Integer ein Untertyp von Number ist.' },
            { term: 'PECS', def: 'Producer Extends (? extends T zum Lesen), Consumer Super (? super T zum Hineinschreiben).' },
            { term: 'Type Erasure', def: 'Der Java-Compiler entfernt generische Typinformationen nach der Prüfung für den Bytecode.' },
          ],
          hook: {
            title: 'Erst tippen: Darf man eine List<Integer> als List<Number> speichern?',
            text: 'In Java ist `Integer` eine Unterklasse von `Number`. Kompiliert also diese Zeile?\n```java\nList<Integer> ints = new ArrayList<>();\nList<Number> nums = ints; // ???\n```',
            analogy: 'Ein Korb voller Äpfel ist KEIN allgemeiner Obstkorb, in den jeder einfach eine Banane werfen darf – sonst läge plötzlich eine Banane im reinen Apfelkorb!',
            check: {
              type: 'choice',
              q: 'Kompiliert `List<Number> nums = new ArrayList<Integer>();` in Java?',
              options: [
                'Nein – Compilerfehler! Generics sind invariant, damit niemand ein `Double` in eine `Integer`-Liste schiebt',
                'Ja, weil `Integer` von `Number` erbt',
                'Kompiliert, wirft aber erst beim Lesen einen Fehler',
              ],
              correct: 0,
              why: 'Genau! Wäre `nums = ints` erlaubt, könnte man `nums.add(3.14)` aufrufen und hätte heimlich ein `Double` in der `List<Integer>`!',
            },
          },
          bites: [
            {
              title: 'Compile-Time-Typsicherheit statt Raw Types',
              text: 'Vor Java 5 speicherte eine `List` (als **Raw Type**) einfach `Object` – beim Herauslesen musste man manuell casten `(String) list.get(0)`, und ein falscher Typ explodierte erst zur Laufzeit mit **`ClassCastException`**. Mit **Generics** wie `class Box<T>` wird `T` zum Platzhalter für einen konkreten Typ (z. B. `Box<String>`). Konvention für Typparameter: `T` (Type), `E` (Element), `K`/`V` (Key/Value), `R` (Result). Fehler fallen sofort beim Kompilieren auf!',
              analogy: 'Wie ein beschrifteter Container mit Schloss-Form: In den `Box<String>`-Schlitz passt eine `Integer`-Kiste gar nicht erst hinein.',
              takeaway: 'Vermeide Raw Types (`List` ohne `<>`) vollständig – Generics verwandeln Laufzeit-Abstürze in Compile-Time-Fehler.',
              pitfall: 'In Java kannst du kein `new T()` schreiben und kein `new T[10]` erzeugen – wegen Type Erasure kennt die JVM `T` zur Laufzeit nicht mehr!',
              check: {
                type: 'choice',
                q: 'Was ist der wichtigste Vorteil von `List<String>` gegenüber dem Raw Type `List`?',
                options: [
                  'Der Compiler prüft den Elementtyp schon vor dem Start und spart unsichere manuelle Casts',
                  'Die Liste wird doppelt so schnell durchsucht',
                  'Die Liste kann auch primitive `int`-Werte ohne Wrapper speichern',
                ],
                correct: 0,
                why: 'Generics garantieren Typsicherheit zur Compile-Zeit und verhindern unerwartete `ClassCastException`s in Produktion.',
              },
            },
            {
              title: 'Generische Methoden & Bounded Types (<T extends ...>)',
              text: 'Auch einzelne Methoden können generisch sein – der Typparameter steht dabei **vor dem Rückgabetyp**: `static <T> T first(List<T> list)`. Willst du innerhalb der Methode Operationen auf `T` aufrufen (z. B. zwei Werte vergleichen oder als Zahl auslesen), brauchst du einen **Bounded Type**: **`<T extends Comparable<T>>`** garantiert, dass `T` das Interface `Comparable` implementiert (in Generics steht selbst bei Interfaces das Schlüsselwort `extends`!). So kannst du sicher `a.compareTo(b)` aufrufen – egal ob für `Integer`, `String` oder `LocalDate`.',
              analogy: 'Ein Bounded Type ist wie eine Mindestanforderung in einer Stellenanzeige: „Beliebiger Kandidat `T`, solange er `Comparable` beherrscht!“',
              takeaway: 'Mit `<T extends Obertyp>` garantierst du Fähigkeiten von `T` (auch bei Interfaces steht `extends`!).',
              check: {
                type: 'gap',
                prompt: 'Welches Schlüsselwort schränkt einen Typparameter in `<T ___ Comparable<T>>` ein?',
                answer: ['extends'],
                options: ['extends', 'implements', 'super', 'instanceof'],
                why: 'In Java-Generics wird für obere Typschranken immer `extends` verwendet – sowohl bei Klassen als auch bei Interfaces!',
              },
            },
            {
              title: 'Wildcards, PECS & Type Erasure verstehen',
              text: 'Weil `List<Integer>` kein Untertyp von `List<Number>` ist (**Invarianz**), wären starre Methoden wie `sum(List<Number>)` unbrauchbar für `List<Integer>` oder `List<Double>`. Die Lösung sind **Wildcards** nach Joshua Blochs **PECS-Regel** (**P**roducer **E**xtends, **C**onsumer **S**uper): Liest deine Methode nur Werte aus einer Liste (**Producer**), schreibe **`List<? extends Number>`** – sie akzeptiert `List<Integer>`, `List<Double>` und `List<Number>` (Hineinschreiben ist verboten!). Schreibt deine Methode dagegen `Integer`-Werte in eine Liste (**Consumer**), schreibe **`List<? super Integer>`** – sie akzeptiert `List<Integer>`, `List<Number>` und `List<Object>`. Nach der Compile-Prüfung greift **Type Erasure**: Der Compiler ersetzt `<T>` im Bytecode durch `Object` (bzw. die obere Schranke), sodass alter und neuer Bytecode kompatibel bleiben.',
              analogy: 'PECS wie beim Umfüllen: Aus dem **Producer**-Krug (`? extends Obst`) kannst du sicher Obst herausholen; in den **Consumer**-Korb (`? super Apfel`) darfst du sicher Äpfel hineinlegen.',
              takeaway: 'Merke PECS: Nur lesen → `? extends T` · Hineinschreiben → `? super T` · Beides → exaktes `T`.',
              contrast: {
                myth: 'Zur Laufzeit weiß eine `ArrayList<String>` noch genau, dass sie nur `String` speichert.',
                reality: 'Durch **Type Erasure** existiert zur Laufzeit nur noch eine rohe `ArrayList` – `list instanceof List<String>` ist deshalb in Java nicht erlaubt!',
                why: 'Type Erasure wahrte 2004 die volle Rückwärtskompatibilität zu Java 1.4-Bytecode.',
              },
              figure: 0,
              check: {
                type: 'choice',
                q: 'Eine Methode soll Zahlen aus einer beliebigen Zahlenliste (`List<Integer>`, `List<Double>`, …) nur **lesen** und aufsummieren. Welche Signatur folgt PECS?',
                options: [
                  '`double sum(List<? extends Number> nums)`',
                  '`double sum(List<? super Number> nums)`',
                  '`double sum(List<Number> nums)`',
                ],
                correct: 0,
                why: 'Die Liste **produziert** Zahlen zum Lesen → Producer Extends (`List<? extends Number>`).',
              },
            },
          ],
          figures: [
            {
              caption: 'Die PECS-Regel entscheidet sofort zwischen ? extends und ? super.',
              diagram: {
                type: 'compare',
                title: 'PECS: Producer Extends vs. Consumer Super',
                columns: [
                  {
                    title: '? extends T (Producer / Lesen)',
                    items: [
                      'Akzeptiert T und alle Untertypen',
                      'Lesen liefert garantiert Typ T',
                      'Hineinschreiben (add) verboten!',
                      'Beispiel: sum(List<? extends Number>)',
                    ],
                  },
                  {
                    title: '? super T (Consumer / Schreiben)',
                    items: [
                      'Akzeptiert T und alle Obertypen',
                      'add(T) ist 100 % typsicher erlaubt',
                      'Lesen liefert nur Object',
                      'Beispiel: addAll(List<? super Integer>)',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Generics prüfen zur Compile-Zeit und verschwinden per Type Erasure im Bytecode.',
              diagram: {
                type: 'flow',
                title: 'Von Generics zum Bytecode (Type Erasure)',
                steps: [
                  'Quellcode: List<String> xs',
                  'Compiler prüft alle Typen streng',
                  'Type Erasure entfernt <String>',
                  'Compiler fügt sichere Casts ein',
                  'Bytecode läuft als rohe List',
                ],
              },
            },
          ],
          example: {
            problem: 'Schreibe eine generische Hilfsmethode `copyAll`, die alle Elemente aus einer Quell-Liste sicher in eine Ziel-Liste kopiert – auch wenn das Ziel einen Obertyp trägt (z. B. `List<Integer>` → `List<Number>`).',
            steps: [
              'Deklariere den Typparameter `<T>` vor `void`.',
              'Die Quelle `src` **produziert** Elemente (`List<? extends T>`).',
              'Das Ziel `dst` **konsumiert** Elemente (`List<? super T>`).',
              'Iteriere über `T item : src` und füge jedes Element mit `dst.add(item)` hinzu.',
            ],
            code: 'class Solution {\n  static <T> void copyAll(List<? extends T> src, List<? super T> dst) {\n    for (T item : src) {\n      dst.add(item);\n    }\n  }\n}',
            checkpoint: {
              afterStep: 2,
              question: 'Warum klappt `copyAll(List<Integer>, List<Number>)` mit PECS, aber NICHT mit `copyAll(List<T> src, List<T> dst)`?',
              options: [
                'Weil `List<T>, List<T>` für Quelle und Ziel exakt denselben Typ verlangt – erst `? extends T` und `? super T` erlauben Untertyp → Obertyp',
                'Weil `List<T>` keine `for-each`-Schleife unterstützt',
                'Weil `Number` nicht in Listen passt',
              ],
              correct: 0,
              explain: 'Genau so ist auch `Collections.copy(List<? super T> dest, List<? extends T> src)` im JDK selbst deklariert!',
            },
            whatIf: {
              question: 'Was passiert, wenn du innerhalb von `copyAll` versuchst `src.add(item)` aufzurufen?',
              answer: 'Der Compiler lehnt es sofort ab! `src` könnte zur Laufzeit eine `List<Integer>` sein, sodass das Hinzufügen eines beliebigen `T` (z. B. `Double`) die Typsicherheit brechen würde.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'java',
              afterBite: 1,
              level: 1,
              title: 'Generisches Maximum mit Bounded Type',
              task: 'Schreibe eine generische Methode `static <T extends Comparable<T>> T maxOf(List<T> items)`, die das größte Element einer nicht-leeren Liste zurückgibt.',
              starter: 'class Solution {\n  static <T extends Comparable<T>> T maxOf(List<T> items) {\n    T best = items.get(0);\n    // Dein Code hier\n    return best;\n  }\n}\n',
              tests: [
                { call: 'Solution.maxOf(List.of(3, 19, 7, 12))', expected: '19' },
                { call: 'Solution.maxOf(List.of("Apfel", "Zitrone", "Birne"))', expected: 'Zitrone' },
                { call: 'Solution.maxOf(List.of(-10, -2, -5))', expected: '-2' },
              ],
              hints: [
                'Vergleiche jedes Element `x` mit `best` über `x.compareTo(best) > 0`.',
                'Ist `x` größer, setze `best = x`.',
              ],
              solution: 'class Solution {\n  static <T extends Comparable<T>> T maxOf(List<T> items) {\n    T best = items.get(0);\n    for (T x : items) {\n      if (x.compareTo(best) > 0) {\n        best = x;\n      }\n    }\n    return best;\n  }\n}',
            },
            {
              type: 'code',
              lang: 'java',
              afterBite: 2,
              level: 2,
              title: 'Zahlenliste mit ? extends Number summieren',
              task: 'Schreibe `static double sumNumbers(List<? extends Number> nums)`, die alle Zahlen (egal ob `List<Integer>` oder `List<Double>`) per `.doubleValue()` aufsummiert.',
              starter: 'class Solution {\n  static double sumNumbers(List<? extends Number> nums) {\n    double sum = 0.0;\n    // Dein Code hier\n    return sum;\n  }\n}\n',
              tests: [
                { call: 'Solution.sumNumbers(List.of(1, 2, 3, 4))', expected: '10.0' },
                { call: 'Solution.sumNumbers(List.of(1.5, 2.5))', expected: '4.0' },
                { call: 'Solution.sumNumbers(List.<Integer>of())', expected: '0.0' },
              ],
              hints: ['Iteriere mit `for (Number n : nums)` und addiere `n.doubleValue()` zu `sum`.'],
              solution: 'class Solution {\n  static double sumNumbers(List<? extends Number> nums) {\n    double sum = 0.0;\n    for (Number n : nums) {\n      sum += n.doubleValue();\n    }\n    return sum;\n  }\n}',
            },
            {
              type: 'classify',
              level: 2,
              prompt: 'Ordne jede Methodenanforderung dem passenden Wildcard- oder Generics-Muster (PECS) zu.',
              groups: ['? extends T (Producer)', '? super T (Consumer)', '? (Unbounded / nur size/print)'],
              items: [
                { text: 'Durchschnitt aller Werte aus einer beliebigen Zahlenliste berechnen', group: 0 },
                { text: 'Standardwerte vom Typ Integer in eine beliebige Obertyp-Liste einfügen', group: 1 },
                { text: 'Nur prüfen, ob irgendeine Liste leer ist (list.isEmpty())', group: 2 },
                { text: 'Maximalwert aus einer Liste von Unterklassen von Produkt auslesen', group: 0 },
                { text: 'Gefundene Fehlermeldungen (String) in eine Ziel-Collection schreiben', group: 1 },
                { text: 'Alle Elemente einer beliebigen Liste per toString() ausgeben', group: 2 },
              ],
              hints: ['Nur lesen = `? extends`; Hineinschreiben = `? super`; Typ komplett egal = `?`.'],
            },
            {
              type: 'cloze',
              level: 2,
              prompt: 'Vervollständige diese PECS-konforme Kopiermethode aus dem JDK-Stil.',
              text: 'static <T> void transfer(List<{{1}} T> quelle, List<{{2}} T> ziel) {\n  for (T elem : quelle) {\n    ziel.add(elem);\n  }\n}',
              gaps: [['? extends'], ['? super']],
              distractors: ['? implements', 'extends'],
              hints: ['`quelle` liefert Elemente (Producer → `? extends`), `ziel` nimmt Elemente auf (Consumer → `? super`).'],
              explain: 'Producer Extends (`? extends T`) erlaubt das sichere Auslesen aus `quelle`; Consumer Super (`? super T`) erlaubt das sichere `add(elem)` in `ziel`.',
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Warum verweigert der Java-Compiler diesen Code schon vor dem Ausführen?',
              steps: [
                'List<Integer> punkte = new ArrayList<>();',
                'punkte.add(10);',
                'List<Number> zahlen = punkte;',
                'zahlen.add(3.5);',
              ],
              errorIndex: 2,
              fixes: [
                'Invarianz: `List<Integer>` ist kein Untertyp von `List<Number>` – `List<? extends Number>` wäre nur zum Lesen erlaubt, `zahlen.add(3.5)` bliebe dann ebenfalls verboten.',
                '`punkte.add(10)` funktioniert nicht ohne `new Integer(10)`.',
                '`ArrayList` darf keine `Number`-Werte speichern.',
              ],
              correctFix: 0,
              hints: ['Wäre Zeile 3 erlaubt, würde Zeile 4 ein `Double` in eine `List<Integer>` schmuggeln!'],
              explain: 'Genau vor diesem Typbruch schützt die Invarianz von Java-Generics: Eine `List<Integer>` darf nicht als schreibbare `List<Number>` behandelt werden.',
            },
          ],
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'sjav-l16',
        title: 'Exceptions (try/catch/finally, Checked vs. Unchecked, try-with-resources)',
        goal: 'Checked und Unchecked Exceptions sauber unterscheiden, Ressourcen automatisch mit try-with-resources schließen und aussagekräftige eigene Exceptions entwerfen.',
        set: makeSet('sjav-l16-set', now, {
          kind: 'java',
          topic: 'Fehlerbehandlung & Exceptions in Java',
          intro: 'Netzwerke brechen ab, Dateien fehlen, Nutzer tippen Text statt Zahlen – sauberes Exception-Handling trennt reguläre Geschäftslogik von der Fehlerbehandlung.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Robuster Payment-Importer ohne Ressourcen-Lecks',
            role: 'Backend-Entwickler:in im FinTech-Team',
            setting: 'Ein CSV-Import bricht nachts ab, lässt offene Datei-Handles zurück und verschluckt obendrein die eigentliche Fehlerursache in einem leeren `catch`-Block.',
            goal: 'Exceptions gezielt fangen, Ressourcen per `try-with-resources` schließen und klare Domänen-Exceptions werfen.',
          },
          glossary: [
            { term: 'Checked Exception', def: 'Exception unterhalb von Exception (nicht RuntimeException), die der Compiler per catch oder throws erzwingt (z. B. IOException).' },
            { term: 'Unchecked Exception', def: 'RuntimeException (z. B. IllegalArgumentException, NullPointerException) – muss nicht deklariert werden.' },
            { term: 'try-with-resources', def: 'try (var r = ...) schließt AutoCloseable-Ressourcen automatisch am Blockende, selbst bei Fehlern.' },
            { term: 'finally', def: 'Block nach try/catch, der fast immer ausgeführt wird – egal ob eine Exception flog oder nicht.' },
          ],
          hook: {
            title: 'Erst tippen: Läuft finally auch bei return im try-Block?',
            text: 'In einer Methode steht:\n```java\ntry {\n  return "OK";\n} finally {\n  System.out.println("Aufgeräumt");\n}\n```\nWird `"Aufgeräumt"` ausgegeben, obwohl vorher schon `return "OK"` steht?',
            analogy: 'Wie das Lichtausschalten beim Verlassen des Zimmers: Selbst wenn du sofort zur Tür gehst (`return`), greifst du im Vorbeigehen noch an den Lichtschalter (`finally`).',
            check: {
              type: 'choice',
              q: 'Wird der `finally`-Block trotz `return "OK"` im `try`-Block noch ausgeführt?',
              options: [
                'Ja! `finally` läuft vor dem endgültigen Verlassen der Methode trotzdem',
                'Nein – `return` bricht sofort ab und überspringt `finally`',
                'Nur wenn eine Exception aufgetreten ist',
              ],
              correct: 0,
              why: 'Java führt `finally` garantiert vor dem Verlassen des `try`-Blocks aus (Ausnahme: `System.exit()` oder JVM-Absturz).',
            },
          },
          bites: [
            {
              title: 'Throwable-Hierarchie: Checked vs. Unchecked vs. Error',
              text: 'Alle Fehler in Java erben von **`Throwable`**, das sich in zwei Hauptäste teilt: **`Error`** (schwere JVM-Probleme wie `OutOfMemoryError` oder `StackOverflowError` – diese fängt normaler Code *nicht* ab!) und **`Exception`**. Unter `Exception` gibt es zwei Gruppen: **Checked Exceptions** (z. B. `IOException`, `SQLException`) stehen für äußere, erwartbare Ausfälle – der Compiler **zwingt** dich, sie zu fangen (`try/catch`) oder per `throws` weiterzureichen. **Unchecked Exceptions** erben von **`RuntimeException`** (z. B. `NullPointerException`, `IllegalArgumentException`, `NumberFormatException`) und signalisieren meist Programmier- oder Eingabefehler.',
              analogy: 'Checked Exceptions sind ein geplanter Ersatzreifen (Platten kann draußen passieren → Vorsorge Pflicht); `Error` ist ein Motorschaden auf der Autobahn.',
              takeaway: '`Error` nicht fangen · Checked (`IOException`) = äußere Fehler mit Compiler-Pflicht · Unchecked (`RuntimeException`) = Vertrags-/Programmierfehler.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche dieser Ausnahmen ist eine **Checked Exception**, die vom Compiler per `try/catch` oder `throws` erzwungen wird?',
                options: ['`IOException`', '`NullPointerException`', '`IllegalArgumentException`'],
                correct: 0,
                why: '`IOException` erbt direkt von `Exception` (Checked). `NullPointerException` und `IllegalArgumentException` sind `RuntimeException`s (Unchecked).',
              },
            },
            {
              title: 'try / catch / finally & spezifisch vor allgemein',
              text: 'Im **`try`**-Block steht riskanter Code. Tritt eine Exception auf, springt Java sofort zum **ersten passenden `catch`-Block**. Deshalb müssen **spezifische Exceptions immer VOR allgemeineren stehen** (z. B. `NumberFormatException` vor `IllegalArgumentException` vor `Exception` – andersherum meldet der Compiler *unreachable catch block*!). Seit Java 7 lassen sich mehrere unabhängige Exceptions per **Multi-Catch** bündeln: `catch (IOException | SQLException e)`. Der optionale **`finally`**-Block läuft danach immer (egal ob Erfolg, Exception oder `return`).',
              analogy: 'Wie ein Münzsortierer: Erst fallen die kleinen 10-Cent-Münzen durch das feine Sieb (`NumberFormatException`), bevor das grobe Auffangsieb (`Exception`) alles Übrige nimmt.',
              takeaway: 'In `catch`-Ketten immer vom Spezifischsten zum Allgemeinsten ordnen!',
              pitfall: 'Ein leerer `catch (Exception e) {}`-Block („Swallowing Exceptions“) ist das schlimmste Anti-Pattern: Fehler verschwinden spurlos und das System läuft korrupt weiter!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Steht `catch (Exception e)` vor `catch (NumberFormatException e)`, lehnt der Java-Compiler den Code ab.',
                answer: true,
                why: 'Genau! Weil `NumberFormatException` eine Unterklasse von `Exception` ist, würde der zweite `catch`-Block nie erreicht (*already been caught*).',
              },
            },
            {
              title: 'try-with-resources & eigene Exceptions entwerfen',
              text: 'Dateien, Streams und Datenbankverbindungen müssen nach Gebrauch zwingend geschlossen werden (`close()`), sonst gehen Betriebssystem-Ressourcen aus. Statt fehleranfälligem `finally`-Code nutzt modernes Java **`try-with-resources`**: `try (var reader = Files.newBufferedReader(path)) { ... }`. Jedes Objekt, das **`AutoCloseable`** implementiert, wird am Blockende **automatisch geschlossen** – auch bei Exceptions (in umgekehrter Deklarationsreihenfolge). Für eigene Fachfehler schreibst du sprechende **eigene Exception-Klassen** (z. B. `class InsufficientFundsException extends RuntimeException`) und reichst die Originalursache (`cause`) im Konstruktor weiter (`super(msg, cause)`), damit der Stacktrace erhalten bleibt!',
              analogy: '`try-with-resources` ist wie eine selbstschließende Brandschutztür: Du kannst sie gar nicht vergessen zuzumachen, selbst wenn du hektisch rausrennst.',
              takeaway: 'Nutze immer `try-with-resources` für `AutoCloseable`-Objekte und bewahre bei eigenen Exceptions die `cause` auf!',
              check: {
                type: 'choice',
                q: 'Welches Interface muss eine Ressource implementieren, damit sie im Kopf von `try (...)` automatisch geschlossen wird?',
                options: ['`AutoCloseable`', '`Serializable`', '`Comparable`'],
                correct: 0,
                why: '`try-with-resources` ruft am Blockende garantiert die `close()`-Methode jedes `AutoCloseable`-Objekts auf.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Java Exception-Hierarchie unterhalb von Throwable.',
              diagram: {
                type: 'hierarchy',
                title: 'Throwable-Hierarchie in Java',
                root: 'Throwable',
                children: [
                  { label: 'Error (JVM-Notfall)', children: ['OutOfMemoryError', 'StackOverflowError'] },
                  {
                    label: 'Exception (fangbar)',
                    children: ['Checked: IOException, SQLException', 'RuntimeException (Unchecked): NPE, IAE'],
                  },
                ],
              },
            },
            {
              caption: 'Kontrollfluss bei try-with-resources: close() läuft garantiert vor dem Weiterreichen.',
              diagram: {
                type: 'flow',
                title: 'Ablauf bei try-with-resources',
                steps: [
                  'Ressource im try(...) öffnen',
                  'Try-Block ausführen',
                  'AutoCloseable.close() automatisch',
                  'Passender catch-Block (falls Fehler)',
                  'Optionaler finally-Block',
                ],
              },
            },
          ],
          example: {
            problem: 'Validiere einen Überweisungsbetrag als Text (`"250"`): Bei ungültigem Format oder Betrag `<= 0` soll eine klare `IllegalArgumentException` geworfen werden.',
            steps: [
              'Versuche `int amount = Integer.parseInt(raw.trim());` im `try`-Block.',
              'Fange `NumberFormatException e` und wirf eine fachliche `IllegalArgumentException("Ungültiger Betrag: " + raw, e)` – inkl. Originalursache `e`!',
              'Prüfe danach `if (amount <= 0)` und wirf ebenfalls `IllegalArgumentException`.',
              'Im Erfolgsfall gib `amount` zurück.',
            ],
            code: 'class Solution {\n  static int parseAmount(String raw) {\n    if (raw == null) throw new IllegalArgumentException("Betrag fehlt");\n    int amount;\n    try {\n      amount = Integer.parseInt(raw.trim());\n    } catch (NumberFormatException e) {\n      throw new IllegalArgumentException("Keine Zahl: " + raw, e);\n    }\n    if (amount <= 0) throw new IllegalArgumentException("Muss positiv sein");\n    return amount;\n  }\n}',
            checkpoint: {
              afterStep: 1,
              question: 'Warum übergeben wir `e` als zweites Argument in `new IllegalArgumentException(..., e)`?',
              options: [
                'Damit der ursprüngliche Stacktrace (Exception Chaining / `cause`) beim Debuggen erhalten bleibt',
                'Weil Java-Exceptions ohne zweiten Parameter nicht kompilieren',
                'Um die Exception automatisch im Hintergrund zu unterdrücken',
              ],
              correct: 0,
              explain: 'Exception Chaining bewahrt die Originalursache (`getCause()`) auf – unverzichtbar bei der Fehlersuche in Produktions-Logs.',
            },
            whatIf: {
              question: 'Was wäre, wenn `raw` `null` ist und wir die erste `if (raw == null)`-Prüfung vergessen hätten?',
              answer: '`raw.trim()` würde eine unklare `NullPointerException` werfen statt einer aussagekräftigen fachlichen `IllegalArgumentException("Betrag fehlt")`.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'java',
              afterBite: 1,
              level: 1,
              title: 'Sicheres Ganzzahl-Parsing mit Fallback',
              task: 'Schreibe `static int parsePositiveInt(String raw, int fallback)`: Wenn `raw` null ist, nicht als `int` geparst werden kann (`NumberFormatException`) oder `<= 0` ist, gib `fallback` zurück – sonst die geparste positive Zahl (vorher `.trim()` aufrufen!).',
              starter: 'class Solution {\n  static int parsePositiveInt(String raw, int fallback) {\n    // Dein Code mit try / catch (NumberFormatException)\n    return fallback;\n  }\n}\n',
              tests: [
                { call: 'Solution.parsePositiveInt(" 42 ", 1)', expected: '42' },
                { call: 'Solution.parsePositiveInt("abc", 7)', expected: '7' },
                { call: 'Solution.parsePositiveInt("-5", 9)', expected: '9' },
                { call: 'Solution.parsePositiveInt(null, 3)', expected: '3' },
              ],
              hints: [
                'Prüfe zuerst `if (raw == null) return fallback;`.',
                'Rufe `int v = Integer.parseInt(raw.trim());` im `try`-Block auf und gib `v > 0 ? v : fallback` zurück; im `catch (NumberFormatException e)` gib `fallback` zurück.',
              ],
              solution: 'class Solution {\n  static int parsePositiveInt(String raw, int fallback) {\n    if (raw == null) return fallback;\n    try {\n      int v = Integer.parseInt(raw.trim());\n      return v > 0 ? v : fallback;\n    } catch (NumberFormatException e) {\n      return fallback;\n    }\n  }\n}',
            },
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jede Java-Ausnahme ihrer exakten Kategorie in der `Throwable`-Hierarchie zu.',
              groups: ['Checked Exception', 'Unchecked (RuntimeException)', 'Error (JVM)'],
              items: [
                { text: 'IOException (Datei nicht lesbar)', group: 0 },
                { text: 'NullPointerException', group: 1 },
                { text: 'OutOfMemoryError', group: 2 },
                { text: 'SQLException (Datenbankfehler)', group: 0 },
                { text: 'IllegalArgumentException', group: 1 },
                { text: 'StackOverflowError', group: 2 },
              ],
              hints: ['`IOException`/`SQLException` = Checked; `NPE`/`IAE` = Unchecked (`RuntimeException`); `...Error` = JVM-Error.'],
            },
            {
              type: 'trace',
              level: 2,
              prompt: 'Verfolge den Ablauf dieses `try / catch / finally`-Blocks bei ungültiger Eingabe `"x"`.',
              lang: 'java',
              code: 'String log = "A";\ntry {\n  int n = Integer.parseInt("x");\n  log += "B";\n} catch (NumberFormatException e) {\n  log += "C";\n} finally {\n  log += "D";\n}',
              steps: [
                { line: 1, vars: { log: 'A' }, note: 'log startet mit "A".' },
                { line: 3, vars: { log: 'A' }, note: 'parseInt("x") wirft NumberFormatException – Zeile 4 wird übersprungen!' },
                { line: 6, vars: { log: 'AC' }, note: 'catch (NumberFormatException) greift und hängt "C" an.' },
                { line: 8, vars: { log: 'ACD' }, note: 'finally läuft immer und hängt "D" an.' },
              ],
              checkpoints: [
                { stepIndex: 1, ask: 'nextLine', expected: '6', options: ['4', '6', '8'] },
                { stepIndex: 3, ask: 'varValue', varName: 'log', expected: 'ACD', options: ['ABCD', 'ACD', 'AD', 'AC'] },
              ],
              hints: ['Nach der Exception in Zeile 3 springt Java direkt in den `catch`-Block (Zeile 6) – Zeile 4 wird nie erreicht!'],
              explain: 'Zeile 3 bricht ab, `"B"` wird übersprungen, `catch` hängt `"C"` an und `finally` ergänzt `"D"` → Ergebnis `"ACD"`.',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              level: 2,
              prompt: 'Code-Review: Markiere in diesem Fehlerbehandlungs-Code den Ressourcen-Leak-Auslöser, den verschluckten Fehler und das Fangen eines JVM-Errors.',
              sourceTitle: 'ReportImporter.java (Review)',
              markup: 'public void importReport(String path) {\n  [[BufferedReader br = new BufferedReader(new FileReader(path));|leak|Ohne try-with-resources bleibt br bei Exceptions offen!]]\n  try {\n    String line = br.readLine();\n    process(line);\n  } [[catch (Exception e) { }|swallow|Leerer catch-Block verschluckt jeden Fehler spurlos!]]\n  catch ([[OutOfMemoryError|jvmerr|JVM-Errors wie OutOfMemoryError sollte normaler Fachcode nicht fangen!]] err) {\n    System.out.println("egal");\n  }\n}',
              tags: [
                { id: 'leak', label: 'Ressourcen-Leak (kein try-with-resources)' },
                { id: 'swallow', label: 'Verschluckte Exception' },
                { id: 'jvmerr', label: 'Ungeeigneter JVM-Error-Catch' },
              ],
              hints: [
                'Wo wird eine Datei geöffnet, aber nicht über `try (...)` verwaltet?',
                'Suche den komplett leeren `catch`-Block und das Fangen eines `Error`-Typs.',
              ],
              explain: 'Ressourcen gehören in `try-with-resources`, leere `catch`-Blöcke verbergen Fehler, und `OutOfMemoryError` ist ein schwerer JVM-Notfall.',
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Warum verweigert `javac` diesen `try/catch`-Block bereits beim Kompilieren?',
              steps: [
                'try {',
                '  int x = Integer.parseInt(input);',
                '} catch (Exception e) {',
                '  return -1;',
                '} catch (NumberFormatException e) {',
                '  return 0;',
                '}',
              ],
              errorIndex: 4,
              fixes: [
                '`catch (NumberFormatException e)` ist unerreichbar, weil der allgemeinere `catch (Exception e)` bereits vorher alles abfängt – Reihenfolge umdrehen!',
                '`Integer.parseInt` kann niemals eine `NumberFormatException` werfen.',
                'In einem `catch`-Block darf kein `return` stehen.',
              ],
              correctFix: 0,
              hints: ['Welche Klasse ist allgemeiner: `Exception` oder `NumberFormatException`?'],
              explain: 'Spezifische Exceptions (`NumberFormatException`) müssen immer **vor** allgemeinen (`Exception`) stehen, sonst meldet Java einen Compile-Fehler.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sjav-st4-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 4: Collections, Generics & Exceptions',
      intro: 'Beweise in 5 gemischten Praxis-Aufgaben, dass du Listen, HashMaps, Generics und Exceptions sicher im Griff hast!',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'java',
          title: 'Zwei Häufigkeits-Maps zusammenführen',
          task: 'Schreibe `static Map<String, Integer> mergeCounts(Map<String, Integer> a, Map<String, Integer> b)`, die eine neue `TreeMap<String, Integer>` mit den aufsummierten Werten aus beiden Maps zurückgibt.',
          starter: 'class Solution {\n  static Map<String, Integer> mergeCounts(Map<String, Integer> a, Map<String, Integer> b) {\n    Map<String, Integer> res = new TreeMap<>(a);\n    // Werte aus b aufsummieren\n    return res;\n  }\n}\n',
          tests: [
            { call: 'Solution.mergeCounts(Map.of("a", 2, "b", 1), Map.of("b", 3, "c", 4))', expected: '{a=2, b=4, c=4}' },
            { call: 'Solution.mergeCounts(Map.of(), Map.of("x", 5))', expected: '{x=5}' },
          ],
          hints: ['Nutze `for (var e : b.entrySet()) res.merge(e.getKey(), e.getValue(), Integer::sum);`.'],
          solution: 'class Solution {\n  static Map<String, Integer> mergeCounts(Map<String, Integer> a, Map<String, Integer> b) {\n    Map<String, Integer> res = new TreeMap<>(a);\n    for (var e : b.entrySet()) {\n      res.merge(e.getKey(), e.getValue(), Integer::sum);\n    }\n    return res;\n  }\n}',
        },
        {
          type: 'code',
          lang: 'java',
          title: 'Ersten gültigen Wert aus Liste sicher parsen',
          task: 'Schreibe `static int firstValidInt(List<String> items, int fallback)`, die die erste gültige ganze Zahl aus `items` zurückgibt (ungültige Einträge und `null` via `try/catch` überspringen). Findet sich keine, gib `fallback` zurück.',
          starter: 'class Solution {\n  static int firstValidInt(List<String> items, int fallback) {\n    // Dein Code hier\n    return fallback;\n  }\n}\n',
          tests: [
            { call: 'Solution.firstValidInt(Arrays.asList("foo", null, "42", "99"), -1)', expected: '42' },
            { call: 'Solution.firstValidInt(List.of("a", "b"), -1)', expected: '-1' },
          ],
          hints: ['Versuche in der Schleife `return Integer.parseInt(s.trim());` im `try`-Block und ignoriere nur `NumberFormatException`.'],
          solution: 'class Solution {\n  static int firstValidInt(List<String> items, int fallback) {\n    for (String s : items) {\n      if (s == null) continue;\n      try {\n        return Integer.parseInt(s.trim());\n      } catch (NumberFormatException ignored) {\n      }\n    }\n    return fallback;\n  }\n}',
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes Konzept der passenden Kategorie aus Stufe 4 zu.',
          groups: ['Collections & Hashing', 'Generics & PECS', 'Exceptions'],
          items: [
            { text: 'Objects.hash(id, name) passend zu equals()', group: 0 },
            { text: 'List<? extends Number> nur zum Auslesen', group: 1 },
            { text: 'try (var r = ...) mit AutoCloseable', group: 2 },
            { text: 'ArrayList bietet O(1) für get(i)', group: 0 },
            { text: 'Type Erasure entfernt Typparameter im Bytecode', group: 1 },
            { text: 'IOException erzwingt catch oder throws', group: 2 },
          ],
          hints: ['Ordne nach Datenstrukturen, Typsystem und Fehlerbehandlung.'],
        },
        {
          type: 'spotError',
          prompt: 'Wo steckt der logische Fehler in dieser generischen Methode?',
          steps: [
            'static void addDefault(List<? extends Number> target) {',
            '  target.add(0);',
            '}',
          ],
          errorIndex: 1,
          fixes: [
            'In `List<? extends Number>` darf man nicht schreiben (PECS!) – für `add(0)` braucht man `List<? super Integer>`.',
            'Die Zahl `0` ist keine gültige `Number`.',
            'Methoden dürfen nicht `static` und `void` zugleich sein.',
          ],
          correctFix: 0,
          hints: ['PECS: Producer Extends (Lesen), Consumer Super (Schreiben)!'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 4 sind wahr? (Wähle alle richtigen)',
          options: [
            'Wrapper-Objekte wie `Integer` vergleicht man stets mit `.equals()`, nicht mit `==`.',
            'Wenn `a.equals(b)` true ist, muss `a.hashCode() == b.hashCode()` gelten.',
            '`try-with-resources` schließt `AutoCloseable`-Ressourcen auch dann, wenn im `try`-Block eine Exception fliegt.',
            '`List<Integer>` ist ein direkter Untertyp von `List<Number>`.',
          ],
          correct: [0, 1, 2],
          hints: ['Denke bei Aussage 4 an die Invarianz von Generics!'],
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 4: Typsicherer Medien-Katalog mit Exceptions',
      brief: 'Entwirf eine kleine generische Java-Klasse `Catalog<T>`, die Medien über eine eindeutige `ItemKey`-Klasse in einer `HashMap` verwaltet, PECS-konforme Hilfsmethoden bietet und fehlende Einträge über eine eigene `ItemNotFoundException` meldet.',
      steps: [
        'Definiere einen unveränderlichen Schlüssel `ItemKey(String isbn)` mit sauberem `equals()` und `hashCode()` (z. B. via `Objects.equals` / `Objects.hash`).',
        'Implementiere `Catalog<T>` intern mit `Map<ItemKey, T> items = new HashMap<>();` sowie `put(ItemKey key, T item)` und `getOrThrow(ItemKey key)`.',
        'Erstelle eine eigene Exception `class ItemNotFoundException extends RuntimeException` und wirf sie in `getOrThrow`, falls der Schlüssel fehlt.',
        'Füge eine PECS-Methode `void exportTo(List<? super T> target)` hinzu, die alle gespeicherten Einträge sicher in eine Ziel-Liste kopiert.',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Korrekter equals()/hashCode()-Vertrag auf unveränderlichem ItemKey', points: 3 },
        { criterion: 'Generische Klasse Catalog<T> mit Map<ItemKey, T> ohne Raw Types', points: 3 },
        { criterion: 'Eigene ItemNotFoundException mit klarer Fehlermeldung', points: 2 },
        { criterion: 'PECS-konforme Wildcard-Signatur List<? super T> in exportTo', points: 2 },
      ],
      starter: 'class ItemNotFoundException extends RuntimeException {\n  // Konstruktor\n}\n\nclass ItemKey {\n  private final String code;\n  // Konstruktor, equals & hashCode\n}\n\nclass Catalog<T> {\n  // HashMap, put, getOrThrow, exportTo\n}\n',
      solution: `class ItemNotFoundException extends RuntimeException {
  ItemNotFoundException(String msg) { super(msg); }
}

final class ItemKey {
  private final String code;
  ItemKey(String code) {
    if (code == null || code.isBlank()) throw new IllegalArgumentException("Code fehlt");
    this.code = code;
  }
  @Override public boolean equals(Object o) {
    return this == o || (o instanceof ItemKey other && Objects.equals(code, other.code));
  }
  @Override public int hashCode() { return Objects.hash(code); }
}

class Catalog<T> {
  private final Map<ItemKey, T> items = new HashMap<>();
  void put(ItemKey key, T item) {
    items.put(Objects.requireNonNull(key), Objects.requireNonNull(item));
  }
  T getOrThrow(ItemKey key) {
    T found = items.get(key);
    if (found == null) throw new ItemNotFoundException("Nicht gefunden: " + key);
    return found;
  }
  void exportTo(List<? super T> target) {
    target.addAll(items.values());
  }
}`,
    },
  };

  /* ============================================================================
     STUFE 5: MODERNES JAVA — LAMBDAS, STREAMS, OPTIONAL & RECORDS
     ============================================================================ */

  const s5: Stage = {
    id: 'sjav-st5',
    name: 'Stufe 5: Modernes Java — Lambdas, Streams, Optional & Records',
    goal: 'Funktionale Interfaces und Lambdas souverän nutzen, deklarative Stream-Pipelines schreiben, Optional, Records, Sealed-Typen und Pattern Matching aus Java 17/21 anwenden sowie sicher mit NIO, java.time und JSON arbeiten.',
    sheet: `# Java Stufe 5 – Spickzettel: Modernes Java (8 / 17 / 21)

- **Funktionale Interfaces & Lambdas:**
  - Ein \`@FunctionalInterface\` besitzt genau **eine abstrakte Methode** (SAM).
  - Standard-Quartett in \`java.util.function\`: \`Predicate<T>\` (\`test → boolean\`), \`Function<T,R>\` (\`apply → R\`), \`Consumer<T>\` (\`accept → void\`), \`Supplier<T>\` (\`get → T\`).
  - **Methodenreferenzen:** \`String::toUpperCase\`, \`System.out::println\`, \`ArrayList::new\`.
  - Lokale Variablen aus dem Umfeld müssen im Lambda **effectively final** sein!
- **Stream-API:**
  - Pipeline: **Source** (\`list.stream()\`) → **Intermediate Ops** (\`filter\`, \`map\`, \`sorted\`, \`distinct\`, \`flatMap\` — alle **lazy**!) → **Terminal Op** (\`toList()\`, \`collect\`, \`reduce\`, \`count\`, \`findFirst\`).
  - Streams sind **einmalig konsumierbar** (zweiter Aufruf wirft \`IllegalStateException\`) und verändern die Quell-Collection nicht.
  - Gruppieren: \`Collectors.groupingBy(SchluesselFn)\` · Verbinden: \`Collectors.joining(", ")\`.
- **Optional<T>:**
  - \`Optional.ofNullable(x).map(...).filter(...).orElse("Default")\` – vermeide blindes \`.get()\`!
  - **Wichtig:** \`orElse(f())\` wertet \`f()\` **immer** aus (eager); \`orElseGet(() -> f())\` nur bei leerem \`Optional\` (lazy)!
- **Records, Sealed & Pattern Matching (Java 17/21):**
  - \`record User(String name, int age) {}\` generiert automatisch \`final\`-Felder, Konstruktor, Accessors (\`u.name()\`), \`equals\`, \`hashCode\` & \`toString\`.
  - \`sealed interface Shape permits Circle, Rect {}\` begrenzt alle erlaubten Untertypen → \`switch\`-Pattern-Matching (\`case Circle c -> ...\`, Guards mit \`when\`) wird **erschöpfend** ohne \`default\` geprüft!
- **NIO Files, java.time & JSON:**
  - NIO: \`Path.of("data.txt")\`, \`Files.readString(p)\`, \`Files.writeString(p, s)\`, \`Files.lines(p)\` (immer in \`try-with-resources\`!).
  - \`java.time\` (alles **unveränderlich / immutable**!): \`LocalDate\` (Datum), \`Instant\` (UTC-Zeitpunkt), \`ZonedDateTime\` (mit Zeitzone), \`Duration\` (Stunden/Sekunden), \`Period\` (Jahre/Monate/Tage).
  - JSON-Serialisierung (z. B. Jackson \`ObjectMapper\`): Java-\`record\` ↔ ISO-8601-JSON-Text.`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'sjav-l17',
        title: 'Funktionale Interfaces & Lambda-Ausdrücke (Predicate, Function, Consumer, ::)',
        goal: 'Verhalten kompakt als Lambda oder Methodenreferenz übergeben und die Standard-Interfaces aus java.util.function zielgerichtet einsetzen.',
        set: makeSet('sjav-l17-set', now, {
          kind: 'java',
          topic: 'Funktionale Interfaces, Lambdas & Methodenreferenzen',
          intro: 'Seit Java 8 ist Verhalten selbst ein Wert: Statt sperriger anonymer Klassen übergeben wir kurze Lambda-Ausdrücke und Methodenreferenzen.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Flexible Filter-Engine für den Produktkatalog',
            role: 'Java-Feature-Entwickler:in',
            setting: 'Das Marketing wünscht sich ständig neue Filterregeln („Preis unter 50 €“, „Name startet mit Bio“, „auf Lager“). Für jede Regel eine eigene Klasse zu schreiben bläht den Code enorm auf.',
            goal: 'Filter, Transformationen und Aktionen sauber über `Predicate`, `Function`, `Consumer` und Methodenreferenzen (`::`) zusammenstecken.',
          },
          glossary: [
            { term: '@FunctionalInterface', def: 'Interface mit genau einer abstrakten Methode (SAM = Single Abstract Method) als Zieltyp für Lambdas.' },
            { term: 'Predicate<T>', def: 'Prüft ein Element T und liefert true oder false über test(T).' },
            { term: 'Function<T, R>', def: 'Wandelt einen Wert vom Typ T in einen Wert vom Typ R um über apply(T).' },
            { term: 'Methodenreferenz (::)', def: 'Kurzschreibweise wie String::toUpperCase für Lambdas, die nur eine bestehende Methode aufrufen.' },
            { term: 'effectively final', def: 'Lokale Variable, die nach Initialisierung nicht mehr neu zugewiesen wird – Pflicht für Zugriff aus einem Lambda.' },
          ],
          hook: {
            title: 'Erst tippen: Warum meckert der Compiler bei count++ im Lambda?',
            text: 'Ein Entwickler möchte Wörter mit einer Länge > 3 zählen:\n```java\nint count = 0;\nwords.forEach(w -> { if (w.length() > 3) count++; });\n```\nWarum lehnt Java `count++` hier ab?',
            analogy: 'Ein Lambda bekommt nur eine fotografierte Kopie des Zettels `count`, nicht den Zettel selbst – auf dem Foto darfst du nichts durchstreichen.',
            check: {
              type: 'choice',
              q: 'Warum kompiliert `count++` innerhalb eines Lambda-Ausdrucks in Java nicht?',
              options: [
                'Lokale Variablen, die ein Lambda verwendet, müssen `final` oder `effectively final` sein',
                'Der Operator `++` existiert in Lambdas nicht',
                '`forEach` erlaubt keine `if`-Bedingungen',
              ],
              correct: 0,
              why: 'Java erlaubt Lambdas nur den lesenden Zugriff auf lokale Variablen, die nach ihrer Initialisierung nicht verändert werden (`effectively final`).',
            },
          },
          bites: [
            {
              title: 'Funktionale Interfaces (SAM) & Lambda-Syntax',
              text: 'Ein **Funktionales Interface** hat genau **eine abstrakte Methode** (engl. *Single Abstract Method*, kurz **SAM**). Mit der Annotation **`@FunctionalInterface`** stellt der Compiler sicher, dass niemand versehentlich eine zweite abstrakte Methode hinzufügt (`default`- und `static`-Methoden zählen nicht mit). Ein **Lambda-Ausdruck** implementiert genau diese Methode kompakt: `(a, b) -> a + b`. Bei genau einem Parameter dürfen die runden Klammern entfallen (`s -> s.length()`), und bei einem einzelnen Ausdruck entfallen auch geschweifte Klammern und `return`.',
              analogy: 'Statt ein ganzes Firmengebäude (anonyme Klasse) zu bauen, um einen einzigen Schalter zu drücken, drückst du per Lambda direkt den Schalter.',
              takeaway: 'Ein Lambda braucht immer ein `@FunctionalInterface` mit genau einer abstrakten Methode als Zieltyp.',
              check: {
                type: 'choice',
                q: 'Wann ist ein Java-Interface ein gültiges `@FunctionalInterface`?',
                options: [
                  'Wenn es genau eine abstrakte Methode besitzt (beliebig viele `default`-Methoden sind erlaubt)',
                  'Wenn es überhaupt keine Methoden besitzt',
                  'Wenn alle seine Methoden `static` sind',
                ],
                correct: 0,
                why: 'Genau eine abstrakte Methode (SAM) macht das Ziel eines Lambdas eindeutig; zusätzliche `default`-Hilfsmethoden sind ausdrücklich erlaubt.',
              },
            },
            {
              title: 'Die 4 Kern-Interfaces aus java.util.function',
              text: 'Im Paket `java.util.function` liefert Java vier Bausteine für fast jeden Anwendungsfall: (1) **`Predicate<T>`** mit `boolean test(T t)` für Ja/Nein-Prüfungen (`n -> n > 0`), (2) **`Function<T, R>`** mit `R apply(T t)` für Umwandlungen (`s -> s.length()`), (3) **`Consumer<T>`** mit `void accept(T t)` für Seiteneffekte wie Logging/Ausgabe (`s -> System.out.println(s)`) und (4) **`Supplier<T>`** mit `T get()` als parameterloser Wert-Lieferant (`() -> new ArrayList<>()`). Extra-Stärke: Du kannst sie verknüpfen – z. B. `Predicate.and(...)`, `Predicate.negate()` oder `Function.andThen(...)`!',
              analogy: '`Predicate` = Türsteher (rein/raus), `Function` = Übersetzer (A → B), `Consumer` = Drucker (verbraucht ohne Rückgabe), `Supplier` = Automat (gibt auf Knopfdruck etwas heraus).',
              takeaway: 'Merke das Quartett: `Predicate` (test), `Function` (apply), `Consumer` (accept), `Supplier` (get).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Standard-Interface aus `java.util.function` passt zu dem Lambda `s -> s.length()` (String rein, Integer raus)?',
                options: ['`Function<String, Integer>`', '`Predicate<String>`', '`Consumer<String>`'],
                correct: 0,
                why: '`Function<T, R>` bildet einen Eingabetyp `T` (`String`) auf einen Ergebnistyp `R` (`Integer`) ab.',
              },
            },
            {
              title: 'Methodenreferenzen (::) & effectively final',
              text: 'Ruft ein Lambda bloß genau eine existierende Methode mit denselben Parametern auf, ersetzt du es durch eine noch lesbarere **Methodenreferenz** mit **`::`**: `s -> s.toUpperCase()` wird zu **`String::toUpperCase`**, `x -> System.out.println(x)` wird zu **`System.out::println`**, und `() -> new ArrayList<>()` wird zu **`ArrayList::new`** (Konstruktorreferenz). Greift ein Lambda auf lokale Variablen der umgebenden Methode zu, müssen diese **effectively final** sein – also nach ihrer Zuweisung nie mehr neu zugewiesen werden. Für Zähler in parallelen oder funktionalen Abläufen nutzt man stattdessen Streams (`count()`) oder `AtomicInteger`.',
              analogy: '`String::toUpperCase` ist wie eine Visitenkarte: Statt „Nimm s und ruf darauf toUpperCase auf“ zeigst du einfach direkt mit dem Finger auf die Methode.',
              takeaway: 'Methodenreferenzen (`::`) machen Lambdas glasklar; lokale Variablen im Lambda dürfen nicht neu zugewiesen werden.',
              pitfall: 'Eine `final List<String> list` darf im Lambda zwar nicht neu zugewiesen werden (`list = ...`), ihr Inhalt ist aber technisch noch mutierbar – vermeide solche Seiteneffekte in Streams!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die Methodenreferenz `String::toUpperCase` ist eine kürzere Schreibweise für das Lambda `s -> s.toUpperCase()`.',
                answer: true,
                why: 'Genau! Immer wenn ein Lambda seine Parameter nur unverändert an eine Methode weiterreicht, passt die `::`-Notation.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier Standard-Funktionsinterfaces in java.util.function.',
              diagram: {
                type: 'table',
                title: 'Das Functional-Interface-Quartett',
                headers: ['Interface', 'Methode', 'Signatur', 'Beispiel-Lambda'],
                rows: [
                  ['Predicate<T>', 'test(t)', 'T -> boolean', 'x -> x > 10'],
                  ['Function<T,R>', 'apply(t)', 'T -> R', 's -> s.length()'],
                  ['Consumer<T>', 'accept(t)', 'T -> void', 'System.out::println'],
                  ['Supplier<T>', 'get()', '() -> T', 'ArrayList::new'],
                ],
              },
            },
            {
              caption: 'Von der anonymen Klasse über Lambda bis zur Methodenreferenz.',
              diagram: {
                type: 'compare',
                title: 'Evolution der Schreibweise in Java',
                columns: [
                  {
                    title: 'Lambda-Ausdruck',
                    items: [
                      's -> s.toUpperCase()',
                      'x -> System.out.println(x)',
                      '(a, b) -> Integer.compare(a, b)',
                      '() -> new ArrayList<>()',
                    ],
                  },
                  {
                    title: 'Methodenreferenz (::)',
                    items: [
                      'String::toUpperCase',
                      'System.out::println',
                      'Integer::compare',
                      'ArrayList::new',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Baue eine wiederverwendbare Methode `filterNames`, die Namen anhand eines beliebigen `Predicate<String>` filtert und per `Function<String, String>` formatiert.',
            steps: [
              'Übernimm `List<String> names`, `Predicate<String> filter` und `Function<String, String> format` als Parameter.',
              'Prüfe in der Schleife jedes Element mit `if (filter.test(name))`.',
              'Wandle passende Namen mit `format.apply(name)` um und hänge das Ergebnis an `result` an.',
              'Aufruf später z. B. mit `filterNames(list, s -> s.length() > 3, String::toUpperCase)`.',
            ],
            code: 'class Solution {\n  static List<String> filterNames(List<String> names, Predicate<String> filter, Function<String, String> format) {\n    List<String> out = new ArrayList<>();\n    for (String n : names) {\n      if (filter.test(n)) out.add(format.apply(n));\n    }\n    return out;\n  }\n}',
            checkpoint: {
              afterStep: 1,
              question: 'Welche Methode rufen wir auf einem `Predicate<String>` auf, um die Bedingung zu testen?',
              options: ['`filter.test(n)`', '`filter.apply(n)`', '`filter.accept(n)`'],
              correct: 0,
              explain: '`Predicate` prüft über `test(T)`, `Function` transformiert über `apply(T)`, und `Consumer` verbraucht über `accept(T)`.',
            },
            whatIf: {
              question: 'Wie kombinierst du zwei Filter `Predicate<String> notEmpty` und `startsWithA` ohne eine neue Methode zu schreiben?',
              answer: 'Direkt über die Default-Methode `notEmpty.and(startsWithA)` – sie liefert ein neues kombiniertes `Predicate<String>`!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'java',
              afterBite: 1,
              level: 1,
              title: 'Filter & Transformation mit Predicate und Function',
              task: 'Schreibe `static List<Integer> filterAndMap(List<Integer> nums, Predicate<Integer> pred, Function<Integer, Integer> fn)`, die alle Zahlen sammelt, für die `pred.test(n)` wahr ist, und jede davon mit `fn.apply(n)` transformiert.',
              starter: 'class Solution {\n  static List<Integer> filterAndMap(List<Integer> nums, Predicate<Integer> pred, Function<Integer, Integer> fn) {\n    List<Integer> out = new ArrayList<>();\n    // Dein Code hier\n    return out;\n  }\n}\n',
              tests: [
                { call: 'Solution.filterAndMap(List.of(1, 2, 3, 4, 5), n -> n % 2 == 0, n -> n * 10)', expected: '[20, 40]' },
                { call: 'Solution.filterAndMap(List.of(-2, 3, -1, 5), n -> n > 0, n -> n + 1)', expected: '[4, 6]' },
                { call: 'Solution.filterAndMap(List.of(1, 3), n -> n > 10, n -> n * 2)', expected: '[]' },
              ],
              hints: ['Prüfe `if (pred.test(n))` und füge `fn.apply(n)` in `out` ein.'],
              solution: 'class Solution {\n  static List<Integer> filterAndMap(List<Integer> nums, Predicate<Integer> pred, Function<Integer, Integer> fn) {\n    List<Integer> out = new ArrayList<>();\n    for (Integer n : nums) {\n      if (pred.test(n)) {\n        out.add(fn.apply(n));\n      }\n    }\n    return out;\n  }\n}',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jeden Lambda-Ausdruck dem passenden Standard-Interface aus `java.util.function` zu.',
              groups: ['Predicate<T>', 'Function<T, R>', 'Consumer<T>', 'Supplier<T>'],
              items: [
                { text: 's -> s.startsWith("Java")', group: 0 },
                { text: 's -> s.length()', group: 1 },
                { text: 'msg -> System.out.println(msg)', group: 2 },
                { text: '() -> Math.random()', group: 3 },
                { text: 'n -> n >= 18', group: 0 },
                { text: 'n -> "Wert=" + n', group: 1 },
              ],
              hints: ['boolean zurück = Predicate; Wert umwandeln = Function; void = Consumer; kein Parameter = Supplier.'],
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Vervollständige diese Methodenreferenzen und die Verknüpfung zweier Predicates.',
              text: 'Function<String, String> upper = String{{1}}toUpperCase;\nPredicate<String> ok = nonEmpty.{{2}}(startsWithJ);',
              gaps: [['::'], ['and']],
              distractors: ['->', '&&'],
              hints: ['Methodenreferenzen nutzen den doppelten Doppelpunkt; zwei `Predicate`s kombiniert man mit `.and(...)`.'],
              explain: '`String::toUpperCase` verweist auf die Instanzmethode, und `nonEmpty.and(startsWithJ)` kombiniert zwei Prüfungen zu einem neuen `Predicate`.',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Warum lehnt der Java-Compiler diesen Code ab?',
              steps: [
                'List<String> namen = List.of("Ada", "Linus", "Grace");',
                'int treffer = 0;',
                'namen.forEach(n -> {',
                '  if (n.length() > 3) treffer++;',
                '});',
              ],
              errorIndex: 3,
              fixes: [
                '`treffer++` verändert eine lokale Variable im Lambda – lokale Variablen müssen dort `effectively final` sein (besser Stream `.filter(...).count()` nutzen!).',
                '`List.of(...)` unterstützt kein `forEach`.',
                '`n.length()` muss `n.size()` heißen.',
              ],
              correctFix: 0,
              hints: ['Welche Regel gilt für lokale Variablen wie `treffer`, wenn ein Lambda sie benutzt?'],
              explain: 'Lokale Variablen, auf die ein Lambda zugreift, dürfen nicht neu zugewiesen werden. Zum Zählen ist `namen.stream().filter(n -> n.length() > 3).count()` viel sauberer!',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zu Funktionalen Interfaces, Lambdas und Methodenreferenzen stimmen? (Wähle alle richtigen)',
              options: [
                'Ein `@FunctionalInterface` hat genau eine abstrakte Methode, darf aber zusätzliche `default`-Methoden besitzen.',
                '`ArrayList::new` ist eine gültige Konstruktorreferenz für `Supplier<List<String>>`.',
                '`Consumer<T>` liefert keinen Rückgabewert (`void accept(T t)`).',
                'Ein Lambda darf beliebige lokale `int`-Variablen der umschließenden Methode per `+=` verändern.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4 gegen die Regel `effectively final`!'],
              explain: 'SAM-Regel, Konstruktorreferenz und `Consumer` stimmen; lokale Variablen dürfen in Lambdas niemals mutiert werden.',
            },
          ],
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'sjav-l18',
        title: 'Stream-API meistern (filter, map, reduce, collect, groupingBy & Lazy Evaluation)',
        goal: 'Daten-Pipelines deklarativ mit Streams aufbauen, Lazy Evaluation verstehen und Ergebnisse mit reduce sowie Collectors.groupingBy aggregieren.',
        set: makeSet('sjav-l18-set', now, {
          kind: 'java',
          topic: 'Java Stream-API & Lazy Evaluation',
          intro: 'Statt verschachtelter `for`-Schleifen und temporärer Hilfslisten beschreibst du mit der **Stream-API** glasklar, *was* mit Daten passieren soll: filtern, umwandeln, gruppieren, aufsummieren.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Echtzeit-Reporting ohne Schleifen-Salat',
            role: 'Java-Data-Engineer',
            setting: 'Das monatliche Bestell-Reporting besteht aus 120 Zeilen verschachtelter Schleifen und temporärer `HashMap`s – kaum noch lesbar und voller Null-Checks.',
            goal: 'Die Auswertung in saubere, einmalig konsumierte Stream-Pipelines mit `filter`, `map`, `reduce` und `Collectors.groupingBy` umschreiben.',
          },
          glossary: [
            { term: 'Intermediate Operation', def: 'Gibt wieder einen Stream zurück (z. B. filter, map, sorted) und arbeitet lazy.' },
            { term: 'Terminal Operation', def: 'Löst die Ausführung der Pipeline aus und liefert das Endergebnis (z. B. toList, collect, reduce, count).' },
            { term: 'Lazy Evaluation', def: 'Zwischenschritte laufen erst, wenn eine Terminal-Operation startet – und stoppen bei Kurzschlüssen wie findFirst() sofort!' },
            { term: 'Collectors.groupingBy', def: 'Gruppiert Stream-Elemente anhand einer Klassifizierungsfunktion in eine Map<K, List<T>>.' },
          ],
          hook: {
            title: 'Erst tippen: Wie oft wird "map!" ausgegeben?',
            text: 'Schau dir diese Stream-Zeile genau an:\n```java\nList.of(1, 2, 3, 4).stream()\n  .map(x -> { System.out.println("map!"); return x * 2; });\n```\nWie oft erscheint `"map!"` in der Konsole?',
            analogy: 'Wie ein perfekt aufgebautes Fließband, bei dem niemand den Startknopf (Terminal-Operation) gedrückt hat – kein einziges Paket bewegt sich!',
            check: {
              type: 'choice',
              q: 'Wie oft wird `"map!"` ausgegeben, wenn keine Terminal-Operation am Ende steht?',
              options: ['0-mal! Streams arbeiten lazy und starten erst bei einer Terminal-Operation', '4-mal (einmal pro Zahl)', '1-mal'],
              correct: 0,
              why: 'Intermediate Operations wie `filter` und `map` merken sich nur den Plan – ohne Terminal-Operation (`toList`, `count`, `forEach`, …) passiert absolut nichts!',
            },
          },
          bites: [
            {
              title: 'Aufbau einer Stream-Pipeline: Source → Intermediate → Terminal',
              text: 'Ein Java **Stream** ist keine eigene Datenstruktur, sondern eine **Daten-Pipeline** über eine Quelle (z. B. `list.stream()` oder `Arrays.stream(arr)`). Er besteht immer aus drei Phasen: (1) **Source**, (2) null oder mehr **Intermediate Operations** wie **`filter(Predicate)`** (behält passende Elemente), **`map(Function)`** (wandelt jedes Element um), **`distinct()`** (entfernt Duplikate), **`sorted()`** oder **`flatMap(...)`** (flacht verschachtelte Listen ab), und (3) genau einer **Terminal Operation** wie **`toList()`** (seit Java 16!), **`collect(...)`**, **`count()`** oder **`findFirst()`**. Die Original-Collection bleibt dabei stets unverändert!',
              analogy: 'Wie eine Wasserleitung mit Filtern und Aufsätzen: Der Tank (Original-Liste) bleibt unangetastet; erst am Wasserhahn (Terminal-Op) fließt das aufbereitete Ergebnis heraus.',
              takeaway: 'Ein Stream verändert nie seine Quelle und braucht am Ende genau eine Terminal-Operation.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche dieser Stream-Methoden ist eine **Terminal Operation**, die die Pipeline wirklich ausführt?',
                options: ['`toList()` / `collect(...)`', '`filter(...)`', '`map(...)`'],
                correct: 0,
                why: '`filter` und `map` liefern selbst wieder einen `Stream` zurück (Intermediate); erst `toList()` / `collect(...)` schließt den Stream ab.',
              },
            },
            {
              title: 'Lazy Evaluation, vertikale Verarbeitung & Einmal-Verbrauch',
              text: 'Streams verarbeiten Elemente **lazy** und **vertikal** (Element für Element durch alle Stufen, nicht zuerst alle durch `filter` und dann alle durch `map`!). Das macht Kurzschluss-Operationen wie **`findFirst()`**, **`anyMatch(...)`** oder **`limit(3)`** blitzschnell: Sobald der erste Treffer gefunden ist, fasst der Stream die übrigen Millionen Elemente gar nicht mehr an! **Wichtige Regel:** Jeder Stream kann nur **ein einziges Mal** konsumiert werden. Rufst du auf derselben `Stream`-Variable eine zweite Terminal-Operation auf, wirft Java eine **`IllegalStateException`** (`stream has already been operated upon or closed`).',
              analogy: 'Wie ein Fahrschein, der beim Einsteigen entwertet wird – für die nächste Fahrt ziehst du einfach per `list.stream()` ein neues Ticket.',
              takeaway: 'Lazy + vertikal spart unnötige Arbeit bei `findFirst()`/`limit()`; ein Stream ist nach seiner Terminal-Op verbraucht.',
              pitfall: 'Speichere keinen `Stream<T>` als Feld oder wiederverwendbare Variable – speichere die `List<T>` und rufe bei Bedarf frisch `.stream()` auf!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Bei einem Stream über die Zahlen 1 bis 5 mit `.filter(x -> x > 2).findFirst()` prüft Java wegen Lazy Evaluation die Elemente `4` und `5` überhaupt nicht mehr.',
                answer: true,
                why: 'Genau! Sobald Element `3` durch `filter` passt und `findFirst()` erreicht, stoppt die Pipeline sofort!',
              },
            },
            {
              title: 'Reduzieren & Gruppieren: reduce, mapToInt & Collectors.groupingBy',
              text: 'Um alle Elemente zu einem einzigen Wert zu verdichten, nutzt du **`reduce(startwert, (acc, x) -> ...)`** – oder für Zahlen noch eleganter und ohne Boxing-Overhead die primitiven Streams **`mapToInt(...)`** / **`mapToDouble(...)`** mit `.sum()`, `.average()` oder `.max()`. Zum Sammeln und Gruppieren glänzt die Klasse `Collectors`: **`Collectors.joining(", ")`** klebt Strings sauber zusammen, und **`words.stream().collect(Collectors.groupingBy(k -> ...))`** gruppiert Elemente in einer einzigen Zeile in eine `Map<K, List<T>>` (oder mit nachgeschaltetem Downstream-Collector wie `Collectors.counting()` direkt in `Map<K, Long>`!).',
              analogy: '`groupingBy` ist wie ein automatischer Briefsortierer, der alle Rechnungen in einem Rutsch nach Monat in beschriftete Fächer verteilt.',
              takeaway: 'Für Summen `mapToInt(...).sum()`, für Strings `Collectors.joining(...)`, für Gruppierungen `Collectors.groupingBy(...)`.',
              check: {
                type: 'choice',
                q: 'Welchen Rückgabetyp liefert `words.stream().collect(Collectors.groupingBy(String::length))`?',
                options: ['`Map<Integer, List<String>>`', '`List<Integer>`', '`Set<String>`'],
                correct: 0,
                why: '`String::length` liefert den Schlüssel (`Integer`), und alle Wörter gleicher Länge landen als `List<String>` im zugehörigen Value.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau einer typischen Stream-Pipeline von der Quelle bis zur Terminal-Operation.',
              diagram: streamPipelineDiagram,
            },
            {
              caption: 'Intermediate Operations (lazy) vs. Terminal Operations (starten die Pipeline).',
              diagram: {
                type: 'compare',
                title: 'Intermediate vs. Terminal Operations',
                columns: [
                  {
                    title: 'Intermediate (lazy → Stream)',
                    items: [
                      'filter(Predicate) – aussortieren',
                      'map(Function) – umwandeln',
                      'flatMap(...) – verschachtelte Streams glätten',
                      'distinct(), sorted(), limit(n)',
                    ],
                  },
                  {
                    title: 'Terminal (startet & schließt)',
                    items: [
                      'toList() / collect(Collectors...)',
                      'reduce(id, op) / sum() / count()',
                      'findFirst() / anyMatch() / allMatch()',
                      'forEach(Consumer) – Seiteneffekt',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Gegeben ist eine Liste von Preisen in Cent. Berechne die Gesamtsumme aller Preise ab `1000` Cent nach `10 %` Rabatt (abgerundet mit `p * 9 / 10`).',
            steps: [
              'Starte den Stream mit `prices.stream()`.',
              'Filtere relevante Preise mit `.filter(p -> p >= 1000)`.',
              'Wechsle mit `.mapToInt(p -> p * 9 / 10)` in einen primitiven `IntStream` ohne Autoboxing.',
              'Schließe die Pipeline mit der Terminal-Operation `.sum()` ab.',
            ],
            code: 'class Solution {\n  static int discountedSum(List<Integer> prices) {\n    return prices.stream()\n      .filter(p -> p >= 1000)\n      .mapToInt(p -> p * 9 / 10)\n      .sum();\n  }\n}',
            checkpoint: {
              afterStep: 2,
              question: 'Warum ist `.mapToInt(...).sum()` hier besser als `.map(...).reduce(0, Integer::sum)`?',
              options: [
                '`IntStream` rechnet direkt mit primitiven `int`-Werten ohne wiederholtes Autoboxing und bietet `.sum()` direkt an',
                '`reduce` funktioniert in Java nicht mit `Integer`',
                '`mapToInt` sortiert die Zahlen automatisch',
              ],
              correct: 0,
              explain: 'Primitive Streams (`IntStream`, `LongStream`, `DoubleStream`) vermeiden unnötige `Integer`-Objekterzeugung und bieten bequeme Methoden wie `sum()` und `average()`.',
            },
            whatIf: {
              question: 'Was passiert, wenn `prices` eine leere Liste `List.of()` ist?',
              answer: '`.sum()` auf einem leeren `IntStream` liefert sauber `0` – ganz ohne Sonderfall-`if` oder `NullPointerException`!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'java',
              afterBite: 0,
              level: 1,
              title: 'Gerade Zahlen quadrieren und summieren',
              task: 'Schreibe `static int sumEvenSquares(List<Integer> nums)` mithilfe der Stream-API: Filtere alle geraden Zahlen (`n % 2 == 0`), quadriere sie (`n * n`) und gib ihre Summe zurück.',
              starter: 'class Solution {\n  static int sumEvenSquares(List<Integer> nums) {\n    return nums.stream()\n      // filter, mapToInt, sum\n      .mapToInt(n -> 0)\n      .sum();\n  }\n}\n',
              tests: [
                { call: 'Solution.sumEvenSquares(List.of(1, 2, 3, 4, 5))', expected: '20' },
                { call: 'Solution.sumEvenSquares(List.of(1, 3, 5))', expected: '0' },
                { call: 'Solution.sumEvenSquares(List.of(-2, 6))', expected: '40' },
              ],
              hints: ['Nutze `.filter(n -> n % 2 == 0).mapToInt(n -> n * n).sum()`.'],
              solution: 'class Solution {\n  static int sumEvenSquares(List<Integer> nums) {\n    return nums.stream()\n      .filter(n -> n % 2 == 0)\n      .mapToInt(n -> n * n)\n      .sum();\n  }\n}',
            },
            {
              type: 'code',
              lang: 'java',
              afterBite: 2,
              level: 2,
              title: 'Wörter per Collectors.groupingBy nach Länge gruppieren',
              task: 'Schreibe `static Map<Integer, List<String>> groupByLength(List<String> words)`, die alle Wörter per `Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList())` nach ihrer Länge in eine sortierte `TreeMap` gruppiert.',
              starter: 'class Solution {\n  static Map<Integer, List<String>> groupByLength(List<String> words) {\n    // Nutze words.stream().collect(Collectors.groupingBy(...))\n    return new TreeMap<>();\n  }\n}\n',
              tests: [
                { call: 'Solution.groupByLength(List.of("hi", "java", "go", "code"))', expected: '{2=[hi, go], 4=[java, code]}' },
                { call: 'Solution.groupByLength(List.of("a", "ccc", "bb"))', expected: '{1=[a], 2=[bb], 3=[ccc]}' },
                { call: 'Solution.groupByLength(List.of())', expected: '{}' },
              ],
              hints: ['Die 3-Argument-Variante `Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList())` garantiert die sortierte `TreeMap`!'],
              solution: 'class Solution {\n  static Map<Integer, List<String>> groupByLength(List<String> words) {\n    return words.stream()\n      .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));\n  }\n}',
            },
            makeLabelTask(
              'Beschrifte die fünf Stationen der Java Stream-Pipeline in der Grafik.',
              streamPipelineDiagram,
              [0, 1, 2, 3, 4],
              ['Beginne bei der Datenquelle, gefolgt von den lazy Zwischenschritten bis zur abschließenden Terminal-Operation.'],
              'Jede Stream-Pipeline fließt von der Quelle (`list.stream()`) über Zwischenschritte (`filter`, `map`, `sorted`) zur Terminal-Operation (`collect`/`toList`).',
            ),
            {
              type: 'trace',
              afterBite: 1,
              level: 2,
              prompt: 'Verfolge die **vertikale Lazy Evaluation** dieser Stream-Pipeline bei `findFirst()` Schritt für Schritt!',
              lang: 'java',
              code: 'List<Integer> xs = List.of(1, 2, 3, 4);\nint res = xs.stream()\n  .filter(x -> x % 2 == 0)\n  .map(x -> x * 10)\n  .findFirst()\n  .orElse(-1);',
              steps: [
                { line: 2, vars: { current: 1, checks: 0 }, note: 'Terminal-Op findFirst() startet den Stream – Element 1 tritt ein.' },
                { line: 3, vars: { current: 1, checks: 1 }, note: 'filter(1): 1 % 2 == 0 ist false → Element 1 wird verworfen (map läuft nicht!).' },
                { line: 3, vars: { current: 2, checks: 2 }, note: 'filter(2): 2 % 2 == 0 ist true → Element 2 wandert sofort weiter zu map!' },
                { line: 4, vars: { current: 20, checks: 2 }, note: 'map(2): 2 * 10 = 20.' },
                { line: 5, vars: { res: 20, checks: 2 }, note: 'findFirst() hat den ersten Treffer (20) – Elemente 3 und 4 werden NICHT mehr geprüft!' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'nextLine', expected: '4', options: ['3', '4', '5'] },
                { stepIndex: 4, ask: 'varValue', varName: 'checks', expected: '2', options: ['2', '3', '4'] },
              ],
              hints: ['Wegen vertikaler Lazy Evaluation wandert Element 2 direkt zu `map` und `findFirst()`, bevor Element 3 überhaupt angefasst wird!'],
              explain: 'Nur 2 Filter-Prüfungen sind nötig: Nach dem Treffer `2 → 20` stoppt `findFirst()` sofort; `3` und `4` werden nie ausgewertet.',
            },
            {
              type: 'spotError',
              level: 3,
              prompt: 'Boss-Check: Warum stürzt dieser scheinbar harmlose Stream-Code zur Laufzeit mit `IllegalStateException` ab?',
              steps: [
                'Stream<String> st = List.of("Ada", "Alan", "Grace").stream().filter(s -> s.startsWith("A"));',
                'long anzahl = st.count();',
                'List<String> namen = st.toList();',
                'System.out.println(anzahl + ": " + namen);',
              ],
              errorIndex: 2,
              fixes: [
                'Ein Stream darf nur einmal konsumiert werden – nach `st.count()` ist `st` geschlossen; erst `toList()` aufrufen und `namen.size()` nutzen oder einen neuen Stream öffnen!',
                '`filter` darf nicht vor `count()` stehen.',
                '`List.of(...)` unterstützt kein `.stream()`.',
              ],
              correctFix: 0,
              hints: ['Was passiert mit dem Stream `st` nach der ersten Terminal-Operation `st.count()`?'],
              explain: 'Nach `st.count()` ist `st` verbraucht und geschlossen. Jede weitere Operation auf demselben Stream wirft `IllegalStateException`.',
            },
          ],
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'sjav-l19',
        title: 'Optional<T>, record-Klassen, sealed-Hierarchien & Switch Pattern Matching',
        goal: 'Null-Pointer-Fallen mit Optional elegant lösen, Datenmodelle kompakt als Records & Sealed-Hierarchien modellieren und erschöpfendes Pattern Matching in Java 21 nutzen.',
        set: makeSet('sjav-l19-set', now, {
          kind: 'java',
          topic: 'Optional, Records, Sealed & Pattern Matching (Java 17/21)',
          intro: 'Modernes Java (17 und 21) hat den alten Boilerplate-Ruf abgeschüttelt: `Optional`, `record`, `sealed` und Pattern Matching im `switch` machen Domänenmodelle kurz, ausdrucksstark und extrem typsicher.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Modernisierung eines Legacy-Zahlungsmoduls auf Java 21',
            role: 'Java-21-Architekt:in',
            setting: 'Ein altes Zahlungsmodul hat 250 Zeilen Getter/Setter/equals-Boilerplate, wirft dauernd `NullPointerException`s und vergisst bei neuen Zahlungsarten regelmäßig einen `if/else`-Zweig.',
            goal: 'Das Datenmodell auf `Optional`, `record`, `sealed interface` und erschöpfendes `switch`-Pattern-Matching umbauen.',
          },
          glossary: [
            { term: 'Optional<T>', def: 'Container für „genau ein Wert oder leer“, der fehlende Rückgabewerte im Typ sichtbar macht.' },
            { term: 'record', def: 'Seit Java 16 kompakte, unveränderliche Datenklasse mit automatischem Konstruktor, Accessors, equals, hashCode und toString.' },
            { term: 'sealed interface', def: 'Seit Java 17 ein Interface, das per permits exakt festlegt, welche Typen es implementieren dürfen.' },
            { term: 'Pattern Matching (switch)', def: 'Java-21-Feature, das im switch direkt nach Typ entpackt (case Circle c -> ...) und Vollständigkeit prüft.' },
          ],
          hook: {
            title: 'Erst tippen: orElse(...) vs. orElseGet(...)',
            text: 'Angenommen `opt` ist **gefüllt** (`Optional.of("Berlin")`). Was passiert bei diesen beiden Zeilen?\n```java\nString a = opt.orElse(teureDbAbfrage());\nString b = opt.orElseGet(() -> teureDbAbfrage());\n```\nBei welcher Zeile läuft `teureDbAbfrage()` trotzdem ab?',
            analogy: '`orElse` kocht schon mal einen Ersatztopf Suppe, bevor überhaupt geschaut wird, ob noch Suppe da ist; `orElseGet` kocht erst, wenn der Teller wirklich leer ist!',
            check: {
              type: 'choice',
              q: 'Wann wird `teureDbAbfrage()` trotz gefülltem `Optional` trotzdem ausgeführt?',
              options: [
                'Bei `opt.orElse(teureDbAbfrage())` – weil Methodenargumente in Java immer sofort (eager) ausgewertet werden',
                'Bei `opt.orElseGet(() -> teureDbAbfrage())`',
                'Bei keinem von beiden',
              ],
              correct: 0,
              why: '`orElse(x)` wertet das Argument `x` immer sofort aus! Erst `orElseGet(Supplier)` ruft die Berechnung lazy nur bei leerem `Optional` auf.',
            },
          },
          bites: [
            {
              title: 'Optional<T> meistern: deklarativ statt null-Pyramiden',
              text: '**`Optional<T>`** drückt im Rückgabetyp explizit aus: *„Hier kann ein Wert fehlen!“* Erzeuge es mit **`Optional.ofNullable(raw)`** (oder `Optional.empty()`). Statt `if (opt.isPresent()) opt.get()` zu schreiben (genauso fehleranfällig wie `null`!), verkettest du sauber: **`opt.map(String::trim).filter(s -> !s.isEmpty()).orElse("Unbekannt")`**. Für aufwendige Standardwerte oder Seiteneffekte nimm immer **`orElseGet(() -> ...)`** (lazy!) oder **`orElseThrow(...)`**. Faustregel: `Optional` gehört in **Methoden-Rückgabewerte**, nicht in Klassenfelder oder Methodenparameter!',
              analogy: 'Ein `Optional` ist wie eine durchsichtige Geschenkbox mit klarer Beschriftung „kann leer sein“ – du darfst nicht blind hineingreifen (`get()`), sondern nutzt sichere Klappen (`map`, `orElseGet`).',
              takeaway: 'Nie blind `opt.get()` aufrufen; bei teuren Fallbacks immer `orElseGet(Supplier)` statt `orElse(...)`!',
              pitfall: '`Optional.of(null)` wirft sofort eine `NullPointerException`! Wenn ein Wert `null` sein kann, immer `Optional.ofNullable(x)` verwenden.',
              check: {
                type: 'choice',
                q: 'Wie wandelst du einen potenziell `null`-haltigen Wert `raw` sicher in ein `Optional<String>` um?',
                options: ['`Optional.ofNullable(raw)`', '`Optional.of(raw)`', '`new Optional<>(raw)`'],
                correct: 0,
                why: '`Optional.ofNullable(raw)` liefert `Optional.empty()` bei `null`; `Optional.of(null)` stürzt dagegen sofort ab.',
              },
            },
            {
              title: 'record-Klassen (Java 16+): Daten ohne Boilerplate',
              text: 'Ein **`record`** wie **`record Punkt(int x, int y) {}`** ersetzt 50 Zeilen Standard-Java in einer einzigen Zeile! Der Compiler generiert automatisch: private `final`-Felder, kanonischen Konstruktor, Accessor-Methoden ohne `get`-Präfix (`p.x()` statt `p.getX()`, `p.y()`), sowie korrektes **`equals()`**, **`hashCode()`** und **`toString()`**! Perfekt auch als `HashMap`-Schlüssel! Willst du Eingaben beim Erstellen prüfen, schreibst du einen **Compact Constructor** ohne Parameterliste: `record Kunde(String name, int alter) { Kunde { if (alter < 0) throw new IllegalArgumentException(); } }`.',
              analogy: 'Ein `record` ist wie ein amtlich gestempelter Datensatz: einmal sauber ausgefüllt, unveränderlich, eindeutig vergleichbar und direkt lesbar.',
              takeaway: '`record` = unveränderlicher Datenträger mit automatischem `equals`/`hashCode`/`toString` und Accessors `obj.feld()`.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Bei `record Punkt(int x, int y) {}` heißt die automatisch generierte Zugriffsmethode `p.x()` (und nicht `p.getX()`).',
                answer: true,
                why: 'Genau! Records verwenden den Feldnamen direkt als Methodenname (`p.x()`, `p.y()`) und liefern automatisch `equals`, `hashCode` und `toString`.',
              },
            },
            {
              title: 'sealed-Hierarchien (Java 17) & Switch Pattern Matching (Java 21)',
              text: 'Mit **`sealed interface Zahlung permits Karte, Ueberweisung, Gutschein {}`** legst du exakt fest, welche Klassen das Interface überhaupt implementieren dürfen (alle erlaubten Untertypen müssen `final`, `sealed` oder `non-sealed` sein – `record`s sind automatisch `final`!). Kombiniert mit **Pattern Matching im `switch` (Java 21)** ergibt das eine Superkraft: Im `switch`-Ausdruck schreibst du `case Karte k -> ...`, sogar mit Guard-Bedingungen (`case Karte k when k.limit() > 500 -> ...`). Und weil der Compiler dank `sealed` **alle** erlaubten Typen kennt, prüft er **Vollständigkeit (Exhaustiveness)** ohne `default`: Fügst du später einen vierten Zahlungstyp hinzu, zeigt der Compiler sofort jede vergessene `switch`-Stelle an!',
              analogy: 'Eine `sealed`-Hierarchie ist wie ein Kartenspiel mit genau 4 festgelegten Farben – vergisst du beim Auswerten eine Farbe, warnt dich der Compiler sofort!',
              takeaway: '`sealed` + `record` + Java-21-`switch` = algebraische Datentypen mit compilergeprüfter Vollständigkeit!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum braucht ein `switch`-Ausdruck über ein `sealed interface` keinen `default`-Zweig, wenn alle `permits`-Typen abgedeckt sind?',
                options: [
                  'Weil der Compiler alle erlaubten Untertypen kennt und die Vollständigkeit statisch garantiert',
                  'Weil `switch` in Java 21 `default` verbietet',
                  'Weil `sealed`-Interfaces nur genau einen Untertyp erlauben',
                ],
                correct: 0,
                why: 'Dank `permits` ist die Menge der Untertypen abgeschlossen – das ist der große Sicherheitsgewinn gegenüber offenen Klassenhierarchien!',
              },
            },
          ],
          figures: [
            {
              caption: 'Klassische POJO-Klasse im Vergleich zu einem modernen Java-Record.',
              diagram: {
                type: 'compare',
                title: 'Klassische Klasse vs. Java record',
                columns: [
                  {
                    title: 'Klassische Datenklasse',
                    items: [
                      '50+ Zeilen Boilerplate-Code',
                      'equals() & hashCode() leicht vergessen',
                      'Getter oft getName(), getAge()',
                      'Veränderbar, wenn nicht strikt final',
                    ],
                  },
                  {
                    title: 'Java record (ab Java 16)',
                    items: [
                      '1 Zeile: record User(String name, int age) {}',
                      'equals, hashCode, toString automatisch',
                      'Accessors direkt: u.name(), u.age()',
                      'Immer final & flach unveränderlich',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Geschlossene (sealed) Domänen-Hierarchie mit record-Implementierungen.',
              diagram: {
                type: 'hierarchy',
                title: 'sealed interface Zahlung',
                root: 'sealed interface Zahlung',
                children: [
                  { label: 'record Karte(String iban, int cent)' },
                  { label: 'record Ueberweisung(String ref, int cent)' },
                  { label: 'record Gutschein(String code)' },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne mit einer `sealed`-Hierarchie aus `record`-Formen und einem Java-21-`switch`-Ausdruck die Fläche für `Kreis` und `Rechteck`.',
            steps: [
              'Deklariere `sealed interface Form permits Kreis, Rechteck {}`.',
              'Definiere `record Kreis(int r) implements Form {}` und `record Rechteck(int w, int h) implements Form {}`.',
              'Schreibe einen `switch`-Ausdruck mit Typ-Patterns: `case Kreis k -> ...` und `case Rechteck r -> ...`.',
              'Kein `default`-Zweig nötig – der Compiler garantiert, dass kein `Form`-Untertyp vergessen wurde!',
            ],
            code: 'sealed interface Form permits Kreis, Rechteck {}\nrecord Kreis(int r) implements Form {}\nrecord Rechteck(int w, int h) implements Form {}\n\nclass Solution {\n  static String describe(Form f) {\n    return switch (f) {\n      case Kreis k -> "Kreis r=" + k.r();\n      case Rechteck r -> "Rechteck " + r.w() + "x" + r.h();\n    };\n  }\n}',
            checkpoint: {
              afterStep: 2,
              question: 'Was geschieht beim Kompilieren, wenn später `record Dreieck(...) implements Form` zu `permits` hinzugefügt wird, aber im `switch` fehlt?',
              options: [
                'Der Compiler meldet sofort einen Fehler, weil der `switch`-Ausdruck nicht mehr alle erlaubten Fälle abdeckt',
                'Das Programm kompiliert normal und gibt für `Dreieck` stillschweigend `null` zurück',
                '`Dreieck` wird automatisch als `Rechteck` behandelt',
              ],
              correct: 0,
              explain: 'Genau deshalb lässt man bei `sealed`-`switch`-Ausdrücken `default` bewusst weg: Neue Fachfälle können nirgends unbemerkt vergessen werden!',
            },
            whatIf: {
              question: 'Wie fügst du einen Sonderfall nur für Quadrate (`r.w() == r.h()`) direkt im `switch` hinzu?',
              answer: 'Mit einem Java-21-Guard vor dem allgemeinen `Rechteck`-Zweig: `case Rechteck r when r.w() == r.h() -> "Quadrat " + r.w();`!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'java',
              afterBite: 0,
              level: 1,
              title: 'Sichere Normalisierung mit Optional<String>',
              task: 'Schreibe `static String displayCity(String rawCity)` mit `Optional.ofNullable(rawCity)`: Trimme den Text (`.map(String::trim)`), filtere leere Strings heraus (`.filter(s -> !s.isEmpty())`), wandle in Großbuchstaben (`.map(String::toUpperCase)`) und gib sonst `"UNBEKANNT"` zurück.',
              starter: 'class Solution {\n  static String displayCity(String rawCity) {\n    return Optional.ofNullable(rawCity)\n      // map, filter, map, orElse\n      .orElse("UNBEKANNT");\n  }\n}\n',
              tests: [
                { call: 'Solution.displayCity("  zuerich ")', expected: 'ZUERICH' },
                { call: 'Solution.displayCity("   ")', expected: 'UNBEKANNT' },
                { call: 'Solution.displayCity(null)', expected: 'UNBEKANNT' },
              ],
              hints: ['Verkette `.map(String::trim).filter(s -> !s.isEmpty()).map(String::toUpperCase).orElse("UNBEKANNT")`.'],
              solution: 'class Solution {\n  static String displayCity(String rawCity) {\n    return Optional.ofNullable(rawCity)\n      .map(String::trim)\n      .filter(s -> !s.isEmpty())\n      .map(String::toUpperCase)\n      .orElse("UNBEKANNT");\n  }\n}',
            },
            {
              type: 'code',
              lang: 'java',
              afterBite: 2,
              level: 2,
              title: 'Java 21: sealed interface, record & switch Pattern Matching',
              task: 'Nutze die vorgegebene `sealed`-Hierarchie `Result` (`Ok` / `Err`) in `Solution.format(String status, int code)`: Wenn `status.equals("OK")`, erzeuge `new Ok(code)`, sonst `new Err(status)` und werte das `Result` mit einem Java-21-`switch`-Ausdruck aus (`Ok` → `"OK:" + o.value()`, `Err` → `"ERR:" + e.msg()`).',
              starter: 'class Solution {\n  sealed interface Result permits Ok, Err {}\n  record Ok(int value) implements Result {}\n  record Err(String msg) implements Result {}\n\n  static String format(String status, int code) {\n    Result r = "OK".equals(status) ? new Ok(code) : new Err(status);\n    // Werte r per Java-21 switch Pattern Matching aus\n    return "";\n  }\n}\n',
              tests: [
                { call: 'Solution.format("OK", 200)', expected: 'OK:200' },
                { call: 'Solution.format("TIMEOUT", 504)', expected: 'ERR:TIMEOUT' },
              ],
              hints: ['Schreibe `return switch (r) { case Ok o -> "OK:" + o.value(); case Err e -> "ERR:" + e.msg(); };`.'],
              solution: 'class Solution {\n  sealed interface Result permits Ok, Err {}\n  record Ok(int value) implements Result {}\n  record Err(String msg) implements Result {}\n\n  static String format(String status, int code) {\n    Result r = "OK".equals(status) ? new Ok(code) : new Err(status);\n    return switch (r) {\n      case Ok o -> "OK:" + o.value();\n      case Err e -> "ERR:" + e.msg();\n    };\n  }\n}',
            },
            {
              type: 'cloze',
              afterBite: 2,
              level: 2,
              prompt: 'Ergänze die Java-17/21-Schlüsselwörter für diese `sealed`-Hierarchie mit `record` und Guard im `switch`.',
              text: '{{1}} interface Event {{2}} Login, Logout {}\n{{3}} Login(String user) implements Event {}\nrecord Logout(String user) implements Event {}\n// Guard im switch: case Login l {{4}} l.user().equals("admin") -> "Admin!";',
              gaps: [['sealed'], ['permits'], ['record'], ['when']],
              distractors: ['final', 'extends', 'class', 'if'],
              hints: ['`sealed` schließt das Interface, `permits` nennt die Untertypen, `record` baut den Datenträger, `when` leitet den Switch-Guard ein.'],
              explain: '`sealed interface ... permits ...`, `record` und der Guard `when` im `switch` bilden das Herzstück von modernem Java 17/21.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Obwohl der Nutzer fast immer im Cache gefunden wird, feuert dieser Code bei JEDEM Aufruf eine langsame Datenbankabfrage. Welche Zeile ist schuld?',
              steps: [
                'Optional<String> cached = cache.findUser(id);',
                'String name = cached.orElse(db.loadUserSlowly(id));',
                'return name.toUpperCase();',
              ],
              errorIndex: 1,
              fixes: [
                '`orElse(...)` wertet `db.loadUserSlowly(id)` immer sofort aus – nutze `cached.orElseGet(() -> db.loadUserSlowly(id))`, damit die DB nur bei leerem Cache gefragt wird!',
                '`Optional.findUser` darf keinen `String` enthalten.',
                '`name.toUpperCase()` löst die Datenbankabfrage aus.',
              ],
              correctFix: 0,
              hints: ['Unterscheide `orElse(wert)` (eager) von `orElseGet(supplier)` (lazy)!'],
              explain: 'Bei `orElse(db.loadUserSlowly(id))` wird die DB-Methode vor dem Aufruf von `orElse` ausgewertet – auch wenn der Cache einen Treffer hatte.',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zu `Optional`, `record`, `sealed` und Pattern Matching stimmen? (Wähle alle richtigen)',
              options: [
                'Ein `record` generiert automatisch `equals()`, `hashCode()`, `toString()` und Accessor-Methoden.',
                '`Optional.ofNullable(x)` wirft bei `x == null` keine Exception, sondern liefert `Optional.empty()`.',
                'Ein erschöpfender `switch`-Ausdruck über ein `sealed interface` entdeckt vergessene Untertypen schon zur Compile-Zeit.',
                'Ein `record` kann jederzeit weitere Unterklassen über `extends` zulassen.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Records sind implizit `final`!'],
              explain: '`record`-Klassen sind implizit `final` und können nicht vererbt werden (dürfen aber Interfaces wie `sealed interface` implementieren!).',
            },
          ],
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'sjav-l20',
        title: 'Dateien (NIO Path/Files), java.time (LocalDate, Instant, Duration) & JSON-Konzepte',
        goal: 'Dateien modern und plattformunabhängig mit java.nio.file verarbeiten, zeitzonensicher mit java.time rechnen und JSON-Serialisierung mit Records verstehen.',
        set: makeSet('sjav-l20-set', now, {
          kind: 'java',
          topic: 'NIO Path/Files, java.time & JSON-Konzepte',
          intro: 'Echte Java-Anwendungen lesen Dateien, rechnen mit Terminen über Zeitzonen hinweg und tauschen Daten als JSON über APIs aus – genau dafür bietet modernes Java erstklassige Standard-APIs.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Abo-Fristen, Log-Import & JSON-Export',
            role: 'Fullstack-Java-Entwickler:in',
            setting: 'Ein Service nutzt noch das fehleranfällige alte `java.util.Date`, klebt Dateipfade per `+ "\\\\"` zusammen und verliert beim JSON-Export Zeitzonen-Informationen.',
            goal: 'Auf `Path`/`Files`, unveränderliche `java.time`-Typen und sauberes ISO-8601-JSON-Mapping umsteigen.',
          },
          glossary: [
            { term: 'Path / Files (NIO.2)', def: 'Moderne Datei-API in java.nio.file mit Path.of(...), Files.readString(...), Files.writeString(...) und Files.lines(...).' },
            { term: 'LocalDate', def: 'Kalenderdatum ohne Uhrzeit und Zeitzone (z. B. 2026-05-12) – unveränderlich (immutable).' },
            { term: 'Instant', def: 'Exakter maschineller Zeitstempel auf der UTC-Zeitachse (ideal für Logs, Datenbanken & APIs).' },
            { term: 'Duration vs. Period', def: 'Duration misst exakte Zeitspannen (Stunden, Sekunden, Nanosekunden); Period misst Kalenderabstände (Jahre, Monate, Tage).' },
            { term: 'ISO-8601', def: 'Internationaler Standard für Datums- und Zeit-Strings (z. B. 2026-05-12T14:30:00Z), Standard in JSON-APIs.' },
          ],
          hook: {
            title: 'Erst tippen: Warum bleibt d in java.time unverändert?',
            text: 'Ein Entwickler möchte 7 Tage auf ein Datum addieren:\n```java\nLocalDate d = LocalDate.of(2026, 3, 1);\nd.plusDays(7);\nSystem.out.println(d);\n```\nWelches Datum erscheint auf dem Bildschirm?',
            analogy: 'Wie bei `String`: `"java".toUpperCase()` verändert nicht das Original, sondern liefert ein neues Objekt – wenn du es nicht speicherst, geht es verloren!',
            check: {
              type: 'choice',
              q: 'Was gibt `System.out.println(d)` aus, nachdem `d.plusDays(7);` ohne Zuweisung aufgerufen wurde?',
              options: [
                '`2026-03-01` – weil `LocalDate` unveränderlich (immutable) ist und das neue Datum zurückgibt',
                '`2026-03-08`',
                'Compilerfehler',
              ],
              correct: 0,
              why: 'Alle `java.time`-Typen sind unveränderlich! Korrekt ist `d = d.plusDays(7);` – das schützt vor heimlichen Seiteneffekten und macht sie automatisch thread-sicher.',
            },
          },
          bites: [
            {
              title: 'Dateien modern lesen & schreiben mit NIO Path & Files',
              text: 'Vergiss die alte `java.io.File`-Klasse mit ihren kryptischen Rückgabewerten! Seit Java 7/11 nutzt man **`java.nio.file.Path`** und **`Files`**: Ein plattformunabhängiger Pfad entsteht über **`Path.of("logs", "app.log")`** (kein manuelles `/` oder `\\`!). Kleine Konfigurations- oder JSON-Dateien liest und schreibst du in einem Einzeiler mit **`Files.readString(path)`** und **`Files.writeString(path, content)`** (standardmäßig UTF-8!). Für große Log-Dateien (Gigabytes!) lädt man niemals alles in den RAM, sondern streamt zeilenweise per **`try (Stream<String> lines = Files.lines(path))`** – zwingend in `try-with-resources`, damit das Betriebssystem-Datei-Handle per `close()` wieder freigegeben wird!',
              analogy: '`Files.readString` lädt ein Taschenbuch komplett auf den Schreibtisch; `Files.lines` blättert ein 10.000-Seiten-Lexikon Zeile für Zeile durch, ohne dass der Tisch zusammenbricht.',
              takeaway: '`Path.of(...)` für Pfade, `Files.readString`/`writeString` für kleine Dateien, `try (var lines = Files.lines(p))` für große Dateien.',
              pitfall: 'Wer `Files.lines(path)` ohne `try-with-resources` aufruft, erzeugt ein File-Descriptor-Leak – auf Servern irgendwann „Too many open files“!',
              check: {
                type: 'choice',
                q: 'Warum muss `Files.lines(path)` immer innerhalb von `try-with-resources` verwendet werden?',
                options: [
                  'Weil der zurückgegebene `Stream<String>` ein offenes Betriebssystem-Datei-Handle hält, das per `close()` freigegeben werden muss',
                  'Weil `Files.lines` sonst nur die erste Zeile liest',
                  'Weil `Path.of` nur in `try`-Blöcken kompiliert',
                ],
                correct: 0,
                why: 'Im Gegensatz zu Collection-Streams hält `Files.lines` eine echte I/O-Ressource offen, die `try-with-resources` garantiert schließt.',
              },
            },
            {
              title: 'java.time: Der richtige Zeittyp für jeden Zweck',
              text: 'Das alte `java.util.Date` war veränderlich, zählte Monate ab 0 (Januar = 0!) und sorgte weltweit für Zeitzonen-Bugs. **`java.time`** (seit Java 8) ist komplett **unveränderlich (immutable)** und trennt Konzepte sauber: **`LocalDate`** für reine Kalenderdaten (Geburtstag, Rechnungsdatum), **`LocalDateTime`** für Datum+Uhrzeit ohne Zeitzone, **`ZonedDateTime`** für lokale Termine mit Zeitzone & Sommerzeit (z. B. `Europe/Zurich`), und **`Instant`** für exakte Maschinen-Zeitstempel in UTC (Server-Logs, Events). Für Abstände gilt: **`Duration`** misst exakte Zeit (`Duration.between(t1, t2)` in Stunden/Sekunden), **`Period`** misst Kalenderabstände (Jahre/Monate/Tage), und **`ChronoUnit.DAYS.between(d1, d2)`** zählt exakte Tage zwischen zwei `LocalDate`s.',
              analogy: '`LocalDate` ist das Blatt am Wandkalender („15. Mai“), `Instant` ist die Atomuhr in UTC, und `ZonedDateTime` weiß zusätzlich, in welcher Stadt du stehst.',
              takeaway: 'Alle `java.time`-Typen sind immutable! Nutze `Instant` für Server-Zeitstempel, `LocalDate` für reine Daten und `ZonedDateTime` für Nutzer-Termine.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher `java.time`-Typ eignet sich am besten für einen eindeutigen, zeitzonenunabhängigen Server-Zeitstempel in einer Datenbank?',
                options: ['`Instant` (UTC-Zeitpunkt)', '`LocalDate`', '`Period`'],
                correct: 0,
                why: '`Instant` speichert einen eindeutigen Punkt auf der UTC-Zeitachse – keine Sommerzeit-Sprünge, keine Mehrdeutigkeiten!',
              },
            },
            {
              title: 'JSON-Konzepte in Java: Serialisierung, DTO-Records & ISO-8601',
              text: 'Fast jede moderne REST-API spricht **JSON** (`{"id": 7, "name": "Ada", "createdAt": "2026-05-12T10:00:00Z"}`). In Java bildet man JSON-Daten idealerweise auf unveränderliche **`record`-DTOs** (*Data Transfer Objects*) ab. Eine Bibliothek wie **Jackson (`ObjectMapper`)** oder **Gson** übernimmt dann zwei Richtungen: **Serialisierung** (Java-Objekt → JSON-String via `writeValueAsString`) und **Deserialisierung** (JSON-String → typsicheres Java-Objekt via `readValue(json, UserDto.class)`). Goldene Praxisregel: Datums- und Zeitfelder in JSON immer als **ISO-8601**-Strings speichern (`2026-05-12` oder `2026-05-12T10:00:00Z`) – niemals als landesspezifische Strings wie `"03/04/2026"` (3. April oder 4. März?)!',
              analogy: 'JSON ist der genormte Frachtcontainer für den Netztransport; `ObjectMapper` ist der Kran, der deinen Java-`record` ein- und wieder auslädt.',
              takeaway: 'JSON ↔ Java-`record` per Serialisierung/Deserialisierung; Zeitwerte in APIs stets als ISO-8601 formatieren!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Unter **Deserialisierung** versteht man in Java die Umwandlung eines JSON-Strings in ein typsicheres Java-Objekt (z. B. einen `record`).',
                answer: true,
                why: 'Genau! Objekt → JSON ist Serialisierung; JSON → Objekt ist Deserialisierung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Entscheidungshilfe: Welcher java.time-Typ passt zu welchem Anwendungsfall?',
              diagram: {
                type: 'compare',
                title: 'java.time Typen im Überblick',
                columns: [
                  {
                    title: 'Zeitpunkte & Kalender',
                    items: [
                      'LocalDate: reines Datum (2026-05-12)',
                      'Instant: exakter UTC-Zeitstempel',
                      'ZonedDateTime: Datum+Zeit+Zeitzone',
                      'Alle unveränderlich (immutable)!',
                    ],
                  },
                  {
                    title: 'Zeitspannen & Abstände',
                    items: [
                      'Duration: Stunden, Minuten, Sekunden',
                      'Period: Jahre, Monate, Tage',
                      'ChronoUnit.DAYS.between(d1, d2)',
                      'Format: ISO-8601 Standard',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Typischer JSON-Roundtrip in einem modernen Java-Backend.',
              diagram: {
                type: 'flow',
                title: 'JSON Serialisierung & Deserialisierung',
                steps: [
                  'Java record DTO im Speicher',
                  'Serialisierung (z. B. Jackson)',
                  'JSON-Text mit ISO-8601 Daten',
                  'HTTP / Datei-Transport (UTF-8)',
                  'Deserialisierung zurück in record',
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne mit `java.time.LocalDate` das Ablaufdatum eines 30-Tage-Testabos ab Startdatum `(y, m, d)` als ISO-8601-String (z. B. `"2026-03-31"`).',
            steps: [
              'Erzeuge das Startdatum mit `java.time.LocalDate start = java.time.LocalDate.of(y, m, d);`.',
              'Addiere 30 Tage und **speichere den Rückgabewert**: `var end = start.plusDays(30);`.',
              'Wandle mit `end.toString()` um – `LocalDate.toString()` liefert automatisch exakt ISO-8601 (`YYYY-MM-DD`)!',
            ],
            code: 'class Solution {\n  static String trialEndIso(int y, int m, int d) {\n    java.time.LocalDate start = java.time.LocalDate.of(y, m, d);\n    return start.plusDays(30).toString();\n  }\n}',
            checkpoint: {
              afterStep: 1,
              question: 'Warum reicht `start.plusDays(30).toString()` für ein API-kompatibles ISO-8601-Datum?',
              options: [
                'Weil `LocalDate.toString()` von Haus aus exakt das ISO-8601-Format `YYYY-MM-DD` zurückgibt',
                'Weil `LocalDate` nur in der Schweiz funktioniert',
                'Weil `plusDays` das Datum automatisch in UTC umrechnet',
              ],
              correct: 0,
              explain: 'Alle `java.time`-Klassen parsen (`LocalDate.parse(...)`) und formatieren (`toString()`) standardmäßig nach ISO-8601!',
            },
            whatIf: {
              question: 'Was passiert bei `LocalDate.of(2024, 2, 28).plusDays(1)` (Schaltjahr 2024) vs. 2025?',
              answer: '`java.time` kennt alle Schaltjahre exakt: 2024 liefert `2024-02-29`, 2025 liefert `2025-03-01` – du musst nie wieder selbst mit 28/29/30/31 Tagen rechnen!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'java',
              afterBite: 1,
              level: 1,
              title: 'Tage zwischen zwei Daten mit java.time berechnen',
              task: 'Schreibe `static long daysBetween(int y1, int m1, int d1, int y2, int m2, int d2)` mithilfe von `java.time.LocalDate.of(...)` und `java.time.temporal.ChronoUnit.DAYS.between(start, end)`. (Hinweis: Schreibe die vollqualifizierten Namen direkt ohne `import`-Zeile!)',
              starter: 'class Solution {\n  static long daysBetween(int y1, int m1, int d1, int y2, int m2, int d2) {\n    // Nutze java.time.LocalDate.of(...) und java.time.temporal.ChronoUnit.DAYS.between(...)\n    return 0;\n  }\n}\n',
              tests: [
                { call: 'Solution.daysBetween(2024, 2, 28, 2024, 3, 1)', expected: '2' },
                { call: 'Solution.daysBetween(2025, 2, 28, 2025, 3, 1)', expected: '1' },
                { call: 'Solution.daysBetween(2026, 5, 1, 2026, 5, 15)', expected: '14' },
              ],
              hints: [
                'Erzeuge `var a = java.time.LocalDate.of(y1, m1, d1);` und `var b = java.time.LocalDate.of(y2, m2, d2);`.',
                'Gib `java.time.temporal.ChronoUnit.DAYS.between(a, b)` zurück.',
              ],
              solution: 'class Solution {\n  static long daysBetween(int y1, int m1, int d1, int y2, int m2, int d2) {\n    var a = java.time.LocalDate.of(y1, m1, d1);\n    var b = java.time.LocalDate.of(y2, m2, d2);\n    return java.time.temporal.ChronoUnit.DAYS.between(a, b);\n  }\n}',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jeden Anwendungsfall dem passenden `java.time`-Typ zu.',
              groups: ['LocalDate', 'Instant', 'ZonedDateTime', 'Duration'],
              items: [
                { text: 'Geburtstag eines Kunden speichern (ohne Uhrzeit)', group: 0 },
                { text: 'Eindeutiger Server-Zeitstempel eines Log-Eintrags in UTC', group: 1 },
                { text: 'Videokonferenz um 14:00 Uhr Europe/Berlin planen', group: 2 },
                { text: 'Antwortzeit eines HTTP-Requests (240 Millisekunden) messen', group: 3 },
                { text: 'Rechnungs-Fälligkeitsdatum (z. B. 2026-06-30)', group: 0 },
                { text: 'Timeout von 30 Sekunden für eine Datenbankabfrage konfigurieren', group: 3 },
              ],
              hints: ['Datum pur = LocalDate; UTC-Maschinenzeit = Instant; Kalendertermin mit Zeitzone = ZonedDateTime; exakte Zeitspanne = Duration.'],
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Die Mahnfrist soll 14 Tage nach Rechnungsdatum liegen, doch das Programm druckt immer noch das alte Rechnungsdatum. Wo steckt der Bug?',
              steps: [
                'LocalDate rechnung = LocalDate.of(2026, 4, 1);',
                'rechnung.plusDays(14);',
                'System.out.println("Fällig am: " + rechnung);',
              ],
              errorIndex: 1,
              fixes: [
                '`LocalDate` ist unveränderlich (immutable) – `plusDays(14)` liefert ein neues Objekt zurück, das zugewiesen werden muss: `LocalDate faellig = rechnung.plusDays(14);`.',
                '`LocalDate.of` zählt Monate ab 0, deshalb ist `4` falsch.',
                'Man darf `LocalDate` nicht mit `+` an einen `String` anhängen.',
              ],
              correctFix: 0,
              hints: ['Verändert `plusDays(14)` das bestehende Objekt `rechnung` oder erzeugt es ein neues?'],
              explain: 'Alle `java.time`-Objekte sind unveränderlich – der Rückgabewert von `plusDays(14)` darf niemals ignoriert werden!',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 2,
              level: 2,
              prompt: 'Code-Review: Markiere im folgenden Import-Skript (1) den unsicheren Windows-Pfad, (2) das fehlende `try-with-resources` bei `Files.lines` und (3) das veraltete Datums-API.',
              sourceTitle: 'LogExportService.java (Review)',
              markup: 'public void analyze() throws IOException {\n  Path p = Path.of([["data\\\\logs\\\\app.log"|badpath|Plattformabhängige Backslashes – besser Path.of("data", "logs", "app.log")!]]);\n  [[Stream<String> lines = Files.lines(p);|noclose|Files.lines öffnet ein Datei-Handle und gehört zwingend in try-with-resources!]]\n  long errs = lines.filter(l -> l.contains("ERROR")).count();\n  [[Date now = new Date();|olddate|Veraltetes, veränderliches java.util.Date – nutze Instant.now()!]]\n  System.out.println(now + ": " + errs);\n}',
              tags: [
                { id: 'badpath', label: 'Plattformabhängiger Pfad' },
                { id: 'noclose', label: 'Offenes Datei-Handle (try-with-resources fehlt)' },
                { id: 'olddate', label: 'Veraltete Date-API' },
              ],
              hints: [
                'Achte auf Backslashes im Pfad, auf `Files.lines(p)` ohne `try (...)` und auf `new Date()`.',
              ],
              explain: 'Modernes Java nutzt `Path.of("data", "logs", "app.log")`, `try (var lines = Files.lines(p))` und `Instant.now()` statt `new Date()`.',
            },
            {
              type: 'cloze',
              level: 3,
              prompt: 'Boss-Check: Ergänze modernes NIO-Lesen, `Duration`-Messung und das Standard-Datumsformat für JSON-APIs.',
              text: 'Path p = {{1}}.of("config", "app.json");\nString json = {{2}}.readString(p);\nDuration laufzeit = {{3}}.between(startInstant, endInstant);\n// Zeitstempel in JSON-APIs folgen dem Standard {{4}}.',
              gaps: [['Path'], ['Files'], ['Duration'], ['ISO-8601']],
              distractors: ['File', 'Period', 'UTF-16'],
              hints: ['Pfade entstehen mit `Path.of`, Dateien liest `Files.readString`, exakte Spannen zwischen zwei `Instant`s misst `Duration.between`.'],
              explain: '`Path.of`, `Files.readString`, `Duration.between` und `ISO-8601` sind die modernen Standards für Datei-I/O, Zeitmessung und JSON-Schnittstellen.',
            },
          ],
        }),
      },
    ],
    test: makeSet('sjav-st5-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 5: Lambdas, Streams, Optional, Records & java.time',
      intro: 'Zeige in 5 kompakten Aufgaben, dass du modernes Java 17/21 von Stream-Pipelines bis Records & Optional sicher beherrschst!',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'java',
          title: 'Stream-Pipeline: Lange Wörter sortiert verbinden',
          task: 'Schreibe `static String joinLongWords(List<String> words, int minLen)`: Filtere alle Wörter mit `length() >= minLen`, wandle sie in Großbuchstaben, entferne Duplikate (`distinct()`), sortiere alphabetisch (`sorted()`) und verbinde sie mit `", "` (`Collectors.joining(", ")`).',
          starter: 'class Solution {\n  static String joinLongWords(List<String> words, int minLen) {\n    return words.stream()\n      // filter, map, distinct, sorted, collect\n      .collect(Collectors.joining(", "));\n  }\n}\n',
          tests: [
            { call: 'Solution.joinLongWords(List.of("java", "hi", "stream", "java", "api"), 4)', expected: 'JAVA, STREAM' },
            { call: 'Solution.joinLongWords(List.of("a", "bc"), 4)', expected: '' },
          ],
          hints: ['Kette: `.filter(w -> w.length() >= minLen).map(String::toUpperCase).distinct().sorted().collect(Collectors.joining(", "))`.'],
          solution: 'class Solution {\n  static String joinLongWords(List<String> words, int minLen) {\n    return words.stream()\n      .filter(w -> w.length() >= minLen)\n      .map(String::toUpperCase)\n      .distinct()\n      .sorted()\n      .collect(Collectors.joining(", "));\n  }\n}',
        },
        {
          type: 'code',
          lang: 'java',
          title: 'Record + Optional: Gesamtpreis oder 0',
          task: 'Nutze `record Item(String name, int cents)` in `Solution.itemPriceOrZero(List<Item> items, String target)`: Suche per Stream das erste `Item`, dessen `name()` gleich `target` ist (`.findFirst()`), extrahiere per `.map(Item::cents)` den Preis und gib sonst `0` zurück.',
          starter: 'class Solution {\n  record Item(String name, int cents) {}\n\n  static int itemPriceOrZero(List<Item> items, String target) {\n    // Stream + filter + findFirst + map + orElse\n    return 0;\n  }\n}\n',
          tests: [
            { call: 'Solution.itemPriceOrZero(List.of(new Solution.Item("Buch", 1990), new Solution.Item("Stift", 250)), "Buch")', expected: '1990' },
            { call: 'Solution.itemPriceOrZero(List.of(new Solution.Item("Buch", 1990)), "Tasse")', expected: '0' },
          ],
          hints: ['Nutze `items.stream().filter(i -> i.name().equals(target)).findFirst().map(Item::cents).orElse(0)`.'],
          solution: 'class Solution {\n  record Item(String name, int cents) {}\n\n  static int itemPriceOrZero(List<Item> items, String target) {\n    return items.stream()\n      .filter(i -> i.name().equals(target))\n      .findFirst()\n      .map(Item::cents)\n      .orElse(0);\n  }\n}',
        },
        {
          type: 'classify',
          prompt: 'Ordne jedes moderne Java-Werkzeug seinem passenden Einsatzgebiet zu.',
          groups: ['Lambdas & Streams', 'Optional, Record & Sealed', 'NIO & java.time'],
          items: [
            { text: 'Collectors.groupingBy(...) für Gruppierungen', group: 0 },
            { text: 'sealed interface ... permits ... für erschöpfenden switch', group: 1 },
            { text: 'Files.readString(Path.of("a.txt"))', group: 2 },
            { text: 'Predicate<T> und Methodenreferenz String::isBlank', group: 0 },
            { text: 'orElseGet(Supplier) für lazy Fallbacks', group: 1 },
            { text: 'Instant.now() für UTC-Zeitstempel', group: 2 },
          ],
          hints: ['Ordne nach funktionaler Verarbeitung, modernem Typsystem und Datei-/Zeit-APIs.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in dieser Stream-Auswertung.',
          steps: [
            'List<Integer> werte = List.of(5, 10, 15);',
            'Stream<Integer> s = werte.stream().filter(x -> x >= 10);',
            'long n = s.count();',
            'int sum = s.mapToInt(Integer::intValue).sum();',
          ],
          errorIndex: 3,
          fixes: [
            'Der Stream `s` wurde durch `s.count()` bereits konsumiert – für eine zweite Auswertung muss man neu `werte.stream()` öffnen (oder `IntSummaryStatistics` nutzen!).',
            '`Integer::intValue` ist keine gültige Methodenreferenz.',
            '`filter` darf nicht mit `>=` verwendet werden.',
          ],
          correctFix: 0,
          hints: ['Wie oft darf ein Java-Stream konsumiert werden?'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu modernem Java (Stufe 5) sind korrekt? (Wähle alle richtigen)',
          options: [
            'Stream-Intermediate-Operationen (`filter`, `map`) laufen erst, wenn eine Terminal-Operation startet.',
            '`LocalDate` und `Instant` sind unveränderlich (immutable) – Methoden wie `plusDays` geben ein neues Objekt zurück.',
            'Ein `record` erzeugt automatisch `equals()`, `hashCode()`, `toString()` und Accessor-Methoden.',
            '`opt.orElse(expensive())` ruft `expensive()` niemals auf, wenn `opt` einen Wert enthält.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Welches der beiden (`orElse` vs. `orElseGet`) ist wirklich lazy?'],
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 5: Moderne Umsatz-Analyse mit Records, Streams & java.time',
      brief: 'Entwirf ein kompaktes Analyse-Modul in Java 21 für Shop-Verkäufe: Definiere ein unveränderliches `record Sale`, filtere Verkäufe nach Zeitraum (`LocalDate`), gruppiere den Umsatz pro Kategorie per Stream-API und bereite einen sicheren `Optional`-Zugriff auf die Top-Kategorie vor.',
      steps: [
        'Definiere `record Sale(String category, int cents, LocalDate date)` mit Compact Constructor (wirft `IllegalArgumentException` bei negativem Betrag oder fehlendem Datum).',
        'Schreibe `Map<String, Integer> revenueByCategorySince(List<Sale> sales, LocalDate from)` mit `stream()`, `.filter(s -> !s.date().isBefore(from))` und `Collectors.groupingBy(Sale::category, Collectors.summingInt(Sale::cents))`.',
        'Schreibe `Optional<String> topCategory(Map<String, Integer> rev)` mittels `rev.entrySet().stream().max(Map.Entry.comparingByValue()).map(Map.Entry::getKey)`.',
        'Skizziere kurz, wie `Sale` als ISO-8601-JSON serialisiert wird (z. B. `{"category":"Buecher","cents":2490,"date":"2026-05-12"}`).',
      ],
      deliverable: 'code',
      rubric: [
        { criterion: 'Sauberer record Sale mit Compact-Constructor-Validierung', points: 3 },
        { criterion: 'Deklarative Stream-Pipeline mit LocalDate-Filter & Collectors.groupingBy/summingInt', points: 3 },
        { criterion: 'Nullsicheres Optional<String> für topCategory ohne .get()', points: 2 },
        { criterion: 'Sauberes ISO-8601-Datumsformat für JSON-Serialisierung', points: 2 },
      ],
      starter: 'record Sale(String category, int cents, java.time.LocalDate date) {\n  // Compact Constructor zur Validierung\n}\n\nclass SalesAnalytics {\n  // revenueByCategorySince(...) & topCategory(...)\n}\n',
      solution: `record Sale(String category, int cents, java.time.LocalDate date) {
  Sale {
    if (category == null || category.isBlank()) throw new IllegalArgumentException("Kategorie fehlt");
    if (cents < 0) throw new IllegalArgumentException("Betrag negativ");
    Objects.requireNonNull(date, "Datum fehlt");
  }
}

class SalesAnalytics {
  static Map<String, Integer> revenueByCategorySince(List<Sale> sales, java.time.LocalDate from) {
    return sales.stream()
      .filter(s -> !s.date().isBefore(from))
      .collect(Collectors.groupingBy(Sale::category, TreeMap::new, Collectors.summingInt(Sale::cents)));
  }

  static Optional<String> topCategory(Map<String, Integer> rev) {
    return rev.entrySet().stream()
      .max(Map.Entry.comparingByValue())
      .map(Map.Entry::getKey);
  }
}
// JSON-Darstellung (ISO-8601): {"category":"Buecher","cents":2490,"date":"2026-05-12"}`,
    },
  };

  /* ============================================================================
     STUFE 6: TESTING, CONCURRENCY, JVM & ARCHITEKTUR
     ============================================================================ */

  const s6: Stage = {
    id: 'sjav-st6',
    name: 'Stufe 6: Testing, Concurrency, JVM & Architektur',
    goal: 'Clean Code, SOLID und JUnit-5-Tests anwenden, bewährte Design Patterns gezielt einsetzen, Nebenläufigkeit bis zu Java-21-Virtual-Threads sicher beherrschen sowie JVM-Speicher, Garbage Collection und Build-Tools durchschauen.',
    sheet: `# Java Stufe 6 – Spickzettel: Testing, Patterns, Concurrency & JVM

- **Clean Code & SOLID:**
  - **S**RP (*Single Responsibility*): Eine Klasse hat genau **einen** Änderungsgrund.
  - **O**CP (*Open/Closed*): Offen für Erweiterung (z. B. neues Interface/Lambda), geschlossen für Änderung am Kern.
  - **L**SP (*Liskov Substitution*): Unterklassen dürfen den Vertrag der Oberklasse nicht brechen.
  - **I**SP (*Interface Segregation*): Lieber mehrere kleine, fokussierte Interfaces als ein „dickes“ Universal-Interface.
  - **D**IP (*Dependency Inversion*): Gegen Abstraktionen (Interfaces) programmieren und Abhängigkeiten injizieren (Constructor Injection) → sofort testbar!
- **JUnit 5 & Mocking:**
  - Struktur **AAA**: **Arrange** (Vorbereiten) → **Act** (Ausführen) → **Assert** (Prüfen mit \`assertEquals\`, \`assertThrows\`).
  - Annotationen: \`@Test\`, \`@BeforeEach\`, \`@ParameterizedTest\`.
  - **Mocking** (z. B. Mockito): Ersetzt langsame/externe Abhängigkeiten (DB, HTTP-API), damit Unit-Tests isoliert und in Millisekunden laufen.
- **Design Patterns (wann welches?):**
  - **Builder:** Komplexe Objekte mit vielen optionalen Parametern lesbar bauen (\`return this;\` + \`build()\`).
  - **Factory:** Objekterzeugung entkoppeln, wenn der konkrete Untertyp erst zur Laufzeit feststeht.
  - **Strategy:** Austauschbare Algorithmen hinter einem Interface (in modernem Java oft direkt als Lambda!).
  - **Observer:** Event-Quelle benachrichtigt beliebig viele lose gekoppelte Listener.
  - **Singleton:** Genau eine Instanz (\`private\` Konstruktor) – sparsam nutzen, erschwert Tests!
- **Concurrency (Nebenläufigkeit):**
  - \`count++\` ist **nicht atomar** (Read → Modify → Write) → **Race Condition**!
  - \`volatile\` garantiert nur **Sichtbarkeit** zwischen Threads, **nicht** Atomarität für \`count++\`.
  - Sicher: \`synchronized\`, \`AtomicInteger\`, \`ConcurrentHashMap\`, unveränderliche \`record\`s.
  - **Deadlock** vermeiden: Locks immer in **derselben festen Reihenfolge** anfordern!
  - **Modern:** \`ExecutorService\` (Thread-Pools), \`CompletableFuture\` (asynchrone Pipelines) & **Java-21 Virtual Threads** (\`Executors.newVirtualThreadPerTaskExecutor()\`) für hochskalierendes blockierendes I/O.
- **JVM-Speicher, GC & Build-Tools:**
  - **Stack** (pro Thread): Methoden-Frames, lokale Primitive & Referenzen → \`StackOverflowError\`.
  - **Heap** (geteilt): Alle Objekte & Arrays (Young Gen: Eden/Survivor, Old Gen) → \`OutOfMemoryError\`.
  - **Garbage Collector (G1/ZGC):** Räumt Objekte auf, die von keinen **GC-Roots** mehr erreichbar sind – statische unbegrenzte Caches verursachen trotzdem Memory Leaks!
  - **Maven (\`pom.xml\`)** vs. **Gradle (\`build.gradle\`)**: Abhängigkeiten, reproduzierbare Builds & Lifecycle (\`compile → test → package\`).`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'sjav-l21',
        title: 'Clean Code, SOLID-Prinzipien & Unit-Testing mit JUnit 5 (AAA, Mocking)',
        goal: 'Wartbaren Code nach Clean Code und SOLID strukturieren sowie isolierte, aussagekräftige JUnit-5-Tests mit Arrange-Act-Assert und Mocking schreiben.',
        set: makeSet('sjav-l21-set', now, {
          kind: 'java',
          topic: 'Clean Code, SOLID & JUnit 5 Unit-Testing',
          intro: 'Code wird zehnmal öfter gelesen als geschrieben – und nur Code mit schnellen, isolierten Unit-Tests lässt sich später angstfrei umbauen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Rettung der 400-Zeilen-Gott-Klasse',
            role: 'Lead-Reviewer im Qualitäts-Team',
            setting: 'Die Klasse `OrderService` berechnet Rabatte, schickt E-Mails, baut SQL-Verbindungen direkt mit `new MySqlDb()` auf – und hat keinen einzigen Unit-Test, weil ohne echte Datenbank gar nichts läuft.',
            goal: 'SOLID-Verstöße gezielt aufspüren, Abhängigkeiten per Dependency Inversion entkoppeln und saubere JUnit-5-Tests nach AAA bauen.',
          },
          glossary: [
            { term: 'SRP (Single Responsibility)', def: 'Jede Klasse bzw. Methode hat genau eine klar abgegrenzte Verantwortung (einen Änderungsgrund).' },
            { term: 'OCP (Open/Closed)', def: 'Offen für Erweiterung (neue Strategien/Klassen), geschlossen für riskante Änderungen am bestehenden Kern.' },
            { term: 'DIP (Dependency Inversion)', def: 'Klassen hängen von Abstraktionen (Interfaces) ab, die von außen injiziert werden (Constructor Injection), statt konkret mit new gekoppelt zu sein.' },
            { term: 'Arrange-Act-Assert (AAA)', def: 'Dreiteilige Teststruktur: Eingaben/Mocks vorbereiten → getestete Methode aufrufen → Ergebnis prüfen.' },
            { term: 'Mock', def: 'Steuerbarer Test-Stellvertreter (z. B. mit Mockito) für Datenbanken, Uhren oder externe APIs.' },
          ],
          hook: {
            title: 'Erst tippen: Warum lässt sich diese Klasse kaum testen?',
            text: 'Schau dir diesen Konstruktor an:\n```java\nclass InvoiceService {\n  private final SmtpMailer mailer = new SmtpMailer("mail.firma.de");\n}\n```\nWas passiert, wenn dein Unit-Test `new InvoiceService().sendInvoice(...)` aufruft?',
            analogy: 'Wenn ein Auto fest mit einer einzigen Tankstelle verschweißt ist, kannst du den Motor nie im Labor auf dem Prüfstand testen!',
            check: {
              type: 'choice',
              q: 'Was ist das Hauptproblem an `new SmtpMailer(...)` direkt im Feld von `InvoiceService`?',
              options: [
                'Harte Kopplung (Verstoß gegen DIP): Im Unit-Test kann man keinen Mock-Mailer unterschieben, sodass echte E-Mails oder Netzwerkfehler entstehen',
                'Das Schlüsselwort `private final` verhindert das Kompilieren',
                'Java erlaubt keine Felder vom Typ `SmtpMailer`',
              ],
              correct: 0,
              why: 'Mit Constructor Injection über ein Interface (`InvoiceService(Mailer mailer)`) reicht im Test ein einfacher Mock oder Fake – blitzschnell und offline!',
            },
          },
          bites: [
            {
              title: 'Clean Code & SRP / OCP / DIP in der Praxis',
              text: '**Clean Code** beginnt im Kleinen: sprechende Namen (`discountInCents` statt `d`), kleine Methoden mit klarer Aufgabe, keine kryptischen „Magic Numbers“ (`0.19` → `VAT_RATE`). Auf Klassenebene schützen die ersten drei **SOLID**-Bausteine vor Spaghetticode: **SRP (Single Responsibility Principle)** fordert genau *einen* Änderungsgrund pro Klasse (Preisberechnung getrennt von SQL-Datenbank & E-Mail). **OCP (Open/Closed Principle)** ermöglicht neue Varianten (z. B. neue Rabattregeln) durch Erweiterung statt durch wachsende `if-else`-Ketten im Kern. **DIP (Dependency Inversion Principle)** koppelt Klassen an Interfaces, die per **Constructor Injection** übergeben werden – der Schlüssel zu testbarer Architektur!',
              analogy: 'SRP ist wie eine saubere Werkstatt-Werkzeugwand: Hammer, Säge und Bohrmaschine haben jeweils eine klare Aufgabe statt eines unhandlichen 10-Kilo-Kombigeräts.',
              takeaway: 'SRP trennt Verantwortlichkeiten, OCP erweitert ohne Umbau, DIP injiziert Interfaces über den Konstruktor.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches SOLID-Prinzip verletzt eine Klasse `OrderManager`, die gleichzeitig Rabatte berechnet, PDFs generiert, SQL schreibt und E-Mails verschickt?',
                options: ['SRP (Single Responsibility Principle)', 'LSP (Liskov Substitution Principle)', 'ISP (Interface Segregation Principle)'],
                correct: 0,
                why: '`OrderManager` hat vier verschiedene Änderungsgründe – ein Lehrbuch-Verstoß gegen das Single Responsibility Principle (SRP).',
              },
            },
            {
              title: 'LSP & ISP: Saubere Vererbung und schlanke Interfaces',
              text: 'Die beiden übrigen SOLID-Prinzipien sichern saubere Verträge: **LSP (Liskov Substitution Principle)** verlangt, dass jede Unterklasse überall dort eingesetzt werden kann, wo die Oberklasse erwartet wird, *ohne* den erwarteten Vertrag zu brechen. Berühmtes Gegenbeispiel: Erbt `Quadrat` von `Rechteck` und verändert `setWidth(5)` heimlich auch `height`, bricht Code, der von unabhängiger Breite und Höhe ausgeht! **ISP (Interface Segregation Principle)** warnt vor „fetten“ Monster-Interfaces: Zwingt ein Interface `Worker` einen `Robot` dazu, `eatLunch()` zu implementieren (und dort `UnsupportedOperationException` zu werfen), gehört es in kleinere Interfaces (`Workable`, `Eatable`) aufgeteilt.',
              analogy: 'ISP: Ein Drucker, der nur drucken kann, sollte kein Interface `MultiFunctionDevice` mit `fax()` und `scan()` aufgedrückt bekommen.',
              takeaway: 'LSP: Unterklassen halten den Vertrag der Oberklasse ein · ISP: lieber kleine, passgenaue Interfaces.',
              check: {
                type: 'tf',
                statement: 'Wenn eine Unterklasse eine geerbte Methode nur mit `throw new UnsupportedOperationException()` überschreibt, deutet das stark auf einen Verstoß gegen LSP oder ISP hin.',
                answer: true,
                why: 'Genau! Aufrufer erwarten, dass der Typ-Vertrag funktioniert – unerwartete Ausnahmen brechen Austauschbarkeit (LSP) oder zeigen zu große Interfaces (ISP).',
              },
            },
            {
              title: 'Unit-Testing mit JUnit 5: AAA, assertThrows & Mocking',
              text: 'Ein guter **Unit-Test** prüft eine kleine Einheit (z. B. eine Methode oder Klasse) **schnell, isoliert und deterministisch** – ganz ohne Datenbank oder Internet. Mit **JUnit 5** markierst du Testmethoden mit **`@Test`** (und gemeinsame Vorbereitung mit **`@BeforeEach`**) und gliederst jeden Test nach **AAA**: **Arrange** (Testdaten & Mocks aufbauen), **Act** (genau eine Aktion ausführen), **Assert** (Ergebnis mit **`assertEquals(expected, actual)`** oder Ausnahmen mit **`assertThrows(IllegalArgumentException.class, () -> ...)`** prüfen). Externe Abhängigkeiten wie ein `PaymentGateway` oder `UserRepository` ersetzt du im Unit-Test durch einen **Mock** (z. B. Mockito: `when(repo.find(1)).thenReturn(user)`), damit der Test wirklich nur deine Geschäftslogik prüft!',
              analogy: 'Ein Unit-Test ist wie der Bremsentest auf dem Prüfstand: Du testest nur die Bremse (mit simulierter Rolle als Mock), statt für jede kleine Schraube erst auf die Autobahn zu fahren.',
              takeaway: 'Strukturiere Tests nach Arrange–Act–Assert, prüfe Exceptions immer mit `assertThrows(...)` und isoliere externe Systeme mit Mocks.',
              pitfall: 'Prüfe Exceptions niemals bloß per `try { ... } catch (Exception e) {}` ohne `fail()` im `try`-Block – fliegt gar keine Exception, wird der Test fälschlich grün!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Wie prüfst du in JUnit 5 am sichersten, dass ein Methodenaufruf eine `IllegalArgumentException` wirft?',
                options: [
                  'Mit `assertThrows(IllegalArgumentException.class, () -> ...)`',
                  'Mit einem leeren `try { ... } catch (Exception e) {}`',
                  'Mit `assertEquals(null, ...)`',
                ],
                correct: 0,
                why: '`assertThrows` schlägt sofort fehl, wenn keine oder eine falsche Exception geworfen wird, und gibt die geworfene Exception sogar zur weiteren Prüfung zurück!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die fünf SOLID-Prinzipien als kompakte Checkliste fürs Code-Review.',
              diagram: {
                type: 'table',
                title: 'SOLID-Prinzipien im Überblick',
                headers: ['Prinzip', 'Kernidee', 'Typisches Warnsignal'],
                rows: [
                  ['SRP', 'Ein Änderungsgrund pro Klasse', '400-Zeilen-Gott-Klasse'],
                  ['OCP', 'Erweiterbar ohne Kern-Umbau', 'Riesige if/else-Typketten'],
                  ['LSP', 'Untertyp bricht Vertrag nicht', 'UnsupportedOperationException'],
                  ['ISP', 'Kleine, fokussierte Interfaces', 'Leere Dummy-Methoden'],
                  ['DIP', 'Gegen Interfaces + Injection', 'new Database() im Service'],
                ],
              },
            },
            {
              caption: 'Jeder saubere JUnit-5-Test folgt dem dreiteiligen AAA-Muster.',
              diagram: {
                type: 'flow',
                title: 'Unit-Test nach Arrange-Act-Assert (AAA)',
                steps: [
                  'Arrange: Testdaten & Mocks anlegen',
                  'Act: Zielmethode genau 1x aufrufen',
                  'Assert: assertEquals / assertThrows prüfen',
                ],
              },
            },
          ],
          example: {
            problem: 'Schreibe einen isolierten JUnit-5-Test nach dem AAA-Muster für `DiscountService.finalPrice(int cents)`, der einen `DiscountPolicy`-Mock nutzt und bei negativem Preis `IllegalArgumentException` erwartet.',
            steps: [
              '**Arrange:** Lege eine simple Test-Policy (Lambda `c -> c - 200`, kein DB-Zugriff nötig!) und `var service = new DiscountService(policy);` an.',
              '**Act:** Rufe `int result = service.finalPrice(1000);` auf.',
              '**Assert:** Prüfe `assertEquals(800, result);`.',
              '**Exception-Test:** Prüfe in einem zweiten `@Test` mit `assertThrows(IllegalArgumentException.class, () -> service.finalPrice(-1));`.',
            ],
            code: '@Test\nvoid appliesInjectedDiscountPolicy() {\n  // Arrange\n  IntUnaryOperator policy = cents -> cents - 200;\n  var service = new DiscountService(policy);\n  // Act\n  int result = service.finalPrice(1000);\n  // Assert\n  assertEquals(800, result);\n}\n\n@Test\nvoid rejectsNegativePrice() {\n  var service = new DiscountService(c -> c);\n  assertThrows(IllegalArgumentException.class, () -> service.finalPrice(-1));\n}',
            checkpoint: {
              afterStep: 0,
              question: 'Warum braucht `DiscountService` hier in diesem Unit-Test nicht einmal ein großes Mocking-Framework?',
              options: [
                'Weil die Abhängigkeit sauber als Functional Interface (`IntUnaryOperator`) injiziert wird und sich im Test direkt als kurzes Lambda übergeben lässt',
                'Weil JUnit 5 keine Interfaces unterstützt',
                'Weil `finalPrice` keinen Parameter besitzt',
              ],
              correct: 0,
              explain: 'Gutes DIP-Design macht Tests von selbst federleicht: Oft reicht ein 1-Zeilen-Lambda oder ein kleines Fake-Objekt statt schwerer Mock-Konfiguration!',
            },
            whatIf: {
              question: 'Warum schreiben wir zwei getrennte `@Test`-Methoden statt Normalfall und Exception-Fall in einen einzigen Riesen-Test zu quetschen?',
              answer: 'Wenn ein fokussierter Test fehlschlägt, zeigt dir sein Name (`rejectsNegativePrice`) sofort exakt, welche Regel gebrochen ist – ohne langes Debuggen!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jeden Code-Smell dem verletzten SOLID-Prinzip zu.',
              groups: ['SRP', 'OCP', 'LSP / ISP', 'DIP'],
              items: [
                { text: 'Eine Klasse parst JSON, berechnet Steuern und speichert per JDBC in Postgres', group: 0 },
                { text: 'Für jede neue Versandart muss dieselbe 80-Zeilen-if-else-Methode bearbeitet werden', group: 1 },
                { text: 'Ein ReadOnlyList-Untertyp wirft bei add() plötzlich UnsupportedOperationException', group: 2 },
                { text: 'CheckoutService erzeugt im Konstruktor fest new StripeHttpClient()', group: 3 },
                { text: 'Ein Interface Device zwingt einen Sensor, printPage() leer zu implementieren', group: 2 },
                { text: 'NotificationService akzeptiert nur konkret GmailSender statt Interface Mailer', group: 3 },
              ],
              hints: ['Mehrere Aufgaben = SRP; Kern ständig ändern = OCP; gebrochene Untertypen/dicke Interfaces = LSP/ISP; feste `new`-Kopplung = DIP.'],
            },
            {
              type: 'order',
              afterBite: 2,
              level: 1,
              prompt: 'Bringe die Schritte eines sauberen JUnit-5-Unit-Tests (AAA-Muster) in die richtige Reihenfolge.',
              items: [
                'Testmethode mit `@Test` und sprechendem Namen deklarieren',
                'Arrange: Eingabedaten, Mock-Antworten und Zielobjekt vorbereiten',
                'Act: Die zu prüfende Methode genau einmal mit den Eingaben aufrufen',
                'Assert: Rückgabewert oder Exception mit `assertEquals` / `assertThrows` verifizieren',
              ],
              hints: ['Folge dem Kürzel AAA: Arrange → Act → Assert nach der `@Test`-Deklaration.'],
              explain: 'Ein sauberer JUnit-5-Test beginnt mit der `@Test`-Deklaration und folgt dann der AAA-Reihenfolge: Arrange (vorbereiten), Act (aufrufen) und Assert (verifizieren).',
            },
            {
              type: 'annotate',
              mode: 'mark',
              afterBite: 0,
              level: 2,
              prompt: 'Code-Review: Markiere in dieser Methode (1) die harte DIP-Kopplung, (2) die unverständliche Magic Number und (3) den SRP-Verstoß (fremde Aufgabe).',
              sourceTitle: 'PriceCalculator.java (Review)',
              markup: 'public double total(double net) {\n  [[MySqlRepo repo = new MySqlRepo("prod-db");|dip|Harte Kopplung an konkrete DB-Klasse statt Interface-Injection (DIP-Verstoß)!]]\n  double gross = net * [[1.081|magic|Unerklärte Magic Number – besser als Konstante CH_VAT_FACTOR benennen!]];\n  [[EmailClient.sendReceipt(gross);|srp|Ein PriceCalculator sollte keine E-Mails versenden (SRP-Verstoß)!]]\n  return gross;\n}',
              tags: [
                { id: 'dip', label: 'Harte Abhängigkeit (DIP-Verstoß)' },
                { id: 'magic', label: 'Magic Number' },
                { id: 'srp', label: 'Fremde Verantwortung (SRP-Verstoß)' },
              ],
              hints: [
                'Wo wird eine Datenbank direkt mit `new` instanziiert? Welche Zahl steht ohne Erklärung im Code? Was hat nichts mit Preisberechnung zu tun?',
              ],
              explain: 'Constructor Injection löst die DB-Kopplung (DIP), benannte Konstanten beseitigen Magic Numbers, und E-Mail-Versand gehört in einen eigenen Service (SRP).',
            },
            {
              type: 'spotError',
              afterBite: 2,
              level: 2,
              prompt: 'Dieser JUnit-Test soll sicherstellen, dass `withdraw(-50)` eine `IllegalArgumentException` wirft – doch er bleibt fälschlich GRÜN, selbst wenn `withdraw(-50)` gar keine Exception wirft! Warum?',
              steps: [
                '@Test',
                'void rejectsNegativeAmount() {',
                '  try {',
                '    account.withdraw(-50);',
                '  } catch (IllegalArgumentException ok) { }',
                '}',
              ],
              errorIndex: 3,
              fixes: [
                'Nach `account.withdraw(-50)` fehlt `fail()` – noch besser ersetzt man das ganze `try/catch` durch `assertThrows(IllegalArgumentException.class, () -> account.withdraw(-50))`!',
                'In JUnit 5 darf eine Testmethode nicht `void` zurückgeben.',
                'Der Parameter `-50` muss als `double` übergeben werden.',
              ],
              correctFix: 0,
              hints: ['Was passiert im `try`-Block, wenn `withdraw(-50)` einfach normal ohne Fehler durchläuft?'],
              explain: 'Ohne `fail()` läuft der `try`-Block einfach ins Leere und der Test endet grün! `assertThrows(...)` verhindert diesen gefährlichen False-Positive-Test zuverlässig.',
            },
            {
              type: 'code',
              lang: 'java',
              level: 3,
              title: 'Boss-Check: OCP/DIP-konformer Rabatt-Rechner',
              task: 'Implementiere `static int finalPrice(int cents, IntUnaryOperator rule)`: Wenn `cents < 0`, wirf `IllegalArgumentException`. Wende sonst `rule.applyAsInt(cents)` an und kappe negative Endpreise sicher auf mindestens `0` (`Math.max(0, ...)`). So lässt sich jede neue Rabattregel ohne Änderung an `finalPrice` einstecken!',
              starter: 'class Solution {\n  static int finalPrice(int cents, IntUnaryOperator rule) {\n    // 1. Negative cents ablehnen (IllegalArgumentException)\n    // 2. rule.applyAsInt(cents) anwenden, mindestens 0 zurückgeben\n    return 0;\n  }\n}\n',
              tests: [
                { call: 'Solution.finalPrice(1000, c -> c - 250)', expected: '750' },
                { call: 'Solution.finalPrice(300, c -> c - 500)', expected: '0' },
                { call: 'Solution.finalPrice(1000, c -> c * 9 / 10)', expected: '900' },
              ],
              hints: [
                'Prüfe `if (cents < 0) throw new IllegalArgumentException("Negativer Preis");`.',
                'Gib `Math.max(0, rule.applyAsInt(cents))` zurück.',
              ],
              solution: 'class Solution {\n  static int finalPrice(int cents, IntUnaryOperator rule) {\n    if (cents < 0) throw new IllegalArgumentException("Negativer Preis");\n    return Math.max(0, rule.applyAsInt(cents));\n  }\n}',
            },
          ],
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'sjav-l22',
        title: 'Design Patterns in Java (Strategy, Builder, Factory, Observer, Singleton)',
        goal: 'Die fünf praxisrelevantesten Design Patterns in Java wiedererkennen, sauber umsetzen und begründet entscheiden, wann ein Pattern hilft und wann es Over-Engineering ist.',
        set: makeSet('sjav-l22-set', now, {
          kind: 'java',
          topic: 'Design Patterns in modernem Java',
          intro: 'Design Patterns sind bewährte Baupläne für wiederkehrende Architekturprobleme – und eine gemeinsame Fachsprache im Entwicklerteam.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Checkout-Engine ohne Konstruktor- & if-else-Chaos',
            role: 'Software-Architekt:in',
            setting: 'Ein `HttpRequest`-Konstruktor hat bereits 8 Parameter (`new Req(url, null, true, 30, false, null, "UTF-8", 3)`), und nach jedem Kauf müssen vier verschiedene Dienste benachrichtigt werden.',
            goal: 'Für jedes Teilproblem genau das passende Pattern wählen: Builder, Factory, Strategy, Observer oder Singleton.',
          },
          glossary: [
            { term: 'Builder Pattern', def: 'Schrittweiser, lesbarer Aufbau komplexer Objekte mit vielen optionalen Parametern (Fluent API mit return this + build()).' },
            { term: 'Factory Pattern', def: 'Zentrale Erzeugungsmethode/-klasse, die den konkreten Implementierungstyp hinter einem Interface verbirgt.' },
            { term: 'Strategy Pattern', def: 'Kapselt austauschbare Algorithmen hinter einem Interface – in modernem Java oft direkt als Lambda!' },
            { term: 'Observer Pattern', def: 'Ein Subjekt benachrichtigt registrierte Listener/Abonnenten automatisch über Ereignisse (lose Kopplung).' },
            { term: 'Singleton Pattern', def: 'Stellt sicher, dass es nur genau eine Instanz einer Klasse gibt (private Konstruktor) – erschwert aber oft Unit-Tests.' },
          ],
          hook: {
            title: 'Erst tippen: Welches Pattern rettet diesen 7-Parameter-Konstruktor?',
            text: 'Niemand erkennt mehr, was `true, false, 30, null` bedeuten:\n```java\nnew MailConfig("smtp.ex.de", 587, true, false, 30, null, "UTF-8");\n```\nWelches Pattern macht den Aufruf glasklar wie `MailConfig.builder().host(...).tls(true).timeout(30).build()`?',
            analogy: 'Wie beim Sandwich-Baukasten: Du wählst nur die Zutaten mit Namen aus, statt 7 Ja/Nein-Fragen in geheimer Reihenfolge herunterzubeten.',
            check: {
              type: 'choice',
              q: 'Welches Design Pattern löst das „Telescoping Constructor“-Problem bei vielen optionalen Parametern?',
              options: ['Builder Pattern', 'Singleton Pattern', 'Observer Pattern'],
              correct: 0,
              why: 'Der Builder bietet sprechende Fluent-Methoden (`return this;`) und liefert am Ende mit `.build()` ein fertiges, oft unveränderliches Objekt!',
            },
          },
          bites: [
            {
              title: 'Erzeugungsmuster: Builder, Factory & Singleton',
              text: '**Erzeugungsmuster** steuern, *wie* Objekte entstehen: (1) Der **Builder** (z. B. `HttpRequest.newBuilder().uri(...).timeout(...).build()` im JDK!) macht komplexe Objekte mit vielen optionalen Feldern lesbar und unveränderlich. (2) Eine **Factory** (z. B. `PaymentFactory.create("CARD")` oder `List.of(...)`) versteckt die konkrete Unterklasse hinter einem Interface – der Aufrufer kennt nur die Abstraktion. (3) Das **Singleton** erzwingt über einen **`private`-Konstruktor** (oder in Java extrem elegant als einwertiges `enum INSTANCE`) genau **eine** globale Instanz. **Warnung:** Ein Singleton wirkt wie globaler Zustand und erschwert parallele Unit-Tests – greife lieber zu Dependency Injection!',
              analogy: 'Builder = Maßschneider nach Wunschliste; Factory = Bestellschalter, der dir je nach Code das passende Gerät herausgibt; Singleton = der einzige Generalschlüssel im Haus.',
              takeaway: 'Builder für viele optionale Felder, Factory für entkoppelte Objektwahl, Singleton nur sehr sparsam (private Konstruktor!).',
              pitfall: 'Vergisst man beim Singleton den `private`-Konstruktor, kann jeder Aufrufer mit `new MySingleton()` beliebig viele Instanzen erzeugen!',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was muss eine klassische Java-Singleton-Klasse zwingend haben, damit niemand von außen weitere Instanzen mit `new` erzeugt?',
                options: ['Einen `private`-Konstruktor', 'Einen `public`-Standardkonstruktor', 'Das Schlüsselwort `abstract`'],
                correct: 0,
                why: 'Nur ein `private`-Konstruktor verhindert `new Singleton()` von außerhalb der Klasse (oder man nutzt ein 1-Element-`enum`).',
              },
            },
            {
              title: 'Verhaltensmuster: Strategy & Observer (modern mit Lambdas!)',
              text: '**Verhaltensmuster** regeln die Zusammenarbeit zwischen Objekten: (1) Das **Strategy Pattern** zieht einen austauschbaren Algorithmus hinter ein Interface (z. B. `ShippingStrategy`: Standard, Express, Drohne) – statt `if (type == EXPRESS)` übergeben wir das Verhalten direkt! In modernem Java ist ein Single-Method-Strategy-Interface einfach ein **`@FunctionalInterface`**, sodass ein kurzes **Lambda** komplette Strategy-Klassen ersetzt (wie `list.sort(Comparator.comparing(...))` beim Sortieren!). (2) Das **Observer Pattern** entkoppelt Ereignis-Erzeuger und Empfänger: Ein `OrderEventBus` hält eine `List<Consumer<Order>> listeners` und ruft bei einer neuen Bestellung alle Abonnenten auf (Lager, Rechnung, Statistik), ohne sie konkret zu kennen!',
              analogy: 'Strategy = austauschbarer Navigationsmodus (Auto, Fahrrad, Fußgänger) im selben Navi; Observer = Newsletter-Abo, bei dem jeder Empfänger automatisch benachrichtigt wird.',
              takeaway: 'Strategy macht Algorithmen per Interface/Lambda austauschbar; Observer entkoppelt Events von ihren Empfängern.',
              check: {
                type: 'choice',
                q: 'Welches Design Pattern steckt in `list.sort(Comparator.comparing(User::age))` direkt in der Java-Standardbibliothek?',
                options: ['Strategy Pattern (austauschbare Vergleichsstrategie)', 'Singleton Pattern', 'Builder Pattern'],
                correct: 0,
                why: '`Comparator` ist das Paradebeispiel für das Strategy Pattern: `sort()` bleibt identisch, nur die Sortier-Strategie wird als Objekt/Lambda übergeben!',
              },
            },
            {
              title: 'Wann welches Pattern – und wann KEINES (Over-Engineering!)',
              text: 'Design Patterns sind Werkzeuge gegen **echten Änderungsdruck**, kein Selbstzweck! Brauchst du nur eine simple Datenklasse mit 2 Pflichtfeldern (`record Point(int x, int y)`), ist ein Builder überflüssiges **Over-Engineering** (YAGNI – *You Aren’t Gonna Need It*). Ein Entscheidungsbaum hilft sofort: Viele optionale Parameter → **Builder** · Untertyp zur Laufzeit wählen → **Factory** · Algorithmus zur Laufzeit tauschen → **Strategy** · 1-zu-n-Benachrichtigungen → **Observer** · Global eindeutiger Zugriffspunkt → **Singleton** (oder besser DI-Container!).',
              analogy: 'Kein Handwerker baut ein Stahlgerüst auf, um ein einziges Bilderrahmen-Nagelloch in die Wand zu schlagen.',
              takeaway: 'Wähle das einfachste Design, das das reale Problem löst – führe Patterns erst ein, wenn echter Änderungsdruck da ist!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Für ein einfaches Datenobjekt mit nur zwei Pflichtfeldern (`record Pair(int a, int b)`) sollte man immer zusätzlich eine Factory und einen Builder schreiben.',
                answer: false,
                why: 'Falsch! Das wäre klassisches Over-Engineering – bei zwei klaren Pflichtfeldern ist ein schlichter `record` am lesbarsten und wartbarsten.',
              },
            },
          ],
          figures: [
            {
              caption: 'Erzeugungsmuster vs. Verhaltensmuster im kompakten Praxisvergleich.',
              diagram: {
                type: 'compare',
                title: 'Die 5 Kern-Design-Patterns in Java',
                columns: [
                  {
                    title: 'Erzeugungsmuster',
                    items: [
                      'Builder: lesbarer Schritt-für-Schritt-Aufbau',
                      'Factory: konkreten Untertyp verbergen',
                      'Singleton: exakt eine Instanz (sparsam!)',
                    ],
                  },
                  {
                    title: 'Verhaltensmuster',
                    items: [
                      'Strategy: Algorithmus austauschbar (Lambda!)',
                      'Observer: 1-zu-n Event-Benachrichtigung',
                      'Beide senken Kopplung & stärken OCP',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Entscheidungsbaum für die schnelle Pattern-Wahl im Architektur-Alltag.',
              diagram: {
                type: 'decision',
                title: 'Welches Design Pattern passt?',
                question: 'Viele optionale Felder beim Bauen?',
                yes: 'Builder Pattern (.withX().build())',
                no: {
                  question: 'Austauschbarer Algorithmus?',
                  yes: 'Strategy Pattern (Interface / Lambda)',
                  no: 'Observer (Events) oder Factory (Erzeugung)',
                },
              },
            },
          ],
          example: {
            problem: 'Baue einen kompakten Fluent-Builder `MailBuilder` mit `to(String)`, `subject(String)` und `urgent(boolean)` (optional, Standard `false`), dessen `build()` eine formatierte Zusammenfassung liefert.',
            steps: [
              'Speichere die Konfigurationsfelder mit sinnvollen Standardwerten im Builder (`private boolean urgent = false;`).',
              'Jede Konfigurationsmethode setzt das Feld und gibt **`return this;`** zurück (Method Chaining!).',
              'Die Methode `build()` validiert Pflichtfelder und erzeugt das fertige Ergebnis.',
            ],
            code: 'class MailBuilder {\n  private String to = "";\n  private String subject = "(ohne Betreff)";\n  private boolean urgent = false;\n\n  MailBuilder to(String to) { this.to = to; return this; }\n  MailBuilder subject(String s) { this.subject = s; return this; }\n  MailBuilder urgent(boolean u) { this.urgent = u; return this; }\n\n  String build() {\n    return (urgent ? "[EILIG] " : "") + to + ": " + subject;\n  }\n}',
            checkpoint: {
              afterStep: 1,
              question: 'Was macht `return this;` in jeder Setter-Methode des Fluent-Builders möglich?',
              options: [
                'Das direkte Verketten mehrerer Aufrufe wie `new MailBuilder().to("a@b.ch").urgent(true).build()`',
                'Dass die Klasse automatisch ein Singleton wird',
                'Dass Felder nicht mehr `private` sein müssen',
              ],
              correct: 0,
              explain: 'Durch `return this;` liefert jeder Schritt dieselbe Builder-Instanz zurück und ermöglicht das elegante Method Chaining.',
            },
            whatIf: {
              question: 'Warum sollte `build()` am Ende idealerweise ein **unveränderliches** Objekt (z. B. einen `record`) zurückgeben?',
              answer: 'So ist der Builder nur während der Konstruktion veränderbar – das fertige Produkt ist danach komplett unveränderlich und thread-sicher!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'code',
              lang: 'java',
              afterBite: 0,
              level: 1,
              title: 'Fluent-Builder in Java umsetzen',
              task: 'Vervollständige den `GreetingBuilder` in `Solution`: Implementiere `.formal(boolean f)` und `.loud(boolean l)` jeweils mit `return this;`, sowie `.build()`: formal → `"Guten Tag, " + name`, sonst `"Hallo " + name`; bei `loud == true` alles in `.toUpperCase()` plus `"!"`. `Solution.buildGreeting(...)` nutzt deinen Builder.',
              starter: 'class Solution {\n  static class GreetingBuilder {\n    private final String name;\n    private boolean formal = false;\n    private boolean loud = false;\n\n    GreetingBuilder(String name) { this.name = name; }\n    GreetingBuilder formal(boolean f) { /* TODO */ return this; }\n    GreetingBuilder loud(boolean l) { /* TODO */ return this; }\n    String build() {\n      // TODO: formal vs normal, loud -> toUpperCase() + "!"\n      return "";\n    }\n  }\n\n  static String buildGreeting(String name, boolean formal, boolean loud) {\n    return new GreetingBuilder(name).formal(formal).loud(loud).build();\n  }\n}\n',
              tests: [
                { call: 'Solution.buildGreeting("Ada", false, false)', expected: 'Hallo Ada' },
                { call: 'Solution.buildGreeting("Dr. Meyer", true, false)', expected: 'Guten Tag, Dr. Meyer' },
                { call: 'Solution.buildGreeting("Team", false, true)', expected: 'HALLO TEAM!' },
              ],
              hints: [
                'Setze `this.formal = f; return this;` und `this.loud = l; return this;`.',
                'In `build()`: `String text = (formal ? "Guten Tag, " : "Hallo ") + name; return loud ? text.toUpperCase() + "!" : text;`.',
              ],
              solution: 'class Solution {\n  static class GreetingBuilder {\n    private final String name;\n    private boolean formal = false;\n    private boolean loud = false;\n\n    GreetingBuilder(String name) { this.name = name; }\n    GreetingBuilder formal(boolean f) { this.formal = f; return this; }\n    GreetingBuilder loud(boolean l) { this.loud = l; return this; }\n    String build() {\n      String text = (formal ? "Guten Tag, " : "Hallo ") + name;\n      return loud ? text.toUpperCase() + "!" : text;\n    }\n  }\n\n  static String buildGreeting(String name, boolean formal, boolean loud) {\n    return new GreetingBuilder(name).formal(formal).loud(loud).build();\n  }\n}',
            },
            {
              type: 'classify',
              afterBite: 1,
              level: 1,
              prompt: 'Ordne jede Praxis-Anforderung dem treffendsten Design Pattern zu.',
              groups: ['Builder', 'Factory', 'Strategy', 'Observer'],
              items: [
                { text: 'Komplexen HTTP-Request mit 9 optionalen Headern & Timeouts lesbar erstellen', group: 0 },
                { text: 'Je nach Dateiendung (.csv, .json, .xml) den passenden Parser erzeugen', group: 1 },
                { text: 'Zahlungsgebühr wahlweise nach Kreditkarte, TWINT oder Rechnung berechnen', group: 2 },
                { text: 'Bei jedem neuen Börsenkurs automatisch Chart, Alarm und Log aktualisieren', group: 3 },
                { text: 'Sortierreihenfolge einer Produktliste per übergebenem Comparator ändern', group: 2 },
                { text: 'UI-Button informiert alle registrierten Klick-Listener lose gekoppelt', group: 3 },
              ],
              hints: ['Viele Optionen = Builder; konkrete Klasse wählen = Factory; Algorithmus tauschen = Strategy; Event-Abos = Observer.'],
            },
            {
              type: 'cloze',
              level: 2,
              prompt: 'Vervollständige den Fluent-Builder-Aufbau und den privaten Singleton-Konstruktor.',
              text: '// Fluent Builder:\nQueryBuilder limit(int n) {\n  this.limit = n;\n  return {{1}};\n}\n// Klassisches Singleton:\nclass Config {\n  private static final Config INSTANCE = new Config();\n  {{2}} Config() {}\n  public static Config getInstance() { return INSTANCE; }\n}',
              gaps: [['this'], ['private']],
              distractors: ['super', 'public', 'new'],
              hints: ['Method Chaining gibt das eigene Builder-Objekt zurück; der Singleton-Konstruktor darf nicht von außen aufrufbar sein.'],
              explain: '`return this;` ermöglicht Fluent Chaining im Builder; `private Config() {}` verhindert fremde `new Config()`-Aufrufe beim Singleton.',
            },
            {
              type: 'spotError',
              level: 2,
              prompt: 'Warum garantiert diese Singleton-Klasse NICHT, dass es nur eine einzige Instanz gibt?',
              steps: [
                'class AppSettings {',
                '  private static final AppSettings INSTANCE = new AppSettings();',
                '  public AppSettings() {}',
                '  public static AppSettings getInstance() { return INSTANCE; }',
                '}',
              ],
              errorIndex: 2,
              fixes: [
                'Der Konstruktor ist `public` statt `private` – jeder Code kann jederzeit `new AppSettings()` aufrufen und weitere Instanzen erzeugen!',
                '`INSTANCE` darf nicht `final` sein.',
                '`getInstance()` muss `void` zurückgeben.',
              ],
              correctFix: 0,
              hints: ['Wer darf den Konstruktor eines Singletons aufrufen?'],
              explain: 'Mit einem `public`-Konstruktor ist das Singleton-Versprechen gebrochen – der Konstruktor muss zwingend `private` sein (oder man nutzt ein `enum`).',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zu Design Patterns in modernem Java sind richtig? (Wähle alle richtigen)',
              options: [
                'In modernem Java lässt sich das Strategy Pattern bei Single-Method-Interfaces oft direkt als kurzes Lambda übergeben.',
                'Das Observer Pattern entkoppelt Ereignis-Quelle und Abonnenten, weil die Quelle nur das Listener-Interface kennt.',
                'Übermäßiger Einsatz von Singletons erschwert Unit-Tests durch geteilten globalen Zustand.',
                'Jede noch so kleine 2-Feld-Klasse in Java braucht zwingend eine Factory und einen Builder.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4 gegen das Prinzip gegen Over-Engineering (YAGNI).'],
              explain: 'Lambdas vereinfachen Strategy massiv, Observer entkoppelt Events, und Singletons erschweren Tests; kleine Datenklassen leben viel besser als simple `record`s!',
            },
          ],
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'sjav-l23',
        title: 'Nebenläufigkeit (Threads, Race Conditions, synchronized, CompletableFuture & Virtual Threads)',
        goal: 'Race Conditions und Deadlocks erkennen, Thread-Sicherheit mit Atomic-Typen und synchronized herstellen sowie moderne Concurrency mit ExecutorService, CompletableFuture und Java-21 Virtual Threads verstehen.',
        set: makeSet('sjav-l23-set', now, {
          kind: 'java',
          topic: 'Concurrency, Thread-Sicherheit & Virtual Threads (Java 21)',
          intro: 'Moderne CPUs haben Dutzende Kerne und Server bedienen tausende gleichzeitige Anfragen – doch sobald mehrere Threads dieselben Daten ändern, drohen tückische Race Conditions und Deadlocks.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Die 14 % verschwundenen Ticket-Buchungen',
            role: 'Concurrency-Spezialist:in',
            setting: 'Bei einem Konzert-Vorverkauf greifen 100 Threads gleichzeitig auf `soldCount++` zu. Am Ende wurden 10.000 Tickets verkauft, doch der Zähler zeigt nur 8.612 an!',
            goal: 'Die Race Condition aufspüren, sicher mit `AtomicInteger` / `synchronized` beheben und asynchrone Pipelines sowie Java-21 Virtual Threads richtig einordnen.',
          },
          glossary: [
            { term: 'Race Condition', def: 'Wettlaufbedingung, bei der das Ergebnis vom zufälligen zeitlichen Ablauf (Interleaving) mehrerer Threads abhängt.' },
            { term: 'synchronized', def: 'Sperrt einen Codeblock über einen Monitor-Lock, sodass immer nur ein Thread gleichzeitig eintreten darf.' },
            { term: 'volatile', def: 'Garantiert Sichtbarkeit von Schreibvorgängen über CPU-Caches hinweg, aber KEINE Atomarität für zusammengesetzte Aktionen wie count++.' },
            { term: 'ExecutorService', def: 'Verwaltet wiederverwendbare Thread-Pools und nimmt Aufgaben (Runnable/Callable) entgegen.' },
            { term: 'Virtual Threads (Java 21)', def: 'Ultraleichte, von der JVM verwaltete Threads für hunderttausende gleichzeitige blockierende I/O-Aufgaben.' },
          ],
          hook: {
            title: 'Erst tippen: Ist count++ in Java thread-sicher?',
            text: 'Zwei Threads führen jeweils 5.000-mal `count++` auf derselben `int count = 0`-Variable aus. Ist das Endergebnis garantiert `10000`?',
            analogy: 'Zwei Mitarbeiter lesen gleichzeitig „5“ vom Whiteboard, rechnen jeder im Kopf `5 + 1 = 6` und schreiben beide `6` hin – ein Update geht spurlos verloren!',
            check: {
              type: 'choice',
              q: 'Warum liefert `count++` bei zwei parallelen Threads oft weniger als 10.000?',
              options: [
                'Weil `count++` aus drei Schritten besteht (Lesen → Erhöhen → Schreiben), die sich zwischen Threads überschneiden können (Race Condition)',
                'Weil `int` nur bis 8.000 zählen kann',
                'Weil Java-Threads nicht auf dieselbe Variable zugreifen dürfen',
              ],
              correct: 0,
              why: 'Genau! `count++` ist **nicht atomar**: Lesen, Addieren und Zurückschreiben können durch Thread-Wechsel unterbrochen werden (Lost Update).',
            },
          },
          bites: [
            {
              title: 'Threads, Race Conditions & Deadlocks durchschauen',
              text: 'Ein **Thread** ist ein eigenständiger Ausführungsstrang innerhalb der JVM. Teilen sich mehrere Threads veränderliche Daten im Heap, entsteht eine **Race Condition**, sobald nicht-atomare Schritte wie `count++` (*Read → Modify → Write*) überlappen: Beide Threads lesen `5`, erhöhen auf `6` und überschreiben sich gegenseitig (*Lost Update*). Noch gefährlicher ist ein **Deadlock**: Thread 1 hält `Lock A` und wartet auf `Lock B`, während Thread 2 `Lock B` hält und auf `Lock A` wartet – beide frieren für immer ein! Gegenmittel gegen Deadlocks: Sperren immer in **derselben globalen Reihenfolge** anfordern (z. B. erst `Lock A`, dann `Lock B`).',
              analogy: 'Deadlock an einer schmalen Einbahn-Brücke: Zwei Autos stehen sich Nase an Nase gegenüber und weigern sich rückwärts zu fahren.',
              takeaway: '`count++` ist nicht atomar (Race Condition); Deadlocks verhindert man durch feste Lock-Reihenfolge.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie entsteht ein klassischer Deadlock zwischen zwei Threads?',
                options: [
                  'Thread 1 hält Lock A und wartet auf Lock B, während Thread 2 Lock B hält und auf Lock A wartet',
                  'Ein Thread rechnet eine große `for`-Schleife zu Ende',
                  'Zwei Threads lesen gleichzeitig eine unveränderliche `record`-Instanz',
                ],
                correct: 0,
                why: 'Zyklisches gegenseitiges Warten auf gesperrte Locks friert beide Threads dauerhaft ein. Gleiche Lock-Reihenfolge bricht den Zyklus!',
              },
            },
            {
              title: 'Thread-Sicherheit: synchronized, volatile, AtomicInteger & Immutability',
              text: 'Die allerbeste Thread-Sicherheit ist **Immutability**: Unveränderliche Objekte wie `record` oder `LocalDate` können von beliebig vielen Threads gleichzeitig gefahrlos gelesen werden! Wenn geteilter Zustand wirklich veränderlich sein muss, stehen drei Werkzeuge bereit: (1) **`synchronized`** sperrt einen kritischen Abschnitt (Atomarität + Sichtbarkeit). (2) **`AtomicInteger`** / **`ConcurrentHashMap`** aus `java.util.concurrent` nutzen blitzschnelle lock-freie Hardware-Befehle (CAS: `incrementAndGet()`). (3) **`volatile`** sorgt nur für **Sichtbarkeit** (schreibt/liest direkt aus dem Hauptspeicher statt veralteter CPU-Caches – perfekt für ein `volatile boolean running`-Stopp-Flag), macht aber `count++` **NICHT** atomar!',
              analogy: '`volatile` ist ein durchsichtiges Schaufenster (alle sehen sofort die neue Zahl), aber es verhindert nicht, dass zwei Leute gleichzeitig dieselbe Zahl ablesen und überschreiben!',
              takeaway: '`volatile` = Sichtbarkeit (Stopp-Flag), `AtomicInteger`/`synchronized` = echte Atomarität, `record` = sicher durch Immutability.',
              pitfall: 'Ein `volatile int count` behebt die Race Condition bei `count++` **nicht** – dafür braucht es zwingend `AtomicInteger` oder `synchronized`!',
              check: {
                type: 'tf',
                statement: 'Das Schlüsselwort `volatile` macht `count++` automatisch atomar und behebt verlorene Updates bei mehreren Threads.',
                answer: false,
                why: 'Falsch! `volatile` garantiert nur Sichtbarkeit, nicht Atomarität von Read–Modify–Write. Nutze `AtomicInteger.incrementAndGet()` oder `synchronized`!',
              },
            },
            {
              title: 'Moderne Concurrency: ExecutorService, CompletableFuture & Virtual Threads',
              text: 'In echtem Java-Code erstellt man kaum noch rohe `new Thread(...)`-Objekte (Betriebssystem-Threads sind teuer!). Stattdessen nutzt man einen **`ExecutorService`** (Thread-Pool wie `Executors.newFixedThreadPool(4)`), der Aufgaben effizient auf einen Pool verteilt. Für asynchrone, nicht-blockierende Ketten (z. B. zwei API-Aufrufe parallel starten und Ergebnisse kombinieren) glänzt **`CompletableFuture`** mit `.supplyAsync(...)`, `.thenApply(...)` und `.thenCombine(...)`. Der größte Durchbruch in **Java 21** sind **Virtual Threads** (`Executors.newVirtualThreadPerTaskExecutor()`): Sie sind extrem leichtgewichtig (Kilobytes statt Megabytes), werden von der JVM auf wenige Betriebssystem-Trägerthreads gemappt und erlauben **Hunderttausende gleichzeitige blockierende I/O-Aufgaben** (HTTP, Datenbank) mit völlig normalem, lesbarem Code!',
              analogy: 'Klassische Platform-Threads sind wie eigene LKW pro Brief (teuer & begrenzt); Virtual Threads sind wie tausende Briefe, die schlau in wenige fahrende Lieferwagen geladen werden, sobald einer wartet.',
              takeaway: '`ExecutorService` statt `new Thread()`, `CompletableFuture` für asynchrone Pipelines, **Virtual Threads (Java 21)** für massives blockierendes I/O!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Wofür sind **Virtual Threads** in Java 21 besonders stark geeignet?',
                options: [
                  'Für sehr viele gleichzeitige I/O-lastige Aufgaben (z. B. HTTP- oder Datenbank-Aufrufe mit Wartezeiten)',
                  'Um eine rein CPU-gebundene Primzahl-Schleife auf einem 4-Kern-Rechner 100-mal schneller zu machen',
                  'Um `synchronized` komplett aus der Java-Sprache zu entfernen',
                ],
                correct: 0,
                why: 'Virtual Threads glänzen bei I/O-Wartezeiten (Blockieren kostet keinen OS-Thread!). Bei reiner CPU-Rechenarbeit begrenzt weiterhin die Zahl der CPU-Kerne.',
              },
            },
          ],
          figures: [
            {
              caption: 'Race Condition: Beide Threads lesen denselben alten Wert 5 und verlieren ein Update.',
              diagram: {
                type: 'scene',
                title: 'Lost Update bei nicht-atomarem count++',
                actors: [
                  { id: 't1', label: 'Thread A', sub: 'liest 5 → +1 → 6' },
                  { id: 'mem', label: 'Heap: count', sub: 'Start: 5 → Ende: 6!' },
                  { id: 't2', label: 'Thread B', sub: 'liest 5 → +1 → 6' },
                ],
                arrows: [
                  { from: 't1', to: 'mem', label: '1. liest 5 / 3. schreibt 6' },
                  { from: 't2', to: 'mem', label: '2. liest 5 / 4. schreibt 6' },
                ],
              },
            },
            {
              caption: 'Platform Threads (OS-gebunden) vs. Java-21 Virtual Threads (JVM-verwaltet).',
              diagram: {
                type: 'compare',
                title: 'Platform Threads vs. Virtual Threads (Java 21)',
                columns: [
                  {
                    title: 'Platform Threads (klassisch)',
                    items: [
                      '1:1 an OS-Thread gebunden',
                      '~1 MB Stack-Speicher pro Thread',
                      'Meist wenige Dutzend bis Hundert',
                      'Blockierendes I/O blockiert OS-Thread',
                    ],
                  },
                  {
                    title: 'Virtual Threads (Java 21)',
                    items: [
                      'M:N von JVM auf Carrier-Threads gemappt',
                      'Nur wenige KB Speicher (leichtgewichtig)',
                      'Hunderttausende gleichzeitig möglich',
                      'Beim I/O-Warten wird Carrier sofort frei!',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Kombiniere zwei unabhängige Berechnungen asynchron mit `CompletableFuture.thenCombine` und zähle Aufrufe thread-sicher mit `AtomicInteger`.',
            steps: [
              'Erzeuge einen thread-sicheren Zähler: `var counter = new java.util.concurrent.atomic.AtomicInteger(0);`.',
              'Erhöhe ihn atomar per `counter.incrementAndGet()` – kein `synchronized` nötig.',
              'Kombiniere zwei `CompletableFuture<Integer>` per `f1.thenCombine(f2, Integer::sum).join()`.',
            ],
            code: 'class Solution {\n  static int combineFutures(int a, int b) {\n    var f1 = java.util.concurrent.CompletableFuture.completedFuture(a * 2);\n    var f2 = java.util.concurrent.CompletableFuture.completedFuture(b + 5);\n    return f1.thenCombine(f2, Integer::sum).join();\n  }\n}',
            checkpoint: {
              afterStep: 2,
              question: 'Was macht `.thenCombine(f2, Integer::sum)` auf zwei `CompletableFuture`-Instanzen?',
              options: [
                'Es wartet auf beide Ergebnisse und kombiniert sie anschließend mit `Integer::sum` zu einem neuen `CompletableFuture`',
                'Es bricht `f2` ab, sobald `f1` fertig ist',
                'Es wandelt beide Futures in eine `LinkedList` um',
              ],
              correct: 0,
              explain: '`thenCombine` führt zwei unabhängige asynchrone Berechnungen elegant zusammen, sobald beide abgeschlossen sind.',
            },
            whatIf: {
              question: 'Was ist der Unterschied zwischen `.join()` und `.get()` beim Warten auf ein `CompletableFuture`?',
              answer: 'Beide warten auf das Ergebnis – `.get()` wirft jedoch Checked Exceptions (`InterruptedException`, `ExecutionException`), während `.join()` eine Unchecked `CompletionException` wirft und damit viel besser in Lambdas/Streams passt!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'trace',
              afterBite: 0,
              level: 1,
              prompt: 'Verfolge das unglückliche **Thread-Interleaving** von zwei Threads bei `count++` (Startwert `count = 10`). Warum endet `count` bei `11` statt `12`?',
              lang: 'java',
              code: '// Thread A & B starten beide mit count = 10\nint regA = count;      // Thread A liest\nint regB = count;      // Thread B liest\nregA = regA + 1;       // Thread A rechnet\nregB = regB + 1;       // Thread B rechnet\ncount = regA;          // Thread A schreibt\ncount = regB;          // Thread B überschreibt!',
              steps: [
                { line: 2, vars: { count: 10, regA: 10 }, note: 'Thread A liest den aktuellen Wert 10 in sein lokales Register regA.' },
                { line: 3, vars: { count: 10, regA: 10, regB: 10 }, note: 'Bevor A zurückschreibt, liest auch Thread B noch die alte 10!' },
                { line: 4, vars: { count: 10, regA: 11, regB: 10 }, note: 'Thread A erhöht regA auf 11.' },
                { line: 5, vars: { count: 10, regA: 11, regB: 11 }, note: 'Thread B erhöht ebenfalls von 10 auf 11.' },
                { line: 6, vars: { count: 11, regA: 11, regB: 11 }, note: 'Thread A schreibt 11 in count.' },
                { line: 7, vars: { count: 11, regA: 11, regB: 11 }, note: 'Thread B schreibt ebenfalls 11 – das Update von Thread A ist verloren (Lost Update)!' },
              ],
              checkpoints: [
                { stepIndex: 1, ask: 'varValue', varName: 'regB', expected: '10', options: ['10', '11', '12'] },
                { stepIndex: 5, ask: 'varValue', varName: 'count', expected: '11', options: ['10', '11', '12'] },
              ],
              hints: ['Weil Thread B `count` liest, bevor Thread A sein Ergebnis geschrieben hat, rechnen beide auf Basis der alten `10`!'],
              explain: 'Beide Threads berechnen `10 + 1 = 11` und überschreiben sich gegenseitig – genau das verhindert `AtomicInteger.incrementAndGet()` oder `synchronized`.',
            },
            {
              type: 'code',
              lang: 'java',
              afterBite: 2,
              level: 2,
              title: 'AtomicInteger & CompletableFuture in Aktion',
              task: 'Implementiere `static int atomicBatchSum(int n)`: Erzeuge einen `java.util.concurrent.atomic.AtomicInteger` (Start `0`), addiere in einer Schleife `1..n` per `.addAndGet(i)` und gib das Endergebnis über `java.util.concurrent.CompletableFuture.completedFuture(...).thenApply(v -> v).join()` zurück. (Hinweis: vollqualifizierte Namen direkt ohne `import`-Zeile nutzen!)',
              starter: 'class Solution {\n  static int atomicBatchSum(int n) {\n    var acc = new java.util.concurrent.atomic.AtomicInteger(0);\n    // Schleife 1..n mit acc.addAndGet(i) und CompletableFuture.completedFuture(...).join()\n    return 0;\n  }\n}\n',
              tests: [
                { call: 'Solution.atomicBatchSum(5)', expected: '15' },
                { call: 'Solution.atomicBatchSum(10)', expected: '55' },
                { call: 'Solution.atomicBatchSum(0)', expected: '0' },
              ],
              hints: [
                'Summiere in `for (int i = 1; i <= n; i++) acc.addAndGet(i);`.',
                'Gib `java.util.concurrent.CompletableFuture.completedFuture(acc.get()).join()` zurück.',
              ],
              solution: 'class Solution {\n  static int atomicBatchSum(int n) {\n    var acc = new java.util.concurrent.atomic.AtomicInteger(0);\n    for (int i = 1; i <= n; i++) {\n      acc.addAndGet(i);\n    }\n    return java.util.concurrent.CompletableFuture.completedFuture(acc.get()).join();\n  }\n}',
            },
            {
              type: 'classify',
              afterBite: 2,
              level: 2,
              prompt: 'Ordne jedes Java-Concurrency-Werkzeug seinem exakten Hauptzweck zu.',
              groups: ['AtomicInteger / ConcurrentHashMap', 'volatile', 'ExecutorService / Virtual Threads', 'CompletableFuture'],
              items: [
                { text: 'Lock-freies, atomares Hochzählen (incrementAndGet)', group: 0 },
                { text: 'Sichtbarkeit eines einfachen boolean-Stopp-Flags zwischen Threads', group: 1 },
                { text: 'Hunderttausende blockierende HTTP-Aufrufe leichtgewichtig ausführen', group: 2 },
                { text: 'Zwei asynchrone Ergebnisse mit thenCombine zusammenführen', group: 3 },
                { text: 'Thread-sichere Map ohne globale Vollsperre', group: 0 },
                { text: 'Wiederverwendbarer Thread-Pool statt manueller new Thread()-Objekte', group: 2 },
              ],
              hints: ['Atomar ohne Lock = Atomic/Concurrent; nur Sichtbarkeit = volatile; Thread-Verwaltung = Executor/Virtual Threads; async Pipeline = CompletableFuture.'],
            },
            {
              type: 'spotError',
              afterBite: 0,
              level: 2,
              prompt: 'Zwei Threads führen `transferAtoB()` und `transferBtoA()` gleichzeitig aus – und das System friert sporadisch komplett ein. Welche Zeile löst die Deadlock-Gefahr aus?',
              steps: [
                '// Thread 1: transferAtoB()',
                'synchronized (kontoA) { synchronized (kontoB) { /* buchen */ } }',
                '// Thread 2: transferBtoA()',
                'synchronized (kontoB) { synchronized (kontoA) { /* buchen */ } }',
              ],
              errorIndex: 3,
              fixes: [
                'Entgegengesetzte Lock-Reihenfolge (`kontoB` vor `kontoA`) erzeugt einen Deadlock – beide Methoden müssen die Locks in derselben Reihenfolge (z. B. nach Konto-ID sortiert) sperren!',
                '`synchronized` darf niemals zweimal in einer Methode vorkommen.',
                'Zwei Threads dürfen nicht auf verschiedene Konten zugreifen.',
              ],
              correctFix: 0,
              hints: ['Vergleiche die Reihenfolge, in der Thread 1 und Thread 2 `kontoA` und `kontoB` sperren!'],
              explain: 'Sperrt Thread 1 erst A dann B, und Thread 2 erst B dann A, warten beide ewig aufeinander. Eine konsistente Lock-Ordnung (z. B. kleinere ID zuerst) macht Deadlocks unmöglich!',
            },
            {
              type: 'multi',
              level: 3,
              prompt: 'Boss-Check: Welche Aussagen zu Java-Concurrency stimmen? (Wähle alle richtigen)',
              options: [
                'Unveränderliche Objekte (z. B. Java `record`s mit unveränderlichen Feldern) sind von Natur aus thread-sicher.',
                '`volatile` sichert Sichtbarkeit zwischen Threads, macht aber `count++` NICHT atomar.',
                'Java-21 Virtual Threads eignen sich besonders für viele gleichzeitige I/O-Aufgaben, weil beim Warten kein OS-Thread blockiert bleibt.',
                'Ein `ExecutorService` startet für jede Aufgabe automatisch einen völlig neuen Betriebssystem-Prozess.',
              ],
              correct: [0, 1, 2],
              hints: ['Prüfe Aussage 4: Thread-Pools laufen innerhalb derselben JVM und wiederverwenden Threads (keine neuen OS-Prozesse)!'],
              explain: 'Immutability, `volatile`-Grenzen und Virtual Threads für I/O stimmen; ein `ExecutorService` verwaltet Threads innerhalb einer JVM.',
            },
          ],
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'sjav-l24',
        title: 'JVM-Speicher (Stack vs. Heap, Garbage Collection), Build-Tools & Architektur-Finale',
        goal: 'Stack, Heap, Garbage Collection und JIT in der JVM verstehen, Maven vs. Gradle einordnen und dein gesamtes Java-Wissen im Produktions-Incident & Architektur-Finale anwenden.',
        set: makeSet('sjav-l24-set', now, {
          kind: 'java',
          topic: 'JVM-Speicher, Garbage Collection, Maven/Gradle & Architektur-Finale',
          intro: 'Zum großen Kurs-Finale schauen wir tief unter die Motorhaube der JVM – von Stack und Heap über Garbage Collection und Maven/Gradle bis zur echten Produktiv-Architektur!',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Finale: Alarm im Produktiv-Cluster (OutOfMemoryError!)',
            role: 'Principal Java Engineer im Incident-Team',
            setting: 'Freitagabend, 18:15 Uhr: Der Java-21-Checkout-Service meldet nach 6 Stunden Laufzeit `java.lang.OutOfMemoryError: Java heap space` und die Antwortzeiten schießen durch die Decke.',
            goal: 'JVM-Speicher & GC sauber analysieren, das Memory Leak im Incident-Szenario beheben und eine nachhaltige Java-21-Zielarchitektur entwerfen.',
          },
          glossary: [
            { term: 'Stack (JVM)', def: 'Thread-privater Speicher für Methoden-Frames, lokale Primitive und Objektreferenzen – bei Endlosrekursion folgt StackOverflowError.' },
            { term: 'Heap (JVM)', def: 'Gemeinsamer Objektspeicher aller Threads (Young Gen + Old Gen), verwaltet vom Garbage Collector – bei Erschöpfung folgt OutOfMemoryError.' },
            { term: 'Garbage Collector (GC)', def: 'Räumt automatisch Heap-Objekte auf, die von keinen GC-Roots (z. B. Stack-Variablen, statischen Feldern) mehr erreichbar sind.' },
            { term: 'JIT-Compiler', def: 'Just-In-Time-Compiler der JVM, der häufig ausgeführten Bytecode (Hotspots) zur Laufzeit in schnellen nativen Maschinencode übersetzt.' },
            { term: 'Maven / Gradle', def: 'Build- und Dependency-Management-Tools für Java-Projekte (Maven mit pom.xml, Gradle mit build.gradle).' },
          ],
          hook: {
            title: 'Erst tippen: Gibt es in Java trotz Garbage Collector noch Memory Leaks?',
            text: 'Ein Service hält eine `private static final Map<String, byte[]> CACHE = new HashMap<>();`, legt bei jedem Nutzer-Login ein 2-MB-Profil hinein und löscht nie wieder Einträge. Räumt der Garbage Collector den Cache auf, wenn der RAM knapp wird?',
            analogy: 'Der Hausmeister (GC) darf nichts wegwerfen, woran noch ein gültiges „Gehört der Chefin!“-Etikett (`static` GC-Root) klebt!',
            check: {
              type: 'choice',
              q: 'Warum kann der Garbage Collector Einträge in einer unbegrenzten `static Map` NICHT aufräumen?',
              options: [
                'Weil statische Felder selbst GC-Roots sind – alle Einträge in der Map bleiben dauerhaft erreichbar und füllen den Heap bis zum `OutOfMemoryError`',
                'Weil der Garbage Collector keine `byte[]`-Arrays kennt',
                'Weil `HashMap` auf dem Stack statt im Heap liegt',
              ],
              correct: 0,
              why: 'Genau! GC löscht nur *unerreichbare* Objekte. Eine wachsende `static Map` ohne Größenlimit oder Eviction (TTL/LRU) ist die Nr.-1-Ursache für Memory Leaks in Java!',
            },
          },
          bites: [
            {
              title: 'Stack vs. Heap, Bytecode & JIT-Compiler in der JVM',
              text: 'Aus `.java`-Quellcode erzeugt `javac` plattformunabhängigen **Bytecode (`.class`)**. Die **JVM** lädt ihn per **ClassLoader** und führt ihn aus – dabei erkennt der **JIT-Compiler** (*Just-In-Time*) häufig genutzte „Hotspots“ und kompiliert sie zur Laufzeit in hochoptimierten Maschinencode! Beim Speicher trennt die JVM strikt zwei Bereiche: (1) Jeder Thread besitzt seinen eigenen **Stack** aus Methoden-Frames für lokale primitive Variablen (`int x = 5`) und Referenzen (`User u`). Zu tiefe oder endlose Rekursion sprengt den Stack mit **`StackOverflowError`**. (2) Alle **Objekte** (`new ArrayList<>()`, `String`, Arrays) leben gemeinsam auf dem **Heap**. Läuft der Heap voll, wirft die JVM **`OutOfMemoryError`**!',
              analogy: 'Der **Stack** ist dein geordneter Schreibtisch-Stapel (pro Mitarbeiter einer, letzte Akte oben); der **Heap** ist das gemeinsame Großlager, in dem alle großen Kisten (Objekte) stehen.',
              takeaway: 'Stack (pro Thread) = Frames & lokale Primitive (`StackOverflowError`); Heap (geteilt) = alle Objekte (`OutOfMemoryError`).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wo liegt die lokale Variable `int count = 7` einer Methode und wo das zugehörige Objekt aus `new ArrayList<>()`?',
                options: [
                  '`count` auf dem Thread-Stack · das `ArrayList`-Objekt im Heap',
                  'Beide liegen ausschließlich auf dem Stack',
                  '`count` im Heap · das `ArrayList`-Objekt auf dem Stack',
                ],
                correct: 0,
                why: 'Lokale Primitive und Objektreferenzen liegen im Stack-Frame des Threads; die eigentlichen mit `new` erzeugten Objekte liegen stets im Heap!',
              },
            },
            {
              title: 'Garbage Collection (GC), Generationen & echte Memory Leaks',
              text: 'Der **Garbage Collector (GC)** befreit dich von manuellem `free()`: Er startet bei den **GC-Roots** (aktive Stack-Variablen, laufende Threads, `static`-Felder) und markiert alle erreichbaren Objekte – alles Unerreichbare wird freigegeben! Da die meisten Objekte extrem kurzlebig sind (**Generationen-Hypothese**, z. B. temporäre Strings oder Stream-Objekte), teilt die JVM den Heap in die **Young Generation** (*Eden* + *Survivor*-Spaces, sehr schnelle *Minor GCs*) und die **Old Generation** (langlebige Objekte, seltenere *Major/Full GCs*). Moderne Kollektoren wie **G1** (Standard) oder **ZGC** (Ultra-Low-Latency) arbeiten weitgehend nebenläufig mit winzigen Pausen. Trotzdem entstehen **Memory Leaks**, wenn Objekte unbeabsichtigt über `static`-Caches, vergessene Observer-Listener oder nicht geschlossene Ressourcen weiter referenziert werden!',
              analogy: 'Wie ein schneller täglicher Papierkorb am Platz (Young Gen / Minor GC) plus eine seltene große Archiv-Entrümpelung (Old Gen): Nur was niemand mehr referenziert, fliegt raus.',
              takeaway: 'GC räumt nur **unerreichbare** Objekte auf – begrenze Caches (LRU/TTL) und melde Listener ab, um Memory Leaks zu verhindern!',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Die meisten Objekte in Java-Programmen sterben sehr jung, weshalb die JVM sie zuerst in der Young Generation (Eden) anlegt und schnell bereinigt.',
                answer: true,
                why: 'Das ist die Generationen-Hypothese: Kurze Minor GCs in der Young Generation halten den Heap blitzschnell sauber.',
              },
            },
            {
              title: 'Build-Tools (Maven vs. Gradle) & reproduzierbare Java-Projekte',
              text: 'Kein professionelles Java-Projekt ruft `javac` für hundert Dateien und externe Bibliotheken (JUnit 5, Jackson, Spring) von Hand auf! Dafür gibt es **Build-Tools** mit zentraler Dependency-Verwaltung (Maven Central) und standardisierter Ordnerstruktur (`src/main/java`, `src/test/java`): **Maven** nutzt deklaratives XML (**`pom.xml`**) mit einem strengen, überall identischen Lifecycle (`validate → compile → test → package → verify → install`). **Gradle** nutzt kompakte Groovy- oder Kotlin-DSL (**`build.gradle.kts`**), ist flexibler und durch inkrementelle Builds + Build-Cache bei großen Projekten oft schneller. Beide sorgen dafür, dass dein Projekt auf jedem Entwicklerrechner und in jeder CI/CD-Pipeline exakt identisch kompiliert, getestet und als JAR gebaut wird!',
              analogy: 'Maven ist wie eine genormte Fertigungsstraße (überall exakt gleiche Stationen `compile → test → package`); Gradle ist eine frei programmierbare Highspeed-Fabrik mit Zwischenspeicher.',
              takeaway: 'Maven (`pom.xml`) punktet mit klarer Konvention; Gradle (`build.gradle.kts`) mit Tempo und Flexibilität – beide sichern reproduzierbare Builds & Tests.',
              check: {
                type: 'choice',
                q: 'Welche zentrale Konfigurationsdatei beschreibt Abhängigkeiten und Build-Lifecycle in einem **Maven**-Projekt?',
                options: ['`pom.xml`', '`package.json`', '`Makefile.java`'],
                correct: 0,
                why: 'Maven speichert Projekt-Metadaten, Dependencies (z. B. JUnit 5, Jackson) und Plugins in der `pom.xml` (*Project Object Model*).',
              },
            },
          ],
          figures: [
            {
              caption: 'Von der Java-Quelldatei bis zu Stack, Heap und Garbage Collector in der JVM.',
              diagram: jvmArchDiagram,
            },
            {
              caption: 'Stack vs. Heap in der Java Virtual Machine im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'JVM-Speicher: Stack vs. Heap',
                columns: [
                  {
                    title: 'Thread-Stack',
                    items: [
                      'Eigener Stack pro Thread (isoliert)',
                      'Methoden-Frames, Primitive & Referenzen',
                      'LIFO – sofort frei bei Methodenende',
                      'Fehler bei Überlauf: StackOverflowError',
                    ],
                  },
                  {
                    title: 'Heap (Objektspeicher)',
                    items: [
                      'Geteilt zwischen allen Threads',
                      'Alle Objekte, Strings, Collections, Arrays',
                      'Young Gen (Eden) + Old Gen + GC',
                      'Fehler bei Überlauf: OutOfMemoryError',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Diagnose eines `OutOfMemoryError`: Ein Heap-Dump zeigt, dass 92 % des Heaps (3,7 GB) in einer `static Map<String, SessionData> sessions` hängen. Wie behebst du Ursache und Architektur sauber?',
            steps: [
              'Ursache benennen: `static` ist ein GC-Root – solange Einträge nie entfernt werden, kann kein GC der Welt den Speicher freigeben.',
              'Sofortmaßnahme: `Map` durch einen begrenzten Cache mit Maximalgröße & Ablaufzeit (TTL / LRU, z. B. Caffeine oder `LinkedHashMap` mit Eviction) ersetzen.',
              'Absicherung: Unit-Test für das Eviction-Limit schreiben und Heap-Auslastung + GC-Pausen im Monitoring (Metriken) überwachen.',
              'Hinweis: Einfach `-Xmx16g` hochzudrehen verschiebt den Absturz nur um ein paar Stunden – es behebt niemals ein Memory Leak!',
            ],
            code: '// Falsch: wächst ewig (Memory Leak!)\n// static final Map<String, byte[]> CACHE = new ConcurrentHashMap<>();\n\n// Richtig: begrenzte Größe (z. B. max. 1000 Einträge, LRU-Eviction)\nMap<String, byte[]> lru = Collections.synchronizedMap(\n  new LinkedHashMap<>(16, 0.75f, true) {\n    @Override protected boolean removeEldestEntry(Map.Entry<String, byte[]> eldest) {\n      return size() > 1000;\n    }\n  }\n);',
            checkpoint: {
              afterStep: 3,
              question: 'Warum reicht es bei einem echten Memory Leak nicht aus, einfach den JVM-Heap per `-Xmx` zu verdoppeln?',
              options: [
                'Weil der unbegrenzte Cache weiterwächst und der `OutOfMemoryError` lediglich später – mit noch längeren GC-Pausen – wieder auftritt',
                'Weil `-Xmx` nur die Stack-Größe ändert',
                'Weil die JVM maximal 512 MB Heap unterstützt',
              ],
              correct: 0,
              explain: 'Mehr RAM kauft höchstens kurz Zeit fürs Analysieren; ein Leak verschwindet erst, wenn die unerwünschten Referenzen tatsächlich freigegeben oder begrenzt werden.',
            },
            whatIf: {
              question: 'Was unterscheidet einen `OutOfMemoryError` von einem `StackOverflowError` bei der Fehlersuche?',
              answer: 'Bei `StackOverflowError` suchst du nach fehlender Abbruchbedingung in einer Rekursion (Thread-Stack voll); bei `OutOfMemoryError` analysierst du einen Heap-Dump nach wachsenden Collections, Caches oder zu großen Datenladungen!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              level: 1,
              prompt: 'Ordne jedes Laufzeit-Element und jeden Fehler dem richtigen JVM-Speicherbereich zu.',
              groups: ['Thread-Stack', 'Heap'],
              items: [
                { text: 'Lokale primitive Variable int sum = 0', group: 0 },
                { text: 'Objekt aus new ArrayList<String>()', group: 1 },
                { text: 'StackOverflowError bei endloser Rekursion', group: 0 },
                { text: 'OutOfMemoryError bei voll gelaufenem Cache', group: 1 },
                { text: 'Methoden-Aufrufrahmen (Call Frame) eines einzelnen Threads', group: 0 },
                { text: 'Young Generation (Eden) & Old Generation für den Garbage Collector', group: 1 },
              ],
              hints: ['Thread-lokale Aufrufe & Primitive = Stack; geteilte Objekte & GC = Heap.'],
            },
            makeLabelTask(
              'Ordne die fünf Schichten der JVM-Ausführung und Speicherarchitektur richtig zu.',
              jvmArchDiagram,
              [0, 1, 2, 3, 4],
              ['Von der `.java`-Quelldatei über `.class`-Bytecode und ClassLoader/JIT bis zu Stack und Heap/GC.'],
              'Quellcode wird zu Bytecode kompiliert, von ClassLoader & Execution Engine (Interpreter + JIT) geladen und nutzt Thread-Stacks sowie Heap mit GC.',
            ),
            {
              type: 'order',
              afterBite: 2,
              level: 2,
              prompt: 'Bringe den Lebensweg eines Java-Projekts vom Quellcode bis zum schnellen Maschinencode in die richtige Reihenfolge.',
              items: [
                'Quellcode (`*.java`) in `src/main/java` schreiben',
                'Compiler `javac` (z. B. via Maven `compile`) erzeugt plattformunabhängigen Bytecode (`*.class`)',
                'JVM-ClassLoader lädt die Bytecode-Klassen beim Programmstart in den Speicher',
                'JIT-Compiler erkennt Hotspots zur Laufzeit und optimiert sie zu nativem Maschinencode',
              ],
              hints: ['Erst Quellcode schreiben, dann `javac` → Bytecode, dann ClassLoader beim Start, und schließlich JIT zur Laufzeit.'],
              explain: 'Genau diese Kette (`*.java` → Bytecode → ClassLoader → JIT) ermöglicht Javas „Write once, run anywhere“ bei gleichzeitig extrem hoher Laufzeit-Performance.',
            },
            {
              type: 'scenario',
              level: 3,
              prompt: 'Produktiv-Incident: Der Java-21-Checkout-Service meldet nach 6 Stunden `OutOfMemoryError` und 100 % GC-Last. Triff in drei Eskalationsstufen die besten Engineering-Entscheidungen!',
              start: 's1',
              meters: [
                { id: 'stab', label: 'Stabilität', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'zeit', label: 'Qualität', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 's1',
                  text: 'Alarm 18:15 Uhr: Der Checkout-Service stürzt mit `OutOfMemoryError: Java heap space` ab. Was tust du als Erstes?',
                  choices: [
                    {
                      text: 'Heap-Dump beim OOM sichern (`-XX:+HeapDumpOnOutOfMemoryError`), Instanz sauber neu starten und dominante Objekte analysieren.',
                      next: 's2',
                      score: 2,
                      feedback: 'Perfekt! Sofortige Diagnosegrundlage gesichert, ohne blind im Nebel zu stochern.',
                      effects: { stab: 25, zeit: 20 },
                    },
                    {
                      text: 'Blind `-Xmx` auf 64 GB hochsetzen und das Ticket als „gelöst“ schließen.',
                      next: 's2',
                      score: 0,
                      feedback: 'Gefährlich: Das verschiebt den Absturz nur in die Nachtschicht und vergrößert spätere GC-Pausen massiv.',
                      effects: { stab: -15, zeit: -20 },
                    },
                    {
                      text: 'Im Code überall `System.gc()` einfügen, um den Garbage Collector manuell zu zwingen.',
                      next: 's2',
                      score: 1,
                      feedback: '`System.gc()` ist nur ein unverbindlicher Hinweis und kann erreichbare Leak-Objekte ohnehin nicht aufräumen!',
                      effects: { stab: 0, zeit: -5 },
                    },
                  ],
                },
                {
                  id: 's2',
                  text: 'Der Heap-Dump entlarvt die Ursache: Eine `static HashMap<String, InvoicePdf> CACHE` belegt 91 % des Heaps (und wird aus mehreren Request-Threads gleichzeitig beschrieben!). Wie behebst du das Problem?',
                  choices: [
                    {
                      text: 'Durch einen thread-sicheren, größen- & TTL-begrenzten Cache (z. B. LRU/Caffeine) ersetzen und fehlende `equals`/`hashCode` der Keys prüfen.',
                      next: 's3',
                      score: 2,
                      feedback: 'Volltreffer! Beseitigt sowohl das Memory Leak (unbegrenzter GC-Root) als auch die Race Condition auf der nicht-thread-sicheren `HashMap`!',
                      effects: { stab: 25, zeit: 20 },
                    },
                    {
                      text: 'Die `HashMap` auf `ConcurrentHashMap` umstellen, aber ohne Größenbegrenzung oder Eviction lassen.',
                      next: 's3',
                      score: 1,
                      feedback: 'Behebt zwar die Race Condition, aber das Memory Leak bleibt komplett bestehen!',
                      effects: { stab: 5, zeit: 5 },
                    },
                    {
                      text: 'Einen leeren `catch (OutOfMemoryError e) {}` um `CACHE.put(...)` legen.',
                      next: 's3',
                      score: 0,
                      feedback: 'Schweres Anti-Pattern: JVM-Errors zu verschlucken lässt den gesamten Prozess in einem korrupten Zustand weiterlaufen.',
                      effects: { stab: -20, zeit: -20 },
                    },
                  ],
                },
                {
                  id: 's3',
                  text: 'Der Fix steht! Wie sicherst du den Service dauerhaft in CI/CD (Maven/Gradle) und im Betrieb ab?',
                  choices: [
                    {
                      text: 'JUnit-5-Test für das Cache-Limit ergänzen, Build über `mvn verify` absichern und Heap-/GC-Metriken ins Monitoring aufnehmen.',
                      score: 2,
                      feedback: 'Vorbildlich! Automatisierter Regressionstest, reproduzierbarer Build und Früherkennung in Produktion.',
                      effects: { stab: 10, zeit: 10 },
                    },
                    {
                      text: 'Kompiliertes `.class`-File lokal kopieren und manuell auf den Server schieben.',
                      score: 0,
                      feedback: 'Kein reproduzierbarer Build, keine Tests – beim nächsten Deploy ist der alte Bug wieder live!',
                      effects: { stab: -15, zeit: -15 },
                    },
                  ],
                },
              ],
              hints: ['Denke an GC-Roots, Thread-Sicherheit (`ConcurrentHashMap` + Limit) und automatisierte JUnit-5-/Maven-Qualitätssicherung!'],
              explain: 'Heap-Dump analysieren → unbegrenzten `static`-Cache durch thread-sicheren begrenzten Cache ersetzen → per JUnit 5, Maven/Gradle-Pipeline und Monitoring nachhaltig absichern.',
            },
            {
              type: 'case',
              level: 3,
              facts: 'Ein mittelständisches Logistik-Unternehmen modernisiert seine alte Java-8-Bestellplattform auf **Java 21**. Bisher gibt es: (1) eine 600-Zeilen-Klasse `OrderProcessor`, die Bestellungen validiert, Versandkosten per verschachteltem `if-else` berechnet, PDFs speichert und direkt `new PostgresDb()` aufruft; (2) Bestell-Statuswerte werden als lose `String`-Konstanten herumgereicht und werfen oft `NullPointerException`; (3) beim gleichzeitigen Abruf von 5.000 externen Paket-Tracking-APIs blockiert der kleine 20-Thread-Pool komplett; (4) eine globale `static Map<String, TrackingInfo>` führt nach 12 Stunden regelmäßig zu `OutOfMemoryError`.',
              question: 'Entwirf einen kompakten, professionellen Modernisierungsplan für alle vier Schwachstellen – begründe jeweils konkret, welche Konzepte aus Java 17/21, Collections, SOLID/Patterns, Concurrency, Testing und JVM-Speicher du einsetzt.',
              rubric: [
                { criterion: 'SOLID & Design Patterns: OrderProcessor nach SRP aufteilen, Strategy (oder Lambda) für Versandkosten (OCP), Interface + Constructor Injection für DB (DIP) + JUnit 5/Mocking', points: 3 },
                { criterion: 'Modernes Java 17/21: Bestellstatus & Datenmodelle als sealed interface + record + switch Pattern Matching sowie Optional statt null-Fallen', points: 3 },
                { criterion: 'Concurrency: Java-21 Virtual Threads (newVirtualThreadPerTaskExecutor) oder CompletableFuture für die 5.000 blockierenden I/O-Tracking-Abfragen', points: 2 },
                { criterion: 'JVM & Collections: Memory Leak der static Map durch thread-sicheren, begrenzten Cache (TTL/LRU) beheben + sauberer equals/hashCode-Vertrag + Maven/Gradle-Testpipeline', points: 2 },
              ],
              solution: '1. Architektur & Testing (SOLID + Patterns): `OrderProcessor` nach SRP in getrennte Klassen zerlegen (Validierung, Versandkosten, Persistenz, PDF). Versandkosten über ein `ShippingStrategy`-Interface (OCP, als Lambda/Klassen austauschbar) modellieren. Datenbankzugriff über `OrderRepository`-Interface per Constructor Injection (DIP) entkoppeln, sodass JUnit-5-Tests (Arrange-Act-Assert) mit Mocks/Fakes offline in Millisekunden laufen.\n2. Typsicheres Domänenmodell (Java 17/21): Statt fehleranfälliger `String`-Statuswerte ein `sealed interface OrderStatus permits Pending, Shipped, Delivered, Cancelled` mit `record`-Implementierungen und erschöpfendem `switch`-Pattern-Matching einsetzen. Optionale Rückgaben über `Optional<T>` (`orElseGet`) statt `null` absichern; Zeitstempel über `java.time.Instant`.\n3. Skalierbare Nebenläufigkeit: Da die 5.000 Paket-Tracking-Aufrufe klassisches blockierendes Netzwerk-I/O sind, auf **Java-21 Virtual Threads** (`Executors.newVirtualThreadPerTaskExecutor()`) umstellen (alternativ nicht-blockierendes `CompletableFuture`) – so blockieren wartende HTTP-Calls keine knappen OS-Threads mehr.\n4. JVM-Speicher & Build: Die unbegrenzte `static Map` (GC-Root!) durch einen thread-sicheren, größen- und zeitbegrenzten Cache (LRU/TTL, z. B. Caffeine) ersetzen, unveränderliche `record`-Keys mit sauberem `equals`/`hashCode` verwenden und den gesamten Service über Maven (`pom.xml`) oder Gradle mit automatisierten JUnit-5-Tests und Heap/GC-Monitoring betreiben.',
              hints: [
                'Gehe systematisch alle 4 Probleme durch: (1) SOLID/Strategy/DIP/JUnit 5, (2) sealed + record + Optional, (3) Virtual Threads für I/O, (4) begrenzter Cache gegen OOM.',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('sjav-st6-test', now, {
      kind: 'java',
      topic: 'Stufentest Stufe 6: Testing, Patterns, Concurrency & JVM',
      intro: 'Zeige im Abschluss-Stufentest, dass du SOLID, Design Patterns, Concurrency und die JVM auf Profi-Niveau beherrschst!',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'java',
          title: 'Strategy Pattern + thread-sicherer Aufrufzähler',
          task: 'Implementiere `static String applyAndCount(List<Integer> values, IntUnaryOperator strategy)` in `Solution`: Zähle mit `java.util.concurrent.atomic.AtomicInteger` jeden verarbeiteten Wert, wende `strategy.applyAsInt(v)` an, summiere die Ergebnisse und gib `"count=" + count + ",sum=" + sum` zurück.',
          starter: 'class Solution {\n  static String applyAndCount(List<Integer> values, IntUnaryOperator strategy) {\n    var count = new java.util.concurrent.atomic.AtomicInteger(0);\n    int sum = 0;\n    // Strategie anwenden & count atomar hochzählen\n    return "count=" + count.get() + ",sum=" + sum;\n  }\n}\n',
          tests: [
            { call: 'Solution.applyAndCount(List.of(2, 3, 4), x -> x * 2)', expected: 'count=3,sum=18' },
            { call: 'Solution.applyAndCount(List.of(10, 20), x -> x + 1)', expected: 'count=2,sum=32' },
            { call: 'Solution.applyAndCount(List.of(), x -> x)', expected: 'count=0,sum=0' },
          ],
          hints: ['Iteriere über `int v : values`, addiere `strategy.applyAsInt(v)` zu `sum` und rufe `count.incrementAndGet()` auf.'],
          solution: 'class Solution {\n  static String applyAndCount(List<Integer> values, IntUnaryOperator strategy) {\n    var count = new java.util.concurrent.atomic.AtomicInteger(0);\n    int sum = 0;\n    for (int v : values) {\n      sum += strategy.applyAsInt(v);\n      count.incrementAndGet();\n    }\n    return "count=" + count.get() + ",sum=" + sum;\n  }\n}',
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Aussage dem richtigen Bereich zu: Testing/SOLID, Concurrency oder JVM/Build.',
          groups: ['Testing & SOLID', 'Concurrency', 'JVM & Build-Tools'],
          items: [
            { text: 'Constructor Injection über Interfaces (DIP) erleichtert Mocking in JUnit 5', group: 0 },
            { text: 'Virtual Threads (Java 21) skalieren blockierende I/O-Anfragen mühelos', group: 1 },
            { text: 'Young Generation (Eden) räumt kurzlebige Objekte in schnellen Minor GCs auf', group: 2 },
            { text: 'assertThrows prüft erwartete Exceptions ohne False-Positive-Risiko', group: 0 },
            { text: 'volatile sichert Sichtbarkeit, aber keine Atomarität bei count++', group: 1 },
            { text: 'Maven verwaltet Abhängigkeiten und Lifecycle über pom.xml', group: 2 },
          ],
          hints: ['Ordne nach Codequalität/Tests, Nebenläufigkeit und JVM-Laufzeit/Build.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den kritischen Fehler in diesem Thread-Zähler.',
          steps: [
            'class HitCounter {',
            '  private volatile int hits = 0;',
            '  public void record() { hits++; }',
            '  public int get() { return hits; }',
            '}',
          ],
          errorIndex: 2,
          fixes: [
            '`hits++` ist trotz `volatile` NICHT atomar (Read–Modify–Write) – nutze `AtomicInteger` (`hits.incrementAndGet()`) oder `synchronized`!',
            '`volatile` darf nicht auf `private` Feldern stehen.',
            '`get()` muss `long` zurückgeben.',
          ],
          correctFix: 0,
          hints: ['Reicht `volatile` aus, um `hits++` zwischen mehreren Threads atomar zu machen?'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Phasen eines typischen Maven-Build-Lifecycles in die richtige Reihenfolge.',
          items: [
            'validate (Projektstruktur & pom.xml prüfen)',
            'compile (Quellcode mit javac in Bytecode übersetzen)',
            'test (JUnit-5-Unit-Tests ausführen)',
            'package (kompilierten Code als JAR/WAR verpacken)',
          ],
          hints: ['Erst prüfen, dann kompilieren, dann testen, dann verpacken!'],
          explain: 'Maven durchläuft strikt `validate → compile → test → package` – schlägt ein Unit-Test fehl, wird gar kein fehlerhaftes Paket gebaut.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 6 sind korrekt? (Wähle alle richtigen)',
          options: [
            'Das Strategy Pattern kapselt austauschbare Algorithmen und lässt sich in Java oft kompakt als Lambda ausdrücken.',
            'Ein Deadlock entsteht, wenn zwei Threads dieselben Locks in entgegengesetzter Reihenfolge anfordern.',
            'Auch mit Garbage Collector können Memory Leaks entstehen – etwa durch unbegrenzte `static`-Caches.',
            'Lokale primitive Variablen (`int x = 5`) liegen in der JVM ausschließlich im gemeinsamen Heap.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Wo leben lokale primitive Variablen einer Methode?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6: Architektur-Blueprint für einen Java-21-Bestellservice',
      brief: 'Du bist leitende:r Java-Architekt:in für einen hochfrequentierten Ticket- und Bestellservice. Entwirf einen klaren, praxistauglichen Architektur-Blueprint, der SOLID, Design Patterns, JUnit 5, moderne Concurrency und JVM-Speicherschutz nahtlos verbindet.',
      steps: [
        'Skizziere den Klassenzuschnitt nach **SOLID** (SRP/OCP/DIP): Welche Interfaces injizierst du, und wo passen **Strategy** (z. B. Preis-/Rabattregeln) und **Builder** (z. B. konfigurierbare Bestellanfrage) sinnvoll?',
        'Beschreibe deine **Teststrategie mit JUnit 5** (AAA-Muster, `assertThrows` für Randfälle, Mocking der externen Zahlungs-API).',
        'Lege das **Concurrency-Konzept** fest: Wie schützt du geteilte Zähler (`AtomicInteger` / `ConcurrentHashMap`), wie vermeidest du Deadlocks, und warum helfen **Java-21 Virtual Threads** beim parallelen Aufruf externer Zahlungs- und Versand-APIs?',
        'Definiere Maßnahmen für **JVM-Stabilität & Build**: Wie verhinderst du `OutOfMemoryError` (Cache-Grenzen/TTL statt unbegrenzter `static Map`) und wie sicherst du reproduzierbare Builds mit **Maven** oder **Gradle** ab?',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Sauberer SOLID-Zuschnitt (SRP, OCP, DIP) mit begründetem Einsatz von Strategy & Builder ohne Over-Engineering', points: 3 },
        { criterion: 'Überzeugende JUnit-5-Teststrategie (AAA, assertThrows, isoliertes Mocking)', points: 2 },
        { criterion: 'Korrektes Concurrency-Design (Atomic/Concurrent-Typen, Lock-Ordnung, Java-21 Virtual Threads für I/O)', points: 3 },
        { criterion: 'JVM-Speicherschutz (begrenzter Cache statt GC-Root-Leak, Heap-Dump-Monitoring) & Maven/Gradle-CI', points: 2 },
      ],
      starter: '1. SOLID-Zuschnitt & Design Patterns:\n...\n\n2. Teststrategie (JUnit 5 & Mocking):\n...\n\n3. Concurrency & Virtual Threads (Java 21):\n...\n\n4. JVM-Speicherschutz & Maven/Gradle-Pipeline:\n...',
      solution:
        '1. SOLID & Patterns: Trennung in OrderValidator, PricingService, PaymentGateway (Interface) und OrderRepository (Interface) per Constructor Injection (SRP + DIP). Rabatt- und Gebührenlogik über ein @FunctionalInterface PricingStrategy (OCP, als Lambda/Klassen erweiterbar); komplexe Such-/Checkout-Anfragen über einen Fluent-Builder, unveränderliche Domänenobjekte als Java records und sealed interface für den Bestellstatus.\n2. JUnit 5 & Mocking: Isolierte Unit-Tests im Arrange-Act-Assert-Muster für Preisberechnung, Validierung und Statusübergänge. PaymentGateway und OrderRepository werden gemockt (z. B. Mockito) oder als leichte Fakes injiziert; ungültige Beträge und doppelte Bestellungen explizit mit assertThrows(...) verifiziert.\n3. Concurrency: Geteilte Metriken/Kontingente über AtomicInteger bzw. ConcurrentHashMap statt unsynchronisiertem int++; niemals verschachtelte Locks in wechselnder Reihenfolge (Deadlock-Schutz). Für tausende gleichzeitige blockierende HTTP-Aufrufe zu Zahlungs- und Versand-APIs Einsatz von Java-21 Virtual Threads (Executors.newVirtualThreadPerTaskExecutor()) sowie CompletableFuture zum parallelen Kombinieren unabhängiger Checks.\n4. JVM & Build: Kein unbegrenzter static-Cache (GC-Root-Leak!), sondern größen- und TTL-begrenzter Cache (LRU/Caffeine); `-XX:+HeapDumpOnOutOfMemoryError` und GC-/Heap-Metriken im Betrieb. Reproduzierbarer Build mit Maven (pom.xml, `mvn verify`) oder Gradle (build.gradle.kts) inkl. automatischer JUnit-5-Ausführung vor jedem Release.',
    },
  };

  return [s4, s5, s6];
}
